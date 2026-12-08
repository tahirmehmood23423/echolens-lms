'use strict';

/**
 * import-os-bank.js
 *
 * Builds docs/nsct/bank/OS/os_bank.json and os_papers.json from:
 *   - docs/nsct/bank/NSCT_Course_OS_Full.md   (80 B-OS items → remapped to EL-I-OS codes)
 *   - docs/nsct/bank/OS/os_part{2,3,4,5}.md   (268 new EL-I-OS wave-1 items)
 *   - docs/nsct/bank/OS/os_part6.md            (30 paper rosters)
 *
 * When DATABASE_URL is set it also seeds questions and papers into nsct_questions
 * and nsct_tests / nsct_test_questions.
 *
 * Run:
 *   npm run import:os
 *   # or directly:
 *   PGSSLMODE=disable node nsct/import-os-bank.js
 */

process.env.PGSSLMODE = process.env.PGSSLMODE || 'disable';

const fs   = require('fs');
const path = require('path');
const crypto = require('crypto');

const PROJECT_ROOT = path.join(__dirname, '..');
const BANK_DIR     = path.join(PROJECT_ROOT, 'docs', 'nsct', 'bank');
const OS_BANK_DIR  = path.join(BANK_DIR, 'OS');
const REPORT_DIR   = path.join(PROJECT_ROOT, 'docs', 'nsct', 'reports');

// ── subtopic metadata ───────────────────────────────────────────────────────

const SUBTOPIC_NAMES = {
  '01': 'OS structure and system calls',
  '02': 'Processes, threads, IPC',
  '03': 'CPU scheduling',
  '04': 'Synchronization and critical sections',
  '05': 'Deadlocks',
  '06': 'Memory management, paging, segmentation',
  '07': 'Virtual memory, demand paging, thrashing',
  '08': 'File systems, disk scheduling, protection',
};

// ── B-item → EL-I-OS code mapping ───────────────────────────────────────────

function bItemElId(bCode) {
  const m = bCode.match(/^B-OS-(\d+)$/);
  if (!m) throw new Error(`Not a B-OS code: ${bCode}`);
  const n = parseInt(m[1], 10);
  const nStr = String(n).padStart(4, '0');

  let ss;
  if (n >= 21 && n <= 26)       ss = '01';
  else if (n >= 27 && n <= 38)  ss = '02';
  else if (n === 39 || n === 40) ss = '04';
  else if (n >= 41 && n <= 52)  ss = '03';
  else if (n >= 53 && n <= 60)  ss = '04';
  else if (n >= 61 && n <= 68)  ss = '05';
  else if (n >= 69 && n <= 80)  ss = '06';
  else if (n >= 81 && n <= 91)  ss = '07';
  else if (n >= 92 && n <= 100) ss = '08';
  else throw new Error(`B-OS-${n}: number out of expected range 21-100`);

  return `EL-I-OS-${ss}-${nStr}`;
}

// ── content hash ─────────────────────────────────────────────────────────────

function contentHash(stem, optA, optB, optC, optD, answer, expl, wA, wB, wC, wD) {
  const raw = [stem, '', optA, optB, optC, optD, answer, expl, wA, wB, wC, wD].join('\n');
  return crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
}

// ── EL-I-OS item parser ───────────────────────────────────────────────────────

