/* ======================= SLUG COLLEGE SHOP =======================
   Your slug, your room and the stores. Quick start and real-numbers mode.
   One wallet: everything is paid from the same checking account, card or
   Pay in 4 plans as the rest of the game. Lessons fire on harm, not on spending. */
(function(){
const D=window.SHOPDATA,A=window.SHOPART;
const on=()=>!!(C&&C.shop);
const it=id=>D.item(id);
const col=k=>D.PAL[k]||k;
const money=v=>(v<0?"−$":"$")+Math.abs(v).toFixed(Math.abs(v)%1&&Math.abs(v)<100?2:0).replace(/\B(?=(\d{3})+(?!\d))/g,",");
let UIDN=0;
function S(){return C.shop;}
function init(){
 if(!C)return;
 if(!C.shop)C.shop={look:Object.assign({body:"banana",eyes:"round",mouth:"smile",blush:true,spots:true},typeof PROF!=="undefined"&&PROF&&PROF.look||{}),owned:[],wear:{},wish:[],car:null,storage:false,stats:{spent:0,joy:0,treats:{},resale:0,funBuys:[]},dz:{visits:0,lastVisitM:-1,bought:0,revealed:false},thrift:{m:-1,ids:[]},coupon:null,nid:1};
 const s=C.shop;s.wear=s.wear||{};s.wish=s.wish||[];s.stats=s.stats||{spent:0,joy:0,treats:{},resale:0,funBuys:[]};
}
const owned=()=>S().owned.filter(o=>!o.gone);
const has=fx=>on()&&owned().some(o=>{const i=it(o.id);return i&&i.fx===fx&&!o.broken&&(i.kind!=="room"||o.placed||i.slot==null);});
const hasRoom=fx=>on()&&owned().some(o=>{const i=it(o.id);return i&&i.fx===fx&&o.placed;});
const activeFx=fx=>{const i0=ITEMS_FX[fx];return i0?i0():has(fx);};
const ITEMS_FX={study:()=>hasRoom("study"),fridge:()=>hasRoom("fridge"),coffee:()=>hasRoom("coffee"),chair:()=>hasRoom("chair"),sleep:()=>hasRoom("sleep"),tidy:()=>hasRoom("tidy"),guitar:()=>hasRoom("guitar")};
function roomMood(){const st=C.st||{};return st.stress>65?"stressed":st.health<35?"sleepy":st.happy>=60?"happy":"ok";}
function roomDetails(){const d=[],mo=C.m%12,school=mo<=9;
 if(C.cash<250)d.push("ramen");if(school&&mo>=1&&mo<=6)d.push("fafsa");if(school)d.push("textbooks");
 if((C.st&&C.st.stress>55)||(C.fin&&C.fin.hours>15))d.push("laundry");if(has("rain"))d.push("raincoat");
 if(people("friend").some(p=>p.bond>=60)&&mo===0)d.push("pizza");return d;}
function roomArt(extra){const s=S();return A.room(Object.assign({home:homeKey(),month:C.m,mood:roomMood(),details:roomDetails(),items:owned().filter(o=>o.placed).map(o=>({art:it(o.id).art,slot:it(o.id).slot,color:col(o.color),uid:o.uid})),look:s.look,wear:wearItems(),car:carArt()},extra||{}));}
function carArt(){const c=S().car;return c?D.CARS.find(x=>x.id===c.id)||null:null;}
function homeKey(){return C.home==="campus"?"campus":C.home==="family"?"family":C.home==="own"?"own":"shared";}
function slotsFree(slot){const cap=D.SPACE[homeKey()].slots[slot]||0;const used=owned().filter(o=>o.placed&&it(o.id).slot===slot).length;return cap-used;}
function spaceUsed(){return owned().filter(o=>o.placed).length;}
function spaceCap(){const s=D.SPACE[homeKey()].slots;return s.wall+s.floor+s.desk;}
function comfort(){const sum=owned().filter(o=>o.placed).reduce((a,o)=>a+(it(o.id).comfort||0),0);return Math.round(4*(1-Math.exp(-sum/9))*10)/10;}
function styleMatch(){const w=Object.values(S().wear).map(u=>owned().find(o=>o.uid===u)).filter(Boolean).map(o=>it(o.id));const c={};w.forEach(i=>(i.st||[]).forEach(s=>c[s]=(c[s]||0)+1));const best=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return best&&best[1]>=3?best[0]:null;}
const styleName=k=>(D.STYLES.find(s=>s[0]===k)||[k,k])[1];
function resaleOf(o){const i=it(o.id);if(!i.resale||o.broken)return 0;const age=Math.max(0,C.m-o.m);return Math.round(o.list*i.resale*Math.max(.5,1-age*.01));}
function isNew(o){return C.m-o.m<1;}

/* ---------- money helpers ---------- */
function payOptions(i,price){
 const opts=[];
 const cs=typeof creditScore==="function"?creditScore():null;
 opts.push({k:"debit",n:"Debit",d:C.cash>=price?`From checking. ${money(C.cash-price)} left`:`Checking has only ${money(C.cash)}`,ok:C.cash>=price});
 opts.push({k:"card",n:"Credit card",d:!C.card?"You don't have a card yet":C.debt.card+price>C.credit.limit?"Over your card limit":`24.99% APR if you don't pay it off`,ok:C.card&&C.debt.card+price<=C.credit.limit});
 if(i.kind!=="treat"&&i.kind!=="sub"&&price>=35&&price<=1500){const q=Math.round(price/4*100)/100,act=C.bnpl.filter(b=>b.left>0).length;opts.push({k:"bnpl",n:"Pay in 4",d:`${money(q)} today, then ${money(q)} a month for 3 months${act?`. You already have ${act} plan${act>1?"s":""}`:""}`,ok:C.cash>=q});}
 if(i.kind!=="treat"&&i.kind!=="sub")opts.push({k:"wish",n:"Save for it",d:"Add it to your wishlist and decide later",ok:true});
 return opts;
}
function charge(how,amount,label){
 if(how==="debit"){C.cash-=amount;}
 else if(how==="card"){C.debt.card+=amount;}
 else if(how==="bnpl"){const q=Math.round(amount/4*100)/100;const act=C.bnpl.filter(b=>b.left>0).length;C.cash-=q;C.bnpl.push({amt:q,left:3,what:label});teach("bnpl");if(act>=1)teach("bnplstack");}
 S().stats.spent+=amount;C.spent.other+=amount;
}

/* ---------- buying ---------- */
function priceOf(i){let p=i.price;const c=S().coupon;if(c&&c.m===C.m&&i.kind!=="treat"&&i.kind!=="sub"&&i.kind!=="car"&&!c.used)p=Math.round(p*.8*100)/100;if(i.store==="dropzy"&&p<35)p=Math.round((p+5.99)*100)/100;return p;}
function buy(id,color,how,opt={}){
 init();const i=it(id),price=priceOf(i);
 if(how==="wish"){if(!S().wish.some(w=>w.id===id))S().wish.push({id,color,m:C.m});say(`You added the ${i.n.toLowerCase()} to your wishlist.`);return{t:`The ${i.n.toLowerCase()} is on your wishlist. You can buy it any time.`,why:"Waiting a few weeks before a purchase is the easiest way to spend less: most wants fade, and some things go on sale."};}
 const c=S().coupon;if(c&&c.m===C.m&&!c.used&&i.kind!=="treat"&&i.kind!=="sub")c.used=true;
 // marketplace: paying ahead to a stranger can be a scam; meeting up lets you check it
 if(i.store==="market"){
  if(opt.ahead&&pr(.3)){charge(how,price,i.n);fx({stress:6,happy:-3});teachHard("scams");return{t:`You paid ${money(price)} ahead for the ${i.n.toLowerCase()}. The seller stopped answering and the listing disappeared.`,k:"k-bad",why:"Paying a stranger before you see the item is how most marketplace scams work. Meet in a public place, check it, then pay."};}
  if(!opt.ahead&&i.risk&&pr(i.risk)){fx({stress:1});return{t:`You met the seller and checked the ${i.n.toLowerCase().replace(" (used)","")}. It didn't work, so you walked away with your money.`,why:"Checking a used item before paying just saved you the whole price. That's why you meet up instead of paying ahead."};}
 }
 if(i.kind==="treat"){charge(how,price,i.n);const t=S().stats.treats;t[C.m]=(t[C.m]||0)+price;fx({happy:i.joy,social:i.social||0,health:i.health||0});if(i.study)C.effort+=i.study;S().stats.joy+=i.joy;treatCheck();return{t:`You got ${aOrAn(i.n)} for ${money(price)}.`,why:null};}
 if(i.kind==="sub"){const o={uid:"o"+(S().nid++),id,color,m:C.m,list:0,paid:0,glow:i.joy*.5};S().owned.push(o);fx({happy:i.joy});S().stats.joy+=i.joy;subCheck();return{t:`You started ${i.n.toLowerCase()} for ${money(i.monthly)} a month. It charges automatically until you cancel.`,why:"Subscriptions are easy to start and easy to forget. Add up your monthly charges once a quarter."};}
 charge(how,price,i.n);
 const o={uid:"o"+(S().nid++),id,color,m:C.m,list:price,paid:price,glow:i.fade==="lasting"?i.joy*.2:i.joy*.6,how};
 if(i.kind==="room"){if(slotsFree(i.slot)>0)o.placed=true;}
 if(WEARK.includes(i.kind)){S().wear[i.kind]=o.uid;}
 S().owned.push(o);S().wish=S().wish.filter(w=>w.id!==id);
 fx({happy:i.joy});S().stats.joy+=i.joy;
 if(i.joy>=3&&!i.fx)S().stats.funBuys.push(C.m);
 if(i.store==="dropzy")S().dz.bought++;
 if(i.store==="thrift")S().thrift.ids=S().thrift.ids.filter(x=>x!==id);
 const roomNote=i.kind==="room"&&!o.placed?` There's no free ${i.slot} space in your room, so it's in a box under the bed.`:"";
 if(i.kind==="room"&&!o.placed)teach("space");
 joyCheck();
 const hw=how==="card"?" on your credit card":how==="bnpl"?" with Pay in 4":"";
 return{t:`You bought the ${i.n.toLowerCase()} for ${money(price)}${hw}.${roomNote}`,k:"k-good",why:FXWHY[i.fx]||null};
}
const WEARK=["top","bottom","shoes","hat","glasses","neck","bag","held"];
const aOrAn=n=>(/^[aeiouAEIOU]/.test(n)?"an ":"a ")+n.toLowerCase();
const FXWHY={rain:"It rains a lot in Santa Cruz from December to March. Gear that keeps you healthy pays for itself.",interview:"Looking ready for an interview raises your internship odds. A thrifted blazer works as well as a new one.",study:"A better study setup adds a little to every quarter's grade.",fridge:"Keeping leftovers and groceries cold saves money on food every month.",coffee:"Making coffee at home instead of buying it adds up to real money over a year.",sleep:"Better sleep means better health, especially with a night-owl roommate.",bike:"A bike gets you up the hill faster than the bus and is good for your health.",ebike:"An e-bike makes the hill easy. Lock it well: bikes are the most stolen thing on campus.",renters:"Renters insurance covers your stuff if it's stolen or damaged, minus a deductible.",lock:"A heavy U-lock is the best protection for a bike.",quiet:"Blocking out noise lowers stress in a shared room.",laptop:"A reliable laptop makes studying easier every quarter.",surf:"Surfing at Cowell's is cheap fun once you own a board.",guitar:"Hobbies you own make lasting happiness that doesn't cost more each time."};

/* ---------- lessons that fire on harm ---------- */
function joyCheck(){const f=S().stats.funBuys.filter(m=>C.m-m<=4);if(f.length>=3&&!C.lessons.includes("joyfades")){teach("joyfades");say("The thrill from your last few purchases has already faded. That's normal: people get used to new things fast.");}}
function treatCheck(){const t=S().stats.treats[C.m]||0,cushion=C.cash+(C.sav||0),rent=C.rent||500;if(t>=60&&cushion<rent&&!C.lessons.includes("smallspend")){teachHard("smallspend");say(`You've spent ${money(t)} on treats this month, and your savings are below one month of rent.`,"k-bad");}}
function subCheck(){const subs=owned().filter(o=>it(o.id).kind==="sub");const tot=subs.reduce((a,o)=>a+it(o.id).monthly,0);if((subs.length>=3||tot>=30))teach("dues");}

/* ---------- monthly upkeep (runs before the month's money) ---------- */
let PENDING=[];
function preMonth(){
 PENDING=[];if(!on())return;const s=S(),mi=moOf(C.m);
 // subscriptions
 owned().filter(o=>it(o.id).kind==="sub").forEach(o=>{const i=it(o.id);C.cash-=i.monthly;C.spent.other+=i.monthly;s.stats.spent+=i.monthly;PENDING.push(["out",`Subscription: ${i.n}`,i.monthly]);});
 // storage unit
 if(s.storage){C.cash-=D.STORAGE_MO;C.spent.housing+=D.STORAGE_MO;s.stats.spent+=D.STORAGE_MO;PENDING.push(["out","Storage unit",D.STORAGE_MO]);}
 // car
 const car=s.car;if(car){const cm=carMonthly(car);C.cash-=cm.total;C.spent.other+=cm.total;s.stats.spent+=cm.total;PENDING.push(["out",`Car loan payment`,cm.loan]);PENDING.push(["out","Car insurance",cm.ins]);PENDING.push(["out","Gas",cm.gas]);if(cm.park)PENDING.push(["out","UCSC parking permit",cm.park]);PENDING.push(["out","Registration and upkeep",cm.reg]);
  if(car.loan&&car.loan.left>0){const L=car.loan,int=L.bal*L.apr/12;L.bal=Math.max(0,L.bal+int-L.pay);L.left--;if(L.left<=0||L.bal<1){L.bal=0;say("You made your last car payment. The car is all yours.","k-good");}}
  car.value=Math.round(car.value*(1-.15/12));
  if(pr(D.CARS.find(x=>x.id===car.id).repair)){const r=[380,640,1150][Math.floor(R()*3)];C.queue.push({k:"shop_repair",amt:r});}
 }
 // money-saving effects
 if(activeFx("fridge")){PENDING.push(["in","Food savings (mini-fridge)",C.home==="campus"?15:30]);C.cash+=C.home==="campus"?15:30;}
 if(activeFx("coffee")&&C.fin.fun>=60){PENDING.push(["in","Coffee at home instead of out",25]);C.cash+=25;}
}
function postMonth(){
 if(!on())return;const M=C.lastMoney;if(M){PENDING.forEach(([k,l,v])=>(k==="in"?M.inc:M.out).push([l,Math.round(v)]));}
 const s=S(),mi=moOf(C.m);
 // joy fades
 let lift=0;owned().forEach(o=>{const i=it(o.id);if(!o.glow)return;lift+=o.glow;o.glow=o.glow*(i.fade==="fast"?.45:i.fade==="slow"?.72:.9);if(o.glow<.15)o.glow=0;});
 const cf=comfort();lift+=cf*.6;
 if(lift>0){fx({happy:Math.min(6,lift),stress:-Math.min(3,cf*.4)});s.stats.joy+=Math.min(6,lift);}
 const sm=styleMatch();if(sm)fx({social:1});
 // effects
 if(inSchool()){if(activeFx("study"))C.effort+=.15*owned().filter(o=>o.placed&&it(o.id).fx==="study").length;if(activeFx("chair"))C.effort+=.1;if(has("laptop"))C.effort+=.2;}
 if(activeFx("chair"))fx({health:.3});
 if(has("bike")||has("ebike")||has("scooter")){fx({stress:has("ebike")?-2:-1,health:has("bike")?1:0});}
 if(has("quiet"))fx({stress:-1});
 if(activeFx("sleep"))fx({health:.5});
 if(activeFx("guitar"))fx({happy:1,social:.5});
 if(has("surf"))fx({happy:2,health:1});
 if(s.car)fx({stress:-2,social:2});
 // rainy season
 if([3,4,5,6].includes(mi)&&C.home!=="family"){
  if(has("rain")){if(!s.rainSaid){s.rainSaid=1;say("A storm rolled in. Your rain shell kept you dry on the walk to class.","k-good");}}
  else if(pr(.35)){fx({health:-3,stress:1});say("You got soaked walking to class in the rain.");}
 }
 // fast fashion wears out
 owned().forEach(o=>{const i=it(o.id);if(i.life&&!o.broken&&C.m-o.m>=i.life){o.broken=true;o.gone=true;Object.keys(s.wear).forEach(k=>{if(s.wear[k]===o.uid)delete s.wear[k];});
  const per=o.paid/Math.max(1,C.m-o.m);say(`Your ${i.n.toLowerCase()} fell apart after ${C.m-o.m} months. It cost about ${money(per)} a month you had it.`,"k-bad");teachHard("costperwear");}});
 // wishlist: sales and fading wants
 s.wish.forEach(w=>{if(C.m-w.m>=1&&!w.sale&&pr(.25)&&it(w.id).store!=="thrift"){w.sale=true;say(`The ${it(w.id).n.toLowerCase()} on your wishlist went on sale: 20% off this month.`);}});
 // thrift stock rotates
 rollThrift();
}
function rollThrift(){const s=S();if(s.thrift.m===C.m)return;const pool=D.ITEMS.filter(i=>i.store==="thrift"&&!owned().some(o=>o.id===i.id));/* one roll from the game, then a fixed shuffle, so the size of the pool never shifts later rolls (keeps daily runs repeatable) */
 let t=Math.floor(R()*4294967296);const rnd=()=>{t=(t+0x6D2B79F5)|0;let x=Math.imul(t^t>>>15,t|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296;};
 const sh=pool.map(i=>[rnd(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);s.thrift={m:C.m,ids:sh.slice(0,6).map(i=>i.id)};}

/* ---------- cars ---------- */
function carQuote(c,down,insK,addons){
 const cs=typeof creditScore==="function"?creditScore():null,apr=D.carApr(cs),add=addons.reduce((a,k)=>a+D.CAR.addons.find(x=>x.id===k).price,0);
 const fin=Math.max(0,c.price+add-down),n=60,pay=fin>0?fin*apr/12/(1-Math.pow(1+apr/12,-n)):0;
 const ins=insK==="full"?c.ins.full:c.ins.liab,gas=Math.round(D.CAR.miles/c.mpg*D.CAR.gas),park=Math.round(D.CAR.parking),reg=D.CAR.reg;
 const rep=Math.round(c.repair*700);
 return{cs,apr,fin,pay:Math.round(pay),ins,gas,park,reg,rep,total:Math.round(pay)+ins+gas+park+reg+rep,interest:Math.round(pay*n-fin),add};
}
function carMonthly(car){const c=D.CARS.find(x=>x.id===car.id);const loan=car.loan&&car.loan.left>0?Math.round(car.loan.pay):0,ins=car.ins==="full"?c.ins.full:c.ins.liab,gas=Math.round(D.CAR.miles/c.mpg*D.CAR.gas),park=inSchool()?Math.round(D.CAR.parking):0,reg=D.CAR.reg;return{loan,ins,gas,park,reg,total:loan+ins+gas+park+reg};}
function buyCar(id,down,insK,addons){
 const c=D.CARS.find(x=>x.id===id),q=carQuote(c,down,insK,addons);
 C.cash-=down;S().stats.spent+=down;C.spent.other+=down;
 S().car={id,price:c.price,value:c.price,ins:insK,addons,m:C.m,loan:q.fin>0?{bal:q.fin,apr:q.apr,pay:q.pay,left:60}:null};
 fx({happy:8,stress:-3});S().stats.joy+=8;teach("tco");if(addons.length)teach("addons");
 return{t:`You bought the ${c.n} for ${money(c.price)}${q.fin>0?` with ${money(down)} down and a ${(q.apr*100).toFixed(2)}% loan`:" in cash"}. All in, it costs about ${money(q.total)} a month.`,k:"k-big",why:`The sticker price is only the start. Insurance, gas, parking and repairs cost about ${money(q.total-q.pay)} a month on top of the loan.`};
}
function sellCar(){const car=S().car,owe=car.loan?Math.round(car.loan.bal):0,val=Math.round(car.value*.92),net=val-owe;C.cash+=net;S().car=null;S().stats.resale+=Math.max(0,net);
 return{t:net>=0?`You sold the car for ${money(val)}, paid off the ${money(owe)} loan and kept ${money(net)}.`:`You sold the car for ${money(val)} but still owed ${money(owe)}, so you paid ${money(-net)} to close the loan.`,k:net<0?"k-bad":"",why:net<0?"Cars lose value faster than loans shrink at first. Owing more than the car is worth is called being underwater.":"Cars lose about 15% of their value a year. Selling sooner means getting more back."};}

/* ---------- moving ---------- */
function afterMove(){
 if(!on())return;const s=S(),cap=D.SPACE[homeKey()].slots;
 // re-place everything that was out, in order bought
 const room=owned().filter(o=>it(o.id).kind==="room"&&!o.stored);room.forEach(o=>o.placed=false);
 const over=[];room.forEach(o=>{const sl=it(o.id).slot;if(slotsFree(sl)>0)o.placed=true;else over.push(o);});
 if(over.length)C.queue.push({k:"shop_move",uids:over.map(o=>o.uid)});
}

/* ---------- events added by the shop ---------- */
EV.shop_move=()=>{const q=C.pending,list=q.uids.map(u=>owned().find(o=>o.uid===u)).filter(Boolean),val=list.reduce((a,o)=>a+resaleOf(o),0);
 return{title:"Moving day: too much stuff",where:D.SPACE[homeKey()].n,text:`Your new place has less room. ${list.length} thing${list.length>1?"s":""} won't fit: ${list.map(o=>it(o.id).n.toLowerCase()).join(", ")}.`,
  choices:[{l:"Sell them",s:val?`About ${money(val)} back`:"Not worth much",tag:val?"+"+money(val):"",go(){list.forEach(o=>{o.gone=true;});C.cash+=val;S().stats.resale+=val;teach("resale");return{t:`You sold what didn't fit for ${money(val)}.`,why:"Things lose value once you buy them. Resale gets some money back, rarely most of it."};}},
   {l:"Rent a storage unit",s:`${money(D.STORAGE_MO)} a month`,tag:`−${money(D.STORAGE_MO)}/mo`,go(){S().storage=true;list.forEach(o=>o.stored=true);teach("storage");return{t:`You rented a 5x5 storage unit for ${money(D.STORAGE_MO)} a month.`,why:`Storage is easy to start and hard to stop. A year of it costs about ${money(D.STORAGE_MO*12)}, often more than the stuff is worth.`};}},
   {l:"Give them to friends",s:"Free, and they'll appreciate it",go(){list.forEach(o=>{o.gone=true;});fx({social:3,happy:2});return{t:"You gave the extra things to friends.",why:"Giving away what you don't need costs nothing and clears space."};}}]};};
EV.shop_repair=()=>{const a=C.pending.amt,c=D.CARS.find(x=>x.id===S().car.id);return{title:"Check engine light",where:"Highway 17",text:`The check engine light came on in your ${c.n.toLowerCase()}. The shop quotes ${money(a)}.`,
 choices:[{l:"Fix it now",s:money(a),tag:"−"+money(a),go(){C.cash-=a;C.spent.other+=a;S().stats.spent+=a;teach("emergency");fx({stress:3});return{t:`You paid ${money(a)} for the repair.`,why:"Older cars need more repairs. A car budget should include about $50 to $100 a month for them."};}},
  {l:"Ignore it for now",s:"Free today",go(){if(pr(.5)){const b=a*2;C.cash-=b;C.spent.other+=b;fx({stress:8});return{t:`You waited, and it got worse. The repair ended up costing ${money(b)}.`,k:"k-bad",why:"Small car problems usually grow. Fixing early is almost always cheaper."};}return{t:"The light went off on its own. You got lucky this time.",why:"Ignoring warning lights can work once. It's a gamble that gets more expensive."};}}]};};
/* shopping trip with friends: social boost and a coupon (and a temptation) */
ACTS.push({cat:"social",id:"shoptrip",ic:"🛍️",n:"Shopping trip with friends",ok:()=>on(),lock:()=>on()?"":"Quick start only",pv:[["Social",4],["Coupon","20% off"]],why:"Shopping with friends is fun, and it's also when people buy the most they didn't plan to.",go(){fx({social:4,happy:2});S().coupon={m:C.m,used:false};return"You walked Pacific Ave with friends. One store gave you a 20% off coupon for one item this month.";}});

/* existing events get shop-aware choices */
const wrapEv=(k,f)=>{const o=EV[k];if(!o)return;EV[k]=()=>f(o());};
wrapEv("biketheft",e=>{if(!on())return e;if(has("lock")){return{title:"Someone tried to take your bike",where:`${C.college} College · bike rack`,text:"You come out of class to find scratches on your U-lock. Someone tried to cut it and gave up.",choices:[{l:"Good thing you bought a real lock",s:"",go(){fx({stress:-1});return{t:"Your heavy U-lock held. Your bike is still there.",why:"A $50 U-lock is the best protection for a bike. Thieves look for cable locks."};}}]};}
 if(has("renters"))e.choices.unshift({l:"File a renters insurance claim",s:"Covered, minus a $250 deductible",tag:"−$250",go(){const bike=owned().find(o=>["bike","ebike"].includes(it(o.id).fx));const val=bike?bike.list:400,back=Math.max(0,val-250);C.cash+=back-250>0?0:0;C.cash-=250;C.cash+=val;if(bike)bike.gone=true;teach("deductible");return{t:`Your renters insurance paid ${money(val)} for the bike, minus the $250 deductible.`,k:"k-good",why:"Renters insurance covers theft away from home too. The deductible is the part you pay first."};}});
 return e;});
wrapEv("laptopstolen",e=>{if(!on()||!has("renters"))return e;e.choices.unshift({l:"File a renters insurance claim",s:"Covered, minus a $250 deductible",tag:"−$250",go(){C.cash-=250;teach("deductible");fx({stress:2});return{t:"Renters insurance replaced your laptop. You paid the $250 deductible.",k:"k-good",why:"For $15 a month, renters insurance covers theft of your things, at home or on campus."};}});return e;});
wrapEv("furnish",e=>{if(!on())return e;e.choices.push({l:"Pick everything yourself in the Shop",s:"New, thrifted or used: your call",go(){return{t:"You decided to furnish your room yourself. Your room and the stores are in the Shop tab.",why:"Furniture is where new vs. used makes the biggest difference: used is often half price or less."};}});return e;});

/* ---------- lessons ---------- */
Object.assign(LESSONS,{
 joyfades:{ic:"🎈",t:"Joy fades",c:"The happiness from buying something new wears off within weeks or months. Experiences with people and things you use every day last longest.",tip:"Before buying, ask: will I still care about this in three months?"},
 costperwear:{ic:"🧵",t:"Cost per wear",c:"A $34 jacket that falls apart in 5 months can cost more per wear than a $129 one you wear for years. Divide the price by how many times you'll use it.",tip:"Cheap things that wear out fast are often the expensive choice."},
 fakeurgency:{ic:"⏱️",t:"Fake urgency",c:"Countdown timers, \"only 2 left\" and \"was $79\" prices are designed to make you buy before you think. Many timers reset for every visitor.",tip:"If a deal disappears in 5 minutes, let it. A real need will still be there tomorrow."},
 bnplstack:{ic:"🧷",t:"Stacking Pay in 4 plans",c:"One plan is easy to track. Two or three at once means several payments can land in the same month, and a missed one brings a late fee.",tip:"Add up every plan's monthly payment before you open another."},
 tco:{ic:"🚗",t:"Total cost of owning a car",c:"A car's sticker price is only the start. Insurance, gas, parking, registration and repairs often cost more each month than the loan.",tip:"Compare the monthly all-in cost to the free Metro bus that your student fees already pay for."},
 addons:{ic:"🧾",t:"Dealer add-ons",c:"Extended warranties, paint protection and GAP insurance are often added to a car loan, where you pay interest on them for years. Many are optional and overpriced.",tip:"Check every pre-checked box. You can say no to add-ons and still get the loan."},
 space:{ic:"📦",t:"Stuff takes space",c:"Every room has a limit. More things means less space, more to move, and sometimes paying to store it.",tip:"Before buying something big, decide where it goes and what leaves."},
 storage:{ic:"🔐",t:"The storage trap",c:"Storage units feel cheap per month and add up fast. Many people pay more to store things than the things are worth.",tip:"If you wouldn't buy it again today, sell it instead of storing it."},
 resale:{ic:"🏷️",t:"Resale value",c:"Most things lose value the day you buy them. Furniture, clothes and electronics usually sell for a fraction of the price, while bikes and quality gear hold value better.",tip:"Buying used means someone else already took the biggest loss."},
 scams:{ic:"🎣",t:"Marketplace scams",c:"Asking you to pay before you see the item, rushing you, or moving to a payment app with no buyer protection are the classic signs of a marketplace scam.",tip:"Meet in a public place, check the item, then pay."},
 smallspend:{ic:"🧋",t:"Small purchases add up",c:"A $7 drink is nothing once. Every few days it's over $60 a month, which matters when your savings are thin.",tip:"Treats are part of a budget. Pick a monthly amount and enjoy it without guilt."}
});
STUDY_Q.push(
 {q:"You buy $160 boots with Pay in 4 while you already have two other plans. What's the biggest risk?",o:["None, Pay in 4 has no interest","Several payments land in the same month, and a missed one brings a late fee","Your credit score goes up too fast","The store can take the boots back"],a:1,why:"Pay in 4 is still debt. Stacking plans makes it easy to miss a payment.",l:"bnplstack"},
 {q:"A student buys a $15,000 used car with a loan. What usually costs the most per month?",o:["Only the loan payment matters","Gas","The loan plus insurance, gas, parking and repairs, often $800 or more a month in total","Nothing after the down payment"],a:2,why:"For young drivers in California, insurance alone can be $300 or more a month.",l:"tco"}
);

/* ---------- UI: tabs ---------- */
function stage(cls=""){const s=S();return `<div class="sh-stage ${cls}">${A.slug({look:s.look,wear:wearItems(),label:`${C.name}'s slug`})}</div>`;}
function wearItems(){const s=S(),w={};Object.entries(s.wear).forEach(([k,u])=>{const o=owned().find(x=>x.uid===u);if(o)w[k]={art:it(o.id).art,color:col(o.color),print:it(o.id).print||""};});return w;}
function roomCard(){
 const s=S(),cap=spaceCap(),used=spaceUsed(),cf=comfort(),sm=styleMatch();
 return `<section class="panel sh-roomcard"><div class="sh-roomsvg">${roomArt(UI.shop&&UI.shop.v==="room"?{edit:true,caps:D.SPACE[homeKey()].slots}:null)}</div>
 <div class="sh-roomrow"><div><b>${esc(D.SPACE[homeKey()].n)}</b><span class="sh-meta"><span>${used} of ${cap} spots used</span>${cf?`<span>Comfort +${cf}</span>`:""}${sm?`<span>${esc(styleName(sm))} style</span>`:""}</span></div>
 <div class="btns"><button class="btn sm ghost" data-h="${reg(()=>{UI.tab="shop";UI.shop={v:"room"};render();window.scrollTo(0,0);})}">Decorate</button><button class="btn sm" data-h="${reg(()=>{UI.tab="shop";UI.shop={v:"home"};render();window.scrollTo(0,0);})}">Shop</button></div></div></section>`;
}
function shopTab(){
 HANDLERS={};init();rollThrift();
 const v=(UI.shop&&UI.shop.v)||"home";
 let h=header()+pips();
 if(v==="store")return h+storePage(UI.shop.s);
 if(v==="closet")return h+closetPage();
 if(v==="room")return h+roomPage();
 if(v==="look")return h+lookPage();
 if(v==="car")return h+carPage();
 h+=`<div class="thead"><button class="back" data-tab="life" aria-label="Back">←</button><div><h2>Shop</h2><p>Pacific Ave, the Westside and your phone. Every store takes money from the same account.</p></div></div>`;
 const sm=styleMatch();
 h+=`<section class="panel sh-me"><span class="sh-mehead">${A.head({look:S().look,wear:wearItems(),label:C.name+"'s slug"})}</span><div class="sh-metext"><b>Your look</b><span class="sh-meta">${sm?`<span>${esc(styleName(sm))} style</span>`:`<span>Wear three pieces from one style to make a look</span>`}</span></div><div class="btns"><button class="btn sm ghost" data-h="${reg(()=>go("look"))}">Change look</button><button class="btn sm" data-h="${reg(()=>go("closet"))}">Closet</button></div></section>`;
 if(S().coupon&&S().coupon.m===C.m&&!S().coupon.used)h+=`<p class="sh-coupon">You have a 20% off coupon for one item this month.</p>`;
 const front=([k,st])=>`<button class="sh-front" data-h="${reg(()=>{UI.shop={v:"store",s:k,f:"all"};render();window.scrollTo(0,0);})}">${A.storefront(k)}<span class="sh-ft"><span class="sh-sn">${esc(st.n)}</span><span class="sh-swh">${esc(st.where)}</span><span class="sh-sl">${esc(st.line)}</span></span></button>`;
 const E=Object.entries(D.STORES);
 h+=`<h3 class="sh-group">On campus</h3><p class="hint">Official UCSC merch only, kept apart from everyday shopping.</p><section class="sh-street one" aria-label="Campus store">${E.filter(([,st])=>st.ucsc).map(front).join("")}</section>`;
 h+=`<h3 class="sh-group">Real Santa Cruz places</h3><p class="hint">Real businesses and addresses. Prices come from each place's own menu or are marked as estimates. Buying here is simulated.</p><section class="sh-street" aria-label="Real places">${E.filter(([,st])=>st.real&&!st.ucsc).map(front).join("")}</section>`;
 h+=`<h3 class="sh-group">Made-up stores</h3><p class="hint">Invented names, typical prices. Some of them use the tricks real stores use, so you can practice spotting them.</p><section class="sh-street" aria-label="Made-up stores">${E.filter(([,st])=>!st.real).map(front).join("")}</section>`;
 const W=S().wish;if(W.length)h+=`<section class="panel"><h3>Wishlist</h3>${W.map(w=>{const i=it(w.id),p=w.sale?Math.round(i.price*.8*100)/100:i.price,wait=C.m-w.m;return `<div class="sh-wish"><span class="sh-wi">${A.icon(i,col(w.color))}</span><div><b>${esc(i.n)}</b><span class="sh-meta"><span>${money(p)}${w.sale?", on sale":""}</span><span>Waiting ${wait} month${wait===1?"":"s"}</span></span></div><div class="btns"><button class="btn sm" data-h="${reg(()=>openBuy(w.id,w.color,w.sale))}">Buy</button><button class="btn sm ghost" data-h="${reg(()=>{S().wish=S().wish.filter(x=>x!==w);if(wait>=1){teach("joyfades");say(`You took the ${i.n.toLowerCase()} off your wishlist. You didn't miss it.`);}save();render();})}">Remove</button></div></div>`;}).join("")}</section>`;
 h+=myStuffPanel();
 return h;
}
function go(v){UI.shop={v};render();window.scrollTo(0,0);}
function myStuffPanel(){
 const subs=owned().filter(o=>it(o.id).kind==="sub"),car=S().car,tech=owned().filter(o=>["tech","ride"].includes(it(o.id).kind));
 const subTot=subs.reduce((a,o)=>a+it(o.id).monthly,0);
 let h=`<section class="panel"><h3>Your things</h3>`;
 h+=`<div class="kv small"><span>Spent in the shop so far</span><span>${money(Math.round(S().stats.spent))}</span></div>`;
 h+=`<div class="kv small"><span>Joy per $100 spent</span><span>${S().stats.spent>0?(S().stats.joy/S().stats.spent*100).toFixed(1):"—"}</span></div>`;
 if(subs.length)h+=`<h4 class="jbh">Subscriptions, ${money(subTot)} a month</h4>`+subs.map(o=>{const i=it(o.id);return `<div class="sh-line"><span>${esc(i.n)}</span><span class="mono">${money(i.monthly)}/mo</span><button class="btn sm ghost" data-h="${reg(()=>{o.gone=true;say(`You canceled ${i.n.toLowerCase()}.`);save();render();})}">Cancel</button></div>`;}).join("");
 if(tech.length)h+=`<h4 class="jbh">Tech and rides</h4>`+tech.map(o=>itemLine(o)).join("");
 if(S().storage){const st=owned().filter(o=>o.stored);h+=`<h4 class="jbh">Storage unit, ${money(D.STORAGE_MO)} a month</h4><p class="hint">${st.length?st.map(o=>esc(it(o.id).n)).join(", "):"Empty"}</p><button class="btn sm ghost" data-h="${reg(()=>{const st2=owned().filter(o=>o.stored),val=st2.reduce((a,o)=>a+resaleOf(o),0);st2.forEach(o=>o.gone=true);S().storage=false;C.cash+=val;S().stats.resale+=val;say(`You emptied your storage unit and sold what was in it for ${money(val)}.`);teach("resale");save();render();})}">Empty it and sell everything</button>`;}
 if(car){const cm=carMonthly(car),c=D.CARS.find(x=>x.id===car.id);h+=`<h4 class="jbh">Your car</h4><div class="kv small"><span>${esc(c.n)}</span><span>worth about ${money(car.value)}</span></div>${car.loan&&car.loan.bal>0?`<div class="kv small"><span>Loan left</span><span class="bad">${money(Math.round(car.loan.bal))}</span></div>`:""}<div class="kv small"><span>All-in cost a month</span><span>${money(cm.total)}</span></div><button class="btn sm ghost" data-h="${reg(()=>{UI.sheet={kind:"confirm",text:"Sell your car? You'll get about 92% of what it's worth today, minus anything you still owe on the loan.",yes:()=>{const r=sellCar();say(r.t,r.k||"");}};render();})}">Sell the car</button>`;}
 return h+`</section>`;
}
function itemLine(o){const i=it(o.id),rv=resaleOf(o);return `<div class="sh-line"><span class="sh-wi">${A.icon(i,col(o.color))}</span><span>${esc(i.n)}${o.stored?` <span class="muted small">(in storage)</span>`:""}</span>${rv?`<button class="btn sm ghost" data-h="${reg(()=>sellItem(o))}">Sell ${money(rv)}</button>`:""}</div>`;}
function sellItem(o){const i=it(o.id),rv=resaleOf(o);UI.sheet={kind:"confirm",text:`Sell your ${i.n.toLowerCase()} for ${money(rv)}? You paid ${money(o.paid)}.`,yes:()=>{o.gone=true;Object.keys(S().wear).forEach(k=>{if(S().wear[k]===o.uid)delete S().wear[k];});C.cash+=rv;S().stats.resale+=rv;say(`You sold your ${i.n.toLowerCase()} for ${money(rv)}.`);teach("resale");}};render();}
function storePage(k){
 const st=D.STORES[k],f=UI.shop.f||"all";
 let list=D.ITEMS.filter(i=>i.store===k&&!(i.offOnly&&false));
 if(k==="thrift")list=S().thrift.ids.map(it);
 let h=`<div class="thead"><button class="back" data-h="${reg(()=>go("home"))}" aria-label="Back to the shop">←</button><div><h2>${esc(st.n)}</h2><p>${esc(st.where)}</p></div></div><div class="sh-banner">${A.storefront(k)}<p>${esc(st.line)}</p></div>${storeNote(st)}`;
 if(k==="dropzy"){const dz=S().dz;if(dz.lastVisitM!==C.m){dz.visits++;dz.lastVisitM=C.m;}const sec=4*60+Math.floor(R()*55);
  if(dz.visits>=2&&dz.bought>=1&&!dz.revealed){dz.revealed=true;teach("fakeurgency");}
  h+=`<div class="sh-flash"><b>FLASH SALE</b> ends in <span class="mono">0${Math.floor(sec/60)}:${String(sec%60).padStart(2,"0")}</span>${dz.revealed?`<span class="sh-reveal">It said that last time too.</span>`:""}</div><p class="hint">Shipping is $5.99 on orders under $35.</p>`;}
 if(k==="market")h+=`<p class="hint">Used items from other students, about half the new price. You can meet up and check it, or pay ahead and have it dropped off.</p>`;
 if(k==="wheels")h+=carTeaser();
 const clothes=list.some(i=>i.st);
 if(clothes)h+=`<div class="seg sh-chips">${D.STYLES.filter(([s])=>s==="all"||list.some(i=>(i.st||[]).includes(s))).map(([s,l])=>`<button class="chip ${f===s?"on":""}" aria-pressed="${f===s}" data-h="${reg(()=>{UI.shop.f=s;render();})}">${l}</button>`).join("")}</div>`;
 const show=list.filter(i=>f==="all"||(i.st||[]).includes(f));
 h+=`<section class="sh-grid">${show.map(i=>itemCard(i,k)).join("")||`<p class="hint">Nothing here right now. Check back next month.</p>`}</section>`;
 return h;
}
function storeNote(st){
 if(st.real)return `<p class="sh-real"><b>${st.ucsc?"Real UCSC store":"Real Santa Cruz place"}</b> ${esc(st.n)}, ${esc(st.where)}${st.where.indexOf("UCSC")<0?", Santa Cruz":""}. ${esc((st.src||"").replace(/([^.])$/,"$1."))} Buying here is simulated: no money leaves the game, and real prices can change.</p>`;
 if(st.madeup)return `<p class="sh-real fake"><b>Made-up store</b> for practice. The name is invented and prices are typical 2026 prices for items like these.</p>`;
 return "";
}
function itemCard(i,k){
 const c0=i.colors[0],own=owned().some(o=>o.id===i.id&&i.kind!=="treat"),p=priceOf(i);
 const left=k==="dropzy"?1+Math.floor(R()*3):0;
 return `<button class="sh-card" data-h="${reg(()=>openBuy(i.id,c0))}">${own?`<span class="sh-own">Owned</span>`:""}${left?`<span class="sh-left">Only ${left} left</span>`:""}<span class="sh-pic">${A.icon(i,col(c0))}</span><span class="sh-n">${esc(i.n)}</span>
 <span class="sh-p"><span class="sh-tagp">${i.kind==="sub"?money(i.monthly)+"/mo":money(p)}</span>${i.est?`<span class="sh-est" title="Game estimate, not the store's price">est.</span>`:""}${i.was?` <s>${money(i.was)}</s>`:""}${i.newp?` <span class="sh-newp">${money(i.newp)} new</span>`:""}</span>${i.colors.length>1?`<span class="sh-dots">${i.colors.map(c=>`<i style="background:${col(c)}"></i>`).join("")}</span>`:""}</button>`;
}
function openBuy(id,color,sale){UI.sheet={kind:"shop_buy",id,color,how:null,sale:!!sale,ahead:false};render();}
function carTeaser(){const lock=C.m<12;return `<section class="panel sh-carlot"><div class="ph"><h3>Ocean Street Motors</h3><span class="small muted">Used cars</span></div>${lock?`<p class="hint">Freshmen can't get a UCSC parking permit for most lots, so the car lot opens in year 2.</p>`:`<p class="hint">Three cars, real loan rates for your credit score, and the full monthly cost before you sign.</p><button class="btn sm" data-h="${reg(()=>go("car"))}">See the cars</button>`}</section>`;}
function closetPage(){
 const s=S(),kinds=[["top","Tops"],["bottom","Pants, shorts and skirts"],["shoes","Shoes"],["hat","Hats"],["glasses","Glasses"],["neck","Neck"],["bag","Bags"],["held","Carry"]];
 let h=`<div class="thead"><button class="back" data-h="${reg(()=>go("home"))}" aria-label="Back to the shop">←</button><div><h2>Closet</h2><p>Tap something to wear it. Three pieces from one style make a look.</p></div></div>`;
 h+=`<section class="panel sh-hero">${stage()}</section>`;
 for(const[k,l]of kinds){const list=owned().filter(o=>it(o.id).kind===k);if(!list.length)continue;
  h+=`<section class="panel"><h3>${l}</h3><div class="sh-grid sm">${list.map(o=>{const i=it(o.id),on=s.wear[k]===o.uid,jf=o.glow&&i.joy?Math.round(o.glow/(i.joy*.6)*100):0;return `<button class="sh-card ${on?"on":""}" aria-pressed="${on}" data-h="${reg(()=>{if(on)delete s.wear[k];else s.wear[k]=o.uid;save();render();})}">${on?`<span class="sh-own">Wearing</span>`:""}<span class="sh-pic">${A.icon(i,col(o.color))}</span><span class="sh-n">${esc(i.n)}</span><span class="small muted">${i.life?`wears out in ${Math.max(0,i.life-(C.m-o.m))} mo`:jf>5?`new-item joy ${jf}%`:"joy faded, still yours"}</span></button>`;}).join("")}</div>
  ${list.filter(o=>resaleOf(o)>0).length?`<div class="btns">${list.filter(o=>resaleOf(o)>0).map(o=>`<button class="btn sm ghost" data-h="${reg(()=>sellItem(o))}">Sell ${esc(it(o.id).n.toLowerCase())} for ${money(resaleOf(o))}</button>`).join("")}</div>`:""}</section>`;}
 if(!owned().some(o=>kinds.some(([k])=>it(o.id).kind===k)))h+=`<p class="hint">Nothing in your closet yet. The thrift store is the cheapest place to start.</p>`;
 return h;
}
function lookPage(){
 const L=S().look;
 let h=`<div class="thead"><button class="back" data-h="${reg(()=>go("home"))}" aria-label="Back to the shop">←</button><div><h2>Your slug</h2><p>Free to change any time.</p></div></div>`;
 h+=`<section class="panel sh-hero">${stage()}</section><section class="panel">`;
 const row=(lab,key,opts,render2)=>`<div class="field"><span class="kicker">${lab}</span><div class="seg">${opts.map(o=>`<button class="chip ${L[key]===o[0]?"on":""}" aria-pressed="${L[key]===o[0]}" data-h="${reg(()=>{L[key]=o[0];save();render();})}">${render2?render2(o):""}${esc(o[1])}</button>`).join("")}</div></div>`;
 h+=row("Color","body",D.BODY,o=>`<i class="sh-sw" style="background:${o[2]}"></i>`);
 h+=row("Eyes","eyes",D.EYES)+row("Mouth","mouth",D.MOUTH);
 h+=`<div class="field"><span class="kicker">Details</span><div class="seg"><button class="chip ${L.blush?"on":""}" aria-pressed="${L.blush}" data-h="${reg(()=>{L.blush=!L.blush;save();render();})}">Blush</button><button class="chip ${L.spots?"on":""}" aria-pressed="${L.spots}" data-h="${reg(()=>{L.spots=!L.spots;save();render();})}">Spots</button></div></div></section>`;
 return h;
}
function roomPage(){
 const s=S(),cap=D.SPACE[homeKey()].slots;
 let h=`<div class="thead"><button class="back" data-tab="life" aria-label="Back">←</button><div><h2>Decorate</h2><p>${esc(D.SPACE[homeKey()].n)}: ${cap.wall} wall, ${cap.floor} floor and ${cap.desk} desk spots.</p></div></div>`;
 h+=roomCard().replace(/<div class="btns">[\s\S]*?<\/div><\/div><\/section>$/,"</div></section>");
 const room=owned().filter(o=>it(o.id).kind==="room");
 for(const[sl,l]of[["wall","Wall"],["floor","Floor"],["desk","Desk"]]){const list=room.filter(o=>it(o.id).slot===sl);const free=slotsFree(sl);
  h+=`<section class="panel"><div class="ph"><h3>${l}</h3><span class="small muted">${cap[sl]-free} of ${cap[sl]} used</span></div>${list.length?list.map(o=>{const i=it(o.id);return `<div class="sh-line"><span class="sh-wi">${A.icon(i,col(o.color))}</span><span>${esc(i.n)}${o.stored?` <span class="small muted">(storage unit)</span>`:!o.placed?` <span class="small muted">(boxed)</span>`:""}</span>
  ${o.placed?`<button class="btn sm ghost" data-h="${reg(()=>{o.placed=false;save();render();})}">Put away</button>`:o.stored?"":`<button class="btn sm" ${free>0?"":'aria-disabled="true"'} data-h="${reg(()=>{if(slotsFree(sl)<=0){toast("No free spot. Put something away first.");teach("space");return;}o.placed=true;save();render();})}">Place</button>`}
  ${resaleOf(o)?`<button class="btn sm ghost" data-h="${reg(()=>sellItem(o))}">Sell ${money(resaleOf(o))}</button>`:""}</div>`;}).join(""):`<p class="hint">Nothing yet. Nest & Nook, Bookshop Santa Cruz and Westside Marketplace sell ${l.toLowerCase()} things.</p>`}</section>`;}
 return h;
}
function carPage(){
 const cs=typeof creditScore==="function"?creditScore():null,apr=D.carApr(cs);
 let h=`<div class="thead"><button class="back" data-h="${reg(()=>{UI.shop={v:"store",s:"wheels",f:"all"};render();})}" aria-label="Back">←</button><div><h2>Ocean Street Motors</h2><p>Your credit score: ${cs||"none yet"}. Used car loans for that score run about ${(apr*100).toFixed(2)}% APR.</p></div></div>`;
 if(S().car)return h+`<p class="hint">You already have a car.</p>`;
 h+=D.CARS.map(c=>{const q=carQuote(c,Math.round(c.price*.1),"full",[]);return `<section class="panel sh-car"><div class="sh-carpic">${A.car(c)}</div><div class="ph"><h3>${esc(c.n)}</h3><span class="mono big2">${money(c.price)}</span></div><p class="sh-meta"><span>${esc(c.miles)}</span><span>${c.mpg} mpg</span></p>
 <div class="kv small"><span>Loan payment (10% down, 5 years)</span><span>${money(q.pay)}</span></div><div class="kv small"><span>Insurance (full coverage, age 19)</span><span>${money(q.ins)}</span></div><div class="kv small"><span>Gas (${D.CAR.miles} miles at $${D.CAR.gas.toFixed(2)})</span><span>${money(q.gas)}</span></div><div class="kv small"><span>UCSC parking permit</span><span>${money(q.park)}</span></div><div class="kv small"><span>Registration and repairs</span><span>${money(q.reg+q.rep)}</span></div>
 <div class="kv tot"><span>All in, every month</span><span>${money(q.total)}</span></div><button class="btn sm" data-h="${reg(()=>{UI.sheet={kind:"shop_car",id:c.id,down:Math.round(c.price*.1),ins:"full",addons:["warranty","paint"]};render();})}">Talk to the dealer</button></section>`;}).join("");
 h+=`<p class="hint">The Santa Cruz Metro bus is free with your student ID. A car is a choice, not a requirement.</p>`;
 return h;
}

/* ---------- sheets ---------- */
function sheetHtml(S0){
 if(S0.kind==="shop_buy")return buySheet(S0);
 if(S0.kind==="shop_car")return carSheet(S0);
 return "";
}
function buySheet(q){
 const i=it(q.id),color=q.color;let price=priceOf(i);if(q.sale)price=Math.round(i.price*.8*100)/100;
 const wearable=WEARK.includes(i.kind);
 const opts=payOptions(i,price);if(!q.how){const f=opts.find(o=>o.ok&&o.k!=="wish");q.how=f?f.k:"wish";}
 const life=i.life?`${i.life} months`:i.fade==="lasting"?"several years":i.kind==="treat"?"right now":"a year or more";
 const uses=i.kind==="top"?(i.life?i.life*4:60):i.kind==="room"?365:i.kind==="treat"?1:40;
 const preview=wearable?`<div class="sh-try">${A.slug({look:S().look,wear:Object.assign(wearItems(),{[i.kind]:{art:i.art,color:col(color),print:i.print||""}}),label:"Trying it on"})}</div>`:`<div class="sh-bigpic">${A.icon(i,col(color))}</div>`;
 const fxTag=i.fx&&FXTAG[i.fx]?`<span class="sh-tag">${FXTAG[i.fx]}</span>`:"";
 const room=i.kind==="room"?(slotsFree(i.slot)>0?`<span class="sh-tag">Fits: ${slotsFree(i.slot)} free ${i.slot} spot${slotsFree(i.slot)>1?"s":""}</span>`:`<span class="sh-tag warn">No free ${i.slot} spot in your room</span>`):"";
 let rows=`<div class="kv"><span>${i.kind==="sub"?"Each month":"Today"}</span><b>${i.kind==="sub"?money(i.monthly):money(price)}</b></div>`;
 if(i.kind==="sub")rows+=`<div class="kv"><span>Over a school year</span><b>${money(i.monthly*12)}</b></div>`;
 else if(i.kind!=="treat"){rows+=`<div class="kv"><span>Lasts about</span><b>${life}</b></div><div class="kv"><span>Cost per use (about ${uses} uses)</span><b>${money(price/uses)}</b></div><div class="kv"><span>Resale later</span><b>${i.resale?`about ${money(Math.round(price*i.resale))}`:"almost nothing"}</b></div>`;}
 const coupon=S().coupon&&S().coupon.m===C.m&&!S().coupon.used&&i.kind!=="treat"&&i.kind!=="sub"?`<p class="hint good">Your 20% off coupon is applied.</p>`:"";
 const ship=i.store==="dropzy"&&i.price<35?`<p class="hint">Includes $5.99 shipping. Free over $35.</p>`:"";
 const market=i.store==="market"?`<div class="field"><span class="kicker">How do you get it?</span><div class="seg"><button class="chip ${!q.ahead?"on":""}" aria-pressed="${!q.ahead}" data-h="${reg(()=>{q.ahead=false;render();})}">Meet up and check it</button><button class="chip ${q.ahead?"on":""}" aria-pressed="${q.ahead}" data-h="${reg(()=>{q.ahead=true;render();})}">Pay ahead, drop-off</button></div></div>`:"";
 const colors=i.colors.length>1?`<div class="field"><span class="kicker">Color</span><div class="seg">${i.colors.map(c=>`<button class="chip sh-colchip ${c===color?"on":""}" aria-pressed="${c===color}" aria-label="${c}" data-h="${reg(()=>{q.color=c;render();})}"><i class="sh-sw" style="background:${col(c)}"></i></button>`).join("")}</div></div>`:"";
 const pay=`<div class="sh-pay">${opts.map(o=>`<button class="sh-opt ${q.how===o.k?"on":""}" aria-pressed="${q.how===o.k}" ${o.ok?"":'aria-disabled="true"'} data-h="${reg(()=>{if(!o.ok){toast(o.d);return;}q.how=o.k;render();})}"><b>${o.n}</b><span>${esc(o.d)}</span></button>`).join("")}</div>`;
 const cta=q.how==="wish"?"Add to wishlist":q.how==="bnpl"?`Pay ${money(Math.round(price/4*100)/100)} today`:i.kind==="sub"?`Start for ${money(i.monthly)}/mo`:`Pay ${money(price)}${q.how==="card"?" on card":""}`;
 return `<span class="where">${esc(D.STORES[i.store].n)}</span><div class="sh-buyhead">${preview}<div><h2>${esc(i.n)}</h2><div class="sh-price">${i.kind==="sub"?money(i.monthly)+"/mo":money(price)}${i.est?` <span class="sh-est">estimate</span>`:""}</div>${i.was?`<span class="small muted">"Was" ${money(i.was)}</span> `:""}${i.newp?`<span class="small muted">${money(i.newp)} new</span> `:""}${fxTag}${room}</div></div>
 ${colors}<div class="sh-costs"><h3>What it really costs</h3>${rows}</div>${coupon}${ship}${market}${i.kind==="sub"?"":pay}
 <div class="btns"><button class="btn gold" data-h="${reg(()=>{const b=snap();const r=buy(i.id,q.color,i.kind==="sub"?"debit":q.how,{ahead:q.ahead});const t=r&&(r.t||r);if(t)say(t,r.k||"");UI.outcome={title:i.n,text:t,chips:deltaChips(b),why:r&&r.why};UI.sheet={kind:"outcome"};save();render();})}">${cta}</button><button class="btn ghost" id="closesheet">Not now</button></div>`;
}
const FXTAG={rain:"Keeps you healthy Dec–Mar",interview:"Raises interview odds",study:"Helps your grades",fridge:"Saves on food every month",coffee:"Saves on coffee every month",sleep:"Better sleep",bike:"Faster up the hill, good for health",ebike:"Makes the hill easy",renters:"Covers theft and damage",lock:"Stops most bike thieves",quiet:"Lowers stress",laptop:"Helps your grades",surf:"Lasting fun at Cowell's",guitar:"A hobby that keeps giving",chair:"Helps study and posture",tidy:"Fewer roommate fights"};
function carSheet(q){
 const c=D.CARS.find(x=>x.id===q.id),k=carQuote(c,q.down,q.ins,q.addons),downs=[0,Math.round(c.price*.1),Math.round(c.price*.2),c.price].filter((v,i,a)=>a.indexOf(v)===i);
 const canDown=d=>C.cash>=d;
 return `<span class="where">Ocean Street Motors</span><h2>${esc(c.n)}</h2><div class="sh-carpic">${A.car(c)}</div>
 <div class="field"><span class="kicker">Down payment</span><div class="seg">${downs.map(d=>`<button class="chip ${q.down===d?"on":""}" aria-pressed="${q.down===d}" ${canDown(d)?"":'aria-disabled="true"'} data-h="${reg(()=>{if(!canDown(d)){toast("Not enough in checking");return;}q.down=d;render();})}">${d===c.price?"Pay cash":money(d)}</button>`).join("")}</div></div>
 <div class="field"><span class="kicker">Insurance</span><div class="seg"><button class="chip ${q.ins==="full"?"on":""}" aria-pressed="${q.ins==="full"}" data-h="${reg(()=>{q.ins="full";render();})}">Full coverage</button><button class="chip ${q.ins==="liab"?"on":""}" aria-pressed="${q.ins==="liab"}" ${k.fin>0?'aria-disabled="true"':""} data-h="${reg(()=>{if(k.fin>0){toast("Lenders require full coverage on a car loan");return;}q.ins="liab";render();})}">Liability only</button></div></div>
 <div class="field"><span class="kicker">Add-ons the dealer checked for you</span>${D.CAR.addons.map(a=>`<label class="sh-check"><input type="checkbox" ${q.addons.includes(a.id)?"checked":""} data-h2="${a.id}"> ${esc(a.n)} <span class="mono">${money(a.price)}</span></label>`).join("")}</div>
 <div class="sh-costs"><h3>Every month</h3>${k.fin>0?`<div class="kv"><span>Loan: ${money(k.fin)} at ${(k.apr*100).toFixed(2)}% for 5 years</span><b>${money(k.pay)}</b></div>`:""}<div class="kv"><span>Insurance</span><b>${money(k.ins)}</b></div><div class="kv"><span>Gas</span><b>${money(k.gas)}</b></div><div class="kv"><span>Parking permit (school months)</span><b>${money(k.park)}</b></div><div class="kv"><span>Registration and repairs</span><b>${money(k.reg+k.rep)}</b></div><div class="kv tot"><span>All in</span><b>${money(k.total)}</b></div>
 ${k.fin>0?`<p class="hint">Interest over 5 years: about ${money(k.interest)}${k.add?`, including interest on ${money(k.add)} of add-ons`:""}.</p>`:""}</div>
 <div class="btns"><button class="btn gold" data-h="${reg(()=>{if(C.cash<q.down){toast("Not enough in checking");return;}const b=snap();const r=buyCar(c.id,q.down,q.ins,q.addons);say(r.t,r.k||"");UI.outcome={title:c.n,text:r.t,chips:deltaChips(b),why:r.why};UI.sheet={kind:"outcome"};UI.shop={v:"home"};save();render();})}">Sign for ${money(q.down)} down</button><button class="btn ghost" id="closesheet">Walk away</button></div>`;
}
document.addEventListener("change",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.h2&&UI.sheet&&UI.sheet.kind==="shop_car"){const a=UI.sheet.addons;const k=t.dataset.h2;if(t.checked){if(!a.includes(k))a.push(k);}else UI.sheet.addons=a.filter(x=>x!==k);render();}});

/* ---------- summary card at graduation ---------- */
function summaryCard(){
 if(!on())return"";const s=S(),list=owned().filter(o=>o.paid>0);
 const jp=s.stats.spent>0?s.stats.joy/s.stats.spent*100:0;
 const best=list.slice().sort((a,b)=>(it(b.id).joy/b.paid)-(it(a.id).joy/a.paid))[0];
 return `<section class="panel"><h3>Your stuff</h3><div class="sh-roomsvg">${roomArt({month:C.m})}</div>
 <div class="kv"><span>Spent in the shop over four years</span><span>${money(Math.round(s.stats.spent))}</span></div><div class="kv"><span>Got back by selling</span><span>${money(Math.round(s.stats.resale))}</span></div>
 <div class="kv"><span>Joy per $100 spent</span><span>${jp?jp.toFixed(1):"—"}</span></div>${best?`<div class="kv"><span>Best buy for the money</span><span>${esc(it(best.id).n)}</span></div>`:""}
 <p class="hint">Your score already counts this: happiness raises well-being, and spending lowers net worth. The best lives here weren't the most expensive ones.</p></section>`;
}

/* ---------- install hooks ---------- */
window.SHOP={wearItems,init,on,preMonth,postMonth,afterMove,shopTab,roomCard,sheetHtml,summaryCard,nw:()=>{if(!on()||!S().car)return 0;const c=S().car;return Math.round(c.value-(c.loan?c.loan.bal:0));},has,activeFx};
window.shopTab=shopTab;

/* ---------- install hooks into the game ---------- */
const _ms=monthStart;monthStart=function(){preMonth();_ms();postMonth();};
const _mv=moveTo;moveTo=function(){const r=_mv.apply(this,arguments);afterMove();return r;};
const _sheet=sheet;sheet=function(){const S0=UI.sheet;if(S0&&on()&&String(S0.kind).indexOf("shop_")===0){const inner=sheetHtml(S0);if(inner)return `<div class="ov" id="ov"><div class="sheet sh-sheet" role="dialog" aria-label="${esc(S0.kind==="shop_car"?"Buy a car":"Buy")}">${inner}</div></div>`;}return _sheet();};
const _life=lifeTab;lifeTab=function(){const h=_life();if(!on())return h;const i=h.indexOf('<section class="diary');return i>0?h.slice(0,i)+roomCard()+h.slice(i):h+roomCard();};
const _sum=summary;summary=function(){const h=_sum();if(!on())return h;const k='<section class="panel"><h3>'+IC("🏆")+' Top Slugs</h3>',i=h.indexOf(k);return i>0?h.slice(0,i)+summaryCard()+h.slice(i):h+summaryCard();};
const _rt=roomieTick;roomieTick=function(){if(!on())return _rt();const r=people("roommate")[0];if(!r||!r.traits)return _rt();const t=r.traits,keep={...t};if(activeFx("sleep")&&t.sched==="night")t.sched="early";if(activeFx("tidy")&&t.tidy==="messy"&&pr(.5))t.tidy="neat";_rt();r.traits=keep;};
const _io=internOdds;internOdds=function(sc){return Math.min(.85,_io(sc)+(on()&&has("interview")?.05*(sc||1):0));};
const _fs=fixState;fixState=function(){_fs();if(C)init();};
const _nr=newRun;newRun=function(){const r=_nr.apply(this,arguments);if(C)init();return r;};
if(typeof C!=="undefined"&&C){init();}
if(document.getElementById("app")&&typeof render==="function")render();
})();
