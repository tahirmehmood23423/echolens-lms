'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { PROGRAMMES } = require('../nsct/domain-courses');
const { availableCourses, chaptersOf } = require('../nsct/import-domain-courses');

const CORE_CODES = ['PF', 'OOP', 'DB', 'DS', 'IS', 'AI', 'CN', 'SE', 'OS', 'AOA'];

test('all 10 HEC programmes list exactly 3 domain courses; shared codes share a file', () => {
  assert.strictEqual(PROGRAMMES.length, 10);
  const files = new Map();
  for (const p of PROGRAMMES) {
    assert.strictEqual(p.courses.length, 3, p.code);
    for (const c of p.courses) {
      assert.ok(!CORE_CODES.includes(c.code), 'domain code clashes with a core course: ' + c.code);
      if (files.has(c.code)) assert.strictEqual(files.get(c.code), c.file, 'code reused for a different course: ' + c.code);
      files.set(c.code, c.file);
    }
  }
  assert.strictEqual(files.size, 29, 'HEC lists 29 unique domain courses');
});

test('a shared course is seeded once with both programmes', () => {
  const carch = availableCourses().filter(c => c.code === 'CARCH');
  assert.strictEqual(carch.length, 1);
  assert.strictEqual(carch[0].programme, 'CS,CE');
});

test('available domain guides have sequential chapters with notes', () => {
  const courses = availableCourses();
  assert.ok(courses.length > 0);
  for (const c of courses) {
    const chapters = chaptersOf(c.file);
    assert.ok(chapters.length >= 8, c.code + ' has too few chapters');
    chapters.forEach((ch, i) => {
      assert.strictEqual(ch.num, i + 1, c.code + ' chapter numbering');
      assert.ok(ch.notesMd.trim().length > 200, c.code + ' chapter ' + ch.num + ' notes too short');
    });
  }
});