function parseElItemBlock(code, block) {
  // Parse meta lines (- **Field:** value)
  const lines = block.split('\n');
  const meta = {};
  let i = 1; // skip heading
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('- **')) {
      const mm = line.match(/^- \*\*(.+?):\*\*\s*(.+)$/);
      if (mm) meta[mm[1].toLowerCase()] = mm[2].trim();
      i++;
    } else if (line.trim() === '') {
      i++;
    } else {
      break;
    }
  }

  const rest = lines.slice(i).join('\n');

  const stemMatch = rest.match(/\*\*Question:\*\*\s*([\s\S]*?)(?=\n\*\*A\.\*\*)/);
  if (!stemMatch) throw new Error(`${code}: missing **Question:** or **A.**`);
  const stem = stemMatch[1].trim();

  const optA = rest.match(/\*\*A\.\*\*\s*(.+)/);
  const optB = rest.match(/\*\*B\.\*\*\s*(.+)/);
  const optC = rest.match(/\*\*C\.\*\*\s*(.+)/);
  const optD = rest.match(/\*\*D\.\*\*\s*(.+)/);
  if (!optA || !optB || !optC || !optD) throw new Error(`${code}: missing one or more options`);

  const answerMatch = rest.match(/\*\*Answer:\*\*\s*([A-D])/);
  if (!answerMatch) throw new Error(`${code}: missing Answer`);
  const answer = answerMatch[1];

  const explMatch = rest.match(/\*\*Explanation:\*\*\s*([\s\S]*?)(?=\n\*\*Why the other options are wrong:\*\*)/);
  if (!explMatch) throw new Error(`${code}: missing Explanation`);

  const whyBlock = rest.match(/\*\*Why the other options are wrong:\*\*\s*([\s\S]*)$/);
  if (!whyBlock) throw new Error(`${code}: missing Why block`);

  const whyText = whyBlock[1].trim();
  const whyMap = {};
  for (const letter of ['A', 'B', 'C', 'D']) {
    const wm = whyText.match(new RegExp(`- \\*\\*${letter}\\.\\*\\*\\s*(.+)`));
    whyMap[letter] = wm ? wm[1].trim() : '';
  }

  for (const letter of ['A', 'B', 'C', 'D']) {
    if (letter !== answer && !whyMap[letter]) {
      throw new Error(`${code}: missing Why for wrong option ${letter}`);
    }
  }

  const ssMatch = code.match(/^EL-I-OS-(\d{2})-/);
  if (!ssMatch) throw new Error(`${code}: cannot extract subtopic`);
  const subtopic = ssMatch[1];

  const oA = optA[1].trim();
  const oB = optB[1].trim();
  const oC = optC[1].trim();
  const oD = optD[1].trim();
  const expl = explMatch[1].trim();

  return {
    code,
    source_code: null,
    course_code: 'OS',
    subtopic,
    subtopic_name: SUBTOPIC_NAMES[subtopic] || '',
    set_type: 'bank',
    wave: 1,
    topic: meta.topic || '',
    level: meta.level || '',
    ga: meta.ga || '',
    competency: meta.competency || '',
    difficulty: meta.difficulty || '',
    stem,
    code_snippet: null,
    code_lang: null,
    option_a: oA,
    option_b: oB,
    option_c: oC,
    option_d: oD,
    answer,
    explanation: expl,
    why_a: whyMap.A,
    why_b: whyMap.B,
    why_c: whyMap.C,
    why_d: whyMap.D,
    content_hash: contentHash(stem, oA, oB, oC, oD, answer, expl, whyMap.A, whyMap.B, whyMap.C, whyMap.D),
  };
}

function parseElItemsFromFile(filepath) {
  const content = fs.readFileSync(filepath, 'utf8');
  const EL_ID_RE = /^#### (EL-I-OS-\d{2}-\d{4})\s*$/gm;
  const positions = [];
  let m;
  while ((m = EL_ID_RE.exec(content)) !== null) {
    positions.push({ code: m[1], index: m.index });
  }

  const items = [];
  for (let j = 0; j < positions.length; j++) {
    const end = j + 1 < positions.length ? positions[j + 1].index : content.length;
    let block = content.substring(positions[j].index, end);
    const hrIdx = block.lastIndexOf('\n---');
    if (hrIdx !== -1) block = block.substring(0, hrIdx);
    items.push(parseElItemBlock(positions[j].code, block));
  }
  return items;
}

// ── B item parser (via seed.js) ───────────────────────────────────────────────

