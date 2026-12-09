'use strict';

const db = require('../db');

const PRODUCTS = {
  free:              { bank: false, paid_notes: false, mock: false },
  mock_pass:         { bank: false, paid_notes: false, mock: true },
  single_course:     { bank: 'scoped', paid_notes: 'scoped', mock: false },
  bundle_5:          { bank: 'scoped', paid_notes: 'scoped', mock: false },
  complete_pack:     { bank: true, paid_notes: true, mock: true },
  pro:               { bank: true, paid_notes: true, mock: true },
  university_licence:{ bank: true, paid_notes: true, mock: true },
};

async function userEntitlements(userId) {
  const { rows } = await db.query(
    `SELECT product_slug, course_code FROM nsct_entitlements
     WHERE user_id = $1 AND (expires_at IS NULL OR expires_at > now())`,
    [userId]
  );
  return rows;
}

// True when the user has any entitlement row, including expired or revoked
// ones. The enrolled-registration fallback is only for legacy users with no
// rows at all, so an expired entitlement never turns back into access.
async function hasAnyEntitlementRow(userId) {
  try {
    const { rows } = await db.query('SELECT 1 FROM nsct_entitlements WHERE user_id = $1 LIMIT 1', [userId]);
    return rows.length > 0;
  } catch {
    return false;
  }
}

async function isEnrolled(userId) {
  try {
    const { rows } = await db.query(
      `SELECT 1 FROM nsct_registrations
       WHERE enrolled_user_id = $1 AND payment_stage = 'enrolled' LIMIT 1`,
      [userId]
    );
    return rows.length > 0;
  } catch {
    return false;
  }
}

async function checkAccess(userId, courseCode, contentType) {
  if (contentType === 'diagnostic' || contentType === 'sample_topics' || contentType === 'sample_questions') {
    return true;
  }

  // Entitlements decide access (enrollment writes them, scoped to the picked
  // courses for Single Course and Bundle of 5). An enrolled registration with
  // no entitlement rows (older enrollments) keeps full paid access.
  const entitlements = await userEntitlements(userId);
  if (!entitlements.length) {
    if (contentType === 'bank_questions' || contentType === 'paid_notes' || contentType === 'mock_test') {
      return !(await hasAnyEntitlementRow(userId)) && isEnrolled(userId);
    }
    return false;
  }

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
    if (access === 'scoped' && (!ent.course_code || ent.course_code === courseCode)) return true;
  }

  return false;
}

async function userAccessSummary(userId) {
  const entitlements = await userEntitlements(userId);
  const enrolled = !entitlements.length && !(await hasAnyEntitlementRow(userId)) && await isEnrolled(userId);

  const result = {
    has_paid: enrolled || entitlements.length > 0,
    products: entitlements.map(e => e.product_slug),
    bank_courses: enrolled ? 'all' : [],
    notes_courses: enrolled ? 'all' : [],
    has_mocks: enrolled,
  };

  if (enrolled) return result;

  for (const ent of entitlements) {
    const product = PRODUCTS[ent.product_slug];
    if (!product) continue;

    if (product.bank === true) {
      result.bank_courses = 'all';
    } else if (product.bank === 'scoped') {
      if (!ent.course_code) {
        result.bank_courses = 'all';
      } else if (result.bank_courses !== 'all') {
        result.bank_courses.push(ent.course_code);
      }
    }

    if (product.paid_notes === true) {
      result.notes_courses = 'all';
    } else if (product.paid_notes === 'scoped') {
      if (!ent.course_code) {
        result.notes_courses = 'all';
      } else if (result.notes_courses !== 'all') {
        result.notes_courses.push(ent.course_code);
      }
    }

    if (product.mock) result.has_mocks = true;
  }

  return result;
}

// Practice tests by package (see migrations/0015_nsct_practice_tests.sql):
//   courses  - course mocks and subtopic tests of the base tier ('all' or scoped to course_code)
//   standard - the 3 full NSCT mocks
//   premium  - every premium-tier test
const TEST_TIERS = {
  single_course:      { courses: 'scoped' },
  bundle_5:           { courses: 'scoped' },
  mock_pass:          { standard: true },
  complete_pack:      { courses: 'all', standard: true },
  university_licence: { courses: 'all', standard: true },
  pro:                { courses: 'all', standard: true, premium: true },
};

function mergeTestTier(acc, slug, courseCode) {
  const t = TEST_TIERS[slug];
  if (!t) return;
  if (t.courses === 'all' || (t.courses === 'scoped' && !courseCode)) acc.courses = 'all';
  else if (t.courses === 'scoped' && acc.courses !== 'all' && !acc.courses.includes(courseCode)) acc.courses.push(courseCode);
  if (t.standard) acc.standard = true;
  if (t.premium) acc.premium = true;
}

async function testAccess(user) {
  const acc = { courses: [], standard: false, premium: false };
  if (!user) return acc;
  if (user.role === 'admin') return { courses: 'all', standard: true, premium: true };
  const entitlements = await userEntitlements(user.id);
  entitlements.forEach((e) => mergeTestTier(acc, e.product_slug, e.course_code));
  if (!entitlements.length && !(await hasAnyEntitlementRow(user.id))) {
    // Enrolled through a registration whose entitlement row is missing:
    // fall back to the registered package and its chosen courses.
    try {
      const { rows } = await db.query(
        `SELECT product_slug, course_codes FROM nsct_registrations
         WHERE enrolled_user_id = $1 AND payment_stage = 'enrolled'`, [user.id]);
      rows.forEach((r) => {
        const codes = r.course_codes && r.course_codes.length ? r.course_codes : [null];
        codes.forEach((c) => mergeTestTier(acc, r.product_slug, c));
      });
    } catch { /* registrations table not migrated */ }
  }
  return acc;
}

function canTakeTest(acc, test) {
  if (test.tier === 'premium') return !!acc.premium;
  if (test.kind === 'domain_test') {
    // The domain test combines a programme's 3 courses, so it needs all 3.
    if (acc.standard || acc.courses === 'all') return true;
    const prog = require('./domain-courses').PROGRAMMES.find((p) => p.code === test.programme);
    return !!prog && prog.courses.every((c) => acc.courses.includes(c.code));
  }
  if (test.kind === 'full_mock') return !!acc.standard;
  return acc.courses === 'all' || acc.courses.includes(test.course_code);
}

module.exports = { checkAccess, userEntitlements, userAccessSummary, testAccess, canTakeTest, PRODUCTS, TEST_TIERS };
