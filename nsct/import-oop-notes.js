'use strict';

/**
 * import-oop-notes.js
 *
 * Seeds Object-Oriented Programming topic notes from
 * docs/nsct/NSCT_Object_Oriented_Programming_Study_Guide.md into nsct_topics.
 *
 * Run:
 *   npm run import:oop
 *   # or directly:
 *   PGSSLMODE=disable node nsct/import-oop-notes.js
 */

process.env.PGSSLMODE = process.env.PGSSLMODE || 'disable';

const fs     = require('fs');
const path   = require('path');
const crypto = require('crypto');

const PROJECT_ROOT = path.join(__dirname, '..');
const GUIDE_PATH   = path.join(PROJECT_ROOT, 'docs', 'nsct', 'NSCT_Object_Oriented_Programming_Study_Guide.md');

async function seedOopStudyGuide(db, courseId, topics) {
  if (!fs.existsSync(GUIDE_PATH)) {
    console.log('  OOP study guide not found, skipping.');
    return 0;
  }
  const content = fs.readFileSync(GUIDE_PATH, 'utf8');
  const chapterRegex = /^# (\d+)\.\s+(.+)$/gm;
  const positions = [];
  let m;
  while ((m = chapterRegex.exec(content)) !== null) {
    positions.push({ num: parseInt(m[1]), title: m[2].trim(), index: m.index });
  }

  let seeded = 0, skipped = 0;
  for (let i = 0; i < positions.length; i++) {
    const { title, index } = positions[i];
    const end    = i + 1 < positions.length ? positions[i + 1].index : content.length;
    const notesMd = content.substring(index, end).trim();
    const tl = title.toLowerCase();

    const topic = topics.find(t => t.title.toLowerCase() === tl)
      || topics.find(t =>
           t.title.toLowerCase().includes(tl.split(' ')[0])
           && tl.includes(t.title.toLowerCase().split(' ')[0]));

    if (!topic) { skipped++; continue; }

    const h = crypto.createHash('sha256').update(notesMd, 'utf8').digest('hex');
    await db.query(`
      UPDATE nsct_topics
         SET notes_md     = $1,
             content_hash = $2,
             version = CASE WHEN content_hash IS DISTINCT FROM $2
                           THEN version + 1 ELSE version END
       WHERE id = $3
    `, [notesMd, h, topic.id]);
    console.log(`  "${topic.title}" (${notesMd.length} chars)`);
    seeded++;
  }
  console.log(`  OOP study guide: ${seeded} topics updated, ${skipped} chapters skipped (no match)`);
  return seeded;
}

async function main() {
  const db = require('../db');
  if (!db.enabled()) {
    console.log('DATABASE_URL not set – nothing to do.');
    return;
  }

  console.log('=== OOP Notes Seed ===\n');

  const { rows: courseRows } = await db.query(
    "SELECT id FROM nsct_courses WHERE code = 'OOP'"
  );
  if (!courseRows.length) {
    console.error('OOP course not found in DB. Run npm run seed:nsct first.');
    db.end(); return;
  }
  const courseId = courseRows[0].id;

  const { rows: topics } = await db.query(
    'SELECT id, title FROM nsct_topics WHERE course_id = $1', [courseId]
  );
  console.log(`Found ${topics.length} OOP topics in DB.\n`);

  await seedOopStudyGuide(db, courseId, topics);

  db.end();
  console.log('\n=== Done ===');
}

if (require.main === module) {
  main().catch(err => { console.error('Fatal:', err.message); process.exit(1); });
}

// autoSeed() is called by server.js on startup — no process.exit, no db.end()
async function autoSeed() {
  const db = require('../db');
  if (!db.enabled()) return;

  const { rows: courseRows } = await db.query(
    "SELECT id FROM nsct_courses WHERE code = 'OOP'"
  );
  if (!courseRows.length) return;
  const courseId = courseRows[0].id;

  const { rows: topics } = await db.query(
    'SELECT id, title FROM nsct_topics WHERE course_id = $1', [courseId]
  );
  console.log('\n[NSCT] Auto-seeding OOP notes...');
  await seedOopStudyGuide(db, courseId, topics);
  console.log('[NSCT] OOP auto-seed complete.');
}

module.exports = { autoSeed };
