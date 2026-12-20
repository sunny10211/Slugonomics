# Slugonomics: financial accuracy and teaching-quality audit

Auditor: Financial Education Specialist · Date: 2026-12-20 · Scope: `index.html` (constants, 6 calculators, PATHS, CHECK, HC/SIT, SRC, DEC_YEAR), `assets/videos-data.js` + `video/episodes/*.str.js`, `assets/campus-updates.js`, `assets/paths-i18n.js`, games (`slug-college.html`, `college-sim.html`, `slug-life.html`, `on-hold.html` + `assets/on-hold/*.js`).

Method: I pulled lines 1404-1415 and 1513-1661 of `index.html` into a Node module, unchanged. I ran every `calc()` with typical and edge inputs and compared the results with independent re-implementations. Scripts are in `/tmp/audit/finance-scratch/` (`load.js`, `t1.js`, `t2.js`, `t3.js`, `i18n.js`). I checked figures against official pages on 2026-12-20.

Labels: **Verified problem** = reproduced in code or contradicted by an official source. **Potential problem** = likely wrong or misleading, but it depends on a rule or detail I couldn't fully confirm. **Recommendation** = an improvement, not an error.

---

## Summary

- **All the headline figures check out.** Each one matches its official source: 6.52% loan rate, 1.057% fee, $16,600 standard deduction and 2027 brackets, CA 2026 schedule/$5,900/$158, SDI 1.4%, $17.40 minimum wage, $7,395 Pell, UCSC 2026-27 costs, SHIP $4,209, CalFresh $306/$2,660, LendingTree 24.00%/22.54%, AB 12 deposit cap, Tiered Standard tiers. The Sources page is a real strength.
- **Paycheck withholding is honest.** The tool annualizes the paycheck and applies the standard deduction and brackets. That is mathematically identical to the IRS Pub 15-T 2027 percentage method for a 2020+ W-4, single, no adjustments ($8,600 line-1g adjustment + $8,000 zero-bracket = $16,600). The "payroll pretends every check lasts all year" explanation is accurate.
- **The most consequential error is in the Quarter Budget.** It charges monthly rent for only 2.54 months per 11-week quarter (`index.html:1522`). A student on a 12-month lease has to cover about 4 months of rent from each quarterly refund (3 if they sublet summer). On realistic inputs the tool shows a $1,700 surplus when the real result is about $40. The site's own budget video uses 3 months of rent ($3,150).
- **Student FICA is overstated.** The paycheck tool and home-page stub treat UC campus jobs as always exempt from Social Security and Medicare, even at 52 weeks a year. Under the UCOP guidelines, students not enrolled at least half-time (usually summer) have **7.5% DCP Safe Harbor + 1.45% Medicare** taken out.
- **Every game normalizes illegal credit-card tabling.** The "free hoodie / T-shirt for a credit card at Quarry Plaza / outside the Bay Tree Bookstore" scene appears in four places. Federal law (12 CFR 1026.57(c), CARD Act) bans offering students tangible items to apply on or near campus. This is a missed teaching moment.
- **Loan math is correct and up to date with the 2025 law.** It uses simple interest, separates subsidized and unsubsidized loans, deducts the fee, keeps unpaid interest uncapitalized, uses Tiered Standard terms, and mentions RAP. Two pieces of content contradict that model: the aid video and Slug Life say unpaid interest "is added to the loan". Other OBBBA changes are missing: Parent PLUS caps, the end of hardship and unemployment deferment in July 2027, and less-than-full-time proration.
- **The games run on stale or simplified numbers.** These include a $16.90 minimum wage, 1.3% SDI, CA 2025 standard deduction and credit, and a flat 8% withholding with 90% refunded (which implies FICA comes back). Slug College also reports a missed card payment to the bureaus immediately. These contradict the main site.
- **Biggest content gaps:** taxable scholarship/grant income (common for UCSC aid-refund recipients), AOTC/CalEITC, international (F-1) student taxes and work, card debt payoff (the checkup sends "I carry a balance" to the *first-card* path), Parent PLUS and RAP detail, SHIP waivers and Medi-Cal, and investing basics/Roth IRA.

---

## Calculator-by-calculator review

### 1. Quarter Budget (`budget`, index.html:1516-1540)

**Formula:** W=11 weeks, months=W/4.33=2.54. Income = aid + savings + job×11 + family×2.54. Weekly spending = food + transport + fun + (rent + phone)/4.33. The tool runs a weekly balance, finds the first week it goes negative, and computes a break-even food+fun amount = (income − (rent+phone)×2.54)/11 − transport.

