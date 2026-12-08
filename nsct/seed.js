'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const db = require('../db');

const SPEC_PATH = path.join(__dirname, '..', 'docs', 'nsct', 'NSCT_Free_Tier_Build_Spec.md');
const BANK_DIR = path.join(__dirname, '..', 'docs', 'nsct', 'bank');

const COURSES = [
  { code: 'PF',  name: 'Programming Fundamentals', sort_order: 1 },
  { code: 'OOP', name: 'Object Oriented Programming', sort_order: 2 },
  { code: 'DB',  name: 'Database Systems', sort_order: 3 },
  { code: 'DS',  name: 'Data Structures', sort_order: 4 },
  { code: 'IS',  name: 'Information Security', sort_order: 5 },
  { code: 'AI',  name: 'Artificial Intelligence', sort_order: 6 },
  { code: 'CN',  name: 'Computer Networks', sort_order: 7 },
  { code: 'SE',  name: 'Software Engineering', sort_order: 8 },
  { code: 'OS',  name: 'Operating Systems', sort_order: 9 },
  { code: 'AOA', name: 'Analysis of Algorithms', sort_order: 10 },
];

const VALID_COURSE_CODES = new Set(COURSES.map(c => c.code));

const QUESTION_ID_RE = /^####\s+((?:D|S|B|M[1-6]|D[A-Z]{2,}|PB)-[A-Z]+-\d+)\s*$/;

