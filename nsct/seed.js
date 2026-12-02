'use strict';

const fs = require('fs');
const path = require('path');
const db = require('../db');

const SPEC_PATH = path.join(__dirname, '..', 'docs', 'nsct', 'NSCT_Free_Tier_Build_Spec.md');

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

const COURSE_CODE_TO_NAME = {};
COURSES.forEach(c => { COURSE_CODE_TO_NAME[c.code] = c.name; });

function parseMeta(lines) {
  const meta = {};
  for (const line of lines) {
    const m = line.match(/^- \*\*(.+?):\*\*\s*(.+)$/);
    if (m) meta[m[1].toLowerCase()] = m[2].trim();
  }
  return meta;
}

function parseQuestion(block) {
  const lines = block.split('\n');
  const headMatch = lines[0].match(/^####\s+((?:D|S)-[A-Z]+-\d+)\s*$/);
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

  return {
    code,
    course_code: code.match(/^[DS]-([A-Z]+)-/)[1],
    set_type: code.startsWith('D-') ? 'diagnostic' : 'sample',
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

function parseAllQuestions(content) {
  const questions = [];
  const seen = new Set();
  const regex = /^####\s+((?:D|S)-[A-Z]+-\d+)\s*$/gm;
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
  const questions = parseAllQuestions(content);

  const diagQuestions = questions.filter(q => q.set_type === 'diagnostic');
  const sampleQuestions = questions.filter(q => q.set_type === 'sample');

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

  console.log(`Parsed ${diagQuestions.length} diagnostic + ${sampleQuestions.length} sample questions from ${courseSections.length} courses.`);

  await db.withTransaction(async (client) => {
    // Upsert courses
    for (const c of COURSES) {
      await client.query(`
        INSERT INTO nsct_courses (code, name, section, programme, sort_order)
        VALUES ($1, $2, 'I', 'ALL', $3)
        ON CONFLICT (code) DO UPDATE SET name = $2, sort_order = $3
      `, [c.code, c.name, c.sort_order]);
    }

    // Get course IDs
    const { rows: courseRows } = await client.query('SELECT id, code FROM nsct_courses');
    const courseMap = {};
    courseRows.forEach(r => { courseMap[r.code] = r.id; });

    // Upsert topics (free + locked)
    const topicMap = {};
    for (const sec of courseSections) {
      const courseId = courseMap[sec.code];
      if (!courseId) throw new Error(`Course ${sec.code} not in DB`);

      // Free topic
      const { rows: [freeTopic] } = await client.query(`
        INSERT INTO nsct_topics (course_id, title, sort_order, is_free, notes_md)
        VALUES ($1, $2, 0, true, $3)
        ON CONFLICT ON CONSTRAINT nsct_topics_course_id_title_key DO UPDATE
          SET notes_md = $3, is_free = true, sort_order = 0
        RETURNING id
      `, [courseId, sec.freeTopic, sec.notesMd]);
      topicMap[`${sec.code}:${sec.freeTopic}`] = freeTopic.id;

      // Locked topics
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

    // Upsert questions
    for (const q of questions) {
      const courseId = courseMap[q.course_code];
      if (!courseId) throw new Error(`Unknown course code in question ${q.code}: ${q.course_code}`);

      const topicKey = `${q.course_code}:${q.topic}`;
      const topicId = topicMap[topicKey] || null;

      await client.query(`
        INSERT INTO nsct_questions
          (code, course_id, topic_id, set_type, level, ga, competency, difficulty,
           stem, code_snippet, code_lang, option_a, option_b, option_c, option_d,
           answer, explanation, why_a, why_b, why_c, why_d, status)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,'approved')
        ON CONFLICT (code) DO UPDATE SET
          course_id=$2, topic_id=$3, set_type=$4, level=$5, ga=$6, competency=$7,
          difficulty=$8, stem=$9, code_snippet=$10, code_lang=$11,
          option_a=$12, option_b=$13, option_c=$14, option_d=$15,
          answer=$16, explanation=$17, why_a=$18, why_b=$19, why_c=$20, why_d=$21,
          status='approved'
      `, [
        q.code, courseId, topicId, q.set_type, q.level, q.ga, q.competency,
        q.difficulty, q.stem, q.code_snippet, q.code_lang,
        q.option_a, q.option_b, q.option_c, q.option_d,
        q.answer, q.explanation, q.why_a, q.why_b, q.why_c, q.why_d,
      ]);
    }

    // Upsert diagnostic test
    await client.query(`
      INSERT INTO nsct_tests (code, title, type, duration_minutes, max_attempts_free)
      VALUES ('NSCT-DIAG-01', 'NSCT Free Diagnostic', 'diagnostic', 30, 2)
      ON CONFLICT (code) DO UPDATE SET title='NSCT Free Diagnostic', duration_minutes=30, max_attempts_free=2
    `);

    const { rows: [test] } = await client.query("SELECT id FROM nsct_tests WHERE code = 'NSCT-DIAG-01'");

    // Link diagnostic questions to test in order
    await client.query('DELETE FROM nsct_test_questions WHERE test_id = $1', [test.id]);
    for (let pos = 0; pos < diagQuestions.length; pos++) {
      const { rows: [qRow] } = await client.query('SELECT id FROM nsct_questions WHERE code = $1', [diagQuestions[pos].code]);
      await client.query(
        'INSERT INTO nsct_test_questions (test_id, question_id, position) VALUES ($1, $2, $3)',
        [test.id, qRow.id, pos + 1]
      );
    }

    console.log('Seed complete.');
  });
}

seed().then(() => {
  db.end();
  process.exit(0);
}).catch(err => {
  console.error('Seed failed:', err.message || err);
  db.end().finally(() => process.exit(1));
});
