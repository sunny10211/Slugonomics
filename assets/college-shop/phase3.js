/* ======================= SLUG COLLEGE: PHASE 3 (personal and replayable) =======================
   From the 100-student playtest (Dec 2026), where 75% of a replay's events repeated and scores didn't rise:
   - event memory: the game remembers which side events and month variants you saw last run and favors new ones;
   - run twists: from your second finished run, each new random run starts with one twist;
   - daily run: one shared seed per day, so everyone who plays today gets the same events for the same choices;
   - your room shows your money: a past-due letter after a late payment, your credit score on a sticky note;
   - graduation compares this run with your last one in plain numbers;
   - a calendar file of real upcoming UCSC money dates (from assets/campus-updates.js), made on your device.
   Everything is stored on this device only. */
(function(){
if(typeof render!=="function"||typeof newRun!=="function")return;
const pid=()=>typeof PROF!=="undefined"&&PROF?PROF.id:"guest";
const K={cur:()=>"scSeenCur_"+pid(),prev:()=>"scSeenPrev_"+pid(),runs:()=>"scRuns_"+pid(),last:()=>"scLastRun_"+pid(),twist:()=>"scTwist_"+pid()};

/* ---------- seeded randomness for the daily run ---------- */
const nativeRandom=Math.random;
function mulberry(){let t=window.__rngS=(window.__rngS|0)+0x6D2B79F5|0;if(C&&C.daily&&!C.done)C.rngS=t;
 t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}
/* only the game's own rolls use the seed (menus, art and animations keep the normal random),
   so the same choices on the same day always give the same run */
const seededOn=()=>!!(window.__dailySeed||(C&&C.daily&&!C.done));
function seeded(f){return function(){if(!seededOn()||Math.random===mulberry)return f.apply(this,arguments);Math.random=mulberry;try{return f.apply(this,arguments);}finally{Math.random=nativeRandom;}};}
function useNative(){if(Math.random===mulberry)Math.random=nativeRandom;}
const today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();};
const dayLabel=s=>{const y=Math.floor(s/10000),m=Math.floor(s/100)%100,d=s%100;return new Date(y,m-1,d).toLocaleDateString("en-US",{month:"long",day:"numeric"});};

/* ---------- event memory ---------- */
const isDaily=()=>!!(window.__dailySeed||(C&&C.daily));
function prevSeen(){return lsGet(K.prev(),null)||{wild:[],alts:{}};}
if(typeof pickWild==="function"){
 const _pickWild=pickWild;
 pickWild=function(){
  const seen=isDaily()?[]:prevSeen().wild||[];
  if(!seen.length)return _pickWild();
  C.seenWild=C.seenWild||[];
  const ok=Object.keys(WILD).filter(k=>!C.seenWild.includes(k)&&WILD[k]()),fresh=ok.filter(k=>!seen.includes(k));
  if(!ok.length)return null;
  /* new-to-you events get picked 4 times out of 5 */
  if(!fresh.length||!pr(.8))return _pickWild();
  const k=pick(fresh);C.seenWild.push(k);return k;
 };
}
if(typeof pickMain==="function"&&typeof ALTS!=="undefined"&&typeof MAP!=="undefined"){
 const _pickMain=pickMain;
 pickMain=function(m){
  C.alts=C.alts||{};
  const was=(prevSeen().alts||{})[m],k=MAP[m],a=ALTS[k];
  if(C.alts[m]==null&&a&&was!=null&&!isDaily()){const opts=[k,...a].filter(x=>x!==was);C.alts[m]=pick(opts);}
  return _pickMain(m);
 };
}

/* ---------- run twists ---------- */
const TWISTS={
 famcut:{ok:()=>C.fin.family>0,t:"Run twist: your family's hours got cut. Starting in year 2, they can send a quarter less.",
  month(){if(C.m===12){C.fin.family=Math.round(C.fin.family*.75);if(C.fin.famQ)C.fin.famQ=Math.round(C.fin.famQ*.75);say("Your family is sending a quarter less than last year. Time to look at your budget again.","k-bad");}}},
 latejob:{ok:()=>!!C.job,t:"Run twist: your campus job doesn't start until winter quarter, but you saved $1,500 from a summer job.",
  start(){C.twistJob={job:C.job,hours:C.fin.hours};C.job=null;C.fin.hours=0;C.cash+=1500;},
  month(){if(C.m===4&&C.twistJob&&!C.job){C.job=C.twistJob.job;C.fin.hours=C.twistJob.hours;say("Your campus job started this month. Paychecks begin now.","k-good");}}},
 laptop:{ok:()=>true,t:"Run twist: your laptop died the week before move-in. A refurbished one cost $650.",
  start(){const a=650,c=Math.min(C.cash,a);C.cash-=c;if(a>c){C.debt.card+=a-c;C.card=true;}}},
 scholar:{ok:()=>true,t:"Run twist: you won a $2,000 outside scholarship. You get $1,000 now and $1,000 next fall if your GPA is 3.0 or higher.",
  start(){C.cash+=1000;},
  month(){if(C.m===12){if(cumGpa()>=3){C.cash+=1000;if(C.lastMoney&&C.lastMoney.m===C.m)C.lastMoney.inc.push(["Outside scholarship, second half",1000]);say("Your GPA kept your scholarship: the second $1,000 arrived.","k-good");}else say(`Your ${cumGpa().toFixed(2)} GPA was under 3.0, so the second $1,000 of your scholarship didn't come.`,"k-bad");}}}
};

const _newRun=newRun;
newRun=function(o){
 /* last run's events become "seen" so this run can favor new ones */
 const cur=lsGet(K.cur(),null);if(cur&&(cur.wild||[]).length)lsSet(K.prev(),cur);
 const daily=window.__dailySeed||null;
 if(daily&&typeof PID!=="undefined")PID=1; /* people ids feed some orderings, so a daily run starts them fresh too */
 const r=(daily?seeded(_newRun):_newRun).apply(this,arguments);
 if(!C)return r;
 C.runId=Date.now();
 window.__dailySeed=null;
 if(daily){C.daily=daily;C.rngS=window.__rngS;say(`Daily run for ${dayLabel(daily)}: everyone who plays today gets the same events. Your choices make the difference.`);}
 else if(!C.real&&(lsGet(K.runs(),0)>=1)){
  const last=lsGet(K.twist(),null),ks=Object.keys(TWISTS).filter(k=>k!==last&&TWISTS[k].ok());
  if(ks.length){const k=pick(ks);C.twist=k;lsSet(K.twist(),k);if(TWISTS[k].start)TWISTS[k].start();say(TWISTS[k].t);}
 }
 return r;
};
const _monthStart=monthStart;
monthStart=function(){const r=_monthStart.apply(this,arguments);try{if(C&&C.twist&&TWISTS[C.twist]&&TWISTS[C.twist].month)TWISTS[C.twist].month();}catch(e){console.error(e);}return r;};

/* remember what this run has shown, every time it saves */
const _save=save;
save=function(){const r=_save.apply(this,arguments);try{if(C&&!C.real&&!isDaily())lsSet(K.cur(),{wild:C.seenWild||[],alts:C.alts||{},id:C.runId||0});}catch(e){}return r;};

/* a saved daily run picks its seeded randomness back up */
const _fix=fixState;
fixState=function(){const r=_fix.apply(this,arguments);if(C&&C.daily&&!C.done&&C.rngS!=null)window.__rngS=C.rngS;return r;};

["nextMonth","resolveEvent","pendEv","nextPending","doAct"].forEach(n=>{if(typeof window[n]==="function")window[n]=seeded(window[n]);});
/* scripts loaded after this one (campus-life.js) wrap these again; they use this so their own rolls stay seeded too */
window.scSeeded=seeded;

/* ---------- graduation: this run against the last one ---------- */
function runStats(){return{score:C.score,late:C.credit.late||0,interest:Math.round(C.spent.interest||0),card:Math.round(C.debt.card),sav:Math.round(sav()),gpa:+cumGpa().toFixed(2),short:C.flags.everShort||0,daily:C.daily||null,real:!!C.real};}
const _grad=graduate;
graduate=function(){
 const prev=lsGet(K.last(),null);
 const r=_grad.apply(this,arguments);
 try{C.prevRun=prev;lsSet(K.last(),runStats());lsSet(K.runs(),lsGet(K.runs(),0)+1);
  if(C.daily){const dk="scDaily_"+C.daily;const b=lsGet(dk,0);if(C.score>b)lsSet(dk,C.score);}
  save();}catch(e){console.error(e);}
 return r;
};
window.P3={compare(){
 const a=C.prevRun;if(!a||!!a.real!==!!C.real)return[];const b=runStats(),out=[];
 const n=(d,one,many)=>`${Math.abs(d)} ${Math.abs(d)===1?one:many}`;
 if(b.late!==a.late)out.push(b.late<a.late?`${n(a.late-b.late,"fewer late payment","fewer late payments")}`:`${n(b.late-a.late,"more late payment","more late payments")}`);
 if(Math.abs(b.interest-a.interest)>=50)out.push(b.interest<a.interest?`${$(a.interest-b.interest)} less in card interest`:`${$(b.interest-a.interest)} more in card interest`);
 if(Math.abs(b.sav-a.sav)>=100)out.push(b.sav>a.sav?`${$(b.sav-a.sav)} more in savings`:`${$(a.sav-b.sav)} less in savings`);
 if(b.short!==a.short)out.push(b.short<a.short?`${n(a.short-b.short,"fewer short month","fewer short months")}`:`${n(b.short-a.short,"more short month","more short months")}`);
 if(Math.abs(b.gpa-a.gpa)>=.1)out.push(`GPA ${b.gpa>a.gpa?"up":"down"} ${Math.abs(b.gpa-a.gpa).toFixed(2)}`);
 return out.slice(0,3);
},dailyBest(){return C&&C.daily?lsGet("scDaily_"+C.daily,0):0;},ics:downloadIcs,startDaily};

/* ---------- your room shows your money ---------- */
if(window.SHOPART&&SHOPART.room){
 const _room=SHOPART.room;
 SHOPART.room=function(o){
  let s=_room.apply(this,arguments);
  if(!o||o.edit||!o.details||typeof C==="undefined"||!C||C.done)return s;
  let add="";
  /* on the left wall, facing you: local x runs along the wall, y runs down */
  const wall=(u,z,inner)=>{const x=180-u*16,y=120+u*8-z*11;return `<g transform="matrix(2.6 -1.3 0 1.8 ${x.toFixed(1)} ${y.toFixed(1)})">${inner}</g>`;};
  const late=(C.credit.lateM||[]).some(m=>C.m-m<=3);
  if(late)add+=`<g data-layer="room/detail-pastdue">${wall(8.6,3.6,`<rect x="0" y="0" width="13" height="9" rx=".6" fill="#FFFDF8" stroke="#C9BBA6" stroke-width=".4"/><path d="M0 0 6.5 5 13 0" fill="none" stroke="#C9BBA6" stroke-width=".4"/><rect x="1.5" y="6" width="10" height="2.2" fill="#A3322A"/><circle cx="6.5" cy="-.4" r=".9" fill="#A3322A"/>`)}</g>`;
  const cs=typeof creditScore==="function"?creditScore():null;
  if(cs)add+=`<g data-layer="room/detail-creditnote">${wall(4.2,6.6,`<rect x="0" y="0" width="10" height="9" fill="${cs>=700?"#FDE68A":cs>=640?"#FCD9A8":"#F8C4B8"}"/><rect x="0" y="0" width="10" height="1.6" fill="#000" opacity=".06"/><text x="5" y="6.8" text-anchor="middle" font-family="Figtree,system-ui,sans-serif" font-weight="800" font-size="4.6" fill="#0E1A2B">${cs}</text>`)}</g>`;
  return add?s.replace(/<\/svg>\s*$/,add+"</svg>"):s;
 };
}

/* ---------- personal calendar of real UCSC money dates ---------- */
function downloadIcs(){
 const U=window.CAMPUS_UPDATES;if(!U||!U.dates){toast("Calendar dates aren't available right now");return;}
 const now=new Date(),iso=now.toISOString().slice(0,10);
 const ds=U.dates.filter(d=>(d.e||d.d)>=iso);
 if(!ds.length){toast("No upcoming dates right now. Check back soon.");return;}
 const f=s=>s.replace(/-/g,""),esc2=s=>String(s).replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\n/g,"\\n");
 const next=d=>{const t=new Date(d+"T12:00:00");t.setDate(t.getDate()+1);return t.toISOString().slice(0,10).replace(/-/g,"");};
 const stamp=now.toISOString().replace(/[-:]/g,"").replace(/\.\d+Z$/,"Z");
 const ev=ds.map((d,i)=>["BEGIN:VEVENT",`UID:slugcollege-${f(d.d)}-${i}@slugonomics`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${f(d.d)}`,`DTEND;VALUE=DATE:${next(d.e||d.d)}`,`SUMMARY:${esc2(d.t.en.length>70?d.t.en.slice(0,68).replace(/\s+\S*$/,"")+"…":d.t.en)}`,`DESCRIPTION:${esc2(d.t.en+"\n\nOfficial source: "+d.u)}`,`URL:${d.u}`,"END:VEVENT"].join("\r\n"));
 const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Slugonomics//Slug College//EN","CALSCALE:GREGORIAN","X-WR-CALNAME:UCSC money dates",...ev,"END:VCALENDAR"].join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));a.download="ucsc-money-dates.ics";document.body.appendChild(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);toast(`Saved ${ds.length} upcoming UCSC dates`);
}
function calPanel(){
 const U=window.CAMPUS_UPDATES;if(!U||!U.dates)return"";
 const iso=new Date().toISOString().slice(0,10),ds=U.dates.filter(d=>(d.e||d.d)>=iso);if(!ds.length)return"";
 const nx=ds.slice(0,3).map(d=>`<li><b>${new Date(d.d+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"})}</b> ${esc(d.t.en.split(/[.:]/)[0])}</li>`).join("");
 return `<section class="panel p3cal"><h3>Real UCSC dates, in your calendar</h3><p class="hint">The game is practice. These ${ds.length} dates are real and coming up, each with its official link. The file is made on your device.</p><ul>${nx}</ul><button class="btn sm" id="p3ics">Add ${ds.length} dates to my calendar</button></section>`;
}

/* ---------- daily run ---------- */
function startDaily(){
 let p=typeof PROF!=="undefined"?PROF:null;
 if(!p&&typeof quickProfile==="function"){p=quickProfile();if(!p)return;}
 if(!p)return;
 const seed=today();window.__rngS=seed;window.__dailySeed=seed;
 UIQ.lessons=[];PENDEV=null;
 newRun({name:firstName(p.name),gender:seeded(()=>pick(["woman","man","nonbinary"]))(),city:"santacruz",wealth:"random",ins:"ship",mode:"quick",real:null});
 UI.screen="game";UI.tab="life";UI.sheet=!lsGet("scHowto",0)?{kind:"howto"}:C.pending?{kind:"event"}:null;lsSet("scHowto",1);render();window.scrollTo(0,0);
}
const dailyBtn=()=>{const b=lsGet("scDaily_"+today(),0);return `<button class="more p3daily" id="p3daily">Today's daily run: same events for everyone today${b?` · your best ${b}`:""}</button>`;};

/* ---------- put it on screen ---------- */
const _startScreen=typeof startScreen==="function"?startScreen:null;
if(_startScreen){startScreen=function(){return _startScreen.apply(this,arguments).replace(/<button class="more qscustom"/,m=>dailyBtn()+m);};}
const _create=createScreen;
createScreen=function(){const h=_create.apply(this,arguments);if(!PROF)return h;
 const sc=h.search(/>\s*Start college\s*</),i=sc>0?h.lastIndexOf("<section",sc):h.lastIndexOf("<footer");const card=`<section class="panel p3dailycard"><b>Daily run</b><p class="hint">A random first-year with the same events as everyone playing today, ${dayLabel(today())}.${lsGet("scDaily_"+today(),0)?` Your best today: ${lsGet("scDaily_"+today(),0)}.`:""}</p>${dailyBtn().replace("more p3daily","btn sm ghost p3daily").replace(/Today's daily run: same events for everyone today( · your best \d+)?/,"Play today's daily run")}</section>`;
 return i>0?h.slice(0,i)+card+h.slice(i):h+card;};
const _summary=summary;
summary=function(){let h=_summary.apply(this,arguments);if(!C||!C.done)return h;
 const cmp=P3.compare();
 if(cmp.length)h=h.replace(/(<p class="yb-vs[^"]*">[^<]*)(<\/p>)/,(m,a,b)=>`${a} ${esc(cmp.join(", "))}.${b}`);
 if(C.daily)h=h.replace(/(<p class="yb-vs[^"]*">)/,m=>`${m}Daily run, ${dayLabel(C.daily)}. Your best today: ${P3.dailyBest()}. `);
 const cal=calPanel();
 return cal?h.replace(/<details class="ledger">/,m=>cal+m):h;};
if(typeof moneyTab==="function"){const _m=moneyTab;moneyTab=function(){const h=_m.apply(this,arguments);return C&&!C.done?h+calPanel():h;};}
const _render=render;
render=function(){
 _render.apply(this,arguments);
 const d=document.getElementById("p3daily");if(d)d.onclick=startDaily;
 const c=document.getElementById("p3ics");if(c)c.onclick=downloadIcs;
};
/* the first screen may have drawn before this file loaded */
if(typeof UI!=="undefined"&&["start","create"].includes(UI.screen))render();
})();