function parseBItems() {
  const { parseBankFile } = require('./seed');
  const { questions } = parseBankFile(path.join(BANK_DIR, 'NSCT_Course_OS_Full.md'));

  return questions.map(q => {
    const elCode = bItemElId(q.code);
    const ssMatch = elCode.match(/^EL-I-OS-(\d{2})-/);
    const subtopic = ssMatch[1];

    return {
      code: elCode,
      source_code: q.code,
      course_code: 'OS',
      subtopic,
      subtopic_name: SUBTOPIC_NAMES[subtopic] || '',
      set_type: 'bank',
      wave: 0,
      topic: q.topic || '',
      level: q.level || '',
      ga: q.ga || '',
      competency: q.competency || '',
      difficulty: q.difficulty || '',
      stem: q.stem,
      code_snippet: q.code_snippet || null,
      code_lang: q.code_lang || null,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      answer: q.answer,
      explanation: q.explanation,
      why_a: q.why_a,
      why_b: q.why_b,
      why_c: q.why_c,
      why_d: q.why_d,
      content_hash: q.content_hash,
    };
  });
}

// ── roster parser (Part 6) ────────────────────────────────────────────────────

function parseRosters() {
  const content = fs.readFileSync(path.join(OS_BANK_DIR, 'os_part6.md'), 'utf8');
  const rosterStart = content.indexOf('## Rosters');
  if (rosterStart === -1) throw new Error('os_part6.md: missing "## Rosters" section');
  const rosterSection = content.substring(rosterStart);

  const paperHeadRe = /^### (Q-OS-\d{2}-\d|SM-OS-\d|FM\d-OS)\s*$/gm;
  const positions = [];
  let m;
  while ((m = paperHeadRe.exec(rosterSection)) !== null) {
    positions.push({ code: m[1], index: m.index });
  }

  if (positions.length !== 30) {
    throw new Error(`Expected 30 papers in rosters, found ${positions.length}`);
  }

  const papers = [];
  for (let j = 0; j < positions.length; j++) {
    const end = j + 1 < positions.length ? positions[j + 1].index : rosterSection.length;
    const body = rosterSection.substring(positions[j].index, end);
    const idLine = body.split('\n').slice(1).join('\n').trim();
    const questionIds = idLine.split(/,\s*|\s+/).map(s => s.trim()).filter(s => s.startsWith('EL-I-OS-'));

    const code = positions[j].code;
    let type, title, durationMinutes, subtopicNum;

    if (/^Q-OS-\d{2}-\d$/.test(code)) {
      const parts = code.match(/Q-OS-(\d{2})-(\d)/);
      subtopicNum = parseInt(parts[1], 10);
      type = 'quiz';
      title = `OS Subtopic ${subtopicNum} Quiz ${parts[2]}`;
      durationMinutes = 20;
      if (questionIds.length !== 10) throw new Error(`${code}: expected 10 questions, got ${questionIds.length}`);
    } else if (/^SM-OS-\d$/.test(code)) {
      const n = code.match(/SM-OS-(\d)/)[1];
      type = 'subject_mock';
      title = `OS Subject Mock ${n}`;
      durationMinutes = 60;
      if (questionIds.length !== 30) throw new Error(`${code}: expected 30 questions, got ${questionIds.length}`);
    } else if (/^FM\d-OS$/.test(code)) {
      const n = code.match(/FM(\d)-OS/)[1];
      type = 'full_mock_block';
      title = `OS Full Mock Block ${n}`;
      durationMinutes = 12;
      if (questionIds.length !== 6) throw new Error(`${code}: expected 6 questions, got ${questionIds.length}`);
    } else {
      throw new Error(`Unknown paper code: ${code}`);
    }

    papers.push({ code, type, title, duration_minutes: durationMinutes, questions: questionIds });
  }

  return papers;
}

// ── DB seeding ────────────────────────────────────────────────────────────────

// Map bank question subtopic code (ss) to nsct_topics by scanning topic titles
function buildSubtopicToTopicId(topics) {
  const find = (...keywords) => {
    const t = topics.find(t =>
      keywords.every(kw => t.title.toLowerCase().includes(kw.toLowerCase()))
    ) || topics.find(t =>
      keywords.some(kw => t.title.toLowerCase().includes(kw.toLowerCase()))
    );
    return t ? t.id : null;
  };
  return {
    '01': find('system call') || find('os basic') || find('what an os') || find('structure'),
    '02': find('process'),
    '03': find('cpu') || find('scheduling'),
    '04': find('synch') || find('semaphore') || find('critical'),
    '05': find('deadlock'),
    '06': find('memory management') || find('paging') || find('memory'),
    '07': find('virtual memory') || find('virtual'),
    '08': find('file system') || find('file'),
  };
}

