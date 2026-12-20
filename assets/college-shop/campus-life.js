/* ======================= SLUG COLLEGE: CAMPUS LIFE (Dec 2026 master prompt) =======================
   1. Job board: on- and off-campus listings with a picture, hours, schedule, requirements and monthly pay.
      Federal Work-Study is its own kind of job: you need a Work-Study award, it has a yearly cap, and it
      stops paying through payroll when the award runs out (UCSC Financial Aid FAQ, Dec 2026: award usually
      up to $3,000 a year, first come first served, notice at $200 left, unused funds don't carry over,
      15 hours a week max in the school year, off-campus only at tax-exempt nonprofits).
   2. Midterms: one a quarter (October, February, May), 4 questions built fresh from assets/college-shop/
      exams.js, harder each year and matched to your major. The score moves that quarter's grade.
      The internship skills challenge and summer internship tasks use the same generator.
   3. Three actions a month. Each activity once a month, so the three are different choices.
   4. Paid move-in choices leave things in your room (and in your money history).
   5. Where you buy groceries (real Santa Cruz stores, game-estimate prices).
   8. Roommates: add, remove, replace, with traits, shared costs and a limit per home.
   Everything stays on this device. */
(function(){
if(typeof render!=="function"||typeof newRun!=="function"||!window.EXAMS)return;
const X=window.EXAMS;
const money=v=>(v<0?"−$":"$")+Math.abs(Math.round(v)).toLocaleString("en-US");
const ACTS_N=3;

/* ======================= 3. THREE ACTIONS ======================= */
const _newRun=newRun;newRun=function(){const r=_newRun.apply(this,arguments);if(C){C.energy=ACTS_N;C.acts=[];initLife();}return r;};
const _ms=monthStart;monthStart=function(){C.acts=[];_ms.apply(this,arguments);C.energy=ACTS_N;afterMonthStart();};
const _doAct=doAct;doAct=function(a){
 C.acts=C.acts||[];
 if(a&&a.id&&C.acts.includes(a.id)&&C.energy>0){toast("You already did that this month. Pick something different.");return;}
 const e=C.energy;_doAct(a);if(C.energy<e){C.acts.push(a.id);C.actsL=C.actsL||{};C.actsL[a.id]={n:a.n,ic:a.ic};save();render();}
};
const _spend=spend;spend=function(label,fn){const e=C.energy;_spend(label,fn);if(C.energy<e){C.acts=C.acts||[];C.acts.push("x:"+label);save();render();}};
const actLabel=id=>{if(!id)return null;if(id.startsWith("x:"))return id.slice(2).replace(/^Time with /,"Time with ").replace(/^Apply: /,"Applied: ");const a=ACTS.find(x=>x.id===id);return a?a.n:id;};
pips=function(extra=""){
 const used=(C.acts||[]).slice(-ACTS_N),left=C.energy;
 const slots=Array.from({length:ACTS_N},(_,i)=>{const u=used[i];return `<li class="cl-slot ${u?"used":"open"}"><span class="cl-n">${i+1}</span><span class="cl-t">${u?esc(actLabel(u)):"Open"}</span></li>`;}).join("");
 return `<div class="lifebar cl-bar"><div class="cl-acts" aria-label="${left} of ${ACTS_N} actions left this month"><span class="cl-head"><b>${left}</b> of ${ACTS_N} actions left</span><ol class="cl-slots">${slots}</ol>${left?"":`<span class="cl-done">All three used. Tap Next month.</span>`}</div>${extra}</div>`;
};
/* each activity once a month: a done one shows as done */
for(const a of ACTS){const ok0=a.ok;a.ok=function(){if(C&&(C.acts||[]).includes(a.id))return false;return ok0?ok0.apply(this,arguments):true;};const lk=a.lock;a.lock=function(){if(C&&(C.acts||[]).includes(a.id))return "Done this month";return lk?lk.apply(this,arguments):"";};}

/* ======================= 2. MIDTERMS ======================= */
const MID=[1,5,8];
function examCourse(n){const s=X.subjectsFor(C.major);return{subj:s[n%s.length],list:[s[n%s.length],...s.filter((_,i)=>i!==n%s.length)]};}
const examLevel=()=>Math.min(3,yearOf(C.m));
function makeExam(){
 const n=(C.examHist||[]).length,c=examCourse(n),lv=examLevel();
 C.exam={m:C.m,course:X.COURSES[c.subj]||"Your class",subj:c.subj,level:lv,items:X.build(c.list,lv,4),done:false};
 say(`Midterm this month: ${C.exam.course}. Four questions, level ${lv}.`,"k-big");
}
function gradeExam(answers,auto){
 const E=C.exam;if(!E||E.done)return null;
 let right=0;const res=E.items.map((q,i)=>{const g=answers?answers[i]:null;const ok=auto?pr(autoP()):g!=null&&g!==""&&X.check(q,g);if(ok)right++;return{ok,given:g};});
 const frac=right/E.items.length,boost=Math.round((frac-.55)*3.5*10)/10;
 C.effort=Math.max(0,C.effort+boost);E.done=true;E.res=res;E.right=right;E.auto=!!auto;
 C.examHist=C.examHist||[];C.examHist.push({m:C.m,course:E.course,right,n:E.items.length,level:E.level,auto:!!auto});
 say(`${E.course} midterm: ${right} of ${E.items.length} (${Math.round(frac*100)}%).${auto?" You went in on autopilot.":""} ${boost>=0?"That lifts":"That pulls down"} this quarter's grade.`,frac>=.75?"k-good":frac<.5?"k-bad":"");
 return{right,frac,boost};
}
/* The autopilot grade is a random roll (pr(autoP())). Every path to it (the "Take it on autopilot" button,
   Next month on a skipped midterm, LIFE.grade) goes through this one function, so it is seeded here: in a daily run
   the roll comes from the day's seed (phase3.js), and in normal play scSeeded leaves it exactly as before. */
gradeExam=(window.scSeeded||(f=>f))(gradeExam);
/* a midterm you don't sit down for is scored from your study sessions so far */
const autoP=()=>clamp(.38+Math.min(C.effort,8)*.06+(C.apt-2.9)*.2,.12,.92);
function examSheet(){
 const E=C.exam,A=UI.examAns=UI.examAns||{};
 if(!E)return "";
 if(E.done){const p=Math.round(E.right/E.items.length*100);
  return `<span class="where">Midterm · ${esc(MONTHS[moOf(E.m)])}, year ${yearOf(E.m)}</span><h2>${esc(E.course)}: ${E.right} of ${E.items.length}</h2>
  <p class="cl-score ${p>=75?"good":p<50?"bad":""}">${p}%${E.auto?" on autopilot":""}. ${p>=75?"Strong. This raises your quarter grade.":p>=50?"About average. Your study sessions will decide the grade.":"Rough one. More study sessions and office hours before finals will help."}</p>
  <ol class="cl-qs done">${E.items.map((q,i)=>{const r=E.res[i];return `<li class="${r.ok?"ok":"no"}"><p class="cl-q">${qText(q)}</p><p class="cl-a"><b>${r.ok?"Correct":"Answer"}:</b> ${esc(X.answerText(q))}${!r.ok&&r.given!=null&&r.given!==""?` <span class="muted">(you said ${esc(q.kind==="mc"?q.o[r.given]:r.given)})</span>`:""}</p><p class="cl-why">${esc(q.why)}</p></li>`;}).join("")}</ol>
  <button class="btn" data-h="${reg(()=>{UI.sheet=null;UI.examAns={};render();})}">Done</button>`;}
 const all=E.items.every((q,i)=>A[i]!=null&&A[i]!=="");
 return `<span class="where">Midterm · ${esc(MONTHS[moOf(C.m)])}, year ${yearOf(C.m)} · level ${E.level}</span><h2>${esc(E.course)}</h2>
 <p class="hint">Four questions. Type numbers without units if you like ($ and commas are fine). Your score moves this quarter's grade, and you'll see the worked answers after you submit.</p>
 <ol class="cl-qs">${E.items.map((q,i)=>`<li><p class="cl-q">${qText(q)}</p>${q.kind==="mc"?`<div class="cl-opts">${q.o.map((o,j)=>`<button class="cl-opt ${A[i]===j?"on":""}" aria-pressed="${A[i]===j}" data-h="${reg(()=>{A[i]=j;render();})}">${esc(o)}</button>`).join("")}</div>`
  :`<label class="cl-in"><span class="sr">Your answer</span>${q.pre?`<span class="cl-pre">${esc(q.pre)}</span>`:""}<input data-exq="${i}" inputmode="${q.kind==="num"?"decimal":"text"}" autocomplete="off" value="${esc(A[i]==null?"":A[i])}" placeholder="${q.kind==="num"?"Type a number":"Type a word or two"}">${q.unit?`<span class="cl-unit">${esc(q.unit)}</span>`:""}</label>`}</li>`).join("")}</ol>
 <div class="btns"><button class="btn gold" data-h="${reg(()=>{readInputs();if(!E.items.every((q,i)=>A[i]!=null&&A[i]!=="")){toast("Answer every question first. A guess counts.");return;}gradeExam(E.items.map((_,i)=>A[i]));save();render();})}">Submit answers</button>
 <button class="btn ghost" data-h="${reg(()=>{gradeExam(null,true);save();render();})}">Take it on autopilot</button></div><p class="hint small">Autopilot scores you from your study sessions this quarter (${Math.round(C.effort*10)/10} so far).</p>`;
}
function qText(q){const parts=String(q.q).split("\n\n");return esc(parts[0])+parts.slice(1).map(p=>`<pre class="code">${esc(p)}</pre>`).join("");}
function readInputs(){document.querySelectorAll("[data-exq]").forEach(i=>{UI.examAns=UI.examAns||{};UI.examAns[+i.dataset.exq]=i.value;});}
document.addEventListener("input",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.exq!=null){UI.examAns=UI.examAns||{};UI.examAns[+t.dataset.exq]=t.value;}});
/* Next month waits for the midterm */
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("#ageup");if(!b||!C||C.pending)return;
 if(C.exam&&!C.exam.done&&C.exam.m===C.m){e.preventDefault();e.stopImmediatePropagation();UI.sheet={kind:"exam"};render();toast("Your midterm comes first.");}},true);
