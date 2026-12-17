/* Slugonomics v2. No framework, no build step. Everything a student enters stays in localStorage on their device. */
{
const LANGS=['en','es','ko','zh'],HTML_LANG={en:'en',es:'es',ko:'ko',zh:'zh-CN'},LOCALE={en:'en-US',es:'es-US',ko:'ko-KR',zh:'zh-CN'};
const $=id=>document.getElementById(id);
const get=k=>{try{return JSON.parse(localStorage.getItem('slugo:'+k))}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem('slugo:'+k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- state ---------- */
const DEF={home:'campus',aid:1800,spend:180,rent:1100,job:'none',hours:10,picks:{},plan:[],done:[],cur:null,tool:'pay',need:'short',
 pay:{wage:17.40,hours:10,where:'on'},loan:{amt:3500,type:'unsub',yrs:4},move:{rent:1100,util:80,dep:1100}};
let S=Object.assign(structuredClone(DEF),get('v2')||{});
let LANG=get('lang')||(navigator.language||'en').slice(0,2).toLowerCase();
if(!LANGS.includes(LANG))LANG='en';
const LI=()=>LANGS.indexOf(LANG);
const save=()=>{put('v2',S);window.claude?.hot?.snapshot?.(()=>({S,LANG}))};

const t=(k,...a)=>{const v=STR[k];if(!v)return k;const arr=typeof v==='function'?v(...a):v;return arr[LI()]??arr[0]};
const tx=o=>o?(o[LANG]??o.en):'';
const lastsMsg=w=>w>=11?t('r_lastf'):t('r_lasts',w);
const money=(n,d=0)=>(n<0?'−':'')+new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:d,minimumFractionDigits:d}).format(Math.abs(n));

/* ---------- money rules (sources in strings.js SOURCES) ---------- */
const WEEKS=11;                         // 10 weeks of classes + finals week
const MIN_WAGE_2027=17.40;              // CA DIR, Jan 1 2027
const FED_STD=16600, FED_BR=[[12800,.10],[52025,.12],[109125,.22],[208325,.24],[264550,.32],[661375,.35],[1e12,.37]]; // IRS tax year 2027, single
const CA_STD=5706, CA_CREDIT=153, CA_BR=[[11079,.01],[26264,.02],[41452,.04],[57542,.06],[72724,.08],[371479,.093],[1e12,.103]]; // FTB 2026 (2027 not yet published)
const SDI=0.014, FICA=0.0765, LOAN_RATE=6.52;
const brTax=(x,br)=>{let tax=0,p=0;for(const[top,r]of br){if(x<=p)break;tax+=(Math.min(x,top)-p)*r;p=top}return tax};
function paycheck(wage,hours,where){
 const gross=wage*hours, yr=gross*52;
 const fed=brTax(Math.max(0,yr-FED_STD),FED_BR)/52;
 const ca=Math.max(0,brTax(Math.max(0,yr-CA_STD),CA_BR)-CA_CREDIT)/52;
 const fica=where==='on'?0:gross*FICA, sdi=gross*SDI;
 return {gross,fed,ca,fica,sdi,net:gross-fed-ca-fica-sdi};
}
const pmt=(P,rate,n)=>{const r=rate/100/12;return P<=0?0:P*r/(1-Math.pow(1+r,-n))};

/* the quarter: start with aid+savings, add pay each week, take out rent and spending */
function runway(o={}){
 const st=Object.assign({},S,o.st||{});
 const job=st.job==='none'?0:paycheck(MIN_WAGE_2027,st.hours,st.job).net;
 const rentWk=st.home==='off'?st.rent*12/52:0;
 const start=st.aid+(o.once||0);
 const per=job-rentWk-(st.spend+(o.wk||0));
 const bal=[start];for(let w=1;w<=WEEKS;w++)bal.push(bal[w-1]+per);
 let out=null;for(let w=1;w<=WEEKS;w++)if(bal[w]<0){out=w;break}
 const safe=(start+WEEKS*(job-rentWk))/WEEKS;
 return {bal,out,left:bal[WEEKS],safe,start};
}
/* sum the effects of every decision that touches this quarter, optionally swapping one */
function effects(except,alt){
 let once=0,wk=0,n=0;
 for(const m of MOMENTS){
  const i=m.id===except?alt:S.picks[m.id];
  if(i==null)continue;const o=m.o[i];
  if(o.once||o.wk){once+=o.once||0;wk+=o.wk||0}
  if(m.id!==except)n++;
 }
 return {once,wk,n};
}

/* ---------- icons ---------- */
const P={coin:'<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5V8m0 8v1.5"/>',
 card:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
 pay:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
 snow:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
 home:'<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
 doc:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 12h6M10 16h6"/>',
 form:'<path d="M5 4h14v16H5z"/><path d="m8.5 9 1.5 1.5 3-3M8.5 15h7"/>',
 scale:'<path d="M12 4v16M5 20h14M6 8h12M6 8l-3 6a3 3 0 0 0 6 0zM18 8l-3 6a3 3 0 0 0 6 0z"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
const SLUG=(f='#F4C21B')=>`<path d="M4 62C4 56 14 54 28 52C44 50 52 36 68 31C86 26 102 32 107 45C111 55 106 62 96 62Z" fill="${f}"/><path d="M90 31 93 9M98 33 110 14" stroke="${f}" stroke-width="4.5" stroke-linecap="round"/><circle cx="93" cy="8" r="5" fill="${f}"/><circle cx="110.5" cy="13" r="5" fill="${f}"/><path d="M38 50C50 46 58 38 70 35" stroke="#fff" stroke-opacity=".45" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;

/* ---------- static text ---------- */
function paintText(){
 document.documentElement.lang=HTML_LANG[LANG];
 document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=t(e.dataset.t)});
 $('lang').value=LANG;
}

/* ---------- hero: the trail ---------- */
const W=640,H=300;
const trailPts=(()=>{const pts=[];for(let i=0;i<=WEEKS;i++){const x=40+i*(W-80)/WEEKS;const y=200+Math.sin(i*.9)*22-i*4;pts.push([x,y])}return pts})();
function trees(){
 let s='';const rnd=(i)=>((Math.sin(i*91.7)*43758.5)%1+1)%1;
 for(let layer=0;layer<2;layer++){
  const n=layer?9:13, col=layer?'#0f2620':'#1f4237', base=layer?250:190;
  for(let i=0;i<n;i++){
   const x=i*(W/(n-1))+rnd(i+layer*20)*30-15, h=(layer?120:90)+rnd(i*3+layer)*70, w=h*.28;
   s+=`<path d="M${x} ${base-h}L${x+w/2} ${base}H${x-w/2}Z" fill="${col}"/><rect x="${x-3}" y="${base-6}" width="6" height="${layer?60:14}" fill="${col}"/>`;
  }
 }
 return s;
}
const TREES=trees();
function drawTrail(r){
 const pts=trailPts;
 const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
 const stop=r.out?r.out-1+Math.max(0,Math.min(1,r.bal[r.out-1]/(r.bal[r.out-1]-r.bal[r.out]))):WEEKS;
 const k=Math.floor(Math.min(stop,WEEKS-0.001)),f=stop-k;
 const sx=pts[k][0]+(pts[Math.min(k+1,WEEKS)][0]-pts[k][0])*f, sy=pts[k][1]+(pts[Math.min(k+1,WEEKS)][1]-pts[k][1])*f;
 const goneD=pts.slice(k+1).map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join(' ');
 const doneD=pts.slice(0,k+1).map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join(' ')+` L${sx} ${sy}`;
 const max=Math.max(r.start,1);
 const bars=r.bal.slice(1).map((b,i)=>{const p=pts[i+1];const h=Math.max(0,Math.min(70,b/max*70));return b>0?`<rect x="${p[0]-7}" y="${p[1]-18-h}" width="14" height="${h}" rx="3" fill="#F4C21B" opacity=".16"/>`:''}).join('');
 const narrow=$('trail').clientWidth<520,fs=narrow?20:12;
 const labels=pts.slice(1).map((p,i)=>(narrow&&(i%2===0)&&i+1!==WEEKS)?'':`<text x="${p[0]}" y="${p[1]+(narrow?36:30)}" text-anchor="middle" font-size="${fs}" fill="${(i+1)<=stop?'#E6EEE9':'#6f857b'}" font-weight="600">${i+1===WEEKS?esc(t('finals')):esc(t('wk'))+' '+(i+1)}</text>`).join('');
 const dots=pts.slice(1).map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${(i+1)<=stop?'#F4C21B':'#24463B'}" stroke="#10251F" stroke-width="2"/>`).join('');
 const flip=sx>W-110;
 $('trail').setAttribute('aria-label',t('trail_label'));
 $('trail').innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">
  <defs><linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc2b4" stop-opacity=".22"/><stop offset=".6" stop-color="#9fc2b4" stop-opacity="0"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#fog)"/>${TREES}
  <path d="${goneD}" fill="none" stroke="#3b5c50" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 14"/>
  <path d="${doneD}" fill="none" stroke="#F4C21B" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
  ${bars}${dots}${labels}
  <g transform="translate(${pts[0][0]-14} ${pts[0][1]-62})"><rect width="28" height="8" rx="3" fill="#F4C21B"/><rect y="10" width="28" height="8" rx="3" fill="#d9a915"/><rect y="20" width="28" height="8" rx="3" fill="#F4C21B"/>
   <text x="0" y="-8" text-anchor="start" font-size="${fs}" font-weight="700" fill="#fff">${esc(t('aid_lands'))}</text></g>
  ${r.out?`<g transform="translate(${sx} ${sy-58})"><line x1="0" y1="0" x2="0" y2="40" stroke="#FFB4A3" stroke-width="2"/><path d="M0 0h${flip?-62:62}l${flip?6:-6} 9 ${flip?-6:6} 9H0z" fill="#FFB4A3"/><text x="${flip?-31:31}" y="13" text-anchor="middle" font-size="11" font-weight="700" fill="#3D1D19">${esc(t('runs_out'))}</text></g>`:''}
  <g class="slug" style="transition:transform .6s cubic-bezier(.3,.7,.3,1)" transform="translate(${sx-(flip?58:46)} ${sy-40}) scale(.5)${flip?'':''}">${SLUG()}</g>
 </svg>`;
}
function renderHero(){
 const e=effects();
 const r=runway({once:e.once,wk:e.wk});
 drawTrail(r);
 const m=$('r-main');
 if(r.out){m.textContent=lastsMsg(r.out);m.className='bad';$('r-safe').textContent=t('r_safe',money(Math.max(0,r.safe)))}
 else{m.textContent=t('r_finals',money(r.left));m.className='good';$('r-safe').textContent=t('r_safe',money(Math.max(0,r.safe)))}
 $('r-choices').textContent=e.n?t('r_choices',e.n):'';
 // controls
 for(const g of ['home','job'])$(g).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S[g]));
 for(const k of ['aid','spend','rent','hours']){$(k).value=S[k]}
 $('aid-o').textContent=money(S.aid);$('spend-o').textContent=money(S.spend)+t('per_wk');$('rent-o').textContent=money(S.rent)+t('per_mo');$('hours-o').textContent=S.hours;
 $('rent-f').hidden=S.home!=='off';$('hours-f').hidden=S.job==='none';
 return r;
}

/* ---------- year timeline ---------- */
const Y0=new Date(2026,8,1),Y1=new Date(2027,8,1);
const pos=d=>{const x=(d-Y0)/(Y1-Y0);return Math.max(.02,Math.min(.98,x))*100};
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
function today(){const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())}
function renderTimeline(){
 const now=today();
 const qs=[['q_fall',4],['q_winter',3],['q_spring',3],['q_summer',2]];
 const tp=pos(now);
 let acc=0;const qhtml=qs.map(([k,w])=>{const a=acc/12*100,b=(acc+w)/12*100;acc+=w;const fill=Math.max(0,Math.min(1,(tp-a)/(b-a)))*100;
  return `<div class="q" style="--w:${w}"><span class="fill" style="width:${fill}%"></span><b>${esc(t(k))}</b></div>`}).join('');
 const nextId=MOMENTS.find(m=>pd(m.d)>=new Date(now-8*864e5))?.id;
 $('tl').innerHTML=`<div class="qs">${qhtml}</div>`+
  (now>=Y0&&now<Y1?`<div class="today" style="left:${tp}%"><span>${esc(t('today'))}</span></div>`:'')+
  MOMENTS.map((m,i)=>`<button class="pin${S.picks[m.id]!=null?' done':''}${m.id===nextId?' soon':''}" style="left:${pos(pd(m.d))}%" data-m="${m.id}" aria-current="${S.cur===m.id}" aria-label="${esc(tx(m.h))}, ${esc(tx(m.when))}" title="${esc(tx(m.h))}"><i>${ico(m.ico)}</i><span class="dot"></span></button>`).join('');
 $('progress').textContent=t('m_done',Object.keys(S.picks).length);
 return nextId;
}
function chipsFor(m,i){
 const o=m.o[i];
 if(o.rent){ // next year's housing: show next year's quarter at this rent
  const e=effects(m.id,null);
  const base=runway({once:e.once,wk:e.wk});
  const r=runway({once:e.once,wk:e.wk,st:{home:'off',rent:o.rent}});
  return [chip(base,r),`<span class="chip flat">${esc(money(o.rent*12))} / 12 ${LANG==='en'?'months':LANG==='es'?'meses':LANG==='ko'?'개월':'个月'}</span>`].join('');
 }
 if(o.set){const st=Object.assign({},S,o.set);const e=effects();const a=runway({once:e.once,wk:e.wk,st:{job:S._prevJob??S.job,hours:S._prevHours??S.hours}});const b=runway({once:e.once,wk:e.wk,st});return chip(a,b)}
 const a=effects(m.id,null),b=effects(m.id,i);
 return chip(runway({once:a.once,wk:a.wk}),runway({once:b.once,wk:b.wk}));
}
function chip(a,b){
 const wa=a.out||WEEKS+1,wb=b.out||WEEKS+1;
 if(wa!==wb){const d=wb-wa;return `<span class="chip ${d>0?'up':'down'}">${d>0?'▲':'▼'} ${esc(d>0?t('weeks_more',d):t('weeks_less',-d))}</span>`}
 const dl=Math.round(b.left-a.left);
 if(Math.abs(dl)<1)return `<span class="chip flat">${esc(t('nochange'))}</span>`;
 return `<span class="chip ${dl>0?'up':'down'}">${dl>0?'▲':'▼'} ${esc(dl>0?t('left_more',money(dl)):t('left_less',money(-dl)))}</span>`;
}
function loanLine(o){
 if(!o.loan)return '';
 const [sub,uns]=o.loan;if(!sub&&!uns)return '';
 const acc=uns*LOAN_RATE/100*4.25; // ~3 more years of school plus 6-month grace, simple interest
 const P=sub+uns+acc,mo=pmt(P,LOAN_RATE,120),tot=mo*120;
 const L={en:`Repaid over 10 years: about ${money(mo)} a month, ${money(tot)} in total (${money(tot-sub-uns)} more than you borrowed).`,
  es:`Pagado en 10 años: unos ${money(mo)} al mes, ${money(tot)} en total (${money(tot-sub-uns)} más de lo que pediste).`,
  ko:`10년 동안 갚으면: 월 약 ${money(mo)}, 총 ${money(tot)} (빌린 돈보다 ${money(tot-sub-uns)} 더).`,
  zh:`10 年还清：每月约 ${money(mo)}，共 ${money(tot)}（比借的多 ${money(tot-sub-uns)}）。`};
 return tx(L);
}
function officeCard(k){
 const h=HELP[k];if(!h)return '';
 return `<div class="office"><b>${esc(h.n)}</b><span class="small">${esc(tx(h.d))}</span><div class="row">${h.ph?`<a href="tel:${h.ph[0]}">${esc(h.ph[1])}</a>`:''}<a href="${esc(h.u)}" target="_blank" rel="noopener">${esc(t('visit'))}</a></div></div>`;
}
function renderMoment(){
 const i=MOMENTS.findIndex(m=>m.id===S.cur),m=MOMENTS[i];
 const pick=S.picks[m.id];
 const opts=m.o.map((o,j)=>`<button type="button" class="opt" data-o="${j}" aria-pressed="${pick===j}"><span class="k">${'ABC'[j]}</span><span>${esc(tx(o.t))}</span></button>`).join('');
 let side;
 if(pick==null){
  side=`<div class="empty"><svg viewBox="0 0 120 70" aria-hidden="true">${SLUG('var(--slug)')}</svg><p>${esc(t('m_pick'))}</p></div>`;
 }else{
  const o=m.o[pick];const inPlan=S.plan.includes(m.id);
  const later=[tx(o.later),loanLine(o)].filter(Boolean).join(' ');
  side=`<div class="out"><h4>${esc(t('m_why'))}</h4><p>${esc(tx(o.why))}</p></div>
   <div class="out"><h4>${esc(m.next&&!o.loan?t('m_later'):t('m_effect'))}</h4><div class="chips">${chipsFor(m,pick)}</div></div>
   ${later?`<div class="out"><h4>${esc(t('m_later'))}</h4><p>${esc(later)}</p></div>`:''}
   <div class="out"><h4>${esc(t('m_help'))}</h4><div style="display:grid;gap:8px">${m.help.map(officeCard).join('')}</div></div>
   <div class="m-actions"><button type="button" class="btn ${inPlan?'added':'y'}" id="addplan" aria-pressed="${inPlan}">${inPlan?'✓ '+esc(t('m_added')):esc(t('m_add'))}</button><button type="button" class="linkbtn" id="undo">${esc(t('m_undo'))}</button></div>`;
 }
 $('moment').setAttribute('aria-labelledby','m-h');
 $('moment').innerHTML=`<div class="m-main">
  <div class="m-when"><span class="pill">${ico(m.ico).replace('<svg','<svg width="16" height="16"')} ${esc(tx(m.when))}</span></div>
  <h3 id="m-h">${esc(tx(m.h))}</h3>
  <p class="concept">${esc(tx(m.c))}</p>
  <div class="m-label">${esc(t('m_call'))}</div>
  <p class="m-q">${esc(tx(m.q))}</p>
  <div class="opts">${opts}</div>
  <div class="m-nav"><button type="button" class="linkbtn" id="mprev" ${i===0?'disabled':''}>← ${esc(t('m_prev'))}</button><button type="button" class="linkbtn" id="mnext" ${i===MOMENTS.length-1?'disabled':''}>${esc(t('m_next'))} →</button></div>
 </div><div class="m-side" aria-live="polite">${side}</div>`;
}

/* ---------- tools ---------- */
const range=(id,lab,val,min,max,step,out)=>`<div><label for="${id}"><span>${esc(lab)}</span><output for="${id}" id="${id}-o">${esc(out)}</output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
const moneyIn=(id,lab,val)=>`<div><label for="${id}"><span>${esc(lab)}</span></label><div class="money"><span>$</span><input id="${id}" inputmode="decimal" type="number" min="0" step="1" value="${val}"></div></div>`;
const seg=(id,lab,opts,cur)=>`<div><span class="lab" style="display:block;font-weight:600;font-size:.95rem;color:var(--ink);margin-bottom:8px" id="${id}-l">${esc(lab)}</span><div class="seg" role="group" aria-labelledby="${id}-l" id="${id}">${opts.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${v===cur}">${esc(l)}</button>`).join('')}</div></div>`;
function renderToolShell(){
 document.querySelectorAll('#tabs [role=tab]').forEach(b=>{const on=b.dataset.tool===S.tool;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
 $('tool').setAttribute('aria-labelledby','tab-'+S.tool);
 let inn='';
 if(S.tool==='pay'){const p=S.pay;inn=range('pw',t('pay_wage'),p.wage,16,40,0.05,money(p.wage,2))+range('ph',t('pay_hours'),p.hours,1,40,1,p.hours)+seg('pwhere',t('pay_where'),[['on',t('s_job_on')],['off',t('s_job_off')]],p.where)+`<p class="fine">${esc(t('pay_note'))}</p>`}
 if(S.tool==='loan'){const l=S.loan;inn=range('la',t('loan_amt'),l.amt,500,12000,100,money(l.amt))+seg('lt',t('loan_type'),[['sub',t('loan_sub')],['unsub',t('loan_unsub')]],l.type)+range('ly',t('loan_yrs'),l.yrs,1,5,1,l.yrs)+`<p class="fine">${esc(t('loan_note'))}</p>`}
 if(S.tool==='move'){const v=S.move;inn=moneyIn('mr',t('mv_rent'),v.rent)+moneyIn('mu',t('mv_util'),v.util)+moneyIn('md',t('mv_dep'),v.dep)+`<p class="fine">${esc(t('example'))}</p><p class="fine">${esc(t('mv_note'))}</p>`}
 $('tool').innerHTML=`<div class="in">${inn}</div><div class="res" id="res" aria-live="polite"></div>`;
 renderToolRes();
}
function renderToolRes(){
 let h='';
 if(S.tool==='pay'){const p=S.pay,c=paycheck(p.wage,p.hours,p.where);
  const parts=[['pay_net',c.net,'var(--good)'],['pay_fed',c.fed,'var(--sea)'],['pay_ca',c.ca,'var(--slug-deep)'],['pay_fica',c.fica,'var(--bark)'],['pay_sdi',c.sdi,'var(--muted)']];
  h=`<div><div class="big-l">${esc(t('pay_net'))} · ${esc(t('pay_two'))}</div><div class="big">${money(c.net*2)}</div></div>
   <div class="stack" aria-hidden="true">${parts.map(([k,v,col])=>`<span style="width:${c.gross?v/c.gross*100:0}%;background:${col}"></span>`).join('')}</div>
   <div class="lines"><div><span>${esc(t('pay_gross'))}</span><span>${money(c.gross*2,2)}</span></div>${parts.slice(1).map(([k,v,col])=>`<div><span><i style="background:${col}"></i>${esc(t(k))}</span><span>${v?'−'+money(v*2,2).replace('−',''):money(0,2)}</span></div>`).join('')}<div class="tot"><span><i style="background:var(--good)"></i>${esc(t('pay_net'))}</span><span>${money(c.net*2,2)}</span></div></div>`}
 if(S.tool==='loan'){const l=S.loan;const acc=l.type==='unsub'?l.amt*LOAN_RATE/100*(l.yrs+.5):0;const P=l.amt+acc,mo=pmt(P,LOAN_RATE,120),tot=mo*120;
  h=`<div><div class="big-l">${esc(t('loan_month'))}</div><div class="big">${money(mo)}</div></div>
   <div class="stack" aria-hidden="true"><span style="width:${l.amt/tot*100}%;background:var(--sea)"></span><span style="width:${acc/tot*100}%;background:var(--bark)"></span><span style="width:${(tot-P)/tot*100}%;background:var(--slug-deep)"></span></div>
   <div class="lines"><div><span><i style="background:var(--sea)"></i>${esc(t('loan_amt'))}</span><span>${money(l.amt)}</span></div><div><span><i style="background:var(--bark)"></i>${esc(t('loan_accrued'))}</span><span>${money(acc)}</span></div><div><span><i style="background:var(--slug-deep)"></i>${esc(t('loan_interest'))}</span><span>${money(tot-l.amt)}</span></div><div class="tot"><span>${esc(t('loan_total'))}</span><span>${money(tot)}</span></div></div>`}
 if(S.tool==='move'){const v=S.move;const cash=v.rent+v.dep,yr=(v.rent+v.util)*12,q=(v.rent+v.util)*3;
  h=`<div><div class="big-l">${esc(t('mv_cash'))}</div><div class="big">${money(cash)}</div></div>
   ${v.dep>v.rent*2||(v.dep>v.rent&&v.rent>0)?`<div class="warnline">${esc(t('mv_over'))}</div>`:''}
   <div class="lines"><div><span>${esc(t('mv_q'))}</span><span>${money(q)}</span></div><div class="tot"><span>${esc(t('mv_year'))}</span><span>${money(yr)}</span></div></div>`}
 $('res').innerHTML=h;
}

/* ---------- help ---------- */
const NEEDS=[['all','n_all',null],['short','n_short',['slugcrisis','dos','finaid','calfresh','slugcents']],['aid','n_aid',['finaid','slugcents','uss']],['house','n_house',['cro','tenant','slugcrisis','dos']],['food','n_food',['calfresh','cowell','rfm','slugcrisis']],['scam','n_scam',['its','cfpb','slugcents']],['stress','n_stress',['caps','dos']]];
function renderHelp(){
 $('needs').setAttribute('aria-label',t('nav_help'));
 $('needs').innerHTML=NEEDS.map(([k,l])=>`<button type="button" data-need="${k}" aria-pressed="${S.need===k}">${esc(t(l))}</button>`).join('');
 const keys=NEEDS.find(n=>n[0]===S.need)?.[2]||Object.keys(HELP);
 $('offices').innerHTML=keys.map(k=>{const h=HELP[k];if(!h)return '';const meta=[tx(h.where),tx(h.when)].filter(Boolean).join(' · ');
  return `<article class="ocard"><h4>${esc(h.n)}</h4><p>${esc(tx(h.d))}</p>${meta?`<div class="meta">${esc(meta)}</div>`:''}<div class="acts">${h.ph?`<a href="tel:${esc(h.ph[0])}">${esc(t('call'))} ${esc(h.ph[1])}</a>`:''}${h.em?`<span>${esc(h.em)}</span>`:''}<a href="${esc(h.u)}" target="_blank" rel="noopener">${esc(t('visit'))}</a></div></article>`}).join('');
 // live reminders and dates from the daily file
 const CU=window.CAMPUS_UPDATES;const now=today();
 if(!CU){$('now').hidden=true;return}
 const rem=(CU.reminders||[]).filter(r=>pd(r.from)<=now&&now<=pd(r.until)).slice(0,3);
 const dates=(CU.dates||[]).filter(d=>pd(d.e||d.d)>=now).sort((a,b)=>a.d.localeCompare(b.d)).slice(0,6);
 const fmt=s=>pd(s).toLocaleDateString(LOCALE[LANG],{month:'short',day:'numeric'});
 $('now').innerHTML=`<h3>${esc(t('h_now'))}</h3>${rem.map(r=>`<div class="rem">${esc(tx(r.t))} <a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(t('visit'))}</a></div>`).join('')}
  <h3>${esc(t('h_soon'))}</h3><ol>${dates.map(d=>`<li><b>${esc(fmt(d.d))}</b><span>${esc(tx(d.t))}</span></li>`).join('')}</ol>
  <span class="upd">${esc(t('h_updated',pd(CU.updated).toLocaleDateString(LOCALE[LANG],{month:'long',day:'numeric',year:'numeric'})))}</span>`;
}

/* ---------- learn ---------- */
const VIDS=[['money101-aid','Financial aid, decoded','2:20'],['money101-budget','Make your quarter last','1:42'],['money101-credit','Your first credit card','1:42'],['money101-paycheck','Your first paycheck','1:40'],['money101-taxes','Filing taxes as a student','1:41'],['money101-banking','Bank smarter, pay zero fees','1:39'],['renting101-ep1','Your first lease, start to keys','1:32'],['renting101-ep2','Reading the lease, line by line','1:44'],['renting101-ep3','Red flags and your rights','1:35']];
const LIVE='https://sunny10211.github.io/Slugonomics/';
function renderLearn(){
 $('vids').innerHTML=VIDS.map(([f,ti,len])=>`<article class="vid"><video controls preload="none" playsinline poster="../assets/videos/${f}.webp"><source src="../assets/videos/${f}.mp4" type="video/mp4"></video><div><span class="ep">${f.startsWith('money')?'Money 101':'Renting 101'} · ${len}</span><h4>${esc(ti)}<span class="entag">${esc(t('en_tag'))}</span></h4></div></article>`).join('');
 const G=[['slug-life.html','../assets/og/slug-life.png','g_life','g_life_p'],['slug-college.html','../assets/og/slug-college.png','g_college','g_college_p'],['college-sim.html','../assets/og/workshop.png','g_week','g_week_p']];
 $('games').innerHTML=G.map(([u,img,h,p])=>`<a class="game" href="${LIVE+u}"><img src="${img}" alt=""><div><h3>${esc(t(h))}<span class="entag">${esc(t('en_tag'))}</span></h3><p>${esc(t(p))}</p><span class="go">${esc(t('play'))} →</span></div></a>`).join('');
}

/* ---------- plan ---------- */
function planText(){
 const r=runway(effects());
 const lines=S.plan.map(id=>MOMENTS.find(m=>m.id===id)).filter(Boolean).sort((a,b)=>a.d.localeCompare(b.d)).map(m=>`${S.done.includes(m.id)?'[x]':'[ ]'} ${tx(m.when)}: ${tx(m.todo)}`);
 return `Slugonomics · ${t('p_h')}\n${t('p_quarter')}: ${r.out?lastsMsg(r.out):t('r_finals',money(r.left))} ${t('r_safe',money(Math.max(0,r.safe)))}\n\n${lines.join('\n')}`;
}
function renderPlan(){
 $('plancount').textContent=S.plan.length;
 const items=S.plan.map(id=>MOMENTS.find(m=>m.id===id)).filter(Boolean).sort((a,b)=>a.d.localeCompare(b.d));
 $('plist').innerHTML=items.length?`<ul class="plist">${items.map(m=>{const ck=S.done.includes(m.id);return `<li class="${ck?'ck':''}"><input type="checkbox" id="pc-${m.id}" data-done="${m.id}" ${ck?'checked':''}><label for="pc-${m.id}"><span class="when">${esc(tx(m.when))} · ${esc(tx(m.h))}</span><span class="tx">${esc(tx(m.todo))}</span></label><button type="button" data-rm="${m.id}">${esc(t('p_remove'))}</button></li>`}).join('')}</ul>`:`<div class="pempty">${esc(t('p_empty'))}</div>`;
 const r=runway(effects());
 $('psum').innerHTML=`<div class="big-l">${esc(t('p_quarter'))}</div><div class="big">${r.out?(r.out>=11?esc(t('finals')):esc(t('wk'))+' '+r.out):esc(t('finals'))+' ✓'}</div><p class="small">${esc(r.out?lastsMsg(r.out):t('r_finals',money(r.left)))} ${esc(t('r_safe',money(Math.max(0,r.safe))))}</p><div class="acts"><button type="button" class="btn y" id="copy">${esc(t('p_copy'))}</button><button type="button" class="btn o" id="reset">${esc(t('p_clear'))}</button></div>`;
}

/* ---------- render all ---------- */
function all(){paintText();renderHero();const nx=renderTimeline();if(!S.cur||!MOMENTS.some(m=>m.id===S.cur)){S.cur=nx||MOMENTS[0].id;renderTimeline()}renderMoment();renderToolShell();renderHelp();renderLearn();renderPlan();
 $('srcs').innerHTML=SOURCES.map(([n,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')}
function update(){save();renderHero();renderTimeline();renderMoment();renderPlan()}
let toastT;function toast(s){const e=$('toast');e.textContent=s;e.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('show'),1800)}

/* ---------- events ---------- */
$('lang').addEventListener('change',e=>{LANG=e.target.value;put('lang',LANG);save();all()});
$('menubtn').addEventListener('click',()=>{const o=$('navlinks').classList.toggle('open');$('menubtn').setAttribute('aria-expanded',o)});
$('navlinks').addEventListener('click',e=>{if(e.target.closest('a')){$('navlinks').classList.remove('open');$('menubtn').setAttribute('aria-expanded',false)}});
for(const g of ['home','job'])$(g).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S[g]=b.dataset.v;if(g==='job'&&S.picks.job!=null)delete S.picks.job;update()});
for(const k of ['aid','spend','rent','hours'])$(k).addEventListener('input',e=>{S[k]=+e.target.value;if(k==='hours'&&S.picks.job!=null)delete S.picks.job;save();renderHero();renderPlan();if(S.cur==='job'||S.cur==='lease')renderMoment()});
$('tl').addEventListener('click',e=>{const b=e.target.closest('.pin');if(!b)return;S.cur=b.dataset.m;update();$('moment').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'nearest'})});
$('moment').addEventListener('click',e=>{
 const m=MOMENTS.find(x=>x.id===S.cur);
 const o=e.target.closest('.opt');
 if(o){const j=+o.dataset.o;
  if(m.o[j].set){if(S.picks[m.id]==null){S._prevJob=S.job;S._prevHours=S.hours}Object.assign(S,m.o[j].set);if(!S.hours)S.hours=10}
  S.picks[m.id]=j;update();return}
 if(e.target.id==='undo'){if(m.o[S.picks[m.id]]?.set&&S._prevJob){S.job=S._prevJob;S.hours=S._prevHours}delete S.picks[m.id];delete S._prevJob;delete S._prevHours;update();return}
 if(e.target.closest('#addplan')){const i=S.plan.indexOf(m.id);if(i<0){S.plan.push(m.id);toast('✓ '+t('m_added'))}else S.plan.splice(i,1);update();return}
 if(e.target.id==='mprev'||e.target.id==='mnext'){const i=MOMENTS.findIndex(x=>x.id===S.cur)+(e.target.id==='mnext'?1:-1);if(MOMENTS[i]){S.cur=MOMENTS[i].id;update();$('m-h').focus?.()}}
});
$('tabs').addEventListener('click',e=>{const b=e.target.closest('[role=tab]');if(!b)return;S.tool=b.dataset.tool;save();renderToolShell()});
$('tabs').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;const tabs=[...document.querySelectorAll('#tabs [role=tab]')];let i=tabs.findIndex(b=>b.dataset.tool===S.tool)+(e.key==='ArrowRight'?1:-1);i=(i+tabs.length)%tabs.length;S.tool=tabs[i].dataset.tool;save();renderToolShell();tabs[i].focus()});
$('tool').addEventListener('input',e=>{const id=e.target.id,v=+e.target.value;
 const map={pw:['pay','wage'],ph:['pay','hours'],la:['loan','amt'],ly:['loan','yrs'],mr:['move','rent'],mu:['move','util'],md:['move','dep']};
 if(!map[id])return;const[a,b]=map[id];S[a][b]=Math.max(0,isFinite(v)?v:0);save();
 const o=$(id+'-o');if(o)o.textContent=id==='pw'?money(v,2):id==='la'?money(v):v;renderToolRes()});
$('tool').addEventListener('click',e=>{const b=e.target.closest('.seg button');if(!b)return;const g=b.parentElement.id;if(g==='pwhere')S.pay.where=b.dataset.v;if(g==='lt')S.loan.type=b.dataset.v;b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));save();renderToolRes()});
$('needs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.need=b.dataset.need;save();renderHelp()});
$('vprev').addEventListener('click',()=>$('vids').scrollBy({left:-340,behavior:'smooth'}));
$('vnext').addEventListener('click',()=>$('vids').scrollBy({left:340,behavior:'smooth'}));
let resetArm=0;
$('plan').addEventListener('click',async e=>{
 const rm=e.target.closest('[data-rm]');if(rm){S.plan=S.plan.filter(x=>x!==rm.dataset.rm);update();return}
 if(e.target.id==='copy'){try{await navigator.clipboard.writeText(planText());toast('✓ '+t('p_copied'))}catch(err){toast(planText().slice(0,60)+'…')}return}
 if(e.target.id==='reset'){if(Date.now()-resetArm<4000){const lang=LANG;S=structuredClone(DEF);LANG=lang;save();all();toast('✓');resetArm=0}else{resetArm=Date.now();e.target.textContent=t('p_sure')}}
});
$('plan').addEventListener('change',e=>{const d=e.target.dataset.done;if(!d)return;S.done=e.target.checked?[...new Set([...S.done,d])]:S.done.filter(x=>x!==d);save();renderPlan()});

const h=window.claude?.hot;
const boot=d=>{if(d&&d.S){S=Object.assign(structuredClone(DEF),d.S);LANG=d.LANG||LANG}all()};
h?.ready?h.ready(boot):boot(null);
}