async function upsertQuestion(client, q, courseId, subtopicTopicMap) {
  const topicId = subtopicTopicMap[q.subtopic] || null;

  const { rows: existing } = await client.query(
    'SELECT id, content_hash, version FROM nsct_questions WHERE code = $1',
    [q.code]
  );

  if (existing.length && existing[0].content_hash === q.content_hash) {
    // Still update topic_id if it was NULL before
    if (topicId !== null) {
      await client.query(
        'UPDATE nsct_questions SET topic_id = $1 WHERE code = $2 AND topic_id IS NULL',
        [topicId, q.code]
      );
    }
    return 'unchanged';
  }

  const newVersion = existing.length ? existing[0].version + 1 : 1;

  await client.query(`
    INSERT INTO nsct_questions
      (code, course_id, topic_id, set_type, level, ga, competency, difficulty,
       stem, code_snippet, code_lang, option_a, option_b, option_c, option_d,
       answer, explanation, why_a, why_b, why_c, why_d, status, content_hash, version)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,'approved',$22,$23)
    ON CONFLICT (code) DO UPDATE SET
      course_id=$2, topic_id=$3, set_type=$4, level=$5, ga=$6, competency=$7,
      difficulty=$8, stem=$9, code_snippet=$10, code_lang=$11,
      option_a=$12, option_b=$13, option_c=$14, option_d=$15,
      answer=$16, explanation=$17, why_a=$18, why_b=$19, why_c=$20, why_d=$21,
      status='approved', content_hash=$22, version=$23
  `, [
    q.code, courseId, topicId, q.set_type, q.level, q.ga, q.competency,
    q.difficulty, q.stem, q.code_snippet || null, q.code_lang || null,
    q.option_a, q.option_b, q.option_c, q.option_d,
    q.answer, q.explanation, q.why_a, q.why_b, q.why_c, q.why_d,
    q.content_hash, newVersion,
  ]);

  return existing.length ? 'updated' : 'inserted';
}

// Seed rich notes from NSCT_Operating_Systems_Study_Guide.md into nsct_topics.
// The guide has chapters "# 1. Deadlocks" … "# 11. Protection and Virtual Machines"
// which match the DB topic titles (case-insensitive after stripping the number prefix).
async function seedOsStudyGuide(db, courseId, topics) {
  const guidePath = path.join(PROJECT_ROOT, 'docs', 'nsct', 'NSCT_Operating_Systems_Study_Guide.md');
  if (!require('fs').existsSync(guidePath)) {
    console.log('  Study guide not found at ' + guidePath + ' – skipping.');
    return;
  }

  const content = require('fs').readFileSync(guidePath, 'utf8');
  // Split into chapters at level-1 numbered headings: "# N. Title"
  const chapterRegex = /^# (\d+)\.\s+(.+)$/gm;
  const positions = [];
  let m;
  while ((m = chapterRegex.exec(content)) !== null) {
    positions.push({ num: parseInt(m[1]), title: m[2].trim(), index: m.index });
  }

  let seeded = 0, skipped = 0;
  for (let i = 0; i < positions.length; i++) {
    const { title, index } = positions[i];
    const end = i + 1 < positions.length ? positions[i + 1].index : content.length;
    const notesMd = content.substring(index, end).trim();

    // Match to DB topic by case-insensitive title comparison
    const titleLc = title.toLowerCase();
    const topic = topics.find(t => t.title.toLowerCase() === titleLc)
      || topics.find(t => t.title.toLowerCase().includes(titleLc.split(' ')[0])
                       && titleLc.includes(t.title.toLowerCase().split(' ')[0]));

    if (!topic) {
      console.log(`  Study guide chapter "${title}": no matching DB topic – skipped`);
      skipped++;
      continue;
    }

    const h = require('crypto').createHash('sha256').update(notesMd, 'utf8').digest('hex');
    await db.query(`
      UPDATE nsct_topics
      SET notes_md = $1,
          content_hash = $2,
          version = CASE WHEN content_hash IS DISTINCT FROM $2 THEN version + 1 ELSE version END
      WHERE id = $3
    `, [notesMd, h, topic.id]);

    console.log(`  Study guide → "${topic.title}" (${notesMd.length} chars)`);
    seeded++;
  }
  console.log(`  Study guide: ${seeded} topics updated, ${skipped} skipped`);
}

