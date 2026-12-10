'use strict';

/**
 * EchoLens LMS - ambassador discount and payout rules (single source of truth).
 *
 * Used by the main-LMS registration routes, the NSCT registration pipeline,
 * the monthly commission reports and the HR payout screen, so a rule change is
 * one edit here (or one env var) and never a hunt through the codebase.
 *
 * Rules:
 *  - A student who registers with a valid ambassador code gets DISCOUNT_PCT
 *    off the fee (flat, regardless of course or NSCT plan).
 *  - The ambassador earns COMMISSION_PCT of the DISCOUNTED bill (the amount
 *    the student actually paid), settled at the end of the month.
 *  - If, in a calendar month, an ambassador's paid enrollments exceed
 *    BONUS_THRESHOLD_STUDENTS (strictly more than), the commission rate for
 *    that month rises to BONUS_COMMISSION_PCT on ALL of that month's paid
 *    amounts (not only the students past the threshold).
 *
 * Each value can be overridden with an environment variable (see below).
 */

function pct(raw, fallback) {
  if (raw === undefined || raw === null || raw === '') return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : fallback;
}
function count(raw, fallback) {
  if (raw === undefined || raw === null || raw === '') return fallback;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 ? n : fallback;
}

const AMBASSADOR_RULES = Object.freeze({
  DISCOUNT_PCT: pct(process.env.AMBASSADOR_DISCOUNT_PCT, 20),
  COMMISSION_PCT: pct(process.env.AMBASSADOR_COMMISSION_PCT, 10),
  BONUS_COMMISSION_PCT: pct(process.env.AMBASSADOR_BONUS_COMMISSION_PCT, 20),
  BONUS_THRESHOLD_STUDENTS: count(process.env.AMBASSADOR_BONUS_THRESHOLD_STUDENTS, 10),
});

/** Discount for a gross fee: { amount, net }. Whole rupees, never above gross. */
function ambassadorDiscount(gross, rules = AMBASSADOR_RULES) {
  const g = Math.max(0, Math.round(Number(gross) || 0));
  const amount = Math.min(g, Math.round(g * (rules.DISCOUNT_PCT / 100)));
  return { amount, net: g - amount };
}

/** Commission rate (percent) that applies for a month with `studentCount` paid students. */
function commissionRate(studentCount, rules = AMBASSADOR_RULES) {
  return studentCount > rules.BONUS_THRESHOLD_STUDENTS ? rules.BONUS_COMMISSION_PCT : rules.COMMISSION_PCT;
}

/**
 * Month statement for one ambassador. `rows` are their paid enrollments for the
 * month, each with `amount_paid` (the discounted net fee). Returns the same rows
 * with a per-row `commission`, plus totals; the total is the sum of the rounded
 * per-row amounts so the report always adds up.
 */
function computePayout(rows, rules = AMBASSADOR_RULES) {
  const list = Array.isArray(rows) ? rows : [];
  const student_count = list.length;
  const rate_pct = commissionRate(student_count, rules);
  const bonus = student_count > rules.BONUS_THRESHOLD_STUDENTS;
  const out = list.map((r) => ({ ...r, commission: Math.round((Number(r.amount_paid) || 0) * (rate_pct / 100)) }));
  return {
    student_count,
    rate_pct,
    bonus,
    total_paid: out.reduce((s, r) => s + (Number(r.amount_paid) || 0), 0),
    total_commission: out.reduce((s, r) => s + r.commission, 0),
    rows: out,
  };
}

module.exports = { AMBASSADOR_RULES, ambassadorDiscount, commissionRate, computePayout };
