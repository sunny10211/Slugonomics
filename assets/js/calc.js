/* Slugonomics calculator math: the official figures and the numbers behind every calculator on index.html.
   Loaded as a plain script before index.html's own script, so the figures below stay global (index.html uses
   them in decisions, the home page and the Sources ledger). CALC holds one pure function per calculator:
   it takes the calculator's input values and returns numbers only. index.html turns those numbers into HTML.
   Tests: tests/calc.test.mjs (node --test tests/*.test.mjs). Moved here unchanged from index.html in Milestone 0
   (see docs/decision-log.md); a change to any number here must update its tests and its row on #sources. */

/* ==================== official figures ====================
   Every value here is listed with its source on the Sources page (#sources). Checked December 2026.
   Paychecks use 2027 rules because they apply from January 1, 2027. California hasn't published its 2027
   tax schedule yet (FTB posts it late in the year), so the 2026 schedule is the latest available. */
const LOAN_RATE=6.52;      // Direct Loans for undergrads, first disbursed Jul 1 2026 – Jun 30 2027 (FSA GENERAL-26-33)
const ORIG_FEE=0.01057;    // Direct Loan origination fee, Oct 1 2026 – Oct 1 2027 (FSA GENERAL-26-28)
const FED_STD=16600;       // federal standard deduction, single, tax year 2027 (IRS Rev. Proc. 2026-35)
const CA_STD=5900, CA_CREDIT=158; // California standard deduction and personal exemption credit, single, 2026 (FTB)
const SDI_R=0.014;         // CA SDI withholding rate, 2027, no wage cap (EDD). UC doesn't participate in SDI.
const MIN_WAGE=17.40;      // California minimum wage from Jan 1 2027 (DIR release 2026-66)
const FED_BR=[[12800,.10],[52025,.12],[109125,.22],[208325,.24],[264550,.32],[661375,.35],[1e12,.37]]; // single, 2027
const CA_BR=[[11456,.01],[27157,.02],[42861,.04],[59498,.06],[75197,.08],[384109,.093],[460927,.103],[768213,.113],[1e12,.123]]; // single, 2026
function brTax(x,br){let t=0,p=0;for(const[top,r]of br){if(x<=p)break;t+=(Math.min(x,top)-p)*r;p=top;}return t;}
const fedTax=inc=>brTax(Math.max(0,inc-FED_STD),FED_BR);
const caTax=inc=>Math.max(0,brTax(Math.max(0,inc-CA_STD),CA_BR)-CA_CREDIT);
function pmt(P,ratePct,months){const r=ratePct/100/12;if(P<=0)return 0;if(r===0)return P/months;return P*r/(1-Math.pow(1+r,-months));}
/* Tiered Standard plan (loans made on or after July 1, 2026): term set by principal balance */
function tierTerm(b){return b<25000?10:b<50000?15:b<100000?20:25;}
/* Unpaid in-school interest isn't capitalized when repayment starts (federal rule since July 2023): it sits beside the principal, gets paid first, and doesn't earn interest itself. */
function loanPay(B,U,ratePct,n){const r=ratePct/100/12;if(B+U<=0)return 0;if(r===0)return (B+U)/n;
 const ok=m=>{let b=B,u=U;for(let i=0;i<n;i++){u+=b*r;let p=m;const pu=Math.min(u,p);u-=pu;p-=pu;b-=Math.min(b,p);}return b+u<=.005;};
 let lo=pmt(B,ratePct,n),hi=pmt(B,ratePct,n)+U/n+1;for(let i=0;i<50;i++){const mid=(lo+hi)/2;ok(mid)?hi=mid:lo=mid;}return hi;}

/* ==================== calculator models ====================
   Each takes the calculator's values (the same object index.html's TOOLS[id].calc receives) and returns numbers. */
