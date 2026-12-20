/* Golden tests for the calculator math in assets/js/calc.js.
   Run: node --test tests/*.test.mjs   (Node 20+, no packages needed)

   Every expected value carries one of three labels (they also appear in failure messages):
   - hand(…)      Worked out by hand, separately from the site's code: from an official rule (tax brackets,
                  rates, tier limits), a textbook formula (loan payment, savings annuity) or the calculator's
                  stated rule. The arithmetic is in the comment next to it, so anyone can re-check it with a
                  calculator. A hand value proves the code does the arithmetic of its rule correctly. It does NOT
                  prove the rule itself is right (for example, Milestone 0's 11-week Quarter Budget rule was wrong).
   - snapshot(…)  Recorded from the code's output on 20 Dec 2026 and NOT independently re-derived (usually
                  month-by-month loops too long to do by hand). It catches unintended changes, nothing more.
   - check(…)     Two outputs that must agree with each other (an internal consistency check, not a value).
   Milestone 0 marked five known wrong answers { todo } (December 2026 audit, roadmap C1–C3, and the Loan Cost
   payment). Milestone 1 fixed all five and turned them into real tests (A3, B6, C7, C10, D2); no todo remains.
   Tests named CONDITIONAL (D2, D4–D6) rest on an assumption still awaiting review: see the Loan Cost block. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const code = fs.readFileSync(path.join(root, 'assets/js/calc.js'), 'utf8');
const L = vm.runInContext(code + '\n;({CALC,budgetWindow,AID_WINDOWS,LOAN_RATE,ORIG_FEE,FED_STD,CA_STD,CA_CREDIT,SDI_R,MIN_WAGE,brTax,fedTax,caTax,pmt,tierTerm,loanPay})', vm.createContext({}));
const C = L.CALC;
const near = (label, actual, expected, tol, msg) =>
  assert.ok(Math.abs(actual - expected) <= tol, `[${label}] ${msg}: expected ${expected} ± ${tol}, got ${actual}`);
const hand = (actual, expected, msg, tol = 0.01) => near('hand', actual, expected, tol, msg);
const snapshot = (actual, expected, msg, tol = 0.01) => near('snapshot', actual, expected, tol, msg);
const check = (actual, expected, msg, tol = 1e-6) => near('check', actual, expected, tol, msg);
// arrays made inside calc.js's sandbox have another realm's prototype, so compare their plain JSON copies
const same = (actual, expected, msg) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected, msg);

/* ---------- official figures: hand, against the Sources page (checked Dec 2026) ---------- */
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
  hand(L.fedTax(16600), 0, 'at the standard deduction', 0);
  hand(L.fedTax(30000), 1352, '13,400 taxable: 12,800×10% + 600×12%', 0);
  hand(L.fedTax(52000), 3992, '35,400 taxable: 1,280 + 22,600×12%', 0.001);
});
test('California tax: 2026 schedule minus the personal exemption credit, never below 0', () => {
  hand(L.caTax(30000), 209.44, '24,100 taxable: 114.56 + 12,644×2% − 158', 0.001);
  hand(L.caTax(52000), 1093.08, '46,100 taxable: 114.56 + 314.02 + 628.16 + 3,239×6% − 158', 0.001);
  hand(L.caTax(5000), 0, 'below the standard deduction', 0);
});
test('pmt: standard amortized payment', () => {
  hand(L.pmt(10000, 6, 120), 111.02, '$10,000, 6%, 10 years (textbook value)');
  hand(L.pmt(1200, 0, 12), 100, '0% is straight division');
  hand(L.pmt(0, 6, 120), 0, 'nothing borrowed', 0);
});
test('Tiered Standard term by amount borrowed', () => {
  // hand: the tier limits (<$25k 10 yrs, <$50k 15, <$100k 20, else 25)
  assert.deepEqual([24999, 25000, 49999, 50000, 99999, 100000].map(L.tierTerm), [10, 15, 15, 20, 20, 25]);
});

/* ---------- Quarter Budget (Milestone 1: aid date to next aid date) ----------
   Expected values: Milestone 1 acceptance test plan, section A (tests A0–A12), re-derived by an independent checker
   written from the plan's rules (verify.py, project files), not from calc.js. Milestone 0's 11-week values are kept in
   docs/decision-log.md. Weekly costs in town = food + transport + fun = 85 + 15 + 60 = $160. */
