'use strict';

/**
 * Builds the NSCT practice tests from the question pools.
 *
 *   base          -> core courses: 5 course mocks of 50 + 3 subtopic tests of 10 per topic
 *                    domain courses: 1 subtopic test of 10 per topic, and one 45-MCQ domain test per
 *                    programme (15 from each of its 3 courses, slot 'mock')
 *   standard_full -> 3 full NSCT mocks per programme (45 Section I + 15 Section II)
 *   core_full     -> 5 overall core mocks of 50 (5 from each of the 10 core courses), Standard
 *   premium       -> course mocks 6-12 + subtopic tests 4-10 (hard)
 *   premium_full  -> full NSCT mocks 4-10 per programme (hard)
 *   practice      -> 3 practice tests of 20 per subtopic (every course), same access as the
 *                    course's subtopic tests
 *
 * Each pool feeds exactly one set of tests and every question is placed at
 * most once in that set, so no question repeats inside a package
 * (Single/Bundle = base; Standard = base + standard_full;
 * Premium = base + standard_full + premium + premium_full; core_full goes with standard_full).
 * Only complete tests are created; anything short is reported.
 *
 * Usage: DATABASE_URL=... node nsct/build-practice-tests.js [--dry-run]
 */

const { PROGRAMMES } = require('./domain-courses');

const SIZES = { course_mock: 50, subtopic_test: 10, practice_test: 20, full_mock_core: 45, full_mock_domain_per_course: 5, domain_test_per_course: 15, core_mock_per_course: 5 };
const DURATION_MIN = { course_mock: 100, subtopic_test: 20, practice_test: 40, full_mock: 120, domain_test: 90, core_mock: 100 };
// Subtopic tests and course mocks are numbered separately: base has 3 subtopic tests and 5 course mocks.
const TIER_SEQ = { base: [1, 2, 3], premium: [4, 5, 6, 7, 8, 9, 10] };
const MOCK_SEQ = { base: [1, 2, 3, 4, 5], premium: [6, 7, 8, 9, 10, 11, 12] };
const CORE_SEQ = [1, 2, 3, 4, 5];
// Questions written later for course mocks 4 and 5 (ids "cm2-...") go after the
// older ones, so mocks 1-3 keep the questions they already had.
const LATE_MOCK = /-CM2-/;
const PRACTICE_SEQ = [1, 2, 3];
const FULL_SEQ = { standard_full: [1, 2, 3], premium_full: [4, 5, 6, 7, 8, 9, 10] };

// Revision pages are not subtopics, and core courses that have their own topic
// list also carry the guide's numbered chapters ("4. Routing") as extra pages:
// subtopic tests attach only to the real subtopics.
const REVISION_TOPIC = /checklist|common traps|fact sheet|master formula/i;
const GUIDE_CHAPTER = /^\d+\.\s/;
function testableTopics(course) {
  const hasOwnList = course.section === 'I' && course.topics.some((t) => !GUIDE_CHAPTER.test(t.title));
  return course.topics
    .filter((t) => !REVISION_TOPIC.test(t.title) && !(hasOwnList && GUIDE_CHAPTER.test(t.title)))
    .sort((a, b) => a.sort_order - b.sort_order);
}

const byCode = (a, b) => (a.code < b.code ? -1 : a.code > b.code ? 1 : 0);

/** Interleave questions topic by topic so every slice covers the whole course. */
function roundRobinByTopic(questions, topicOrder) {
  const groups = new Map();
  questions.forEach((q) => {
    const k = q.topic_id == null ? 'none' : q.topic_id;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(q);
  });
  const keys = [...groups.keys()].sort((a, b) => (topicOrder.get(a) ?? 1e9) - (topicOrder.get(b) ?? 1e9));
  keys.forEach((k) => groups.get(k).sort(byCode));
  const out = [];
  let left = true;
  for (let i = 0; left; i++) {
    left = false;
    keys.forEach((k) => { const g = groups.get(k); if (i < g.length) { out.push(g[i]); left = true; } });
  }
  return out;
}

