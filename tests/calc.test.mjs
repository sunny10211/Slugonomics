/* Golden tests for the calculator math in assets/js/calc.js.
   Run: node --test tests/*.test.mjs   (Node 20+, no packages needed)

   Expected values were checked by hand or by an independent formula, not only copied from the code:
   the comment on each test says how. Tests marked { todo } describe known wrong answers from the
   December 2026 audit (docs/audit-2026-12, roadmap items C1–C3). They report as "todo" and don't fail
   the run today; Milestone 1 fixes them and removes the todo flag. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const code = fs.readFileSync(path.join(root, 'assets/js/calc.js'), 'utf8');
const L = vm.runInContext(code + '\n;({CALC,LOAN_RATE,ORIG_FEE,FED_STD,CA_STD,CA_CREDIT,SDI_R,MIN_WAGE,brTax,fedTax,caTax,pmt,tierTerm,loanPay})', vm.createContext({}));
const C = L.CALC;
const near = (actual, expected, tol = 0.01, msg) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${msg || 'value'}: expected ${expected} ± ${tol}, got ${actual}`);

/* ---------- official figures (must match the Sources page, checked Dec 2026) ---------- */
test('official figures', () => {
  assert.equal(L.LOAN_RATE, 6.52);
  assert.equal(L.ORIG_FEE, 0.01057);
  assert.equal(L.FED_STD, 16600);
  assert.equal(L.CA_STD, 5900);
  assert.equal(L.CA_CREDIT, 158);
  assert.equal(L.SDI_R, 0.014);
  assert.equal(L.MIN_WAGE, 17.40);
});

/* ---------- shared helpers ---------- */
test('federal tax: 2027 single brackets after the standard deduction', () => {
  assert.equal(L.fedTax(16600), 0);                    // at the standard deduction: nothing owed
  assert.equal(L.fedTax(30000), 1352);                 // 12,800×10% + 600×12% on 13,400 taxable
  near(L.fedTax(52000), 3992, 0.001);                  // 1,280 + 22,600×12% on 35,400 taxable
});
test('California tax: 2026 schedule minus the personal exemption credit, never below 0', () => {
  near(L.caTax(30000), 209.44, 0.001);                 // 114.56 + 12,644×2% − 158 on 24,100 taxable
  near(L.caTax(52000), 1093.08, 0.001);                // four brackets on 46,100 taxable, − 158
  assert.equal(L.caTax(5000), 0);
});
test('pmt: standard amortized payment', () => {
  near(L.pmt(10000, 6, 120), 111.02);                  // textbook value
  near(L.pmt(1200, 0, 12), 100);                       // 0% → straight division
  assert.equal(L.pmt(0, 6, 120), 0);
});
test('Tiered Standard term by amount borrowed', () => {
  assert.deepEqual([24999, 25000, 49999, 50000, 99999, 100000].map(L.tierTerm), [10, 15, 15, 20, 20, 25]);
});

/* ---------- Quarter Budget ---------- */
const budgetDefaults = { aid: 1800, savings: 400, job: 150, family: 0, rent: 0, food: 85, phone: 60, transport: 15, fun: 60 };
test('budget: defaults last all 11 weeks', () => {
  const b = C.budget(budgetDefaults);
  near(b.wk, 85 + 15 + 60 + 60 / 4.33, 1e-9, 'weekly spend');   // 173.86
  near(b.income, 1800 + 400 + 150 * 11, 1e-9, 'income');        // 3,850
  near(b.left, 1937.58, 0.01, 'left at finals');
  near(b.safe, 321.14, 0.01, 'break-even food + fun');
  assert.equal(b.shortWeek, null);
  assert.equal(b.bals.length, 11);
  near(b.bals[10], b.left, 1e-6, 'week-by-week balance ends where the total does');
});
test('budget: runs out in week 5 with $800 and no job', () => {
  const b = C.budget({ ...budgetDefaults, aid: 800, savings: 0, job: 0 });
  assert.equal(b.shortWeek, 5);                        // 800 / 173.86 = 4.6 weeks
  near(b.left, -1112.42);
});
test('budget: an off-campus student on a 12-month lease has to cover ~4 months of rent per refund',
  { todo: 'Milestone 1, roadmap C1: the tool charges only 2.54 months of rent per quarter' }, () => {
  const b = C.budget({ ...budgetDefaults, aid: 4500, rent: 1150 });
  assert.ok(b.left < 200, `shows $${b.left.toFixed(0)} left; with 4 months of rent it is about $37`);
});