const budgetDefaults = { aid: 1800, savings: 400, job: 150, family: 0, rent: 0, food: 85, phone: 60, transport: 15, fun: 60, term: 'fall', away: 0, once: 0, summer: 1 };
const offCampus = { ...budgetDefaults, aid: 4500, rent: 1150 };
test('budget A0: 2026-27 aid windows and the weeks rent is due', () => {
  // hand: UCSC aid dates Sep 15, Dec 28, Mar 22; spring end Jun 13 assumed (founder question F2).
  // fall 104 days → 15 weeks; the 1st of Oct/Nov/Dec is day 16/47/77 → weeks 3/7/12.
  // winter 84 days → 12 weeks; Jan 1/Feb 1/Mar 1 = day 4/35/63 → weeks 1/6/10. spring 84 days; Apr 1/May 1/Jun 1 = day 10/40/71 → 2/6/11.
  same(['fall', 'winter', 'spring'].map(t => { const w = L.budgetWindow(t); return [w.days, w.weeks, w.due]; }),
    [[104, 15, [3, 7, 12]], [84, 12, [1, 6, 10]], [84, 12, [2, 6, 11]]]);
  assert.equal(L.budgetWindow('fall').last, '2026-12-27');
  assert.equal(L.budgetWindow('spring').last, '2027-06-13');
});
test('budget A1: defaults last the whole fall window', () => {
  const b = C.budget(budgetDefaults);
  // Milestone 0 expected (11-week model): in 3,850, left 1,937.58, break-even 321.14, 11 balances.
  hand(b.income, 4450, 'in: 1,800 + 400 + 150 × 15', 0);
  hand(b.spend, 2580, 'out: 160 × 15 + 60 × 3 phone bills', 0);
  hand(b.left, 1870, 'left: 4,450 − 2,580', 0);
  hand(b.safe, 269.67, 'break-even food + fun: (4,450 − 180) ÷ 15 − 15 = 269.666… → half up');
  assert.equal(b.shortWeek, null);
  assert.equal(b.bals.length, 15);
  check(b.bals[14], b.left, 'week-by-week balance ends where the total does');
});
test('budget A2: runs out in week 5 with $800 and no job', () => {
  const b = C.budget({ ...budgetDefaults, aid: 800, savings: 0, job: 0 });
  // hand: 800 −160 −160 −(160+60) −160 = 100 after week 4; −160 → −60 in week 5. Milestone 0: week 5, left −1,112.42.
  same(b.bals.slice(0, 5), [640, 480, 260, 100, -60]);
  assert.equal(b.shortWeek, 5);
  hand(b.left, -1780, '800 − 2,400 − 180', 0);
});
test('budget A3: 12-month lease, $4,500 aid, $1,150 rent: short in week 13', () => {
  const b = C.budget(offCampus);
  // hand: opening 4,500 + 400 − 1,150 summer rent = 3,750; rent+phone 1,210 in weeks 3, 7, 12; +150 −160 every week.
  // Replaces Milestone 0's todo ("left < $200"); today's 11-week tool showed $1,716 left.
  hand(b.opening, 3750, 'opening balance', 0);
  same(b.bals, [3740, 3730, 2510, 2500, 2490, 2480, 1260, 1250, 1240, 1230, 1220, 0, -10, -20, -30]);
  hand(b.income, 7150, '4,500 + 400 + 2,250', 0);
  hand(b.spend, 7180, '2,400 + 3,450 rent + 180 phone + 1,150 summer', 0);
  hand(b.left, -30, '7,150 − 7,180', 0);
  assert.equal(b.shortWeek, 13);                     // hand: week 12 ends at exactly $0.00, which is not short
  hand(b.safe, 143, '(7,150 − 3,450 − 180 − 1,150) ÷ 15 − 15', 0);
});
test('budget A4: winter window (12 weeks, rent in weeks 1, 6, 10)', () => {
  const b = C.budget({ ...offCampus, term: 'winter' });
  hand(b.income, 6700, '4,500 + 400 + 150 × 12', 0);
  hand(b.spend, 6700, '1,920 + 3,450 + 180 + 1,150', 0);
  same(b.bals, [2530, 2520, 2510, 2500, 2490, 1270, 1260, 1250, 1240, 20, 10, 0]);
  assert.equal(b.shortWeek, null);
});
test('budget A5: spring window (12 weeks, rent in weeks 2, 6, 11; window end assumed, F2)', () => {
  const b = C.budget({ ...offCampus, term: 'spring' });
  same(b.bals, [3740, 2520, 2510, 2500, 2490, 1270, 1260, 1250, 1240, 1230, 10, 0]);
  hand(b.left, 0, 'same totals as winter', 0);
  assert.equal(b.shortWeek, null);
});
test('budget A6: 9-month lease sets nothing aside for summer', () => {
  const b = C.budget({ ...offCampus, summer: 0 });
  hand(b.spend, 6030, '2,400 + 3,450 + 180', 0);
  hand(b.left, 1120, '7,150 − 6,030', 0);
  hand(b.safe, 219.67, '(7,150 − 3,450 − 180) ÷ 15 − 15 = 219.666… → half up');
});
test('budget A7: one-time costs come out on the aid date', () => {
  const b = C.budget({ ...offCampus, once: 380 });
  hand(b.left, -410, 'A3 − 380', 0);
  hand(b.bals[11], -380, 'week 12: 0 − 380', 0);
  assert.equal(b.shortWeek, 12);
  hand(b.safe, 117.67, '(7,150 − 3,450 − 180 − 1,150 − 380) ÷ 15 − 15 = 117.666… → half up');
});
test('budget A8: 3 weeks away in fall = the last 3 weeks, no job pay and no weekly costs', () => {
  const b = C.budget({ ...budgetDefaults, away: 3 });
  same(b.awayWeeks, [13, 14, 15]);
  hand(b.income, 4000, '1,800 + 400 + 150 × 12', 0);
  hand(b.spend, 2100, '160 × 12 + 180', 0);
  hand(b.left, 1900, '4,000 − 2,100', 0);
  same(b.bals.slice(11), [1900, 1900, 1900, 1900]);
  hand(b.safe, 303.33, '(4,000 − 180) ÷ 12 − 15 = 303.333… → half up');
  same(C.budget({ ...budgetDefaults, term: 'winter', away: 2 }).awayWeeks, [1, 2]);  // rule: winter/spring = first weeks
});
test('budget A9: $3,000 aid, no savings, no job, $1,150 rent', () => {
  const b = C.budget({ ...budgetDefaults, aid: 3000, savings: 0, job: 0, rent: 1150 });
  hand(b.left, -4180, '3,000 − 7,180', 0);
  hand(b.bals[3], 0, 'week 4 ends at $0.00', 0);
  assert.equal(b.shortWeek, 5);
});
test('budget A10: totals agree with the week-by-week balances (A1–A9)', () => {
  const cases = [budgetDefaults, { ...budgetDefaults, aid: 800, savings: 0, job: 0 }, offCampus, { ...offCampus, term: 'winter' },
    { ...offCampus, term: 'spring' }, { ...offCampus, summer: 0 }, { ...offCampus, once: 380 }, { ...budgetDefaults, away: 3 },
    { ...budgetDefaults, aid: 3000, savings: 0, job: 0, rent: 1150 }, { ...offCampus, family: 200, away: 2, term: 'winter' }];
  for (const v of cases) {
    const b = C.budget(v);
    check(b.bals[b.W - 1], b.left, 'last balance = left', 1e-9);
    check(b.income - b.spend, b.left, 'money in − money out = left', 1e-9);
  }
});
test('budget A11: no rent means nothing set aside for summer', () => {
  hand(C.budget({ ...budgetDefaults, summer: 1 }).summer, 0, 'rent $0 → summer $0', 0);
});
test('budget A12: a balance of exactly $0.00 is not short (integer cents)', () => {
  const b = C.budget({ ...offCampus, term: 'winter' });
  assert.equal(b.bals[11], 0); assert.equal(b.shortWeek, null);
  // cents survive amounts that are not exact in binary floating point
  const c = C.budget({ ...budgetDefaults, aid: 0.1, savings: 0.2, job: 0, food: 0.3, transport: 0, fun: 0, phone: 0, away: 14 });
  hand(c.left, 0, '0.10 + 0.20 − 0.30 in cents', 0);
  assert.equal(c.shortWeek, null);
});