/** Course mocks + subtopic tests for one course from one pool. */
function planCourseTier(course, pool, tier, report) {
  if (!pool.length) return [];
  // Domain (Section II) courses get one subtopic test per topic in the base tier and no course mocks.
  const domainBase = course.section === 'II' && tier === 'base';
  const seqs = domainBase ? [1] : TIER_SEQ[tier];
  const topics = testableTopics(course);
  const topicOrder = new Map(topics.map((t, i) => [t.id, i]));
  const tests = [];
  const used = new Set();

  // Subtopic tests: per topic, slot 'subtopic' first, then unslotted questions.
  topics.forEach((t) => {
    const mine = pool.filter((q) => q.topic_id === t.id && q.slot !== 'mock');
    const ordered = [...mine.filter((q) => q.slot === 'subtopic').sort(byCode), ...mine.filter((q) => !q.slot).sort(byCode)];
    seqs.forEach((seq, i) => {
      const slice = ordered.slice(i * SIZES.subtopic_test, (i + 1) * SIZES.subtopic_test);
      if (slice.length < SIZES.subtopic_test) {
        report.push(`${course.code} ${tier} subtopic "${t.title}" test ${seq}: ${slice.length}/${SIZES.subtopic_test}`);
        return;
      }
      slice.forEach((q) => used.add(q.id));
      tests.push({
        code: `NSCT-ST-${course.code}-${t.id}-${seq}`, kind: 'subtopic_test', tier, seq,
        course_code: course.code, topic_id: t.id,
        title: `${t.title}: Test ${seq}`, duration_minutes: DURATION_MIN.subtopic_test,
        question_ids: slice.map((q) => q.id),
      });
    });
  });

  if (domainBase) return tests;

  // Course mocks: slot 'mock' plus anything the subtopic tests did not take.
  const rest = pool.filter((q) => !used.has(q.id) && q.slot !== 'subtopic');
  const late = (q) => LATE_MOCK.test(q.code || '');
  const ordered = [...roundRobinByTopic(rest.filter((q) => !late(q)), topicOrder), ...roundRobinByTopic(rest.filter(late), topicOrder)];
  MOCK_SEQ[tier].forEach((seq, i) => {
    const slice = ordered.slice(i * SIZES.course_mock, (i + 1) * SIZES.course_mock);
    if (slice.length < SIZES.course_mock) {
      report.push(`${course.code} ${tier} course mock ${seq}: ${slice.length}/${SIZES.course_mock}`);
      return;
    }
    tests.push({
      code: `NSCT-CM-${course.code}-${seq}`, kind: 'course_mock', tier, seq, course_code: course.code,
      title: `${course.name}: Course Mock ${seq}`, duration_minutes: DURATION_MIN.course_mock,
      question_ids: slice.map((q) => q.id),
    });
  });
  return tests;
}

/**
 * Practice tests: 3 tests of 20 per subtopic from the 'practice' pool. They are
 * longer than the subtopic tests and each comes with fuller explanations. Test
 * n takes the questions ordered by id, so ids pt1-*, pt2-*, pt3-* map to tests 1-3.
 */
function planPracticeTests(course, pool, report) {
  if (!pool.length) return [];
  const tests = [];
  testableTopics(course).forEach((t) => {
    const mine = pool.filter((q) => q.topic_id === t.id).sort(byCode);
    if (!mine.length) return; // subtopics are written course by course
    PRACTICE_SEQ.forEach((seq, i) => {
      const slice = mine.slice(i * SIZES.practice_test, (i + 1) * SIZES.practice_test);
      if (slice.length < SIZES.practice_test) {
        report.push(`${course.code} practice "${t.title}" test ${seq}: ${slice.length}/${SIZES.practice_test}`);
        return;
      }
      tests.push({
        code: `NSCT-PT-${course.code}-${t.id}-${seq}`, kind: 'practice_test', tier: 'base', seq,
        course_code: course.code, topic_id: t.id,
        title: `${t.title}: Practice Test ${seq}`, duration_minutes: DURATION_MIN.practice_test,
        question_ids: slice.map((q) => q.id),
      });
    });
  });
  return tests;
}

/**
 * Overall core mocks: 5 mocks of 50 from the 'core_full' pool, 5 questions from
 * each of the 10 core courses, so a student can test the whole computing core
 * in one sitting. They sit with the full mocks (Standard) under programme 'CORE'.
 */
