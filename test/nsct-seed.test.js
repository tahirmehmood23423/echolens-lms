'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseQuestion } = require('../nsct/seed');

const SAMPLE_BLOCK = `#### D-PF-01
- **GA:** GA1
- **Competency:** Programming Basics
- **Level:** Understand
- **Difficulty:** easy

**Question:** What is the output of the following code?

\`\`\`python
print(2 + 3)
\`\`\`

**A.** 5
**B.** 23
**C.** Error
**D.** None

**Answer:** A

**Explanation:** The + operator adds two integers.

**Why the other options are wrong:**
- **B.** That would happen with string concatenation.
- **C.** No error occurs here.
- **D.** The function does return a value.`;

test('parseQuestion extracts D- prefix diagnostic question', () => {
  const q = parseQuestion(SAMPLE_BLOCK);
  assert.ok(q);
  assert.equal(q.code, 'D-PF-01');
  assert.equal(q.stem, 'What is the output of the following code?');
  assert.equal(q.code_snippet, 'print(2 + 3)');
  assert.equal(q.code_lang, 'python');
  assert.equal(q.option_a, '5');
  assert.equal(q.option_b, '23');
  assert.equal(q.option_c, 'Error');
  assert.equal(q.option_d, 'None');
  assert.equal(q.answer, 'A');
  assert.ok(q.explanation.includes('adds two integers'));
  assert.equal(q.level, 'Understand');
  assert.equal(q.difficulty, 'easy');
});

const BANK_BLOCK = `#### B-OS-01
- **GA:** GA3
- **Competency:** Process Management
- **Level:** Apply
- **Difficulty:** medium

**Question:** Which scheduling algorithm gives the minimum average waiting time?

**A.** FCFS
**B.** SJF
**C.** Round Robin
**D.** Priority

**Answer:** B

**Explanation:** SJF (Shortest Job First) is optimal for average waiting time.

**Why the other options are wrong:**
- **A.** FCFS can cause convoy effect.
- **C.** Round Robin does not minimize waiting time.
- **D.** Priority scheduling can cause starvation.`;

test('parseQuestion extracts B- prefix bank question', () => {
  const q = parseQuestion(BANK_BLOCK);
  assert.ok(q);
  assert.equal(q.code, 'B-OS-01');
  assert.equal(q.answer, 'B');
  assert.equal(q.level, 'Apply');
  assert.equal(q.difficulty, 'medium');
});

test('parseQuestion returns null for non-question block', () => {
  const result = parseQuestion('### Some Section\nSome text');
  assert.equal(result, null);
});

const MOCK_BLOCK = `#### M1-PF-01
- **GA:** GA1
- **Competency:** Basics
- **Level:** Understand
- **Difficulty:** easy

**Question:** What is 1+1?

**A.** 1
**B.** 2
**C.** 3
**D.** 0

**Answer:** B

**Explanation:** Simple addition.

**Why the other options are wrong:**
- **A.** Incorrect arithmetic.
- **C.** Incorrect arithmetic.
- **D.** Incorrect arithmetic.`;

test('parseQuestion extracts M1- prefix mock question', () => {
  const q = parseQuestion(MOCK_BLOCK);
  assert.ok(q);
  assert.equal(q.code, 'M1-PF-01');
});

test('parseQuestion throws on missing answer', () => {
  const bad = SAMPLE_BLOCK.replace('**Answer:** A', '');
  assert.throws(() => parseQuestion(bad), /missing or invalid Answer/);
});

test('parseQuestion throws on missing explanation', () => {
  const bad = SAMPLE_BLOCK.replace('**Explanation:** The + operator adds two integers.', '');
  assert.throws(() => parseQuestion(bad), /missing Explanation/);
});