const _nm=nextMonth;nextMonth=function(){if(C&&C.exam&&!C.exam.done&&C.exam.m===C.m&&!C.pending)gradeExam(null,true);return _nm.apply(this,arguments);};
function examCard(){const E=C.exam;if(!E||E.m!==C.m)return "";
 return `<section class="panel cl-exam ${E.done?"done":""}"><div class="cl-examic" aria-hidden="true">${examIcon()}</div><div><b>${E.done?`Midterm done: ${E.right} of ${E.items.length}`:"Midterm this month"}</b><span class="small muted">${esc(E.course)} · 4 questions · level ${E.level}</span></div><button class="btn sm ${E.done?"ghost":"gold"}" data-h="${reg(()=>{UI.sheet={kind:"exam"};render();})}">${E.done?"Review":"Start"}</button></section>`;}
const examIcon=()=>`<svg viewBox="0 0 40 40"><rect x="7" y="4" width="26" height="32" rx="3" fill="#1E5A7A"/><rect x="10" y="9" width="20" height="2.4" rx="1" fill="#FBF8F2"/><rect x="10" y="15" width="16" height="2" rx="1" fill="#FBF8F2" opacity=".8"/><rect x="10" y="20" width="18" height="2" rx="1" fill="#FBF8F2" opacity=".8"/><circle cx="28" cy="29" r="7" fill="#FDC700"/><path d="M25,29 l2,2 l4,-4" stroke="#231B00" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;

/* internship skills challenge: every major, fresh questions, harder each time */
const MAJOR_TASK={cs:"Coding challenge",cmpm:"Game logic challenge",bme:"Finance and accounting challenge",psych:"Research methods challenge",marine:"Field science challenge",envs:"Environmental data challenge",mcd:"Lab science challenge",film:"Production budget challenge",politics:"Policy analysis challenge",art:"Studio business challenge",edu:"Classroom data challenge"};
for(const k of Object.keys(MAJORS)){if(!CHAL[k])CHAL[k]={n:MAJOR_TASK[k]||"Skills challenge",qs:[]};else CHAL[k].n=MAJOR_TASK[k]||CHAL[k].n;}
startChallenge=function(){
 const P=CHAL[C.major],n=C.chalN=(C.chalN||0)+1,lv=Math.min(3,1+Math.floor((n-1)/2));
 C.chal={items:X.build(X.subjectsFor(C.major),lv,3).map(X.asMC),i:0,right:0,lv};C.flags.chalQ=qOf(C.m)+yearOf(C.m);C.queue.unshift({k:"challenge"});
 return{t:`You sat down for the ${P.n.toLowerCase()}: 3 questions at level ${lv}, the kind interviewers ask.`,why:"Practicing real tasks in your field makes you a stronger internship candidate. Each try is new, and they get harder."};
};
EV.challenge=()=>{const P=CHAL[C.major],K=C.chal;if(!K||!K.items)return{title:P.n,text:"Your challenge expired.",choices:[{l:"OK",go(){C.chal=null;return"";}}]};const Q=K.items[K.i];
 return{title:`${P.n} · ${K.i+1} of 3`,where:`${MAJORS[C.major].n} · level ${K.lv}`,text:Q.q,code:true,choices:Q.o.map((o,j)=>({l:o,s:"",go(){const ok=j===Q.a;if(ok)K.right++;K.i++;
  if(K.i<3){C.queue.unshift({k:"challenge"});return{t:ok?"Correct.":`Not quite. The answer is: ${Q.o[Q.a]}`,k:ok?"k-good":"",why:Q.why};}
  const gain=[0,0.03,0.06,0.1][K.right];C.career.skill=Math.min(0.15,(C.career.skill||0)+gain);C.career.exp+=K.right*0.1;C.chal=null;
  return{t:`${ok?"Correct.":`Not quite. The answer is: ${Q.o[Q.a]}.`} You got ${K.right} of 3. ${gain?"Your internship odds went up.":"Try again next quarter."}`,k:K.right>=2?"k-good":"",why:Q.why};}}))};};
/* summer internship tasks: July and August, scored like a work review */
EV.interntask=()=>{const K=C.itask;const Q=K.items[K.i];
 return{title:`Internship task · ${K.i+1} of 3`,where:`${C.career.intern&&C.career.intern.co||"Your internship"} · level ${K.lv}`,text:Q.q,code:true,choices:Q.o.map((o,j)=>({l:o,go(){const ok=j===Q.a;if(ok)K.right++;K.i++;
  if(K.i<3){C.queue.unshift({k:"interntask"});return{t:ok?"Your manager signed off on it.":`Your manager sent it back. The answer was: ${Q.o[Q.a]}`,k:ok?"k-good":"",why:Q.why};}
  C.career.perf=(C.career.perf||50)+[-6,2,8,14][K.right];C.itask=null;
  return{t:`${K.right} of 3 tasks right. ${K.right>=2?"Your manager noticed.":"Your manager suggested you ask more questions."}`,k:K.right>=2?"k-good":"",why:"Internship reviews look at real work. Strong reviews lead to return offers and better references."};}}))};};

/* ======================= 1. JOB BOARD ======================= */
/* wages: UCSC student jobs about $18.50/hr; off-campus pay is a game estimate (CA minimum wage $16.90 in 2026) */
const NEWJOBS={
 dining:{n:"Dining hall crew",where:"UCSC Dining · college dining halls",on:true,ws:"either",wage:18.5,hours:10,sched:"Weeknight dinner shifts, 5 to 9 pm",apply:"Short online application. No experience needed.",flex:"Shifts fit around classes",why:"Campus jobs schedule around your classes and finals.",odds:()=>.75,img:"dining"},
 workstudy:{n:"Library circulation assistant",where:"McHenry Library",on:true,ws:"only",wage:18.5,hours:10,sched:"Mornings or evenings at the front desk",apply:"Work-Study award required. Apply through the campus job system.",flex:"Quiet, you can study on slow shifts",why:"Work-Study jobs are paid partly from your aid award, so many campus offices hire Work-Study students first.",odds:()=>.85,study:.15,img:"library"},
 tutor:{n:"Peer tutor",where:"Learning Support Services",on:true,ws:"either",wage:20,hours:6,sched:"Two evening sessions a week",apply:"3.3 GPA, one quarter of grades, a short teaching demo.",flex:"A few hours, great for your résumé",why:"Tutoring pays more than most campus jobs and counts as experience.",req:()=>cumGpa()&&cumGpa()<3.3?"Needs a 3.3 GPA":!C.gpas.length?"Needs one quarter of grades":"",odds:()=>.6,exp:.12,img:"tutor"},
 rec:{n:"Rec front desk",where:"East Field House",on:true,ws:"either",wage:18.5,hours:8,sched:"Early mornings and weekends",apply:"Online application and CPR training in the first month (paid).",flex:"Quiet early shifts",why:"Early shifts leave your afternoons free for class and study.",odds:()=>.7,img:"rec"},
 baytree:{n:"Store cashier",where:"Bay Tree Campus Store",on:true,ws:"either",wage:18.5,hours:10,sched:"Daytime shifts, busy the first two weeks of each quarter",apply:"Online application. Customer service experience helps.",flex:"Busy at quarter start, calm after",why:"Retail on campus works around exam weeks.",odds:()=>.75,img:"store"},
 research:{n:"Research assistant",where:"A lab in your major",on:true,ws:"either",wage:19,hours:8,sched:"Set lab hours each week",apply:"Year 2+, declared major, 3.0 GPA. Email a professor with your résumé.",flex:"Real work in your field",why:"Research experience is one of the strongest things you can put on an internship application.",req:()=>yearOf(C.m)<2?"Year 2 and up":!C.major?"Declare a major first":cumGpa()<3?"Needs a 3.0 GPA":"",odds:()=>clamp(.3+(cumGpa()-3)*.4+(C.career.skill||0)*.8,.15,.8),exp:.25,img:"lab"},
 nonprofit:{n:"After-school tutor",where:"A Santa Cruz youth nonprofit",on:false,ws:"only",wage:19,hours:8,sched:"Weekday afternoons, 3 to 6 pm",apply:"Work-Study award required, plus a background check. Off-campus Work-Study is only at tax-exempt nonprofits.",flex:"Meaningful work, fixed afternoons",why:"Off-campus Work-Study exists, but only at nonprofit, non-political, non-religious community organizations.",odds:()=>.75,exp:.1,img:"kids",est:true},
 cafe:{n:"Barista",where:"A café on Pacific Ave",on:false,ws:"no",wage:19.5,hours:14,sched:"Weekend opening shifts, 6 am to noon",apply:"Walk in with a résumé. Weekend availability required.",flex:"$17.50/hr plus about $2/hr in tips (estimate)",why:"Off-campus jobs often give more hours, but they don't plan around your exams.",odds:()=>.7,stress:2,sdi:.013,img:"cafe",est:true},
 grocery:{n:"Grocery clerk",where:"A Westside grocery store",on:false,ws:"no",wage:18,hours:16,sched:"Evenings and weekends",apply:"Online application and an interview. Must be 18+.",flex:"Steady hours, set by the store",why:"More hours means more money, and less time for classes. Over about 15 hours a week, grades start to slip.",odds:()=>.8,stress:3,sdi:.013,img:"grocery",est:true},
 retail:{n:"Sales associate",where:"A shop on Pacific Ave",on:false,ws:"no",wage:18,hours:14,sched:"Weekend shifts, less flexible at finals",apply:"Walk in or apply online.",flex:"Weekend shifts",why:"Off-campus jobs often give more hours, but they don't plan around your exams.",odds:()=>.8,stress:2,sdi:.013,img:"retail",est:true},
 gig:{n:"Food delivery driver",where:"Delivery app",on:false,ws:"no",wage:22,hours:12,sched:"Whenever you want",apply:"Sign up in the app. Needs a phone and a bike or car.",flex:"Work whenever you want",why:"Gig apps pay per delivery and take no taxes out. Set aside about 15% for taxes, and gas comes out of your pocket.",odds:()=>.95,gig:true,img:"gig",est:true}
};
for(const k of Object.keys(JOBS))delete JOBS[k];Object.assign(JOBS,NEWJOBS);
const WS_MAX_HRS=15;
function wsAward(){return C.wsAward||0;}
const wsLeft=()=>Math.max(0,wsAward()-(C.wsEarned||0));
const isWS=()=>!!(C.jobWS&&C.job&&JOBS[C.job]);
const _take=takeJob;takeJob=function(id){_take(id);const J=JOBS[id];if(!J)return;
 C.jobWS=J.ws==="only"||(J.ws==="either"&&J.on&&wsLeft()>0);if(C.jobWS)C.fin.hours=Math.min(C.fin.hours,WS_MAX_HRS);};
const _apply=applyJob;applyJob=function(id){const J=JOBS[id];
 if(J&&J.ws==="only"&&wsLeft()<=0){UI.outcome={title:J.n,text:wsAward()?"Your Work-Study award for this year is used up, so this job can't hire you until next fall.":"This job is Work-Study only, and you don't have a Work-Study award this year.",why:"Federal Work-Study is part of some financial aid offers, based on need from your FAFSA or Dream Act application. It isn't automatic, and funds are limited."};UI.sheet={kind:"outcome"};render();return;}
 return _apply(id);};
function jobArt(k){
 const I=(art,c,x,y,s,id)=>window.SHOPART?`<g transform="translate(${x} ${y}) scale(${s/100})">${SHOPART.icon(id?{art,id}:art,c).replace(/^<svg[^>]*>/,"").replace(/<\/svg>$/,"")}</g>`:"";
 const BG={dining:["#F6E4D2","#E8735A"],library:["#E3E9EE","#1E5A7A"],tutor:["#EEF3E6","#4E6A1E"],rec:["#E6F0F4","#22677A"],store:["#E6ECF4","#003C6C"],lab:["#ECEAF6","#5E4790"],kids:["#FFF1D6","#D9A21F"],cafe:["#F1E7DC","#7A5230"],grocery:["#E8F2E6","#2E6B4F"],retail:["#F7E6EE","#B03A5B"],gig:["#FCE8DE","#C4553D"]}[k]||["#EEE","#888"];
 const scene={dining:I("burrito","",8,14,44)+I("pizza","",50,18,40),library:I("books","#1E5A7A",10,12,46)+I("books","#C4663A",48,16,42),tutor:`<rect x="12" y="14" width="66" height="40" rx="3" fill="#2F4A3A"/><text x="45" y="40" font-family="Figtree,sans-serif" font-size="14" font-weight="700" fill="#FBF8F2" text-anchor="middle">x² + 2x</text>`,
  rec:`<rect x="14" y="34" width="62" height="6" rx="3" fill="#3E4652"/><rect x="10" y="24" width="10" height="26" rx="3" fill="#22677A"/><rect x="70" y="24" width="10" height="26" rx="3" fill="#22677A"/>`,store:I("hoodie","#003C6C",8,8,50,"slughoodie")+I("cap","#003C6C",52,20,38,"ballcap"),lab:`<path d="M38,12 L52,12 L52,28 L66,58 L24,58 L38,28 Z" fill="#B9A3E3"/><path d="M30,46 L60,46 L66,58 L24,58 Z" fill="#5E4790"/><circle cx="44" cy="40" r="3" fill="#fff" opacity=".7"/>`,
  kids:I("books","#D9A21F",6,16,42)+`<circle cx="64" cy="30" r="9" fill="#F2C9A0"/><rect x="54" y="40" width="20" height="20" rx="6" fill="#2F8F9D"/>`,cafe:I("latte","",10,12,46)+I("croissant","",48,22,40),grocery:`<path d="M14,22 L22,22 L30,48 L68,48 L74,30 L26,30" fill="none" stroke="#2E6B4F" stroke-width="4" stroke-linejoin="round"/><circle cx="34" cy="56" r="4" fill="#2E6B4F"/><circle cx="62" cy="56" r="4" fill="#2E6B4F"/><circle cx="44" cy="26" r="7" fill="#D9473B"/><circle cx="58" cy="24" r="6" fill="#9FC25A"/>`,
  retail:I("tee","#B03A5B",8,10,46)+`<path d="M58,22 l16,0 l6,8 l-6,8 l-16,0 Z" fill="#FDC700"/><text x="68" y="33" font-family="Figtree,sans-serif" font-size="7" font-weight="800" fill="#231B00" text-anchor="middle">$</text>`,gig:I("bike","#C4553D",4,8,54,"newbike")+`<rect x="58" y="22" width="22" height="20" rx="3" fill="#C4553D"/><rect x="58" y="22" width="22" height="5" fill="#8A3D2A"/>`}[k]||"";
 return `<svg viewBox="0 0 90 66" class="cl-jobart sc" aria-hidden="true"><rect width="90" height="66" rx="8" fill="${BG[0]}"/><rect x="0" y="58" width="90" height="8" fill="${BG[1]}" opacity=".18"/>${scene}</svg>`;
}
const wsTag=J=>J.ws==="only"?`<span class="cl-tag ws">Work-Study only</span>`:J.ws==="either"?`<span class="cl-tag either">Work-Study or regular</span>`:`<span class="cl-tag reg">Regular job</span>`;
function monthly(J){const gross=J.wage*J.hours*WEEKS,tax=J.gig?0:TAX+(J.sdi||0);return{gross,net:gross*(1-tax)};}
function effects(J){const out=[];if(J.hours>15)out.push("Over 15 hours: grades start to slip");else if(J.hours<=8)out.push("Light hours: easy on grades");else out.push("Moderate hours");if(J.stress)out.push("More stress at finals");if(J.study)out.push("Some study time on shifts");if(J.exp)out.push("Counts as experience for internships");if(J.gig)out.push("No taxes taken out: you owe them in April");return out;}
jobsPanel=function(){
 const J=jobNow(),ins=inSchool(),aw=wsAward();
 let h=`<section class="panel cl-jobs"><div class="ph"><h3>Work</h3>${J||C.fin.hours?`<span class="mono">${wg(C.fin.wage)}/hr</span>`:""}</div>`;
 /* Work-Study status card */
 h+=`<div class="cl-ws ${aw?"yes":"no"}"><b>${aw?`Your Work-Study award: ${money(aw)} this school year`:"No Work-Study award this year"}</b>
  ${aw?`<div class="cl-wsbar" role="img" aria-label="${money(C.wsEarned||0)} of ${money(aw)} earned">${`<i style="width:${Math.min(100,(C.wsEarned||0)/aw*100)}%"></i>`}</div><span class="small">${money(C.wsEarned||0)} earned, ${money(wsLeft())} left. When it runs out, Work-Study pay stops until next fall. Unused money doesn't carry over.</span>`
  :`<span class="small">Federal Work-Study comes with some aid offers, based on financial need from your FAFSA or Dream Act application. It isn't automatic and funds are limited, so file early. You can still take any regular job.</span>`}
  <span class="small muted">UCSC rules (Dec 2026): usually up to $3,000 a year, at least 6 units, up to 15 hours a week during classes.</span></div>`;
 if(C.fin.hours>0){const gross=C.fin.wage*C.fin.hours*WEEKS,net=gross*(1-jobTax());
  h+=`<div class="cl-myjob">${jobArt(J?J.img:"dining")}<div><p class="big">${esc(J?J.n:"Campus job")}</p><p class="muted small">${esc(J?J.where:"")}${isWS()?" · paid from your Work-Study award":""}</p></div></div>
  <div class="kv small"><span>Hours a week</span><span>${C.fin.hours}</span></div>
  <div class="kv small"><span>Monthly pay before tax</span><span>${money(gross)}</span></div>
  <div class="kv small"><span>${J&&J.gig?"Taxes taken out (none; you owe them in April)":"After tax"+(J&&J.sdi?" and SDI":"")}</span><span class="good">${money(net)}</span></div>
  <button class="btn sm ghost" data-h="${reg(()=>{UI.sheet={kind:"confirm",text:"Quit your job? Your paychecks stop next month.",yes:()=>{say(`You left your job${J?" as a "+J.n.toLowerCase():""}.`);C.job=null;C.fin.hours=0;C.jobWS=false;}};render();})}">Quit job</button>`;}
 else h+=`<p class="hint">No job right now. Pick one from the board below.</p>`;
 const f=UI.jobF||"all";
 h+=`<h4 class="jbh">Job board</h4><p class="hint">Applying uses one action. Pay shown is before taxes. ${C.fin.hours>0?"A new job replaces your current one.":""}</p>
 <div class="seg cl-jf">${[["all","All"],["on","On campus"],["off","Off campus"],["ws","Work-Study"]].map(([k,l])=>`<button class="chip ${f===k?"on":""}" aria-pressed="${f===k}" data-h="${reg(()=>{UI.jobF=k;render();})}">${l}</button>`).join("")}</div>
 <div class="cl-board">${Object.entries(JOBS).filter(([k,j])=>k!==C.job&&(f==="all"||(f==="on"&&j.on)||(f==="off"&&!j.on)||(f==="ws"&&j.ws!=="no"))).map(([k,j])=>{
  const lock=j.req?j.req():"",need=!ins&&!j.gig?"School year only":"",wsNeed=j.ws==="only"&&wsLeft()<=0?(aw?"Work-Study award used up":"Needs a Work-Study award"):"",why=lock||need||wsNeed,m=monthly(j);
  return `<article class="cl-job ${why?"locked":""}">${jobArt(j.img)}<div class="cl-jb"><div class="cl-jt"><b>${esc(j.n)}</b>${wsTag(j)}<span class="cl-tag ${j.on?"on":"off"}">${j.on?"On campus":"Off campus"}</span></div>
   <span class="small muted">${esc(j.where)}</span>
   <dl class="cl-jd"><div><dt>Pay</dt><dd>${wg(j.wage)}/hr${j.est?' <span class="sh-est">est.</span>':""}</dd></div><div><dt>Hours</dt><dd>${j.hours} a week</dd></div><div><dt>Per month</dt><dd>about ${money(m.gross)} (${money(m.net)} after tax)</dd></div><div><dt>Schedule</dt><dd>${esc(j.sched)}</dd></div><div><dt>To apply</dt><dd>${esc(j.apply)}</dd></div></dl>
   <p class="cl-fx small">${effects(j).map(esc).join(" · ")}</p>
   ${why?`<span class="small jlock">${esc(why)}</span>`:`<button class="btn sm" data-h="${reg(()=>applyJob(k))}" ${C.energy<1?'aria-disabled="true"':""}>${C.fin.hours>0?"Switch to this job":"Apply · 1 action"}</button>`}</div></article>`;}).join("")}</div>
 <p class="hint small">On-campus pay is about what UCSC student jobs pay. Off-campus pay is a game estimate; California's minimum wage is $16.90 an hour in 2026.</p></section>`;
 const odds=Math.round(internOdds()*100),k=C.career;
 h+=`<section class="panel"><div class="ph"><h3>Internships and opportunities</h3><span class="mono">${odds}%</span></div>
  <p class="hint">Your odds of landing a summer internship right now. Applications open in the spring.</p>${meter(odds,tone(odds),"Internship odds")}
  <ul class="facts"><li>GPA: ${cumGpa()?cumGpa().toFixed(2):"no grades yet"} ${cumGpa()>=3.3?"(strong)":""}</li><li>Work experience: ${k.exp>=1.5?"solid":k.exp>=.5?"some":"little so far"}</li><li>Major club: ${C.flags.clubMajor?"member":"not yet"}</li>
  <li>${C.major?`${esc(CHAL[C.major].n)} boost: +${Math.round((k.skill||0)*100)}% (up to +15%)`:"The skills challenge unlocks when you declare a major"}</li></ul>
  <p class="hint">Raise your odds with grades, a job or research in your field, a major club, and the skills challenge in Activities.</p></section>`;
 return h;
};
LESSONS.workstudy={ic:"🎓",t:"Work-Study isn't automatic",c:"Federal Work-Study is part of some aid offers, based on need. You still have to find and get hired for a Work-Study job, the award has a yearly cap, and once you've earned it, Work-Study pay stops. Unused Work-Study doesn't roll over.",tip:"File the FAFSA or Dream Act application early. Work-Study money is first come, first served."};

