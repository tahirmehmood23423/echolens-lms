'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { PROGRAMMES } = require('../nsct/domain-courses');
const { availableCourses, chaptersOf } = require('../nsct/import-domain-courses');

const CORE_CODES = ['PF', 'OOP', 'DB', 'DS', 'IS', 'AI', 'CN', 'SE', 'OS', 'AOA'];

test('every programme lists exactly 3 domain courses with unique codes', () => {
  const codes = new Set();
  for (const p of PROGRAMMES) {
    assert.strictEqual(p.courses.length, 3, p.code);
    for (const c of p.courses) {
      assert.ok(!codes.has(c.code), 'duplicate course code ' + c.code);
      assert.ok(!CORE_CODES.includes(c.code), 'domain code clashes with a core course: ' + c.code);
      codes.add(c.code);
    }
  }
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
