'use strict';

/**
 * Imports NSCT practice MCQs from docs/nsct/mcq/<COURSE>/*.json into
 * nsct_questions, then rebuilds the practice tests.
 *
 * File format:
 *   { "course": "OS", "pool": "base", "questions": [ {      pool: base | standard_full | premium | premium_full | practice | core_full
 *       "id": "ps-001",                  unique inside course + pool
 *       "topic": "Process scheduling",   portal topic title (case-insensitive)
 *       "slot": "subtopic" | "mock",     optional; which test type it is written for
 *       "level": "Apply", "ga": "GA2", "competency": "concurrency and synchronisation",
 *       "difficulty": "medium",
 *       "stem": "...", "code": "...", "lang": "c",          code optional
 *       "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
 *       "answer": "B",
 *       "explanation": "why B is right",
 *       "why": { "A": "why A is wrong", "B": "why B is right", "C": "...", "D": "..." }
 *   } ] }
 *
 * Usage: DATABASE_URL=... node nsct/import-mcq.js [--check]   (--check validates only)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MCQ_DIR = path.join(__dirname, '..', 'docs', 'nsct', 'mcq');
const POOLS = ['base', 'standard_full', 'premium', 'premium_full', 'practice', 'core_full'];
const LEVELS = ['Understand', 'Apply', 'Analyze', 'Evaluate'];
const GAS = ['GA2', 'GA3', 'GA4', 'GA5'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const COMPETENCIES = [
  'code reading and debugging', 'performance and capacity estimation', 'software and system design',
  'data management and SQL', 'secure engineering', 'AI/ML practice', 'networking and operations',
  'process, testing and tooling', 'concurrency and synchronisation', 'algorithmic problem solving',
];
const LETTERS = ['A', 'B', 'C', 'D'];
const BANNED_OPTIONS = /^(all|none|both) of the (above|options)\b/i;

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const compKey = (s) => norm(s).replace(/\bai ml\b|\bai and ml\b/, 'ai ml').replace(/synchronization/, 'synchronisation');
const COMP_BY_KEY = new Map(COMPETENCIES.map((c) => [compKey(c), c]));

// One of the 24 orders of A-D, picked by a hash of the question code.
function shuffleOrder(code) {
  let n = parseInt(crypto.createHash('sha256').update(String(code)).digest('hex').slice(0, 8), 16) % 24;
  const pool = [...LETTERS];
  const out = [];
  for (let k = 4; k >= 1; k--) { const f = [1, 1, 2, 6][k - 1]; out.push(pool.splice(Math.floor(n / f), 1)[0]); n %= f; }
  return out;
}

function readFiles(dir = MCQ_DIR) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  fs.readdirSync(dir).sort().forEach((course) => {
    const cdir = path.join(dir, course);
    if (!fs.statSync(cdir).isDirectory()) return;
    fs.readdirSync(cdir).filter((f) => f.endsWith('.json')).sort().forEach((f) => {
      const file = path.join(cdir, f);
      out.push({ file: path.relative(path.join(__dirname, '..'), file), data: JSON.parse(fs.readFileSync(file, 'utf8')) });
    });
  });
  return out;
}

/**
 * Validates every file. topicsByCourse: Map(code -> Map(lowercased title -> topic id)).
 * Returns { questions, errors } where questions are rows ready to upsert.
 */
