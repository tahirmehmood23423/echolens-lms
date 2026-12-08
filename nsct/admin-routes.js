'use strict';

const express = require('express');
const crypto = require('crypto');
const db = require('../db');

module.exports = function createNsctAdminRouter({ currentUser, authRequired, adminRequired }) {
  const router = express.Router();

  function nsctAuth(req, res, next) {
    const u = currentUser(req);
    if (!u) return res.status(401).json({ error: 'Please sign in.' });
    req.nsctUser = u;
    next();
  }

  function nsctAdmin(req, res, next) {
    if (req.nsctUser.role !== 'admin') return res.status(403).json({ error: 'Admin access only.' });
    next();
  }

  router.use(nsctAuth, nsctAdmin);

  async function auditLog(req, action, targetType, targetId, detail) {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    await db.query(
      'INSERT INTO nsct_audit_log (admin_id, action, target_type, target_id, detail, ip) VALUES ($1,$2,$3,$4,$5,$6)',
      [req.nsctUser.id, action, targetType || null, targetId ? String(targetId) : null, detail ? JSON.stringify(detail) : null, ip]
    ).catch(err => console.error('Audit log error:', err.message));
  }

  // ---------- CONTENT SEEDING ----------

  router.get('/content-status', async (req, res) => {
    try {
      res.json(await require('./seed-all').contentStatus(db));
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Re-runs every content importer (the same ones that run on server start)
  // and reports each step, so a failed import is visible instead of silent.
  router.post('/reseed', async (req, res) => {
    try {
      const seed = require('./seed-all');
      const steps = await seed.runAll();
      await auditLog(req, 'reseed', 'content', null, { failed: steps.filter((s) => !s.ok).map((s) => s.step) });
      res.json({ steps, status: await seed.contentStatus(db) });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // ---------- DASHBOARD ----------

  router.get('/dashboard', async (req, res) => {
    try {
      const [profiles, attempts, entitlements, waitlist, analytics, questions, errorReports] = await Promise.all([
        db.query('SELECT COUNT(*) as count FROM nsct_profiles'),
        db.query("SELECT COUNT(*) as count, AVG(score) as avg_score FROM nsct_attempts WHERE submitted_at IS NOT NULL"),
        db.query('SELECT product_slug, COUNT(*) as count FROM nsct_entitlements GROUP BY product_slug'),
        db.query('SELECT plan, COUNT(*) as count FROM nsct_waitlist GROUP BY plan'),
        db.query("SELECT event, COUNT(*) as count FROM nsct_analytics GROUP BY event ORDER BY count DESC LIMIT 20"),
        db.query("SELECT set_type, status, COUNT(*) as count FROM nsct_questions GROUP BY set_type, status"),
        db.query("SELECT status, COUNT(*) as count FROM nsct_error_reports GROUP BY status"),
      ]);

      const products = {};
      entitlements.rows.forEach(r => { products[r.product_slug] = +r.count; });

      let revenue = 0;
      const { rows: productPrices } = await db.query('SELECT slug, price_pkr FROM nsct_products');
      const priceMap = {};
      productPrices.forEach(p => { priceMap[p.slug] = p.price_pkr; });
      entitlements.rows.forEach(r => { revenue += (+r.count) * (priceMap[r.product_slug] || 0); });

      res.json({
        total_users: +profiles.rows[0].count,
        total_attempts: +attempts.rows[0].count,
        avg_score: attempts.rows[0].avg_score ? +parseFloat(attempts.rows[0].avg_score).toFixed(1) : 0,
        entitlements_by_product: products,
        estimated_revenue: revenue,
        waitlist_by_plan: Object.fromEntries(waitlist.rows.map(r => [r.plan, +r.count])),
        analytics: analytics.rows,
        questions_by_type: questions.rows,
        error_reports: Object.fromEntries(errorReports.rows.map(r => [r.status, +r.count])),
      });
    } catch (err) {
      console.error('NSCT admin dashboard error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- CONTENT LIBRARY ----------

  router.get('/questions', async (req, res) => {
    try {
      const { course, set_type, status, topic, search, page } = req.query;
      const conditions = [];
      const params = [];
      let idx = 1;

      if (course) { conditions.push(`c.code = $${idx++}`); params.push(course.toUpperCase()); }
      if (set_type) { conditions.push(`q.set_type = $${idx++}`); params.push(set_type); }
      if (status) { conditions.push(`q.status::text = $${idx++}`); params.push(status); }
      if (topic) { conditions.push(`t.title ILIKE $${idx++}`); params.push(`%${topic}%`); }
      if (search) { conditions.push(`(q.code ILIKE $${idx} OR q.stem ILIKE $${idx})`); params.push(`%${search}%`); idx++; }

      const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
      const offset = Math.max(0, ((parseInt(page) || 1) - 1) * 50);

      const countQ = await db.query(`SELECT COUNT(*) as total FROM nsct_questions q JOIN nsct_courses c ON c.id = q.course_id LEFT JOIN nsct_topics t ON t.id = q.topic_id ${where}`, params);

      const { rows } = await db.query(`
        SELECT q.id, q.code, q.set_type, q.status::text as status, q.level, q.difficulty, q.stem,
               q.version, q.content_hash, q.created_at,
               c.code as course_code, c.name as course_name,
               t.title as topic_name
        FROM nsct_questions q
        JOIN nsct_courses c ON c.id = q.course_id
        LEFT JOIN nsct_topics t ON t.id = q.topic_id
        ${where}
        ORDER BY c.sort_order, q.code
        LIMIT 50 OFFSET $${idx}
      `, [...params, offset]);

      res.json({ questions: rows, total: +countQ.rows[0].total, page: Math.floor(offset / 50) + 1 });
    } catch (err) {
      console.error('NSCT admin questions error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // Manually authored question (seeded content comes in through npm run migrate:nsct
  // instead - this is the one path for anything added straight from the admin portal).
  router.post('/questions', async (req, res) => {
    try {
      const b = req.body || {};
      const required = ['course', 'set_type', 'level', 'ga', 'competency', 'difficulty', 'stem',
        'option_a', 'option_b', 'option_c', 'option_d', 'answer', 'explanation', 'why_a', 'why_b', 'why_c', 'why_d'];
      for (const key of required) {
        if (!String(b[key] || '').trim()) return res.status(400).json({ error: `Missing ${key}.` });
      }
      if (!['diagnostic', 'sample', 'bank', 'mock'].includes(b.set_type)) return res.status(400).json({ error: 'Invalid set_type.' });
      const answer = String(b.answer).toUpperCase();
      if (!['A', 'B', 'C', 'D'].includes(answer)) return res.status(400).json({ error: 'Answer must be A, B, C or D.' });
      // Mock questions are numbered by which of the 6 full mocks they belong
      // to (M1-PF-01 .. M6-PF-01), unlike the other set types' flat prefix.
      let mockNo = null;
      if (b.set_type === 'mock') {
        mockNo = parseInt(b.mock_no, 10);
        if (!Number.isInteger(mockNo) || mockNo < 1 || mockNo > 6) return res.status(400).json({ error: 'Pick which mock (1-6) this question belongs to.' });
      }

      const courseCode = String(b.course).toUpperCase();
      const { rows: courseRows } = await db.query('SELECT id FROM nsct_courses WHERE code = $1', [courseCode]);
      if (!courseRows.length) return res.status(400).json({ error: 'Unknown course.' });
      const courseId = courseRows[0].id;

      let topicId = null;
      if (b.topic_id) {
        const { rows: topicRows } = await db.query('SELECT id FROM nsct_topics WHERE id = $1 AND course_id = $2', [parseInt(b.topic_id, 10), courseId]);
        if (!topicRows.length) return res.status(400).json({ error: 'That topic does not belong to this course.' });
        topicId = topicRows[0].id;
      }

      // Question codes follow the seeded convention, e.g. B-OS-021: next free
      // number after whatever is already in this course+type.
      const prefix = b.set_type === 'mock' ? `M${mockNo}` : { diagnostic: 'D', sample: 'S', bank: 'B' }[b.set_type];
      const { rows: codeRows } = await db.query(
        `SELECT code FROM nsct_questions WHERE code ~ $1 ORDER BY (regexp_replace(code, '\\D', '', 'g'))::int DESC LIMIT 1`,
        [`^${prefix}-${courseCode}-\\d+$`]
      );
      let nextNum = 1;
      if (codeRows.length) { const m = codeRows[0].code.match(/(\d+)$/); if (m) nextNum = parseInt(m[1], 10) + 1; }
      const code = `${prefix}-${courseCode}-${String(nextNum).padStart(b.set_type === 'bank' ? 3 : 2, '0')}`;

      const contentHash = crypto.createHash('sha256')
        .update([b.stem, b.option_a, b.option_b, b.option_c, b.option_d, answer, b.explanation].join('|'), 'utf8')
        .digest('hex');

      const { rows } = await db.query(`
        INSERT INTO nsct_questions
          (code, course_id, topic_id, set_type, level, ga, competency, difficulty,
           stem, code_snippet, code_lang, option_a, option_b, option_c, option_d,
           answer, explanation, why_a, why_b, why_c, why_d, status, content_hash, version)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,'draft',$22,1)
        RETURNING id
      `, [
        code, courseId, topicId, b.set_type, b.level, b.ga, b.competency, b.difficulty,
        String(b.stem).trim(), b.code_snippet || null, b.code_lang || null,
        b.option_a, b.option_b, b.option_c, b.option_d,
        answer, b.explanation, b.why_a, b.why_b, b.why_c, b.why_d,
        contentHash,
      ]);

      await auditLog(req, 'question_create', 'question', rows[0].id, { code });
      res.json({ ok: true, id: rows[0].id, code });
    } catch (err) {
      console.error('NSCT admin question create error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.get('/questions/:id', async (req, res) => {
    try {
      const { rows } = await db.query(`
        SELECT q.*, c.code as course_code, c.name as course_name, t.title as topic_name
        FROM nsct_questions q
        JOIN nsct_courses c ON c.id = q.course_id
        LEFT JOIN nsct_topics t ON t.id = q.topic_id
        WHERE q.id = $1
      `, [parseInt(req.params.id)]);
      if (!rows.length) return res.status(404).json({ error: 'Question not found.' });
      res.json({ question: rows[0] });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.patch('/questions/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const allowed = ['status', 'level', 'ga', 'competency', 'difficulty'];
      const updates = [];
      const params = [];
      let idx = 1;

      for (const key of allowed) {
        if (req.body[key] !== undefined) {
          if (key === 'status') {
            updates.push(`status = $${idx++}::nsct_question_status`);
          } else {
            updates.push(`${key} = $${idx++}`);
          }
          params.push(req.body[key]);
        }
      }

      if (!updates.length) return res.status(400).json({ error: 'Nothing to update.' });

      params.push(id);
      await db.query(`UPDATE nsct_questions SET ${updates.join(', ')} WHERE id = $${idx}`, params);
      await auditLog(req, 'question_update', 'question', id, req.body);
      res.json({ ok: true });
    } catch (err) {
      console.error('NSCT admin question update error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.get('/questions/export', async (req, res) => {
    try {
      const { course, set_type } = req.query;
      const conditions = [];
      const params = [];
      let idx = 1;
      if (course) { conditions.push(`c.code = $${idx++}`); params.push(course.toUpperCase()); }
      if (set_type) { conditions.push(`q.set_type = $${idx++}`); params.push(set_type); }
      const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

      const { rows } = await db.query(`
        SELECT q.code, q.set_type, q.status::text as status, q.level, q.ga, q.competency, q.difficulty,
               q.stem, q.code_snippet, q.code_lang,
               q.option_a, q.option_b, q.option_c, q.option_d,
               q.answer, q.explanation, q.why_a, q.why_b, q.why_c, q.why_d,
               q.version, q.content_hash,
               c.code as course_code, t.title as topic_name
        FROM nsct_questions q
        JOIN nsct_courses c ON c.id = q.course_id
        LEFT JOIN nsct_topics t ON t.id = q.topic_id
        ${where}
        ORDER BY c.sort_order, q.code
      `, params);

      await auditLog(req, 'questions_export', null, null, { course, set_type, count: rows.length });
      res.json({ questions: rows });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- TOPICS / NOTES ----------

  router.get('/topics', async (req, res) => {
    try {
      const { rows } = await db.query(`
        SELECT t.id, t.course_id, t.title, t.is_free, t.sort_order, t.version, t.content_hash,
               LENGTH(t.notes_md) as notes_length,
               c.code as course_code, c.name as course_name
        FROM nsct_topics t
        JOIN nsct_courses c ON c.id = t.course_id
        ORDER BY c.sort_order, t.sort_order
      `);
      res.json({ topics: rows });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // Full topic incl. notes_md, so a teacher can proofread it exactly as a
  // student would see it (list view above only shows metadata and a length).
  router.get('/topics/:id', async (req, res) => {
    try {
      const { rows } = await db.query(`
        SELECT t.*, c.code as course_code, c.name as course_name
        FROM nsct_topics t
        JOIN nsct_courses c ON c.id = t.course_id
        WHERE t.id = $1
      `, [parseInt(req.params.id, 10)]);
      if (!rows.length) return res.status(404).json({ error: 'Topic not found.' });
      res.json({ topic: rows[0] });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.patch('/topics/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);

      // Check the row exists; fetch versioning cols only if they're present
      // (migration 0013 adds content_hash/version — handle gracefully if pending)
      let existing;
      try {
        const { rows } = await db.query('SELECT content_hash, version FROM nsct_topics WHERE id = $1', [id]);
        if (!rows.length) return res.status(404).json({ error: 'Topic not found.' });
        existing = rows[0];
      } catch (colErr) {
        // content_hash/version columns don't exist yet — just check the row
        const { rows } = await db.query('SELECT id FROM nsct_topics WHERE id = $1', [id]);
        if (!rows.length) return res.status(404).json({ error: 'Topic not found.' });
        existing = {};
      }

      const b = req.body || {};
      const updates = [];
      const params = [];
      let idx = 1;

      if (b.notes_md !== undefined) {
        updates.push(`notes_md = $${idx++}`); params.push(b.notes_md);
        // Only update versioning cols if they exist in the DB
        if (existing.content_hash !== undefined) {
          const newHash = crypto.createHash('sha256').update(String(b.notes_md), 'utf8').digest('hex');
          if (newHash !== existing.content_hash) {
            updates.push(`content_hash = $${idx++}`); params.push(newHash);
            updates.push(`version = $${idx++}`); params.push((existing.version || 1) + 1);
          }
        }
      }
      if (b.is_free !== undefined) { updates.push(`is_free = $${idx++}`); params.push(!!b.is_free); }
      if (b.title !== undefined && String(b.title).trim()) { updates.push(`title = $${idx++}`); params.push(String(b.title).trim()); }

      if (!updates.length) return res.status(400).json({ error: 'Nothing to update.' });

      params.push(id);
      await db.query(`UPDATE nsct_topics SET ${updates.join(', ')} WHERE id = $${idx}`, params);
      await auditLog(req, 'topic_update', 'topic', id, { fields: Object.keys(b) });
      res.json({ ok: true });
    } catch (err) {
      console.error('NSCT admin topic update error:', err);
      res.status(500).json({ error: 'Something went wrong: ' + err.message });
    }
  });

  // ---------- ERROR REPORTS ----------

  router.get('/error-reports', async (req, res) => {
    try {
      const status = req.query.status || 'open';
      const { rows } = await db.query(`
        SELECT er.id, er.user_id, er.question_id, er.report_text, er.status, er.admin_notes,
               er.resolved_by, er.created_at, er.resolved_at,
               q.code as question_code, q.stem as question_stem,
               c.code as course_code
        FROM nsct_error_reports er
        JOIN nsct_questions q ON q.id = er.question_id
        JOIN nsct_courses c ON c.id = q.course_id
        WHERE er.status = $1
        ORDER BY er.created_at DESC
        LIMIT 100
      `, [status]);
      res.json({ reports: rows });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.patch('/error-reports/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, admin_notes } = req.body || {};
      if (!status || !['resolved', 'dismissed'].includes(status)) {
        return res.status(400).json({ error: 'Status must be resolved or dismissed.' });
      }

      await db.query(
        'UPDATE nsct_error_reports SET status = $1, admin_notes = $2, resolved_by = $3, resolved_at = now() WHERE id = $4',
        [status, admin_notes || null, req.nsctUser.id, id]
      );
      await auditLog(req, 'error_report_' + status, 'error_report', id, { admin_notes });
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- ENTITLEMENTS ----------

  router.get('/entitlements', async (req, res) => {
    try {
      const { user_id, product } = req.query;
      const conditions = [];
      const params = [];
      let idx = 1;
      if (user_id) { conditions.push(`e.user_id = $${idx++}`); params.push(parseInt(user_id)); }
      if (product) { conditions.push(`e.product_slug = $${idx++}`); params.push(product); }
      const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

      const { rows } = await db.query(`
        SELECT e.*, p.name as product_name, p.price_pkr
        FROM nsct_entitlements e
        JOIN nsct_products p ON p.slug = e.product_slug
        ${where}
        ORDER BY e.granted_at DESC
        LIMIT 200
      `, params);
      res.json({ entitlements: rows });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.post('/entitlements', async (req, res) => {
    try {
      const { user_id, product_slug, course_code, expires_at, notes } = req.body || {};
      if (!user_id || !product_slug) {
        return res.status(400).json({ error: 'user_id and product_slug are required.' });
      }

      const { rows: products } = await db.query('SELECT slug FROM nsct_products WHERE slug = $1', [product_slug]);
      if (!products.length) return res.status(400).json({ error: 'Unknown product.' });

      await db.query(`
        INSERT INTO nsct_entitlements (user_id, product_slug, course_code, expires_at, granted_by, notes)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT ON CONSTRAINT nsct_entitlements_unique DO UPDATE SET
          expires_at = EXCLUDED.expires_at, granted_by = EXCLUDED.granted_by, notes = EXCLUDED.notes
      `, [user_id, product_slug, course_code || null, expires_at || null, req.nsctUser.id, notes || null]);

      await auditLog(req, 'entitlement_grant', 'entitlement', user_id, { product_slug, course_code, notes });
      res.json({ ok: true });
    } catch (err) {
      console.error('NSCT admin entitlement error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.delete('/entitlements/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { rows } = await db.query('SELECT * FROM nsct_entitlements WHERE id = $1', [id]);
      if (!rows.length) return res.status(404).json({ error: 'Entitlement not found.' });

      await db.query('DELETE FROM nsct_entitlements WHERE id = $1', [id]);
      await auditLog(req, 'entitlement_revoke', 'entitlement', id, { user_id: rows[0].user_id, product_slug: rows[0].product_slug });
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.post('/entitlements/bulk-grant', async (req, res) => {
    try {
      const { product_slug, notes } = req.body || {};
      if (!product_slug) return res.status(400).json({ error: 'product_slug required.' });

      let granted = 0;

      // 1. Grant to all nsct_profiles users who have no active entitlement yet
      const { rows: profileUsers } = await db.query(`
        SELECT p.user_id FROM nsct_profiles p
        WHERE NOT EXISTS (
          SELECT 1 FROM nsct_entitlements e
          WHERE e.user_id = p.user_id
            AND (e.expires_at IS NULL OR e.expires_at > now())
        )
      `);
      for (const u of profileUsers) {
        await db.query(`
          INSERT INTO nsct_entitlements (user_id, product_slug, granted_by, notes)
          VALUES ($1, $2, $3, $4)
          ON CONFLICT ON CONSTRAINT nsct_entitlements_unique DO NOTHING
        `, [u.user_id, product_slug, req.nsctUser.id, notes || 'Bulk grant by admin']);
        granted++;
      }

      // 2. Re-grant enrolled students from nsct_registrations who lost their entitlement
      //    (enrolled before migration 0013 was applied). Uses each student's own product_slug.
      const { rows: regUsers } = await db.query(`
        SELECT DISTINCT r.enrolled_user_id, r.product_slug, r.course_codes
        FROM nsct_registrations r
        WHERE r.payment_stage = 'enrolled'
          AND r.enrolled_user_id IS NOT NULL
          AND NOT EXISTS (
            SELECT 1 FROM nsct_entitlements e
            WHERE e.user_id = r.enrolled_user_id
              AND (e.expires_at IS NULL OR e.expires_at > now())
          )
      `).catch(() => ({ rows: [] })); // table may not exist on older schemas
      for (const r of regUsers) {
        // Course-scoped packages are re-granted per picked course, never unscoped.
        const codes = r.course_codes && r.course_codes.length ? r.course_codes : [null];
        for (const code of codes) {
          await db.query(`
            INSERT INTO nsct_entitlements (user_id, product_slug, course_code, granted_by, notes)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT ON CONSTRAINT nsct_entitlements_unique DO NOTHING
          `, [r.enrolled_user_id, r.product_slug, code, req.nsctUser.id, 'Re-granted from registration record']);
        }
        granted++;
      }

      await auditLog(req, 'entitlement_bulk_grant', 'entitlement', null, { product_slug, granted });
      res.json({ ok: true, granted });
    } catch (err) {
      console.error('Bulk grant error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- USERS ----------

  router.get('/users', async (req, res) => {
    try {
      const { search, page } = req.query;
      const offset = Math.max(0, ((parseInt(page) || 1) - 1) * 50);
      let where = '';
      const params = [];
      let idx = 1;

      if (search) {
        where = `WHERE p.user_id::text = $${idx} OR p.university ILIKE $${idx + 1} OR p.programme ILIKE $${idx + 1}`;
        params.push(search, `%${search}%`);
        idx += 2;
      }

      const { rows } = await db.query(`
        SELECT p.user_id, p.whatsapp, p.university, p.programme, p.semester, p.city, p.created_at,
          (SELECT COUNT(*) FROM nsct_attempts a WHERE a.user_id = p.user_id AND a.submitted_at IS NOT NULL) as attempts,
          (SELECT MAX(a.score) FROM nsct_attempts a WHERE a.user_id = p.user_id AND a.submitted_at IS NOT NULL) as best_score,
          (SELECT array_agg(DISTINCT e.product_slug) FROM nsct_entitlements e WHERE e.user_id = p.user_id AND (e.expires_at IS NULL OR e.expires_at > now())) as products
        FROM nsct_profiles p
        ${where}
        ORDER BY p.created_at DESC
        LIMIT 50 OFFSET $${idx}
      `, [...params, offset]);

      const countQ = await db.query(`SELECT COUNT(*) as total FROM nsct_profiles p ${where}`, params);

      res.json({ users: rows, total: +countQ.rows[0].total, page: Math.floor(offset / 50) + 1 });
    } catch (err) {
      console.error('NSCT admin users error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- UNIVERSITY BATCHES ----------

  router.get('/university-batches', async (req, res) => {
    try {
      const { rows } = await db.query('SELECT * FROM nsct_university_batches ORDER BY created_at DESC');
      res.json({ batches: rows });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.post('/university-batches', async (req, res) => {
    try {
      const { university_name, programme, contact_name, contact_email, contact_whatsapp, notes } = req.body || {};
      if (!university_name) return res.status(400).json({ error: 'University name is required.' });

      const { rows: [batch] } = await db.query(`
        INSERT INTO nsct_university_batches (university_name, programme, contact_name, contact_email, contact_whatsapp, notes)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id
      `, [university_name, programme || null, contact_name || null, contact_email || null, contact_whatsapp || null, notes || null]);

      await auditLog(req, 'university_batch_create', 'university_batch', batch.id, { university_name });
      res.json({ ok: true, id: batch.id });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.post('/university-batches/:id/import-students', async (req, res) => {
    try {
      const batchId = parseInt(req.params.id);
      const { students } = req.body || {};
      if (!Array.isArray(students) || !students.length) {
        return res.status(400).json({ error: 'Provide a students array with name and email.' });
      }

      const { rows: [batch] } = await db.query('SELECT * FROM nsct_university_batches WHERE id = $1', [batchId]);
      if (!batch) return res.status(404).json({ error: 'Batch not found.' });

      const added = [];
      const skipped = [];

      for (const s of students) {
        if (!s.name || !s.email) { skipped.push({ ...s, reason: 'missing name or email' }); continue; }

        const { rows: existing } = await db.query(
          'SELECT id FROM nsct_entitlements WHERE user_id = (SELECT user_id FROM nsct_profiles WHERE user_id IN (SELECT id FROM nsct_profiles WHERE user_id = $1) LIMIT 1) AND product_slug = $2',
          [s.user_id, 'university_licence']
        );

        if (!s.user_id) {
          skipped.push({ ...s, reason: 'user_id required (student must have an LMS account)' });
          continue;
        }

        try {
          await db.query(`
            INSERT INTO nsct_entitlements (user_id, product_slug, granted_by, notes)
            VALUES ($1, 'university_licence', $2, $3)
            ON CONFLICT ON CONSTRAINT nsct_entitlements_unique DO NOTHING
          `, [s.user_id, req.nsctUser.id, `University batch #${batchId}`]);
          added.push({ name: s.name, email: s.email, user_id: s.user_id });
        } catch (e) {
          skipped.push({ ...s, reason: e.message });
        }
      }

      await db.query('UPDATE nsct_university_batches SET student_count = $1 WHERE id = $2', [added.length, batchId]);
      await auditLog(req, 'university_batch_import', 'university_batch', batchId, { added: added.length, skipped: skipped.length });
      res.json({ ok: true, added, skipped });
    } catch (err) {
      console.error('NSCT admin import error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- QUESTION QUALITY ANALYTICS ----------

  router.get('/quality', async (req, res) => {
    try {
      const { course } = req.query;
      let courseFilter = '';
      const params = [];
      if (course) { courseFilter = 'AND c.code = $1'; params.push(course.toUpperCase()); }

      const { rows } = await db.query(`
        SELECT q.id, q.code, q.stem, q.difficulty, q.set_type, q.status::text as status,
               c.code as course_code, t.title as topic_name,
               COUNT(DISTINCT pa.id) as total_answers,
               SUM(CASE WHEN pa.is_correct THEN 1 ELSE 0 END)::float / NULLIF(COUNT(pa.id), 0) as p_value,
               SUM(CASE WHEN pa.chosen = 'A' THEN 1 ELSE 0 END) as pick_a,
               SUM(CASE WHEN pa.chosen = 'B' THEN 1 ELSE 0 END) as pick_b,
               SUM(CASE WHEN pa.chosen = 'C' THEN 1 ELSE 0 END) as pick_c,
               SUM(CASE WHEN pa.chosen = 'D' THEN 1 ELSE 0 END) as pick_d
        FROM nsct_questions q
        JOIN nsct_courses c ON c.id = q.course_id
        LEFT JOIN nsct_topics t ON t.id = q.topic_id
        LEFT JOIN nsct_practice_answers pa ON pa.question_id = q.id
        WHERE q.status = 'approved' ${courseFilter}
        GROUP BY q.id, q.code, q.stem, q.difficulty, q.set_type, q.status, c.code, t.title
        HAVING COUNT(pa.id) >= 5
        ORDER BY c.code, q.code
      `, params);

      res.json({ questions: rows });
    } catch (err) {
      console.error('NSCT admin quality error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- AUDIT LOG ----------

  router.get('/audit-log', async (req, res) => {
    try {
      const { admin_id, action, page } = req.query;
      const conditions = [];
      const params = [];
      let idx = 1;
      if (admin_id) { conditions.push(`admin_id = $${idx++}`); params.push(parseInt(admin_id)); }
      if (action) { conditions.push(`action ILIKE $${idx++}`); params.push(`%${action}%`); }
      const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
      const offset = Math.max(0, ((parseInt(page) || 1) - 1) * 50);

      const { rows } = await db.query(`
        SELECT * FROM nsct_audit_log ${where} ORDER BY created_at DESC LIMIT 50 OFFSET $${idx}
      `, [...params, offset]);

      res.json({ entries: rows });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- WAITLIST ----------

  router.get('/waitlist', async (req, res) => {
    try {
      const { rows } = await db.query('SELECT * FROM nsct_waitlist ORDER BY created_at DESC LIMIT 200');
      res.json({ entries: rows });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  return router;
};