function planCoreMocks(courses, report) {
  const core = courses.filter((c) => c.section === 'I').sort((a, b) => a.sort_order - b.sort_order);
  if (!core.some((c) => c.questions.some((q) => q.pool === 'core_full'))) return [];
  const n = SIZES.core_mock_per_course;
  const pools = core.map((c) => roundRobinByTopic(c.questions.filter((q) => q.pool === 'core_full'),
    new Map([...c.topics].sort((a, b) => a.sort_order - b.sort_order).map((t, i) => [t.id, i]))));
  const tests = [];
  CORE_SEQ.forEach((seq, i) => {
    const ids = [];
    let ok = core.length === 10;
    core.forEach((c, k) => {
      const slice = pools[k].slice(i * n, (i + 1) * n);
      if (slice.length < n) { ok = false; report.push(`${c.code} core_full overall core mock ${seq}: ${slice.length}/${n}`); }
      ids.push(...slice.map((q) => q.id));
    });
    if (!ok) return;
    tests.push({
      code: `NSCT-FM-CORE-${seq}`, kind: 'full_mock', tier: 'standard', seq, programme: 'CORE',
      title: `Overall Core Mock ${seq} (all 10 core courses)`, duration_minutes: DURATION_MIN.core_mock,
      question_ids: ids,
    });
  });
  return tests;
}

/** One domain test per programme: 15 'mock'-slot questions from each of its 3 courses. */
function planDomainTests(courses, report) {
  const byCode = new Map(courses.map((c) => [c.code, c]));
  const tests = [];
  PROGRAMMES.forEach((p) => {
    const n = SIZES.domain_test_per_course;
    const ids = [];
    let ok = true;
    p.courses.forEach((pc) => {
      const c = byCode.get(pc.code);
      const pool = c ? c.questions.filter((q) => q.pool === 'base' && q.slot === 'mock') : [];
      const order = new Map(c ? [...c.topics].sort((a, b) => a.sort_order - b.sort_order).map((t, i) => [t.id, i]) : []);
      const slice = roundRobinByTopic(pool, order).slice(0, n);
      if (slice.length < n) { ok = false; report.push(`${p.code}/${pc.code} base domain test: ${slice.length}/${n}`); }
      ids.push(...slice.map((q) => q.id));
    });
    if (!ok) return;
    tests.push({
      code: `NSCT-DT-${p.code}`, kind: 'domain_test', tier: 'base', seq: 1, programme: p.code,
      title: `${p.name}: Domain Test (all 3 courses)`, duration_minutes: DURATION_MIN.domain_test,
      question_ids: ids,
    });
  });
  return tests;
}

/** Full NSCT mocks for every programme from one pool. */
function planFullMocks(courses, poolName, report) {
  const seqs = FULL_SEQ[poolName];
  const tier = poolName === 'premium_full' ? 'premium' : 'standard';
  if (!courses.some((c) => c.questions.some((q) => q.pool === poolName))) return [];
  const byCodeMap = new Map(courses.map((c) => [c.code, c]));
  const core = courses.filter((c) => c.section === 'I').sort((a, b) => a.sort_order - b.sort_order);
  const poolOf = (c) => roundRobinByTopic(c.questions.filter((q) => q.pool === poolName),
    new Map([...c.topics].sort((a, b) => a.sort_order - b.sort_order).map((t, i) => [t.id, i])));

  // Section I is identical for every programme's mock of the same number.
  const corePools = new Map(core.map((c) => [c.code, poolOf(c)]));
  const coreCursor = new Map(core.map((c) => [c.code, 0]));
  const sectionI = seqs.map((seq, i) => {
    const ids = [];
    let ok = core.length === 10;
    core.forEach((c, j) => {
      const n = ((j + i) % 10) < 5 ? 5 : 4; // 5 x 5 + 5 x 4 = 45, rotating which courses get 5
      const start = coreCursor.get(c.code);
      const slice = corePools.get(c.code).slice(start, start + n);
      coreCursor.set(c.code, start + n);
      if (slice.length < n) { ok = false; report.push(`${c.code} ${poolName} full mock ${seq}: ${slice.length}/${n}`); }
      ids.push(...slice.map((q) => q.id));
    });
    return ok ? ids : null;
  });

  const tests = [];
  PROGRAMMES.forEach((p) => {
    const domain = p.courses.map((pc) => byCodeMap.get(pc.code)).filter(Boolean);
    const pools = domain.map((c) => poolOf(c));
    seqs.forEach((seq, i) => {
      if (!sectionI[i]) return;
      const ids = [...sectionI[i]];
      let ok = domain.length === 3;
      domain.forEach((c, k) => {
        const n = SIZES.full_mock_domain_per_course; // CARCH is shared by CS and CE, so both programmes use the same slices
        const slice = pools[k].slice(i * n, (i + 1) * n);
        if (slice.length < n) { ok = false; report.push(`${p.code}/${c.code} ${poolName} full mock ${seq}: ${slice.length}/${n}`); }
        ids.push(...slice.map((q) => q.id));
      });
      if (!ok) return;
      tests.push({
        code: `NSCT-FM-${p.code}-${seq}`, kind: 'full_mock', tier, seq, programme: p.code,
        title: `Full NSCT Mock ${seq} (${p.code})`, duration_minutes: DURATION_MIN.full_mock,
        question_ids: ids,
      });
    });
  });
  return tests;
}