// Map notes sections from NSCT_Course_OS_Full.md to DB topics and UPDATE notes_md
async function seedTopicNotes(db, courseId, topics) {
  const { parseBankFile } = require('./seed');
  const { paidTopics } = parseBankFile(path.join(BANK_DIR, 'NSCT_Course_OS_Full.md'));

  if (!paidTopics || !paidTopics.length) {
    console.log('  No notes sections found in NSCT_Course_OS_Full.md – skipping.');
    return;
  }

  // Keyword sets to match each notes section title against a DB topic title
  // The markdown section titles are like "1. What an Operating System Does"
  // The DB topic titles were created manually (e.g. "OS basics and system calls")
  const SECTION_KEYWORDS = [
    ['os', 'system'],           // 1. What an Operating System Does  → OS basics / system calls
    ['process'],                // 2. Processes                       → Processes and states
    ['thread'],                 // 3. Threads                         → Threads
    ['cpu', 'scheduling'],      // 4. CPU Scheduling                  → CPU scheduling
    ['synch', 'semaphore'],     // 5. Synchronisation                 → Synchronisation and semaphores
    ['deadlock'],               // 6. Deadlock                        → Deadlocks
    ['memory management'],      // 7. Memory Management               → Memory management and paging
    ['virtual memory'],         // 8. Virtual Memory                  → Virtual memory and page replacement
    ['file system', 'disk'],    // 9. File Systems and Disk Scheduling → File systems / Disk scheduling
    ['protection', 'security'], // 10. Protection, Security and VMs   → Protection and virtual machines
  ];

  let seeded = 0, skipped = 0;
  for (let i = 0; i < paidTopics.length; i++) {
    const section = paidTopics[i];
    const keywords = SECTION_KEYWORDS[i] || [section.title.replace(/^\d+\.\s*/, '').toLowerCase()];

    // Find best-matching topic
    const topic = topics.find(t =>
      keywords.every(kw => t.title.toLowerCase().includes(kw))
    ) || topics.find(t =>
      keywords.some(kw => t.title.toLowerCase().includes(kw))
    );

    if (!topic) {
      console.log(`  Notes section "${section.title}": no matching topic found – skipped`);
      skipped++;
      continue;
    }

    await db.query(`
      UPDATE nsct_topics
      SET notes_md = $1,
          content_hash = $2,
          version = CASE WHEN content_hash IS DISTINCT FROM $2 THEN version + 1 ELSE version END
      WHERE id = $3
    `, [section.notes_md, section.content_hash, topic.id]);

    console.log(`  Notes → topic "${topic.title}" (${section.notes_md.length} chars)`);
    seeded++;
  }
  console.log(`  Notes: ${seeded} topics updated, ${skipped} sections skipped`);
}

