'use strict';

/**
 * import-guide-notes.js
 *
 * Seeds the AI, SE and AOA study guides from docs/nsct/ into nsct_topics.
 *
 * Each guide chapter (`# N. Title`) is mapped explicitly to an existing locked
 * topic title (from the free tier spec). Chapters with no mapped topic are
 * stored as extra locked topics under their own title, so no content is lost.
 * Every topic's sort_order follows the guide's chapter order. The free sample topic is never touched.
 *
 * Run:
 *   npm run import:ai   |   npm run import:se   |   npm run import:aoa
 *   # or directly:
 *   PGSSLMODE=disable node nsct/import-guide-notes.js AI SE AOA
 */

process.env.PGSSLMODE = process.env.PGSSLMODE || 'disable';

const fs     = require('fs');
const path   = require('path');
const crypto = require('crypto');

const DOCS_DIR = path.join(__dirname, '..', 'docs', 'nsct');

// chapter number -> existing topic title. Unlisted chapters become extra locked topics.
const GUIDES = {
  AI: {
    file: 'NSCT_Artificial_Intelligence_Study_Guide.md',
    map: {
      1: 'Intelligent agents',
      2: 'Uninformed search',
      4: 'Local search',
      5: 'Game playing, minimax and alpha beta pruning',
      6: 'Knowledge representation and reasoning',
      7: 'Learning from examples',
      8: 'Neural networks basics',
      9: 'Evaluating models',
      10: 'Natural language processing basics',
      11: 'Recent trends in AI',
    },
  },
  SE: {
    file: 'NSCT_Software_Engineering_Study_Guide.md',
    map: {
      1: 'Software process models',
      2: 'Agile and Scrum',
      3: 'Requirements engineering',
      4: 'System modelling and UML',
      5: 'Architectural design',
      6: 'Design patterns',
      8: 'Test levels and strategies',
      9: 'Quality assurance',
      10: 'Software evolution and maintenance',
      11: 'Project management and estimation',
      12: 'Configuration management',
    },
  },
  AOA: {
    file: 'NSCT_Analysis_of_Algorithms_Study_Guide.md',
    map: {
      1: 'Asymptotic notation',
      2: 'Recurrence relations',
      3: 'Brute force',
      4: 'Divide and conquer',
      5: 'Sorting analysis',
      9: 'Search trees and heaps',
      10: 'Hashing analysis',
      11: 'Graph algorithms and shortest paths',
      12: 'Minimum spanning trees',
      13: 'String matching',
      14: 'Complexity classes',
    },
  },
};

function parseGuide(content) {
  const chapterRegex = /^# (\d+)\.\s+(.+)$/gm;
  const positions = [];
  let m;
  while ((m = chapterRegex.exec(content)) !== null) {
    positions.push({ num: parseInt(m[1], 10), title: m[2].trim(), index: m.index });
  }
  return positions.map((p, i) => {
    const end = i + 1 < positions.length ? positions[i + 1].index : content.length;
    // drop the trailing "---" separator between chapters
    const notesMd = content.substring(p.index, end).trim().replace(/\n-{3,}\s*$/, '').trim();
    return { num: p.num, title: p.title, notesMd };
  });
}

// Returns [{ title, notesMd, extra }] for a course: mapped chapters use the topic title.
function chaptersFor(code) {
  const g = GUIDES[code];
  if (!g) throw new Error(`No study guide configured for ${code}`);
  const content = fs.readFileSync(path.join(DOCS_DIR, g.file), 'utf8');
  return parseGuide(content).map(ch => ({
    num: ch.num,
    title: g.map[ch.num] || ch.title,
    notesMd: ch.notesMd,
    extra: !g.map[ch.num],
  }));
}

async function seedGuide(db, code) {
  const { rows: courseRows } = await db.query('SELECT id FROM nsct_courses WHERE code = $1', [code]);
  if (!courseRows.length) {
    console.log(`  ${code} course not found in DB, skipping. Run npm run seed:nsct first.`);
    return 0;
  }
  const courseId = courseRows[0].id;
  const { rows: topics } = await db.query(
    'SELECT id, title, is_free FROM nsct_topics WHERE course_id = $1', [courseId]
  );
  const byTitle = new Map(topics.map(t => [t.title.toLowerCase(), t]));

  let updated = 0, added = 0;
  for (const ch of chaptersFor(code)) {
    const h = crypto.createHash('sha256').update(ch.notesMd, 'utf8').digest('hex');
    const existing = byTitle.get(ch.title.toLowerCase());
    if (existing && existing.is_free) {
      console.log(`  ${code}: "${ch.title}" is the free sample topic, left unchanged`);
      continue;
    }
    if (existing) {
      await db.query(`
        UPDATE nsct_topics
           SET notes_md     = $1,
               content_hash = $2,
               sort_order   = $4,
               version = CASE WHEN content_hash IS DISTINCT FROM $2
                             THEN version + 1 ELSE version END
         WHERE id = $3
      `, [ch.notesMd, h, existing.id, ch.num]);
      updated++;
    } else {
      if (!ch.extra) {
        console.warn(`  ${code}: mapped topic "${ch.title}" missing in DB; adding it as a locked topic`);
      }
      await db.query(`
        INSERT INTO nsct_topics (course_id, title, sort_order, is_free, notes_md, content_hash, version)
        VALUES ($1, $2, $3, false, $4, $5, 1)
        ON CONFLICT ON CONSTRAINT nsct_topics_course_id_title_key DO UPDATE
          SET notes_md = $4, is_free = false, content_hash = $5, sort_order = $3,
              version = CASE WHEN nsct_topics.content_hash IS DISTINCT FROM $5
                        THEN nsct_topics.version + 1 ELSE nsct_topics.version END
      `, [courseId, ch.title, ch.num, ch.notesMd, h]);
      added++;
    }
  }
  console.log(`  ${code} study guide: ${updated} topics updated, ${added} extra topics added`);
  return updated + added;
}

async function main(codes) {
  const db = require('../db');
  if (!db.enabled()) {
    console.log('DATABASE_URL not set – nothing to do.');
    return;
  }
  for (const code of codes) {
    console.log(`=== ${code} Notes Seed ===`);
    await seedGuide(db, code);
  }
  db.end();
  console.log('=== Done ===');
}

if (require.main === module) {
  const codes = process.argv.slice(2).map(c => c.toUpperCase());
  main(codes.length ? codes : Object.keys(GUIDES))
    .catch(err => { console.error('Fatal:', err.message); process.exit(1); });
}

// autoSeed() is called by server.js on startup — no process.exit, no db.end()
async function autoSeed() {
  const db = require('../db');
  if (!db.enabled()) return;
  console.log('\n[NSCT] Auto-seeding AI, SE and AOA notes...');
  for (const code of Object.keys(GUIDES)) await seedGuide(db, code);
  console.log('[NSCT] AI/SE/AOA auto-seed complete.');
}

module.exports = { GUIDES, parseGuide, chaptersFor, seedGuide, autoSeed };
