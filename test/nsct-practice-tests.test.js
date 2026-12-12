'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { planAllTests, packageTests, duplicatesInPackage } = require('../nsct/build-practice-tests');
const { validate } = require('../nsct/import-mcq');
const { PROGRAMMES } = require('../nsct/domain-courses');

// Synthetic catalogue: 10 core courses + every domain course, 2 topics each.
function catalogue({ perPool }) {
  let qid = 0;
  const core = ['PF', 'OOP', 'DB', 'DS', 'IS', 'AI', 'CN', 'SE', 'OS', 'AOA'].map((code, i) => ({ code, section: 'I', sort_order: i }));
  const domain = [];
  PROGRAMMES.forEach((p) => p.courses.forEach((c) => { if (!domain.some((d) => d.code === c.code)) domain.push({ code: c.code, section: 'II', sort_order: 100 + domain.length }); }));
  return [...core, ...domain].map((c, ci) => {
    const topics = [1, 2].map((n) => ({ id: ci * 10 + n, title: `${c.code} topic ${n}`, sort_order: n }));
    const questions = [];
    Object.entries(perPool).forEach(([pool, make]) => make(c, topics).forEach((q) => questions.push({ id: ++qid, code: `${c.code}-${pool}-${String(qid).padStart(6, '0')}`, pool, ...q })));
    return { ...c, id: ci + 1, name: c.code, topics, questions };
  });
}

const fill = (n, topics, slot) => Array.from({ length: n }, (_, i) => ({ topic_id: topics[i % topics.length].id, slot }));
const perTopic = (n, topics, slot) => topics.flatMap((t) => Array.from({ length: n }, () => ({ topic_id: t.id, slot })));

const FULL = {
  base: (c, t) => (c.section === 'I' ? [...perTopic(30, t, 'subtopic'), ...fill(250, t, 'mock')] : [...perTopic(10, t, 'subtopic'), ...fill(15, t, 'mock')]),
  standard_full: (c, t) => fill(c.section === 'I' ? 15 : 15, t),
  premium: (c, t) => [...perTopic(70, t, 'subtopic'), ...fill(350, t, 'mock')],
  premium_full: (c, t) => fill(35, t),
};

test('a fully written catalogue builds every test at the right size', () => {
  const courses = catalogue({ perPool: FULL });
  const { tests, report } = planAllTests(courses);
  assert.deepStrictEqual(report, []);
  const n = (kind, tier) => tests.filter((t) => t.kind === kind && t.tier === tier).length;
  const nCore = courses.filter((c) => c.section === 'I').length;
  const nDomain = courses.length - nCore;
  assert.strictEqual(n('course_mock', 'base'), nCore * 5);
  assert.strictEqual(n('subtopic_test', 'base'), nCore * 2 * 3 + nDomain * 2);
  assert.strictEqual(n('domain_test', 'base'), PROGRAMMES.length);
  assert.strictEqual(n('course_mock', 'premium'), courses.length * 7);
  assert.strictEqual(n('subtopic_test', 'premium'), courses.length * 2 * 7);
  assert.strictEqual(n('full_mock', 'standard'), PROGRAMMES.length * 3);
  assert.strictEqual(n('full_mock', 'premium'), PROGRAMMES.length * 7);
  tests.forEach((t) => {
    const size = { course_mock: 50, subtopic_test: 10, full_mock: 60, domain_test: 45 }[t.kind];
    assert.strictEqual(t.question_ids.length, size, t.code);
  });
});

test('no question repeats inside any package, for every programme', () => {
  const { tests } = planAllTests(catalogue({ perPool: FULL }));
  ['single', 'standard', 'premium'].forEach((pkg) => PROGRAMMES.forEach((p) => {
    assert.deepStrictEqual(duplicatesInPackage(packageTests(tests, pkg, p.code)), [], `${pkg}/${p.code}`);
  }));
});

test('subtopic tests only use their own topic; full mocks are 45 core + 15 domain', () => {
  const courses = catalogue({ perPool: FULL });
  const topicOf = new Map(courses.flatMap((c) => c.questions.map((q) => [q.id, q.topic_id])));
  const courseOf = new Map(courses.flatMap((c) => c.questions.map((q) => [q.id, c])));
  const { tests } = planAllTests(courses);
  tests.filter((t) => t.kind === 'subtopic_test').forEach((t) => t.question_ids.forEach((id) => assert.strictEqual(topicOf.get(id), t.topic_id)));
  tests.filter((t) => t.kind === 'full_mock').forEach((t) => {
    const core = t.question_ids.filter((id) => courseOf.get(id).section === 'I').length;
    assert.strictEqual(core, 45, t.code);
    const prog = PROGRAMMES.find((p) => p.code === t.programme);
    t.question_ids.filter((id) => courseOf.get(id).section === 'II')
      .forEach((id) => assert.ok(prog.courses.some((c) => c.code === courseOf.get(id).code), t.code));
  });
});