/* ---------- Loan Cost (Milestone 1) ----------
   Expected values: acceptance test plan section D (D1–D9), re-derived by verify.py (exact fractions; bisection and closed form agree).
   EDUCATIONAL MODEL: in-school interest not capitalized, interest paid first, one disbursement a year, monthly interest.
   D2, D4, D5 and D6 are CONDITIONAL: they assume no capitalization when repayment starts (founder question F9 / expert question X1).
   If capitalization applies, the default expected values become $78.81 a month and $9,457.08 total. */
/* hand rule, written separately from calc.js: pay unpaid interest first, then principal, monthly; what's left after n months */
function paysOff(B, U, ratePct, n, m) {
  const r = ratePct / 100 / 12; let b = B, u = U;
  for (let i = 0; i < n; i++) { u += b * r; let p = m; const pu = Math.min(u, p); u -= pu; p -= pu; b -= Math.min(b, p); }
  return b + u;
}
const loan = v => C.loancost({ amt: 5500, nyr: 1, rate: 6.52, school: 4, sub: 0, ...v });
test('loan D1: one year of $5,500 unsubsidized at 6.52%, 4 years in school', () => {
  const l = loan({});
  hand(l.fee, 58.14, 'fee: 5,500 × 1.057%');
  hand(l.got, 5441.87, 'cash received: 5,500 − 58.135');
  hand(l.accrued, 1434.40, 'simple in-school interest: 5,500 × 6.52% × 4');
  assert.equal(l.term, 10);                            // hand: under $25,000 → 10 years
  hand(l.monthlyInt, 29.88, 'in-school interest per month: 5,500 × 6.52% ÷ 12');
  // Milestone 0 also checked total = m × 120. Changed in Milestone 1: total is what paying the rounded-up m costs,
  // with a smaller last payment (119 × 77.51 + 77.13), so it is checked against the schedule instead.
  check(l.total, 119 * l.m + l.last, 'total = 119 full payments + the last one', 1e-6);
});
test('loan D2 (CONDITIONAL on F9/X1): the monthly payment clears the loan (interest paid first) within the term', () => {
  // Replaces the Milestone 0 todo: that code returned $75.46, which leaves $336.19 after 120 months.
  const l = loan({});
  hand(l.exact, 77.50769, 'exact level payment (verify.py: 77.50768969…)', 1e-5);
  hand(l.m, 77.51, 'shown: rounded up to the cent', 0);
  assert.equal(l.payments, 120);
  hand(l.last, 77.13, 'final payment (verify.py: 77.1305)');
  hand(l.total, 9300.82, 'total paid (verify.py: 9,300.8205)');
  assert.ok(paysOff(5500, 1434.4, 6.52, 120, l.m) <= 0.01, `$${l.m}/mo leaves $${paysOff(5500, 1434.4, 6.52, 120, l.m).toFixed(2)}`);
  hand(paysOff(5500, 1434.4, 6.52, 120, 75.46), 336.19, 'why Milestone 0 was wrong: $75.46 for 120 months leaves this much', 0.01);
});
test('loan D3: the payment sits between pmt(principal) and pmt(principal + in-school interest)', () => {
  const l = loan({});
  hand(L.pmt(5500, 6.52, 120), 62.51, 'pmt(5,500)'); hand(L.pmt(6934.4, 6.52, 120), 78.81, 'pmt(6,934.40): the capitalized case');
  assert.ok(L.pmt(5500, 6.52, 120) <= l.exact && l.exact <= L.pmt(6934.4, 6.52, 120));
});
test('loan D4 (CONDITIONAL): $5,500 a year for 4 years', () => {
  const l = loan({ nyr: 4 });
  hand(l.accrued, 3586, '5,500 × 6.52% × (4 + 3 + 2 + 1)', 1e-6);
  hand(l.m, 288.43, 'verify.py: 288.4222 → up', 0);
});
test('loan D5 (CONDITIONAL): $28,000 borrowed moves to a 15-year term', () => {
  const l = loan({ amt: 7000, nyr: 4 });
  hand(l.borrowed, 28000, '7,000 × 4', 0);
  assert.equal(l.term, 15);                            // hand: $25,000–49,999 → 15 years
  hand(l.accrued, 4564, 'each year accrues until repayment: 7,000 × 6.52% × (4 + 3 + 2 + 1)', 1e-6);
  hand(l.m, 280.33, 'verify.py: 280.3225 → up', 0);
});
test('loan D6 (CONDITIONAL): $150,000, 10 years to repayment, 25-year term', () => {
  const l = loan({ amt: 150000, school: 10 });
  assert.equal(l.term, 25);
  hand(l.accrued, 97800, '150,000 × 6.52% × 10', 1e-6);
  hand(l.m, 1466.12, 'verify.py: 1,466.1119 → up', 0);
});
test('loan D7: subsidized loans build no interest in school', () => {
  const l = loan({ nyr: 4, sub: 1 });
  hand(l.accrued, 0, 'subsidized: no in-school interest', 0);
  hand(l.m, 250.03, 'pmt($22,000, 6.52%, 120)');
});
test('loan D8: with no in-school interest the payment is the plain amortized payment', () => {
  const l = loan({ school: 0 });
  hand(l.m, 62.51, 'pmt($5,500, 6.52%, 120)');
  assert.ok(paysOff(5500, 0, 6.52, 120, l.m) <= 0.01);
});
test('loan D9: the shown payment always repays within the term', () => {
  for (const amt of [500, 5500, 12000, 31000, 150000]) for (const school of [0, 1, 4, 6.5, 10]) for (const rate of [0, 3.5, 6.52, 9.08, 20]) for (const nyr of [1, 3, 6]) {
    const l = loan({ amt, school, rate, nyr });
    assert.ok(paysOff(l.borrowed, l.accrued, rate, l.n, l.m) <= 0.01, `${amt} × ${nyr}, ${school} yrs, ${rate}%`);
    assert.ok(l.left <= 1e-6 && l.payments <= l.n);
  }
});

