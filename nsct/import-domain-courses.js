'use strict';

/**
 * import-domain-courses.js
 *
 * Creates the NSCT Domain Core courses (section 'II', grouped by programme)
 * and seeds one topic per study guide chapter (`# N. Title`). Chapter 1 is the
 * free sample topic; the rest are locked. Courses whose guide file does not
 * exist yet are skipped, so programmes can be added one at a time.
 *
 * Run:  npm run import:domain   (or: node nsct/import-domain-courses.js)
 */

process.env.PGSSLMODE = process.env.PGSSLMODE || 'disable';

const fs     = require('fs');
const path   = require('path');
const crypto = require('crypto');
const { PROGRAMMES } = require('./domain-courses');
const { parseGuide } = require('./import-guide-notes');

const DOMAIN_DIR = path.join(__dirname, '..', 'docs', 'nsct', 'domain');
const SORT_BASE = 100; // domain courses list after the 10 core courses

function availableCourses() {
  const out = [];
  const byCode = new Map();
  PROGRAMMES.forEach((p, pi) => p.courses.forEach((c, ci) => {
    const file = path.join(DOMAIN_DIR, c.file);
    if (!fs.existsSync(file)) return;
    const seen = byCode.get(c.code);
    if (seen) { seen.programme += ',' + p.code; return; } // shared course
    const entry = { ...c, programme: p.code, file, sort_order: SORT_BASE + pi * 10 + ci };
    byCode.set(c.code, entry);
    out.push(entry);
  }));
  return out;
}

function chaptersOf(file) {
  return parseGuide(fs.readFileSync(file, 'utf8'));
}

async function seedCourse(db, c) {
  const { rows: [course] } = await db.query(`
    INSERT INTO nsct_courses (code, name, section, programme, sort_order)
    VALUES ($1, $2, 'II', $3, $4)
    ON CONFLICT (code) DO UPDATE SET name = $2, section = 'II', programme = $3, sort_order = $4
    RETURNING id
  `, [c.code, c.name, c.programme, c.sort_order]);

  let n = 0;
  for (const ch of chaptersOf(c.file)) {
    const h = crypto.createHash('sha256').update(ch.notesMd, 'utf8').digest('hex');
    const isFree = ch.num === 1;
    await db.query(`
      INSERT INTO nsct_topics (course_id, title, sort_order, is_free, notes_md, content_hash, version)
      VALUES ($1, $2, $3, $4, $5, $6, 1)
      ON CONFLICT ON CONSTRAINT nsct_topics_course_id_title_key DO UPDATE
        SET sort_order = $3, is_free = $4, notes_md = $5, content_hash = $6,
            version = CASE WHEN nsct_topics.content_hash IS DISTINCT FROM $6
                      THEN nsct_topics.version + 1 ELSE nsct_topics.version END
    `, [course.id, ch.title, isFree ? 0 : ch.num, isFree, ch.notesMd, h]);
    n++;
  }
  console.log(`  ${c.programme}/${c.code} ${c.name}: ${n} topics`);
  return n;
}

async function seedAll(db) {
  const courses = availableCourses();
  for (const c of courses) await seedCourse(db, c);
  return courses.length;
}

async function main() {
  const db = require('../db');
  if (!db.enabled()) { console.log('DATABASE_URL not set – nothing to do.'); return; }
  console.log('=== NSCT Domain Courses Seed ===');
  const n = await seedAll(db);
  console.log(`=== Done: ${n} domain courses ===`);
  db.end();
}

if (require.main === module) {
  main().catch(err => { console.error('Fatal:', err.message); process.exit(1); });
}

// Called by server.js on startup — no process.exit, no db.end()
async function autoSeed() {
  const db = require('../db');
  if (!db.enabled()) return;
  console.log('\n[NSCT] Auto-seeding domain courses...');
  const n = await seedAll(db);
  console.log(`[NSCT] Domain courses auto-seed complete (${n} courses).`);
}

module.exports = { availableCourses, chaptersOf, autoSeed };
