/* ======================= SLUG COLLEGE: EVEN MORE EVENTS (replay variety, round 2) =======================
   Adds to the WILD pool in slug-college.html: each one shows up at most once a run, only when it fits
   (season, where you live, what you own, who you know). A few react to things bought in the shop.
   Loaded after slug-college.html's own scripts. Money figures are rounded estimates for Santa Cruz in 2026. */
(function(){
if(typeof EV==="undefined"||typeof WILD==="undefined")return;
const owns=fx=>!!(window.SHOP&&SHOP.on&&SHOP.on()&&SHOP.has(fx));
const spend=(amt,cat)=>{C.cash-=amt;C.spent[cat||"other"]+=amt;};
const earn=amt=>{C.cash+=amt;C.spent.earned+=amt;};
const mate=()=>people("roommate")[0];
const pal=()=>people("friend")[0]||people("roommate")[0];
const fam=()=>people(["mother","father"]);
const working=()=>C.fin.hours>0;

LESSONS.rights={ic:"🏠",t:"Renter rights in California",c:"In California, landlords have 21 days after you move out to return your deposit or send an itemized list of deductions, with receipts for anything over $125. Normal wear and tear can't come out of it. (California rules as of December 2026; education, not legal advice.)",tip:"Take dated photos on move-in and move-out day, and ask for the itemized list in writing."};
LESSONS.bills={ic:"🧾",t:"Medical bills are negotiable",c:"Ask for an itemized bill, check it against what your insurance says it paid, and ask about financial assistance or a cash discount. Errors are common.",tip:"Never pay a medical bill the day it arrives. Call the number on it and ask what can be reduced."};
LESSONS.raise={ic:"📈",t:"Save part of every raise",c:"When your pay goes up, send part of the difference straight to savings before you get used to spending it. You won't miss money you never saw.",tip:"Set the automatic transfer the same day the raise starts."};

Object.assign(EV,{
 x_firstrain:()=>{const dry=owns("rain");return{title:"The first real rain",where:"Walking up to class",
  text:dry?"The first big rain of the year starts halfway to class. You pull up the hood of the rain shell you bought.":"The first big rain of the year starts halfway to class. Everyone with a rain jacket looks very smug.",
  choices:dry?[
   {l:"Keep walking",s:"You're dry",go(){fx({happy:3,stress:-2});return{t:"You got to class dry while half the room dripped.",k:"k-good",why:"Some things are worth buying before you need them. In Santa Cruz, a rain shell is one."};}}]:[
   {l:"Buy an umbrella at the campus store",s:"About $28, it'll break in the wind",tag:"−$28",go(){spend(28);return{t:"You paid $28 for an umbrella. The wind on the bridges flipped it inside out by Friday.",why:"Panic buys at the closest store cost the most. A rain shell from a thrift store or outdoor sale lasts years."};}},
   {l:"Run for it",s:"Free",go(){fx({health:-4,happy:-2});return"You sat through lecture soaked. You caught a cold that weekend.";}}]};},
 x_outage:()=>({title:"The power is out",where:"Your place · after a storm",
  text:"A storm knocked out power on your street for two days. The fridge has been off since last night, with about $70 of groceries in it.",
  choices:[
   {l:"Toss anything that's been warm too long",s:"Lose about $45 of food",tag:"−$45",go(){spend(45,"food");return{t:"You threw out the milk, meat and leftovers and kept what was still safe.",k:"k-good",why:"Food poisoning costs far more than groceries. When in doubt, throw it out."};}},
   {l:"Eat it anyway",s:"It's probably fine",go(){fx({health:-10,stress:4});return{t:"It was not fine. You lost two days to food poisoning.",k:"k-bad",why:"A closed fridge keeps food safe for about 4 hours without power. After that, meat, dairy, eggs and leftovers should go."};}},
   {l:"Pack it in a cooler with ice",s:"About $8 for ice",tag:"−$8",go(){spend(8,"food");return{t:"You saved most of it with a cooler and two bags of ice.",k:"k-good",why:"A cooler and $8 of ice is a cheap backup for storm season."};}}]}),
 x_finals:()=>({title:"Finals week",where:"Science and Engineering Library · late",
  text:"Three finals in four days. The library is open late and full. A friend is handing out energy drinks.",
  choices:[
   {l:"Study in blocks and sleep 7 hours",s:"Boring, works",go(){C.effort+=1;fx({stress:-3,health:2});return{t:"You studied in 50-minute blocks and went to bed by midnight.",k:"k-good",why:"Sleep is when your brain stores what you studied. All-nighters usually lower scores."};}},
   {l:"Pull two all-nighters",s:"Cram it all in",go(){fx({stress:8,health:-8});return{t:"You crammed through two nights and blanked on a question you knew.",why:"Cramming feels productive but trades away memory and health."};}},
   {l:"Buy snacks and energy drinks for the week",s:"About $40",tag:"−$40",go(){spend(40,"food");fx({stress:2,health:-2});return"You lived on energy drinks and granola bars for a week.";}}]}),
 x_junefog:()=>({title:"June gloom",where:"The coast · morning",
  text:"You planned a beach day, but the fog hasn't burned off and it's 58 degrees. Friends want to go somewhere instead.",
  choices:[
   {l:"Hike up into the redwoods",s:"Above the fog, free",go(){fx({happy:5,health:4,stress:-5});return{t:"Twenty minutes inland the sun was out.",why:"The best plan B in Santa Cruz is often just driving or biking a few miles inland."};}},
   {l:"Go to the movies and get food",s:"About $35",tag:"−$35",go(){spend(35,"fun");fx({happy:4,social:3});return"You spent the afternoon at the movies and got tacos after.";}},
   {l:"Stay in and nap",s:"",go(){fx({stress:-3});return"You napped through the gray.";}}]}),
 x_package:()=>({title:"Your package was stolen",where:"Your front porch",
  text:"The tracking says your $65 order was delivered yesterday afternoon. It isn't on the porch.",
  choices:[
   {l:"Report it to the seller",s:"Most will refund or resend",go(){teach("scams");return{t:"The seller sent a replacement after you filed a missing-package claim.",k:"k-good",why:"Report missing packages to the seller first. Many card issuers will also dispute a charge for goods you never got."};}},
   {l:"Write it off",s:"",go(){fx({happy:-2});return{t:"You let the $65 go.",why:"Ship to a pickup locker or the campus mailroom if packages keep disappearing."};}}]}),
 x_partner:()=>{const r=mate(),n=r?r.name:"Your roommate";return{title:`${n}'s partner basically lives here now`,where:"Your shared place",
  text:`${n}'s partner has slept over almost every night for a month. They shower here, cook here and run the heater. The utility bill went up about $40.`,
  choices:[
   {l:"Bring it up kindly, ask them to chip in",s:"An awkward talk",go(){fx({stress:2});if(r)r.bond=clamp(r.bond-2);earn(20);return{t:`${n} agreed it was a lot and started covering a share of utilities.`,k:"k-good",why:"Shared costs work when the rules match reality. A short, honest talk beats months of quiet resentment."};}},
   {l:"Say nothing",s:"Avoid the drama",go(){spend(40);fx({stress:4});return{t:"You paid the higher bill and stewed about it.",why:"Unspoken resentments get more expensive over time. Most leases also limit long-term guests."};}}]};},
 x_deposit:()=>({title:"Your deposit came back short",where:"Email from your old landlord",
  text:"Your landlord kept $300 of your $1,500 deposit for \"cleaning and repairs\" with no list of what was done. You left the place clean.",
  choices:[
   {l:"Ask for the itemized list in writing",s:"California requires one within 21 days",go(){teach("rights");C.cash+=220;fx({stress:2});return{t:"You sent a polite email citing the 21-day rule and your move-out photos. They returned $220.",k:"k-good",why:"California landlords must itemize deductions within 21 days and attach receipts for anything over $125. Normal wear and tear can't come out of a deposit."};}},
   {l:"Let it go",s:"Not worth the fight",go(){teach("rights");return{t:"You let the $300 go.",k:"k-bad",why:"A short written request often gets most of a deposit back. Photos on move-in and move-out day are your proof."};}}]}),
 x_medbill:()=>{const ship=C.ins==="ship"||C.ins==="medi";return{title:"A surprise medical bill",where:"Mail from an urgent care clinic",
  text:`A bill for $280 arrived for the urgent care visit you made for a sprained ankle.${ship?" You thought your insurance covered it.":" You don't have insurance that covers this clinic."}`,
  choices:[
   {l:"Call, ask for an itemized bill and check with insurance",s:"Twenty minutes on the phone",go(){teach("bills");const pay=ship?40:150;spend(pay,"health");return{t:`It turned out ${ship?"the clinic billed the wrong insurance. After a resubmit you owed a $40 copay":"you qualified for a cash-pay discount. You owed $150"}.`,k:"k-good",why:"Medical bills have errors often. Ask for an itemized bill and about financial assistance before paying."};}},
   {l:"Pay it right away",s:"Get it over with",tag:"−$280",go(){spend(280,"health");teach("bills");return{t:"You paid the full $280.",why:"Paying the first bill you get is often paying too much. Calling first is free."};}}]};},
 x_wedding:()=>({title:"Your cousin is getting married",where:"An invitation in the mail",
  text:"Your cousin's wedding is in two months, a long drive away. Gas or a flight, a gift and a nice outfit would come to about $350.",
  choices:[
   {l:"Go, and carpool with family",s:"About $200",tag:"−$200",go(){spend(200);fam().forEach(p=>p.bond=clamp(p.bond+8));fx({happy:6,social:3});return{t:"You rode with family, gave a $50 gift and danced all night.",why:"Splitting rides and wearing what you own can cut a trip's cost in half."};}},
   {l:"Go and do it all yourself",s:"About $350",tag:"−$350",go(){spend(350);fam().forEach(p=>p.bond=clamp(p.bond+8));fx({happy:6});return"You went to the wedding.";}},
   {l:"Send a gift and a video message",s:"About $50",tag:"−$50",go(){spend(50);fam().forEach(p=>p.bond=clamp(p.bond+2));return{t:"You sent a gift and a video toast. Your cousin played it at the reception.",why:"Saying no to an expensive trip is fine. Say it early and warmly."};}}]}),
 x_sublet:()=>({title:"Sublet your room for the summer?",where:"Your lease · June to August",
  text:"You'll be away most of the summer but your lease runs all year. A summer student would pay $900 a month for your room.",
  choices:[
   {l:"Sublet with your landlord's written OK",s:"A short addendum to your lease",go(){earn(1800);fx({stress:2});teach("jointlease");return{t:"You sublet your room for two months with your landlord's written OK and got $1,800.",k:"k-good",why:"Subletting the right way covers your rent while you're gone. Without permission, you're still on the hook if anything goes wrong."};}},
   {l:"Sublet for cash, don't tell the landlord",s:"Easier",go(){if(pr(.35)){spend(600);fx({stress:10});return{t:"The subletter left a broken window and stopped answering texts. You paid $600 to fix it and got a warning from your landlord.",k:"k-bad",why:"You're responsible for anyone you let live in your place. Get it in writing."};}earn(1800);return{t:"It worked out this time, and you got $1,800.",why:"It went fine, but a bad subletter could have cost you your deposit or your lease."};}},
   {l:"Leave it empty",s:"",go(){return"You left your room empty for the summer.";}}]}),
 x_access:()=>({title:"A $180 charge for course materials",where:"Your student account",
  text:"One of your classes uses Inclusive Access: digital course materials charged to your student account before the quarter starts. You can opt out in Canvas, under Course Materials, before the add/drop deadline.",
  choices:[
   {l:"Check the library reserve and opt out",s:"Library copies are free",go(){fx({stress:1});return{t:"The library had the book on reserve and the homework worked without the code. You opted out and kept $180.",k:"k-good",why:"Inclusive Access is opt-out, not required. Check the syllabus, the library and used copies before add/drop. Opting back in works too."};}},
   {l:"Keep it",s:"$180",tag:"−$180",go(){spend(180,"books");return"You kept the course materials.";}}]}),
 x_gym:()=>({title:"A downtown gym deal",where:"A flyer on Pacific Ave",
  text:"A new gym downtown is offering $25 a month for students. The fine print says it's a 12-month contract with a $99 annual fee and a $150 cancellation fee.",
  choices:[
   {l:"Use the campus rec center",s:"Already in your student fees",go(){fx({health:4});return{t:"You started going to the campus gym three times a week.",k:"k-good",why:"Your fees already pay for campus recreation. A contract you can't cancel costs far more than its monthly price."};}},
   {l:"Sign up",s:"$25 a month plus fees",tag:"−$124",go(){spend(124,"fun");C.fin.fun+=25;fx({health:4});return{t:"You signed the contract. It's $25 a month for a year, plus the $99 fee.",why:"Always add up a contract's full cost. $25 a month for 12 months plus $99 is $399."};}}]}),
 x_visit:()=>({title:"Your family visits",where:"Santa Cruz · a weekend",
  text:"Your family drives down for the weekend and takes you out to dinner. Over dessert they ask how money is going.",
  choices:[
   {l:"Be honest and show them your budget",s:"A real talk",go(){fam().forEach(p=>p.bond=clamp(p.bond+8));teach("fafsa");fx({stress:-6});return{t:"You walked them through your budget and next year's FAFSA. They're doing theirs early this year.",k:"k-good",why:"Families who talk about money plan better, and the FAFSA needs their info anyway."};}},
   {l:"Say everything's fine",s:"Keep it light",go(){fam().forEach(p=>p.bond=clamp(p.bond+4));fx({happy:4});return"You had a nice weekend and kept money talk out of it.";}}]}),
 x_airport:()=>{const f=pal(),n=f?f.name:"A friend";return{title:`${n} needs a ride to the airport`,where:"Text message",
  text:`${n} has a 6 a.m. flight out of San Jose and asks if you can drive them. It's about 70 miles round trip.`,
  choices:[
   {l:"Drive them and ask for gas money",s:"They chip in $20",go(){if(f)f.bond=clamp(f.bond+6);fx({health:-1});return{t:`${n} gave you $20 for gas, which about covered it.`,why:"Asking for gas money is normal. Driving costs more than gas, too: wear, tires and insurance add up per mile."};}},
   {l:"Drive them, it's on you",s:"About $15 in gas",tag:"−$15",go(){spend(15);if(f)f.bond=clamp(f.bond+8);return`You drove ${n} to the airport before sunrise.`;}},
   {l:"Say you can't",s:"",go(){if(f)f.bond=clamp(f.bond-3);return`${n} took the airport shuttle.`;}}]};},
 x_raise:()=>{const add=Math.round(C.fin.hours*4.3*1.25*(1-TAX));return{title:"You got a raise",where:"Your manager",
  text:`Your manager bumps your pay by $1.25 an hour. At your hours that's about ${$(add)} more a month after taxes.`,
  choices:[
   {l:"Send the extra to savings automatically",s:`About ${$(add)} a month`,go(){C.fin.wage+=1.25;C.flags.raiseSaved=true;C.autoSave=(C.autoSave||0)+add;teach("raise");return{t:`You added ${$(add)} to your automatic monthly transfer to savings the same day.`,k:"k-good",why:"Saving a raise before you get used to it is one of the easiest ways to build savings."};}},
   {l:"Enjoy it",s:"",go(){C.fin.wage+=1.25;C.fin.fun+=Math.round(add*.8);fx({happy:3});return{t:"Your spending crept up to match the raise within a month.",why:"Lifestyle creep is quiet. Decide where a raise goes before it lands."};}}]};},
 x_smoke:()=>({title:"Wildfire smoke",where:"Santa Cruz · late summer",
  text:"A fire in the mountains has filled the sky with smoke. The air quality is unhealthy and it may last a week. Air purifiers are selling out.",
  choices:[
   {l:"Build a box-fan filter with friends",s:"About $45",tag:"−$45",go(){spend(45);fx({health:2,social:2});return{t:"You taped a furnace filter to a box fan. It works surprisingly well.",why:"A box fan and a MERV-13 filter is a cheap, proven way to clean the air in one room."};}},
   {l:"Buy an air purifier",s:"About $120",tag:"−$120",go(){spend(120);fx({health:3});return"You bought an air purifier for your room.";}},
   {l:"Tough it out",s:"",go(){fx({health:-6,stress:3});return"You kept the windows shut and got headaches all week.";}}]}),
 x_warranty:()=>({title:"Your laptop died",where:"Checkout page",
  text:"Your old laptop won't turn on and you have a paper due Friday. A new one is $700, and checkout offers a two-year protection plan for $149. The maker's refurbished store has the same model for $420 with a one-year warranty.",
  choices:[
   {l:"Buy refurbished",s:"$420, one-year warranty",tag:"−$420",go(){spend(420);return{t:"You bought the refurbished model. It looks and works like new.",k:"k-good",why:"Certified refurbished from the maker usually comes with a real warranty at a big discount."};}},
   {l:"Buy new, skip the plan",s:"$700",tag:"−$700",go(){spend(700);teach("deductible");return{t:"You bought it new and skipped the plan. Your card extends the maker's warranty by a year anyway.",why:"Extended warranties are mostly profit for the store. Check what your card already covers."};}},
   {l:"Buy new with the plan",s:"$849",tag:"−$849",go(){spend(849);return{t:"You paid $849 with the plan.",why:"Protection plans cost a lot for what they usually pay out. That $149 could have started an emergency fund."};}}]}),
 x_splitfail:()=>{const f=pal(),n=f?f.name:"One friend";return{title:"The group trip math",where:"Group chat",
  text:`You booked a weekend cabin with five friends for $600, $100 each, on your card. ${n} dropped out the day before and hasn't paid.`,
  choices:[
   {l:"Ask everyone to split the empty spot",s:"$20 more each",go(){spend(120,"fun");fx({social:2});return{t:"The four who came each paid $20 more, and you covered your share plus $20.",why:"Decide before booking what happens if someone drops out, and collect money before you pay."};}},
   {l:`Ask ${n} to pay their share`,s:"Awkward",go(){spend(100,"fun");if(f)f.bond=clamp(f.bond-4);fx({stress:2});return{t:`${n} paid you back two weeks later, a little annoyed.`,why:"It's fair to ask. Collecting before you book avoids the awkward part."};}},
   {l:"Eat the cost",s:"$200 total",tag:"−$200",go(){spend(200,"fun");fx({stress:3});return{t:"You covered the missing share yourself.",why:"Whoever puts a group cost on their card carries the risk. Collect first next time."};}}]};}
});

Object.assign(WILD,{
 x_firstrain:()=>[2,3].includes(moOf(C.m))&&inSchool(),
 x_outage:()=>offCampus()&&[3,4,5].includes(moOf(C.m)),
 x_finals:()=>[2,5,8].includes(moOf(C.m)),
 x_junefog:()=>moOf(C.m)===9||moOf(C.m)===10,
 x_package:()=>offCampus(),
 x_partner:()=>offCampus()&&!!mate(),
 x_deposit:()=>offCampus()&&yearOf(C.m)>=2&&[9,10,11].includes(moOf(C.m)),
 x_medbill:()=>inSchool(),
 x_wedding:()=>fam().length>0&&C.city!=="santacruz",
 x_sublet:()=>offCampus()&&moOf(C.m)===8&&C.m<44,
 x_access:()=>[0,3,6].includes(moOf(C.m)),
 x_gym:()=>inSchool(),
 x_visit:()=>fam().length>0&&inSchool(),
 x_airport:()=>hasCar()&&!!pal(),
 x_raise:()=>working()&&C.fin.wage>0,
 x_smoke:()=>[10,11].includes(moOf(C.m)),
 x_warranty:()=>inSchool()&&C.cash>=900&&!owns("laptop"),
 x_splitfail:()=>!!pal()&&C.cash>=300
});

/* Seasonal moments (Halloween, first rain, finals, June fog, smoke season...) only fit one or two months,
   so in a month where one fits, it gets first pick half the time. Everything still happens at most once a run. */
const SEASONAL=["w_halloween","w_flight","w_buyback","w_boardwalk","w_utility","x_firstrain","x_outage","x_finals","x_junefog","x_deposit","x_sublet","x_access","x_smoke"];
if(typeof pickWild==="function"){
 pickWild=function(){
  C.seenWild=C.seenWild||[];
  const ok=Object.keys(WILD).filter(k=>!C.seenWild.includes(k)&&WILD[k]());
  if(!ok.length)return null;
  const sea=ok.filter(k=>SEASONAL.includes(k));
  const k=sea.length&&pr(.5)?pick(sea):pick(ok);C.seenWild.push(k);return k;
 };
}
})();
