/* Slug College automated playtest (runs on every pull request; see .github/workflows/playtest.yml).
   Plays full four-year runs headless with the game's own code and fails if:
   - the page throws an error, a stat leaves its range or a number turns into NaN;
   - the monthly money breakdown players see doesn't match what really moved (more than $3);
   - a card statement ever leaves "Skip this month" as the only choice (a forced late payment);
   - the same daily seed with the same choices gives a different result, including when the player
     clicks the real "Take it on autopilot" midterm button, or normal play touches the daily seed;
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
  /* daily run: same seed + same choices = same result. Two ways through each midterm:
     "next" skips it (Next month grades it on autopilot), "button" clicks the real "Take it on autopilot" button
     in the midterm sheet, the way a player does. Each way is played twice and must match exactly. */
  const daily=(way,seed)=>{localStorage.clear();UIQ.lessons=[];PENDEV=null;UI.outcome=null;UI.sheet=null;
   if(seed){window.__rngS=seed;window.__dailySeed=seed;}else{window.__dailySeed=null;}
   newRun({name:"Daily",gender:"woman",city:"santacruz",wealth:"mid",ins:"ship",mode:"quick",real:null});
   let g=0,clicks=0;while(!C.done&&g++<80){while(C.pending){const ev=pendEv();const ok=ev.choices.map((c,i)=>i).filter(i=>!ev.choices[i].ok||ev.choices[i].ok());resolveEvent(ok[0]);UI.outcome=null;UIQ.lessons=[];nextPending();}
    if(way==="button"&&C.exam&&!C.exam.done&&C.exam.m===C.m){UI.sheet={kind:"exam"};render();
     const btn=[...document.querySelectorAll("button")].find(b=>/Take it on autopilot/.test(b.textContent));
     if(btn){btn.click();clicks++;}else anom("daily","no autopilot button in month "+C.m);UI.sheet=null;}
    nextMonth();}
   return {sig:JSON.stringify([C.score,Math.round(C.cash),+cumGpa().toFixed(4),(C.examHist||[]).map(e=>e.right),C.seenWild]),clicks};};
  out.daily={};
  for(const way of ["next","button"]){const a=daily(way,20270101),b=daily(way,20270101);out.daily[way]={same:a.sig===b.sig,clicks:a.clicks,sigs:[a.sig,b.sig]};}
  out.dailySame=out.daily.next.same&&out.daily.button.same&&out.daily.button.clicks>0;
  /* normal (non-daily) play must not touch the daily seed or leave Math.random replaced */
  window.__rngS=777;const n=daily("button",null);
  out.normalUntouched=window.__rngS===777&&/\[native code\]/.test(String(Math.random))&&n.clicks>0;
  return out;
 },RUNS);
 await b.close();
 const fail=[];
 if(errs.length)fail.push("page errors: "+errs.slice(0,5).join(" | "));
 if(res.anom.length)fail.push("anomalies: "+res.anom.join(" | "));
 if(res.forced)fail.push(`forced late payments: ${res.forced}`);
 if(!res.dailySame)fail.push("daily run is not repeatable: "+JSON.stringify(res.daily).slice(0,600));
 if(!res.normalUntouched)fail.push("normal play used the daily seed or left Math.random replaced");
 /* a rough signal only (these bots skip activities), so it warns instead of failing */
 if(!(res.careful>res.random))console.warn(`Warning: careful play (${res.careful.toFixed(1)}) did not beat random tapping (${res.random.toFixed(1)})`);
 console.log(`Slug College playtest: ${RUNS} runs · careful avg ${res.careful.toFixed(1)} · random avg ${res.random.toFixed(1)} · money mismatches ${res.mismatch} · forced lates ${res.forced} · daily repeatable ${res.dailySame} (next month: ${res.daily.next.same}; autopilot button: ${res.daily.button.same}, ${res.daily.button.clicks} clicks) · normal play untouched ${res.normalUntouched}`);
 if(fail.length){console.error("FAILED\n- "+fail.join("\n- "));process.exit(1);}
 console.log("PASSED");
})().catch(e=>{console.error(e);process.exit(1);});
