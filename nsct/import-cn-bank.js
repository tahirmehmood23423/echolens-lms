'use strict';

/**
 * import-cn-bank.js
 *
 * Builds docs/nsct/bank/CN/cn_bank.json and cn_papers.json from:
 *   - docs/nsct/bank/NSCT_Course_CN_Full.md   (80 B-CN items → remapped to EL-I-CN codes)
 *   - docs/nsct/bank/CN/cn_part{2..8}.md       (265 new EL-I-CN wave-1 items)
 *   - docs/nsct/bank/CN/cn_part9.md            (30 paper rosters)
 *
 * When DATABASE_URL is set it also seeds questions and papers into nsct_questions
 * and nsct_tests / nsct_test_questions.
 *
 * Run:
 *   npm run import:cn
 *   # or directly:
 *   PGSSLMODE=disable node nsct/import-cn-bank.js
 */

process.env.PGSSLMODE = process.env.PGSSLMODE || 'disable';

const fs   = require('fs');
const path = require('path');
const crypto = require('crypto');

const PROJECT_ROOT = path.join(__dirname, '..');
const BANK_DIR     = path.join(PROJECT_ROOT, 'docs', 'nsct', 'bank');
const CN_BANK_DIR  = path.join(BANK_DIR, 'CN');
const REPORT_DIR   = path.join(PROJECT_ROOT, 'docs', 'nsct', 'reports');

// ── subtopic metadata ───────────────────────────────────────────────────────

const SUBTOPIC_NAMES = {
  '01': 'Layered architecture, OSI and TCP/IP, topologies',
  '02': 'Physical and data link layers, MAC, multiple access',
  '03': 'Switching, LANs, wireless',
  '04': 'IPv4 and IPv6 addressing',
  '05': 'Subnetting and CIDR',
  '06': 'Routing protocols',
  '07': 'Transport layer: TCP, UDP, flow and congestion control, throughput',
  '08': 'Application layer protocols',
};

// ── B-item → EL-I-CN code mapping ───────────────────────────────────────────
// Non-contiguous ranges per Part 1 plan:
//   01: 021-028, 035-036, 038-040
//   02: 029-034, 037, 041-047, 051-053, 058-059
//   03: 048-050, 054-057, 060
//   04: 064-067, 075-078
//   05: 061-063, 080
//   06: 068-074, 079, 097
//   07: 081-089, 100
//   08: 090-096, 098-099

function bItemElId(bCode) {
  const m = bCode.match(/^B-CN-(\d+)$/);
  if (!m) throw new Error(`Not a B-CN code: ${bCode}`);
  const n = parseInt(m[1], 10);
  const nStr = String(n).padStart(4, '0');

  let ss;
  // Subtopic 01: 021-028, 035-036, 038-040
  if ((n >= 21 && n <= 28) || n === 35 || n === 36 || (n >= 38 && n <= 40)) {
    ss = '01';
  // Subtopic 02: 029-034, 037, 041-047, 051-053, 058-059
  } else if ((n >= 29 && n <= 34) || n === 37 || (n >= 41 && n <= 47) ||
             (n >= 51 && n <= 53) || n === 58 || n === 59) {
    ss = '02';
  // Subtopic 03: 048-050, 054-057, 060
  } else if ((n >= 48 && n <= 50) || (n >= 54 && n <= 57) || n === 60) {
    ss = '03';
  // Subtopic 04: 064-067, 075-078
  } else if ((n >= 64 && n <= 67) || (n >= 75 && n <= 78)) {
    ss = '04';
  // Subtopic 05: 061-063, 080
  } else if ((n >= 61 && n <= 63) || n === 80) {
    ss = '05';
  // Subtopic 06: 068-074, 079, 097
  } else if ((n >= 68 && n <= 74) || n === 79 || n === 97) {
    ss = '06';
  // Subtopic 07: 081-089, 100
  } else if ((n >= 81 && n <= 89) || n === 100) {
    ss = '07';
  // Subtopic 08: 090-096, 098-099
  } else if ((n >= 90 && n <= 96) || n === 98 || n === 99) {
    ss = '08';
  } else {
    throw new Error(`B-CN-${n}: number out of expected range`);
  }

  return `EL-I-CN-${ss}-${nStr}`;
}

// ── content hash ─────────────────────────────────────────────────────────────

