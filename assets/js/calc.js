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
/* Loan Cost model (Milestone 1). An EDUCATIONAL MODEL, not a servicer's calculation:
   - in-school interest U is simple interest per year of borrowing (one disbursement a year) and is NOT capitalized
     when repayment starts (reading of the July 2023 federal rule: founder question F9 / expert question X1);
   - each monthly payment goes to unpaid interest first, then principal (34 CFR 685.211);
   - interest is monthly (rate ÷ 12), not daily as servicers charge.
   loanPay returns the exact level payment (unrounded) that leaves nothing after n months, by bisection between
   pmt(B) and pmt(B + U) (Milestone 0's ceiling was too low, so it returned too small a payment). */
function loanPay(B,U,ratePct,n){const r=ratePct/100/12;if(B+U<=0)return 0;if(r===0)return (B+U)/n;
 const left=m=>{let b=B,u=U;for(let i=0;i<n;i++){u+=b*r;let p=m;const pu=Math.min(u,p);u-=pu;p-=pu;b-=Math.min(b,p);}return b+u;};
 let lo=pmt(B,ratePct,n),hi=pmt(B+U,ratePct,n)+.01;for(let i=0;i<200&&hi-lo>1e-10;i++){const mid=(lo+hi)/2;left(mid)<=1e-9?hi=mid:lo=mid;}return hi;}
/* Pays m a month (interest first), the last payment only what's left. Returns totals for the shown payment. */
function loanSchedule(B,U,ratePct,n,m){const r=ratePct/100/12;let b=B,u=U,total=0,last=0,k=0;
 for(;k<n&&b+u>1e-9;k++){u+=b*r;const p=Math.min(m,b+u);const pu=Math.min(u,p);u-=pu;b-=Math.min(b,p-pu);total+=p;last=p;}
 return {total,last,payments:k,left:b+u};}

/* UCSC aid dates, 2026-27 (UCSC Financial Aid, Disbursement & Refunds). end = the next aid date, or for spring the
   assumed end of the window (Monday Jun 14, 2027, so the last day counted is Sunday Jun 13: founder question F2). */
const AID_WINDOWS={fall:{start:'2026-09-15',end:'2026-12-28'},winter:{start:'2026-12-28',end:'2027-03-22'},spring:{start:'2027-03-22',end:'2027-06-14'}};
function budgetWindow(term){
 const t=AID_WINDOWS[term]?term:'fall', D=86400000, ms=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));
 const a=ms(AID_WINDOWS[t].start), b=ms(AID_WINDOWS[t].end), days=Math.round((b-a)/D), weeks=Math.ceil(days/7), due=[];
 const d0=new Date(a);for(let y=d0.getUTCFullYear(),m=d0.getUTCMonth()+1;;m++){const f=Date.UTC(y,m,1);if(f>=b)break;if(f>a)due.push(Math.floor((f-a)/D/7)+1);}
 // a window that starts on the 1st would pay that month's rent in week 1
 if(d0.getUTCDate()===1)due.unshift(1);
 return {term:t,start:AID_WINDOWS[t].start,last:new Date(b-D).toISOString().slice(0,10),days,weeks,due};
}

/* ==================== calculator models ====================
   Each takes the calculator's values (the same object index.html's TOOLS[id].calc receives) and returns numbers. */