/* ---------- Loan Cost ---------- */
/* independent check: pay unpaid interest first, then principal, monthly, and see it reaches $0 in n months */
function paysOff(B, U, ratePct, n, m) {
  const r = ratePct / 100 / 12; let b = B, u = U;
  for (let i = 0; i < n; i++) { u += b * r; let p = m; const pu = Math.min(u, p); u -= pu; p -= pu; b -= Math.min(b, p); }
  return b + u;
}
test('loan: one year of $5,500 unsubsidized at 6.52%, 4 years in school', () => {
  const l = C.loancost({ amt: 5500, nyr: 1, rate: 6.52, school: 4, sub: 0 });
  near(l.fee, 5500 * 0.01057, 1e-9, 'fee');            // 58.14
  near(l.got, 5441.87, 0.01, 'cash received');
  near(l.accrued, 5500 * 0.0652 * 4, 1e-9, 'simple in-school interest');  // 1,434.40
  assert.equal(l.term, 10);
  near(l.total, l.m * 120, 1e-6, 'total repaid');
  near(l.monthlyInt, 29.88, 0.01, 'in-school interest per month');
});
test('loan: with no in-school interest the payment is the plain amortized payment', () => {
  const l = C.loancost({ amt: 5500, nyr: 1, rate: 6.52, school: 0, sub: 0 });
  near(l.m, L.pmt(5500, 6.52, 120), 0.01);             // 62.51
  assert.ok(paysOff(5500, 0, 6.52, 120, l.m) <= 0.01);
});
test('loan: the monthly payment clears the loan (interest paid first) within the term',
  { todo: 'Found in Milestone 0: loanPay\'s search ceiling is too low, so with in-school interest it returns a payment that leaves a balance (default: $75.46 leaves $336; $77.51 is needed). Fix in Milestone 1 after review.' }, () => {
  const l = C.loancost({ amt: 5500, nyr: 1, rate: 6.52, school: 4, sub: 0 });
  assert.ok(paysOff(5500, 1434.4, 6.52, 120, l.m) <= 0.01, `$${l.m.toFixed(2)}/mo leaves $${paysOff(5500, 1434.4, 6.52, 120, l.m).toFixed(0)}`);
});
test('loan: subsidized loans build no interest in school', () => {
  const l = C.loancost({ amt: 5500, nyr: 4, rate: 6.52, school: 4, sub: 1 });
  assert.equal(l.accrued, 0);
  near(l.m, L.pmt(22000, 6.52, 120), 0.01, 'same as a plain amortized loan');   // 250.03
});
test('loan: $28,000 borrowed moves to a 15-year term', () => {
  const l = C.loancost({ amt: 7000, nyr: 4, rate: 6.52, school: 4, sub: 0 });
  assert.equal(l.borrowed, 28000);
  assert.equal(l.term, 15);
  near(l.accrued, 7000 * 0.0652 * (4 + 3 + 2 + 1), 1e-9, 'each year accrues until repayment');   // 4,564
});

/* ---------- Credit Card Payoff ---------- */
test('card: $1,200 at 22.5% paying $40 a month', () => {
  const c = C.cardpayoff({ bal: 1200, apr: 22.5, pay: 40, goal: 12 });
  assert.equal(c.mine.m, 45);                          // matches the finance review's independent run
  near(c.mine.i, 580.16);
  assert.equal(c.minimum.m, 88);                       // minimum = max($25, 1% + interest): 7.3 years
  near(c.minimum.i, 1138.36);
  near(c.goalPay, Math.ceil(L.pmt(1200, 22.5, 12) * 100) / 100, 1e-9, 'goal payment');   // 112.61
  assert.equal(c.goal.m, 12);
});
test('card: a payment that does not cover the interest never pays off', () => {
  assert.equal(C.cardpayoff({ bal: 1200, apr: 22.5, pay: 20, goal: 12 }).mine.m, Infinity);
});
test('card: 0% APR is plain division with no interest', () => {
  const c = C.cardpayoff({ bal: 1200, apr: 0, pay: 100, goal: 12 });
  assert.equal(c.mine.m, 12);
  assert.equal(c.mine.i, 0);
});
test('card: a payment below the required minimum is flagged as a missed payment',
  { todo: 'Milestone 1, roadmap C3: the tool treats it as a valid plan' }, () => {
  const c = C.cardpayoff({ bal: 1200, apr: 22.5, pay: 25, goal: 12 });   // required minimum ≈ $35
  assert.equal(c.belowMinimum, true);
});
test('card: the goal payment is never below the required minimum',
  { todo: 'Milestone 1, roadmap C3: $100 at 36% over 60 months suggests $3.62/mo' }, () => {
  const c = C.cardpayoff({ bal: 100, apr: 36, pay: 25, goal: 60 });
  assert.ok(c.goalPay >= 25, `goal payment $${c.goalPay}`);
});