/**
 * courses: [{ id, code, name, section, sort_order, topics: [{id,title,sort_order}], questions: [{id,code,topic_id,pool,slot}] }]
 * Returns { tests, report }.
 */
function planAllTests(courses) {
  const report = [];
  const tests = [];
  courses.forEach((c) => {
    tests.push(...planCourseTier(c, c.questions.filter((q) => q.pool === 'base'), 'base', report));
    tests.push(...planCourseTier(c, c.questions.filter((q) => q.pool === 'premium'), 'premium', report));
    tests.push(...planPracticeTests(c, c.questions.filter((q) => q.pool === 'practice'), report));
  });
  tests.push(...planDomainTests(courses, report));
  tests.push(...planFullMocks(courses, 'standard_full', report));
  tests.push(...planCoreMocks(courses, report));
  tests.push(...planFullMocks(courses, 'premium_full', report));
  return { tests, report };
}

/** Tests a buyer of each package sees (full mocks: one programme's version). */
function packageTests(tests, pkg, programme) {
  const tiers = { single: ['base'], standard: ['base', 'standard'], premium: ['base', 'standard', 'premium'] }[pkg];
  return tests.filter((t) => tiers.includes(t.tier) && (!['full_mock', 'domain_test'].includes(t.kind) || t.programme === programme || t.programme === 'CORE'));
}

/** Question ids placed more than once within one package's tests. */
function duplicatesInPackage(tests) {
  const seen = new Set(); const dup = new Set();
  tests.forEach((t) => t.question_ids.forEach((id) => (seen.has(id) ? dup.add(id) : seen.add(id))));
  return [...dup];
}

async function loadCourses(db) {
  const { rows: courses } = await db.query('SELECT id, code, name, section, programme, sort_order FROM nsct_courses ORDER BY sort_order');
  const { rows: topics } = await db.query('SELECT id, course_id, title, sort_order FROM nsct_topics');
  const { rows: questions } = await db.query(
    `SELECT id, code, course_id, topic_id, pool, slot FROM nsct_questions
     WHERE pool IS NOT NULL AND status NOT IN ('draft', 'retired')`);
  return courses.map((c) => ({
    ...c,
    topics: topics.filter((t) => t.course_id === c.id),
    questions: questions.filter((q) => q.course_id === c.id),
  }));
}