/* ======================= 5. GROCERIES ======================= */
const G=()=>window.SHOPDATA&&SHOPDATA.GROCERS||[];
const grocer=()=>G().find(g=>g.id===(C.grocer||"tj"))||G()[0];
const cooking=()=>C.home!=="campus"||!inSchool();
function setGrocer(id){const a=grocer(),b=G().find(g=>g.id===id);if(!a||!b||a===b)return;C.fin.food=Math.round(C.fin.food/a.mult*b.mult);C.grocer=id;say(`You switched your grocery run to ${b.n} on ${b.where}.`);save();render();}
function grocerPanel(){
 if(!G().length)return "";const cur=grocer(),base=C.fin.food/cur.mult;
 return `<section class="panel cl-groc"><div class="ph"><h3>Where you buy groceries</h3><span class="small muted">${cooking()?"You cook for yourself":"Meal plan now"}</span></div>
 <p class="hint">${cooking()?"Where you shop changes your food bill every month.":"On the meal plan you eat in the dining halls. This matters in summer and once you move off campus."}</p>
 <div class="cl-gl">${G().map(g=>`<button class="cl-g ${g===cur?"on":""}" aria-pressed="${g===cur}" data-h="${reg(()=>setGrocer(g.id))}"><b>${esc(g.n)}</b><span class="small">${esc(g.where)}, Santa Cruz</span><span class="small muted">${esc(g.line)}</span><span class="cl-gp">about ${money(base*g.mult)} a month <span class="sh-est">est.</span></span></button>`).join("")}</div>
 <p class="hint small">Real stores and addresses. The monthly amounts are game estimates for a student cooking most meals, not the stores' prices. CalFresh EBT works at most grocery stores.</p></section>`;
}
const _money=moneyTab;moneyTab=function(){const h=_money();const k='<section class="panel">';const i=h.lastIndexOf(k);return h+grocerPanel();};