const CALC={
 /* Quarter Budget: does this quarter's money last 11 weeks? */
 budget(v){
  const W=11, months=W/4.33;
  const income=v.aid+v.savings+v.job*W+v.family*months;
  const wk=v.food+v.transport+v.fun+(v.rent+v.phone)/4.33;
  const spend=wk*W, left=income-spend;
  let bal=v.aid+v.savings, shortWeek=null;const bals=[];
  for(let i=1;i<=W;i++){bal+=v.job+v.family/4.33-wk;bals.push(bal);if(bal<0&&shortWeek==null)shortWeek=i;}
  const safe=(income-(v.rent+v.phone)*months)/W - v.transport;
  return {W,months,income,wk,spend,left,bals,shortWeek,safe};
 },
 /* Loan Cost: federal loan, fee, in-school interest, Tiered Standard repayment */
 loancost(v){
  const N=Math.max(1,Math.round(v.nyr)),borrowed=v.amt*N,fee=borrowed*ORIG_FEE,got=borrowed-fee;
  let accrued=0;if(!v.sub)for(let k=0;k<N;k++)accrued+=v.amt*v.rate/100*Math.max(0,v.school-k);
  const P=borrowed+accrued,term=tierTerm(borrowed),n=term*12;
  const m=loanPay(borrowed,accrued,v.rate,n),total=m*n,ratio=total/got;
  const per1000=total/borrowed*1000, monthlyInt=v.amt*v.rate/100/12;
  return {N,borrowed,fee,got,accrued,P,term,n,m,total,ratio,per1000,monthlyInt};
 },
 /* Credit Card Payoff: your payment vs the minimum vs paying it off in `goal` months.
    Each run: {m: months to pay off (Infinity = never), i: total interest} */
 cardpayoff(v){
  const r=v.apr/100/12;
  function run(payFn){let b=v.bal,i=0,m=0;while(b>0.005&&m<600){const int=b*r;i+=int;b+=int;const p=Math.min(b,payFn(b));if(p<=int&&m>0){return{m:Infinity,i};}b-=p;m++;}return{m,i};}
  const mine=run(()=>v.pay);
  const minimum=run(b=>Math.max(25,b*.01+b*r));
  const G=Math.max(1,Math.round(v.goal)),goalPay=Math.ceil(pmt(v.bal,v.apr,G)*100)/100,goal=run(()=>goalPay);
  return {r,mine,minimum,G,goalPay,goal};
 },
 /* Paycheck: two-week take-home. Gig work = self-employment tax set-aside; campus/off-campus = withholding + refund estimate */
 paycalc(v){
  const gw=v.wage*v.hours*2, annual=v.wage*v.hours*v.weeks;
  if(v.job==='gig'){
   const se=annual*.9235>=400?annual*.9235*.153:0, adj=annual-se/2;
   const ti=Math.max(0,adj-FED_STD), fed=brTax(ti-.2*Math.min(adj,ti),FED_BR), ca=caTax(adj);
   const tax=se+fed+ca, rate=annual?tax/annual:0, aside=gw*rate, keep=gw-aside;
   const share=x=>x*gw/Math.max(annual,1);
   return {gig:true,gw,annual,se,adj,ti,fed,ca,tax,rate,aside,keep,seCheck:share(se),fedCheck:share(fed),caCheck:share(ca)};
  }
  const campus=v.job==='campus', ann=gw*26;
  const wFed=fedTax(ann)/26, wSt=caTax(ann)/26, sdi=campus?0:gw*SDI_R, ss=campus?0:gw*.062, med=campus?0:gw*.0145;
  const net=gw-wFed-wSt-sdi-ss-med;
  const periods=v.weeks/2;
  const refund=(wFed*periods-fedTax(annual))+(wSt*periods-caTax(annual));
  return {gig:false,gw,annual,campus,ann,wFed,wSt,sdi,ss,med,net,periods,refund};
 },
 /* Savings Goal: weekly deposit to reach a goal, with weekly compounding from the APY and a rounded-up plan */
 savegoal(v){
  const n=Math.max(1,Math.round(v.weeks)), rw=Math.pow(1+v.apy/100,1/52)-1, g=Math.pow(1+rw,n);
  const gap=v.goal-v.have*g;
  if(gap<=0)return {n,rw,g,gap,done:true};
  const w=rw?gap*rw/(g-1):gap/n, put=w*n, earned=Math.max(0,v.goal-v.have-put);
  const R=Math.ceil((w+.01)/5)*5;let b=v.have,k=0;while(b<v.goal&&k<2000){b=b*(1+rw)+R;k++;}
  const pct=Math.min(100,v.have/v.goal*100);
  return {n,rw,g,gap,done:false,w,put,earned,R,k,pct};
 },
 /* Off-Campus Move: true monthly cost while you're in Santa Cruz, empty-month rent, move-in cash */
 rent(v){
  const monthly=v.rent+v.util+v.commute+v.ins;
  const year=monthly*v.lease - (v.lease>v.school?v.commute*(v.lease-v.school):0);
  const perSchoolMonth=year/v.school;
  const moveIn=v.deposit+v.rent+(v.util>0?50:0);
  const empty=v.rent*Math.max(0,v.lease-v.school);
  const depOver=v.deposit>v.rent*2+.5, depHigh=v.deposit>v.rent+.5;
  return {monthly,year,perSchoolMonth,moveIn,empty,depOver,depHigh};
 }
};