test('partly written courses build only complete tests and report the gaps', () => {
  const courses = catalogue({ perPool: { base: (c, t) => (c.code === 'OS' ? perTopic(25, t) : []) } });
  const { tests, report } = planAllTests(courses);
  // 25 per topic: 2 complete subtopic tests per topic, the 5 left over are too few for a course mock.
  assert.strictEqual(tests.filter((t) => t.kind === 'subtopic_test').length, 4);
  assert.strictEqual(tests.filter((t) => t.kind === 'course_mock').length, 0);
  assert.ok(report.some((r) => r.startsWith('OS base subtopic')));
  assert.ok(report.some((r) => r.startsWith('OS base course mock')));
});

const goodQ = (over = {}) => ({
  id: 'q-1', topic: 'Scheduling', level: 'Apply', ga: 'GA2', competency: 'Concurrency and synchronization', difficulty: 'medium',
  stem: 'Three jobs arrive at time 0 with bursts 5, 3 and 1 ms. What is the average waiting time under SJF?',
  options: { A: '1.67 ms', B: '3.00 ms', C: '4.33 ms', D: '2.33 ms' }, answer: 'A',
  explanation: 'SJF runs 1, 3, 5: waits are 0, 1 and 4, so the average is 5/3 = 1.67 ms.',
  why: { A: 'Correct: waits 0, 1, 4 average 1.67 ms.', B: 'This is FCFS-like ordering by arrival.', C: 'Uses the longest job first.', D: 'Adds a burst to each wait.' },
  ...over,
});
const topics = new Map([['OS', new Map([['scheduling', 7]])]]);

test('the MCQ validator accepts a well-formed question and normalises its tags', () => {
  const { questions, errors } = validate([{ file: 'os.json', data: { course: 'OS', pool: 'base', questions: [goodQ()] } }], topics);
  assert.deepStrictEqual(errors, []);
  assert.strictEqual(questions[0].competency, 'concurrency and synchronisation');
  assert.strictEqual(questions[0].topic_id, 7);
  assert.strictEqual(questions[0].code, 'OS-BASE-Q-1');
});

test('the MCQ validator rejects missing why-texts, bad tags, easy premium items and repeats', () => {
  const bad = [
    goodQ({ id: 'a', why: { A: 'Correct because of SJF order.', B: 'x', C: 'Uses the longest job first.', D: 'Adds a burst to each wait.' } }),
    goodQ({ id: 'b', level: 'Remember' }),
    goodQ({ id: 'c', topic: 'Nope', stem: 'A different stem that is long enough to pass the length check.' }),
    goodQ({ id: 'd', options: { A: 'All of the above', B: '3', C: '4', D: '5' }, stem: 'Yet another distinct stem for the banned option test.' }),
  ];
  const { errors } = validate([
    { file: 'os.json', data: { course: 'OS', pool: 'base', questions: bad } },
    { file: 'os-p.json', data: { course: 'OS', pool: 'premium', questions: [goodQ({ id: 'e', stem: 'A premium stem that is long and distinct from all others.' })] } },
  ], topics);
  const has = (frag) => assert.ok(errors.some((e) => e.includes(frag)), frag + '\n' + errors.join('\n'));
  has('[a]: why.B');
  has('[b]: level');
  has('[c]: topic');
  has('[d]: option A uses');
  has('[b]: same question as');
  has('[e]: premium questions must be hard');
});

