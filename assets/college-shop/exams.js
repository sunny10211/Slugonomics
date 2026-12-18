/* ======================= SLUG COLLEGE: QUESTION BANK =======================
   Midterms (one a quarter) and internship assessments are built from templates, not a fixed list:
   every template draws new numbers, names and wording each time, so a retake never shows the same set.
   Level 1 = first year, 2 = second year, 3 = third year and up (bigger numbers, more steps).
   Kinds: mc (pick one), num (type a number, small rounding allowed), short (type a word or two).
   Every question carries "why": the worked answer shown after you submit. */
(function(){
const R=()=>Math.random();
const ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const pick=a=>a[Math.floor(R()*a.length)];
const shuffle=a=>a.map(x=>[R(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const money=v=>(v<0?"−$":"$")+Math.abs(v).toLocaleString("en-US",{maximumFractionDigits:2,minimumFractionDigits:Math.abs(v)%1?2:0});
const pct=v=>(Math.round(v*1000)/10)+"%";
const NAMES=["Maya","Leo","Priya","Jordan","Sam","Ana","Kai","Noah","Lucia","Ezra","Rin","Diego"];
const SHOPS=["a boba stand","a campus coffee cart","a surf rental shop","a used-bike shop","a taco truck","a sticker shop","a tutoring startup"];
/* a multiple-choice item from a correct value and plausible wrong ones */
function mc(q,right,wrong,why){const opts=shuffle([right,...[...new Set(wrong.filter(w=>w!==right))].slice(0,3)]);return{kind:"mc",q,o:opts,a:opts.indexOf(right),why};}
function num(q,ans,why,o={}){return{kind:"num",q,ans:+ans,tol:o.tol!=null?o.tol:Math.max(.01,Math.abs(ans)*.005),unit:o.unit||"",pre:o.pre||"",why};}
function short(q,accept,why,show){return{kind:"short",q,accept:accept.map(s=>s.toLowerCase()),show:show||accept[0],why};}
const near=(v,k)=>[v*(1+k),v*(1-k)].map(x=>Math.round(x*100)/100);

const T={
/* ---------- economics ---------- */
econ:[
 L=>{const b=ri(2,4),c=ri(1,4)*L,d=ri(1,3),P0=ri(2,5)*L+ri(0,3),a=c+(b+d)*P0;const P=(a-c)/(b+d),Q=a-b*P;const Pr=Math.round(P*100)/100;
  return num(`Demand for ${pick(["boba","burritos","surf lessons","used textbooks"])} is Qd = ${a} − ${b}P and supply is Qs = ${c} + ${d}P. What is the equilibrium price?`,Pr,
   `Set Qd = Qs: ${a} − ${b}P = ${c} + ${d}P, so ${b+d}P = ${a-c} and P = ${Pr}. At that price both sides equal ${Math.round(Q*100)/100} units.`,{pre:"$"});},
 L=>{const hrs=ri(2,5),wage=pick([17,18,18.5,19,20]),tix=ri(15,40);const cost=hrs*wage+tix;
  return num(`${pick(NAMES)} skips a ${hrs}-hour shift that pays ${money(wage)} an hour to go to a $${tix} concert. What is the full opportunity cost of the concert?`,cost,
   `The ticket (${money(tix)}) plus the wages given up (${hrs} × ${money(wage)} = ${money(hrs*wage)}) = ${money(cost)}. Opportunity cost counts what you give up, not just what you pay.`,{pre:"$"});},
 L=>{const p0=ri(4,8),p1=p0+ri(1,2),q0=ri(80,200),drop=ri(10,40)/100,q1=Math.round(q0*(1-drop));
  const e=((q1-q0)/q0)/((p1-p0)/p0),ea=Math.abs(Math.round(e*100)/100);
  return{...num(`When a café raises a drink from $${p0} to $${p1}, daily sales fall from ${q0} to ${q1}. Using simple percent changes, what is the price elasticity of demand (as a positive number)?`,ea,
   `% change in quantity = ${q1-q0}/${q0} = ${pct((q1-q0)/q0)}. % change in price = ${p1-p0}/${p0} = ${pct((p1-p0)/p0)}. Elasticity = ${ea}. ${ea>1?"Above 1 means demand is elastic: buyers react strongly.":"Below 1 means demand is inelastic: buyers barely react."}`,{tol:.02})};},
 L=>{const mr=ri(8,14),mc1=mr-ri(1,3),mc2=mr+ri(1,3);
  return mc(`A food truck earns $${mr} for each extra burrito. Making the 50th costs $${mc1} and the 51st costs $${mc2}. What should it do?`,
   "Make the 50th, stop before the 51st",["Make both","Make neither","Make only the 51st"],
   `Keep producing while marginal revenue ($${mr}) is at least marginal cost. The 50th adds $${mr-mc1} of profit; the 51st loses $${mc2-mr}.`);},
 L=>{const ceil=pick([1200,1400,1600]),eq=ceil+ri(2,6)*100;
  return mc(`A city caps rent at $${ceil.toLocaleString()} when the market rent would be $${eq.toLocaleString()}. What is the most likely result?`,"A shortage: more renters than open units",
   ["A surplus of empty apartments","Rents rise above the market rate","No change at all"],`A price ceiling below equilibrium raises the quantity demanded and lowers the quantity supplied, so there's a shortage.`);},
 L=>short(`What is the term for the value of the next best alternative you give up when you make a choice?`,["opportunity cost","opportunity costs"],"That's opportunity cost: every choice of how to spend time or money gives up something else."),
 L=>{const fc=ri(2,6)*1000,p=ri(8,15),vc=p-ri(3,6);const be=Math.ceil(fc/(p-vc));
  return num(`A student startup has $${fc.toLocaleString()} in fixed costs, sells each item for $${p} and spends $${vc} to make each one. How many items to break even?`,be,
   `Each sale covers $${p} − $${vc} = $${p-vc} of fixed costs. ${fc} ÷ ${p-vc} = ${(fc/(p-vc)).toFixed(1)}, so ${be} items (round up).`,{tol:.5});}
],
/* ---------- finance ---------- */
finance:[
 L=>{const P=pick([500,1000,2000,2500,5000]),r=pick([4,5,6,7,8])/100,n=L===1?ri(2,3):ri(5,10);const fv=Math.round(P*Math.pow(1+r,n)*100)/100;
  return num(`You invest ${money(P)} at ${Math.round(r*100)}% a year, compounded yearly. What is it worth after ${n} years? (round to the cent)`,fv,
   `FV = ${P} × (1 + ${r})^${n} = ${money(fv)}. Interest earns interest: that's compounding.`,{pre:"$",tol:Math.max(1,fv*.002)});},
 L=>{const F=pick([1000,2000,5000,10000]),r=pick([5,6,8])/100,n=ri(2,5);const pv=Math.round(F/Math.pow(1+r,n)*100)/100;
  return num(`How much would you need to invest today at ${Math.round(r*100)}% a year to have ${money(F)} in ${n} years? (round to the cent)`,pv,
   `PV = ${F} ÷ (1 + ${r})^${n} = ${money(pv)}. A dollar later is worth less than a dollar now.`,{pre:"$",tol:Math.max(1,pv*.002)});},
 L=>{const bal=ri(8,40)*100,apr=pick([22,24,25,27,29]);const m=Math.round(bal*apr/100/12*100)/100;
  return num(`A credit card balance of ${money(bal)} has a ${apr}% APR. About how much interest is added in one month?`,m,
   `Monthly rate = ${apr}% ÷ 12 = ${(apr/12).toFixed(3)}%. ${money(bal)} × ${(apr/1200).toFixed(5)} ≈ ${money(m)}.`,{pre:"$",tol:Math.max(.5,m*.02)});},
 L=>mc(`Which usually has the highest expected long-run return, and the most risk?`,"A diversified stock index fund",
   ["A high-yield savings account","A one-year CD","U.S. Treasury bills"],"Higher expected return comes with more risk. Stocks swing more year to year but have returned more over decades than cash or bonds."),
 L=>{const ca=ri(20,60)*1000,cl=ri(10,40)*1000;const r=Math.round(ca/cl*100)/100;
  return num(`A company has $${ca.toLocaleString()} in current assets and $${cl.toLocaleString()} in current liabilities. What is its current ratio?`,r,
   `Current ratio = current assets ÷ current liabilities = ${r}. Above 1 means it can cover short-term bills.`,{tol:.02});},
 L=>{const P=pick([3000,5000,8000]),r=pick([6,6.5,7])/100,n=pick([24,36,48]);const i=r/12,pmt=Math.round(P*i/(1-Math.pow(1+i,-n))*100)/100;
  return num(`A ${money(P)} loan at ${(r*100).toFixed(1)}% APR is paid off in ${n} equal monthly payments. What's the payment? (round to the cent)`,pmt,
   `Payment = P × i ÷ (1 − (1 + i)^−n) with i = ${(r*100).toFixed(1)}% ÷ 12. That gives ${money(pmt)} a month, ${money(Math.round(pmt*n))} in total.`,{pre:"$",tol:Math.max(.5,pmt*.01)});},
 L=>short(`What do you call spreading your money across many different investments to lower risk?`,["diversification","diversify","diversifying"],"Diversification: when one investment falls, others may not."),
 L=>{const r=pick([6,8,9,12]);return num(`Using the rule of 72, about how many years does money take to double at ${r}% a year?`,Math.round(72/r*10)/10,`72 ÷ ${r} ≈ ${Math.round(72/r*10)/10} years.`,{tol:.3});}
],
/* ---------- accounting ---------- */
accounting:[
 L=>{const rev=ri(8,30)*1000,cogs=Math.round(rev*ri(25,45)/100),opx=Math.round(rev*ri(20,45)/100);const ni=rev-cogs-opx;
  return num(`${pick(SHOPS).replace(/^a /,"A ")} has revenue of $${rev.toLocaleString()}, cost of goods sold of $${cogs.toLocaleString()} and operating expenses of $${opx.toLocaleString()}. What is net income?`,ni,
   `Net income = revenue − COGS − expenses = ${rev} − ${cogs} − ${opx} = ${money(ni)}.`,{pre:"$",tol:.5});},
 L=>{const a=ri(40,120)*1000,l=ri(10,35)*1000;
  return num(`A business has $${a.toLocaleString()} in assets and $${l.toLocaleString()} in liabilities. How much equity does it have?`,a-l,`Assets = Liabilities + Equity, so Equity = ${a} − ${l} = ${money(a-l)}.`,{pre:"$",tol:.5});},
 L=>{const amt=ri(2,20)*50;return mc(`A café sells $${amt} of catering for cash. What is the journal entry?`,`Debit Cash $${amt}, credit Revenue $${amt}`,
   [`Debit Revenue $${amt}, credit Cash $${amt}`,`Debit Cash $${amt}, credit Accounts Payable $${amt}`,`Debit Expenses $${amt}, credit Cash $${amt}`],"Cash (an asset) goes up with a debit; revenue goes up with a credit. Debits always equal credits.");},
 L=>{const it=pick([["Buying a delivery van","Investing"],["Paying employees","Operating"],["Taking out a bank loan","Financing"],["Selling products to customers","Operating"],["Paying a dividend","Financing"],["Selling old equipment","Investing"]]);
  return mc(`On a cash flow statement, "${it[0]}" belongs in which section?`,it[1],["Operating","Investing","Financing","Equity"].filter(x=>x!==it[1]),`${it[0]} is a ${it[1].toLowerCase()} activity. Operating = day-to-day business; investing = long-term assets; financing = debt and owners.`);},
 L=>{const bank=ri(15,40)*100,dit=ri(2,9)*50,oc=ri(2,8)*25;const adj=bank+dit-oc;
  return num(`Your bank statement shows $${bank.toLocaleString()}. A $${dit} deposit hasn't cleared and a $${oc} check you wrote hasn't been cashed. What is your true (reconciled) balance?`,adj,
   `Bank balance + deposits in transit − outstanding checks = ${bank} + ${dit} − ${oc} = ${money(adj)}.`,{pre:"$",tol:.5});},
 L=>{const cost=pick([6000,9000,12000,15000]),sal=pick([0,1000,1500]),life=pick([3,4,5]);const d=(cost-sal)/life;
  return num(`Equipment costs $${cost.toLocaleString()}, will be worth $${sal.toLocaleString()} at the end, and lasts ${life} years. What is straight-line depreciation per year?`,d,`(${cost} − ${sal}) ÷ ${life} = ${money(d)} a year.`,{pre:"$",tol:.5});},
 L=>short(`On which financial statement do you find assets, liabilities and equity?`,["balance sheet","the balance sheet","balance"],"The balance sheet: a snapshot of what a business owns and owes on one date.","Balance sheet")
],
/* ---------- computer science ---------- */
cs:[
 L=>{const a=ri(0,4),s=ri(2,4),b=a+s*ri(3,6)+ri(0,s-1);const n=Math.ceil((b-a)/s);
  return num(`How many times does this loop run?\n\nfor i in range(${a}, ${b}, ${s}):\n    print(i)`,n,`It prints ${Array.from({length:n},(_,k)=>a+k*s).join(", ")}: ${n} times. range stops before ${b}.`,{tol:0});},
 L=>{const xs=Array.from({length:5},()=>ri(1,20)),k=ri(-2,3);const idx=k<0?xs.length+k:k;
  return num(`What does this print?\n\nxs = [${xs.join(", ")}]\nprint(xs[${k}])`,xs[idx],`Python counts from 0${k<0?", and negative indexes count from the end":""}. xs[${k}] is ${xs[idx]}.`,{tol:0});},
 L=>{const x=ri(1,9),y=ri(1,9);const v=(x>y)&&!(x%2===0)||y===x;
  return mc(`x = ${x}, y = ${y}. What is the value of:\n\n(x > y and not x % 2 == 0) or y == x`,v?"True":"False",[v?"False":"True","An error","None"],`x > y is ${x>y}, x % 2 == 0 is ${x%2===0}, y == x is ${y===x}. Put together: ${v}.`);},
 L=>{const n=pick([16,64,256,1024,4096,1000000]);const s=Math.ceil(Math.log2(n));
  return num(`Binary search on a sorted list of ${n.toLocaleString()} items: at most how many comparisons to find an item (or know it's missing)?`,s,`Each step halves the list: log₂(${n.toLocaleString()}) ≈ ${Math.log2(n).toFixed(1)}, so ${s} steps.`,{tol:1});},
 L=>{const n=ri(4,7);return mc(`This function should add up the numbers 1 to n. What's wrong?\n\ndef total(n):\n    s = 0\n    for i in range(1, n):\n        s += i\n    return s`,"It stops one early: use range(1, n + 1)",
   ["s should start at 1","It should return i","Nothing is wrong"],`range(1, n) stops at n − 1, so total(${n}) returns ${n*(n-1)/2} instead of ${n*(n+1)/2}. Off-by-one errors are the most common loop bug.`);},
 L=>mc(`Which grows the slowest as the input gets huge?`,"O(log n)",["O(n)","O(n log n)","O(n²)"],"Logarithmic time barely grows: doubling the input adds one step."),
 L=>short(`What do you call a function that calls itself?`,["recursive","recursion","a recursive function","recursive function"],"A recursive function. It needs a base case so it stops.","Recursive"),
 L=>{const a=ri(2,9),b=ri(2,5);const v=a**b%10;return num(`What does this print?\n\nprint(${a} ** ${b} % 10)`,v,`${a} ** ${b} = ${a**b}. % 10 gives the remainder after dividing by 10: ${v}. Powers run before %.`,{tol:0});}
],
/* ---------- math and statistics ---------- */
math:[
 L=>{const a=ri(10,80)*5,ch=pick([-30,-20,-15,10,12,25,40]);const b=Math.round(a*(1+ch/100));
  return num(`A price goes from $${a} to $${b}. What is the percent change?`,Math.round((b-a)/a*1000)/10,`(${b} − ${a}) ÷ ${a} = ${pct((b-a)/a)}.`,{unit:"%",tol:.2});},
 L=>{const m=ri(2,7),x=ri(2,9),c=ri(1,20);const y=m*x+c;return num(`Solve for x: ${m}x + ${c} = ${y}`,x,`Subtract ${c}: ${m}x = ${y-c}. Divide by ${m}: x = ${x}.`,{tol:0});},
 L=>{const xs=Array.from({length:L>1?7:5},()=>ri(60,100)).sort((p,q)=>p-q);const med=xs[(xs.length-1)/2];
  return num(`Quiz scores: ${shuffle(xs).join(", ")}. What is the median?`,med,`Sorted: ${xs.join(", ")}. The middle value is ${med}.`,{tol:0});},
 L=>{const xs=Array.from({length:4},()=>ri(10,40));const m=xs.reduce((p,q)=>p+q,0)/4;
  return num(`What is the mean of ${xs.join(", ")}?`,m,`Sum ${xs.reduce((p,q)=>p+q,0)} ÷ 4 = ${m}.`,{tol:.01});},
 L=>{const r=ri(2,5),b=r+ri(1,5);return mc(`A bag has ${r} red and ${b} blue marbles. You draw one at random. What's the chance it's red?`,`${r}/${r+b}`,[`${b}/${r+b}`,`${r}/${b}`,`1/${r+b}`],`${r} red out of ${r+b} total.`);},
 L=>{const n=pick([200,500,1200]),p=pick([10,15,20,35]);return num(`What is ${p}% of ${n}?`,n*p/100,`${n} × ${p/100} = ${n*p/100}.`,{tol:.01});}
],
/* ---------- business and management ---------- */
business:[
 L=>{const c=ri(8,40),m=pick([25,40,50,60]);const p=Math.round(c*(1+m/100)*100)/100;return num(`A sweatshirt costs $${c} to make. With a ${m}% markup on cost, what is the price?`,p,`${c} × (1 + ${m/100}) = ${money(p)}. Markup is on cost; margin is on price.`,{pre:"$",tol:.05});},
 L=>{const p=ri(20,80),cost=Math.round(p*ri(40,70)/100);const mg=Math.round((p-cost)/p*1000)/10;return num(`An item sells for $${p} and costs $${cost}. What is its gross margin (percent of price)?`,mg,`(${p} − ${cost}) ÷ ${p} = ${mg}%.`,{unit:"%",tol:.2});},
 L=>{const inv=pick([1000,2000,4000]),gain=Math.round(inv*ri(5,40)/100);return num(`You spend $${inv} on ads and they bring in $${gain} of extra profit. What is the ROI?`,Math.round(gain/inv*1000)/10,`ROI = gain ÷ cost = ${gain} ÷ ${inv} = ${pct(gain/inv)}.`,{unit:"%",tol:.2});},
 L=>short(`In a SWOT analysis, what does the W stand for?`,["weaknesses","weakness"],"Strengths, Weaknesses, Opportunities, Threats. Weaknesses are internal; threats are outside.","Weaknesses"),
 L=>mc(`A team keeps missing deadlines because no one knows who owns each task. The best first fix is:`,"Assign one owner and a due date to each task",["Hold longer meetings","Hire more people","Cut the project"],"Clear ownership is the cheapest fix for dropped work.")
],
/* ---------- lab and field science ---------- */
science:[
 L=>{const q=ri(4,10),per=ri(1,6);const tot=q*per+ri(0,q-1);const d=Math.round(tot/q*100)/100;return num(`You count ${tot} sea stars in ${q} random 1 m² quadrats. What's the estimated density per m²?`,d,`${tot} ÷ ${q} = ${d} per square meter.`,{tol:.02});},
 L=>{const v=pick([[ "water temperature","mussel growth rate"],["light hours","plant height"],["fertilizer amount","algae growth"]]);return mc(`"Does ${v[0]} affect ${v[1]}?" What is the dependent variable?`,v[1][0].toUpperCase()+v[1].slice(1),[v[0][0].toUpperCase()+v[0].slice(1),"The lab","The sample size"],`The dependent variable is what you measure (${v[1]}); the independent variable is what you change (${v[0]}).`);},
 L=>{const ml=ri(2,9)*50,c=pick([0.5,1,2]);return num(`How many grams of salt are in ${ml} mL of a ${c} g/L solution?`,Math.round(ml/1000*c*1000)/1000,`${ml} mL = ${ml/1000} L. ${ml/1000} × ${c} = ${Math.round(ml/1000*c*1000)/1000} g.`,{tol:.002});},
 L=>{const c=ri(5,30);return num(`Convert ${c} °C to °F.`,c*9/5+32,`°F = °C × 9/5 + 32 = ${c*9/5+32}.`,{tol:.1});},
 L=>short(`What is the term for a testable prediction in an experiment?`,["hypothesis","a hypothesis"],"A hypothesis: a specific, testable prediction.","Hypothesis")
],
/* ---------- social science and research methods ---------- */
social:[
 L=>{const v=pick([["drink more coffee","higher GPAs","study time"],["use the gym more","lower stress","free time"],["live on campus","better grades","shorter commutes"]]);
  return mc(`Students who ${v[0]} have ${v[1]}. What can you conclude?`,"The two are correlated, but this doesn't show cause",[`${v[0][0].toUpperCase()+v[0].slice(1)} causes ${v[1]}`,`${v[1][0].toUpperCase()+v[1].slice(1)} causes the behavior`,"Nothing at all"],`Correlation isn't causation. A third factor, like ${v[2]}, could explain both.`);},
 L=>mc(`To test whether a study app improves recall, the best design is:`,"Randomly assign students to use it or not, then test both",["Ask friends if it helped","Compare people who chose it to people who didn't","Use it yourself for a week"],"Random assignment is what lets an experiment show cause and effect."),
 L=>{const p=pick([.01,.03,.04,.08,.12]);return mc(`A study finds p = ${p}. With the usual 0.05 cutoff, the result is:`,p<.05?"Statistically significant":"Not statistically significant",[p<.05?"Not statistically significant":"Statistically significant","Proven true","A measurement error"],`${p} is ${p<.05?"under":"over"} 0.05. Significant doesn't mean proven or important.`);},
 L=>short(`What do you call a survey question that pushes people toward an answer?`,["leading question","a leading question","leading"],"A leading question. Ask neutrally instead.","Leading question"),
 L=>{const n=pick([400,800,1200]),y=Math.round(n*ri(35,70)/100);return num(`In a poll of ${n} students, ${y} said yes. What percent said yes?`,Math.round(y/n*1000)/10,`${y} ÷ ${n} = ${pct(y/n)}.`,{unit:"%",tol:.2});}
],
/* ---------- arts and media ---------- */
arts:[
 L=>{const b=ri(8,20)*100,g=ri(2,6)*100,l=ri(1,4)*100;return num(`Your project has a $${b.toLocaleString()} budget. Gear rental is $${g} and locations are $${l}. How much is left?`,b-g-l,`${b} − ${g} − ${l} = ${money(b-g-l)}.`,{pre:"$",tol:.5});},
 L=>mc(`What's the 180-degree rule in film?`,"Keep the camera on one side of the action so directions stay consistent",["Shoot at 180 frames per second","Turn the camera upside down","Use a 180mm lens"],"Crossing the line flips who looks left or right and confuses viewers."),
 L=>{const fps=pick([24,30]),s=ri(5,40);return num(`At ${fps} frames per second, how many frames are in ${s} seconds?`,fps*s,`${fps} × ${s} = ${fps*s}.`,{tol:0});},
 L=>short(`In color theory, what do you call colors opposite each other on the color wheel?`,["complementary","complementary colors","complements","complementary colours"],"Complementary colors, like blue and orange.","Complementary")
]
};
/* majors pick their subjects; everyone also gets general math */
const BY_MAJOR={cs:["cs","math"],cmpm:["cs","arts"],marine:["science","math"],envs:["science","econ"],bme:["econ","accounting","finance","business"],psych:["social","math"],
 mcd:["science","math"],film:["arts","business"],politics:["social","econ"],art:["arts","business"],edu:["social","math"]};
const COURSES={econ:"Intro Microeconomics",finance:"Corporate Finance",accounting:"Financial Accounting",cs:"Intro to Programming",math:"Applied Math",business:"Management",science:"Field and Lab Methods",social:"Research Methods",arts:"Media Production"};
const subjectsFor=major=>BY_MAJOR[major]||["math","econ","finance"];
/* build a set: 4 questions, at least one typed answer, no repeated template */
function build(subjects,level,n=4,o={}){
 const used=new Set(),out=[];let guard=0;
 while(out.length<n&&guard++<80){
  const s=subjects[out.length%subjects.length],k=Math.floor(R()*T[s].length),key=s+k;
  if(used.has(key))continue;
  const q=T[s][k](level);if(o.mcOnly&&q.kind!=="mc")continue;
  used.add(key);q.subject=s;out.push(q);
 }
 if(!o.mcOnly&&!out.some(q=>q.kind!=="mc")){const s=subjects[0];for(let t=0;t<20;t++){const q=T[s][Math.floor(R()*T[s].length)](level);if(q.kind!=="mc"){q.subject=s;out[out.length-1]=q;break;}}}
 return out;
}
/* typed answers: numbers allow $ , % and small rounding; words allow case and extra spaces */
function check(q,given){
 if(q.kind==="mc")return +given===q.a;
 if(q.kind==="num"){const v=parseFloat(String(given).replace(/[$,%\s]/g,"").replace("−","-"));return isFinite(v)&&Math.abs(v-q.ans)<=q.tol;}
 const g=String(given||"").trim().toLowerCase().replace(/\s+/g," ").replace(/[.!]$/,"");return q.accept.includes(g);
}
const answerText=q=>q.kind==="mc"?q.o[q.a]:q.kind==="num"?`${q.pre||""}${(+q.ans).toLocaleString("en-US",{maximumFractionDigits:2})}${q.unit||""}`:q.show;
/* a numeric or short item turned into multiple choice (for the in-event internship assessment) */
function asMC(q){
 if(q.kind==="mc")return q;
 if(q.kind==="num"){const a=q.ans,f=v=>`${q.pre||""}${(+v).toLocaleString("en-US",{maximumFractionDigits:2})}${q.unit||""}`;
  const big=Math.abs(a)>=20,cand=big?[a*1.1,a*.9,a*1.25,a*.8,a*2]:[a+1,a-1,a+2,a*2,a+3];
  const w=[...new Set(cand.map(v=>Math.round(v*100)/100))].filter(v=>v!==a&&(a<0||v>=0)).slice(0,3);
  return mc(q.q,f(a),w.map(f),q.why);}
 return mc(q.q,q.show,["None of these","I don't know"].concat(["Liquidity","Equilibrium","Inflation","Variance"].filter(x=>x.toLowerCase()!==q.show.toLowerCase())),q.why);
}
window.EXAMS={T,build,check,answerText,asMC,subjectsFor,COURSES,BY_MAJOR};
})();