/* ======================= 4. MOVE-IN CHOICES SHOW UP ======================= */
function grant(ids,label,total){
 if(!window.SHOP||!SHOP.on())return [];SHOP.init();const S=C.shop,D=SHOPDATA,got=[];
 for(const[id,color]of ids){const i=D.item(id);if(!i)continue;const o={uid:"o"+(S.nid++),id,color:color||i.colors[0],m:C.m,list:i.price,paid:i.price,glow:i.joy*.6,how:"debit",from:label};
  if(i.kind==="room"){const cap=D.SPACE[C.home==="campus"?"campus":C.home==="family"?"family":C.home==="own"?"own":"shared"].slots[i.slot]||0,used=S.owned.filter(x=>!x.gone&&x.placed&&D.item(x.id).slot===i.slot).length;if(used<cap)o.placed=true;}
  S.owned.push(o);got.push(i.n.toLowerCase());}
 S.stats.spent+=total||0;return got;
}
const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
const wrapEv2=(k,f)=>{const o=EV[k];if(!o)return;EV[k]=function(){return f(o.apply(this,arguments));};};
wrapEv2("movein",e=>{const c=e.choices&&e.choices.find(x=>/^Decorate together/.test(x.l));if(!c)return e;const go=c.go;
 c.s="String lights, a rug, a print and a desk lamp for your side";c.go=function(){const r=go();const got=grant([["lights","gold"],["rug","sage"],["poster","teal"],["desklamp","gold"]],"Move-in day",120);
  return got.length?{t:`You and ${roomie()?roomie().name:"your roommate"} spent $120 at the store: ${list(got)}. They're up in your room now, and the desk lamp helps a little with studying.`,why:"Things you use every day, like a good lamp, keep paying you back. Your room card shows everything you've bought."}:r;};return e;});
