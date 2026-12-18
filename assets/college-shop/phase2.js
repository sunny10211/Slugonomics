/* ======================= SLUG COLLEGE: PHASE 2 LAYOUT =======================
   From the 100-student playtest (Dec 2026):
   - desktop gets three columns: the bottom-bar rail, the story in the middle, and your slug, stats
     and room on the right, so the month and its numbers sit side by side;
   - phones keep one column, with the room card moved below this month's diary;
   - graduation opens on a yearbook page (your slug, score, "most likely to", the badges you earned,
     and how you did against your last run) with a Save image button; the full report folds below it. */
(function(){
if(typeof render!=="function")return;
const WIDE=1100;
const wide=()=>window.innerWidth>=WIDE;
const inGame=()=>!!(C&&!C.done&&!["start","profile","picker","create","check"].includes(UI.screen));

/* ---------- three-column desktop / tidier phone ---------- */
function arrange(){
 const app=document.getElementById("app");if(!app)return;
 document.body.classList.toggle("p2game",inGame());
 document.body.classList.toggle("p2wide",inGame()&&wide());
 if(!inGame())return;
 const room=app.querySelector(".sh-roomcard");
 if(!wide()){
  /* phone: read the month first, then look at the room */
  const now=app.querySelector(".diary");
  if(room&&now&&room.compareDocumentPosition(now)&Node.DOCUMENT_POSITION_FOLLOWING)now.after(room);
  return;
 }
 const who=app.querySelector(".who"),gauges=app.querySelector(".gauges"),prog=app.querySelector(".prog");
 if(!who&&!gauges)return;
 const grid=document.createElement("div");grid.className="p2grid";
 const main=document.createElement("div");main.className="p2main";
 const side=document.createElement("aside");side.className="p2side";side.setAttribute("aria-label","You right now");
 [who,gauges,prog].forEach(n=>{if(n)side.appendChild(n);});
 let r=room;
 if(!r&&window.SHOP&&SHOP.on()){
  const t=document.createElement("div");t.innerHTML=SHOP.roomCard();r=t.firstElementChild;
 }
 if(r){r.classList.add("p2room");side.appendChild(r);}
 const credit=app.querySelector(".credit");
 [...app.childNodes].forEach(n=>{if(n!==credit)main.appendChild(n);});
 grid.append(main,side);
 app.insertBefore(grid,credit||null);
 bind();
}

/* ---------- graduation yearbook ---------- */
function badges(){
 const g=cumGpa(),cs=creditScore(),out=[];
 if(C.credit&&!C.credit.late)out.push(["Never missed a card payment","pay"]);
 if(cs&&cs>=700)out.push([`Credit score ${cs}`,"credit"]);
 if(sav()>=1000)out.push(["Built an emergency fund","save"]);
 if(C.debt.card<1)out.push(["Graduated with no card debt","card"]);
 if(g>=3.5)out.push(["Dean's list GPA","gpa"]);
 if(C.career&&C.career.accepted&&C.career.offer)out.push(["Job offer in hand","job"]);
 return out;
}
function mostLikely(P){
 const g=cumGpa(),friends=people("friend").concat(people("roommate")).filter(p=>p.bond>=60).length;
 if(C.career&&C.career.accepted&&C.career.offer&&C.career.offer.salary>=80000)return "Most likely to negotiate their first raise";
 if(C.credit&&!C.credit.late&&C.debt.card<1&&sav()>=1000)return "Most likely to have a budget that actually works";
 if(g>=3.7)return "Most likely to be quoted in a professor's next paper";
 if(friends>=4)return "Most likely to know everyone on the bus up the hill";
 if(P.avgStress<35)return "Most likely to stay calm when the rent is due";
 if(C.debt.card>2000)return "Most likely to read the fine print next time";
 return "Most likely to come back and do it even better";
}
function moments(){
 const H=C.hist||[],out=[];
 if(C.worst)out.push(["Hardest month",`${MONTHS[moOf(C.worst.m)]}, year ${yearOf(C.worst.m)}`,`Came up ${$(C.worst.amt)} short.`]);
 else if(H.length){const w=H.reduce((a,b)=>b.happy<a.happy?b:a);out.push(["Hardest month",`${MONTHS[moOf(w.m)]}, year ${yearOf(w.m)}`,"Got through it."]);}
 if(H.length){const b=H.reduce((a,x)=>x.happy>a.happy?x:a);out.push(["Best month",`${MONTHS[moOf(b.m)]}, year ${yearOf(b.m)}`,"Happiest you were all college."]);}
 out.push(["Money lessons",`${C.lessons.length} learned`,(C.hardL||[]).length?"Some of them the hard way.":"Most before they cost you."]);
 return out.slice(0,3);
}
function slugSvg(){
 if(!window.SHOPART)return "";
 const look=(C.shop&&C.shop.look)||(typeof PROF!=="undefined"&&PROF&&PROF.look)||{};
 try{return SHOPART.slug({look,wear:window.SHOP&&SHOP.on()?SHOP.wearItems():{},mood:"happy",label:"Your slug"});}catch(e){return "";}
}
function yearbook(P,st){
 const prev=C.prevScore,diff=prev==null?null:P.total-prev,B=badges();
 const vs=diff==null?"Your first time through. Play again to beat it.":diff>0?`Up ${diff} from your last run.`:diff<0?`Down ${-diff} from your last run.`:"Same as your last run.";
 return `<section class="yb" aria-label="Yearbook page">
  <div class="yb-top"><span class="yb-class">Class of ${YEAR0+4} · ${esc(C.college)} College</span><span class="yb-uc">UC Santa Cruz</span></div>
  <div class="yb-body">
   <div class="yb-photo">${slugSvg()}</div>
   <div class="yb-text">
    <h1>${esc(C.name)}</h1>
    <p class="yb-major">${C.major?esc(MAJORS[C.major].n):"Undeclared"} · ${cumGpa().toFixed(2)} GPA</p>
    <p class="yb-ml">${esc(mostLikely(P))}</p>
    <div class="yb-score"><b>${P.total}</b><span>/100</span><span class="yb-stars" aria-label="${st} of 3 stars">${"★".repeat(st)}<i>${"★".repeat(3-st)}</i></span></div>
    <p class="yb-vs ${diff>0?"up":diff<0?"dn":""}">${vs}${C.newBest&&prev!=null?" New personal best.":""}</p>
   </div>
  </div>
  <div class="yb-parts">${[["Finances",P.fin,30],["Wellbeing",P.well,25],["Academics",P.acad,25],["Money lessons",P.less,20]].map(([l,v,m])=>`<div><span>${l}</span><b>${v}<small>/${m}</small></b><i style="--w:${Math.round(v/m*100)}%"></i></div>`).join("")}</div>
  ${B.length?`<div class="yb-badges"><h2>Earned</h2><ul>${B.map(([t,k])=>`<li data-k="${k}">${esc(t)}</li>`).join("")}</ul></div>`:`<div class="yb-badges"><h2>Earned</h2><p class="hint">No badges this time. Paying the card on time and keeping $1,000 in savings are the easiest two to get.</p></div>`}
  <div class="yb-pol">${moments().map(([k,t,s])=>`<figure><figcaption><small>${k}</small><b>${esc(t)}</b><span>${esc(s)}</span></figcaption></figure>`).join("")}</div>
  <div class="btns yb-btns"><button class="btn gold" id="newrun">Start college again</button><button class="btn ghost" id="ybsave">Save image</button><button class="btn ghost" data-open="notebook">Review lessons</button></div>
 </section>`;
}
const _summary=summary;
summary=function(){
 let h=_summary.apply(this,arguments);
 if(!C||!C.done)return h;
 const P=scoreParts(),st=stars(P.total);
 /* drop the old hero, headline and score panels (the yearbook replaces them) */
 let cut=0;for(let k=0;k<3;k++){const j=h.indexOf("</section>",cut);if(j<0)break;cut=j+10;}
 let rest=h.slice(cut);
 rest=rest.replace(/<div class="btns"><button class="btn gold" id="newrun">[\s\S]*?<\/div>/,"");
 /* keep the after-check up top; fold the rest into "full report" */
 let post="";const pc=rest.match(/^\s*<section class="panel"><h3>[^<]*(<[^>]*>[^<]*<\/[^>]*>)?[^<]*What did you learn\?[\s\S]*?<\/section>/);
 if(pc){post=pc[0];rest=rest.slice(pc[0].length);}
 return yearbook(P,st)+post+`<details class="ledger"><summary>See the full report: money, wellbeing, school and every month</summary>${rest}</details>`;
};

/* save the yearbook page as a picture (drawn on a canvas, nothing leaves the device) */
function saveImage(){
 const P=scoreParts(),st=stars(P.total),B=badges(),W=1080,H=1350;
 const cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");
 const serif='"Fraunces", Georgia, serif',sans='"Figtree", system-ui, sans-serif';
 const done=()=>{
  x.fillStyle="#0E1A2B";x.fillRect(0,0,W,H);
  x.fillStyle="#FBF7EF";x.fillRect(48,48,W-96,H-96);
  x.fillStyle="#0E1A2B";x.font=`600 30px ${sans}`;x.fillText(`Class of ${YEAR0+4} · ${C.college} College`,96,120);
  x.textAlign="right";x.fillText("UC Santa Cruz",W-96,120);x.textAlign="left";
  x.fillStyle="#EFE7DA";x.fillRect(96,160,W-192,440);
  if(img)x.drawImage(img,W/2-280,190,560,408);
  x.fillStyle="#0E1A2B";x.font=`700 84px ${serif}`;x.fillText(C.name,96,700);
  x.font=`500 32px ${sans}`;x.fillStyle="#3D4A52";x.fillText(`${C.major?MAJORS[C.major].n:"Undeclared"} · ${cumGpa().toFixed(2)} GPA`,96,752);
  x.font=`italic 500 36px ${serif}`;x.fillStyle="#1E3B33";x.fillText(mostLikely(P),96,812);
  x.font=`800 150px ${serif}`;x.fillStyle="#0E1A2B";x.fillText(String(P.total),96,980);
  const sw=x.measureText(String(P.total)).width;x.font=`600 44px ${sans}`;x.fillStyle="#3D4A52";x.fillText("/100",108+sw,980);
  x.font=`64px ${sans}`;for(let i=0;i<3;i++){x.fillStyle=i<st?"#FDC700":"#E2D8C8";x.fillText("★",W-96-(3-i)*72,975);}
  x.font=`600 30px ${sans}`;let y=1050;
  B.slice(0,4).forEach(([t],i)=>{const bx=96,by=y+i*52;x.fillStyle="#1E3B33";x.beginPath();x.arc(bx+12,by-10,10,0,7);x.fill();x.fillStyle="#0E1A2B";x.fillText(t,bx+36,by);});
  x.fillStyle="#6B7280";x.font=`500 24px ${sans}`;x.fillText("Slug College · Slugonomics",96,H-84);
  cv.toBlob(b=>{if(!b)return;const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`slug-college-${(C.name||"slug").replace(/[^a-z0-9]+/gi,"-").toLowerCase()}.png`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);toast("Saved your yearbook page");},"image/png");
 };
 let img=null;const svg=document.querySelector(".yb-photo svg");
 if(svg){
  let s=svg.outerHTML;const SA=window.__SA||{};
  if(!/xmlns=/.test(s))s=s.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" ');
  s=s.replace(/(<svg[^>]*>)/,`$1<style>${SA.CSS||""}</style><defs>${SA.DEFS||""}</defs>`).replace(/(<svg[^>]*?)\swidth="[^"]*"/,"$1").replace("<svg ",'<svg width="560" height="408" ');
  img=new Image();img.onload=done;img.onerror=()=>{img=null;done();};img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);
 }else done();
}

const _render=render;
render=function(){
 _render.apply(this,arguments);
 try{arrange();}catch(e){console.error(e);}
 const s=document.getElementById("ybsave");if(s)s.onclick=saveImage;
};
let lastWide=wide();
window.addEventListener("resize",()=>{const w=wide();if(w!==lastWide){lastWide=w;if(C)render();}});
})();