test('practice pool: 3 tests of 20 per written subtopic, base tier, no repeats in a package', () => {
  // Only the first topic of each course is written so far: the second is skipped, not reported.
  const courses = catalogue({ perPool: { ...FULL, practice: (c, t) => perTopic(60, [t[0]], 'subtopic') } });
  const { tests, report } = planAllTests(courses);
  assert.deepStrictEqual(report, []);
  const practice = tests.filter((t) => t.kind === 'practice_test');
  assert.strictEqual(practice.length, courses.length * 3);
  const topicOf = new Map(courses.flatMap((c) => c.questions.map((q) => [q.id, q.topic_id])));
  practice.forEach((t) => {
    assert.strictEqual(t.tier, 'base');
    assert.strictEqual(t.question_ids.length, 20, t.code);
    assert.strictEqual(t.duration_minutes, 40);
    assert.match(t.code, /^NSCT-PT-/);
    t.question_ids.forEach((id) => assert.strictEqual(topicOf.get(id), t.topic_id));
  });
  ['single', 'standard', 'premium'].forEach((pkg) => PROGRAMMES.forEach((p) => {
    assert.deepStrictEqual(duplicatesInPackage(packageTests(tests, pkg, p.code)), [], `${pkg}/${p.code}`);
  }));
  // A subtopic with fewer than 60 practice questions reports the missing tests.
  const short = catalogue({ perPool: { practice: (c, t) => (c.code === 'PF' ? perTopic(45, [t[0]], 'subtopic') : []) } });
  const r = planAllTests(short).report.filter((x) => x.includes('practice'));
  assert.deepStrictEqual(r, ['PF practice "PF topic 1" test 3: 5/20']);
});

test('the practice MCQ files in the repo pass the validator', () => {
  const { readFiles, validate: check } = require('../nsct/import-mcq');
  const files = readFiles().filter((f) => f.data.pool === 'practice');
  assert.ok(files.length > 0);
  const topics = new Map();
  readFiles().forEach(({ data }) => {
    if (!topics.has(data.course)) topics.set(data.course, new Map());
    (data.questions || []).forEach((q, i) => topics.get(data.course).set(require('../nsct/import-mcq').norm(q.topic), i + 1));
  });
  const { errors, questions } = check(readFiles(), topics);
  assert.deepStrictEqual(errors, []);
  files.forEach(({ data }) => {
    const mine = questions.filter((q) => q.pool === 'practice' && q.course === data.course);
    const perTopicCount = new Map();
    mine.forEach((q) => perTopicCount.set(q.topic_id, (perTopicCount.get(q.topic_id) || 0) + 1));
    perTopicCount.forEach((n) => assert.strictEqual(n % 20, 0));
  });
});

test('course mocks 4 and 5 use the later cm2 questions and leave mocks 1-3 as they were', () => {
  const old = catalogue({ perPool: { base: (c, t) => (c.section === 'I' ? fill(150, t, 'mock') : []) } });
  const before = planAllTests(old).tests.filter((t) => t.kind === 'course_mock');
  assert.strictEqual(before.length, 10 * 3);
  // Add 100 cm2 questions to every core course: mocks 1-3 must not change.
  let qid = 1e6;
  old.forEach((c) => { if (c.section === 'I') for (let i = 0; i < 100; i++) c.questions.push({ id: ++qid, code: `${c.code}-BASE-CM2-${String(i).padStart(3, '0')}`, pool: 'base', slot: 'mock', topic_id: c.topics[i % 2].id }); });
  const after = planAllTests(old).tests.filter((t) => t.kind === 'course_mock');
  assert.strictEqual(after.length, 10 * 5);
  before.forEach((t) => assert.deepStrictEqual(after.find((x) => x.code === t.code).question_ids, t.question_ids, t.code));
  after.filter((t) => t.seq > 3).forEach((t) => t.question_ids.forEach((id) => assert.ok(id > 1e6, t.code)));
});

test('overall core mocks: 5 mocks of 50, 5 from each core course, Standard, no repeats', () => {
  const courses = catalogue({ perPool: { ...FULL, core_full: (c, t) => (c.section === 'I' ? fill(25, t) : []) } });
  const { tests, report } = planAllTests(courses);
  assert.deepStrictEqual(report, []);
  const core = tests.filter((t) => t.programme === 'CORE');
  assert.strictEqual(core.length, 5);
  const courseOf = new Map(courses.flatMap((c) => c.questions.map((q) => [q.id, c.code])));
  core.forEach((t) => {
    assert.strictEqual(t.kind, 'full_mock');
    assert.strictEqual(t.tier, 'standard');
    assert.strictEqual(t.question_ids.length, 50, t.code);
    const per = new Map();
    t.question_ids.forEach((id) => per.set(courseOf.get(id), (per.get(courseOf.get(id)) || 0) + 1));
    assert.strictEqual(per.size, 10);
    per.forEach((n) => assert.strictEqual(n, 5));
  });
  ['standard', 'premium'].forEach((pkg) => PROGRAMMES.forEach((p) => {
    const mine = packageTests(tests, pkg, p.code);
    assert.strictEqual(mine.filter((t) => t.programme === 'CORE').length, 5);
    assert.deepStrictEqual(duplicatesInPackage(mine), [], `${pkg}/${p.code}`);
  }));
});
