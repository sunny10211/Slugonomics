/* Slug College shop: stores and catalog.
   Prices are typical 2026 U.S. retail prices for comparable items, rounded. Brand and store
   names are made up. Anchored figures (cited in the game's About sheet):
   - Used car loan APRs by credit tier, Experian Q2 2026: 6.29% / 8.81% / 13.93% / 19.10% / 21.62%
   - Average used car listing $26,342 (Kelley Blue Book, April 2026)
   - California teen full-coverage car insurance about $362/month, liability about $173 (Insurify, Dec 2026)
   - Gas $5.22/gal, Santa Cruz-Watsonville (AAA, Dec 16 2026)
   - UCSC Academic R parking permit $405.23 for 2026-27 (UCSC TAPS)
   - Renters insurance about $15/month in California (NerdWallet, Sep 2026)
   - 5x5 storage unit about $83/month in Santa Cruz (SpareFoot, Dec 2026)
   - Student laptop $499 education price (MacRumors, Mar 2026); wireless earbuds $129 list
   - Commuter e-bikes $1,300-$2,200 (2026 price guides) */
(function(){
const PAL={
 teal:"#2F8F9D",gold:"#F2C230",navy:"#22395B",heather:"#9AA6B2",coral:"#FF7A59",pink:"#F49AC1",lilac:"#B9A3E3",sage:"#8DB58F",forest:"#2E6B4F",
 black:"#2B2F45",cream:"#EFE4CF",denim:"#4C78A8",rust:"#C4663A",red:"#D9473B",sky:"#8EC1F0",mustard:"#D9A21F",brown:"#7A5230",white:"#F4F4F0",olive:"#7C7F3A",plum:"#7A3E6A",mint:"#9FE0C8"};
const STYLES=[["all","All"],["streetwear","Streetwear"],["surf","Surf"],["cottagecore","Cottagecore"],["y2k","Y2K"],["techwear","Techwear"],["preppy","Preppy"],["goth","Goth"],["sporty","Sporty"],["vintage","Vintage"],["campus","Campus"],["formal","Interview"]];
/* Stores. Each one quietly teaches something. */
const STORES={
 campus:{n:"Campus Store",where:"Quarry Plaza",line:"Fair prices on basics and school stuff. Convenient, never a deal.",teach:"convenience",color:"#003C6C"},
 thrift:{n:"Second Tide Thrift",where:"Pacific Ave",line:"Cheap, one of a kind, and the stock changes every month.",teach:"thrift",color:"#8DB58F"},
 dropzy:{n:"Dropzy",where:"Shopping app",line:"Tiny prices, flash sales and a countdown on everything.",teach:"fakeurgency",color:"#F49AC1",app:true},
 fogline:{n:"Fogline Outfitters",where:"River St",line:"Outdoor gear that lasts for years. Pricey up front.",teach:"costperwear",color:"#2E6B4F"},
 kelp:{n:"Kelp & Co.",where:"Downtown boutique",line:"Trendy pieces and a real interview blazer.",teach:"",color:"#C9B3E6"},
 nest:{n:"Nest & Nook",where:"41st Ave",line:"Room decor, lamps, rugs and small furniture.",teach:"space",color:"#F0A58C"},
 market:{n:"Westside Marketplace",where:"Used, from other students",line:"Half price or less. Meet in person and check before you pay.",teach:"scams",color:"#4C78A8",used:true},
 tech:{n:"Circuit Shack",where:"Online",line:"Earbuds, laptops, speakers and subscriptions.",teach:"",color:"#2B2F45"},
 treats:{n:"Treats",where:"Around Santa Cruz",line:"Boba, burritos and coffee. Fun is part of a budget.",teach:"smallspend",color:"#FF7A59",consumable:true},
 wheels:{n:"Wheels",where:"Bikes, scooters and the car lot",line:"From a used bike to a car. Look at the monthly cost, not the sticker.",teach:"tco",color:"#D9473B"}
};
/* kind: top hat glasses neck bag held | room (slot wall/floor/desk) | tech | treat | sub | ride | car
   joy: happiness on purchase; fade: fast (halves monthly) / slow / lasting
   life: months before it wears out (fast fashion); resale: share of price you get back
   fx: what the item does in the game; st: style families */
const I=(id,o)=>Object.assign({id},o);
const ITEMS=[
 /* ---------- clothes: Campus Store ---------- */
 I("slughoodie",{n:"Slug hoodie",store:"campus",kind:"top",art:"hoodie",price:48,colors:["teal","gold","navy","heather"],st:["campus","streetwear","sporty"],joy:4,fade:"slow",resale:.25}),
 I("campustee",{n:"Campus tee",store:"campus",kind:"top",art:"tee",price:22,colors:["navy","gold","white"],st:["campus","sporty"],joy:2,fade:"slow",resale:.15}),
 I("ballcap",{n:"Ball cap",store:"campus",kind:"hat",art:"cap",price:26,colors:["navy","gold","black"],st:["campus","sporty","streetwear"],joy:2,fade:"slow",resale:.2}),
 I("backpack",{n:"Backpack",store:"campus",kind:"bag",art:"backpack",price:65,colors:["navy","forest","black"],st:["campus","sporty","techwear"],joy:2,fade:"lasting",resale:.3,fx:"backpack"}),
 /* ---------- Fogline Outfitters ---------- */
 I("rainshell",{n:"Rain shell",store:"fogline",kind:"top",art:"rain",price:95,colors:["forest","coral","navy"],st:["techwear","sporty"],joy:3,fade:"lasting",resale:.35,fx:"rain"}),
 I("fleece",{n:"Fleece pullover",store:"fogline",kind:"top",art:"fleece",price:129,colors:["cream","sage","rust"],st:["surf","cottagecore","vintage"],joy:5,fade:"lasting",resale:.4}),
 I("puffer",{n:"Puffer vest",store:"fogline",kind:"top",art:"puffer",price:110,colors:["black","mustard","sky"],st:["techwear","streetwear"],joy:4,fade:"slow",resale:.35}),
 I("sunhat",{n:"Sun hat",store:"fogline",kind:"hat",art:"sunhat",price:38,colors:["cream","olive"],st:["surf","cottagecore"],joy:2,fade:"slow",resale:.25}),
 /* ---------- Kelp & Co. boutique ---------- */
 I("blazer",{n:"Interview blazer",store:"kelp",kind:"top",art:"blazer",price:120,colors:["navy","black","heather"],st:["formal","preppy"],joy:3,fade:"lasting",resale:.3,fx:"interview"}),
 I("knit",{n:"Chunky knit sweater",store:"kelp",kind:"top",art:"sweater",price:68,colors:["cream","lilac","sage","rust"],st:["cottagecore","preppy"],joy:5,fade:"slow",resale:.2}),
 I("bomber",{n:"Bomber jacket",store:"kelp",kind:"top",art:"bomber",price:89,colors:["olive","black","plum"],st:["streetwear","y2k"],joy:6,fade:"fast",resale:.25}),
 I("beret",{n:"Wool beret",store:"kelp",kind:"hat",art:"beret",price:32,colors:["black","red","cream"],st:["cottagecore","preppy","goth"],joy:3,fade:"slow",resale:.2}),
 I("cateye",{n:"Cat-eye sunglasses",store:"kelp",kind:"glasses",art:"cateye",price:45,colors:["black","red"],st:["y2k","goth","preppy"],joy:3,fade:"fast",resale:.15}),
 I("scarf",{n:"Wool scarf",store:"kelp",kind:"neck",art:"scarf",price:34,colors:["red","mustard","navy","sage"],st:["cottagecore","preppy","vintage"],joy:3,fade:"slow",resale:.2}),
 /* ---------- Dropzy (fast fashion app) ---------- */
 I("babytee",{n:"Y2K baby tee",store:"dropzy",kind:"top",art:"crop",price:9,was:24,colors:["pink","sky","lilac"],st:["y2k"],joy:4,fade:"fast",resale:0,life:4}),
 I("meshtop",{n:"Mesh long sleeve",store:"dropzy",kind:"top",art:"mesh",price:12,was:29,colors:["black","lilac"],st:["goth","y2k"],joy:4,fade:"fast",resale:0,life:3}),
 I("pleather",{n:"Faux leather jacket",store:"dropzy",kind:"top",art:"leather",price:34,was:79,colors:["black","brown"],st:["goth","streetwear"],joy:6,fade:"fast",resale:0,life:5}),
 I("graphictee",{n:"Graphic tee",store:"dropzy",kind:"top",art:"tee",price:7,was:19,colors:["black","coral","mint"],st:["streetwear","y2k"],joy:3,fade:"fast",resale:0,life:4}),
 I("dzbucket",{n:"Fuzzy bucket hat",store:"dropzy",kind:"hat",art:"bucket",price:8,was:22,colors:["pink","lilac","mint"],st:["y2k"],joy:3,fade:"fast",resale:0,life:4}),
 I("tinted",{n:"Tinted shades",store:"dropzy",kind:"glasses",art:"shades",price:6,was:18,colors:["pink","sky","black"],st:["y2k","streetwear"],joy:2,fade:"fast",resale:0,life:3}),
 I("chain",{n:"Chunky chain",store:"dropzy",kind:"neck",art:"chain",price:5,was:16,colors:["gold","white"],st:["streetwear","y2k","goth"],joy:2,fade:"fast",resale:0,life:3}),
 I("minibag",{n:"Mini shoulder bag",store:"dropzy",kind:"bag",art:"minibag",price:11,was:32,colors:["pink","black","white"],st:["y2k"],joy:3,fade:"fast",resale:0,life:4}),
 /* ---------- Second Tide Thrift (stock rotates monthly) ---------- */
 I("denim",{n:"Vintage denim jacket",store:"thrift",kind:"top",art:"denim",price:24,colors:["denim"],st:["vintage","streetwear","surf"],joy:5,fade:"slow",resale:.5}),
 I("bandtee",{n:"Faded band tee",store:"thrift",kind:"top",art:"tee",price:14,colors:["black","heather"],st:["vintage","goth"],joy:4,fade:"slow",resale:.4}),
 I("cardigan",{n:"Grandpa cardigan",store:"thrift",kind:"top",art:"cardigan",price:16,colors:["mustard","sage","brown"],st:["cottagecore","vintage","preppy"],joy:4,fade:"slow",resale:.4}),
 I("flannel",{n:"Flannel shirt",store:"thrift",kind:"top",art:"flannel",price:12,colors:["red","forest","navy"],st:["vintage","surf","streetwear"],joy:3,fade:"slow",resale:.4}),
 I("thriftblazer",{n:"Thrifted blazer",store:"thrift",kind:"top",art:"blazer",price:28,colors:["heather","brown"],st:["formal","preppy","vintage"],joy:3,fade:"lasting",resale:.4,fx:"interview"}),
 I("corduroy",{n:"Corduroy cap",store:"thrift",kind:"hat",art:"cap",price:8,colors:["brown","olive","rust"],st:["vintage","surf"],joy:2,fade:"slow",resale:.4}),
 I("roundframes",{n:"Round frames",store:"thrift",kind:"glasses",art:"round",price:10,colors:["black","gold"],st:["vintage","cottagecore","preppy"],joy:2,fade:"slow",resale:.4}),
 I("bandana",{n:"Bandana",store:"thrift",kind:"neck",art:"bandana",price:4,colors:["red","navy","sage"],st:["vintage","surf","cottagecore"],joy:1,fade:"slow",resale:.3}),
 I("messenger",{n:"Leather messenger bag",store:"thrift",kind:"bag",art:"messenger",price:22,colors:["brown"],st:["vintage","preppy","formal"],joy:3,fade:"lasting",resale:.5}),
 I("shellneck",{n:"Puka shell necklace",store:"thrift",kind:"neck",art:"shells",price:6,colors:["cream"],st:["surf"],joy:2,fade:"slow",resale:.3}),
 I("beanie",{n:"Ribbed beanie",store:"thrift",kind:"hat",art:"beanie",price:7,colors:["coral","black","mustard"],st:["streetwear","surf","sporty"],joy:2,fade:"slow",resale:.3}),
 I("tote",{n:"Canvas tote",store:"thrift",kind:"bag",art:"tote",price:5,colors:["cream"],st:["cottagecore","vintage","campus"],joy:1,fade:"slow",resale:.3}),
 /* ---------- Nest & Nook: room decor ---------- */
 I("poster",{n:"Art print",store:"nest",kind:"room",slot:"wall",art:"poster",price:18,colors:["teal","coral","navy"],joy:2,fade:"slow",comfort:2,resale:.2}),
 I("lights",{n:"String lights",store:"nest",kind:"room",slot:"wall",art:"lights",price:18,colors:["gold"],joy:3,fade:"slow",comfort:3,resale:.2}),
 I("shelf",{n:"Floating shelf",store:"nest",kind:"room",slot:"wall",art:"shelf",price:35,colors:["brown","white"],joy:1,fade:"lasting",comfort:2,resale:.3}),
 I("mirror",{n:"Round mirror",store:"nest",kind:"room",slot:"wall",art:"mirror",price:40,colors:["gold","black"],joy:2,fade:"lasting",comfort:2,resale:.35}),
 I("curtains",{n:"Blackout curtains",store:"nest",kind:"room",slot:"wall",art:"curtains",price:30,colors:["navy","sage","plum"],joy:1,fade:"lasting",comfort:2,resale:.2,fx:"sleep"}),
 I("rug",{n:"Woven rug",store:"nest",kind:"room",slot:"floor",art:"rug",price:45,colors:["lilac","mustard","sage","coral"],joy:3,fade:"slow",comfort:3,resale:.3}),
 I("plant",{n:"Monstera plant",store:"nest",kind:"room",slot:"floor",art:"plant",price:28,colors:["coral","cream"],joy:3,fade:"lasting",comfort:3,resale:.3}),
 I("beanbag",{n:"Beanbag chair",store:"nest",kind:"room",slot:"floor",art:"beanbag",price:80,colors:["coral","teal","lilac"],joy:4,fade:"slow",comfort:3,resale:.3}),
 I("floorlamp",{n:"Floor lamp",store:"nest",kind:"room",slot:"floor",art:"floorlamp",price:35,colors:["black","white"],joy:2,fade:"lasting",comfort:2,resale:.3}),
 I("hamper",{n:"Laundry hamper",store:"nest",kind:"room",slot:"floor",art:"hamper",price:20,colors:["cream","sage"],joy:0,fade:"lasting",comfort:1,resale:.2,fx:"tidy"}),
 I("desklamp",{n:"Desk lamp",store:"nest",kind:"room",slot:"desk",art:"desklamp",price:28,colors:["gold","white","black"],joy:1,fade:"lasting",comfort:1,resale:.3,fx:"study"}),
 I("succulent",{n:"Tiny succulent",store:"nest",kind:"room",slot:"desk",art:"succulent",price:8,colors:["coral","cream"],joy:2,fade:"slow",comfort:1,resale:.2}),
 I("candle",{n:"Scented candle",store:"nest",kind:"room",slot:"desk",art:"candle",price:22,colors:["lilac","cream"],joy:3,fade:"fast",comfort:1,resale:0,life:4}),
 /* ---------- Westside Marketplace (used) ---------- */
 I("usedfridge",{n:"Mini-fridge (used)",store:"market",kind:"room",slot:"floor",art:"fridge",price:60,newp:150,colors:["white"],joy:2,fade:"lasting",comfort:1,resale:.5,fx:"fridge",risk:.15}),
 I("usedchair",{n:"Desk chair (used)",store:"market",kind:"room",slot:"floor",art:"chair",price:45,newp:140,colors:["black"],joy:2,fade:"lasting",comfort:2,resale:.5,fx:"chair",risk:.1}),
 I("usedbike",{n:"Road bike (used)",store:"market",kind:"ride",art:"bike",price:180,newp:520,colors:["sky","red"],joy:4,fade:"slow",resale:.6,fx:"bike",risk:.15}),
 I("usedguitar",{n:"Acoustic guitar (used)",store:"market",kind:"room",slot:"floor",art:"guitar",price:90,newp:220,colors:["brown"],joy:5,fade:"slow",comfort:2,resale:.6,fx:"guitar",risk:.1}),
 I("usedrecord",{n:"Record player (used)",store:"market",kind:"room",slot:"desk",art:"record",price:40,newp:110,colors:["brown"],joy:4,fade:"slow",comfort:2,resale:.6,risk:.15}),
 I("usedboard",{n:"Surfboard (used)",store:"market",kind:"held",art:"surfboard",price:250,newp:650,colors:["white","sky"],st:["surf"],joy:7,fade:"slow",resale:.6,fx:"surf",risk:.1}),
 /* ---------- Circuit Shack: tech and subscriptions ---------- */
 I("earbuds",{n:"Wireless earbuds",store:"tech",kind:"tech",art:"earbuds",price:129,colors:["white"],joy:6,fade:"fast",resale:.35}),
 I("ncbuds",{n:"Noise-canceling earbuds",store:"tech",kind:"tech",art:"earbuds",price:179,colors:["black","white"],joy:6,fade:"fast",resale:.35,fx:"quiet"}),
 I("laptop",{n:"Student laptop",store:"tech",kind:"tech",art:"laptop",price:499,colors:["heather","sky"],joy:5,fade:"slow",resale:.45,fx:"laptop"}),
 I("monitor",{n:"Second monitor",store:"tech",kind:"room",slot:"desk",art:"monitor",price:149,colors:["black"],joy:3,fade:"slow",comfort:1,resale:.4,fx:"study"}),
 I("speaker",{n:"Bluetooth speaker",store:"tech",kind:"room",slot:"desk",art:"speaker",price:59,colors:["teal","black"],joy:4,fade:"fast",comfort:1,resale:.3}),
 I("coffeemaker",{n:"Coffee maker",store:"tech",kind:"room",slot:"desk",art:"coffee",price:35,colors:["black","coral"],joy:2,fade:"lasting",comfort:1,resale:.25,fx:"coffee"}),
 I("headphones",{n:"Over-ear headphones",store:"tech",kind:"hat",art:"headphones",price:99,colors:["black","white","sage"],st:["techwear","streetwear","y2k"],joy:5,fade:"fast",resale:.35,fx:"quiet"}),
 I("streaming",{n:"Streaming bundle",store:"tech",kind:"sub",art:"tv",price:0,monthly:18,colors:["plum"],joy:3,fade:"fast",resale:0}),
 I("music",{n:"Music streaming (student)",store:"tech",kind:"sub",art:"music",price:0,monthly:6,colors:["mint"],joy:2,fade:"slow",resale:0}),
 I("cloud",{n:"Cloud storage",store:"tech",kind:"sub",art:"cloud",price:0,monthly:3,colors:["sky"],joy:0,fade:"fast",resale:0}),
 I("renters",{n:"Renters insurance",store:"tech",kind:"sub",art:"shield",price:0,monthly:15,colors:["teal"],joy:0,fade:"lasting",resale:0,fx:"renters",offOnly:true}),
 /* ---------- Treats (used right away) ---------- */
 I("boba",{n:"Boba tea",store:"treats",kind:"treat",art:"boba",price:7,colors:["lilac"],joy:3,social:1}),
 I("coffee",{n:"Latte downtown",store:"treats",kind:"treat",art:"latte",price:6,colors:["brown"],joy:2,study:.3}),
 I("burrito",{n:"Burrito",store:"treats",kind:"treat",art:"burrito",price:13,colors:["mustard"],joy:3,health:1}),
 I("acai",{n:"Açaí bowl",store:"treats",kind:"treat",art:"acai",price:14,colors:["plum"],joy:3,health:2}),
 I("icecream",{n:"Ice cream cone",store:"treats",kind:"treat",art:"icecream",price:6,colors:["pink"],joy:3}),
 I("sushi",{n:"Sushi dinner with friends",store:"treats",kind:"treat",art:"sushi",price:28,colors:["coral"],joy:5,social:4}),
 /* ---------- Wheels ---------- */
 I("ulock",{n:"Heavy U-lock",store:"wheels",kind:"ride",art:"lock",price:50,colors:["black"],joy:0,fade:"lasting",resale:.4,fx:"lock"}),
 I("newbike",{n:"Commuter bike (new)",store:"wheels",kind:"ride",art:"bike",price:520,colors:["teal","mustard"],joy:5,fade:"slow",resale:.5,fx:"bike"}),
 I("ebike",{n:"Commuter e-bike",store:"wheels",kind:"ride",art:"ebike",price:1400,colors:["black","sage"],joy:8,fade:"slow",resale:.5,fx:"ebike"}),
 I("scooter",{n:"Electric scooter",store:"wheels",kind:"ride",art:"scooter",price:499,colors:["black","coral"],joy:6,fade:"fast",resale:.4,fx:"scooter"}),
 I("skateboard",{n:"Skateboard",store:"wheels",kind:"held",art:"skate",price:95,colors:["coral","teal","mustard"],st:["streetwear","surf","sporty"],joy:4,fade:"slow",resale:.4})
];
/* Cars (from year 2). Monthly costs at checkout use the player's credit score. */
const CARS=[
 {id:"oldhatch",n:"2012 compact hatchback",miles:"148,000 miles",price:6900,mpg:28,repair:.12,ins:{full:290,liab:150},color:"#4C78A8",art:"hatch"},
 {id:"sedan",n:"2018 compact sedan",miles:"74,000 miles",price:15900,mpg:33,repair:.05,ins:{full:330,liab:160},color:"#D9473B",art:"sedan"},
 {id:"suv",n:"2022 small SUV",miles:"31,000 miles",price:24900,mpg:29,repair:.02,ins:{full:380,liab:175},color:"#2E6B4F",art:"suv"}
];
const CAR={gas:5.22,miles:450,parking:405.23/9,reg:32,addons:[{id:"warranty",n:"Extended warranty",price:1800},{id:"paint",n:"Paint and fabric protection",price:499},{id:"gap",n:"GAP insurance",price:795}]};
/* Used-car APR by credit score, Experian Q2 2026 */
function carApr(score){if(!score)return .191;return score>=781?.0629:score>=661?.0881:score>=601?.1393:score>=501?.191:.2162;}
/* Homes and how many things fit */
const SPACE={campus:{n:"Dorm room",slots:{wall:3,floor:3,desk:2}},shared:{n:"Shared house room",slots:{wall:4,floor:5,desk:3}},own:{n:"Studio apartment",slots:{wall:6,floor:8,desk:4}},family:{n:"Your room at home",slots:{wall:4,floor:4,desk:2}}};
const STORAGE_MO=83; // 5x5 unit, Santa Cruz average (SpareFoot, Dec 2026)
/* Free looks for your slug */
const BODY=[["banana","Banana","#F6C945","#D99A26","#7A5420"],["lemon","Lemon","#FFE45C","#E6BE2E","#8A6A1C"],["lime","Lime","#B5DB5A","#86AE34","#4E6A1E"],["peach","Peach","#FFB38A","#E68A5E","#8A4A2A"],["lilac","Lilac","#C7B2F0","#9F86D6","#5E4790"],["sky","Sky","#9ED3F5","#6BAEDB","#2F5F86"],["mint","Mint","#A6E8CC","#72C4A3","#2E7258"],["midnight","Midnight","#5B6487","#3E4566","#1E2236"]];
const EYES=[["round","Round"],["sleepy","Sleepy"],["sparkle","Sparkly"],["lashes","Lashes"]];
const MOUTH=[["smile","Smile"],["grin","Grin"],["cat","Cat"],["o","Surprised"]];
window.SHOPDATA={PAL,STYLES,STORES,ITEMS,CARS,CAR,carApr,SPACE,STORAGE_MO,BODY,EYES,MOUTH,item:id=>ITEMS.find(x=>x.id===id)};
})();
