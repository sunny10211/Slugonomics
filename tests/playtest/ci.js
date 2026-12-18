/* Slug College automated playtest (runs on every pull request; see .github/workflows/playtest.yml).
   Plays full four-year runs headless with the game's own code and fails if:
   - the page throws an error, a stat leaves its range or a number turns into NaN;
   - the monthly money breakdown players see doesn't match what really moved (more than $3);
   - a card statement ever leaves "Skip this month" as the only choice (a forced late payment);
   - the same daily seed with the same choices gives a different result;
   It also warns if careful play doesn't beat random tapping on average.
   Run locally: npm i --no-save playwright && npx playwright install chromium && node tests/playtest/ci.js [runs] */
const {chromium}=require("playwright");
const path=require("path");
const RUNS=+process.argv[2]||40;
(async()=>{
 const b=await chromium.launch();const p=await b.newPage();const errs=[];
 p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file://"+path.resolve(__dirname,"../../slug-college.html"));await p.waitForTimeout(800);
 const res=await p.evaluate(RUNS=>{
  const out={runs:[],anom:[],mismatch:0,forced:0};
  const anom=(k,d)=>{if(out.anom.length<20)out.anom.push(k+": "+d);};
  const W=()=>C.cash+(C.sav||0)-C.debt.card;
  const _ms=monthStart;
  monthStart=function(){const w0=W();_ms.apply(this,arguments);const L=C.lastMoney;if(!L)return;
   const sum=a=>a.reduce((s,x)=>s+x[1],0),f=(a,r)=>sum(a.filter(x=>r.test(x[0])));
   const exp=sum(L.inc)-sum(L.out)+f(L.out,/Moved to savings|Card autopay/)-f(L.inc,/Overdraft transfer/);
   if(Math.abs(W()-w0-exp)>3){out.mismatch++;anom("money",`month ${C.m}: off by ${Math.round(W()-w0-exp)}`);}};
  const check=()=>{for(const k of ["health","happy","social","stress"]){const v=C.st[k];if(!isFinite(v)||v<0||v>100)anom("stat",k+"="+v);}
   for(const v of [C.cash,C.sav,C.debt.card,C.debt.stu])if(!isFinite(v))anom("NaN","money");
   const cs=creditScore();if(cs!==null&&(cs<300||cs>850))anom("credit",cs);};
  const play=(careful,o)=>{
   newRun(Object.assign({name:"Test",gender:"woman",city:"santacruz",wealth:"random",ins:"ship",mode:"quick",real:null},o||{}));
   let g=0;
   while(!C.done&&g++<80){
    while(C.pending){const ev=pendEv();const ok=ev.choices.map((c,i)=>i).filter(i=>!ev.choices[i].ok||ev.choices[i].ok());
     if(C.pending.k==="statement"&&ok.length===1&&/Skip/.test(ev.choices[ok[0]].l))out.forced++;
     let i=ok[Math.floor(Math.random()*ok.length)];
     if(careful){const sc=j=>{const c=ev.choices[j],t=(c.l+" "+(c.s||"")).toLowerCase();return(/pay in full|file it this week|cook|free|ask|apply|keep/.test(t)?3:0)-(/skip|later|splurge|buy now|pay in 4/.test(t)?3:0);};i=ok.slice().sort((a,b)=>sc(b)-sc(a))[0];}
     resolveEvent(i);UI.outcome=null;UIQ.lessons=[];nextPending();check();}
    nextMonth();check();}
   return C.score;};
  const care=[],rand=[];
  for(let r=0;r<RUNS;r++){(r%2?rand:care).push(play(r%2===0));}
  const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
  out.careful=avg(care);out.random=avg(rand);
  /* daily run: same seed + same choices = same result */
  const d=[];for(let k=0;k<2;k++){localStorage.clear();UIQ.lessons=[];PENDEV=null;UI.outcome=null;window.__rngS=20270101;window.__dailySeed=20270101;newRun({name:"Daily",gender:"woman",city:"santacruz",wealth:"mid",ins:"ship",mode:"quick",real:null});
   let g=0;while(!C.done&&g++<80){while(C.pending){const ev=pendEv();const ok=ev.choices.map((c,i)=>i).filter(i=>!ev.choices[i].ok||ev.choices[i].ok());resolveEvent(ok[0]);UI.outcome=null;UIQ.lessons=[];nextPending();}nextMonth();}
   d.push(JSON.stringify([C.score,Math.round(C.cash),C.seenWild]));}
  out.dailySame=d[0]===d[1];out.daily=d;
  return out;
 },RUNS);
 await b.close();
 const fail=[];
 if(errs.length)fail.push("page errors: "+errs.slice(0,5).join(" | "));
 if(res.anom.length)fail.push("anomalies: "+res.anom.join(" | "));
 if(res.forced)fail.push(`forced late payments: ${res.forced}`);
 if(!res.dailySame)fail.push("daily run is not repeatable: "+res.daily.map(x=>x.slice(0,120)).join(" vs "));
 /* a rough signal only (these bots skip activities), so it warns instead of failing */
 if(!(res.careful>res.random))console.warn(`Warning: careful play (${res.careful.toFixed(1)}) did not beat random tapping (${res.random.toFixed(1)})`);
 console.log(`Slug College playtest: ${RUNS} runs · careful avg ${res.careful.toFixed(1)} · random avg ${res.random.toFixed(1)} · money mismatches ${res.mismatch} · forced lates ${res.forced} · daily repeatable ${res.dailySame}`);
 if(fail.length){console.error("FAILED\n- "+fail.join("\n- "));process.exit(1);}
 console.log("PASSED");
})().catch(e=>{console.error(e);process.exit(1);});
