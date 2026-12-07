'use strict';

const db = require('../db');

const PRODUCTS = {
  free:              { bank: false, paid_notes: false, mock: false },
  mock_pass:         { bank: false, paid_notes: false, mock: true },
  single_course:     { bank: 'scoped', paid_notes: 'scoped', mock: false },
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

async function checkAccess(userId, courseCode, contentType) {
  if (contentType === 'diagnostic' || contentType === 'sample_topics' || contentType === 'sample_questions') {
    return true;
  }

  const entitlements = await userEntitlements(userId);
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
    // null course_code = no restriction was set at grant time → treat as all courses
    if (access === 'scoped' && (!ent.course_code || ent.course_code === courseCode)) return true;
  }

  return false;
}

async function userAccessSummary(userId) {
  const entitlements = await userEntitlements(userId);
  const result = {
    has_paid: entitlements.length > 0,
    products: entitlements.map(e => e.product_slug),
    bank_courses: [],
    notes_courses: [],
    has_mocks: false,
  };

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
        result.notes_courses = 'all'; // no course restriction = full access
      } else if (result.notes_courses !== 'all') {
        result.notes_courses.push(ent.course_code);
      }
    }

    if (product.mock) result.has_mocks = true;
  }

  return result;
}

module.exports = { checkAccess, userEntitlements, userAccessSummary, PRODUCTS };
