'use strict';

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const PRODUCTS = {
  free:              { bank: false, paid_notes: false, mock: false },
  mock_pass:         { bank: false, paid_notes: false, mock: true },
  single_course:     { bank: 'scoped', paid_notes: 'scoped', mock: false },
  complete_pack:     { bank: true, paid_notes: true, mock: true },
  pro:               { bank: true, paid_notes: true, mock: true },
  university_licence:{ bank: true, paid_notes: true, mock: true },
};

function checkAccessSync(entitlements, courseCode, contentType) {
  if (contentType === 'diagnostic' || contentType === 'sample_topics' || contentType === 'sample_questions') {
    return true;
  }
  if (!entitlements.length) return false;

  for (const ent of entitlements) {
    const product = PRODUCTS[ent.product_slug];
    if (!product) continue;

    let access;
    if (contentType === 'bank_questions' || contentType === 'paid_notes') {
      const key = contentType === 'bank_questions' ? 'bank' : 'paid_notes';
      access = product[key];
    } else if (contentType === 'mock_test') {
      access = product.mock;
    } else {
      continue;
    }

    if (access === true) return true;
    if (access === 'scoped' && ent.course_code === courseCode) return true;
  }

  return false;
}

describe('PRODUCTS map', () => {
  test('free product has no paid access', () => {
    assert.equal(PRODUCTS.free.bank, false);
    assert.equal(PRODUCTS.free.paid_notes, false);
    assert.equal(PRODUCTS.free.mock, false);
  });

  test('complete_pack has full access', () => {
    assert.equal(PRODUCTS.complete_pack.bank, true);
    assert.equal(PRODUCTS.complete_pack.paid_notes, true);
    assert.equal(PRODUCTS.complete_pack.mock, true);
  });

  test('single_course has scoped access', () => {
    assert.equal(PRODUCTS.single_course.bank, 'scoped');
    assert.equal(PRODUCTS.single_course.paid_notes, 'scoped');
    assert.equal(PRODUCTS.single_course.mock, false);
  });

  test('mock_pass only unlocks mocks', () => {
    assert.equal(PRODUCTS.mock_pass.bank, false);
    assert.equal(PRODUCTS.mock_pass.paid_notes, false);
    assert.equal(PRODUCTS.mock_pass.mock, true);
  });

  test('pro has full access', () => {
    assert.equal(PRODUCTS.pro.bank, true);
    assert.equal(PRODUCTS.pro.paid_notes, true);
    assert.equal(PRODUCTS.pro.mock, true);
  });

  test('university_licence has full access', () => {
    assert.equal(PRODUCTS.university_licence.bank, true);
    assert.equal(PRODUCTS.university_licence.paid_notes, true);
    assert.equal(PRODUCTS.university_licence.mock, true);
  });
});

describe('checkAccess logic', () => {
  test('diagnostic is always allowed', () => {
    assert.equal(checkAccessSync([], 'OS', 'diagnostic'), true);
  });

  test('sample_topics is always allowed', () => {
    assert.equal(checkAccessSync([], 'OS', 'sample_topics'), true);
  });

  test('sample_questions is always allowed', () => {
    assert.equal(checkAccessSync([], 'OS', 'sample_questions'), true);
  });

  test('bank_questions denied without entitlement', () => {
    assert.equal(checkAccessSync([], 'OS', 'bank_questions'), false);
  });

  test('bank_questions allowed with complete_pack', () => {
    const ents = [{ product_slug: 'complete_pack', course_code: null }];
    assert.equal(checkAccessSync(ents, 'OS', 'bank_questions'), true);
  });

  test('bank_questions denied with single_course for wrong course', () => {
    const ents = [{ product_slug: 'single_course', course_code: 'DB' }];
    assert.equal(checkAccessSync(ents, 'OS', 'bank_questions'), false);
  });

  test('bank_questions allowed with single_course for matching course', () => {
    const ents = [{ product_slug: 'single_course', course_code: 'OS' }];
    assert.equal(checkAccessSync(ents, 'OS', 'bank_questions'), true);
  });

  test('paid_notes denied with mock_pass', () => {
    const ents = [{ product_slug: 'mock_pass', course_code: null }];
    assert.equal(checkAccessSync(ents, 'OS', 'paid_notes'), false);
  });

  test('mock_test allowed with mock_pass', () => {
    const ents = [{ product_slug: 'mock_pass', course_code: null }];
    assert.equal(checkAccessSync(ents, 'OS', 'mock_test'), true);
  });

  test('mock_test denied with single_course', () => {
    const ents = [{ product_slug: 'single_course', course_code: 'OS' }];
    assert.equal(checkAccessSync(ents, 'OS', 'mock_test'), false);
  });

  test('multiple entitlements are checked', () => {
    const ents = [
      { product_slug: 'single_course', course_code: 'DB' },
      { product_slug: 'mock_pass', course_code: null },
    ];
    assert.equal(checkAccessSync(ents, 'OS', 'bank_questions'), false);
    assert.equal(checkAccessSync(ents, 'DB', 'bank_questions'), true);
    assert.equal(checkAccessSync(ents, 'OS', 'mock_test'), true);
  });

  test('unknown product slug is ignored', () => {
    const ents = [{ product_slug: 'nonexistent', course_code: null }];
    assert.equal(checkAccessSync(ents, 'OS', 'bank_questions'), false);
  });

  test('unknown content type is denied', () => {
    const ents = [{ product_slug: 'pro', course_code: null }];
    assert.equal(checkAccessSync(ents, 'OS', 'unknown_type'), false);
  });
});