function validate(files, topicsByCourse) {
  const errors = [];
  const questions = [];
  const stems = new Map();
  const codes = new Set();
  files.forEach(({ file, data }) => {
    const err = (id, msg) => errors.push(`${file}${id ? ' [' + id + ']' : ''}: ${msg}`);
    const topics = topicsByCourse.get(data.course);
    if (!topics) return err(null, `unknown course "${data.course}"`);
    if (!POOLS.includes(data.pool)) return err(null, `pool must be one of ${POOLS.join(', ')}`);
    if (!Array.isArray(data.questions)) return err(null, 'questions must be an array');
    data.questions.forEach((q) => {
      const id = q.id;
      const before = errors.length;
      if (!id || !/^[a-z0-9-]+$/i.test(id)) return err(id, 'id must be letters, digits and dashes');
      const code = `${data.course}-${data.pool}-${id}`.toUpperCase();
      if (codes.has(code)) err(id, 'duplicate id');
      codes.add(code);
      const topicId = topics.get(norm(q.topic));
      if (!topicId) err(id, `topic "${q.topic}" is not a ${data.course} topic`);
      if (q.slot != null && !['subtopic', 'mock'].includes(q.slot)) err(id, 'slot must be subtopic or mock');
      if (!LEVELS.includes(q.level)) err(id, `level must be one of ${LEVELS.join(', ')}`);
      if (!GAS.includes(q.ga)) err(id, `ga must be one of ${GAS.join(', ')}`);
      const competency = COMP_BY_KEY.get(compKey(q.competency));
      if (!competency) err(id, `competency "${q.competency}" is not one of the ten HEC competencies`);
      if (!DIFFICULTIES.includes(q.difficulty)) err(id, 'difficulty must be easy, medium or hard');
      if (data.pool.startsWith('premium') && q.difficulty !== 'hard') err(id, 'premium questions must be hard');
      if (!q.stem || String(q.stem).trim().length < 15) err(id, 'stem is missing or too short');
      const opts = q.options || {};
      LETTERS.forEach((l) => {
        if (!opts[l] || !String(opts[l]).trim()) err(id, `option ${l} is empty`);
        else if (BANNED_OPTIONS.test(String(opts[l]).trim())) err(id, `option ${l} uses "all/none of the above"`);
      });
      if (new Set(LETTERS.map((l) => String(opts[l] || '').replace(/\s+/g, ' ').trim())).size < 4) err(id, 'options must be different');
      if (!LETTERS.includes(q.answer)) err(id, 'answer must be A, B, C or D');
      if (!q.explanation || String(q.explanation).trim().length < 20) err(id, 'explanation is missing or too short');
      const why = q.why || {};
      LETTERS.forEach((l) => { if (!why[l] || String(why[l]).trim().length < 10) err(id, `why.${l} is missing or too short`); });
      const key = data.course + '|' + norm(q.stem) + '|' + String(q.code || '').replace(/\s+/g, ' ').trim();
      if (stems.has(key)) err(id, `same question as ${stems.get(key)}`);
      stems.set(key, `${file} [${id}]`);
      if (errors.length > before) return; // a bad question is never imported
      // Authors usually write the right answer first, so the stored option order
      // is a fixed shuffle chosen by the question code: stable across imports,
      // but the correct letter is spread evenly over A to D.
      const order = shuffleOrder(code);
      const o = order.map((l) => opts[l]);
      const w = order.map((l) => why[l]);
      questions.push({
        code, course: data.course, pool: data.pool, topic_id: topicId, slot: q.slot || null,
        level: q.level, ga: q.ga, competency, difficulty: q.difficulty,
        stem: String(q.stem).trim(), code_snippet: q.code || null, code_lang: q.code ? (q.lang || null) : null,
        option_a: o[0], option_b: o[1], option_c: o[2], option_d: o[3], answer: LETTERS[order.indexOf(q.answer)],
        explanation: String(q.explanation).trim(), why_a: w[0], why_b: w[1], why_c: w[2], why_d: w[3],
      });
    });
  });
  return { questions, errors };
}

async function loadTopics(db) {
  const { rows } = await db.query('SELECT c.code, t.id, t.title FROM nsct_topics t JOIN nsct_courses c ON c.id = t.course_id');
  const map = new Map();
  rows.forEach((r) => { if (!map.has(r.code)) map.set(r.code, new Map()); map.get(r.code).set(norm(r.title), r.id); });
  return map;
}