wrapEv2("furnish",e=>{const off=/apartment/i.test(e.title);for(const c of e.choices||[]){const go=c.go;
 if(/^Buy new and pay now|^Buy new with 4/.test(c.l)){c.go=function(){const r=go();const got=off?grant([["newchair","black"],["newfridge","white"],["floorlamp","white"],["rug","mustard"]],"First apartment",0):grant([["laptop","heather"]],"New laptop",0);const t=r&&(r.t||r);return Object.assign(typeof r==="object"?r:{},{t:`${t} ${got.length?`In your room now: ${list(got)}.`:""}`});};}
 if(/^Buy used|^Buy refurbished/.test(c.l)){c.go=function(){const r=go();const got=off?grant([["usedchair","black"],["usedfridge","white"]],"First apartment",0):grant([["laptop","sky"]],"Refurbished laptop",0);const t=r&&(r.t||r);return Object.assign(typeof r==="object"?r:{},{t:`${t} ${got.length?`In your room now: ${list(got)}.`:""}`});};}}
 return e;});

/* ======================= 8. ROOMMATES ======================= */
TRAITS.spend=[["saver","Saver"],["spender","Spender"]];
const _rt=randTraits;randTraits=function(){return Object.assign(_rt(),{spend:pick(["saver","spender"])});};
const ROOM_CAP={campus:2,shared:4,own:1,family:0};
const capNow=()=>ROOM_CAP[C.home]||0;
const roommates=()=>people("roommate");
const UTIL_TOTAL=300;// a shared house's monthly utilities and internet, game estimate
function splitUtils(){if(C.home!=="shared"&&C.home!=="own")return;const n=roommates().length;C.fin.utils=Math.max(40,Math.round(UTIL_TOTAL*(C.home==="own"?.6:1)/(n+1)));}
function rentShare(){if(C.home!=="own")return;C.ownRent=C.ownRent||C.rent;C.rent=Math.round(C.ownRent/(roommates().length?2:1));}
function addRoommate(){
 if(roommates().length>=capNow()){toast(C.home==="family"?"You live with family right now.":`Your ${C.home==="campus"?"dorm room":"place"} has room for ${capNow()} roommate${capNow()===1?"":"s"}.`);return;}
 const p=person("roommate",{gender:pick(["woman","man"])});p.traits=randTraits();p.bond=60;C.people.push(p);splitUtils();rentShare();
 say(C.home==="campus"?`${p.name} moved into your room.`:`${p.name} moved in. Utilities are split ${roommates().length+1} ways now${C.home==="own"?", and so is the rent":""}.`);
 if(C.home==="shared"||C.home==="own")teach("jointlease");
 UI.sheet={kind:"editperson",id:p.id};save();render();
}
function removeRoommate(p,replace){
 const off=C.home==="shared"||C.home==="own";
 UI.sheet={kind:"confirm",text:off?`${p.name} moves out. Shared leases make every tenant responsible for the rent, so you cover their share for a month (${money(C.rent)}) while the room is empty.`:`Ask Housing for a room change for ${p.name}? It's free, but it takes a few weeks of awkwardness.`,yes:()=>{
  p.alive=false;p.removed=true;p.rel="former";
  if(off){C.cash-=C.rent;C.spent.housing+=C.rent;teachHard("jointlease");}fx({stress:off?4:2});
  say(off?`${p.name} moved out. You covered ${money(C.rent)} of their share while the room sat empty.`:`${p.name} switched rooms through Housing.`);
  splitUtils();rentShare();
  if(replace)addRoommate();else{save();render();}}};render();
}
roomieTick=function(){
 if(C.home==="family")return;const sh=window.SHOP&&SHOP.on();
 for(const r of roommates()){if(!r.traits)continue;const t=r.traits;
  const sleepFix=sh&&SHOP.activeFx("sleep"),tidyFix=sh&&SHOP.activeFx("tidy");
  if(t.tidy==="messy"&&!(tidyFix&&pr(.5))&&pr(.25)){fx({stress:2});r.bond=clamp(r.bond-2);}
  if(t.sched==="night"&&!sleepFix&&inSchool()&&pr(.2))fx({health:-1});
  if(t.vibe==="social"&&pr(.3))fx({social:2,happy:1});
  if(t.spend==="spender"&&pr(.25)){C.cash-=15;C.spent.fun+=15;fx({happy:1});}
  if(t.spend==="saver"&&C.home!=="campus"&&pr(.3)){C.cash+=12;}
 }
};
function sharedPanel(){
 const rs=roommates(),cap=capNow(),off=C.home==="shared"||C.home==="own";
 const home={campus:"Dorm room",shared:"Shared house",own:"Your own place",family:"Family home"}[C.home]||"Home";
 let h=`<section class="panel cl-rm"><div class="ph"><h3>Roommates and shared costs</h3><span class="small muted">${rs.length} of ${cap} · ${home}</span></div>`;
 if(!cap)h+=`<p class="hint">Living with family: no roommates to add right now.</p>`;
 else{
  h+=`<p class="hint">${C.home==="campus"?"A dorm room holds up to 3 people (a triple). Your housing bill covers rent and utilities, so roommates change your days, not your bills.":C.home==="own"?"A studio can take one roommate. Adding someone splits the rent and utilities, but both names go on the lease.":"A shared house can hold up to 5 people. Utilities and internet (about $300 a month here, estimate) are split evenly."}</p>`;
  if(off)h+=`<div class="kv small"><span>Your share of utilities</span><span>${money(C.fin.utils)} a month</span></div>${C.home==="own"?`<div class="kv small"><span>Your share of rent</span><span>${money(C.rent)} a month</span></div>`:""}`;
  h+=rs.map(r=>{const t=r.traits||{};const fxs=[t.tidy==="messy"?"messy: adds stress":"neat: calm room",t.sched==="night"?"night owl: can cost you sleep":"early bird",t.vibe==="social"?"social: pulls you out more":"quiet",t.spend==="spender"?"spender: about $15 extra on outings now and then":"saver: shares groceries"].join(" · ");
   return `<div class="cl-rmr"><b>${esc(r.name)}</b><span class="small muted">${esc(fxs)}</span><div class="btns"><button class="btn sm ghost" data-h="${reg(()=>{UI.sheet={kind:"editperson",id:r.id};render();})}">Edit</button><button class="btn sm ghost" data-h="${reg(()=>removeRoommate(r,true))}">Replace</button><button class="btn sm ghost" data-h="${reg(()=>removeRoommate(r,false))}">Remove</button></div></div>`;}).join("");
  h+=rs.length<cap?`<button class="btn sm" data-h="${reg(addRoommate)}">Add a roommate</button>`:`<p class="hint small">That's the limit for this ${C.home==="campus"?"room":"place"}.</p>`;
 }
 return h+`</section>`;
}
const _people=peopleTab;peopleTab=function(){const h=_people();const j=h.indexOf("Add a family member"),i=j>0?h.lastIndexOf("<button",j):-1;return i>0?h.slice(0,i)+sharedPanel()+h.slice(i):h+sharedPanel();};
/* the edit sheet gets the new money trait (TRAITS.spend) and a label for it */
const _eps=editPersonSheet;editPersonSheet=function(p){return _eps(p).replace(/<span class="kicker">undefined<\/span>/,'<span class="kicker">Money</span>').replace("and a social one pulls you out more.","a social one pulls you out more, and a spender tempts you into extra outings.");};

