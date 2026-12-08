'use strict';

/**
 * Runs every NSCT content seeder in order. Each step runs on its own, so one
 * failing importer no longer stops the ones after it (before this, an error
 * in an early importer silently skipped the domain courses).
 * Used on server start and by POST /api/nsct/admin/reseed.
 */

const STEPS = [
  ['NSCT migrations', async () => {
    const db = require('../db');
    return require('../migrations/run').runNsctMigrations(db.getPool());
  }],
  ['OS bank', () => require('./import-os-bank').autoSeed()],
  ['CN bank', () => require('./import-cn-bank').autoSeed()],
  ['PF notes', () => require('./import-pf-notes').autoSeed()],
  ['OOP notes', () => require('./import-oop-notes').autoSeed()],
  ['DB notes', () => require('./import-db-notes').autoSeed()],
  ['IS notes', () => require('./import-is-notes').autoSeed()],
  ['DS notes', () => require('./import-ds-notes').autoSeed()],
  ['Guide notes (AI, SE, AOA, OS, CN)', () => require('./import-guide-notes').autoSeed()],
  ['Domain courses', () => require('./import-domain-courses').autoSeed()],
  ['Practice MCQs and tests', () => require('./import-mcq').autoSeed({ throwOnError: true })],
];

let running = null;
let lastRun = null; // { at, steps } of the most recent run, shown on the admin dashboard

async function runAll({ log = console.log } = {}) {
  if (running) return running; // a second call joins the run in progress
  running = (async () => {
    const results = [];
    for (const [name, fn] of STEPS) {
      const started = Date.now();
      try {
        await fn();
        results.push({ step: name, ok: true, ms: Date.now() - started });
      } catch (e) {
        log(`[NSCT] seed step "${name}" failed: ${e.message}`);
        results.push({ step: name, ok: false, error: e.message, ms: Date.now() - started });
      }
    }
    lastRun = { at: new Date().toISOString(), steps: results };
    return results;
  })();
  try { return await running; } finally { running = null; }
}

async function contentStatus(db) {
  const { rows: courses } = await db.query(`
    SELECT c.section, c.programme, c.code, c.name, COUNT(t.id)::int AS topics
    FROM nsct_courses c LEFT JOIN nsct_topics t ON t.course_id = c.id
    GROUP BY c.id ORDER BY c.section, c.sort_order`);
  const { rows: [migr] } = await db.query(
    "SELECT string_agg(filename, ', ' ORDER BY filename) AS applied FROM schema_migrations WHERE filename LIKE '%nsct%'").catch(() => ({ rows: [{}] }));
  // Practice MCQs imported from docs/nsct/mcq and the tests built from them.
  const { rows: practice } = await db.query(`
    SELECT c.code,
      (SELECT COUNT(*)::int FROM nsct_questions q WHERE q.course_id = c.id AND q.pool IS NOT NULL AND q.status = 'approved') AS mcqs,
      (SELECT COUNT(*)::int FROM nsct_tests t WHERE t.course_id = c.id AND t.kind IS NOT NULL AND t.tier <> 'retired') AS tests
    FROM nsct_courses c ORDER BY c.section, c.sort_order`).catch(() => ({ rows: [] }));
  let fileMcqs = null;
  try {
    fileMcqs = require('./import-mcq').readFiles().reduce((n, f) => n + (Array.isArray(f.data.questions) ? f.data.questions.length : 0), 0);
  } catch { /* unreadable files are reported by the import step */ }
  return {
    practice: practice.filter((r) => r.mcqs || r.tests),
    file_mcqs: fileMcqs,
    last_run: lastRun,
    core_courses: courses.filter((c) => c.section === 'I').length,
    domain_courses: courses.filter((c) => c.section === 'II').length,
    courses,
    migrations: migr && migr.applied,
  };
}

module.exports = { runAll, contentStatus, STEPS };