const CALC={
 /* Quarter Budget (Milestone 1): does one aid payment last until the next one?
    The period runs from a UCSC aid date to the next (AID_WINDOWS). Week k = days 7(k−1) to 7k−1 after the aid date.
    Rent, phone and family money land in the week that holds the 1st of each month. All money is in integer cents.
    v: aid, savings, job (per week), family (per month), rent, phone (per month), food, transport, fun (per week),
       term ('fall'|'winter'|'spring'), away (weeks not in town: the last weeks in fall, the first weeks otherwise),
       once (one-time costs, paid on the aid date), summer (1 = the lease runs through summer: one rent set aside). */
 budget(v){
  const w=budgetWindow(v.term||'fall'), W=w.weeks, c=x=>Math.round((+x||0)*100);
  const away=Math.max(0,Math.min(W-1,Math.round(+v.away||0)));
  const awaySet=new Set();for(let i=0;i<away;i++)awaySet.add(w.term==='fall'?W-i:i+1);
  const rentC=c(v.rent), phoneC=c(v.phone), famC=c(v.family), jobC=c(v.job), onceC=c(v.once);
  const wkC=c(v.food)+c(v.transport)+c(v.fun);
  const summerC=(v.summer==null?1:+v.summer)&&rentC>0?rentC:0;
  const dues=w.due.length, inTown=W-away;
  let bal=c(v.aid)+c(v.savings)-onceC-summerC; const opening=bal, bals=[]; let shortWeek=null;
  for(let k=1;k<=W;k++){
   if(w.due.includes(k))bal+=famC-rentC-phoneC;
   if(!awaySet.has(k))bal+=jobC-wkC;
   bals.push(bal/100); if(bal<0&&shortWeek==null)shortWeek=k;
  }
  const incomeC=c(v.aid)+c(v.savings)+jobC*inTown+famC*dues;
  const spendC=wkC*inTown+(rentC+phoneC)*dues+onceC+summerC;
  const safeC=inTown?Math.round((incomeC-(rentC+phoneC)*dues-summerC-onceC)/inTown)-c(v.transport):null;
  return {term:w.term,W,days:w.days,start:w.start,last:w.last,due:w.due,away,awayWeeks:[...awaySet].sort((x,y)=>x-y),inTown,
   opening:opening/100,summer:summerC/100,wk:wkC/100,monthly:(rentC+phoneC)/100,income:incomeC/100,spend:spendC/100,
   left:(incomeC-spendC)/100,bals,shortWeek,safe:safeC==null?null:safeC/100};
 },
 /* Loan Cost: federal loan, fee, in-school interest, Tiered Standard repayment (educational model: see loanPay).
    exact = level payment; m = exact rounded UP to the cent (so the loan is repaid within the term);
    total = what paying m actually costs (the last payment is smaller). */
 loancost(v){
  const N=Math.max(1,Math.round(v.nyr)),borrowed=v.amt*N,fee=borrowed*ORIG_FEE,got=borrowed-fee;
  let accrued=0;if(!v.sub)for(let k=0;k<N;k++)accrued+=v.amt*v.rate/100*Math.max(0,v.school-k);
  const P=borrowed+accrued,term=tierTerm(borrowed),n=term*12;
  const exact=loanPay(borrowed,accrued,v.rate,n), m=Math.ceil(+(exact*100).toFixed(6))/100;
  const sch=loanSchedule(borrowed,accrued,v.rate,n,m), total=sch.total, ratio=total/got;
  const per1000=total/borrowed*1000, monthlyInt=v.amt*v.rate/100/12;
  return {N,borrowed,fee,got,accrued,P,term,n,exact,m,total,last:sch.last,payments:sch.payments,left:sch.left,ratio,per1000,monthlyInt};
 },
 /* Credit Card Payoff (Milestone 1): your payment vs the estimated minimum vs paying it off in `goal` months.
    Estimated minimum (an educational estimate, not any issuer's formula; each card agreement sets its own):
    new balance N = balance + this month's interest; N if N ≤ $25, else max($25, 1% × N + interest), rounded UP to the cent.
    Interest inside the month-by-month runs is kept unrounded, as in Milestone 0.
    state: 'ok' (payment ≥ estimated minimum), 'below' (covers the interest but is below the minimum: a missed payment),
           'interest' (doesn't cover the interest: never pays off). Each run: {m: months (Infinity = never), i: interest}. */
 cardpayoff(v){
  const r=v.apr/100/12, upCent=x=>Math.ceil(+(x*100).toFixed(6))/100;
  const estMin=b=>{const int=b*r,N=b+int;return N<=25?upCent(N):upCent(Math.max(25,N*.01+int));};
  function run(payFn){let b=v.bal,i=0,m=0;while(b>0.005&&m<600){const need=estMin(b),int=b*r;i+=int;b+=int;const p=Math.min(b,payFn(need));if(p<=int&&m>0){return{m:Infinity,i};}b-=p;m++;}return{m,i};}
  const minFirst=estMin(v.bal), intFirst=v.bal*r;
  const belowMinimum=v.pay<minFirst-1e-9, coversInterest=v.pay>intFirst+1e-9;
  const state=!coversInterest?'interest':belowMinimum?'below':'ok';
  const mine=run(()=>v.pay);
  const minimum=run(need=>need);
  const G=Math.max(1,Math.round(v.goal)),goalRaw=upCent(pmt(v.bal,v.apr,G)),goalPay=Math.max(goalRaw,minFirst),goal=run(()=>goalPay);
  return {r,mine,minimum,G,goalRaw,goalPay,goal,minFirst,intFirst,belowMinimum,coversInterest,state};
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
 /* Off-Campus Move (Milestone 1): true monthly cost while you're in Santa Cruz. Integer cents.
    Lease months cost rent + utilities + insurance; transport is paid only in months here. If the lease is shorter
    than your time here, the months after it still need housing: priced at v.after (rent after the lease; 0 = same rent)
    + utilities + insurance, so a gap is never counted as free. Per month = total ÷ months here, half up to the cent. */
 rent(v){
  const c=x=>Math.round((+x||0)*100), L=Math.round(v.lease), S=Math.round(v.school);
  const housingC=c(v.rent)+c(v.util)+c(v.ins), afterC=(c(v.after)>0?c(v.after):c(v.rent))+c(v.util)+c(v.ins);
  const gapMonths=Math.max(0,S-L), awayMonths=Math.max(0,L-S);
  const leaseC=housingC*L, transportC=c(v.commute)*S, gapC=afterC*gapMonths, totalC=leaseC+transportC+gapC;
  const monthly=(housingC+c(v.commute))/100;
  const year=totalC/100;
  const perSchoolMonth=Math.round(totalC/S)/100;
  const moveIn=v.deposit+v.rent+(v.util>0?50:0);
  const empty=v.rent*awayMonths, awayCost=housingC*awayMonths/100;
  const depOver=v.deposit>v.rent*2+.5, depHigh=v.deposit>v.rent+.5;
  return {monthly,year,perSchoolMonth,moveIn,empty,awayMonths,awayCost,gapMonths,gapCost:gapC/100,depOver,depHigh};
 }
};
