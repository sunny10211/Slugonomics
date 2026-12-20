/* Milestone 1, section E: campus card-gift scenes (acceptance test plan E1–E6). Run with node --test tests/*.test.mjs.
   Rule: 12 CFR 1026.57(c) bars a card issuer from offering a student a tangible item to apply on or near campus.
   The student does nothing unlawful by applying, so the games keep the card and the APR lesson, and remove the gift's
   reward. All checks are "check" labels: they read the scene source, not computed values. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const RULE = "Card companies aren't allowed to offer you a gift for applying on or near campus. That's federal law (the Credit CARD Act). If you see it, you can report it to the CFPB";
// index.html writes the last words as a link: "you can <a href=…complaint/…>report it to the CFPB</a>"
const RULE_JS = RULE.replace(/'/g, "\\'").replace(' report it to the CFPB', '');
/* the source of one scene: from its key to the next scene's key */
const slice = (src, from, to) => { const a = src.indexOf(from); assert.ok(a >= 0, `missing ${from}`); const b = src.indexOf(to, a + from.length); return src.slice(a, b < 0 ? undefined : b); };

test('E1: the rule appears in all four card-gift scenes', () => {
  const idx = slice(read('index.html'), "decide:{s:'A table at Quarry Plaza", 'plan:[');
  assert.ok(idx.includes(RULE_JS), 'index.html credit decision');
  assert.ok(idx.includes('https://www.consumerfinance.gov/complaint/'), 'index.html links the CFPB complaint page');
  const cs = slice(read('college-sim.html'), 'intro:"A bank table at Quarry Plaza', 'if(key==="thu")');
  assert.ok(cs.includes(RULE), 'college-sim.html Workshop week intro');
  assert.equal(cs.split(RULE).length - 1, 3, 'college-sim: intro and both choices');
  const sc = slice(read('slug-college.html'), 'cardtable:()=>', 'breakdown:()=>');
  assert.equal(sc.split(RULE).length - 1, 3, 'slug-college: the scene text and both outcomes');
  const sl = slice(read('slug-life.html'), 'cardtable:{', 'research:{');
  assert.equal(sl.split(RULE).length - 1, 3, 'slug-life: the scene text and both outcomes');
  for (const s of [cs, sc, sl]) assert.ok(s.includes('consumerfinance.gov/complaint'), 'each game names where to report');
});
test('E2: Workshop week "Apply" gives no social bonus and no hoodie, and still opens the $500 card', () => {
  const cs = slice(read('college-sim.html'), 'after:[\n   {label:"Apply for the card"', ']};');
  assert.match(cs, /label:"Apply for the card",sub:"\$500 limit, no annual fee",fx:\{\},openCard:500,/);
  assert.ok(!/hoodie/i.test(cs.split('\n')[1]), 'no hoodie in the Apply choice');
  assert.ok(!read('college-sim.html').includes('Apply and take the hoodie'));
});
test('E3: Slug College "Sign up" gives no happiness bonus, still opens the $1,500 card and teaches APR', () => {
  const sc = slice(read('slug-college.html'), '{l:"Sign up"', '{l:"Pass"');
  assert.ok(!sc.includes('fx('), 'no stat change');
  assert.ok(sc.includes('C.card=true') && sc.includes('$1,500 limit') && sc.includes('teach("apr")'));
  assert.ok(!/free shirt/.test(sc), 'the outcome no longer rewards the shirt');
});
test('E4: Slug Life keeps the $2,000 limit and shows the rule', () => {
  const sl = slice(read('slug-life.html'), 'cardtable:{', 'research:{');
  assert.ok(sl.includes('G.flags.limit=2000') && sl.includes(RULE));
});
test('E5: the decision page\'s risky option leads with the rule', () => {
  const idx = read('index.html');
  assert.ok(idx.includes(`r:'bad',fb:'${RULE_JS}`), 'English "bad" feedback starts with the rule');
});
test('E6: Spanish, Korean and Chinese have their own rule sentence and link', () => {
  const src = read('assets/paths-i18n.js'), w = {};
  new Function('window', src)(w);
  for (const l of ['es', 'ko', 'zh']) {
    const fb = w.PATHS_I18N[l].credit.decide.opts[0].fb;
    assert.ok(fb.includes('Credit CARD Act') && fb.includes('https://www.consumerfinance.gov/complaint/'), l);
    assert.ok(!fb.includes("aren't allowed"), `${l} is translated, not English`);
  }
});