async function buildPracticeTests(db, { dryRun = false, log = console.log } = {}) {
  // Older bank questions (OS, CN, AOA, DS, DB) join the base pool until reviewed.
  if (!dryRun) await db.query("UPDATE nsct_questions SET pool = 'base' WHERE set_type = 'bank' AND pool IS NULL");
  const courses = await loadCourses(db);
  const { tests, report } = planAllTests(courses);

  for (const pkg of ['single', 'standard', 'premium']) {
    for (const p of PROGRAMMES) {
      const dup = duplicatesInPackage(packageTests(tests, pkg, p.code));
      if (dup.length) log(`[NSCT] warning: ${pkg}/${p.code}: ${dup.length} questions repeat inside the package`);
    }
  }

  const courseId = new Map(courses.map((c) => [c.code, c.id]));
  if (!dryRun) {
    const { rows: current } = await db.query(
      `SELECT t.code, string_agg(tq.question_id::text, ',' ORDER BY tq.position) AS ids
       FROM nsct_tests t LEFT JOIN nsct_test_questions tq ON tq.test_id = t.id
       WHERE t.kind IS NOT NULL GROUP BY t.code`);
    const currentIds = new Map(current.map((r) => [r.code, r.ids || '']));
    for (const t of tests) {
      const { rows: [row] } = await db.query(
        `INSERT INTO nsct_tests (code, title, type, duration_minutes, max_attempts_free, kind, tier, course_id, topic_id, programme, seq)
         VALUES ($1,$2,$3,$4,0,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (code) DO UPDATE SET title = $2, type = $3, duration_minutes = $4, kind = $5, tier = $6,
           course_id = $7, topic_id = $8, programme = $9, seq = $10
         RETURNING id`,
        [t.code, t.title, t.kind, t.duration_minutes, t.kind, t.tier,
          t.course_code ? courseId.get(t.course_code) : null, t.topic_id || null, t.programme || null, t.seq]);
      if (currentIds.get(t.code) === t.question_ids.join(',')) continue;
      // Swap the question links in one transaction so a test is never left empty.
      await db.withTransaction(async (client) => {
        await client.query('DELETE FROM nsct_test_questions WHERE test_id = $1', [row.id]);
        await client.query(
          `INSERT INTO nsct_test_questions (test_id, question_id, position)
           SELECT $1, q, p FROM unnest($2::int[]) WITH ORDINALITY AS u(q, p)`, [row.id, t.question_ids]);
      });
    }
    // Built tests no longer in the plan: drop when unattempted, otherwise hide.
    const codes = tests.map((t) => t.code);
    await db.query(
      `DELETE FROM nsct_tests t WHERE kind IS NOT NULL AND NOT (code = ANY($1))
       AND NOT EXISTS (SELECT 1 FROM nsct_attempts a WHERE a.test_id = t.id)`, [codes]);
    await db.query(`UPDATE nsct_tests SET tier = 'retired' WHERE kind IS NOT NULL AND NOT (code = ANY($1))`, [codes]);
  }

  const count = (k, tier) => tests.filter((t) => t.kind === k && t.tier === tier).length;
  log(`Practice tests: base ${count('course_mock', 'base')} course mocks, ${count('subtopic_test', 'base')} subtopic tests, ${count('practice_test', 'base')} practice tests, ${count('domain_test', 'base')} domain tests; `
    + `standard ${count('full_mock', 'standard')} full mocks (incl. overall core mocks); premium ${count('course_mock', 'premium')} course mocks, `
    + `${count('subtopic_test', 'premium')} subtopic tests, ${count('full_mock', 'premium')} full mocks.`);
  log(`Incomplete (not built): ${report.length}`);
  return { tests, report };
}

module.exports = { testableTopics, planAllTests, planDomainTests, planCourseTier, planPracticeTests, planFullMocks, planCoreMocks, packageTests, duplicatesInPackage, buildPracticeTests, SIZES };

if (require.main === module) {
  const db = require('../db');
  const dryRun = process.argv.includes('--dry-run');
  if (process.argv.includes('--subtopics')) {
    // Lists the subtopics that get their own tests, for MCQ writers.
    loadCourses(db).then((courses) => {
      let total = 0;
      courses.forEach((c) => { const t = testableTopics(c); total += t.length; console.log(`${c.code} (${t.length}): ${t.map((x) => x.title).join(' | ')}`); });
      console.log(`Total subtopics: ${total}`);
      process.exit(0);
    });
    return;
  }
  buildPracticeTests(db, { dryRun })
    .then(({ report }) => { if (process.argv.includes('--report')) report.forEach((r) => console.log('  ' + r)); process.exit(0); })
    .catch((e) => { console.error(e); process.exit(1); });
}