async function seedToDb(allItems, papers) {
  const db = require('../db');
  const { runNsctMigrations } = require('../migrations/run');

  console.log('  Ensuring NSCT migrations are applied...');
  await runNsctMigrations(db.getPool());

  const { rows: courseRows } = await db.query("SELECT id, code FROM nsct_courses WHERE code = 'OS'");
  if (!courseRows.length) throw new Error("OS course not in DB; run 'npm run seed' first");
  const courseId = courseRows[0].id;

  const { rows: topics } = await db.query(
    'SELECT id, title FROM nsct_topics WHERE course_id = $1',
    [courseId]
  );
  const subtopicTopicMap = buildSubtopicToTopicId(topics);
  console.log('  Subtopic → topic mapping:');
  for (const [ss, id] of Object.entries(subtopicTopicMap)) {
    const title = topics.find(t => t.id === id)?.title || '(not found)';
    console.log(`    ss=${ss} → topic ${id}: ${title}`);
  }

  const stats = { inserted: 0, updated: 0, unchanged: 0 };

  await db.withTransaction(async (client) => {
    for (const q of allItems) {
      const result = await upsertQuestion(client, q, courseId, subtopicTopicMap);
      stats[result]++;
    }

    console.log(`Questions: ${stats.inserted} inserted, ${stats.updated} updated, ${stats.unchanged} unchanged`);

    for (const paper of papers) {
      await client.query(`
        INSERT INTO nsct_tests (code, title, type, duration_minutes, max_attempts_free)
        VALUES ($1, $2, $3, $4, 0)
        ON CONFLICT (code) DO UPDATE SET title=$2, type=$3, duration_minutes=$4
      `, [paper.code, paper.title, paper.type, paper.duration_minutes]);

      const { rows: [testRow] } = await client.query('SELECT id FROM nsct_tests WHERE code = $1', [paper.code]);

      await client.query('DELETE FROM nsct_test_questions WHERE test_id = $1', [testRow.id]);

      for (let pos = 0; pos < paper.questions.length; pos++) {
        const qCode = paper.questions[pos];
        const { rows: [qRow] } = await client.query('SELECT id FROM nsct_questions WHERE code = $1', [qCode]);
        if (!qRow) throw new Error(`Paper ${paper.code} pos ${pos + 1}: question ${qCode} not in DB`);
        await client.query(
          'INSERT INTO nsct_test_questions (test_id, question_id, position) VALUES ($1, $2, $3)',
          [testRow.id, qRow.id, pos + 1]
        );
      }

      process.stdout.write(`  ${paper.code}: ${paper.questions.length} questions\n`);
    }
  });

  // Base layer first: seed from NSCT_Course_OS_Full.md so every topic has notes
  console.log('\nSeeding topic notes from full course file (base layer)...');
  await seedTopicNotes(db, courseId, topics);


  // Seed rich topic notes from the study guide last, so the fuller guide notes win wherever a chapter matches a topic
  console.log('\nSeeding topic notes from study guide...');
  await seedOsStudyGuide(db, courseId, topics);
  return stats;
}

// ── validation helpers ────────────────────────────────────────────────────────

function validateItems(bItems, newItems) {
  const errors = [];

  // Duplicate check
  const allCodes = new Map();
  for (const q of [...bItems, ...newItems]) {
    if (allCodes.has(q.code)) {
      errors.push(`Duplicate code: ${q.code}`);
    } else {
      allCodes.set(q.code, q);
    }
  }

  // Check all 268 new items are present
  for (let ss = 1; ss <= 8; ss++) {
    const ss2 = String(ss).padStart(2, '0');
    const ssItems = newItems.filter(q => q.subtopic === ss2);
    if (!ssItems.length) errors.push(`Subtopic ${ss2}: no new items found`);
  }

  // Check options and answers
  const answerCounts = { A: 0, B: 0, C: 0, D: 0 };
  for (const q of newItems) {
    if (!['A', 'B', 'C', 'D'].includes(q.answer)) {
      errors.push(`${q.code}: invalid answer "${q.answer}"`);
    } else {
      answerCounts[q.answer]++;
    }
    if (!q.option_a || !q.option_b || !q.option_c || !q.option_d) {
      errors.push(`${q.code}: missing option(s)`);
    }
    if (!q.explanation) errors.push(`${q.code}: missing explanation`);
  }

  return { errors, answerCounts };
}

function validatePapers(papers, allCodes) {
  const errors = [];
  const usedCodes = new Set();

  for (const paper of papers) {
    for (const qCode of paper.questions) {
      if (!allCodes.has(qCode)) {
        errors.push(`${paper.code}: question ${qCode} not in bank`);
      }
      if (usedCodes.has(qCode)) {
        errors.push(`${paper.code}: question ${qCode} used more than once`);
      }
      usedCodes.add(qCode);
    }
  }

  // Check total usage = 348
  if (usedCodes.size !== 348) {
    errors.push(`Total unique question codes used in papers: ${usedCodes.size} (expected 348)`);
  }

  return { errors, usedCount: usedCodes.size };
}

// ── report writer ─────────────────────────────────────────────────────────────

