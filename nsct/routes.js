'use strict';

const express = require('express');
const db = require('../db');
const { checkAccess, userAccessSummary, testAccess, canTakeTest } = require('./access');

module.exports = function createNsctRouter({ currentUser, authRequired, adminRequired }) {
  const router = express.Router();

  function nsctAuth(req, res, next) {
    const u = currentUser(req);
    if (!u) return res.status(401).json({ error: 'Please sign in to continue.' });
    req.nsctUser = u;
    next();
  }

  function nsctAdmin(req, res, next) {
    if (req.nsctUser.role !== 'admin') return res.status(403).json({ error: 'Admin access only.' });
    next();
  }

  function optionalUser(req) {
    try { return currentUser(req); } catch { return null; }
  }

  const errorReportLimits = new Map();
  function rateLimitErrorReports(req, res, next) {
    const key = req.nsctUser.id;
    const now = Date.now();
    const window = 60 * 60 * 1000;
    const max = 10;
    const times = errorReportLimits.get(key) || [];
    const recent = times.filter(t => t > now - window);
    if (recent.length >= max) {
      return res.status(429).json({ error: 'Too many reports. Please try again later.' });
    }
    recent.push(now);
    errorReportLimits.set(key, recent);
    next();
  }

  // ---------- AUTH (uses main LMS session) ----------

  router.get('/auth/me', nsctAuth, async (req, res) => {
    try {
      const u = req.nsctUser;
      const { rows } = await db.query(
        'SELECT whatsapp, university, programme, semester, city, created_at FROM nsct_profiles WHERE user_id = $1',
        [u.id]
      );
      const profile = rows[0] || null;
      const access = await userAccessSummary(u.id);
      res.json({
        user: {
          id: u.id,
          full_name: u.name,
          email: u.email,
          role: u.role,
          has_profile: !!profile,
          ...(profile || {}),
        },
        access,
      });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.post('/profile', nsctAuth, async (req, res) => {
    try {
      const { whatsapp, university, programme, semester, city, consent } = req.body || {};
      await db.query(`
        INSERT INTO nsct_profiles (user_id, whatsapp, university, programme, semester, city, consent)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (user_id) DO UPDATE SET
          whatsapp = COALESCE(EXCLUDED.whatsapp, nsct_profiles.whatsapp),
          university = COALESCE(EXCLUDED.university, nsct_profiles.university),
          programme = COALESCE(EXCLUDED.programme, nsct_profiles.programme),
          semester = COALESCE(EXCLUDED.semester, nsct_profiles.semester),
          city = COALESCE(EXCLUDED.city, nsct_profiles.city),
          consent = COALESCE(EXCLUDED.consent, nsct_profiles.consent)
      `, [req.nsctUser.id, whatsapp || null, university || null, programme || null, semester || null, city || null, consent === true]);
      res.json({ ok: true });
    } catch (err) {
      console.error('NSCT profile save error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- PRODUCTS ----------

  router.get('/products', async (req, res) => {
    try {
      const { rows } = await db.query(
        'SELECT slug, name, description, price_pkr, features, sort_order FROM nsct_products WHERE active = true ORDER BY sort_order'
      );
      res.json({ products: rows });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // Plans with key details (counts come from the live content, cached briefly).
  let plansCache = { at: 0, body: null };
  async function buildPlans() {
    const { rows: products } = await db.query(
      'SELECT slug, name, description, price_pkr, sort_order FROM nsct_products WHERE active = true ORDER BY sort_order');
    const { rows: [s] } = await db.query(`
      SELECT
        (SELECT count(*) FROM nsct_courses) AS courses,
        (SELECT count(*) FROM nsct_courses WHERE section = 'I') AS core_courses,
        (SELECT count(*) FROM nsct_topics WHERE is_free) AS free_topics,
        count(distinct t.id) FILTER (WHERE t.kind = 'subtopic_test' AND c.section = 'I') AS core_st,
        count(distinct tq.question_id) FILTER (WHERE t.kind = 'subtopic_test' AND c.section = 'I') AS core_stq,
        count(distinct t.id) FILTER (WHERE t.kind = 'subtopic_test' AND c.section = 'II') AS dom_st,
        count(distinct tq.question_id) FILTER (WHERE t.kind = 'subtopic_test' AND c.section = 'II') AS dom_stq,
        count(distinct t.id) FILTER (WHERE t.kind = 'practice_test') AS practice_tests,
        count(distinct t.id) FILTER (WHERE t.kind = 'course_mock') AS course_mocks,
        count(distinct t.id) FILTER (WHERE t.kind = 'domain_test') AS domain_tests,
        count(distinct t.id) FILTER (WHERE t.kind = 'full_mock') AS full_mocks,
        count(distinct tq.question_id) AS mcqs
      FROM nsct_tests t
      LEFT JOIN nsct_courses c ON c.id = t.course_id
      LEFT JOIN nsct_test_questions tq ON tq.test_id = t.id
      WHERE t.tier IN ('base', 'standard') AND t.kind IS NOT NULL`);
    const n = (k) => Number(s[k]) || 0;
    const coreCourses = n('core_courses') || 10;
    const domCourses = n('courses') - coreCourses;
    const perCore = Math.round((n('core_stq') + 150) / coreCourses / 10) * 10;
    const perDom = Math.round(n('dom_stq') / (domCourses || 1) / 10) * 10;
    const details = {
      free: [
        `The first subtopic of every course (${n('free_topics')} lessons)`,
        'Free diagnostic: 1 sample test of 20 MCQs',
        'Answers and an explanation for every wrong option',
      ],
      single_course: [
        `A core course: about ${perCore} MCQs (3 course mocks of 50, 3 tests of 10 per subtopic)`,
        `A domain course: about ${perDom} MCQs (a 10 MCQ test per subtopic)`,
        'Full notes for the course',
        'Explanation for why each wrong option is wrong',
      ],
      bundle_5: [
        'Any 5 courses, each with the same content as a Single Course',
        `Core courses: 3 course mocks of 50 MCQs and 3 tests of 10 per subtopic`,
        'Domain courses: a 10 MCQ test per subtopic',
        'Full notes and explanations for every option',
      ],
      complete_pack: [
        `All ${n('courses')} courses (${coreCourses} core and ${domCourses} domain)`,
        `About ${n('mcqs').toLocaleString('en-US')} unique MCQs`,
        `${n('course_mocks')} course mocks of 50 MCQs and ${n('core_st') + n('dom_st')} subtopic tests`,
        `${n('domain_tests')} programme domain tests (one for your degree)`,
        ...(n('practice_tests') ? [`${n('practice_tests')} practice tests of 20 MCQs with fuller explanations`] : []),
        `${n('full_mocks') / 10 || 3} full NSCT mocks (60 MCQs each, 2 hours)`,
      ],
      university_licence: [
        'Standard for a whole batch, registered together',
        'Batch dashboard of weak areas across students',
        'Pricing on request: info@echolens.digital',
      ],
    };
    return {
      stats: { courses: n('courses'), mcqs: n('mcqs'), subtopic_tests: n('core_st') + n('dom_st'), practice_tests: n('practice_tests'), course_mocks: n('course_mocks'), full_mocks: n('full_mocks'), domain_tests: n('domain_tests') },
      plans: products.map((p) => ({ ...p, details: details[p.slug] || [] })),
    };
  }

  router.get('/plans', async (req, res) => {
    try {
      if (!plansCache.body || Date.now() - plansCache.at > 5 * 60 * 1000) {
        plansCache = { at: Date.now(), body: await buildPlans() };
      }
      res.set('Cache-Control', 'public, max-age=300');
      res.json(plansCache.body);
    } catch (err) {
      console.error('NSCT plans error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- COURSES ----------

  // Course and topic lists change only on a content import, so keep them for a minute.
  let catalogueCache = { at: 0, body: null };
  async function catalogue() {
    if (catalogueCache.body && Date.now() - catalogueCache.at < 60 * 1000) return catalogueCache.body;
    const { rows: courses } = await db.query('SELECT id, code, name, section, programme, sort_order FROM nsct_courses ORDER BY sort_order');
    const { rows: topicRows } = await db.query('SELECT id, course_id, title, is_free, sort_order FROM nsct_topics ORDER BY sort_order');
    const { rows: bankCounts } = await db.query(
      "SELECT course_id, COUNT(*) as count FROM nsct_questions WHERE set_type = 'bank' AND status = 'approved' GROUP BY course_id");
    const topics = new Map();
    topicRows.forEach((t) => { if (!topics.has(t.course_id)) topics.set(t.course_id, []); topics.get(t.course_id).push(t); });
    const bankCountMap = {};
    bankCounts.forEach((r) => { bankCountMap[r.course_id] = +r.count; });
    catalogueCache = { at: Date.now(), body: { courses, topics, bankCountMap } };
    return catalogueCache.body;
  }

  router.get('/courses', async (req, res) => {
    try {
      const { courses, topics, bankCountMap } = await catalogue();

      const user = optionalUser(req);
      let practiceProgress = {};
      let access = null;
      if (user) {
        const { rows } = await db.query(`
          SELECT q.course_id, q.set_type, COUNT(*) as done, SUM(CASE WHEN pa.is_correct THEN 1 ELSE 0 END) as correct
          FROM (
            SELECT DISTINCT ON (question_id) question_id, is_correct FROM nsct_practice_answers
            WHERE user_id = $1 ORDER BY question_id, answered_at DESC
          ) pa
          JOIN nsct_questions q ON q.id = pa.question_id
          GROUP BY q.course_id, q.set_type
        `, [user.id]);
        rows.forEach(r => {
          const key = `${r.course_id}:${r.set_type}`;
          practiceProgress[key] = { done: +r.done, correct: +r.correct };
        });
        access = await userAccessSummary(user.id);
      }

      res.json({
        courses: courses.map(c => ({
          ...c,
          topics: topics.get(c.id) || [],
          practice_sample: practiceProgress[`${c.id}:sample`] || { done: 0, correct: 0 },
          practice_bank: practiceProgress[`${c.id}:bank`] || { done: 0, correct: 0 },
          bank_count: bankCountMap[c.id] || 0,
        })),
        access,
      });
    } catch (err) {
      console.error('NSCT courses error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.get('/courses/:code/sample', async (req, res) => {
    try {
      const { rows: courses } = await db.query('SELECT id, code, name FROM nsct_courses WHERE code = $1', [req.params.code.toUpperCase()]);
      if (!courses.length) return res.status(404).json({ error: 'Course not found.' });
      const course = courses[0];

      const { rows: topics } = await db.query(
        'SELECT id, title, is_free, notes_md, sort_order FROM nsct_topics WHERE course_id = $1 ORDER BY sort_order',
        [course.id]
      );

      const { rows: questions } = await db.query(`
        SELECT q.id, q.code, q.topic_id, q.level, q.stem, q.code_snippet, q.code_lang,
               q.option_a, q.option_b, q.option_c, q.option_d, t.title as topic_name
        FROM nsct_questions q
        LEFT JOIN nsct_topics t ON t.id = q.topic_id
        WHERE q.course_id = $1 AND q.set_type = 'sample'
        ORDER BY q.code
      `, [course.id]);

      const user = optionalUser(req);
      let answered = {};
      if (user) {
        const { rows } = await db.query(`
          SELECT DISTINCT ON (pa.question_id) pa.question_id, pa.chosen, pa.is_correct
          FROM nsct_practice_answers pa
          JOIN nsct_questions q ON q.id = pa.question_id AND q.course_id = $2
          WHERE pa.user_id = $1
          ORDER BY pa.question_id, pa.answered_at DESC
        `, [user.id, course.id]);
        rows.forEach(r => { answered[r.question_id] = r; });
      }

      let paidNotesAccess = false;
      if (user) {
        paidNotesAccess = await checkAccess(user.id, course.code, 'paid_notes');
      }

      res.json({
        course,
        topics: topics.map(t => ({
          ...t,
          notes_md: (t.is_free || paidNotesAccess) ? t.notes_md : null,
        })),
        questions: questions.map(q => ({
          ...q,
          answered: answered[q.id] || null,
        })),
        paid_notes_access: paidNotesAccess,
      });
    } catch (err) {
      console.error('NSCT sample error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- PAID COURSE CONTENT ----------

  router.get('/courses/:code/bank', nsctAuth, async (req, res) => {
    try {
      const code = req.params.code.toUpperCase();
      const { rows: courses } = await db.query('SELECT id, code, name FROM nsct_courses WHERE code = $1', [code]);
      if (!courses.length) return res.status(404).json({ error: 'Course not found.' });
      const course = courses[0];

      const allowed = await checkAccess(req.nsctUser.id, code, 'bank_questions');
      if (!allowed) {
        return res.status(403).json({ error: 'Upgrade your plan to access the full question bank.', locked: true });
      }

      const { rows: questions } = await db.query(`
        SELECT q.id, q.code, q.topic_id, q.level, q.difficulty, q.stem, q.code_snippet, q.code_lang,
               q.option_a, q.option_b, q.option_c, q.option_d, t.title as topic_name
        FROM nsct_questions q
        LEFT JOIN nsct_topics t ON t.id = q.topic_id
        WHERE q.course_id = $1 AND q.set_type = 'bank' AND q.status = 'approved'
        ORDER BY q.code
      `, [course.id]);

      let answered = {};
      const { rows: ans } = await db.query(`
        SELECT DISTINCT ON (question_id) question_id, chosen, is_correct
        FROM nsct_practice_answers
        WHERE user_id = $1
        ORDER BY question_id, answered_at DESC
      `, [req.nsctUser.id]);
      ans.forEach(r => { answered[r.question_id] = r; });

      res.json({
        course,
        questions: questions.map(q => ({
          ...q,
          answered: answered[q.id] || null,
        })),
      });
    } catch (err) {
      console.error('NSCT bank error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.get('/courses/:code/notes', nsctAuth, async (req, res) => {
    try {
      const code = req.params.code.toUpperCase();
      const { rows: courses } = await db.query('SELECT id, code, name FROM nsct_courses WHERE code = $1', [code]);
      if (!courses.length) return res.status(404).json({ error: 'Course not found.' });
      const course = courses[0];

      const allowed = await checkAccess(req.nsctUser.id, code, 'paid_notes');
      if (!allowed) {
        return res.status(403).json({ error: 'Upgrade your plan to access full course notes.', locked: true });
      }

      const { rows: topics } = await db.query(
        'SELECT id, title, is_free, notes_md, sort_order FROM nsct_topics WHERE course_id = $1 AND notes_md IS NOT NULL ORDER BY sort_order',
        [course.id]
      );

      res.json({ course, topics });
    } catch (err) {
      console.error('NSCT notes error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- PRACTICE (sample + bank) ----------

  router.post('/practice/:questionId', nsctAuth, async (req, res) => {
    try {
      const qid = parseInt(req.params.questionId);
      const { chosen } = req.body || {};
      if (!chosen || !['A', 'B', 'C', 'D'].includes(chosen.toUpperCase())) {
        return res.status(400).json({ error: 'Pick an option A, B, C or D.' });
      }
      const letter = chosen.toUpperCase();

      const { rows } = await db.query(
        `SELECT q.answer, q.explanation, q.why_a, q.why_b, q.why_c, q.why_d, q.set_type, q.course_id, c.code as course_code
         FROM nsct_questions q
         JOIN nsct_courses c ON c.id = q.course_id
         WHERE q.id = $1 AND q.set_type IN ('sample', 'bank') AND q.status = 'approved'`,
        [qid]
      );
      if (!rows.length) return res.status(404).json({ error: 'Question not found.' });

      const q = rows[0];

      if (q.set_type === 'bank') {
        const allowed = await checkAccess(req.nsctUser.id, q.course_code, 'bank_questions');
        if (!allowed) {
          return res.status(403).json({ error: 'Upgrade your plan to practice bank questions.', locked: true });
        }
      }

      const isCorrect = letter === q.answer;

      await db.query(
        'INSERT INTO nsct_practice_answers (user_id, question_id, chosen, is_correct) VALUES ($1, $2, $3, $4)',
        [req.nsctUser.id, qid, letter, isCorrect]
      );

      trackEvent(req.nsctUser.id, 'practice_answer', { question_id: qid, correct: isCorrect, set_type: q.set_type });

      res.json({
        correct: isCorrect,
        answer: q.answer,
        explanation: q.explanation,
        why: { A: q.why_a, B: q.why_b, C: q.why_c, D: q.why_d },
      });
    } catch (err) {
      console.error('NSCT practice error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- ERROR REPORTS ----------

  router.post('/questions/:id/report', nsctAuth, rateLimitErrorReports, async (req, res) => {
    try {
      const qid = parseInt(req.params.id);
      const { text } = req.body || {};
      if (!text || text.trim().length < 10) {
        return res.status(400).json({ error: 'Please describe the error in at least 10 characters.' });
      }
      if (text.length > 2000) {
        return res.status(400).json({ error: 'Report text is too long (max 2000 characters).' });
      }

      const { rows } = await db.query('SELECT id FROM nsct_questions WHERE id = $1', [qid]);
      if (!rows.length) return res.status(404).json({ error: 'Question not found.' });

      await db.query(
        'INSERT INTO nsct_error_reports (user_id, question_id, report_text) VALUES ($1, $2, $3)',
        [req.nsctUser.id, qid, text.trim()]
      );

      res.json({ ok: true });
    } catch (err) {
      console.error('NSCT error report save:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- DIAGNOSTIC ----------

  router.post('/diagnostic/start', nsctAuth, async (req, res) => {
    try {
      const { rows: [test] } = await db.query("SELECT id, code, title, duration_minutes, max_attempts_free FROM nsct_tests WHERE code = 'NSCT-DIAG-01'");
      if (!test) return res.status(500).json({ error: 'Diagnostic test not configured.' });
      await startAttempt(req, res, test, 'You have used all your free diagnostic attempts.');
    } catch (err) {
      console.error('NSCT diagnostic start error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- PRACTICE TESTS (course mocks, subtopic tests, full NSCT mocks) ----------

  async function testsWithStatus(userId, where, params) {
    const { rows } = await db.query(`
      SELECT t.id, t.code, t.title, t.kind, t.tier, t.seq, t.programme, t.topic_id, t.duration_minutes,
             c.code AS course_code, tp.title AS topic_title, tp.sort_order AS topic_sort,
             (SELECT COUNT(*) FROM nsct_test_questions tq WHERE tq.test_id = t.id)::int AS question_count
      FROM nsct_tests t
      LEFT JOIN nsct_courses c ON c.id = t.course_id
      LEFT JOIN nsct_topics tp ON tp.id = t.topic_id
      WHERE t.kind IS NOT NULL AND t.tier <> 'retired' AND ${where}
      ORDER BY t.tier = 'premium', t.kind, tp.sort_order NULLS FIRST, t.seq`, params);
    const { rows: attempts } = await db.query(`
      SELECT test_id, COUNT(*) FILTER (WHERE submitted_at IS NOT NULL)::int AS done,
             MAX(score) FILTER (WHERE submitted_at IS NOT NULL) AS best,
             MAX(id) FILTER (WHERE submitted_at IS NOT NULL) AS last_attempt_id,
             MAX(id) FILTER (WHERE submitted_at IS NULL) AS open_attempt_id
      FROM nsct_attempts WHERE user_id = $1 GROUP BY test_id`, [userId]);
    const byTest = new Map(attempts.map((a) => [a.test_id, a]));
    return rows.map((t) => {
      const a = byTest.get(t.id) || {};
      return { ...t, attempts: a.done || 0, best: a.best ?? null, last_attempt_id: a.last_attempt_id || null, in_progress: !!a.open_attempt_id };
    });
  }

  router.get('/courses/:code/tests', nsctAuth, async (req, res) => {
    try {
      const acc = await testAccess(req.nsctUser);
      const tests = await testsWithStatus(req.nsctUser.id, 'c.code = $1', [req.params.code]);
      res.json({
        access: acc,
        tests: tests.map((t) => ({ ...t, locked: !canTakeTest(acc, t) })),
      });
    } catch (err) {
      console.error('NSCT course tests error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.get('/full-mocks', nsctAuth, async (req, res) => {
    try {
      const acc = await testAccess(req.nsctUser);
      let programme = String(req.query.programme || '').toUpperCase();
      if (!programme) {
        const { rows } = await db.query('SELECT programme FROM nsct_profiles WHERE user_id = $1', [req.nsctUser.id]).catch(() => ({ rows: [] }));
        programme = rows[0] && rows[0].programme ? String(rows[0].programme).toUpperCase() : '';
      }
      const tests = await testsWithStatus(req.nsctUser.id, "t.kind IN ('full_mock', 'domain_test')", []);
      // Overall core mocks (programme 'CORE') are shown to every programme.
      const programmes = [...new Set(tests.map((t) => t.programme))].filter((p) => p !== 'CORE').sort();
      if (!programmes.includes(programme)) programme = programmes.includes('CS') ? 'CS' : (programmes[0] || '');
      res.json({
        access: acc,
        programme,
        programmes,
        tests: tests.filter((t) => t.programme === programme || t.programme === 'CORE').map((t) => ({ ...t, locked: !canTakeTest(acc, t) })),
      });
    } catch (err) {
      console.error('NSCT full mocks error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.post('/tests/:code/start', nsctAuth, async (req, res) => {
    try {
      const { rows: [test] } = await db.query(`
        SELECT t.id, t.code, t.title, t.kind, t.tier, t.duration_minutes, t.max_attempts_free, t.programme, c.code AS course_code
        FROM nsct_tests t LEFT JOIN nsct_courses c ON c.id = t.course_id
        WHERE t.code = $1 AND t.kind IS NOT NULL AND t.tier <> 'retired'`, [req.params.code]);
      if (!test) return res.status(404).json({ error: 'Test not found.' });
      const acc = await testAccess(req.nsctUser);
      if (!canTakeTest(acc, test)) return res.status(403).json({ error: 'This test is part of a package you have not unlocked yet.', locked: true });
      await startAttempt(req, res, test, null);
    } catch (err) {
      console.error('NSCT test start error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // Starts (or resumes) an attempt at any test. limitMessage: null = unlimited attempts.
  async function startAttempt(req, res, test, limitMessage) {
    {
      const userId = req.nsctUser.id;

      const { rows: existing } = await db.query(
        'SELECT id, submitted_at, started_at, option_orders FROM nsct_attempts WHERE user_id = $1 AND test_id = $2 ORDER BY started_at',
        [userId, test.id]
      );

      const submitted = existing.filter(a => a.submitted_at);
      if (limitMessage && submitted.length >= test.max_attempts_free) {
        return res.status(403).json({ error: limitMessage });
      }

      const inProgress = existing.find(a => !a.submitted_at);
      if (inProgress) {
        const { rows: questions } = await db.query(`
          SELECT q.id, q.code, q.stem, q.code_snippet, q.code_lang,
                 q.option_a, q.option_b, q.option_c, q.option_d,
                 tq.position, t.title as topic_name, q.course_id
          FROM nsct_test_questions tq
          JOIN nsct_questions q ON q.id = tq.question_id
          LEFT JOIN nsct_topics t ON t.id = q.topic_id
          WHERE tq.test_id = $1
          ORDER BY tq.position
        `, [test.id]);

        const { rows: saved } = await db.query(
          'SELECT question_id, chosen, flagged FROM nsct_attempt_answers WHERE attempt_id = $1',
          [inProgress.id]
        );
        const savedMap = {};
        saved.forEach(s => { savedMap[s.question_id] = s; });

        const { rows: courseRows } = await db.query('SELECT id, code, name FROM nsct_courses');
        const courseMap = {};
        courseRows.forEach(c => { courseMap[c.id] = c; });

        const optionOrders = inProgress.option_orders || {};

        return res.json({
          test: { code: test.code, title: test.title },
          attempt_id: inProgress.id,
          attempt_number: existing.indexOf(inProgress) + 1,
          duration_minutes: test.duration_minutes,
          started_at: inProgress.started_at,
          questions: questions.map(q => ({
            id: q.id, code: q.code, position: q.position, stem: q.stem,
            code_snippet: q.code_snippet, code_lang: q.code_lang,
            course: courseMap[q.course_id] ? courseMap[q.course_id].name : '',
            course_code: courseMap[q.course_id] ? courseMap[q.course_id].code : '',
            topic: q.topic_name,
            options: shuffleOptions(q, optionOrders),
            saved: savedMap[q.id] || null,
          })),
        });
      }

      const optionOrders = {};
      const { rows: questions } = await db.query(`
        SELECT q.id, q.code, q.stem, q.code_snippet, q.code_lang,
               q.option_a, q.option_b, q.option_c, q.option_d,
               tq.position, t.title as topic_name, q.course_id
        FROM nsct_test_questions tq
        JOIN nsct_questions q ON q.id = tq.question_id
        LEFT JOIN nsct_topics t ON t.id = q.topic_id
        WHERE tq.test_id = $1
        ORDER BY tq.position
      `, [test.id]);

      questions.forEach(q => {
        const letters = ['A', 'B', 'C', 'D'];
        const shuffled = [...letters].sort(() => Math.random() - 0.5);
        optionOrders[String(q.id)] = shuffled;
      });

      const { rows: [attempt] } = await db.query(`
        INSERT INTO nsct_attempts (user_id, test_id, total, option_orders)
        VALUES ($1, $2, $3, $4)
        RETURNING id, started_at
      `, [userId, test.id, questions.length, JSON.stringify(optionOrders)]);

      const { rows: courseRows } = await db.query('SELECT id, code, name FROM nsct_courses');
      const courseMap = {};
      courseRows.forEach(c => { courseMap[c.id] = c; });

      trackEvent(userId, test.code === 'NSCT-DIAG-01' ? 'diagnostic_start' : 'test_start', { attempt_id: attempt.id, test: test.code, attempt_number: submitted.length + 1 });

      res.json({
        test: { code: test.code, title: test.title },
        attempt_id: attempt.id,
        attempt_number: submitted.length + 1,
        duration_minutes: test.duration_minutes,
        started_at: attempt.started_at,
        questions: questions.map(q => ({
          id: q.id, code: q.code, position: q.position, stem: q.stem,
          code_snippet: q.code_snippet, code_lang: q.code_lang,
          course: courseMap[q.course_id] ? courseMap[q.course_id].name : '',
          course_code: courseMap[q.course_id] ? courseMap[q.course_id].code : '',
          topic: q.topic_name,
          options: shuffleOptions(q, optionOrders),
          saved: null,
        })),
      });
    }
  }

  // Saves answers for an unsubmitted attempt. Only questions that belong to the
  // attempt's own test are accepted, so no other test's content can be pulled
  // into a review, and nothing is written once the attempt is submitted.
  async function saveAnswers(attemptId, answers) {
    for (const ans of answers) {
      const qid = parseInt(ans && ans.question_id);
      if (!qid) continue;
      const chosen = ['A', 'B', 'C', 'D'].includes(ans.chosen) ? ans.chosen : null;
      await db.query(`
        INSERT INTO nsct_attempt_answers (attempt_id, question_id, chosen, flagged, time_spent_sec)
        SELECT a.id, $2, $3, $4, $5
        FROM nsct_attempts a
        JOIN nsct_test_questions tq ON tq.test_id = a.test_id AND tq.question_id = $2
        WHERE a.id = $1 AND a.submitted_at IS NULL
        ON CONFLICT (attempt_id, question_id) DO UPDATE SET
          chosen = EXCLUDED.chosen, flagged = EXCLUDED.flagged, time_spent_sec = EXCLUDED.time_spent_sec
      `, [attemptId, qid, chosen, !!ans.flagged, parseInt(ans.time_spent) || 0]);
    }
  }

  function shuffleOptions(q, optionOrders) {
    const order = optionOrders[String(q.id)] || ['A', 'B', 'C', 'D'];
    const map = { A: q.option_a, B: q.option_b, C: q.option_c, D: q.option_d };
    return order.map(letter => ({ label: letter, text: map[letter] }));
  }

  router.post(['/diagnostic/:attemptId/save', '/attempts/:attemptId/save'], nsctAuth, async (req, res) => {
    try {
      const attemptId = parseInt(req.params.attemptId);
      const { answers } = req.body || {};
      if (!Array.isArray(answers)) return res.status(400).json({ error: 'Answers array required.' });

      const { rows: [attempt] } = await db.query(
        'SELECT id, user_id, submitted_at FROM nsct_attempts WHERE id = $1',
        [attemptId]
      );
      if (!attempt) return res.status(404).json({ error: 'Attempt not found.' });
      if (attempt.user_id !== req.nsctUser.id) return res.status(403).json({ error: 'Not your attempt.' });
      if (attempt.submitted_at) return res.status(400).json({ error: 'Already submitted.' });

      await saveAnswers(attemptId, answers);

      res.json({ ok: true });
    } catch (err) {
      console.error('NSCT save error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.post(['/diagnostic/:attemptId/submit', '/attempts/:attemptId/submit'], nsctAuth, async (req, res) => {
    try {
      const attemptId = parseInt(req.params.attemptId);
      const { answers } = req.body || {};

      const { rows: [attempt] } = await db.query(
        'SELECT id, user_id, test_id, started_at, submitted_at, option_orders FROM nsct_attempts WHERE id = $1',
        [attemptId]
      );
      if (!attempt) return res.status(404).json({ error: 'Attempt not found.' });
      if (attempt.user_id !== req.nsctUser.id) return res.status(403).json({ error: 'Not your attempt.' });
      if (attempt.submitted_at) return res.status(400).json({ error: 'Already submitted.' });

      if (Array.isArray(answers)) await saveAnswers(attemptId, answers);

      // Claim the submission atomically, so a late autosave or a second submit
      // cannot change answers after scoring.
      const { rowCount: claimed } = await db.query(
        'UPDATE nsct_attempts SET submitted_at = now() WHERE id = $1 AND submitted_at IS NULL', [attemptId]);
      if (!claimed) return res.status(400).json({ error: 'Already submitted.' });

      const { rows: testQs } = await db.query(`
        SELECT q.id, q.answer, q.course_id, q.level
        FROM nsct_test_questions tq
        JOIN nsct_questions q ON q.id = tq.question_id
        WHERE tq.test_id = $1
      `, [attempt.test_id]);

      const { rows: savedAnswers } = await db.query(
        'SELECT question_id, chosen FROM nsct_attempt_answers WHERE attempt_id = $1',
        [attemptId]
      );
      const answerMap = {};
      savedAnswers.forEach(a => { answerMap[a.question_id] = a.chosen; });

      let score = 0;
      for (const q of testQs) {
        const chosen = answerMap[q.id] || null;
        const optionOrders = attempt.option_orders || {};
        const order = optionOrders[String(q.id)];
        let originalChosen = chosen;
        if (chosen && order) {
          const idx = ['A', 'B', 'C', 'D'].indexOf(chosen);
          if (idx >= 0 && order[idx]) originalChosen = order[idx];
        }
        const correct = originalChosen === q.answer;
        if (correct) score++;

        await db.query(`
          UPDATE nsct_attempt_answers SET is_correct = $1
          WHERE attempt_id = $2 AND question_id = $3
        `, [correct, attemptId, q.id]);
      }

      const total = testQs.length;
      const pct = total > 0 ? Math.round((score / total) * 100) : 0;
      let band;
      if (pct >= 80) band = 'Strong';
      else if (pct >= 60) band = 'On track';
      else if (pct >= 40) band = 'Needs work';
      else band = 'At risk';

      const timeTaken = Math.round((Date.now() - new Date(attempt.started_at).getTime()) / 1000);

      await db.query(`
        UPDATE nsct_attempts SET time_taken_sec = $1, score = $2, total = $3, band = $4
        WHERE id = $5
      `, [timeTaken, score, total, band, attemptId]);

      const { rows: [tRow] } = await db.query('SELECT code FROM nsct_tests WHERE id = $1', [attempt.test_id]);
      const isDiag = !tRow || tRow.code === 'NSCT-DIAG-01';
      trackEvent(req.nsctUser.id, isDiag ? 'diagnostic_submit' : 'test_submit', { attempt_id: attemptId, test: tRow && tRow.code, score, total, band });

      res.json({ ok: true, score, total, band, percentage: pct, time_taken_sec: timeTaken });
    } catch (err) {
      console.error('NSCT submit error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.get('/attempts/:attemptId/review', nsctAuth, async (req, res) => {
    try {
      const attemptId = parseInt(req.params.attemptId);
      const { rows: [attempt] } = await db.query(
        'SELECT * FROM nsct_attempts WHERE id = $1',
        [attemptId]
      );
      if (!attempt) return res.status(404).json({ error: 'Attempt not found.' });
      if (attempt.user_id !== req.nsctUser.id && req.nsctUser.role !== 'admin') {
        return res.status(403).json({ error: 'Not your attempt.' });
      }
      if (!attempt.submitted_at) return res.status(400).json({ error: 'Not yet submitted.' });

      const { rows: answers } = await db.query(`
        SELECT aa.question_id, aa.chosen, aa.is_correct, aa.flagged, aa.time_spent_sec,
               q.code, q.stem, q.code_snippet, q.code_lang,
               q.option_a, q.option_b, q.option_c, q.option_d,
               q.answer, q.explanation, q.why_a, q.why_b, q.why_c, q.why_d,
               q.course_id, q.level, q.topic_id,
               c.code as course_code, c.name as course_name,
               t.title as topic_name,
               tq.position
        FROM nsct_attempt_answers aa
        JOIN nsct_questions q ON q.id = aa.question_id
        JOIN nsct_courses c ON c.id = q.course_id
        LEFT JOIN nsct_topics t ON t.id = q.topic_id
        JOIN nsct_test_questions tq ON tq.question_id = q.id AND tq.test_id = $2
        WHERE aa.attempt_id = $1
        ORDER BY tq.position
      `, [attemptId, attempt.test_id]);

      const optionOrders = attempt.option_orders || {};
      const byLevel = {};
      const byCourse = {};

      answers.forEach(a => {
        if (!byLevel[a.level]) byLevel[a.level] = { total: 0, correct: 0 };
        byLevel[a.level].total++;
        if (a.is_correct) byLevel[a.level].correct++;

        if (!byCourse[a.course_code]) byCourse[a.course_code] = { name: a.course_name, total: 0, correct: 0 };
        byCourse[a.course_code].total++;
        if (a.is_correct) byCourse[a.course_code].correct++;
      });

      const weakCourses = Object.entries(byCourse)
        .sort((a, b) => (a[1].correct / a[1].total) - (b[1].correct / b[1].total))
        .slice(0, 3)
        .map(([code, data]) => ({ code, ...data }));

      const { rows: [testRow] } = await db.query('SELECT code, title, kind, tier FROM nsct_tests WHERE id = $1', [attempt.test_id]);
      const byTopic = {};
      answers.forEach(a => {
        const k = a.topic_name || 'General';
        if (!byTopic[k]) byTopic[k] = { course: a.course_code, total: 0, correct: 0 };
        byTopic[k].total++;
        if (a.is_correct) byTopic[k].correct++;
      });

      res.json({
        test: testRow || null,
        by_topic: byTopic,
        attempt: {
          id: attempt.id,
          score: attempt.score,
          total: attempt.total,
          band: attempt.band,
          percentage: attempt.total ? Math.round((attempt.score / attempt.total) * 100) : 0,
          started_at: attempt.started_at,
          submitted_at: attempt.submitted_at,
          time_taken_sec: attempt.time_taken_sec,
        },
        by_course: byCourse,
        by_level: byLevel,
        weak_courses: weakCourses,
        questions: answers.map(a => ({
          id: a.question_id,
          code: a.code,
          position: a.position,
          stem: a.stem,
          code_snippet: a.code_snippet,
          code_lang: a.code_lang,
          course: a.course_name,
          course_code: a.course_code,
          topic: a.topic_name,
          level: a.level,
          options: shuffleOptionsReview(a, optionOrders),
          chosen: a.chosen,
          is_correct: a.is_correct,
          flagged: a.flagged,
          answer: a.answer,
          explanation: a.explanation,
          why: { A: a.why_a, B: a.why_b, C: a.why_c, D: a.why_d },
          // Same facts in the letters the student saw (options were shuffled).
          ...displayLetters(a, optionOrders),
        })),
      });
    } catch (err) {
      console.error('NSCT review error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  function displayLetters(a, optionOrders) {
    const order = optionOrders[String(a.question_id)] || ['A', 'B', 'C', 'D'];
    const why = { A: a.why_a, B: a.why_b, C: a.why_c, D: a.why_d };
    const shown = ['A', 'B', 'C', 'D'];
    const whyShown = {};
    order.forEach((orig, i) => { whyShown[shown[i]] = why[orig]; });
    return { answer_display: shown[order.indexOf(a.answer)], why_display: whyShown };
  }

  function shuffleOptionsReview(q, optionOrders) {
    const order = optionOrders[String(q.question_id)] || ['A', 'B', 'C', 'D'];
    const map = { A: q.option_a, B: q.option_b, C: q.option_c, D: q.option_d };
    return order.map(letter => ({ label: letter, text: map[letter] }));
  }

  // ---------- DASHBOARD ----------

  // Light summary for the My Account hub: three small indexed queries instead of the full
  // per-course progress aggregation that /me/dashboard runs.
  router.get('/me/summary', nsctAuth, async (req, res) => {
    try {
      const userId = req.nsctUser.id;
      const [att, open, access] = await Promise.all([
        db.query(`SELECT count(*)::int AS n FROM nsct_attempts a JOIN nsct_tests t ON t.id = a.test_id
                  WHERE a.user_id = $1 AND a.submitted_at IS NOT NULL AND t.code = 'NSCT-DIAG-01'`, [userId]),
        db.query(`SELECT count(*)::int AS n FROM nsct_attempts a JOIN nsct_tests t ON t.id = a.test_id
                  WHERE a.user_id = $1 AND a.submitted_at IS NULL AND t.kind IS NOT NULL AND t.tier <> 'retired'`, [userId]),
        userAccessSummary(userId),
      ]);
      res.json({ diagnostic_attempts: att.rows[0].n, open_tests: open.rows[0].n, access: { products: access.products || [], has_paid: !!access.has_paid } });
    } catch (err) {
      console.error('NSCT summary error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.get('/me/dashboard', nsctAuth, async (req, res) => {
    try {
      const userId = req.nsctUser.id;

      const { rows: attempts } = await db.query(`
        SELECT id, started_at, submitted_at, score, total, band, time_taken_sec
        FROM nsct_attempts WHERE user_id = $1 AND test_id = (SELECT id FROM nsct_tests WHERE code = 'NSCT-DIAG-01')
        ORDER BY started_at
      `, [userId]);

      const submittedAttempts = attempts.filter(a => a.submitted_at);
      const bestAttempt = submittedAttempts.reduce((best, a) => (!best || a.score > best.score) ? a : best, null);
      let improvement = null;
      if (submittedAttempts.length >= 2) {
        improvement = submittedAttempts[submittedAttempts.length - 1].score - submittedAttempts[0].score;
      }

      const { rows: courseProgress } = await db.query(`
        SELECT c.code, c.name,
          COALESCE(diag.correct, 0) as diag_correct,
          COALESCE(diag.total, 0) as diag_total,
          COALESCE(prac.done, 0) as practice_done,
          COALESCE(prac.correct, 0) as practice_correct
        FROM nsct_courses c
        LEFT JOIN LATERAL (
          SELECT SUM(CASE WHEN aa.is_correct THEN 1 ELSE 0 END) as correct, COUNT(*) as total
          FROM nsct_attempt_answers aa
          JOIN nsct_questions q ON q.id = aa.question_id
          JOIN nsct_attempts a ON a.id = aa.attempt_id
          WHERE a.user_id = $1 AND a.submitted_at IS NOT NULL AND q.course_id = c.id
            AND a.id = (SELECT id FROM nsct_attempts WHERE user_id = $1 AND submitted_at IS NOT NULL AND test_id = (SELECT id FROM nsct_tests WHERE code = 'NSCT-DIAG-01') ORDER BY score DESC LIMIT 1)
        ) diag ON true
        LEFT JOIN LATERAL (
          SELECT COUNT(*) as done, SUM(CASE WHEN pa.is_correct THEN 1 ELSE 0 END) as correct
          FROM nsct_practice_answers pa
          JOIN nsct_questions q ON q.id = pa.question_id
          WHERE pa.user_id = $1 AND q.course_id = c.id
            AND pa.id IN (SELECT DISTINCT ON (question_id) id FROM nsct_practice_answers WHERE user_id = $1 ORDER BY question_id, answered_at DESC)
        ) prac ON true
        ORDER BY c.sort_order
      `, [userId]);

      const weakest = [...courseProgress].sort((a, b) => {
        const aScore = (a.diag_total > 0 ? a.diag_correct / a.diag_total : 0);
        const bScore = (b.diag_total > 0 ? b.diag_correct / b.diag_total : 0);
        return aScore - bScore;
      })[0];

      const access = await userAccessSummary(userId);

      // Practice tests the student started but has not submitted, for "Continue where you left off".
      const { rows: openTests } = await db.query(`
        SELECT t.code, t.title, t.kind, a.started_at
        FROM nsct_attempts a JOIN nsct_tests t ON t.id = a.test_id
        WHERE a.user_id = $1 AND a.submitted_at IS NULL AND t.kind IS NOT NULL AND t.tier <> 'retired'
        ORDER BY a.started_at DESC LIMIT 5`, [userId]);

      res.json({
        open_tests: openTests,
        attempts: submittedAttempts,
        in_progress: attempts.find(a => !a.submitted_at) || null,
        best: bestAttempt,
        improvement,
        course_progress: courseProgress,
        recommended: weakest ? { code: weakest.code, name: weakest.name } : null,
        access,
      });
    } catch (err) {
      console.error('NSCT dashboard error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- WAITLIST ----------

  router.post('/waitlist', async (req, res) => {
    try {
      const { name, email, whatsapp, plan } = req.body || {};
      if (!name || !email || !plan) return res.status(400).json({ error: 'Name, email and plan are required.' });

      const user = optionalUser(req);
      await db.query(
        'INSERT INTO nsct_waitlist (user_id, name, email, whatsapp, plan) VALUES ($1, $2, $3, $4, $5)',
        [user ? user.id : null, name.trim(), email.toLowerCase().trim(), whatsapp || null, plan]
      );
      trackEvent(user ? user.id : null, 'waitlist_join', { plan });
      res.json({ ok: true });
    } catch (err) {
      console.error('NSCT waitlist error:', err);
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  // ---------- ANALYTICS ----------

  function trackEvent(userId, event, meta) {
    db.query(
      'INSERT INTO nsct_analytics (user_id, event, meta) VALUES ($1, $2, $3)',
      [userId, event, meta ? JSON.stringify(meta) : null]
    ).catch(err => console.error('Analytics track error:', err.message));
  }

  router.post('/track', (req, res) => {
    const user = optionalUser(req);
    const { event, meta } = req.body || {};
    if (event) trackEvent(user ? user.id : null, event, meta);
    res.json({ ok: true });
  });

  // ---------- ADMIN (basic leads, now in admin-routes.js for full portal) ----------

  router.get('/admin/leads', nsctAuth, nsctAdmin, async (req, res) => {
    try {
      const { rows } = await db.query(`
        SELECT p.user_id as id, p.whatsapp, p.university, p.programme, p.semester, p.city, p.created_at,
          (SELECT COUNT(*) FROM nsct_attempts a WHERE a.user_id = p.user_id AND a.submitted_at IS NOT NULL) as attempts,
          (SELECT MAX(a.score) FROM nsct_attempts a WHERE a.user_id = p.user_id AND a.submitted_at IS NOT NULL) as best_score
        FROM nsct_profiles p ORDER BY p.created_at DESC
      `);
      res.json({ leads: rows });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.get('/admin/leads.csv', nsctAuth, nsctAdmin, async (req, res) => {
    try {
      const { rows } = await db.query(`
        SELECT p.user_id, p.whatsapp, p.university, p.programme, p.semester, p.city, p.created_at,
          (SELECT COUNT(*) FROM nsct_attempts a WHERE a.user_id = p.user_id AND a.submitted_at IS NOT NULL) as attempts,
          (SELECT MAX(a.score) FROM nsct_attempts a WHERE a.user_id = p.user_id AND a.submitted_at IS NOT NULL) as best_score
        FROM nsct_profiles p ORDER BY p.created_at DESC
      `);

      const headers = ['User ID', 'WhatsApp', 'University', 'Programme', 'Semester', 'City', 'Signed Up', 'Attempts', 'Best Score'];
      const csvLines = [headers.join(',')];
      rows.forEach(r => {
        csvLines.push([
          r.user_id,
          r.whatsapp || '', `"${(r.university || '').replace(/"/g, '""')}"`,
          r.programme || '', r.semester || '', r.city || '',
          r.created_at ? new Date(r.created_at).toISOString().split('T')[0] : '',
          r.attempts || 0, r.best_score || '',
        ].join(','));
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="nsct-leads.csv"');
      res.send(csvLines.join('\n'));
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.get('/admin/attempts', nsctAuth, nsctAdmin, async (req, res) => {
    try {
      const { rows } = await db.query(`
        SELECT a.id, a.started_at, a.submitted_at, a.score, a.total, a.band, a.user_id
        FROM nsct_attempts a
        WHERE a.submitted_at IS NOT NULL
        ORDER BY a.submitted_at DESC
        LIMIT 200
      `);
      res.json({ attempts: rows });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  router.get('/admin/analytics', nsctAuth, nsctAdmin, async (req, res) => {
    try {
      const { rows } = await db.query(`
        SELECT event, COUNT(*) as count FROM nsct_analytics GROUP BY event ORDER BY count DESC
      `);
      res.json({ events: rows });
    } catch (err) {
      res.status(500).json({ error: 'Something went wrong.' });
    }
  });

  return router;
};