function contentHash(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function parseMeta(lines) {
  const meta = {};
  for (const line of lines) {
    const m = line.match(/^- \*\*(.+?):\*\*\s*(.+)$/);
    if (m) meta[m[1].toLowerCase()] = m[2].trim();
  }
  return meta;
}

function setTypeFromCode(code) {
  if (code.startsWith('D-')) return 'diagnostic';
  if (code.startsWith('S-')) return 'sample';
  if (code.startsWith('B-')) return 'bank';
  if (/^M[1-6]-/.test(code)) return 'mock';
  return 'bank';
}

function courseCodeFromQuestion(code) {
  const m = code.match(/^(?:D|S|B|M[1-6]|D[A-Z]{2,}|PB)-([A-Z]+)-/);
  if (!m) throw new Error(`Cannot extract course code from question ${code}`);
  return m[1];
}

function parseQuestion(block) {
  const lines = block.split('\n');
  const headMatch = lines[0].match(QUESTION_ID_RE);
  if (!headMatch) return null;
  const code = headMatch[1];

  const metaLines = [];
  let i = 1;
  while (i < lines.length && lines[i].startsWith('- **')) {
    metaLines.push(lines[i]);
    i++;
  }
  const meta = parseMeta(metaLines);

  let rest = lines.slice(i).join('\n');

  const stemMatch = rest.match(/\*\*Question:\*\*\s*([\s\S]*?)(?=\n\*\*A\.\*\*)/);
  if (!stemMatch) throw new Error(`${code}: missing Question or options`);
  let stem = stemMatch[1].trim();

  let codeSnippet = null;
  let codeLang = null;
  const codeBlockMatch = stem.match(/```(\w*)\n([\s\S]*?)```/);
  if (codeBlockMatch) {
    codeLang = codeBlockMatch[1] || null;
    codeSnippet = codeBlockMatch[2].trimEnd();
    stem = stem.replace(/```\w*\n[\s\S]*?```/, '').trim();
  }

  const optA = rest.match(/\*\*A\.\*\*\s*(.+)/);
  const optB = rest.match(/\*\*B\.\*\*\s*(.+)/);
  const optC = rest.match(/\*\*C\.\*\*\s*(.+)/);
  const optD = rest.match(/\*\*D\.\*\*\s*(.+)/);
  if (!optA || !optB || !optC || !optD) throw new Error(`${code}: missing one or more options`);

  const answerMatch = rest.match(/\*\*Answer:\*\*\s*([A-D])/);
  if (!answerMatch) throw new Error(`${code}: missing or invalid Answer`);

  const explMatch = rest.match(/\*\*Explanation:\*\*\s*([\s\S]*?)(?=\n\*\*Why the other options are wrong:\*\*)/);
  if (!explMatch) throw new Error(`${code}: missing Explanation`);

  const whyBlock = rest.match(/\*\*Why the other options are wrong:\*\*\s*([\s\S]*?)$/);
  if (!whyBlock) throw new Error(`${code}: missing Why block`);

  const whyText = whyBlock[1].trim();
  const whyA = (whyText.match(/- \*\*A\.\*\*\s*(.+)/) || [])[1] || '';
  const whyB = (whyText.match(/- \*\*B\.\*\*\s*(.+)/) || [])[1] || '';
  const whyC = (whyText.match(/- \*\*C\.\*\*\s*(.+)/) || [])[1] || '';
  const whyD = (whyText.match(/- \*\*D\.\*\*\s*(.+)/) || [])[1] || '';

  const answer = answerMatch[1];
  const whyMap = { A: whyA, B: whyB, C: whyC, D: whyD };
  for (const letter of ['A', 'B', 'C', 'D']) {
    if (letter !== answer && !whyMap[letter]) {
      throw new Error(`${code}: missing "Why" for wrong option ${letter}`);
    }
  }

  const rawContent = [stem, codeSnippet || '', optA[1], optB[1], optC[1], optD[1], answer, explMatch[1], whyA, whyB, whyC, whyD].join('\n');

  return {
    code,
    course_code: courseCodeFromQuestion(code),
    set_type: setTypeFromCode(code),
    topic: meta.topic || '',
    level: meta.level || '',
    ga: meta.ga || '',
    competency: meta.competency || '',
    difficulty: meta.difficulty || '',
    stem,
    code_snippet: codeSnippet,
    code_lang: codeLang,
    option_a: optA[1].trim(),
    option_b: optB[1].trim(),
    option_c: optC[1].trim(),
    option_d: optD[1].trim(),
    answer,
    explanation: explMatch[1].trim(),
    why_a: whyA,
    why_b: whyB,
    why_c: whyC,
    why_d: whyD,
    content_hash: contentHash(rawContent),
  };
}

function parseCourseSections(content) {
  const sections = [];
  const courseRegex = /^## Course: (.+)$/gm;
  const starts = [];
  let m;
  while ((m = courseRegex.exec(content)) !== null) {
    starts.push({ name: m[1], index: m.index });
  }
  for (let i = 0; i < starts.length; i++) {
    const end = i + 1 < starts.length ? starts[i + 1].index : content.length;
    const body = content.substring(starts[i].index, end);

    const codeMatch = body.match(/\*\*Course code:\*\*\s*(\w+)/);
    const freeTopicMatch = body.match(/\*\*Free topic:\*\*\s*(.+)/);
    const lockedMatch = body.match(/\*\*Locked topics:\*\*\s*(.+)/);
    const sampleTopicMatch = body.match(/### Sample Topic:\s*(.+)/);

    if (!codeMatch) throw new Error(`Course "${starts[i].name}": missing Course code`);
    const courseCode = codeMatch[1];

    let notesMd = '';
    const topicStart = body.indexOf('### Sample Topic:');
    const practiceStart = body.indexOf('### Practice Questions');
    if (topicStart !== -1 && practiceStart !== -1) {
      const afterHeading = body.indexOf('\n', topicStart) + 1;
      notesMd = body.substring(afterHeading, practiceStart).trim();
    }

    const lockedTopics = lockedMatch
      ? lockedMatch[1].split(/\s*·\s*/).map(t => t.trim()).filter(Boolean)
      : [];

    sections.push({
      code: courseCode,
      name: starts[i].name,
      freeTopic: freeTopicMatch ? freeTopicMatch[1].trim() : (sampleTopicMatch ? sampleTopicMatch[1].trim() : ''),
      lockedTopics,
      notesMd,
    });
  }
  return sections;
}

function parseQuestions(content, pattern) {
  const questions = [];
  const seen = new Set();
  const regex = new RegExp(pattern.source, 'gm');
  let match;
  const positions = [];
  while ((match = regex.exec(content)) !== null) {
    positions.push({ code: match[1], index: match.index });
  }

  for (let i = 0; i < positions.length; i++) {
    const end = i + 1 < positions.length ? positions[i + 1].index : content.length;
    let block = content.substring(positions[i].index, end);
    const hrIdx = block.lastIndexOf('\n---');
    if (hrIdx !== -1) block = block.substring(0, hrIdx);

    const q = parseQuestion(block);
    if (!q) throw new Error(`Failed to parse question at "${positions[i].code}"`);
    if (seen.has(q.code)) throw new Error(`Duplicate question ID: ${q.code}`);
    seen.add(q.code);
    questions.push(q);
  }
  return questions;
}

function parseBankFile(filepath) {
  const content = fs.readFileSync(filepath, 'utf8');
  const filename = path.basename(filepath);

  const courseMatch = filename.match(/^NSCT_Course_([A-Z]+)_Full\.md$/);
  if (!courseMatch) throw new Error(`Bank file "${filename}" does not match expected naming pattern NSCT_Course_<CODE>_Full.md`);
  const courseCode = courseMatch[1];
  if (!VALID_COURSE_CODES.has(courseCode)) throw new Error(`Bank file "${filename}": unknown course code ${courseCode}`);

  const questions = parseQuestions(content, QUESTION_ID_RE);
  const bankQs = questions.filter(q => q.set_type === 'bank');

  if (bankQs.length !== 80) {
    throw new Error(`Bank file "${filename}": expected 80 B- questions, found ${bankQs.length}`);
  }

  for (const q of bankQs) {
    if (q.course_code !== courseCode) {
      throw new Error(`Bank file "${filename}": question ${q.code} has course code ${q.course_code}, expected ${courseCode}`);
    }
  }

  const paidTopics = [];
  // Use line-anchored regex to avoid matching these strings when they appear
  // inside backtick prose in the seeding-notes section at the top of the file.
  const notesMatch = /^### Full Notes\s*$/m.exec(content);
  const bankMatch  = /^### Question Bank\s*$/m.exec(content);
  const notesStart = notesMatch ? notesMatch.index : -1;
  const bankStart  = bankMatch  ? bankMatch.index  : -1;
  if (notesStart !== -1 && bankStart !== -1) {
    const notesSection = content.substring(notesStart, bankStart);
    const topicRegex = /^###\s+(?!Full Notes)(.+)$/gm;
    let tm;
    const topicPositions = [];
    while ((tm = topicRegex.exec(notesSection)) !== null) {
      topicPositions.push({ title: tm[1].trim(), index: tm.index });
    }
    for (let t = 0; t < topicPositions.length; t++) {
      const tEnd = t + 1 < topicPositions.length ? topicPositions[t + 1].index : notesSection.length;
      const body = notesSection.substring(topicPositions[t].index, tEnd);
      const afterHeading = body.indexOf('\n') + 1;
      const notesMd = body.substring(afterHeading).trim();
      paidTopics.push({
        title: topicPositions[t].title,
        notes_md: notesMd,
        content_hash: contentHash(notesMd),
      });
    }
  }

  return { courseCode, questions: bankQs, paidTopics };
}

function discoverBankFiles() {
  if (!fs.existsSync(BANK_DIR)) return [];
  return fs.readdirSync(BANK_DIR)
    .filter(f => /^NSCT_Course_[A-Z]+_Full\.md$/.test(f))
    .sort()
    .map(f => path.join(BANK_DIR, f));
}

async function upsertQuestion(client, q, courseId, topicId) {
  const { rows: existing } = await client.query(
    'SELECT id, content_hash, version FROM nsct_questions WHERE code = $1',
    [q.code]
  );

  if (existing.length && existing[0].content_hash === q.content_hash) {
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
    q.difficulty, q.stem, q.code_snippet, q.code_lang,
    q.option_a, q.option_b, q.option_c, q.option_d,
    q.answer, q.explanation, q.why_a, q.why_b, q.why_c, q.why_d,
    q.content_hash, newVersion,
  ]);

  return existing.length ? 'updated' : 'inserted';
}

async function seed() {
  if (!db.enabled()) {
    console.error('DATABASE_URL is not set. Cannot seed NSCT content.');
    process.exit(1);
  }

  if (!fs.existsSync(SPEC_PATH)) {
    console.error(`Spec file not found at ${SPEC_PATH}`);
    process.exit(1);
  }

  const content = fs.readFileSync(SPEC_PATH, 'utf8');
  const courseSections = parseCourseSections(content);
  const specQuestions = parseQuestions(content, /^####\s+((?:D|S)-[A-Z]+-\d+)\s*$/);

  const diagQuestions = specQuestions.filter(q => q.set_type === 'diagnostic');
  const sampleQuestions = specQuestions.filter(q => q.set_type === 'sample');

  if (diagQuestions.length !== 20) {
    console.error(`Expected 20 diagnostic questions, found ${diagQuestions.length}`);
    process.exit(1);
  }
  if (sampleQuestions.length !== 200) {
    console.error(`Expected 200 sample questions, found ${sampleQuestions.length}`);
    process.exit(1);
  }

  for (const c of COURSES) {
    const courseQ = sampleQuestions.filter(q => q.course_code === c.code);
    if (courseQ.length !== 20) {
      console.error(`Course ${c.code}: expected 20 practice questions, found ${courseQ.length}`);
      process.exit(1);
    }
  }

  const bankFiles = discoverBankFiles();
  const bankData = [];
  for (const fp of bankFiles) {
    bankData.push(parseBankFile(fp));
  }

  const allCodes = new Set();
  for (const q of specQuestions) {
    if (allCodes.has(q.code)) throw new Error(`Duplicate question ID across files: ${q.code}`);
    allCodes.add(q.code);
  }
  for (const bd of bankData) {
    for (const q of bd.questions) {
      if (allCodes.has(q.code)) throw new Error(`Duplicate question ID across files: ${q.code}`);
      allCodes.add(q.code);
    }
  }

  console.log(`Parsed ${diagQuestions.length} diagnostic + ${sampleQuestions.length} sample questions from spec.`);
  if (bankData.length) {
    const totalBank = bankData.reduce((s, bd) => s + bd.questions.length, 0);
    console.log(`Parsed ${totalBank} bank questions from ${bankData.length} course pack file(s).`);
  }

  const summary = {};

  await db.withTransaction(async (client) => {
    for (const c of COURSES) {
      await client.query(`
        INSERT INTO nsct_courses (code, name, section, programme, sort_order)
        VALUES ($1, $2, 'I', 'ALL', $3)
        ON CONFLICT (code) DO UPDATE SET name = $2, sort_order = $3
      `, [c.code, c.name, c.sort_order]);
    }

    const { rows: courseRows } = await client.query('SELECT id, code FROM nsct_courses');
    const courseMap = {};
    courseRows.forEach(r => { courseMap[r.code] = r.id; });

    const topicMap = {};
    for (const sec of courseSections) {
      const courseId = courseMap[sec.code];
      if (!courseId) throw new Error(`Course ${sec.code} not in DB`);

      const freeHash = contentHash(sec.notesMd || '');
      const { rows: [freeTopic] } = await client.query(`
        INSERT INTO nsct_topics (course_id, title, sort_order, is_free, notes_md, content_hash, version)
        VALUES ($1, $2, 0, true, $3, $4, 1)
        ON CONFLICT ON CONSTRAINT nsct_topics_course_id_title_key DO UPDATE
          SET notes_md = $3, is_free = true, sort_order = 0,
              content_hash = $4,
              version = CASE WHEN nsct_topics.content_hash IS DISTINCT FROM $4
                        THEN nsct_topics.version + 1 ELSE nsct_topics.version END
        RETURNING id
      `, [courseId, sec.freeTopic, sec.notesMd, freeHash]);
      topicMap[`${sec.code}:${sec.freeTopic}`] = freeTopic.id;

      for (let j = 0; j < sec.lockedTopics.length; j++) {
        const { rows: [lt] } = await client.query(`
          INSERT INTO nsct_topics (course_id, title, sort_order, is_free)
          VALUES ($1, $2, $3, false)
          ON CONFLICT ON CONSTRAINT nsct_topics_course_id_title_key DO UPDATE
            SET sort_order = $3, is_free = false
          RETURNING id
        `, [courseId, sec.lockedTopics[j], j + 1]);
        topicMap[`${sec.code}:${sec.lockedTopics[j]}`] = lt.id;
      }
    }

    for (const bd of bankData) {
      const courseId = courseMap[bd.courseCode];
      if (!courseId) throw new Error(`Course ${bd.courseCode} not in DB for bank file`);

      let topicOffset = 50;
      for (const pt of bd.paidTopics) {
        const { rows: [row] } = await client.query(`
          INSERT INTO nsct_topics (course_id, title, sort_order, is_free, notes_md, content_hash, version)
          VALUES ($1, $2, $3, false, $4, $5, 1)
          ON CONFLICT ON CONSTRAINT nsct_topics_course_id_title_key DO UPDATE
            SET notes_md = $4, is_free = false, sort_order = $3,
                content_hash = $5,
                version = CASE WHEN nsct_topics.content_hash IS DISTINCT FROM $5
                          THEN nsct_topics.version + 1 ELSE nsct_topics.version END
          RETURNING id
        `, [courseId, pt.title, topicOffset, pt.notes_md, pt.content_hash]);
        topicMap[`${bd.courseCode}:${pt.title}`] = row.id;
        topicOffset++;
      }
    }

    const seededCodes = new Set();

    for (const q of specQuestions) {
      const courseId = courseMap[q.course_code];
      if (!courseId) throw new Error(`Unknown course code in question ${q.code}: ${q.course_code}`);
      const topicId = topicMap[`${q.course_code}:${q.topic}`] || null;
      const result = await upsertQuestion(client, q, courseId, topicId);
      const key = `spec:${q.course_code}`;
      if (!summary[key]) summary[key] = { source: 'spec', course: q.course_code, inserted: 0, updated: 0, unchanged: 0 };
      summary[key][result]++;
      seededCodes.add(q.code);
    }

    for (const bd of bankData) {
      const courseId = courseMap[bd.courseCode];
      const key = `bank:${bd.courseCode}`;
      if (!summary[key]) summary[key] = { source: 'bank', course: bd.courseCode, inserted: 0, updated: 0, unchanged: 0, retired: 0 };

      for (const q of bd.questions) {
        const topicId = topicMap[`${q.course_code}:${q.topic}`] || null;
        const result = await upsertQuestion(client, q, courseId, topicId);
        summary[key][result]++;
        seededCodes.add(q.code);
      }

      const { rows: dbBankQs } = await client.query(
        "SELECT code FROM nsct_questions WHERE course_id = $1 AND set_type = 'bank' AND status != 'retired'",
        [courseId]
      );
      let retired = 0;
      for (const row of dbBankQs) {
        // Skip EL-I-* codes: they are managed by import-os-bank.js, not this runner
        if (!seededCodes.has(row.code) && !row.code.startsWith('EL-I-')) {
          await client.query("UPDATE nsct_questions SET status = 'retired' WHERE code = $1", [row.code]);
          retired++;
        }
      }
      summary[key].retired = retired;
    }

    await client.query(`
      INSERT INTO nsct_tests (code, title, type, duration_minutes, max_attempts_free)
      VALUES ('NSCT-DIAG-01', 'NSCT Free Diagnostic', 'diagnostic', 30, 2)
      ON CONFLICT (code) DO UPDATE SET title='NSCT Free Diagnostic', duration_minutes=30, max_attempts_free=2
    `);

    const { rows: [test] } = await client.query("SELECT id FROM nsct_tests WHERE code = 'NSCT-DIAG-01'");

    await client.query('DELETE FROM nsct_test_questions WHERE test_id = $1', [test.id]);
    for (let pos = 0; pos < diagQuestions.length; pos++) {
      const { rows: [qRow] } = await client.query('SELECT id FROM nsct_questions WHERE code = $1', [diagQuestions[pos].code]);
      await client.query(
        'INSERT INTO nsct_test_questions (test_id, question_id, position) VALUES ($1, $2, $3)',
        [test.id, qRow.id, pos + 1]
      );
    }
  });

  console.log('\n--- Seed Summary ---');
  for (const [, s] of Object.entries(summary).sort((a, b) => a[0].localeCompare(b[0]))) {
    const parts = [`${s.source}/${s.course}: ${s.inserted} inserted, ${s.updated} updated, ${s.unchanged} unchanged`];
    if (s.retired) parts.push(`${s.retired} retired`);
    console.log(parts.join(', '));
  }
  console.log('Seed complete.');
}

module.exports = { parseQuestion, parseCourseSections, parseQuestions, parseBankFile, discoverBankFiles, seed };

if (require.main === module) {
  seed().then(() => {
    db.end();
    process.exit(0);
  }).catch(err => {
    console.error('Seed failed:', err.message || err);
    db.end().finally(() => process.exit(1));
  });
}