function writeReport(bItems, newItems, papers, valErrors, paperValErrors, dbStats) {
  fs.mkdirSync(REPORT_DIR, { recursive: true });

  const lines = [
    '# OS Wave 1 Bank Update Report',
    '',
    `Generated: ${new Date().toISOString()}`,
    '',
    '## Summary',
    '',
    `- B items remapped from NSCT_Course_OS_Full.md: **${bItems.length}** (B-OS-021 to B-OS-100 → EL-I-OS codes)`,
    `- New wave 1 items parsed from Parts 2–5: **${newItems.length}**`,
    `- Total items in os_bank.json: **${bItems.length + newItems.length}**`,
    `- Papers defined in os_papers.json: **${papers.length}**`,
    `- Validation errors: **${valErrors.length + paperValErrors.length}**`,
    '',
    '## Items by subtopic',
    '',
    '| Subtopic | B items | New items | Total |',
    '|---|---|---|---|',
  ];

  for (const [ss, name] of Object.entries(SUBTOPIC_NAMES)) {
    const bCount = bItems.filter(q => q.subtopic === ss).length;
    const nCount = newItems.filter(q => q.subtopic === ss).length;
    lines.push(`| ${ss}: ${name} | ${bCount} | ${nCount} | ${bCount + nCount} |`);
  }
  const totalB = bItems.length;
  const totalN = newItems.length;
  lines.push(`| **All** | **${totalB}** | **${totalN}** | **${totalB + totalN}** |`);

  lines.push('', '## Answer distribution (new wave 1 items only)', '');
  const ac = { A: 0, B: 0, C: 0, D: 0 };
  for (const q of newItems) if (ac[q.answer] !== undefined) ac[q.answer]++;
  for (const letter of ['A', 'B', 'C', 'D']) {
    const pct = newItems.length ? ((ac[letter] / newItems.length) * 100).toFixed(1) : '0.0';
    lines.push(`- **${letter}:** ${ac[letter]} (${pct}%)`);
  }

  lines.push('', '## Papers', '');
  lines.push('| Code | Type | Questions | Duration |');
  lines.push('|---|---|---|---|');
  for (const p of papers) {
    lines.push(`| ${p.code} | ${p.type} | ${p.questions.length} | ${p.duration_minutes} min |`);
  }

  if (valErrors.length || paperValErrors.length) {
    lines.push('', '## Validation errors (must fix before production)', '');
    for (const e of [...valErrors, ...paperValErrors]) lines.push(`- ${e}`);
  }

  lines.push('', '## DB seed result', '');
  if (dbStats) {
    lines.push(`- ${dbStats.inserted} questions inserted`);
    lines.push(`- ${dbStats.updated} questions updated`);
    lines.push(`- ${dbStats.unchanged} questions unchanged`);
    lines.push(`- ${papers.length} papers seeded`);
  } else {
    lines.push('DB seeding skipped (DATABASE_URL not set).');
  }

  lines.push('', '## Notes on answer keys', '');
  lines.push('Answer keys were taken as written in the source files. No keys were changed.');
  lines.push('If any answer appears incorrect after review, correct the source file and re-run the import.');

  lines.push('', '## IDs reserved for missing v2 file', '');
  lines.push('IDs EL-I-OS-ss-0103 to EL-I-OS-ss-0152 (per subtopic) are reserved for the v2 items');
  lines.push('from `NSCT_Core_v2_OS.md`, which could not be found. Those IDs are unused in wave 1.');

  fs.writeFileSync(path.join(REPORT_DIR, 'os_update.md'), lines.join('\n') + '\n');
  console.log(`Report written to docs/nsct/reports/os_update.md`);
}