/* ---------- Paycheck ---------- */
test('paycheck: campus job, $18 × 12 h, 40 weeks: nothing withheld below the standard deduction', () => {
  const p = C.paycalc({ job: 'campus', wage: 18, hours: 12, weeks: 40 });
  assert.equal(p.gw, 432);
  assert.equal(p.annual, 8640);
  assert.equal(p.net, 432);                            // 11,232 annualized < 16,600: no federal, no CA; UC: no SDI/FICA
  assert.equal(p.refund, 0);
});
test('paycheck: off-campus job adds SDI 1.4%, Social Security 6.2%, Medicare 1.45%', () => {
  const p = C.paycalc({ job: 'off', wage: 18, hours: 12, weeks: 40 });
  near(p.sdi, 432 * 0.014, 1e-9); near(p.ss, 432 * 0.062, 1e-9); near(p.med, 432 * 0.0145, 1e-9);
  near(p.net, 392.90);
});
test('paycheck: full-time $25/h off campus withholds per paycheck as if paid all year', () => {
  const p = C.paycalc({ job: 'off', wage: 25, hours: 40, weeks: 52 });
  near(p.wFed, 3992 / 26, 1e-9, 'federal');            // fedTax(52,000) / 26 = 153.54
  near(p.wSt, 1093.08 / 26, 1e-6, 'California');       // caTax(52,000) / 26 = 42.04
  near(p.refund, 0, 1e-6, 'a full year of checks matches the year\'s tax');
});
test('paycheck: part of the year → over-withheld → refund if you file', () => {
  const p = C.paycalc({ job: 'off', wage: 25, hours: 40, weeks: 20 });
  // withheld for 10 checks vs tax on 20,000 actual income
  near(p.refund, (3992 / 26 * 10 - L.fedTax(20000)) + (1093.08 / 26 * 10 - L.caTax(20000)), 0.01);
  assert.ok(p.refund > 1);
});
test('paycheck: gig work sets aside self-employment tax (15.3% of 92.35%)', () => {
  const p = C.paycalc({ job: 'gig', wage: 18, hours: 12, weeks: 40 });
  near(p.se, 8640 * 0.9235 * 0.153, 1e-9);             // 1,220.79
  assert.equal(p.fed, 0); assert.equal(p.ca, 0);
  near(p.aside, 61.04); near(p.keep, 370.96);
  near(p.seCheck + p.fedCheck + p.caCheck, p.aside, 1e-9, 'per-check lines add up');
});

/* ---------- Savings Goal ---------- */
test('savings: $1,000 in 25 weeks at 0% = $40 a week', () => {
  const s = C.savegoal({ goal: 1000, have: 0, weeks: 25, apy: 0 });
  assert.equal(s.w, 40); assert.equal(s.R, 45); assert.equal(s.k, 23);
});
test('savings: $10,000 in 5 years at 4% APY', () => {
  const s = C.savegoal({ goal: 10000, have: 0, weeks: 260, apy: 4 });
  near(s.w, 34.83, 0.01, 'weekly deposit');            // future value of an annuity, weekly compounding
  near(s.earned, 945.08, 0.01, 'interest earned');
});
test('savings: already there', () => {
  assert.equal(C.savegoal({ goal: 1000, have: 1000, weeks: 10, apy: 0 }).done, true);
});

/* ---------- Off-Campus Move ---------- */
const rentDefaults = { rent: 1150, util: 90, deposit: 1150, lease: 12, school: 9, commute: 30, ins: 15 };
test('rent: 12-month lease, 9 months in Santa Cruz', () => {
  const r = C.rent(rentDefaults);
  assert.equal(r.monthly, 1285);                       // 1,150 + 90 + 30 + 15
  assert.equal(r.year, 1285 * 12 - 30 * 3);            // no commute in the 3 empty months
  near(r.perSchoolMonth, 15330 / 9, 1e-9);             // 1,703.33
  assert.equal(r.empty, 1150 * 3);
  assert.equal(r.moveIn, 1150 + 1150 + 50);
});
test('rent: deposit warnings at more than 1× and 2× the rent', () => {
  const r = C.rent({ ...rentDefaults, rent: 1000, deposit: 2600 });
  assert.equal(r.depOver, true); assert.equal(r.depHigh, true);
  assert.equal(C.rent({ ...rentDefaults, rent: 1000, deposit: 1000 }).depHigh, false);
});
test('rent: a lease shorter than your time in town never shows a cost below the rent',
  { todo: 'Milestone 1, roadmap C2: a 6-month lease with 12 months here shows $643/mo' }, () => {
  const r = C.rent({ ...rentDefaults, lease: 6, school: 12 });
  assert.ok(r.perSchoolMonth >= 1150, `shows $${r.perSchoolMonth.toFixed(0)}/mo`);
});