/* ---------- Credit Card Payoff (Milestone 1) ----------
   Expected values: acceptance test plan section C (C1–C14), re-derived by verify.py with exact fractions.
   Estimated minimum (educational estimate): N = balance + interest; N if N ≤ $25, else max($25, 1% × N + interest), rounded up to the cent.
   Correction to the plan, recorded in docs/decision-log.md: the plan's C2 interest ($1,159.61) came from a checker loop that
   did not round each month's minimum up to the cent. Under the approved rule (rounded up), verify.py's recheck gives
   89 months / $1,159.28; the month count is unchanged. */
const card = v => C.cardpayoff({ bal: 1200, apr: 22.5, pay: 40, goal: 12, ...v });
test('card C1: $1,200 at 22.5% paying $40 a month', () => {
  const c = card({});
  // snapshot: 45-month loop (also reproduced by verify.py: 45 months, $580.16)
  snapshot(c.mine.m, 45, 'months to pay off', 0);
  snapshot(c.mine.i, 580.16, 'interest paid');
  hand(c.minFirst, 34.73, 'first estimated minimum (C3)');
  assert.equal(c.state, 'ok');
});
test('card C2: paying only the estimated minimum', () => {
  const c = card({});
  // Milestone 0 (old formula on the balance before interest): 88 months, $1,138.36.
  snapshot(c.minimum.m, 89, 'months (verify.py: 89)', 0);
  snapshot(c.minimum.i, 1159.28, 'interest (verify.py recheck with each minimum rounded up: $1,159.28)');
});
test('card C3–C6: estimated minimum', () => {
  hand(card({}).minFirst, 34.73, '22.50 interest; N 1,222.50; 12.225 + 22.50 = 34.725 → up');
  hand(card({ bal: 3000, apr: 24 }).minFirst, 90.60, '60.00 interest; N 3,060; 30.60 + 60.00', 0);
  hand(card({ bal: 100, apr: 36 }).minFirst, 25, '3.00; N 103; 1.03 + 3.00 = 4.03 < 25', 0);
  hand(card({ bal: 20 }).minFirst, 20.38, '0.375; N 20.375 ≤ 25 → the whole new balance, up to the cent', 0);
});
test('card C7: a payment below the required minimum is flagged as a missed payment', () => {
  // Replaces the Milestone 0 todo. 22.50 interest < $25 < $34.73 minimum.
  const c = card({ pay: 25 });
  assert.equal(c.belowMinimum, true); assert.equal(c.coversInterest, true); assert.equal(c.state, 'below');
  snapshot(c.mine.m, 124, 'shown only inside the warning (founder question F8); verify.py: 124 months', 0);
  snapshot(c.mine.i, 1898.82, 'verify.py: $1,898.82');
});
test('card C8: a payment that only matches the interest never pays off', () => {
  const c = card({ bal: 3000, apr: 24, pay: 60 });
  assert.equal(c.state, 'interest');                  // hand: 60 ≤ 3,000 × 2% = 60.00
  assert.equal(c.mine.m, Infinity);
});
test('card C9: the goal payment is floored at the estimated minimum', () => {
  const c = card({ goal: 60 });
  hand(c.goalRaw, 33.49, 'pmt($1,200, 22.5%, 60) = 33.4847… → up');
  hand(c.goalPay, 34.73, 'max(33.49, 34.73)', 0);
  snapshot(c.goal.m, 57, 'verify.py: 57 months', 0);
  snapshot(c.goal.i, 751.35, 'verify.py: $751.35');
});
test('card C10: the goal payment is never below the required minimum', () => {
  // Replaces the Milestone 0 todo ($100 at 36% over 60 months suggested $3.62).
  const c = C.cardpayoff({ bal: 100, apr: 36, pay: 25, goal: 60 });
  hand(c.goalPay, 25, 'max(3.62, 25.00)', 0);
  snapshot(c.goal.m, 5, 'verify.py: 5 months', 0);
  snapshot(c.goal.i, 8.20, 'verify.py: $8.20');
});
test('card C11: 12-month goal', () => {
  const c = card({});
  hand(c.goalPay, 112.61, 'pmt($1,200, 22.5%, 12) = 112.602… → up');
  snapshot(c.goal.m, 12, 'pays off in 12 months', 0);
  snapshot(c.goal.i, 151.22, 'verify.py: $151.22');
});
test('card C12: 0% APR is plain division with no interest', () => {
  const c = card({ apr: 0, pay: 100 });
  hand(c.mine.m, 12, '1,200 ÷ 100', 0);
  hand(c.mine.i, 0, 'no interest at 0%', 0);
});
test('card C13: the estimated minimum never rises while paying only the minimum', () => {
  const r = 22.5 / 1200, upC = x => Math.ceil(+(x * 100).toFixed(6)) / 100;
  let b = 1200, last = Infinity;
  while (b > 0.005) {   // rule written out here, separately from calc.js
    const i = b * r, N = b + i, m = N <= 25 ? upC(N) : upC(Math.max(25, N * 0.01 + i));
    assert.ok(m <= last + 1e-9, `minimum rose from ${last} to ${m}`); last = m; b = N - Math.min(N, m);
  }
});
test('card C14: a payment that does not cover the interest never pays off', () => {
  // hand: $1,200 × 22.5% ÷ 12 = $22.50 interest a month > $20 payment (Milestone 0 test, now also state "interest")
  const c = card({ pay: 20 });
  assert.equal(c.mine.m, Infinity); assert.equal(c.state, 'interest'); assert.equal(c.belowMinimum, true);
});