// strict (CLI and --check): any problem stops the import.
// Not strict (server start / admin re-import): the problem questions are
// skipped and logged, and every valid question is still imported, so one bad
// question or a renamed topic never hides a whole course.
async function importMcqs(db, { check = false, strict = true, log = console.log } = {}) {
  const files = readFiles();
  const { questions, errors } = validate(files, await loadTopics(db));
  if (errors.length) {
    errors.slice(0, 50).forEach((e) => log('  ' + e));
    if (strict || check) throw new Error(`${errors.length} problems in docs/nsct/mcq; nothing imported`);
    log(`[NSCT] ${errors.length} MCQ problems skipped; importing the ${questions.length} valid questions`);
  }
  log(`MCQ files valid: ${files.length} files, ${questions.length} questions`);
  if (check) return { questions };
  const { rows: courses } = await db.query('SELECT id, code FROM nsct_courses');
  const courseId = new Map(courses.map((c) => [c.code, c.id]));
  const { rows: existing } = await db.query("SELECT code, content_hash FROM nsct_questions WHERE pool IS NOT NULL AND content_hash IS NOT NULL AND status = 'approved'");
  const known = new Map(existing.map((r) => [r.code, r.content_hash]));
  let written = 0;
  for (const q of questions) {
    const hash = crypto.createHash('sha256').update(JSON.stringify(q)).digest('hex').slice(0, 32);
    if (known.get(q.code) === hash) continue;
    written++;
    await db.query(
      `INSERT INTO nsct_questions (code, course_id, topic_id, set_type, level, ga, competency, difficulty, stem, code_snippet, code_lang,
         option_a, option_b, option_c, option_d, answer, explanation, why_a, why_b, why_c, why_d, status, pool, slot, content_hash)
       VALUES ($1,$2,$3,'bank',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,'approved',$21,$22,$23)
       ON CONFLICT (code) DO UPDATE SET topic_id = $3, level = $4, ga = $5, competency = $6, difficulty = $7, stem = $8,
         code_snippet = $9, code_lang = $10, option_a = $11, option_b = $12, option_c = $13, option_d = $14, answer = $15,
         explanation = $16, why_a = $17, why_b = $18, why_c = $19, why_d = $20, pool = $21, slot = $22, content_hash = $23, status = 'approved'`,
      [q.code, courseId.get(q.course), q.topic_id, q.level, q.ga, q.competency, q.difficulty, q.stem, q.code_snippet, q.code_lang,
        q.option_a, q.option_b, q.option_c, q.option_d, q.answer, q.explanation, q.why_a, q.why_b, q.why_c, q.why_d, q.pool, q.slot, hash]);
  }
  // Questions imported from these files earlier (codes COURSE-POOL-ID) but no
  // longer in them are retired, so the builder stops using them. Bank-imported
  // questions have other code patterns and are never touched here.
  const { rowCount: retired } = await db.query(
    `UPDATE nsct_questions SET status = 'retired'
     WHERE code ~ '^[A-Z0-9]+-(BASE|STANDARD_FULL|PREMIUM|PREMIUM_FULL|PRACTICE)-' AND status <> 'retired' AND NOT (code = ANY($1))`,
    [errors.length ? [...questions.map((q) => q.code), ...skippedCodes(files)] : questions.map((q) => q.code)]);
  log(`MCQs: ${written} new or changed, ${questions.length - written} unchanged, ${retired} retired`);
  return { questions };
}

// Codes of every question in the files, valid or not (so skipped ones are not retired).
function skippedCodes(files) {
  const out = [];
  files.forEach(({ data }) => (Array.isArray(data.questions) ? data.questions : [])
    .forEach((q) => q && q.id && out.push(`${data.course}-${data.pool}-${q.id}`.toUpperCase())));
  return out;
}

/** Boot-time hook: import the MCQ files, then rebuild the tests. Throws only with throwOnError. */
async function autoSeed({ throwOnError = false } = {}) {
  const db = require('../db');
  if (!db.enabled()) return;
  try {
    await importMcqs(db, { strict: false });
    await require('./build-practice-tests').buildPracticeTests(db);
  } catch (e) {
    console.error('NSCT practice tests seed:', e.message);
    if (throwOnError) throw e;
  }
}

module.exports = { validate, readFiles, importMcqs, autoSeed, COMPETENCIES, norm };

if (require.main === module) {
  const db = require('../db');
  const check = process.argv.includes('--check');
  importMcqs(db, { check })
    .then(() => (check ? null : require('./build-practice-tests').buildPracticeTests(db)))
    .then(() => process.exit(0))
    .catch((e) => { console.error(e.message); process.exit(1); });
}