// ── main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('=== OS Bank Import ===\n');

  // 1. Parse B items and remap codes
  console.log('Parsing B items from NSCT_Course_OS_Full.md...');
  const bItems = parseBItems();
  console.log(`  ${bItems.length} B items remapped`);

  // 2. Parse new wave 1 items
  console.log('Parsing new EL-I-OS items from Parts 2–5...');
  const newItems = [];
  for (const partNum of [2, 3, 4, 5]) {
    const fp = path.join(OS_BANK_DIR, `os_part${partNum}.md`);
    const items = parseElItemsFromFile(fp);
    console.log(`  Part ${partNum}: ${items.length} items`);
    newItems.push(...items);
  }

  // 3. Validate
  console.log('\nValidating...');
  const { errors: valErrors, answerCounts } = validateItems(bItems, newItems);
  if (valErrors.length) {
    console.error('Validation errors:');
    valErrors.forEach(e => console.error('  ' + e));
    // Don't abort – report them
  } else {
    console.log('  Item validation: OK');
  }

  if (bItems.length !== 80) {
    console.error(`ERROR: expected 80 B items, got ${bItems.length}`);
    process.exit(1);
  }
  if (newItems.length !== 268) {
    console.error(`ERROR: expected 268 new items, got ${newItems.length}`);
    process.exit(1);
  }

  const allItems = [...bItems, ...newItems];
  const allCodesMap = new Map(allItems.map(q => [q.code, q]));

  // 4. Parse rosters
  console.log('Parsing rosters from os_part6.md...');
  const papers = parseRosters();
  console.log(`  ${papers.length} papers`);

  const { errors: paperValErrors, usedCount } = validatePapers(papers, allCodesMap);
  if (paperValErrors.length) {
    console.error('Paper validation errors:');
    paperValErrors.forEach(e => console.error('  ' + e));
  } else {
    console.log(`  Paper validation: OK (${usedCount} unique question codes used)`);
  }

  // 5. Write JSON files
  fs.mkdirSync(OS_BANK_DIR, { recursive: true });

  const bankOut = path.join(OS_BANK_DIR, 'os_bank.json');
  fs.writeFileSync(bankOut, JSON.stringify({
    course: 'OS',
    wave: 1,
    generated: new Date().toISOString(),
    questions: allItems,
  }, null, 2));
  console.log(`\nWrote ${allItems.length} questions to docs/nsct/bank/OS/os_bank.json`);

  const papersOut = path.join(OS_BANK_DIR, 'os_papers.json');
  fs.writeFileSync(papersOut, JSON.stringify({
    course: 'OS',
    wave: 1,
    generated: new Date().toISOString(),
    papers,
  }, null, 2));
  console.log(`Wrote ${papers.length} papers to docs/nsct/bank/OS/os_papers.json`);

  // 6. Seed to DB if available
  let dbStats = null;
  try {
    const db = require('../db');
    if (db.enabled()) {
      console.log('\nSeeding to DB...');
      dbStats = await seedToDb(allItems, papers);
      console.log('DB seed complete.');
      db.end();
    } else {
      console.log('\nDATABASE_URL not set – skipping DB seed.');
    }
  } catch (err) {
    console.error(`DB seed failed: ${err.message}`);
    // Write report anyway
  }

  // 7. Write report
  console.log('\nWriting report...');
  writeReport(bItems, newItems, papers, valErrors, paperValErrors, dbStats);

  console.log('\n=== Done ===');
  if (valErrors.length + paperValErrors.length > 0) {
    console.error(`\n${valErrors.length + paperValErrors.length} validation error(s) – check the report.`);
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch(err => {
    console.error('Fatal:', err.message || err);
    process.exit(1);
  });
}

// Called from server.js on startup: seeds DB from the pre-built JSON files.
// No process.exit, no file writes — safe to call inside a running server.
async function autoSeed() {
  const db = require('../db');
  if (!db.enabled()) return;
  const bankPath   = path.join(OS_BANK_DIR, 'os_bank.json');
  const papersPath = path.join(OS_BANK_DIR, 'os_papers.json');
  if (!fs.existsSync(bankPath)) { console.log('OS autoSeed: os_bank.json missing, skipping.'); return; }
  const allItems = JSON.parse(fs.readFileSync(bankPath, 'utf8')).questions || [];
  const papers   = fs.existsSync(papersPath) ? JSON.parse(fs.readFileSync(papersPath, 'utf8')).papers || [] : [];
  console.log(`\n[NSCT] Auto-seeding OS: ${allItems.length} items, ${papers.length} papers...`);
  await seedToDb(allItems, papers);
  console.log('[NSCT] OS auto-seed complete.');
}

module.exports = { runImport: main, autoSeed };
