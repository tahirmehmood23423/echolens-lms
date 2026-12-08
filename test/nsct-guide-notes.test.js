'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { parseCourseSections } = require('../nsct/seed');
const { GUIDES, chaptersFor } = require('../nsct/import-guide-notes');

const SPEC = fs.readFileSync(path.join(__dirname, '..', 'docs', 'nsct', 'NSCT_Free_Tier_Build_Spec.md'), 'utf8');
const sections = Object.fromEntries(parseCourseSections(SPEC).map(s => [s.code, s]));

for (const code of Object.keys(GUIDES)) {
  test(`${code} study guide maps every chapter and every locked topic`, () => {
    const sec = sections[code];
    assert.ok(sec, `${code} missing from free tier spec`);
    const chapters = chaptersFor(code);
    assert.ok(chapters.length >= 10, `${code}: expected at least 10 chapters, got ${chapters.length}`);

    // chapters are numbered 1..n with no gaps and all have real content
    chapters.forEach((ch, i) => {
      assert.equal(ch.num, i + 1, `${code}: chapter numbering gap at ${ch.title}`);
      assert.ok(ch.notesMd.length > 500, `${code}: chapter "${ch.title}" looks empty`);
    });

    // every mapped title is a real locked topic from the spec
    const locked = new Set(sec.lockedTopics.map(t => t.toLowerCase()));
    for (const title of Object.values(GUIDES[code].map)) {
      assert.ok(locked.has(title.toLowerCase()), `${code}: "${title}" is not a locked topic in the spec`);
    }
    // every locked topic in the spec gets notes
    const mapped = new Set(Object.values(GUIDES[code].map).map(t => t.toLowerCase()));
    for (const t of sec.lockedTopics) {
      assert.ok(mapped.has(t.toLowerCase()), `${code}: locked topic "${t}" gets no notes`);
    }
    // extra chapters never collide with the free sample topic
    for (const ch of chapters.filter(c => c.extra)) {
      assert.notEqual(ch.title.toLowerCase(), sec.freeTopic.toLowerCase());
    }
  });
}