/* ---------- Paycheck ---------- */
test('paycheck: campus job, $18 × 12 h, 40 weeks: nothing withheld below the standard deduction', () => {
  const p = C.paycalc({ job: 'campus', wage: 18, hours: 12, weeks: 40 });
  hand(p.gw, 432, '18 × 12 × 2', 0);
  hand(p.annual, 8640, '18 × 12 × 40', 0);
  hand(p.net, 432, '432 × 26 = 11,232 a year < 16,600 and < CA tax after credit; UC: no SDI, student FICA exempt', 0);
  hand(p.refund, 0, 'nothing withheld, nothing owed', 0);
});
test('paycheck: off-campus job adds SDI 1.4%, Social Security 6.2%, Medicare 1.45%', () => {
  const p = C.paycalc({ job: 'off', wage: 18, hours: 12, weeks: 40 });
  hand(p.sdi, 6.05, '432 × 1.4%'); hand(p.ss, 26.78, '432 × 6.2%'); hand(p.med, 6.26, '432 × 1.45%');
  hand(p.net, 392.90, '432 − 6.048 − 26.784 − 6.264');
});
test('paycheck: full-time $25/h off campus withholds per paycheck as if paid all year', () => {
  const p = C.paycalc({ job: 'off', wage: 25, hours: 40, weeks: 52 });
  hand(p.wFed, 153.54, 'federal: fedTax(52,000) = 3,992 ÷ 26');
  hand(p.wSt, 42.04, 'California: caTax(52,000) = 1,093.08 ÷ 26');
  hand(p.refund, 0, 'a full year of checks matches the year\'s tax', 1e-6);
});
test('paycheck: part of the year → over-withheld → refund if you file', () => {
  const p = C.paycalc({ job: 'off', wage: 25, hours: 40, weeks: 20 });
  // hand: 10 checks withheld as if paid all year vs tax on the real 20,000:
  // federal 153.54×10 − (3,400×10% = 340) = 1,195.38; California 42.04×10 − (114.56 + 2,644×2% − 158 = 9.44) = 410.98
  hand(p.refund, 1606.36, 'refund: 1,195.38 + 410.98');
});
test('paycheck: gig work, low income: self-employment tax only (15.3% of 92.35%)', () => {
  const p = C.paycalc({ job: 'gig', wage: 18, hours: 12, weeks: 40 });
  hand(p.se, 1220.79, '8,640 × 92.35% × 15.3%');
  hand(p.fed, 0, 'adjusted income 8,029.60 < 16,600', 0); hand(p.ca, 0, 'below the CA deduction after the credit', 0);
  hand(p.aside, 61.04, '432 × (1,220.79 ÷ 8,640)');
  hand(p.keep, 370.96, '432 − 61.04');
  check(p.seCheck + p.fedCheck + p.caCheck, p.aside, 'per-check lines add up to the set-aside');
});
test('paycheck: gig work above the standard deduction: federal tax with the 20% QBI deduction', () => {
  const p = C.paycalc({ job: 'gig', wage: 30, hours: 30, weeks: 52 });
  // hand, IRS rules for a single filer (2027 brackets):
  //   income 30 × 30 × 52 = 46,800; SE tax = 46,800 × 92.35% × 15.3% = 6,612.63
  //   adjusted income = 46,800 − 6,612.63 ÷ 2 = 43,493.69; taxable before QBI = 43,493.69 − 16,600 = 26,893.69
  //   QBI deduction = 20% × min(QBI 43,493.69, taxable 26,893.69) = 5,378.74 → taxable 21,514.95
  //   federal = 1,280 + (21,514.95 − 12,800) × 12% = 2,325.79
  //   California (no QBI deduction): taxable 43,493.69 − 5,900 = 37,593.69 → 114.56 + 314.02 + 10,436.69 × 4% − 158 = 688.05
  hand(p.se, 6612.63, 'self-employment tax');
  hand(p.adj, 43493.69, 'adjusted income');
  hand(p.ti, 26893.69, 'taxable before the QBI deduction');
  hand(p.fed, 2325.79, 'federal income tax after the QBI deduction');
  hand(p.ca, 688.05, 'California income tax');
  hand(p.aside, 370.25, 'set-aside per 2 weeks: 1,800 × (6,612.63 + 2,325.79 + 688.05) ÷ 46,800');
  hand(p.fedCheck, 89.45, 'federal share per 2 weeks: 2,325.79 × 1,800 ÷ 46,800');
});

