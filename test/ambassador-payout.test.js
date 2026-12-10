'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
process.env.DB_PATH = path.join(os.tmpdir(), `echolens-amb-${crypto.randomUUID()}.json`);

const { AMBASSADOR_RULES, ambassadorDiscount, commissionRate, computePayout } = require('../ambassador-payout');
const store = require('../store');
const { Ambassadors, Registrations } = store;

const rows = (n, paid = 8000) => Array.from({ length: n }, (_, i) => ({ student_name: `S${i}`, amount_paid: paid }));

test('defaults: 20% discount, 10% commission, 20% bonus above 10 students', () => {
  assert.deepEqual({ ...AMBASSADOR_RULES }, { DISCOUNT_PCT: 20, COMMISSION_PCT: 10, BONUS_COMMISSION_PCT: 20, BONUS_THRESHOLD_STUDENTS: 10 });
});

test('discount is a flat 20% of the fee, rounded to whole rupees', () => {
  assert.deepEqual(ambassadorDiscount(10000), { amount: 2000, net: 8000 });
  assert.deepEqual(ambassadorDiscount(14999), { amount: 3000, net: 11999 });
  assert.deepEqual(ambassadorDiscount(0), { amount: 0, net: 0 });
});

test('commission is 10% of the discounted bill up to and including 10 students', () => {
  const p = computePayout(rows(3));            // 3 x 8,000 discounted bills
  assert.equal(p.rate_pct, 10);
  assert.equal(p.bonus, false);
  assert.equal(p.total_paid, 24000);
  assert.equal(p.total_commission, 2400);
  const ten = computePayout(rows(10));         // exactly 10 is NOT "more than 10"
  assert.equal(ten.rate_pct, 10);
  assert.equal(ten.total_commission, 8000);
});

test('more than 10 students raises the rate to 20% of ALL paid amounts that month', () => {
  const p = computePayout(rows(11));
  assert.equal(commissionRate(11), 20);
  assert.equal(p.bonus, true);
  assert.equal(p.total_paid, 88000);
  assert.equal(p.total_commission, 17600);
  assert.ok(p.rows.every((r) => r.commission === 1600));
});

test('totals equal the sum of the rounded per-student commissions', () => {
  const p = computePayout([{ amount_paid: 1005 }, { amount_paid: 1005 }, { amount_paid: 1005 }]);
  assert.deepEqual(p.rows.map((r) => r.commission), [101, 101, 101]);
  assert.equal(p.total_commission, 303);
});

test('no paid students means nothing payable', () => {
  const p = computePayout([]);
  assert.equal(p.total_commission, 0);
  assert.equal(p.student_count, 0);
});

test('a deactivated ambassador code is rejected, and works again once reactivated', () => {
  const a = Ambassadors.create({ name: 'Test Amb', email: 'amb@example.com', university: 'LUMS', user_id: null }, null);
  assert.equal(Ambassadors.byCode(a.code).id, a.id);
  Ambassadors.setActive(a.id, false);
  assert.equal(Ambassadors.byCode(a.code), null);
  Ambassadors.setActive(a.id, true);
  assert.equal(Ambassadors.byCode(a.code).id, a.id);
});

test('HR code change: must be 4 digits and unique, and moves existing referrals', () => {
  const a = Ambassadors.create({ name: 'A One', email: 'a1@example.com' }, null);
  const b = Ambassadors.create({ name: 'B Two', email: 'b2@example.com' }, null);
  assert.match(Ambassadors.setCode(a.id, '12').error, /4 digits/);
  assert.match(Ambassadors.setCode(a.id, b.code).error, /already belongs/);
  assert.match(Ambassadors.setCode(999999, '4821').error, /not found/);
  const reg = store.allData().registrations;
  reg.push({ id: 987654, ambassador_code: a.code });
  const old = a.code;
  const free = ['4821', '4822', '4823'].find((c) => c !== b.code && !Ambassadors.all().some((x) => x.code === c));
  const out = Ambassadors.setCode(a.id, free);
  assert.equal(out.old_code, old);
  assert.equal(Ambassadors.byCode(free).id, a.id);
  assert.equal(Ambassadors.byCode(old), null);
  assert.equal(reg.find((r) => r.id === 987654).ambassador_code, free);
});
