'use strict';

/**
 * EchoLens LMS - NSCT registration pipeline
 *
 * Mirrors the main LMS's registration -> challan -> payment -> enrollment
 * pattern (see server.js's Admissions Office / Finance routes and
 * challan-pdf.js) but keeps its own Postgres tables (nsct_registrations,
 * nsct_discount_codes, nsct_challans) so NSCT students and payments stay a
 * separate record from main-LMS course registrations, as requested. It also
 * carries the student leaderboard and discussion forum, since those are
 * student-facing NSCT features that belong next to this pipeline rather
 * than in nsct/routes.js's content-serving endpoints.
 *
 * Reuses the main LMS's bank details (one organisation, one bank account)
 * and its challanPdf() renderer by shaping NSCT challan rows with the same
 * field names it expects.
 */

const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const { challanPdf } = require('../challan-pdf');
const { AMBASSADOR_RULES, ambassadorDiscount } = require('../ambassador-payout');

const REGISTERABLE_PRODUCTS = ['single_course', 'bundle_5', 'complete_pack'];
// Packages scoped to courses the buyer picks, and how many they pick.
const COURSE_PICKS = { single_course: 1, bundle_5: 5 };

module.exports = function createNsctRegistrationRouter({
  authRequired, admissionsOnly, financeOnly, currentUser, asyncRoute,
  Users, Settings, mailer, isEmail, emailDomainExists, hi, limitLead,
  APP_URL, ADMISSIONS_EMAIL, FINANCE_EMAIL, Ambassadors,
}) {
  const router = express.Router();

  function admissionsOrFinance(req, res, next) {
    if (['admin', 'finance', 'student_coordinator'].includes(req.user.role)) return next();
    return res.status(403).json({ error: 'Not available for your role.' });
  }

  function money(n) { return 'PKR ' + Number(n || 0).toLocaleString('en-US'); }

  function splitFee(gross) {
    const tuition = Math.round(gross * 0.7), portal = Math.round(gross * 0.2);
    return [
      { label: 'Tuition fee', amount: tuition },
      { label: 'Portal & LMS fee', amount: portal },
      { label: 'Examination & certification fee', amount: Math.max(0, gross - tuition - portal) },
    ];
  }

  async function serial() {
    let s;
    let exists = true;
    while (exists) {
      s = `NSCT-CH-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const { rows } = await db.query('SELECT 1 FROM nsct_challans WHERE serial = $1', [s]);
      exists = rows.length > 0;
    }
    return s;
  }

  async function applyDiscountCode(codeRow, gross) {
    if (!codeRow) return { label: null, amount: 0 };
    const amount = codeRow.type === 'flat' ? Math.min(gross, codeRow.value) : Math.round(gross * (codeRow.value / 100));
    const label = `${codeRow.code} (${codeRow.type === 'flat' ? money(codeRow.value) : codeRow.value + '%'})`;
    return { label, amount };
  }

  // Migration 0018 adds the ambassador columns. It is also applied here, once
  // per process and idempotently, so a deploy that lands before
  // `node migrations/run.js --nsct` has been run can never break registration.
  let ambassadorColumns = null;
  function ensureAmbassadorColumns() {
    if (!ambassadorColumns) {
      ambassadorColumns = db.query('ALTER TABLE nsct_registrations ADD COLUMN IF NOT EXISTS ambassador_code TEXT, ADD COLUMN IF NOT EXISTS ambassador_name TEXT')
        .catch((e) => { ambassadorColumns = null; throw e; });
    }
    return ambassadorColumns;
  }

  // Ambassador referral: a flat AMBASSADOR_RULES.DISCOUNT_PCT off the plan
  // price. Only an active ambassador's code is accepted (deactivated ones are
  // rejected by Ambassadors.byCode).
  function findAmbassador(rawCode) {
    const code = String(rawCode || '').trim();
    if (!code) return { ambassador: null, error: null };
    if (!/^\d{4}$/.test(code)) return { ambassador: null, error: 'Ambassador codes are 4 digits - check the code or leave the field empty.' };
    const amb = Ambassadors.byCode(code);
    if (!amb) return { ambassador: null, error: 'That ambassador code is not recognised - check it with your ambassador or leave the field empty.' };
    return { ambassador: amb, error: null };
  }
  // The discount a registration gets: its ambassador code, else its discount code.
  async function discountForRegistration(r, gross) {
    if (r.ambassador_code) {
      return { label: `Ambassador referral ${r.ambassador_code} (${AMBASSADOR_RULES.DISCOUNT_PCT}%)`, amount: ambassadorDiscount(gross).amount, discountCodeId: null };
    }
    if (r.discount_code_id) {
      const { rows } = await db.query('SELECT * FROM nsct_discount_codes WHERE id = $1', [r.discount_code_id]);
      return { ...(await applyDiscountCode(rows[0], gross)), discountCodeId: r.discount_code_id };
    }
    return { label: null, amount: 0, discountCodeId: null };
  }

  async function findDiscountCode(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return { code: null, error: null };
    const { rows } = await db.query('SELECT * FROM nsct_discount_codes WHERE upper(code) = $1', [code]);
    const row = rows[0];
    if (!row || !row.active) return { code: null, error: 'That discount code is not recognised - check it or leave the field empty.' };
    if (row.expires_at && new Date(row.expires_at) < new Date()) return { code: null, error: 'That discount code has expired.' };
    if (row.max_uses != null && row.used_count >= row.max_uses) return { code: null, error: 'That discount code has already been fully redeemed.' };
    return { code: row, error: null };
  }

  async function registrationRow(id) {
    const { rows } = await db.query(
      `SELECT r.*, p.name AS product_name, p.price_pkr, dc.code AS discount_code
       FROM nsct_registrations r
       JOIN nsct_products p ON p.slug = r.product_slug
       LEFT JOIN nsct_discount_codes dc ON dc.id = r.discount_code_id
       WHERE r.id = $1`, [id]
    );
    return rows[0] || null;
  }

  async function challansFor(registrationId) {
    const { rows } = await db.query('SELECT * FROM nsct_challans WHERE registration_id = $1 ORDER BY id DESC', [registrationId]);
    return rows;
  }

  // pg returns DATE/TIMESTAMPTZ columns as JS Date objects; challanPdf and the
  // public verify page both expect plain 'YYYY-MM-DD' strings (same shape as
  // the main LMS's JSON-store challans).
  function dateStr(d) {
    if (!d) return null;
    const date = d instanceof Date ? d : new Date(d);
    return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
  }
  function challanView(c) {
    return {
      ...c, course_title: c.product_name, course_code: c.product_slug,
      deadline: dateStr(c.deadline), generated_at: dateStr(c.generated_at),
      sent_at: dateStr(c.sent_at), paid_confirmed_at: dateStr(c.paid_confirmed_at),
    };
  }

  /* ============================== PUBLIC: registration ============================== */
  router.post('/register', limitLead, asyncRoute(async (req, res) => {
    const b = req.body || {};
    if (b.company) return res.json({ ok: true }); // honeypot
    if (!REGISTERABLE_PRODUCTS.includes(b.product_slug)) return res.status(400).json({ error: 'Choose a valid plan to continue.' });
    if (!b.name || String(b.name).trim().length < 2) return res.status(400).json({ error: 'Enter your full name.' });
    if (!isEmail(b.email)) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (!(await emailDomainExists(b.email))) return res.status(400).json({ error: 'That email domain does not receive mail - check the spelling.' });
    if (!b.whatsapp || String(b.whatsapp).replace(/\D/g, '').length < 10) return res.status(400).json({ error: 'Enter your WhatsApp number (e.g. 03XX-XXXXXXX).' });

    let courseCodes = null;
    if (COURSE_PICKS[b.product_slug]) {
      const need = COURSE_PICKS[b.product_slug];
      const picked = [...new Set((Array.isArray(b.course_codes) ? b.course_codes : []).map((c) => String(c).toUpperCase()))];
      if (picked.length !== need) return res.status(400).json({ error: need === 1 ? 'Select which course you would like.' : `Select exactly ${need} courses.` });
      const { rows: valid } = await db.query('SELECT code FROM nsct_courses WHERE code = ANY($1)', [picked]);
      if (valid.length !== need) return res.status(400).json({ error: 'One of the selected courses was not found.' });
      courseCodes = picked.sort();
    }

    const email = String(b.email).trim().toLowerCase();
    const { rows: productRows } = await db.query('SELECT slug, name, price_pkr FROM nsct_products WHERE slug = $1 AND active', [b.product_slug]);
    const product = productRows[0];
    if (!product) return res.status(400).json({ error: 'That product is not available right now.' });

    // One registration per email, plan and course pick, so a student can still
    // buy a Single Course twice for two different courses.
    const { rows: existingReg } = await db.query(
      `SELECT id, challan_serial FROM nsct_registrations
       WHERE lower(email) = $1 AND product_slug = $2
         AND (course_codes IS NOT DISTINCT FROM $3::text[] OR $3::text[] IS NULL)`,
      [email, b.product_slug, courseCodes ? [...courseCodes].sort() : null]
    );
    if (existingReg.length) return res.json({ ok: true, existing: true, reference: `NSCT-R-${existingReg[0].id}`, message: 'A registration for this email and plan already exists. Check your inbox for the fee challan.' });

    const { code: discountCode, error: discountError } = await findDiscountCode(b.discount_code);
    if (discountError) return res.status(400).json({ error: discountError });
    await ensureAmbassadorColumns();
    const { ambassador, error: ambassadorError } = findAmbassador(b.ambassador_code);
    if (ambassadorError) return res.status(400).json({ error: ambassadorError });
    if (ambassador && discountCode) return res.status(400).json({ error: 'Use either an ambassador code or a discount code, not both.' });

    const existingUser = Users.allByLogin(email).find((u) => ['student', 'free'].includes(u.role)) || null;
    const receiptToken = crypto.randomBytes(32).toString('hex');

    const { rows } = await db.query(
      `INSERT INTO nsct_registrations (name, email, whatsapp, city, product_slug, discount_code_id, existing_user_id, note, receipt_token, course_codes, ambassador_code, ambassador_name)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [String(b.name).trim().slice(0, 120), email, String(b.whatsapp).trim().slice(0, 40), b.city ? String(b.city).trim().slice(0, 80) : null,
        product.slug, discountCode ? discountCode.id : null, existingUser ? existingUser.id : null, b.note ? String(b.note).trim().slice(0, 600) : null, receiptToken, courseCodes,
        ambassador ? ambassador.code : null, ambassador ? ambassador.name : null]
    );
    const r = rows[0];
    if (discountCode) await db.query('UPDATE nsct_discount_codes SET used_count = used_count + 1 WHERE id = $1', [discountCode.id]);

    // ---- Auto-generate and email the challan immediately ----
    let challanSent = false;
    try {
      const gross = product.price_pkr;
      const discount = await discountForRegistration(r, gross);
      const net = Math.max(0, gross - discount.amount);
      const studentId = existingUser && existingUser.reg_no ? existingUser.reg_no : 'NSCT-REG-' + String(r.id).padStart(5, '0');

      // 14-day payment deadline
      const deadlineDate = new Date();
      deadlineDate.setDate(deadlineDate.getDate() + 14);
      const deadline = deadlineDate.toISOString().slice(0, 10);

      const ch = {
        serial: await serial(), registration_id: r.id, product_slug: r.product_slug, product_name: product.name,
        student_name: r.name, student_email: r.email, student_id: studentId,
        gross_fee: gross, fee_parts: JSON.stringify(splitFee(gross)),
        discount_code_id: discount.discountCodeId, discount_label: discount.label,
        discount_amount: discount.amount, net_fee: net,
        deadline, bank_snapshot: JSON.stringify(Settings.bank()), generated_by: null,
      };
      const { rows: inserted } = await db.query(
        `INSERT INTO nsct_challans (serial, registration_id, product_slug, product_name, student_name, student_email, student_id, gross_fee, fee_parts, discount_code_id, discount_label, discount_amount, net_fee, deadline, bank_snapshot, generated_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING *`,
        [ch.serial, ch.registration_id, ch.product_slug, ch.product_name, ch.student_name, ch.student_email, ch.student_id,
          ch.gross_fee, ch.fee_parts, ch.discount_code_id, ch.discount_label, ch.discount_amount, ch.net_fee,
          ch.deadline, ch.bank_snapshot, ch.generated_by]
      );
      await db.query(`UPDATE nsct_registrations SET payment_stage = 'challan_issued', challan_serial = $1, updated_at = now() WHERE id = $2`, [ch.serial, r.id]);

      const challanRow = { ...inserted[0], product_name: product.name, product_slug: r.product_slug };
      const pdf = await challanPdf(challanView(challanRow), `${APP_URL}/nsct/challan?s=${ch.serial}`);
      const delivery = await mailer.send({
        to: r.email,
        subject: `EchoLens NSCT Prep - fee challan for ${product.name}`,
        text: `${hi(r.name)},\n\nThank you for registering for NSCT Prep (${product.name}).\n\nYour fee challan is attached. Amount payable: ${money(net)}. Deadline: ${deadline}.\n\nAfter paying, please email the transaction receipt to ${FINANCE_EMAIL} quoting challan ${ch.serial}.\n\nEchoLens Digital`,
        attachments: [{ filename: `NSCT-Challan-${ch.serial}.pdf`, content: pdf, contentType: 'application/pdf' }],
      });
      if (delivery.sent) {
        await db.query(`UPDATE nsct_challans SET sent_at = now() WHERE serial = $1`, [ch.serial]);
        await db.query(`UPDATE nsct_registrations SET payment_stage = 'challan_sent', updated_at = now() WHERE id = $1`, [r.id]);
        challanSent = true;
      }
    } catch (err) {
      console.error('Auto-challan failed for registration', r.id, err.message);
    }

    const admins = Users.all().filter((u) => u.role === 'admin' && u.email).map((u) => u.email);
    mailer.notify([ADMISSIONS_EMAIL, ...admins], `New NSCT registration - ${r.name}`,
      `${r.name} registered for NSCT Prep (${product.name}).\nEmail: ${r.email}\nWhatsApp: ${r.whatsapp}${r.city ? `\nCity: ${r.city}` : ''}${discountCode ? `\nDiscount code applied: ${discountCode.code}` : ''}${ambassador ? `\nAmbassador referral: code ${ambassador.code} (${ambassador.name}) - ${AMBASSADOR_RULES.DISCOUNT_PCT}% off applied to the challan.` : ''}\n\n${challanSent ? 'The fee challan has been automatically generated and emailed to the student.' : 'Auto-challan delivery failed — please generate and send the challan manually from the Admissions portal (NSCT tab).'}`);

    if (!challanSent) {
      mailer.notify(r.email, 'EchoLens NSCT Prep - registration received',
        `${hi(r.name)},\n\nWe have you down for the NSCT Prep ${product.name} plan. Our Admissions Office will email you the fee challan with payment details shortly.\n\nEchoLens Digital`);
    }

    res.json({
      ok: true,
      reference: `NSCT-R-${r.id}`,
      message: challanSent
        ? 'Registration complete! Your fee challan has been emailed to you — check your inbox (and spam folder).'
        : 'Registration saved. Our Admissions Office will email you the fee challan shortly.',
    });
  }));

  /* ============================== ADMISSIONS: discount codes ============================== */
  router.get('/admissions/discount-codes', authRequired, admissionsOnly, asyncRoute(async (req, res) => {
    const { rows } = await db.query('SELECT * FROM nsct_discount_codes ORDER BY created_at DESC');
    res.json({ codes: rows });
  }));
  router.post('/admissions/discount-codes', authRequired, admissionsOnly, asyncRoute(async (req, res) => {
    const { code, type, value, max_uses, expires_at, notes } = req.body || {};
    if (!code || !String(code).trim()) return res.status(400).json({ error: 'Give the code a name, e.g. NSCT10.' });
    if (!['percent', 'flat'].includes(type)) return res.status(400).json({ error: 'Choose percent or flat.' });
    if (!(Number(value) >= 0)) return res.status(400).json({ error: 'Enter a valid value.' });
    try {
      const { rows } = await db.query(
        `INSERT INTO nsct_discount_codes (code, type, value, max_uses, expires_at, notes, created_by) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
        [String(code).trim().toUpperCase().slice(0, 40), type, Math.round(Number(value)), max_uses ? Math.max(1, Math.round(Number(max_uses))) : null,
          expires_at || null, notes ? String(notes).trim().slice(0, 300) : null, req.user.id]
      );
      res.json({ ok: true, code: rows[0] });
    } catch (e) {
      if (String(e.message).includes('duplicate key')) return res.status(400).json({ error: 'That code already exists.' });
      throw e;
    }
  }));
  router.patch('/admissions/discount-codes/:id', authRequired, admissionsOnly, asyncRoute(async (req, res) => {
    const b = req.body || {};
    const fields = [], params = [];
    if (b.active !== undefined) { fields.push(`active = $${fields.length + 1}`); params.push(!!b.active); }
    if (b.value !== undefined) { fields.push(`value = $${fields.length + 1}`); params.push(Math.round(Number(b.value) || 0)); }
    if (b.max_uses !== undefined) { fields.push(`max_uses = $${fields.length + 1}`); params.push(b.max_uses ? Math.round(Number(b.max_uses)) : null); }
    if (b.expires_at !== undefined) { fields.push(`expires_at = $${fields.length + 1}`); params.push(b.expires_at || null); }
    if (b.notes !== undefined) { fields.push(`notes = $${fields.length + 1}`); params.push(String(b.notes).trim().slice(0, 300) || null); }
    if (!fields.length) return res.status(400).json({ error: 'Nothing to update.' });
    params.push(req.params.id);
    const { rows } = await db.query(`UPDATE nsct_discount_codes SET ${fields.join(', ')} WHERE id = $${params.length} RETURNING *`, params);
    if (!rows[0]) return res.status(404).json({ error: 'Discount code not found.' });
    res.json({ ok: true, code: rows[0] });
  }));
  router.delete('/admissions/discount-codes/:id', authRequired, admissionsOnly, asyncRoute(async (req, res) => {
    const { rows } = await db.query('SELECT used_count FROM nsct_discount_codes WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Discount code not found.' });
    if (rows[0].used_count > 0) return res.status(400).json({ error: 'This code has already been used by a registration - deactivate it instead of deleting it.' });
    await db.query('DELETE FROM nsct_discount_codes WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  }));

  /* ============================== ADMISSIONS: registrations & challans ============================== */
  router.get('/admissions/registrations', authRequired, admissionsOnly, asyncRoute(async (req, res) => {
    const { rows } = await db.query(
      `SELECT r.*, p.name AS product_name, p.price_pkr, dc.code AS discount_code
       FROM nsct_registrations r
       JOIN nsct_products p ON p.slug = r.product_slug
       LEFT JOIN nsct_discount_codes dc ON dc.id = r.discount_code_id
       ORDER BY r.id DESC`
    );
    const registrations = await Promise.all(rows.map(async (r) => ({ ...r, challans: (await challansFor(r.id)).map(challanView) })));
    res.json({ registrations, admissions_email: ADMISSIONS_EMAIL, finance_email: FINANCE_EMAIL });
  }));

  router.post('/admissions/registrations/:id/challan', authRequired, admissionsOnly, asyncRoute(async (req, res) => {
    const { deadline } = req.body || {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(deadline || ''))) return res.status(400).json({ error: 'Set a valid deadline date for this challan.' });
    const r = await registrationRow(req.params.id);
    if (!r) return res.status(404).json({ error: 'Registration not found.' });
    if (r.challan_serial) {
      const { rows } = await db.query('SELECT * FROM nsct_challans WHERE serial = $1', [r.challan_serial]);
      if (rows[0]) return res.json({ ok: true, existing: true, challan: challanView(rows[0]) });
    }
    const gross = r.price_pkr;
    const discount = await discountForRegistration(r, gross);
    const net = Math.max(0, gross - discount.amount);
    const existingUser = r.existing_user_id ? Users.byId(r.existing_user_id) : null;
    const studentId = existingUser && existingUser.reg_no ? existingUser.reg_no : 'NSCT-REG-' + String(r.id).padStart(5, '0');
    const ch = {
      serial: await serial(), registration_id: r.id, product_slug: r.product_slug, product_name: r.product_name,
      student_name: r.name, student_email: r.email, student_id: studentId,
      gross_fee: gross, fee_parts: JSON.stringify(splitFee(gross)),
      discount_code_id: discount.discountCodeId, discount_label: discount.label, discount_amount: discount.amount, net_fee: net,
      deadline, bank_snapshot: JSON.stringify(Settings.bank()), generated_by: req.user.id,
    };
    const { rows: inserted } = await db.query(
      `INSERT INTO nsct_challans (serial, registration_id, product_slug, product_name, student_name, student_email, student_id, gross_fee, fee_parts, discount_code_id, discount_label, discount_amount, net_fee, deadline, bank_snapshot, generated_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING *`,
      [ch.serial, ch.registration_id, ch.product_slug, ch.product_name, ch.student_name, ch.student_email, ch.student_id, ch.gross_fee, ch.fee_parts,
        ch.discount_code_id, ch.discount_label, ch.discount_amount, ch.net_fee, ch.deadline, ch.bank_snapshot, ch.generated_by]
    );
    await db.query(`UPDATE nsct_registrations SET payment_stage = 'challan_issued', challan_serial = $1, updated_at = now() WHERE id = $2`, [ch.serial, r.id]);
    res.json({ ok: true, challan: challanView(inserted[0]) });
  }));

  router.post('/admissions/challans/:serial/send', authRequired, admissionsOnly, asyncRoute(async (req, res) => {
    const { rows } = await db.query('SELECT * FROM nsct_challans WHERE serial = $1', [req.params.serial]);
    const c = rows[0];
    if (!c) return res.status(404).json({ error: 'Challan not found.' });
    let attachments;
    try {
      const pdf = await challanPdf(challanView(c), `${APP_URL}/nsct/challan?s=${c.serial}`);
      attachments = [{ filename: `NSCT-Challan-${c.serial}.pdf`, content: pdf, contentType: 'application/pdf' }];
    } catch (e) {
      console.error('NSCT challan PDF generation failed:', e.message);
      return res.status(500).json({ error: 'Could not generate the challan PDF - try again.' });
    }
    const delivery = await mailer.send({
      to: c.student_email, subject: 'EchoLens NSCT Prep - fee challan for ' + c.product_name,
      text: `Your fee challan is attached. Amount payable: ${money(c.net_fee)}. Deadline: ${c.deadline}. After paying, send the transaction record to ${FINANCE_EMAIL}.`,
      attachments,
    });
    if (!delivery.sent) return res.status(503).json({ error: 'The challan email could not be delivered. Try again.' });
    await db.query(`UPDATE nsct_challans SET sent_at = now() WHERE serial = $1`, [c.serial]);
    await db.query(`UPDATE nsct_registrations SET payment_stage = 'challan_sent', updated_at = now() WHERE id = $1 AND payment_stage IN ('new','challan_issued')`, [c.registration_id]);
    res.json({ ok: true, message: 'Challan emailed to the student.' });
  }));

  router.get('/admissions/challans/:serial/pdf', authRequired, admissionsOnly, asyncRoute(async (req, res) => {
    const { rows } = await db.query('SELECT * FROM nsct_challans WHERE serial = $1', [req.params.serial]);
    const c = rows[0];
    if (!c) return res.status(404).json({ error: 'Challan not found.' });
    const pdf = await challanPdf(challanView(c), `${APP_URL}/nsct/challan?s=${c.serial}`);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="NSCT-Challan-${c.serial}.pdf"`);
    res.send(pdf);
  }));

  /* ============================== FINANCE: verify & enroll ============================== */
  router.get('/finance/registrations', authRequired, financeOnly, asyncRoute(async (req, res) => {
    const { rows } = await db.query(
      `SELECT r.*, p.name AS product_name, p.price_pkr, dc.code AS discount_code
       FROM nsct_registrations r
       JOIN nsct_products p ON p.slug = r.product_slug
       LEFT JOIN nsct_discount_codes dc ON dc.id = r.discount_code_id
       WHERE r.payment_stage != 'new'
       ORDER BY r.id DESC`
    );
    const registrations = await Promise.all(rows.map(async (r) => ({ ...r, challans: (await challansFor(r.id)).map(challanView) })));
    res.json({ registrations, finance_email: FINANCE_EMAIL });
  }));

  router.post('/finance/registrations/:id/clear', authRequired, financeOnly, asyncRoute(async (req, res) => {
    const r = await registrationRow(req.params.id);
    if (!r || !r.challan_serial) return res.status(400).json({ error: 'The Admissions Office has not generated a challan for this registration yet.' });
    if (r.payment_stage === 'enrolled') return res.json({ ok: true, existing: true });
    const { rows: chRows } = await db.query('SELECT * FROM nsct_challans WHERE serial = $1', [r.challan_serial]);
    const c = chRows[0];
    if (!c) return res.status(404).json({ error: 'Challan not found.' });
    if (c.status !== 'paid') await db.query(`UPDATE nsct_challans SET status = 'paid', paid_confirmed_by = $1, paid_confirmed_at = now() WHERE serial = $2`, [req.user.id, c.serial]);

    // Link the existing main-LMS account if one matched at registration,
    // otherwise create a lightweight 'free' account so the student can log
    // in and use their NSCT entitlement.
    let u = r.existing_user_id ? Users.byId(r.existing_user_id) : null;
    if (!u) u = Users.allByLogin(r.email).find((x) => ['student', 'free'].includes(x.role)) || null;
    let password = null, freshAccount = false;
    if (!u) {
      if (!(await emailDomainExists(r.email))) return res.status(400).json({ error: 'That email domain does not receive mail - check with the student before confirming.' });
      const created = Users.create({ name: r.name, role: 'free', email: r.email });
      u = created.user; password = created.password; freshAccount = true;
    } else {
      // Existing account: keep their password. Resetting it on every purchase
      // would lock them out of their own login.
    }

    // Course-scoped packages get one entitlement per picked course.
    const grantCodes = COURSE_PICKS[r.product_slug] && r.course_codes && r.course_codes.length ? r.course_codes : [null];
    // All entitlements and the enrolled state are written in one transaction,
    // so a failure part-way never leaves a bundle half granted.
    await db.withTransaction(async (client) => {
      for (const code of grantCodes) {
        await client.query(
          `INSERT INTO nsct_entitlements (user_id, product_slug, course_code, granted_by, notes) VALUES ($1,$2,$3,$4,$5)
           ON CONFLICT (user_id, product_slug, course_code) DO NOTHING`,
          [u.id, r.product_slug, code, req.user.id, `NSCT registration #${r.id}, challan ${c.serial}`]
        );
      }
      await client.query(
        `UPDATE nsct_registrations SET payment_stage = 'enrolled', cleared_by = $1, cleared_at = now(), enrolled_user_id = $2, enrolled_by = $1, enrolled_at = now(), updated_at = now() WHERE id = $3`,
        [req.user.id, u.id, r.id]
      );
    });

    const emailSubject = freshAccount
      ? 'Welcome to EchoLens NSCT Prep - payment confirmed, your account is ready'
      : `Payment confirmed - NSCT Prep ${r.product_name} unlocked`;
    const emailBody = `${hi(u.name)},\n\nYour payment has been verified and you now have full access to NSCT Prep (${r.product_name}).\n\n${password ? `Here are your login credentials:\n\n  Username : ${u.username}\n  Email    : ${u.email}\n  Password : ${password}\n\nSign in at ${APP_URL}/nsct/app using your email (or username) and the password above.\nWe recommend changing your password from your profile after your first login.` : `Sign in at ${APP_URL}/nsct/app with your existing EchoLens login (${u.email}). If you forgot your password, use "Forgot password" on the sign-in page.`}\n\nEchoLens Digital`;
    mailer.notify(r.email, emailSubject, emailBody);
    res.json({ ok: true, credentials: { username: u.username, password: password || null } });
  }));

  /* ============================== SEARCH: by challan no, student id or email ============================== */
  router.get('/search', authRequired, admissionsOrFinance, asyncRoute(async (req, res) => {
    const q = String(req.query.q || '').trim();
    if (q.length < 2) return res.status(400).json({ error: 'Enter a challan number, student ID or email to search.' });
    const { rows } = await db.query(
      `SELECT c.*, r.payment_stage, r.whatsapp, r.city
       FROM nsct_challans c
       JOIN nsct_registrations r ON r.id = c.registration_id
       WHERE c.serial ILIKE $1 OR c.student_id ILIKE $1 OR c.student_email ILIKE $1
       ORDER BY c.generated_at DESC LIMIT 30`,
      [`%${q}%`]
    );
    res.json({ results: rows.map(challanView) });
  }));

  /* ============================== LEADERBOARD ============================== */
  router.get('/leaderboard', authRequired, asyncRoute(async (req, res) => {
    const { rows } = await db.query(
      `SELECT user_id, COUNT(*) AS tests_taken, SUM(score) AS total_score, SUM(total) AS total_possible
       FROM nsct_attempts
       WHERE submitted_at IS NOT NULL AND total > 0
       GROUP BY user_id
       HAVING SUM(total) > 0
       ORDER BY (SUM(score)::float / SUM(total)) DESC
       LIMIT 100`
    );
    const board = rows.map((r, i) => {
      const u = Users.byId(r.user_id);
      const pct = Math.round((Number(r.total_score) / Number(r.total_possible)) * 1000) / 10;
      return { rank: i + 1, user_id: r.user_id, name: u ? u.name : 'Former student', tests_taken: +r.tests_taken, pct };
    });
    const me = board.find((b) => b.user_id === req.user.id) || null;
    res.json({ leaderboard: board.slice(0, 50), me });
  }));

  /* ============================== DISCUSSION FORUM ============================== */
  router.get('/discussions', authRequired, asyncRoute(async (req, res) => {
    const courseCode = String(req.query.course_code || '').trim();
    const topicId = req.query.topic_id ? Number(req.query.topic_id) : null;
    if (!courseCode) return res.status(400).json({ error: 'A course is required.' });
    const { rows: courseRows } = await db.query('SELECT id FROM nsct_courses WHERE code = $1', [courseCode]);
    if (!courseRows[0]) return res.status(404).json({ error: 'Course not found.' });
    const params = [courseRows[0].id];
    let where = 'course_id = $1 AND deleted = false';
    if (topicId) { params.push(topicId); where += ` AND topic_id = $${params.length}`; }
    else where += ' AND topic_id IS NULL';
    const { rows } = await db.query(`SELECT * FROM nsct_discussion_posts WHERE ${where} ORDER BY created_at ASC`, params);
    res.json({ posts: rows.map((p) => ({ ...p, is_own: p.user_id === req.user.id })) });
  }));
  router.post('/discussions', authRequired, asyncRoute(async (req, res) => {
    const { course_code, topic_id, parent_id, body } = req.body || {};
    if (!body || !String(body).trim()) return res.status(400).json({ error: 'Write something first.' });
    if (String(body).trim().length > 4000) return res.status(400).json({ error: 'Keep posts under 4000 characters.' });
    const { rows: courseRows } = await db.query('SELECT id FROM nsct_courses WHERE code = $1', [String(course_code || '').trim()]);
    if (!courseRows[0]) return res.status(404).json({ error: 'Course not found.' });
    const { rows } = await db.query(
      `INSERT INTO nsct_discussion_posts (course_id, topic_id, parent_id, user_id, user_name, body) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [courseRows[0].id, topic_id || null, parent_id || null, req.user.id, req.user.name, String(body).trim()]
    );
    res.json({ ok: true, post: { ...rows[0], is_own: true } });
  }));
  router.patch('/discussions/:id', authRequired, asyncRoute(async (req, res) => {
    const { body } = req.body || {};
    if (!body || !String(body).trim()) return res.status(400).json({ error: 'Write something first.' });
    const { rows: existing } = await db.query('SELECT user_id FROM nsct_discussion_posts WHERE id = $1 AND deleted = false', [req.params.id]);
    if (!existing[0]) return res.status(404).json({ error: 'Post not found.' });
    if (existing[0].user_id !== req.user.id) return res.status(403).json({ error: 'You can only edit your own posts.' });
    const { rows } = await db.query('UPDATE nsct_discussion_posts SET body = $1, edited_at = now() WHERE id = $2 RETURNING *', [String(body).trim().slice(0, 4000), req.params.id]);
    res.json({ ok: true, post: { ...rows[0], is_own: true } });
  }));
  router.delete('/discussions/:id', authRequired, asyncRoute(async (req, res) => {
    const { rows: existing } = await db.query('SELECT user_id FROM nsct_discussion_posts WHERE id = $1', [req.params.id]);
    if (!existing[0]) return res.status(404).json({ error: 'Post not found.' });
    if (existing[0].user_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'You can only delete your own posts.' });
    await db.query('UPDATE nsct_discussion_posts SET deleted = true WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  }));

  return router;
};