/* ---------- Savings Goal ---------- */
test('savings: $1,000 in 25 weeks at 0% = $40 a week', () => {
  const s = C.savegoal({ goal: 1000, have: 0, weeks: 25, apy: 0 });
  hand(s.w, 40, '1,000 ÷ 25', 0);
  hand(s.R, 45, 'round-up plan: next $5 above 40.01', 0);
  hand(s.k, 23, '45 × 22 = 990 < 1,000 ≤ 45 × 23 = 1,035', 0);
});
test('savings: $10,000 in 5 years at 4% APY', () => {
  const s = C.savegoal({ goal: 10000, have: 0, weeks: 260, apy: 4 });
  // hand: weekly rate rw = 1.04^(1/52) − 1; deposit = 10,000 × rw ÷ ((1 + rw)^260 − 1) (future value of an annuity)
  hand(s.w, 34.83, 'weekly deposit');
  hand(s.earned, 945.08, 'interest earned: 10,000 − 260 × 34.8266');
});
test('savings: already there', () => {
  assert.equal(C.savegoal({ goal: 1000, have: 1000, weeks: 10, apy: 0 }).done, true);   // hand: nothing left to save
});

/* ---------- Off-Campus Move (Milestone 1) ----------
   Expected values: acceptance test plan section B (B1–B9), re-derived by verify.py from the plan's rule:
   total = (rent + utilities + insurance) × lease months + transport × months here + housing for any months after the lease.
   Defaults: rent 1,150, utilities 90, insurance 15 (lease months cost 1,255), transport 30. */
