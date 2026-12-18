/* Slug College art: clothes that read as clothes (Dec 2026 redesign).
   The first clothes sat on the mantle like a shell. Here every top is cut like a real garment and
   worn the way a sweater sits on a seal: the slug's head comes out of a ribbed neckline under its chin,
   the body of the shirt wraps all the way to the ground, a sleeve hangs at the shoulder, and the back
   ends in a hem. Bottoms are worn on the tail (waistband, fly seam, pockets, cuffs). Shoes are a pair of
   small sneakers or boots under the foot, so the slug stands on them.
   Same frame as slug.js (viewBox -12 -8 280 204, ground y=179). Layer order inside the slug:
   body, mantle, face, bottom, top, shoes, bag, neck, hat, stalks, eyes, glasses.
   Art functions get (arg, wear) where wear = {art, color, print}; print is "ucsc", "slug", "seal" or "". */
(function(){
const SA=window.__SA,{uid,clip,grain,rim}=SA;
const BODY=SA.BODYPATH;
/* top edge of the body, for placing hems on it */
const TOP=[[4,178],[30,170],[60,160],[100,147],[122,140],[134,124],[146,108],[160,92],[180,82],[204,79]];
function topY(x){for(let i=1;i<TOP.length;i++){const[a,b]=TOP[i-1],[c,d]=TOP[i];if(x<=c)return b+(d-b)*(x-a)/(c-a);}return 79;}
const NECK="M199,79 C205,106 206,134 217,147 C228,153 241,151 251,144";
/* the region a top covers: everything right of the back hem at x=h, below the neckline */
const region=h=>{const y=topY(h);return `M${h+3},${y-14} L${h+3},40 L198,40 L199,79 C205,106 206,134 217,147 C228,153 241,151 262,143 L262,196 L${h-9},196 C${h-6},${y+26} ${h-2},${y+12} ${h+3},${y-14} Z`;};
const hemPath=h=>{const y=topY(h);return `M${h},${y+1} C${h-3},${y+12} ${h-5},${y+22} ${h-7},179`;};
/* the cloth itself: the body shape drawn a little fatter, so the garment stands off the skin */
function base(R,inner,o={}){
 return clip(R,`<path d="${BODY}" class="f-s s-s" stroke-width="8" stroke-linejoin="round"/><path d="${BODY}" class="f-m s-m" stroke-width="4" stroke-linejoin="round"/>`)+
  clip(R,clip(BODY,
   /* light from the upper left: lit top ridge, shaded underside and the front turning away */
   `<path d="M60,118 C100,104 140,84 190,74 L190,40 L60,40 Z" class="f-l" opacity="${o.lo||.7}"/>`+
   `<path d="M40,200 L40,168 C100,160 170,162 262,150 L262,200 Z" class="f-s" opacity="${o.so||.75}"/>`+
   `<path d="M226,120 C252,140 254,172 238,190 L270,190 L270,110 Z" class="f-s" opacity=".55"/>`+
   (inner||"")+grain(.9)+
   `<path d="M40,182 L262,178" stroke="#2A2540" stroke-opacity=".2" stroke-width="9"/>`));
}
/* ribbed band along a path: dark core with fine rib lines */
const rib=(d,w=8,o={})=>`<path d="${d}" fill="none" class="${o.c||"s-s"}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" class="${o.c2||"s-m"}" stroke-width="${w-3}" stroke-linecap="round"/>`+(o.plain?"":`<path d="${d}" fill="none" class="s-d" stroke-width="${w-3}" stroke-dasharray="1.2 2.6" opacity=".45"/>`);
const collar=(w=8,o)=>rib(NECK,w,o);
const hem=(h,w=8,o)=>rib(hemPath(h),w,o);
const stitch=(d,c="#F7EBD0",o=.75,w=1.3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" stroke-dasharray="3 2.4" stroke-linecap="round"/>`;
const button=(x,y,c="#EADFC8",r=2.8)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x-.7}" cy="${y-.8}" r="${r*.36}" fill="#fff" opacity=".8"/>`;
/* the sleeve hangs from the shoulder at about (184,112), angled back a little like a resting arm */
function sleeve(len="long",o={}){
 const L=len==="short"?146:len==="cap"?134:170;
 const d=`M170,108 C164,${L*.55+50} 164,${L-12} 168,${L} L194,${L-2} C198,${L-16} 200,${L*.5+52} 198,104 C190,98 176,100 170,108 Z`;
 const cuffD=`M168,${L} L194,${L-2}`;
 return `<path d="${d}" class="f-s"/>`+clip(d,`<path d="${d}" class="f-m" transform="translate(-3 -2)"/><path d="M160,96 L176,96 L170,${L+4} L156,${L+4} Z" class="f-l" opacity=".55"/><path d="M188,96 L204,96 L204,${L+4} L192,${L+4} Z" class="f-s" opacity=".7"/>${o.tex||""}${grain(.9)}`)+
  (len==="short"||len==="cap"?`<path d="${cuffD}" class="s-s" stroke-width="5" stroke-linecap="round"/><path d="M169,${L-3} L194,${L-5}" class="s-l" stroke-width="1.2" opacity=".6"/>`:
   (o.cuff===false?`<path d="${cuffD}" class="s-d" stroke-width="3" stroke-linecap="round"/>`:rib(cuffD,7,o.cuffc?{c:o.cuffc,c2:o.cuffc}:{})))+
  `<path d="M171,110 C168,${L*.5+52} 168,${L-16} 170,${L-6}" fill="none" stroke="#FFF8EA" stroke-opacity=".3" stroke-width="2.4" stroke-linecap="round"/>`;
}
/* chest prints. UCSC merch reads in navy and gold; the "slug" print is a little banana slug. */
function print(kind,x=140,y=150,s=1,rot=-18){
 if(!kind)return "";
 const t=`transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"`;
 if(kind==="ucsc")return `<g ${t}><text x="0" y="0" font-family="Fraunces,Georgia,serif" font-size="17" font-weight="800" fill="#FDC700" text-anchor="middle" letter-spacing=".5" stroke="#003C6C" stroke-width=".6" paint-order="stroke">UCSC</text><rect x="-20" y="4" width="40" height="2.2" rx="1" fill="#FDC700" opacity=".9"/></g>`;
 if(kind==="slugs")return `<g ${t}><text x="0" y="0" font-family="Fraunces,Georgia,serif" font-size="14" font-style="italic" font-weight="800" fill="#FDC700" text-anchor="middle" stroke="#003C6C" stroke-width=".5" paint-order="stroke">Slugs</text></g>`;
 if(kind==="slug")return `<g ${t}><path d="M-16,6 C-8,4 0,-2 6,-8 C10,-12 16,-12 18,-6 C20,0 16,6 8,7 Z" fill="#FDC700"/><path d="M10,-10 l-2,-7 M15,-10 l1,-7" stroke="#FDC700" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="-17" r="1.6" fill="#FDC700"/><circle cx="16" cy="-17" r="1.6" fill="#FDC700"/></g>`;
 if(kind==="seal")return `<g ${t}><circle r="11" fill="none" stroke="#FDC700" stroke-width="1.6"/><circle r="7.6" fill="none" stroke="#FDC700" stroke-width=".9"/><path d="M-4,3 C-2,-1 2,-3 5,-2" stroke="#FDC700" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="3" cy="-4.5" r="1" fill="#FDC700"/></g>`;
 if(kind==="camo")return "";
 if(kind==="sun")return `<g ${t}><circle r="9" fill="#FF9F43"/><path d="M-13,4 C-6,1 6,1 13,4 L13,9 L-13,9 Z" fill="#2F8F9D"/></g>`;
 return "";
}
const P=w=>(w&&w.print)||"";
/* front of the chest under the chin: zips and plackets run down from the neckline here */
const FRONT="M236,151 C237,160 236,170 233,179";

const TOPS={
 hoodie:(a,w)=>{const R=region(98);return base(R,
   `<path d="M112,160 C116,150 130,146 150,146 L176,148 C178,158 176,168 172,176 L114,178 Z" class="f-s" opacity=".55"/>`+stitch("M116,158 C126,150 142,149 170,151","#fff",.3)+print(P(w),142,138,1.02))+
  hem(98,9)+sleeve("long")+
  /* hood lying down behind the neck, its lining showing */
  `<path d="M168,92 C166,72 182,62 198,66 C206,68 210,74 210,84 C206,100 196,110 184,112 C176,110 170,102 168,92 Z" class="f-s"/>`+
  `<path d="M174,92 C174,78 186,70 198,73 C204,75 206,80 205,86 C200,96 192,102 184,104 C178,102 175,98 174,92 Z" class="f-d" opacity=".55"/>`+
  rim("M170,88 C170,74 182,66 196,68",3.5,.45)+collar(7)+
  /* drawstrings with aglets */
  `<path d="M224,150 C223,158 224,166 222,172 M238,151 C238,159 239,165 238,171" stroke="#F2E8D8" stroke-width="2.4" stroke-linecap="round" fill="none"/><rect x="220.6" y="171" width="3.2" height="6" rx="1.4" fill="#C9CED6"/><rect x="236.6" y="170" width="3.2" height="6" rx="1.4" fill="#C9CED6"/>`;},
 zip:(a,w)=>{const R=region(98);return base(R,print(P(w),142,140,.95))+hem(98,9)+sleeve("long")+
  `<path d="M168,92 C166,72 182,62 198,66 C206,68 210,74 210,84 C206,100 196,110 184,112 C176,110 170,102 168,92 Z" class="f-s"/><path d="M174,92 C174,78 186,70 198,73 C204,75 206,80 205,86 C200,96 192,102 184,104 C178,102 175,98 174,92 Z" class="f-d" opacity=".55"/>`+
  collar(7)+`<path d="${FRONT}" stroke="#C9CED6" stroke-width="3" fill="none"/><path d="${FRONT}" stroke="#7D8794" stroke-width="3" stroke-dasharray="1 1.4" fill="none"/><rect x="232.5" y="154" width="4" height="8" rx="1.4" fill="#C9CED6"/>`;},
 crew:(a,w)=>{const R=region(100);return base(R,print(P(w),144,140,1.05))+hem(100,9)+sleeve("long")+collar(9);},
 tee:(a,w)=>{const R=region(120);return base(R,print(P(w)||"sun",150,136,P(w)?.9:1))+
  `<path d="${hemPath(120)}" class="s-s" stroke-width="4.5" fill="none" stroke-linecap="round"/>`+sleeve("short")+collar(5,{plain:1});},
 rain:(a,w)=>{const R=region(96);return base(R,
   `<path d="M100,150 C116,124 140,106 168,96" stroke="#fff" stroke-opacity=".5" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M128,160 C136,144 150,130 164,124" stroke="#fff" stroke-opacity=".28" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="170" cy="146" rx="2" ry="3" fill="#fff" opacity=".7"/><ellipse cx="132" cy="136" rx="1.6" ry="2.4" fill="#fff" opacity=".6"/>`+
   `<path d="M118,160 L146,156" class="s-d" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`,{lo:.85,so:.6})+
  `<path d="${hemPath(96)}" class="s-s" stroke-width="5" fill="none" stroke-linecap="round"/>`+sleeve("long",{cuff:false})+
  `<path d="M168,92 C166,72 182,62 198,66 C206,68 210,74 210,84 C206,100 196,110 184,112 C176,110 170,102 168,92 Z" class="f-s"/><path d="M172,84 C174,72 186,66 198,70" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>`+
  `<path d="${NECK}" class="s-s" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${FRONT}" stroke="#FDC700" stroke-width="3.2" fill="none"/>`;},
 fleece:(a,w)=>{const p=uid("p"),R=region(100);return `<defs><pattern id="${p}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" class="f-l" opacity=".7"/><circle cx="5.5" cy="5.5" r="1.3" class="f-s" opacity=".6"/></pattern></defs>`+
  base(R,`<path d="${BODY}" fill="url(#${p})"/>`+`<path d="M140,142 L160,138 L162,150 L142,154 Z" class="f-d" opacity=".5"/>`)+hem(100,8)+sleeve("long",{tex:`<rect x="150" y="90" width="60" height="90" fill="url(#${p})"/>`})+
  /* tall half-zip collar */
  `<path d="M198,74 C206,102 207,128 218,140 C228,146 241,144 252,136 L252,147 C240,154 228,156 216,151 C203,138 200,108 194,80 Z" class="f-s"/><path d="M238,140 L236,160" stroke="#C9CED6" stroke-width="2.4"/><rect x="233" y="157" width="5" height="8" rx="2" fill="#C9CED6"/>`;},
 puffer:(a,w)=>{const R=region(94);return base(R,
   [112,130,148,166,184,202].map(x=>`<path d="M${x},40 C${x-6},110 ${x-12},150 ${x-14},200" class="s-d" stroke-width="2.4" fill="none" opacity=".5"/><path d="M${x+8},40 C${x+2},100 ${x-3},140 ${x-5},200" stroke="#fff" stroke-opacity=".3" stroke-width="5" fill="none"/>`).join(""),{lo:.8})+
  `<path d="${hemPath(94)}" class="s-d" stroke-width="5" fill="none" stroke-linecap="round"/>`+
  `<path d="M198,74 C206,102 207,128 218,140 C228,146 241,144 252,136 L252,148 C240,155 228,157 216,152 C202,138 200,108 193,80 Z" class="f-s"/><path d="M237,146 C238,158 237,170 234,179" stroke="#C9CED6" stroke-width="2.6" fill="none"/>`;},
 blazer:(a,w)=>{const R=region(96);return base(R,`<path d="M120,156 L146,152" class="s-d" stroke-width="2.4" stroke-linecap="round"/><path d="M150,128 L166,124" class="s-d" stroke-width="2" stroke-linecap="round" opacity=".7"/>`)+
  `<path d="${hemPath(96)}" class="s-s" stroke-width="4" fill="none"/>`+sleeve("long",{cuff:false})+
  /* white shirt and lapels in a V under the chin */
  `<path d="M208,128 C214,142 224,150 238,150 L231,176 Z" fill="#F7F3EA"/><path d="M216,140 L226,148 L230,176 Z" fill="#DDE3EC"/>`+
  `<path d="M200,82 C206,110 207,132 214,142 L228,168 L218,150 C204,140 199,112 196,86 Z" class="f-s"/><path d="M240,148 C246,146 250,144 252,142 L250,152 L234,170 Z" class="f-s"/>`+
  `<path d="M226,150 L233,156 L229,160 Z" fill="#8A3D2A"/>`+button(236,168,"#2A2540",2.4)+button(234,176,"#2A2540",2.4);},
 sweater:(a,w)=>{const R=region(100),z=Array.from({length:18},(_,i)=>`${70+i*11},${i%2?128:136}`).join(" ");
  const tex=`<polyline points="${z}" transform="rotate(-20 150 130)" fill="none" class="s-l" stroke-width="4"/><polyline points="${z}" transform="translate(0 15) rotate(-20 150 130)" fill="none" class="s-s" stroke-width="3"/><polyline points="${z}" transform="translate(0 -16) rotate(-20 150 130)" fill="none" class="s-s" stroke-width="1.6" opacity=".6"/>`+
   Array.from({length:14},(_,i)=>`<path d="M${104+i*11},${150-i*3} l0,${30}" class="s-s" stroke-width="1" opacity=".25"/>`).join("");
  return base(R,tex)+hem(100,10)+sleeve("long",{tex:`<path d="M150,120 L210,120" class="s-l" stroke-width="3"/><path d="M150,128 L210,128" class="s-s" stroke-width="2"/>`})+collar(11);},
 bomber:(a,w)=>{const R=region(98);return base(R,`<rect x="140" y="128" width="12" height="8" rx="1.5" fill="#E8742F" transform="rotate(-18 146 132)"/><path d="M150,118 L166,114" class="s-d" stroke-width="3" stroke-linecap="round"/>`+rim("M104,150 C118,124 140,108 164,99",4,.4))+
  hem(98,10,{c:"s-d",c2:"s-d"})+sleeve("long",{cuffc:"s-d"})+collar(9,{c:"s-d",c2:"s-d"})+`<path d="${FRONT}" stroke="#C9CED6" stroke-width="2.6" fill="none"/>`;},
 crop:(a,w)=>{const R=region(150);return base(R,print(P(w)||"",172,124,.7))+`<path d="${hemPath(150)}" class="s-s" stroke-width="4" fill="none" stroke-linecap="round"/>`+sleeve("cap")+collar(5,{plain:1});},
 mesh:(a,w)=>{const p=uid("m"),R=region(116);const pat=`<defs><pattern id="${p}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L0,7 M0,0 L7,0" stroke="#fff" stroke-opacity=".38" stroke-width="1.3"/></pattern></defs>`;
  return pat+base(R,`<path d="${BODY}" fill="url(#${p})"/>`)+`<path d="${hemPath(116)}" class="s-s" stroke-width="4" fill="none"/>`+sleeve("long",{cuff:false,tex:`<rect x="150" y="90" width="60" height="90" fill="url(#${p})"/>`})+collar(5,{plain:1});},
 leather:(a,w)=>{const R=region(98);return base(R,`<path d="M100,152 C116,124 140,108 166,98" stroke="#fff" stroke-opacity=".55" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M118,162 C128,142 140,132 152,126" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M134,150 L156,144" stroke="#D4D8DE" stroke-width="2" stroke-linecap="round"/>`,{so:.95})+
  `<path d="${hemPath(98)}" class="s-d" stroke-width="7" fill="none"/>`+sleeve("long",{cuff:false})+
  `<path d="M200,82 C206,110 207,132 214,142 L232,160 L218,152 C204,140 199,112 196,86 Z" class="f-d"/><path d="M216,148 C226,156 238,152 252,142 L250,154 L230,166 Z" class="f-s"/><path d="M232,160 C234,166 234,172 232,179" stroke="#D4D8DE" stroke-width="2.4" fill="none"/><circle cx="222" cy="158" r="2.2" fill="#D4D8DE"/>`;},
 denim:(a,w)=>{const p=uid("d"),R=region(100);return `<defs><pattern id="${p}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0,0 L0,5" stroke="#fff" stroke-opacity=".16" stroke-width="1.4"/></pattern></defs>`+
  base(R,`<path d="${BODY}" fill="url(#${p})"/>`+`<path d="M140,128 L160,122 L162,134 L144,140 Z" class="f-s"/>`+stitch("M140,128 L160,122")+stitch("M106,150 C130,140 160,136 200,140")+button(152,132,"#C9A24A",2.2))+
  `<path d="${hemPath(100)}" class="s-s" stroke-width="7" fill="none"/>`+stitch(hemPath(103))+sleeve("long",{cuff:false})+
  `<path d="M198,76 C205,104 206,132 216,144 L226,156 L212,150 C200,138 196,108 192,80 Z" class="f-s"/><path d="M236,150 L250,140 L250,152 Z" class="f-s"/>`+stitch(FRONT)+button(235,164,"#C9A24A")+button(234,175,"#C9A24A");},
 cardigan:(a,w)=>{const R=region(100);return base(R,`<rect x="128" y="146" width="20" height="15" rx="3" class="f-s" transform="rotate(-12 138 153)"/>`)+hem(100,9)+sleeve("long")+
  `<path d="M206,124 C212,140 222,150 238,151 L230,179 Z" fill="#F7F3EA"/>`+rib("M200,82 C206,110 207,132 216,146 C222,158 228,168 230,179",8)+rib("M251,144 C244,150 238,152 236,154 L232,179",6)+button(234,162,"#F4E6C8")+button(232,172,"#F4E6C8");},
 flannel:(a,w)=>{const p=uid("f"),R=region(100);return `<defs><pattern id="${p}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><rect width="22" height="22" class="f-m"/><rect x="0" y="7" width="22" height="8" class="f-d" opacity=".5"/><rect x="7" y="0" width="8" height="22" class="f-d" opacity=".45"/><path d="M0,3.5 L22,3.5 M3.5,0 L3.5,22" class="s-l" stroke-width="1.3" opacity=".9"/></pattern></defs>`+
  base(R,`<path d="${BODY}" fill="url(#${p})"/>`+`<path d="M140,128 L158,122 L160,134 L143,139 Z" class="f-s" opacity=".7"/>`,{so:.5,lo:.3})+`<path d="${hemPath(100)}" class="s-s" stroke-width="5" fill="none"/>`+
  sleeve("long",{cuff:false,tex:`<rect x="150" y="90" width="60" height="90" fill="url(#${p})"/>`})+
  `<path d="M198,76 C205,104 206,132 216,144 L226,156 L212,150 C200,138 196,108 192,80 Z" class="f-s"/><path d="M236,150 L250,140 L250,152 Z" class="f-s"/>`+`<path d="${FRONT}" class="s-d" stroke-width="2" fill="none" opacity=".6"/>`+button(235,162,"#F4EEE4")+button(234,173,"#F4EEE4");},
 jersey:(a,w)=>{const R=region(104);return base(R,`<path d="M100,170 L260,150 L260,160 L100,180 Z" fill="#FDC700"/>`+print("ucsc",148,140,.9))+`<path d="${hemPath(104)}" class="s-s" stroke-width="5" fill="none"/>`+sleeve("short")+collar(6,{c:"s-d",c2:"s-d",plain:1})+`<path d="M236,151 L235,166" stroke="#C9CED6" stroke-width="2.4"/>`;}
};

/* ---------- bottoms, worn on the tail ---------- */
/* the tail region from the waist (x=w) back to the leg opening (x=e) */
const tailRegion=(w,e)=>{const yw=topY(w),ye=topY(e);return `M${w+2},${yw-12} C${w},${yw+10} ${w-4},${yw+24} ${w-5},196 L${e-2},196 C${e},${ye+10} ${e+2},${ye+2} ${e+4},${ye-12} Z`;};
const waist=w=>hemPath(w+2);
const cuffAt=e=>{const y=topY(e);return `M${e+4},${y-1} C${e+2},${y+6} ${e},${(y+179)/2} ${e-2},179`;};
function pantsBase(w,e,inner,o={}){const R=tailRegion(w,e);
 return clip(R,`<path d="${BODY}" class="f-s s-s" stroke-width="8" stroke-linejoin="round"/><path d="${BODY}" class="f-m s-m" stroke-width="4" stroke-linejoin="round"/>`)+
  clip(R,clip(BODY,`<path d="M0,150 C40,140 80,128 110,120 L110,100 L0,100 Z" class="f-l" opacity=".75"/><path d="M0,200 L0,176 C40,172 80,168 112,166 L112,200 Z" class="f-s" opacity=".75"/>`+
  /* the seam down the side of the leg */
  `<path d="M${e},${(topY(e)+179)/2+2} C${(e+w)/2},${(topY((e+w)/2)+179)/2+3} ${w-10},${(topY(w)+179)/2+4} ${w},${(topY(w)+179)/2+3}" fill="none" class="s-d" stroke-width="1.6" opacity=".5"/>`+
  (inner||"")+grain(.9)+`<path d="M0,182 L120,180" stroke="#2A2540" stroke-opacity=".2" stroke-width="9"/>`));}
const BOTTOMS={
 jeans:(a,wr)=>{const p=uid("j"),w=106,e=22;return `<defs><pattern id="${p}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0,0 L0,5" stroke="#fff" stroke-opacity=".18" stroke-width="1.4"/></pattern></defs>`+
  pantsBase(w,e,`<path d="${BODY}" fill="url(#${p})"/>`+stitch(`M${w-14},${topY(w-14)+4} C${w-20},${topY(w-20)+10} ${w-26},${topY(w-24)+14} ${w-34},${topY(w-34)+12}`,"#E8A23A",.9)+`<circle cx="${w-12}" cy="${topY(w-12)+16}" r="1.6" fill="#C9A24A"/>`)+
  rib(waist(w),7,{plain:1})+stitch(waist(w-3),"#E8A23A",.9)+`<rect x="${w-3}" y="${topY(w)+6}" width="3" height="7" rx="1" class="f-d"/>`+
  `<path d="${cuffAt(e)}" class="s-l" stroke-width="5" fill="none" stroke-linecap="round"/>`+stitch(cuffAt(e+4),"#E8A23A",.9);},
 pants:(a,wr)=>{const w=124,e=24;return pantsBase(w,e,`<path d="M${w-30},${topY(w-30)+8} L${w-44},${topY(w-44)+10} L${w-42},${topY(w-42)+22} L${w-28},${topY(w-28)+20} Z" class="f-s"/>`)+
  rib(waist(w),7,{plain:1})+`<path d="${cuffAt(e)}" class="s-s" stroke-width="4" fill="none"/>`;},
 cargo:(a,wr)=>{const w=124,e=24,x=60,y=topY(x);return pantsBase(w,e,`<rect x="${x-14}" y="${y+6}" width="26" height="15" rx="2" class="f-s" transform="rotate(-14 ${x} ${y+12})"/><rect x="${x-14}" y="${y+4}" width="26" height="6" rx="2" class="f-d" opacity=".6" transform="rotate(-14 ${x} ${y+8})"/>`+button(x,y+9,"#8A94A2",1.6))+
  rib(waist(w),7,{plain:1})+`<path d="${cuffAt(e)}" class="s-s" stroke-width="5" fill="none"/>`;},
 joggers:(a,wr)=>{const w=124,e=26;return pantsBase(w,e,print(wr&&wr.print,70,topY(70)+12,.6,-14))+rib(waist(w),9)+`<path d="M${w-4},${topY(w)+4} l-3,12 M${w-9},${topY(w)+5} l-2,12" stroke="#F2E8D8" stroke-width="1.6" stroke-linecap="round"/>`+rib(cuffAt(e),8);},
 trousers:(a,wr)=>{const w=124,e=20;return pantsBase(w,e,`<path d="M${e+6},${topY(e)+4} C50,${topY(50)+6} 80,${topY(80)+6} ${w-6},${topY(w)+6}" class="s-l" stroke-width="1.4" fill="none" opacity=".8"/>`)+
  rib(waist(w),6,{c:"s-d",c2:"s-d",plain:1})+`<rect x="${w-8}" y="${topY(w)+2}" width="6" height="4" rx="1" fill="#C9A24A"/>`+`<path d="${cuffAt(e)}" class="s-s" stroke-width="3" fill="none"/>`;},
 shorts:(a,wr)=>{const w=124,e=66;return pantsBase(w,e,stitch(`M${e+8},${topY(e)+6} C${e+4},${topY(e)+14} ${e+2},${topY(e)+20} ${e},${topY(e)+26}`,"#fff",.4))+rib(waist(w),7,{plain:1})+`<path d="${cuffAt(e)}" class="s-s" stroke-width="5" fill="none"/>`;},
 runshorts:(a,wr)=>{const w=124,e=72;return pantsBase(w,e,`<path d="M${e+2},${topY(e)} C${e+10},${topY(e)+10} ${e+8},${topY(e)+22} ${e+2},179" stroke="#fff" stroke-width="3" fill="none" opacity=".85"/>`)+rib(waist(w),7)+`<path d="${cuffAt(e)}" class="s-l" stroke-width="3" fill="none"/>`;},
 skirt:(a,wr)=>{const w=124,e=50;return pantsBase(w,e,[66,78,90,102,114].map(x=>`<path d="M${x},${topY(x)} L${x-6},182" class="s-s" stroke-width="2.4" opacity=".55"/><path d="M${x+3},${topY(x+3)+2} L${x-2},182" class="s-l" stroke-width="1.4" opacity=".5"/>`).join(""))+rib(waist(w),6,{plain:1})+`<path d="${cuffAt(e)}" class="s-s" stroke-width="3" fill="none"/>`;}
};

/* ---------- shoes: a pair under the foot, toes forward ---------- */
function shoe(x,kind,o={}){
 const y=179,sole=o.sole||"#F4F1EA";
 const up={sneaker:`M${x},${y} L${x},${y-8} C${x+2},${y-14} ${x+12},${y-15} ${x+18},${y-12} C${x+24},${y-10} ${x+32},${y-9} ${x+38},${y-5} C${x+40},${y-3} ${x+40},${y} ${x+38},${y} Z`,
  runner:`M${x},${y} L${x+1},${y-9} C${x+4},${y-15} ${x+13},${y-15} ${x+19},${y-11} C${x+26},${y-8} ${x+34},${y-8} ${x+40},${y-3} L${x+39},${y} Z`,
  boot:`M${x},${y} L${x},${y-26} C${x+2},${y-28} ${x+16},${y-28} ${x+18},${y-26} L${x+19},${y-12} C${x+26},${y-10} ${x+34},${y-8} ${x+37},${y-4} L${x+37},${y} Z`,
  loafer:`M${x},${y} L${x+1},${y-7} C${x+8},${y-10} ${x+20},${y-10} ${x+28},${y-8} C${x+34},${y-7} ${x+38},${y-5} ${x+38},${y-2} L${x+37},${y} Z`,
  slide:`M${x+4},${y-2} C${x+10},${y-10} ${x+26},${y-11} ${x+32},${y-3} L${x+30},${y-1} L${x+6},${y-1} Z`,
  platform:`M${x},${y-4} L${x},${y-12} C${x+2},${y-18} ${x+12},${y-19} ${x+18},${y-16} C${x+24},${y-14} ${x+32},${y-13} ${x+38},${y-9} C${x+40},${y-7} ${x+40},${y-4} ${x+38},${y-4} Z`}[kind]||"";
 const soleH=kind==="platform"?8:kind==="slide"?3:kind==="loafer"?3:4.5;
 let s=`<rect x="${x-1}" y="${y-soleH+1}" width="${kind==="slide"?36:41}" height="${soleH+1}" rx="${soleH/2}" fill="${kind==="boot"||kind==="loafer"?"#3A2A22":sole}"/><rect x="${x-1}" y="${y}" width="${kind==="slide"?36:41}" height="1.6" fill="#2A2540" opacity=".25"/>`;
 s+=`<path d="${up}" class="f-m"/>`+clip(up,`<rect x="${x-4}" y="${y-30}" width="50" height="9" class="f-l" opacity=".7"/><rect x="${x+20}" y="${y-30}" width="30" height="40" class="f-s" opacity=".45"/>${grain(.9)}`);
 if(kind==="sneaker"||kind==="platform"){const yy=kind==="platform"?y-4:y;s+=`<path d="M${x+4},${yy-10} C${x+10},${yy-12} ${x+16},${yy-11} ${x+20},${yy-9}" stroke="#F4F1EA" stroke-width="1.6" fill="none"/>`+[0,1,2].map(i=>`<path d="M${x+8+i*4},${yy-13+i*.6} l3,2" stroke="#F4F1EA" stroke-width="1.4" stroke-linecap="round"/>`).join("")+`<path d="M${x+24},${yy-6} C${x+28},${yy-8} ${x+32},${yy-8} ${x+36},${yy-5}" class="s-l" stroke-width="2" fill="none"/>`;}
 if(kind==="runner")s+=`<path d="M${x+6},${y-6} L${x+22},${y-10} L${x+30},${y-4}" stroke="#F4F1EA" stroke-width="1.8" fill="none" opacity=".9"/>`;
 if(kind==="boot")s+=`<path d="M${x},${y-20} L${x+18},${y-20}" class="s-s" stroke-width="2"/><path d="M${x+3},${y-25} l13,0" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`;
 if(kind==="loafer")s+=`<path d="M${x+14},${y-8} L${x+26},${y-7}" class="s-d" stroke-width="2.4"/>`;
 return s;
}
const big=(x,k)=>`<g transform="translate(${x+20} 181) scale(1.45) translate(${-(x+20)} -179)">${shoe(x,k)}</g>`;
const pair=k=>()=>`<g opacity=".9">${big(118,k)}</g>`+big(198,k);
const SHOES={sneakers:pair("sneaker"),runners:pair("runner"),boots:pair("boot"),loafers:pair("loafer"),slides:pair("slide"),platforms:pair("platform")};

Object.assign(SA.TOPS,TOPS);
SA.BOTTOMS=BOTTOMS;SA.SHOES=SHOES;SA.wearPrint=print;
})();