/* ======================= wiring ======================= */
function initLife(){
 if(!C)return;C.acts=C.acts||[];C.examHist=C.examHist||[];if(C.grocer==null)C.grocer="tj";
 if(C.wsAward==null){C.wsAward=C.city==="outofstate"&&C.wealth!=="low"?0:C.wealth==="low"?3000:C.wealth==="mid"?(pr(.6)?2000:0):0;}
 if(C.wsEarned==null)C.wsEarned=0;
 if(C.job==="workstudy"||C.job==="nonprofit")C.jobWS=true;
 if(C.jobWS==null)C.jobWS=false;
}
function afterMonthStart(){
 initLife();const mi=moOf(C.m);
 if(mi===0){C.wsEarned=0;if(C.wsAward>0&&C.m>0)say(`Your Work-Study award resets for the new school year: ${money(C.wsAward)}.`);}
 /* Work-Study pay draws down the award */
 if(isWS()&&inSchool()&&C.fin.hours>0){const J=JOBS[C.job],gross=C.fin.wage*C.fin.hours*WEEKS,before=wsLeft();C.wsEarned=(C.wsEarned||0)+gross;
  if(before>200&&wsLeft()<=200&&wsLeft()>0)say(`Work-Study notice: about ${money(wsLeft())} left on your award this year.`,"k-bad");
  if(wsLeft()<=0){teach("workstudy");if(J&&J.ws==="only"){say(`Your Work-Study award ran out, so your ${J.n.toLowerCase()} job can't pay you until next fall. You'll need another job to keep earning.`,"k-bad");C.job=null;C.fin.hours=0;C.jobWS=false;}
   else{C.jobWS=false;say(`Your Work-Study award ran out. ${J?J.where:"Your job"} moved you to regular payroll, so your pay continues.`,"");}}}
 if(inSchool()&&MID.includes(mi)&&!(C.exam&&C.exam.m===C.m))makeExam();
 if(!inSchool()&&C.summer==="intern"&&(mi===10||mi===11)&&C.career.intern){const n=C.itN=(C.itN||0)+1;C.itask={items:X.build(X.subjectsFor(C.major),Math.min(3,1+n),3).map(X.asMC),i:0,right:0,lv:Math.min(3,1+n)};C.queue.push({k:"interntask"});}
 splitUtils();
}
const _fix=fixState;fixState=function(){_fix();if(C){if(C.energy>ACTS_N)C.energy=ACTS_N;initLife();}};
const _sheet=sheet;sheet=function(){const S0=UI.sheet;if(S0&&S0.kind==="exam"&&C&&C.exam){return `<div class="ov"><div class="sheet cl-sheet" role="dialog" aria-label="Midterm">${examSheet()}</div></div>`;}return _sheet();};
const _life=lifeTab;lifeTab=function(){const h=_life();const card=examCard();if(!card)return h;const i=h.indexOf('<section class="diary');return i>0?h.slice(0,i)+card+h.slice(i):h+card;};
const _school=schoolTab;schoolTab=function(){const h=_school();const card=examCard();if(!card)return h;const i=h.indexOf('<section class="panel">');return i>0?h.slice(0,i)+card+h.slice(i):card+h;};
window.LIFE={grade:gradeExam,makeExam,grocerPanel,sharedPanel,addRoommate,removeRoommate,setGrocer,jobArt,wsLeft};
})();