**Arithmetic: correct.** Defaults reproduce: weekly spend $174, ending balance $1,938, break-even $321. Running the balance week by week matches the closed-form result.

| # | Finding | Label | Severity | Evidence |
|---|---|---|---|---|
| B1 | Rent is charged for 2.54 months per quarter. Off-campus students on the usual 12-month Santa Cruz lease have to fund 12 months of rent from 3 refunds (4 months each), or 3 months each if summer is sublet. The tool undercounts rent by 15-36%. The field label "Rent per month (0 if it's in your aid)" makes this look precise. | Verified problem | **High** | aid=$4,500, rent=$1,150, other defaults: the tool says **$1,716 left**. With 3 months of rent: $1,187. With 4 months: **$37**. The site's own budget video (`video/episodes/budget.str.js`, "Rent alone takes $3,150") uses 3 × $1,050. |
| B2 | The "11 weeks" framing (also `DEC_YEAR` key "11", video #9, `b_q11`) understates how long a refund has to last. The gap between disbursements runs from the fall refund (mid-Sept) to the winter refund (Dec 28, per `campus-updates.js`), about 14-15 weeks. Spring aid has to carry into summer. Winter break food and rent aren't covered. | Potential problem | Medium | campus-updates.js: winter aid Dec 28. Dining is closed Dec 12-Jan 1. |
| B3 | Family help is spread as family/4.33 per week, while rent is treated as a weekly cost. Real rent is due in a lump on the 1st, so a student can be short in week 1 even if the quarter balances. The chart smooths this away. | Recommendation | Low | Code at :1523. |
| B4 | No input for one-time quarterly costs (books, $1,212/yr in the UCSC budget, plus SHIP if billed, and parking). The video adds a $200 buffer; the tool doesn't. | Recommendation | Low | |
| B5 | Edge: all zeros produces "Lasts all 11 weeks… $0 left over", a green verdict. This is harmless. | — | Low | t1.js |

**Fix:** add a "months of rent this aid must cover" input (default 4 off-campus / 0 on-campus), or a "lease months ÷ 3" rule, and a one-time-costs field.

### 2. Loan Cost (`loancost`, :1541-1561, `tierTerm` :1657, `loanPay` :1659)

**Formula:** borrowed = amt × N years. Fee = borrowed × 1.057%. Cash received = borrowed − fee. Unsubsidized accrual = Σ_k amt × rate × max(0, school − k), which is simple interest, so the tool *does* distinguish subsidized from unsubsidized. The term comes from Tiered Standard on the borrowed principal. Unpaid in-school interest sits beside principal, is paid first, and doesn't compound. A binary search finds the level payment.

**Arithmetic: correct.** Independent checks: default $5,500 / 4 yrs unsub → accrued $1,434, $75/mo for 10 yrs, total $9,055, ratio $1.66. Capitalized-interest version: $9,457. pmt($10k, 6.52%, 120) = $113.65 ✓. Non-capitalization at first repayment matches the servicer's own list of capitalization events (mohela.studentaid.gov: only after deferment on unsubsidized loans and on leaving IBR). The Tiered Standard tiers (<$25k 10y, <$50k 15y, <$100k 20y, else 25y, based on principal at entering repayment) match mass.gov. The PATHS aid-decision claim "extra $1,400 costs roughly $2,400" checks out ($2,368 at 4 yrs, $2,421 at 4.5 yrs).

| # | Finding | Label | Severity | Evidence |
|---|---|---|---|---|
| L1 | The tool assumes the same amount every year. The real dependent limits climb ($5,500/$6,500/$7,500/$7,500 = $27,000), which crosses the $25k tier into a **15-year** term. A student who enters "$6,750 × 4" sees the right tier, but the default of 1 year at $5,500 hides the tier change typical 4-year borrowers hit. | Recommendation | Medium | tierTerm(27000)=15 |
| L2 | The default `school`=4 for a single freshman loan is labeled "school + 6-month grace", which implies 4.5. The default understates accrual by about $179. | Potential problem | Low | 5500×6.52%×0.5 |
| L3 | No cap: amt up to $150,000/yr × 6 with "Subsidized: yes". The aggregate subsidized limit is $23,000 and the dependent aggregate is $31,000. Unrealistic combinations give confident numbers ($900k borrowed → $19,607/mo). | Potential problem | Low | t1.js last loancost case |
| L4 | The tier uses only the loans entered here. The real tier counts *all* outstanding Direct Loan principal, and borrowing any loan after 7/1/2026 moves older loans onto Tiered Standard too (mass.gov). Worth one sentence. | Recommendation | Low | |
| L5 | `l_each` ("each extra $1,000 adds about X") is linear and ignores tier jumps. Near $25k, $1,000 more can add 5 years of payments. | Recommendation | Low | |
| L6 | Content conflict: the aid video (`aid.str.js` ln_uns_note: "Unpaid interest is added to the loan") and the Slug Life lesson (`slug-life.html:1136`, "gets added to what you owe") say capitalization happens. The calculator's comment (:1658) says it doesn't. Students will see contradictory messages. | Verified problem (inconsistency) | Medium | See the servicer list above. |

### 3. Credit Card Payoff (`cardpayoff`, :1562-1580)

**Formula:** monthly compounding (APR/12). Each month interest is added, then the payment is subtracted. "Never" if payment ≤ interest. The minimum rule is max($25, 1% × b + r × b), where b already includes this month's interest. The goal payment is the annuity pmt rounded up to the cent.

**Arithmetic: correct for its model.** Default $1,200 / 22.5% / $40 → 45 months, $580 interest. My daily-compounding version gives 45 months, $589 (+$9). The minimum-only path gives 7.3 yrs / $1,138. The standard "1% of statement balance + interest charged" rule gives $1,171. The credit video's own model ($1,000, 22.54%) reproduces exactly: 71 months, $799 ✓.

| # | Finding | Label | Severity | Evidence |
|---|---|---|---|---|
| C1 | A user payment below the card's required minimum is treated as a legal plan. In reality it's a missed payment (late fee, reported once 30+ days late). | Verified problem | Medium | bal $1,200, pay $25: required minimum ≈ $35, but the tool shows "10.3 yrs, $1,899 interest" with no warning. |
| C2 | The goal payment can fall below any real minimum, so the "good" plan costs more interest than "minimum only". | Verified problem | Low | bal $100, APR 36%, goal 60 mo: "pay $3.62/mo", $116 interest. Minimum-only: 5 months, $8. |
| C3 | The minimum rule is slightly different from the credit video's rule (1% of post-interest balance plus interest on the post-interest balance). Defaults differ by about $33. | Potential problem | Low | t3.js |
| C4 | Monthly instead of daily compounding understates interest about 1-1.5%. That's fine for teaching; worth noting "estimate". | Recommendation | Low | |
| C5 | Edge: $50,000 at 36% with minimum only takes 36.3 yrs. The 600-month cap isn't hit for these field ranges, so no truncation bug. | — | — | |

### 4. Paycheck (`paycalc`, :1581-1620) and home stub (`stubHTML`, :1866)

**Withholding method:** gross × 26 is annualized, the 2027 standard deduction and brackets are applied, and the result is divided by 26. **This equals the IRS Pub 15-T 2027 annual percentage method** for a 2020+ W-4, single, Step 2 unchecked, no Step 3/4 entries. Pub 15-T line 1g subtracts $8,600, and the Single standard table has 0% up to $8,000, then 10% to $20,800, 12% to $60,025… So the zero band totals $16,600 and the bracket widths match `FED_BR` (verified against irs.gov p15t--2027.pdf). The label "Payroll withholds as if every paycheck lasts all year" is honest. CA withholding uses the FTB liability formula (std $5,900, credit $158) on annualized pay. That's an approximation of EDD Method B: EDD uses a low-income exemption table and DE 4 allowances.

**Refund:** (withholding × periods) − tax on actual annual pay, for federal and CA. The logic is correct. Test: off-campus $25/h × 40 h × 12 summer weeks → withheld $153.54 fed / $42.04 CA per check, estimated refund $1,173. That's correct for a student with no other income.

**Gig:** SE tax = 15.3% × 92.35% (≥$400 threshold ✓). AGI = gross − ½SE. QBI deduction = 20% × min(QBI, taxable income) ✓ (QBI made permanent in 2025). CA tax on AGI with no QBI ✓ (CA doesn't conform to QBI). Default $432 biweekly → set aside $61.04, $1,221/yr. The $1,000 quarterly-estimates line is correct federally.

| # | Finding | Label | Severity | Evidence |
|---|---|---|---|---|
| P1 | Campus jobs are always exempt from SS/Medicare (`campus?0`), even for weeks = 52. Per UCOP Student FICA Guidelines, the exception needs ≥6 units (undergrad) and <80% time. Summer work without summer-session units (4 units at UCSB, 3 at Berkeley) is **not exempt**. Non-exempt UC students contribute **7.5% to DCP Safe Harbor + 1.45% Medicare**, not 6.2% SS. The hint "while you're enrolled at least half-time" is correct, but the math ignores it. | Verified problem | Medium | $18 × 12 h biweekly = $432 → $38.66/check actually deducted in non-enrolled summer weeks. Sources: ucop.edu student-fica-guidelines.pdf; controller.berkeley.edu DCP-Safe Harbor page. |
| P2 | Off-campus SS shown as 6.2% is correct. CA SDI 1.4%, no cap ✓. UC not in SDI ✓ (UCnet: "UC doesn't participate in California State Disability Insurance"). | — | — | |
| P3 | No W-4 "exempt" option. Many students claim exempt, so withholding = $0 and the "refund" lesson flips. No DE 4 handling: EDD's default when no DE 4 is filed can differ from the 1-allowance $158 credit assumed here. | Recommendation / Potential problem | Low | Needs EDD/CPA confirmation (see expert list). |
| P4 | Dependents: the refund estimate assumes the full $16,600 standard deduction. For a dependent with wages only, the deduction is earned income + $450 (capped at the full amount), so the result is the same for wage-only students ✓. CA: a dependent generally can't take the $158 personal credit, a small overstatement of CA refund. | Potential problem | Low | CPA to confirm |
| P5 | Gig: "Paid every two weeks" and "assumes no expenses" while telling students to track miles. The 2027 IRS mileage rate isn't used. The California $500 estimated-tax threshold isn't mentioned. | Recommendation | Low | |
| P6 | Refund text ignores refundable credits (CalEITC/YCTC, AOTC refundable part), which can be larger than withholding for low earners. | Recommendation | Medium | |
| P7 | Rule-of-thumb inconsistency: SIT says gig workers set aside "about 20%", Slug College says 15% (`slug-college.html:2381`), the gig event uses 20%, and the tool computes 14-17% for typical students. | Verified problem (inconsistency) | Low | |

### 5. Savings Goal (`savegoal`, :1621-1640)

**Formula:** weekly rate from APY, future value of an ordinary annuity (end-of-week deposits), round-up-to-$5 simulation. **Correct.** $10,000 over 260 weeks at 4% → $34.83/wk, $945 interest ✓. Default $1,000/25 wks = $40 ✓, matching the PATHS "habit" claim of $40 × 25 weeks.

No errors. Recommendation: the index-fund note (`sg_long`) appears only at ≥260 weeks. Consider linking to a real investing/Roth IRA lesson (missing topic).

### 6. Off-Campus Move (`rent`, :1641-1655)

**Formula:** monthly = rent + utilities + commute + insurance. Lease-year total excludes commute in empty months. True monthly cost = total ÷ months in town. Move-in = deposit + first month + $50 utility setup. Deposit warnings at >1× and >2× rent.

**Correct for normal inputs.** Default: $1,703 true cost vs $1,150 listed, $3,450 for empty summer months, $2,350 move-in. The AB 12 cap is correctly described (1 month; 2 months for small landlords that are natural persons/LLCs of natural persons with ≤2 properties and ≤4 units; furnished or not) per sf.gov.

| # | Finding | Label | Severity | Evidence |
|---|---|---|---|---|
| R1 | Unexplained $50 utility-setup constant in move-in cash (:1646). | Potential problem | Low | |
| R2 | If months in town > lease months, the "true cost" drops below the rent. | Verified problem (edge) | Low | lease 9, school 12 → $964 < $1,150 |
| R3 | "Rent for months you're not here" excludes utilities and insurance, which *are* in the lease-year total. Slightly inconsistent. | Recommendation | Low | |
| R4 | No line for application/screening fees (CA caps these, adjusted annually) or holding deposits. The video (`rent1`) uses $2,815 move-in, which implies extra fees. | Recommendation | Low | |

### Cross-checks

- `fedTax`/`caTax`/`brTax` produce correct bracket arithmetic (fedTax(56,600) = $4,544 ✓; caTax(30,000) = $209.44 ✓).
- Translations: every number in `paths-i18n.js` (es/ko/zh) appears in the English PATHS, and the key figures (6.52, 1.057, $58, 16,100, 16,600, 1.4, 7.65, 27.99, $1,820, $164, $2,400, $2,300) are present in all three. No mismatches found (`i18n.js`).

---

## Figure verification

| Figure (site) | Where | Status | Source |
|---|---|---|---|
| 6.52% undergrad Direct Loan, 2026-27 | index.html:1404 | VERIFIED | https://fsapartners.ed.gov/knowledge-center/library/electronic-announcements/2026-06-04/interest-rates-federal-direct-loans-first-disbursed-between-july-1-2026-and-june-30-2027 |
| 1.057% origination fee (10/1/2026-10/1/2027) | :1405 | VERIFIED (PLUS 4.228%) | https://fsapartners.ed.gov/knowledge-center/library/electronic-announcements/2026-05-13/fy27-sequester-required-changes-title-iv-student-aid-programs |
| $16,600 std deduction 2027; brackets 12,800/52,025/109,125/208,325/264,550/661,375; Rev. Proc. 2026-35 | :1406, :1410 | VERIFIED | https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts |
| Withholding method = Pub 15-T percentage method | :1606 | VERIFIED equivalent ($8,600 + $8,000 zero band) | https://www.irs.gov/pub/irs-prior/p15t--2027.pdf |
| $16,100 std deduction 2026 | PATHS, SRC | COULD NOT VERIFY directly this session (consistent with memory and the IRS 2027 release framing) | — |
| CA 2026 brackets 11,456…768,213; std $5,900; credit $158 | :1407, :1411 | VERIFIED | https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html |
| CA SDI 1.4% 2027 (1.3% 2026), no wage cap | :1408 | VERIFIED | https://edd.ca.gov/en/Payroll_taxes/Rates_and_withholding |
| UC doesn't participate in SDI | :1408, SRC | VERIFIED | https://ucnet.universityofcalifornia.edu/benefits/understanding-your-benefits/roadmaps/applying-for-disability/ |
| CA minimum wage $17.40 from 1/1/2027 | :1409 | VERIFIED | https://dir.ca.gov/DIRNews/2026/2026-66.html |
| UC student FICA: 6 units undergrad, 4 in summer (UCSB) | SRC | VERIFIED (summer units vary by campus: Berkeley 3) | https://bfs.ucsb.edu/payroll/fica-exception-rules ; https://www.ucop.edu/accounting-manual/_files/student-fica-guidelines.pdf |
| Pell max $7,395 (2026-27) | SRC, games | VERIFIED | https://fsapartners.ed.gov/knowledge-center/library/dear-colleague-letters/2026-01-30/2026-27-federal-pell-grant-maximum-and-minimum-award-amounts |
| Tiered Standard 10/15/20/25 yrs at $25k/$50k/$100k | :1657 | VERIFIED | https://www.mass.gov/info-details/the-new-tiered-standard-plan |
| Unpaid interest not capitalized at repayment start | :1658 | VERIFIED (servicer lists only post-deferment unsubsidized and leaving IBR) | https://mohela.studentaid.gov/DL/resourceCenter/StudentLoanInterest.aspx |
| Dependent loan limits $5,500/$6,500/$7,500; subsidized $3,500/$4,500/$5,500; OBBBA leaves undergrad limits unchanged | SRC, hint | VERIFIED (no change per NIU summary of OBBBA) | https://www.niu.edu/financial-aid/help/federal-aid-changes/index.shtml |
| UCSC 2026-27: fees $17,439; housing $15,120; food $6,837; SHIP $4,209; nonresident $39,270 | SRC, games | VERIFIED (on-campus CA-resident total $48,537; off-campus housing $15,614, food $5,947) | https://financialaid.ucsc.edu/cost-to-attend/undergraduate-costs.html |
| CalFresh max $306; gross limit $2,660 (FFY2027, 1 person) | SRC | VERIFIED | https://cdss.ca.gov/portals/9/calfreshoutreach/220000_English_Income_Inserts_FFY2027.pdf |
| CalFresh: UC/CSU/CCC undergrads half-time+ meet the student exemption from 6/1/2026 | slug-college.html:788 | VERIFIED | https://stgenssa.sccgov.org/debs/program_handbooks/calfresh/assets/CalFresh/Updates/2026/CalFresh_Update_2026-09.htm |
| Card APR 24.00% new offers, 22.54% student (Dec 2026) | SRC, DEC_YEAR | VERIFIED (market average) | https://www.lendingtree.com/credit-cards/study/average-credit-card-interest-rate-in-america/ |
| CA deposit cap 1 month (2 for small landlords) since 7/1/2024 | rent tool, videos | VERIFIED | https://www.sf.gov/news/security-deposit-laws-are-changing-july-1-2024 |
| 21-day deposit return; receipts for deductions over $125 | SRC, rent3 video | VERIFIED | https://selfhelp.courts.ca.gov/guide-security-deposits-california?locale=en |
| Cal Grant/priority deadline March 2 | SRC, campus-updates | VERIFIED (CSAC page shows March 2; no 2027-28-specific date shown) | https://www.csac.ca.gov/cal-grants |
| UCSC SAP: 2.0 cumulative GPA, pass 12 credits/quarter full-time, 180 credits in 4 yrs | slug-college lesson `gradesaid` | VERIFIED | https://financialaid.ucsc.edu/financial-aid-policies/undergraduate-sap.html |
| CARD Act: no tangible gifts to students on or near campus | (contradicts game scenes) | VERIFIED rule | https://www.law.cornell.edu/cfr/text/12/1026.57 |
| Fed G.19 22.36% APR on accounts assessed interest, Q3 2026 (On Hold) | calls.js | COULD NOT VERIFY (not fetched) | — |
| Avg savings 0.58% APY, HYSA ~4%, overdraft fee $26.77 (Bankrate) | banking video | COULD NOT VERIFY | — |
| Qualified tips deduction up to $25,000, 2025-2028 | paycheck video | COULD NOT VERIFY this session (consistent with the 2025 law as I understand it; CA conformity not stated) | — |
| Medi-Cal 138% FPL ≈ $1,836/mo (2026) | slug-college about | COULD NOT VERIFY | — |
| Winter aid Dec 28; campus closure Dec 24-Jan 3; winter classes Jan 4 | campus-updates.js | COULD NOT VERIFY (outside this audit's finance-figure scope) | — |

No figure on the main site was contradicted by an official source.

---

## Content and teaching quality

**Strengths**
- **The structure is good.** Each of the 6 decisions runs Guess → Learn → Run the numbers → Decide → Plan, so students commit to a guess and a choice before seeing feedback. Decide options are graded good/meh/bad with reasons, and the "meh" options are realistic trade-offs (extra work hours, a credit card bridge). That's better than read-only content.
- **Examples are specific to UCSC.** They use the quarter system, Quarry Plaza, the Hahn offices, real pantries, Tenant Sanctuary, and Slug Support. The Campus Help "what to bring / what to say" scripts are excellent and rare in financial-literacy material.
- **Numbers are internally consistent.** The aid path's $58 fee and $2,400 extra cost, the habit path's $1,820 and $40 × 25 weeks, the credit video's $28.78 minimum and 71 months/$799, and the paycheck video's $522 → $474.76 (9.05%) all recompute exactly.
- **Explanations are accurate on the subtle points.** Subsidized vs unsubsidized, statement vs minimum balance, prior-prior-year FAFSA, and that schools' special-circumstance decisions can't be appealed to ED. "Not required to file ≠ not worth filing", the overdraft opt-in rule, and "free weekly credit reports" are also right.
- Translations carry the same numbers.

**Problems and recommendations**

| # | Finding | Label | Severity | Location |
|---|---|---|---|---|
| T1 | The "free hoodie/T-shirt for signing up at a campus table" scenario is presented as a normal choice in **index PATHS credit decide (:1736), college-sim.html:919-921, slug-college.html:722, and slug-life.html:987**. 12 CFR 1026.57(c) prohibits it. Each should say this is illegal near campus, and that students can report it to the CFPB. | Verified problem (teaching) | Medium | listed |
| T2 | The checkup routes "Yes, and I carry a balance" to the `credit` path, "Get my first credit card". There's no path for paying down existing card debt (avalanche/snowball, hardship plans, balance-transfer fees). | Verified problem (routing) | Medium | index.html:2004 |
| T3 | The paycheck gut-check says "With $6,000 in income you're well under the standard deduction". This ignores **taxable scholarship/grant income**. Pell, Cal Grant, or UC grants spent on housing and food (i.e., the refund this site budgets around) are taxable. A student with a $6,000 job plus a $10,000 refund may have a filing requirement and owe tax. This is the most important missing tax concept for this audience. | Potential problem | Medium-High | :1748, taxes video |
| T4 | The quarter gut-check says "a 10-week quarter", and the answer then switches to 11 weeks. | Verified problem (wording) | Low | :1785 |
| T5 | The utilization "under 30%" rule is taught as a target. Fine as a rule of thumb, but "lower is better; 0-10% is best, and only the statement balance counts" would be more accurate. | Recommendation | Low | :1733, credit video |
| T6 | The credit decide fb says a card has "no grace period while in school". Cards *do* have a purchase grace period (the site's own video says at least 21 days). The intended point is "no in-school deferment like federal loans". | Verified problem (wording) | Low | :1720 |
| T7 | "You lose the $280 you're owed back" if you don't file. Refund claims are allowed for 3 years. Teach "you have 3 years, but don't wait". | Potential problem | Low | :1748 |
| T8 | No path covers taxes as a full decision (refunds, 1098-T, AOTC, dependency). The taxes video covers some of it. Calculators can't model scholarship income. | Recommendation | Medium | |
| T9 | The tips-deduction note (paycheck video) doesn't say California still taxes tips. | Potential problem | Low | paycheck.str.js k_tip |
| T10 | Medi-Cal, SHIP waiver, and OBBBA Medicaid work requirements (half-time students generally comply) aren't covered on the main site. SHIP is $4,209/yr, the fourth-largest line in the UCSC budget. | Recommendation | Medium | |

---

## Missing topics (ranked by impact for UCSC students)

1. **Taxable scholarship and grant income, plus AOTC and CalEITC.** This is where refund-receiving students most often go wrong: filing requirements, the AOTC ($2,500, partly refundable) vs claiming as a dependent, and CalEITC/YCTC for low earners 18+. The 1098-T is mentioned but not explained.
2. **Federal loan changes under the 2025 law (OBBBA).** The site covers Tiered Standard and RAP in one sentence each. Missing:
   - Parent PLUS caps for new borrowers from 7/1/2026: $20k/yr, $65k lifetime per student, with no RAP for parents.
   - End of economic-hardship and unemployment deferments from 7/1/2027, and the forbearance limit (9 months in 24) for loans made on or after 7/1/2027.
   - Less-than-full-time loan proration.
   - The RAP formula (1-10% of AGI, $10 minimum, $50/dependent), as already coded in `college-sim.html:406`.
   - Moving existing IDR borrowers to RAP by 6/30/2028.
   - Pell ineligibility when the SAI is ≥ 2× the max Pell.
   
   Source: https://www.niu.edu/financial-aid/help/federal-aid-changes/index.shtml
3. **Paying off existing card debt and collections.** See T2.
4. **International (F-1) students.** Nonresident alien tax status, FICA exemption, no standard deduction (with treaty exceptions), Form 8843, 20 hr/week on-campus work limits. Nonresident tuition is listed but nothing else for these students.
5. **Health insurance:** SHIP cost and waiver, Medi-Cal eligibility, and 2026-27 Medi-Cal changes.
6. **SAP and aid appeals on the main site.** Covered only inside Slug College and the On Hold game. The Campus Help aid card mentions special-circumstance appeals but not SAP.
7. **Investing basics and Roth IRA with earned income.** Only one sentence (`sg_long`) and a "compound growth" bullet.
8. **Work-study mechanics.** Earnings excluded from the next FAFSA; paid biweekly, not upfront. Mentioned briefly.
9. **Private loans vs federal.** Only "Private loans vary".
10. **Subscriptions/BNPL as recurring debt, and scams beyond bank impersonation** (fake scholarship fees, rental listing scams, check overpayment job scams). These are partly in games and SIT.
11. **Banking:** present in the video. No calculator or path.

Already covered well: FAFSA/CA Dream Act renewal, work-study basics, credit reports and freezes, emergency fund, renters' rights and deposits, BNPL (quarter decide), CalFresh.

---

## Items needing human expert verification

**UCSC Financial Aid / Payroll**
1. UCSC-specific student FICA rules in summer (units required) and whether DCP Safe Harbor applies to UCSC student employees. The site cites UCSB.
2. Actual disbursement timing (fall/winter/spring refund dates) and whether "11 weeks" or "until next refund" is the right budgeting frame.
3. Whether OBBBA less-than-full-time loan proration applies to UCSC undergrads in 2026-27, and how.
4. The aid decide scenario ($9,800 grants / $3,500 subsidized / $2,000 unsubsidized), to confirm it's realistic for UCSC packaging.
5. Whether "SlugCents runs free tax help each spring" (`slug-college.html:640`) is true (VITA).

**CPA / EA**

6. Taxable scholarship income guidance and the AOTC/dependency interaction, before adding content.
7. CA withholding: EDD Method B low-income exemption and the default when no DE 4 is filed, compared with the FTB-liability approximation at :1606.
8. CA personal exemption credit for taxpayers who can be claimed as dependents (affects the refund estimate).
9. CalEITC/YCTC eligibility for full-time students who are or aren't claimed as dependents.
10. California conformity to the federal tips and overtime deductions.

**Housing attorney (Tenant Sanctuary)**

11. The $50 utility-setup assumption and whether to model the CA application-fee cap.

---

## Game financial models

| Game | Model | Verdict | Issues |
|---|---|---|---|
| **Slug College** (`slug-college.html`) | Card: 24.99% APR, monthly interest, minimum = max($25, 1% + last interest). Loans: separate subsidized/unsubsidized, 6.52% simple accrual on unsubsidized principal only (no compounding ✓), subsidized limits by year ✓, 1.057% fee ✓. Credit score: 650 base + history + on-time − utilization/late penalties. CalFresh: FFY2027 constants ✓, LPIE rule ✓. SAP 2.0/12 credits ✓. | Mostly sound | **(a) Verified problem, Medium:** taxes are a flat `TAX=0.08` on all W-2 jobs (:1304), and the `taxes` event refunds 90% of it (:631-642). Campus student jobs below the standard deduction actually have ≈$0 withheld (as the site's paycheck video teaches). Off-campus FICA (7.65%) is never refunded, so the game teaches that payroll taxes come back. **(b) Verified problem, Medium:** "Skip this month" adds a late mark at once and says "it was reported to the credit bureaus" (:693). Reporting happens only once a payment is 30+ days late; `college-sim.html:1197` gets this right. **(c) Potential problem, Low:** a score appears the moment a card opens (base 650+). FICO needs about 6 months of history. **(d) Stale, Low:** minimum wage $16.90, SDI 1.3% (:2300-2302, JOBS retail `sdi:0.013`) during a Sept 2026-Aug 2027 year; 2027 values are $17.40 and 1.4%. **(e) Low:** the grace-period payment uses pmt(balance incl. interest, 120 months) (:1001, :2179). This capitalizes interest and ignores Tiered Standard (15 yrs for ≥$25k). **(f) Low:** the `LOAN_FEE` comment says "Oct 1 2020 – Oct 1 2027" (:1305). |
| **College Sim** (`college-sim.html`) | Card 27.99%, minimum = max($25, 1% + interest) ✓, late fee "up to $40" ✓. RAP formula (:406) ✓. Tiered years. Student FICA quiz ✓. | Good | **Stale, Low-Medium:** `FED_STD=16100`, `SDI_R=0.013`, `CA_STD=5706`, `CA_CREDIT=153` (:392, :404). The CA values are **2025** figures, while the main site uses 2026 ($5,900/$158). `tieredYears` uses `<=` (:409), so exactly $25,000 → 10 years. Statute and mass.gov: $25,000 → 15 years. "$400 carried a year at 27.99% ≈ $112" ignores compounding (≈$127). Hoodie table: see T1. |
| **Slug Life** (`slug-life.html`) | Annual turns; card interest = balance × 24.99% once a year. Tax brackets are rough effective rates (8%-35%). Investments 5% ± 15%. 6.3% mortgage. | Acceptable for a life sim | "Interest… gets added to what you owe" (:1136) conflicts with the non-capitalization model (L6). `MINWAGE=16.90` (:491) is stale. The "$20,000 over 10 yrs ≈ $7,300 interest" quiz checks out ($7,276). The "$5,000 card ≈ $1,250/yr" lesson checks out. The 5% nominal mean equity return is conservative; label it as an assumption. |
| **On Hold** (`on-hold.html`, `assets/on-hold/calls.js`, `cases.js`) | Rule-driven negotiation calls. Each "facts" block cites an agency page with an as-of date. | Strong | Facts are accurate: CA late fees must be reasonable estimates (Civ. Code 1671), debit overdraft is opt-in (Reg E), prior-prior-year FAFSA, the special-circumstance decision is final at school level, $17.40 minimum wage, bank-impersonation scam advice. Policies are clearly labeled as fictional company policies. Only the G.19 22.36% figure is unverified here. |

---

*Scratch scripts and outputs: `/tmp/audit/finance-scratch/`. Nothing in `/home/user/Slugonomics` was modified.*