function contentHash(stem, optA, optB, optC, optD, answer, expl, wA, wB, wC, wD) {
  const raw = [stem, '', optA, optB, optC, optD, answer, expl, wA, wB, wC, wD].join('\n');
  return crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
}

// ── EL-I-CN item parser ───────────────────────────────────────────────────────

function parseElItemBlock(code, block) {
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

  const ssMatch = code.match(/^EL-I-CN-(\d{2})-/);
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
    course_code: 'CN',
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
  const EL_ID_RE = /^#### (EL-I-CN-\d{2}-\d{4})\s*$/gm;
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
  const { questions } = parseBankFile(path.join(BANK_DIR, 'NSCT_Course_CN_Full.md'));

  return questions.map(q => {
    const elCode = bItemElId(q.code);
    const ssMatch = elCode.match(/^EL-I-CN-(\d{2})-/);
    const subtopic = ssMatch[1];

    return {
      code: elCode,
      source_code: q.code,
      course_code: 'CN',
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

// ── roster parser (Part 9) ────────────────────────────────────────────────────
// FM blocks for CN have 5 questions each (not 6 like OS).

function parseRosters() {
  const content = fs.readFileSync(path.join(CN_BANK_DIR, 'cn_part9.md'), 'utf8');
  const rosterStart = content.indexOf('## Rosters');
  if (rosterStart === -1) throw new Error('cn_part9.md: missing "## Rosters" section');
  const rosterSection = content.substring(rosterStart);

  const paperHeadRe = /^### (Q-CN-\d{2}-\d|SM-CN-\d|FM\d-CN)\s*$/gm;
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
    const questionIds = idLine.split(/,\s*|\s+/).map(s => s.trim()).filter(s => s.startsWith('EL-I-CN-'));

    const code = positions[j].code;
    let type, title, durationMinutes, subtopicNum;

    if (/^Q-CN-\d{2}-\d$/.test(code)) {
      const parts = code.match(/Q-CN-(\d{2})-(\d)/);
      subtopicNum = parseInt(parts[1], 10);
      type = 'quiz';
      title = `CN Subtopic ${subtopicNum} Quiz ${parts[2]}`;
      durationMinutes = 20;
      if (questionIds.length !== 10) throw new Error(`${code}: expected 10 questions, got ${questionIds.length}`);
    } else if (/^SM-CN-\d$/.test(code)) {
      const n = code.match(/SM-CN-(\d)/)[1];
      type = 'subject_mock';
      title = `CN Subject Mock ${n}`;
      durationMinutes = 60;
      if (questionIds.length !== 30) throw new Error(`${code}: expected 30 questions, got ${questionIds.length}`);
    } else if (/^FM\d-CN$/.test(code)) {
      const n = code.match(/FM(\d)-CN/)[1];
      type = 'full_mock_block';
      title = `CN Full Mock Block ${n}`;
      durationMinutes = 12;
      if (questionIds.length !== 5) throw new Error(`${code}: expected 5 questions, got ${questionIds.length}`);
    } else {
      throw new Error(`Unknown paper code: ${code}`);
    }

    papers.push({ code, type, title, duration_minutes: durationMinutes, questions: questionIds });
  }

  return papers;
}

// ── DB seeding ────────────────────────────────────────────────────────────────

// Map CN bank question subtopic code (ss) to nsct_topics by scanning topic titles.
// Actual DB topic titles (from NSCT_Free_Tier_Build_Spec.md):
//   "Network models and layers"       "Physical and data link layers"
//   "Switching and LANs"              "Wireless networks"
//   "IPv4 and IPv6"                   "IP Addressing and Subnetting"
//   "Routing protocols"               "TCP and UDP"
//   "Flow and congestion control"     "Application layer protocols"
//   "Performance calculations"
function buildSubtopicToTopicId(topics) {
  const find = (...keywords) => {
    const t = topics.find(t =>
      keywords.every(kw => t.title.toLowerCase().includes(kw.toLowerCase()))
    );
    return t ? t.id : null;
  };
  return {
    '01': find('network model') || find('osi') || find('topolog'),
    '02': find('data link') || find('physical', 'layer') || find('multiple access'),
    '03': find('switching') || find('lan') || find('wireless'),
    '04': find('ipv4') || find('ipv6'),
    '05': find('subnet') || find('ip address') || find('cidr'),
    '06': find('routing'),
    '07': find('congestion') || find('tcp') || find('transport'),
    '08': find('application'),
  };
}

async function upsertQuestion(client, q, courseId, subtopicTopicMap) {
  const topicId = subtopicTopicMap[q.subtopic] || null;

  const { rows: existing } = await client.query(
    'SELECT id, content_hash, version FROM nsct_questions WHERE code = $1',
    [q.code]
  );

  if (existing.length && existing[0].content_hash === q.content_hash) {
    // Backfill topic_id if it was NULL before
    if (topicId) {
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

// Seed rich topic notes from NSCT_Computer_Networks_Study_Guide.md
async function seedCnStudyGuide(db, courseId, topics) {
  const guidePath = path.join(PROJECT_ROOT, 'docs', 'nsct', 'NSCT_Computer_Networks_Study_Guide.md');
  if (!fs.existsSync(guidePath)) { console.log('  CN study guide not found, skipping.'); return; }
  const content = fs.readFileSync(guidePath, 'utf8');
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
    const tl = title.toLowerCase();
    const topic = topics.find(t => t.title.toLowerCase() === tl)
      || topics.find(t => t.title.toLowerCase().includes(tl.split(' ')[0])
                       && tl.includes(t.title.toLowerCase().split(' ')[0]));
    if (!topic) { skipped++; continue; }
    const h = crypto.createHash('sha256').update(notesMd, 'utf8').digest('hex');
    await db.query(`
      UPDATE nsct_topics SET notes_md = $1, content_hash = $2,
        version = CASE WHEN content_hash IS DISTINCT FROM $2 THEN version + 1 ELSE version END
      WHERE id = $3
    `, [notesMd, h, topic.id]);
    seeded++;
  }
  console.log(`  Study guide: ${seeded} topics seeded, ${skipped} chapters skipped (no match)`);
}

// Map notes sections from NSCT_Course_CN_Full.md to DB topics and UPDATE notes_md
async function seedTopicNotes(db, courseId, topics) {
  const { parseBankFile } = require('./seed');
  const { paidTopics } = parseBankFile(path.join(BANK_DIR, 'NSCT_Course_CN_Full.md'));

  if (!paidTopics || !paidTopics.length) {
    console.log('  No notes sections found in NSCT_Course_CN_Full.md – skipping.');
    return;
  }

  // Map each notes section title → DB topic title keyword(s).
  // Notes sections (from NSCT_Course_CN_Full.md) vs actual DB topic titles
  // (from NSCT_Free_Tier_Build_Spec.md):
  //
  //  "1. Networks and Layered Models"  → "Network models and layers"
  //  "2. Performance"                  → "Performance calculations"
  //  "3. Physical Layer"               → "Physical and data link layers"
  //  "4. Data Link Layer"              → "Physical and data link layers" (append)
  //  "5. Multiple Access"              → "Physical and data link layers" (append)
  //  "6. Wireless"                     → "Wireless networks"
  //  "7. Network Layer: IP"            → "IPv4 and IPv6"
  //  "8. Routing"                      → "Routing protocols"
  //  "9. Transport Layer"              → "TCP and UDP" / "Flow and congestion control"
  //  "10. Application Layer"           → "Application layer protocols"
  //  "11. Troubleshooting Patterns"    → skip (general)
  //  "Quick Revision Checklist"        → skip
  //  "Common Traps"                    → skip
  //
  // For sections that map to the same DB topic, notes are appended.
  const SECTION_TO_TOPIC_KW = [
    'network model',   // 1 → Network models and layers
    'performance',     // 2 → Performance calculations
    'physical',        // 3 → Physical and data link layers
    'data link',       // 4 → Physical and data link layers (append)
    'data link',       // 5 Multiple Access → Physical and data link layers (append)
    'wireless',        // 6 → Wireless networks
    'ipv4',            // 7 → IPv4 and IPv6
    'routing',         // 8 → Routing protocols
    'tcp',             // 9 → TCP and UDP
    'application',     // 10 → Application layer protocols
    null,              // 11 Troubleshooting Patterns – skip
    null,              // Quick Revision Checklist – skip
    null,              // Common Traps – skip
  ];

  // Accumulate notes per topic (append sections that share the same topic)
  const topicNotesMap = new Map(); // topic.id → accumulated notes_md
  let skipped = 0;
  for (let i = 0; i < paidTopics.length; i++) {
    const section = paidTopics[i];
    const kw = SECTION_TO_TOPIC_KW[i];
    if (!kw) continue;

    const topic = topics.find(t => t.title.toLowerCase().includes(kw));
    if (!topic) {
      console.log(`  Notes section "${section.title}" (kw="${kw}"): no matching topic – skipped`);
      skipped++;
      continue;
    }

    const existing = topicNotesMap.get(topic.id);
    topicNotesMap.set(topic.id, existing
      ? existing + '\n\n---\n\n' + section.notes_md
      : section.notes_md
    );
    console.log(`  Notes section "${section.title}" → topic "${topic.title}"`);
  }

  let seeded = 0;
  for (const [topicId, notesMd] of topicNotesMap) {
    const h = require('crypto').createHash('sha256').update(notesMd, 'utf8').digest('hex');
    await db.query(`
      UPDATE nsct_topics
      SET notes_md = $1,
          content_hash = $2,
          version = CASE WHEN content_hash IS DISTINCT FROM $2 THEN version + 1 ELSE version END
      WHERE id = $3
    `, [notesMd, h, topicId]);
    seeded++;
  }
  console.log(`  Notes: ${seeded} topics updated, ${skipped} sections skipped`);
}

// Canonical CN topic list (matches NSCT_Free_Tier_Build_Spec.md).
// Create these rows if they don't exist so import:cn is self-contained
// even when seed:nsct hasn't been run yet.
const CN_CANONICAL_TOPICS = [
  { title: 'IP Addressing and Subnetting',      is_free: true,  sort_order: 0  },
  { title: 'Network models and layers',          is_free: false, sort_order: 1  },
  { title: 'Physical and data link layers',      is_free: false, sort_order: 2  },
  { title: 'Switching and LANs',                 is_free: false, sort_order: 3  },
  { title: 'Wireless networks',                  is_free: false, sort_order: 4  },
  { title: 'IPv4 and IPv6',                      is_free: false, sort_order: 5  },
  { title: 'Routing protocols',                  is_free: false, sort_order: 6  },
  { title: 'TCP and UDP',                        is_free: false, sort_order: 7  },
  { title: 'Flow and congestion control',        is_free: false, sort_order: 8  },
  { title: 'Application layer protocols',        is_free: false, sort_order: 9  },
  { title: 'Performance calculations',           is_free: false, sort_order: 10 },
];

async function ensureCnTopics(db, courseId) {
  let created = 0;
  for (const t of CN_CANONICAL_TOPICS) {
    const { rows } = await db.query(`
      INSERT INTO nsct_topics (course_id, title, sort_order, is_free)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT ON CONSTRAINT nsct_topics_course_id_title_key DO NOTHING
      RETURNING id
    `, [courseId, t.title, t.sort_order, t.is_free]);
    if (rows.length) created++;
  }
  if (created) console.log(`  Created ${created} missing CN topic rows`);
}

async function seedToDb(allItems, papers) {
  const db = require('../db');

  // Ensure migrations 0013/0014 are applied before touching content_hash/version columns
  const { runNsctMigrations } = require('../migrations/run');
  await runNsctMigrations(db.getPool());

  const { rows: courseRows } = await db.query("SELECT id, code FROM nsct_courses WHERE code = 'CN'");
  if (!courseRows.length) throw new Error("CN course not in DB; insert it first");
  const courseId = courseRows[0].id;

  // Create canonical CN topics if they don't exist yet (idempotent)
  await ensureCnTopics(db, courseId);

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

  // Base layer first: seed from NSCT_Course_CN_Full.md so every topic has notes
  console.log('\nSeeding topic notes from full course file (base layer)...');
  await seedTopicNotes(db, courseId, topics);


  // Seed rich topic notes from the study guide last, so the fuller guide notes win wherever a chapter matches a topic
  console.log('\nSeeding topic notes from CN study guide...');
  await seedCnStudyGuide(db, courseId, topics);
  return stats;
}

// ── validation helpers ────────────────────────────────────────────────────────

function validateItems(bItems, newItems) {
  const errors = [];

  const allCodes = new Map();
  for (const q of [...bItems, ...newItems]) {
    if (allCodes.has(q.code)) {
      errors.push(`Duplicate code: ${q.code}`);
    } else {
      allCodes.set(q.code, q);
    }
  }

  for (let ss = 1; ss <= 8; ss++) {
    const ss2 = String(ss).padStart(2, '0');
    const ssItems = newItems.filter(q => q.subtopic === ss2);
    if (!ssItems.length) errors.push(`Subtopic ${ss2}: no new items found`);
  }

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

  // 24 quizzes × 10 + 3 mocks × 30 + 3 FM × 5 = 240 + 90 + 15 = 345
  if (usedCodes.size !== 345) {
    errors.push(`Total unique question codes used in papers: ${usedCodes.size} (expected 345)`);
  }

  return { errors, usedCount: usedCodes.size };
}

// ── report writer ─────────────────────────────────────────────────────────────

function writeReport(bItems, newItems, papers, valErrors, paperValErrors, dbStats) {
  fs.mkdirSync(REPORT_DIR, { recursive: true });

  const lines = [
    '# CN Wave 1 Bank Update Report',
    '',
    `Generated: ${new Date().toISOString()}`,
    '',
    '## Summary',
    '',
    `- B items remapped from NSCT_Course_CN_Full.md: **${bItems.length}** (B-CN-021 to B-CN-100 → EL-I-CN codes)`,
    `- New wave 1 items parsed from Parts 2–8: **${newItems.length}**`,
    `- Total items in cn_bank.json: **${bItems.length + newItems.length}**`,
    `- Papers defined in cn_papers.json: **${papers.length}**`,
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

  fs.writeFileSync(path.join(REPORT_DIR, 'cn_update.md'), lines.join('\n') + '\n');
  console.log(`Report written to docs/nsct/reports/cn_update.md`);
}

// ── main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('=== CN Bank Import ===\n');

  // 1. Parse B items and remap codes
  console.log('Parsing B items from NSCT_Course_CN_Full.md...');
  const bItems = parseBItems();
  console.log(`  ${bItems.length} B items remapped`);

  // 2. Parse new wave 1 items (Parts 2–8)
  console.log('Parsing new EL-I-CN items from Parts 2–8...');
  const newItems = [];
  for (const partNum of [2, 3, 4, 5, 6, 7, 8]) {
    const fp = path.join(CN_BANK_DIR, `cn_part${partNum}.md`);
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
  } else {
    console.log('  Item validation: OK');
  }

  if (bItems.length !== 80) {
    console.error(`ERROR: expected 80 B items, got ${bItems.length}`);
    process.exit(1);
  }
  if (newItems.length !== 265) {
    console.error(`ERROR: expected 265 new items, got ${newItems.length}`);
    process.exit(1);
  }

  const allItems = [...bItems, ...newItems];
  const allCodesMap = new Map(allItems.map(q => [q.code, q]));

  // 4. Parse rosters
  console.log('Parsing rosters from cn_part9.md...');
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
  fs.mkdirSync(CN_BANK_DIR, { recursive: true });

  const bankOut = path.join(CN_BANK_DIR, 'cn_bank.json');
  fs.writeFileSync(bankOut, JSON.stringify({
    course: 'CN',
    wave: 1,
    generated: new Date().toISOString(),
    questions: allItems,
  }, null, 2));
  console.log(`\nWrote ${allItems.length} questions to docs/nsct/bank/CN/cn_bank.json`);

  const papersOut = path.join(CN_BANK_DIR, 'cn_papers.json');
  fs.writeFileSync(papersOut, JSON.stringify({
    course: 'CN',
    wave: 1,
    generated: new Date().toISOString(),
    papers,
  }, null, 2));
  console.log(`Wrote ${papers.length} papers to docs/nsct/bank/CN/cn_papers.json`);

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
  const bankPath   = path.join(CN_BANK_DIR, 'cn_bank.json');
  const papersPath = path.join(CN_BANK_DIR, 'cn_papers.json');
  if (!fs.existsSync(bankPath)) { console.log('CN autoSeed: cn_bank.json missing, skipping.'); return; }
  const allItems = JSON.parse(fs.readFileSync(bankPath, 'utf8')).questions || [];
  const papers   = fs.existsSync(papersPath) ? JSON.parse(fs.readFileSync(papersPath, 'utf8')).papers || [] : [];
  console.log(`\n[NSCT] Auto-seeding CN: ${allItems.length} items, ${papers.length} papers...`);
  await seedToDb(allItems, papers);
  console.log('[NSCT] CN auto-seed complete.');
}

module.exports = { runImport: main, autoSeed };