const rentDefaults = { rent: 1150, util: 90, deposit: 1150, lease: 12, school: 9, commute: 30, ins: 15, after: 0 };
test('rent B1: 12-month lease, 9 months in Santa Cruz', () => {
  const r = C.rent(rentDefaults);
  hand(r.monthly, 1285, '1,150 + 90 + 30 + 15', 0);
  hand(r.year, 15330, '1,255 × 12 + 30 × 9 (same as Milestone 0: 1,285 × 12 − 30 × 3)', 0);
  hand(r.perSchoolMonth, 1703.33, '15,330 ÷ 9 = 1,703.333… → half up; also 1,285 + 3,765 ÷ 9');
  hand(r.empty, 3450, '1,150 × 3 (rent only, as in Milestone 0)', 0);
  hand(r.awayCost, 3765, '1,255 × 3 (rent, utilities and insurance for the 3 months away)', 0);
  hand(r.gapCost, 0, 'lease covers the whole stay', 0);
  hand(r.moveIn, 2350, 'deposit 1,150 + first month 1,150 + $50 utility setup (estimate, founder question F6)', 0);
});
test('rent B2: lease = months here (9/9)', () => {
  const r = C.rent({ ...rentDefaults, lease: 9 });
  hand(r.perSchoolMonth, 1285, '(1,255 × 9 + 30 × 9) ÷ 9 = 11,565 ÷ 9', 0);
  hand(r.awayCost, 0, 'no months away', 0); hand(r.gapCost, 0, 'no gap', 0);
});
test('rent B3: full year (12/12)', () => {
  hand(C.rent({ ...rentDefaults, school: 12 }).perSchoolMonth, 1285, '(15,060 + 360) ÷ 12', 0);
});
test('rent B4: one month away (10/9)', () => {
  const r = C.rent({ ...rentDefaults, lease: 10 });
  hand(r.perSchoolMonth, 1424.44, '(12,550 + 270) ÷ 9 = 1,424.444… → half up');
  hand(r.awayCost, 1255, '1,255 × 1', 0);
  hand(r.empty, 1150, 'rent only', 0);
});
test('rent B5: 9-month lease, 12 months here: the 3-month gap is priced, not free', () => {
  const r = C.rent({ ...rentDefaults, lease: 9, school: 12 });
  // Milestone 0 code showed 963.75 (1,285 × 9 ÷ 12): the 3 gap months counted as $0.
  hand(r.perSchoolMonth, 1285, '(11,295 + 360 + 3,765) ÷ 12 = 15,420 ÷ 12', 0);
  assert.equal(r.gapMonths, 3); hand(r.gapCost, 3765, '1,255 × 3', 0);
});
test('rent B6: a lease shorter than your time in town never shows a cost below the rent (6/12)', () => {
  // Replaces the Milestone 0 todo (that code showed 642.50).
  const r = C.rent({ ...rentDefaults, lease: 6, school: 12 });
  hand(r.perSchoolMonth, 1285, '(7,530 + 360 + 7,530) ÷ 12', 0);
  assert.equal(r.gapMonths, 6); hand(r.gapCost, 7530, '1,255 × 6', 0);
  assert.ok(r.perSchoolMonth >= 1150);
});
test('rent B7: deposit warnings at more than 1× and 2× the rent', () => {
  const r = C.rent({ ...rentDefaults, rent: 1000, deposit: 2600 });
  assert.equal(r.depOver, true); assert.equal(r.depHigh, true);     // hand: 2,600 > 2 × 1,000
  assert.equal(C.rent({ ...rentDefaults, rent: 1000, deposit: 1000 }).depHigh, false);
});
test('rent B8: never understated: whenever the lease is shorter, per month ≥ rent + utilities + insurance + transport', () => {
  for (let S = 9; S <= 12; S++) for (let L = 6; L < S; L++)
    assert.ok(C.rent({ ...rentDefaults, lease: L, school: S }).perSchoolMonth >= 1285, `lease ${L}, here ${S}`);
});
test('rent B9: a different rent after the lease ($1,400) is used for the gap months', () => {
  const r = C.rent({ ...rentDefaults, lease: 6, school: 12, after: 1400 });
  hand(r.gapCost, 9030, '(1,400 + 90 + 15) × 6', 0);
  hand(r.perSchoolMonth, 1410, '(7,530 + 360 + 9,030) ÷ 12 = 16,920 ÷ 12', 0);
});
