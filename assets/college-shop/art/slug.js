/* Slug College art, part 2 of 6: the banana slug and everything it wears.
   One pose, one frame (viewBox -12 -8 280 204, ground at y=179). Every clothing layer is drawn on
   this same body so layers stack in this order:
   slug/shadow, slug/held-back, slug/body, slug/mantle, slug/face, slug/top, slug/bag, slug/neck,
   slug/hat, slug/stalks, slug/eyes, slug/glasses, slug/held-front.
   The mantle (the saddle behind a real banana slug's head) is the slug's "torso": tops are worn on it.
   Hats sit on the crown between the eyestalk bases; the stalks are drawn after the hat so they rise
   through it. Glasses sit on the eye tips, which move with mood, so glasses read the tip positions. */
(function(){
const SA=window.__SA,{uid,esc,clip,grain,contact,layer,styled,rim,dk,lt}=SA;
const INK="#1E2A2E";

/* ---------- body geometry ---------- */
const BODY="M4,178 C22,173 58,160 100,147 C122,140 134,124 146,108 C160,90 180,79 204,79 C232,79 249,99 250,127 C251,151 244,169 228,176 C216,179 202,179 188,179 L24,179 C14,179 8,179 4,178 Z";
const BACKLINE="M14,174 C50,162 90,150 112,142 C130,134 140,118 152,102 C166,86 184,81 204,81 C222,81 236,90 244,104";
const MANTLE="M108,146 C116,124 136,102 162,92 C178,86 194,86 206,92 C210,112 202,134 186,150 C164,158 132,156 108,146 Z";
const FOOT="M10,176 C40,170 80,162 120,158 C150,155 190,160 224,168 L230,176 C220,179 200,180 188,180 L24,180 C14,180 8,179 6,178 Z";
const BASES=[[197,86],[235,96]];
const TIPS={happy:[[184,24],[238,28]],ok:[[180,30],[242,34]],stressed:[[166,46],[258,52]],sleepy:[[178,34],[244,38]]};
const tipsFor=m=>TIPS[m]||TIPS.happy;

/* ---------- clothing helpers ---------- */
/* torso shapes, all hugging the mantle */
const FULL="M90,168 C94,134 124,106 156,94 C174,87 192,86 206,91 C205,116 194,142 178,170 C176,173 172,174 168,174 L96,174 C92,174 90,171 90,168 Z";
const TEE="M98,166 C102,136 128,110 158,98 C174,92 190,91 203,95 C201,118 192,142 178,168 L102,170 Z";
const CROP="M124,146 C132,122 148,104 166,96 C180,90 194,89 205,93 C203,108 198,122 191,134 C172,142 148,147 124,146 Z";
const PUFF="M86,170 C88,132 122,100 158,90 C176,85 196,85 210,90 C209,118 196,146 180,173 C178,176 174,177 170,177 L92,177 C88,177 86,174 86,170 Z";
/* shade covers the underside and the front edge that turns away from the light; light covers the top ridge */
const SHADE_T="M60,200 L60,160 C100,158 150,150 182,128 C196,118 204,102 206,86 L260,86 L260,200 Z";
const LIGHT_T="M60,150 C80,140 104,124 128,108 C148,96 172,88 196,88 C202,88 206,89 210,90 L210,60 L60,60 Z";
const FOLD="M118,160 C128,148 142,142 156,140";
function cloth(path,detail="",o={}){
 return `<path d="${path}" class="f-m"/>`+clip(path,
  `<path d="${o.shade||SHADE_T}" class="f-s" opacity="${o.so||.9}"/>`+
  `<path d="${o.light||LIGHT_T}" class="f-l" opacity="${o.lo||.75}"/>`+
  `<path d="${FOLD}" fill="none" class="s-s" stroke-width="3" stroke-linecap="round" opacity=".55"/>`+
  (o.tex||"")+grain(.9)+
  `<path d="M70,178 L230,178" stroke="#2A2540" stroke-opacity=".18" stroke-width="10"/>`)+
  detail;
}
const collar=(w=6)=>`<path d="M160,98 C176,91 192,90 205,94" fill="none" class="s-s" stroke-width="${w}" stroke-linecap="round"/>`;
const placket=`<path d="M205,94 C201,118 190,144 176,170" fill="none" class="s-d" stroke-width="2" opacity=".6"/>`;
const hem=(y=165)=>`<path d="M93,${y} L182,${y-4} L176,174 L96,174 Z" class="f-s"/>`;
const stitch=(d,c="#F7EBD0",o=.8)=>`<path d="${d}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.4" stroke-dasharray="3 2.4"/>`;
const button=(x,y,c="#EADFC8")=>`<circle cx="${x}" cy="${y}" r="2.8" fill="${c}"/><circle cx="${x-.7}" cy="${y-.8}" r="1" fill="#fff" opacity=".8"/>`;
const sleeve=`<path d="M112,150 C116,144 122,142 130,142 L150,140 C154,140 156,144 154,148 L150,158 L116,160 Z" class="f-s" opacity=".7"/>`;

const TOPS={
 hoodie:()=>{const id=uid("h");return cloth(FULL,
  `<path d="M148,106 C146,92 158,82 174,81 C188,80 200,85 206,93 C190,90 168,95 148,106 Z" class="f-s"/>`+
  `<path d="M154,102 C155,93 164,87 176,86 C186,86 194,88 199,92 C184,91 168,95 154,102 Z" class="f-d" opacity=".45"/>`+
  `<path d="M112,150 C112,145 116,143 120,143 L148,142 C152,142 154,146 152,151 L148,160 L114,161 Z" class="f-s"/>`+
  `<path d="M116,147 L148,146" class="s-l" stroke-width="1.6" opacity=".6"/>`+
  `<path d="M188,96 C186,106 184,116 182,124 M197,96 C196,106 194,116 193,124" stroke="#F2E8D8" stroke-width="2.6" stroke-linecap="round" fill="none"/><circle cx="182" cy="126" r="2.6" fill="#F2E8D8"/><circle cx="193" cy="126" r="2.6" fill="#F2E8D8"/>`+
  `<path d="M98,166 L178,162" class="s-d" stroke-width="5" opacity=".45"/>`+rim("M100,152 C114,126 138,108 162,98",5,.35));},
 tee:()=>cloth(TEE,`<path d="M164,98 C178,92 190,92 202,95" fill="none" class="s-d" stroke-width="4" stroke-linecap="round" opacity=".6"/>`+
  `<g opacity=".92"><circle cx="146" cy="134" r="11" fill="#F4EEE4"/><path d="M139,136 C142,130 150,130 153,134" stroke="#003C6C" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="150" cy="129" r="1.6" fill="#003C6C"/></g>`+
  rim("M104,150 C118,126 140,110 164,101",4,.3)),
 rain:()=>cloth(FULL,`<path d="M148,106 C146,92 158,82 174,81 C188,80 200,85 206,93 C190,90 168,95 148,106 Z" class="f-s"/>`+
  `<path d="M205,93 C201,118 190,144 176,170" fill="none" stroke="#FDC700" stroke-width="3.2"/>`+
  `<path d="M120,152 L144,149" class="s-d" stroke-width="3" stroke-linecap="round" opacity=".7"/>`+
  `<path d="M100,156 C112,126 136,108 166,98" stroke="#fff" stroke-opacity=".5" stroke-width="7" fill="none" stroke-linecap="round"/>`+
  `<path d="M126,158 C132,142 146,128 160,122" stroke="#fff" stroke-opacity=".28" stroke-width="3.5" fill="none" stroke-linecap="round"/>`+
  `<ellipse cx="170" cy="140" rx="2" ry="3" fill="#fff" opacity=".7"/><ellipse cx="132" cy="132" rx="1.6" ry="2.4" fill="#fff" opacity=".6"/>`,{so:.8}),
 fleece:()=>{const p=uid("p");return `<defs><pattern id="${p}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" class="f-l" opacity=".7"/><circle cx="5.5" cy="5.5" r="1.3" class="f-s" opacity=".6"/></pattern></defs>`+
  cloth(FULL,`<path d="M160,98 C176,90 190,89 205,93 L204,104 C190,100 176,102 164,108 Z" class="f-s"/><path d="M204,98 L196,124" class="s-d" stroke-width="2.4"/><rect x="192" y="122" width="5" height="9" rx="2" fill="#C9CED6" transform="rotate(16 194 126)"/>`+hem(164),{tex:`<path d="${FULL}" fill="url(#${p})"/>`});},
 puffer:()=>cloth(PUFF,`<path d="M164,94 C180,87 196,86 210,90 L208,102 C194,98 180,100 168,106 Z" class="f-s"/><path d="M209,94 C204,120 192,146 180,172" fill="none" class="s-d" stroke-width="2.4"/>`,
  {tex:[106,122,138,154,170].map(y=>`<path d="M60,${y+30} C110,${y+8} 170,${y-26} 230,${y-48}" class="s-d" stroke-width="2.6" fill="none" opacity=".55"/><path d="M60,${y+20} C110,${y-2} 170,${y-36} 230,${y-58}" stroke="#fff" stroke-opacity=".32" stroke-width="5" fill="none"/>`).join("")}),
 blazer:()=>cloth(FULL,`<path d="M205,93 L190,96 L182,134 Z" fill="#F7F3EA"/><path d="M205,93 L197,95 L186,124 Z" fill="#9FB3CC" opacity=".8"/>`+
  `<path d="M190,96 L172,102 L178,112 L171,117 L182,134 Z" class="f-s"/><path d="M190,96 L178,101 L182,108 Z" class="f-l" opacity=".5"/>`+button(177,148,"#2A2540")+button(173,160,"#2A2540")+
  `<path d="M118,152 L142,148" class="s-d" stroke-width="2.4" stroke-linecap="round"/><path d="M150,124 L162,121" class="s-d" stroke-width="2" stroke-linecap="round" opacity=".6"/>`),
 sweater:()=>{const z=Array.from({length:16},(_,i)=>`${80+i*10},${i%2?130:138}`).join(" ");return cloth(FULL,collar(8)+hem(163)+[104,114,124,134,144,154,164].map(x=>`<path d="M${x},${165-(x-104)*.07} L${x},173" class="s-d" stroke-width="1.4" opacity=".5"/>`).join(""),
  {tex:`<polyline points="${z}" transform="rotate(-24 150 130)" fill="none" class="s-l" stroke-width="4"/><polyline points="${z}" transform="translate(0 14) rotate(-24 150 130)" fill="none" class="s-s" stroke-width="3"/><polyline points="${z}" transform="translate(0 -16) rotate(-24 150 130)" fill="none" class="s-s" stroke-width="1.6" opacity=".6"/>`});},
 bomber:()=>cloth(FULL,`<path d="M160,98 C176,92 190,91 205,95" stroke="#2B2F45" stroke-width="8" fill="none" stroke-linecap="round"/>`+
  `<path d="M205,94 C201,118 190,144 176,170" stroke="#C9CED6" stroke-width="2.6" fill="none"/>`+`<path d="M93,165 L182,161 L177,174 L96,174 Z" fill="#2B2F45"/>`+
  `<path d="M150,120 L164,116" class="s-d" stroke-width="3" stroke-linecap="round"/><rect x="148" y="128" width="10" height="6.5" rx="1.5" fill="#E8742F" transform="rotate(-18 153 131)"/>`+rim("M104,150 C118,124 140,108 164,99",4,.4)),
 crop:()=>cloth(CROP,`<path d="M166,97 C180,91 192,91 204,94" fill="none" class="s-d" stroke-width="4" stroke-linecap="round" opacity=".55"/><path d="M126,145 C148,144 170,139 190,132" class="s-s" stroke-width="5" fill="none"/>`,
  {shade:"M60,200 L60,148 C120,146 170,138 196,120 L260,86 L260,200 Z"}),
 mesh:()=>{const p=uid("m");return `<defs><pattern id="${p}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L0,7 M0,0 L7,0" stroke="#fff" stroke-opacity=".38" stroke-width="1.3"/></pattern></defs>`+
  cloth(TEE,`<path d="M164,98 C178,92 190,92 202,95" fill="none" class="s-d" stroke-width="5" stroke-linecap="round"/><path d="M118,148 C124,140 132,136 140,134" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5" fill="none"/>`,{tex:`<path d="${TEE}" fill="url(#${p})"/>`});},
 leather:()=>cloth(FULL,`<path d="M205,93 L186,98 L180,118 L194,111 Z" class="f-d"/><path d="M194,111 C186,128 174,146 164,170" stroke="#D4D8DE" stroke-width="2.4" fill="none"/><circle cx="178" cy="122" r="2.4" fill="#D4D8DE"/>`+
  `<path d="M104,150 C118,124 140,110 164,101" stroke="#fff" stroke-opacity=".55" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M118,158 C128,140 140,130 152,124" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none" stroke-linecap="round"/>`+hem(164),{so:1}),
 denim:()=>{const p=uid("d");return `<defs><pattern id="${p}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0,0 L0,5" stroke="#fff" stroke-opacity=".16" stroke-width="1.4"/></pattern></defs>`+
  cloth(FULL,collar(7)+stitch("M205,94 C201,118 190,144 176,170")+`<path d="M140,124 L158,118 L160,132 L144,138 Z" class="f-s"/>`+stitch("M140,124 L158,118")+
  [[194,112],[188,130],[180,148]].map(([x,y])=>button(x,y,"#C9A24A")).join("")+hem(164)+stitch("M95,166 L180,162"),{tex:`<path d="${FULL}" fill="url(#${p})"/>`});},
 cardigan:()=>cloth(FULL,`<path d="M205,93 L193,96 L186,126 Z" fill="#F7F3EA"/><path d="M193,96 C188,120 182,146 172,170" class="s-s" stroke-width="5" fill="none"/>`+
  [[188,124],[183,140],[177,156]].map(([x,y])=>button(x,y,"#F4E6C8")).join("")+hem(163)+`<rect x="122" y="136" width="18" height="14" rx="3" class="f-s" transform="rotate(-14 131 143)"/>`),
 flannel:()=>{const p=uid("f");return `<defs><pattern id="${p}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><rect width="22" height="22" class="f-m"/><rect x="0" y="7" width="22" height="8" class="f-d" opacity=".5"/><rect x="7" y="0" width="8" height="22" class="f-d" opacity=".45"/><path d="M0,3.5 L22,3.5 M3.5,0 L3.5,22" class="s-l" stroke-width="1.3" opacity=".9"/></pattern></defs>`+
  cloth(FULL,collar(6)+placket+[[200,110],[193,128],[184,146]].map(([x,y])=>button(x,y,"#F4EEE4")).join("")+`<path d="M138,124 L154,119 L156,130 L141,135 Z" class="f-s" opacity=".7"/>`,{tex:`<path d="${FULL}" fill="url(#${p})"/>`,so:.55,lo:.35});}
};

/* hats: centered on the crown at (216,84), between the stalk bases at x=197 and x=235 */
const HATS={
 beanie:()=>`<path d="M196,90 C192,62 240,58 240,92 C226,85 210,85 196,90 Z" class="f-m"/>`+clip("M196,90 C192,62 240,58 240,92 C226,85 210,85 196,90 Z",`<path d="M222,50 L260,50 L260,100 L226,100 C234,84 230,66 222,50 Z" class="f-s" opacity=".8"/><path d="M190,60 L214,60 C204,66 198,76 196,90 L190,90 Z" class="f-l" opacity=".6"/>${grain()}`)+
  `<path d="M194,92 C208,85 228,85 242,94 L241,103 C227,95 208,94 195,101 Z" class="f-s"/>`+[200,207,214,221,228,235].map(x=>`<path d="M${x},${x>230?90:88} L${x+.5},${x>230?99:97}" class="s-d" stroke-width="1.8" opacity=".7"/>`).join("")+
  `<circle cx="218" cy="60" r="8.5" class="f-l"/><circle cx="216" cy="58" r="3" fill="#fff" opacity=".5"/>`,
 bucket:()=>`<path d="M184,98 C190,88 246,88 252,100 C234,106 202,106 184,98 Z" class="f-s"/><path d="M198,94 C198,68 238,66 240,94 Z" class="f-m"/>`+clip("M198,94 C198,68 238,66 240,94 Z",`<path d="M226,60 L250,60 L250,100 L228,100 C232,86 230,72 226,60 Z" class="f-s" opacity=".8"/>${grain()}`)+
  `<path d="M198,90 C210,87 228,87 240,90" class="s-d" stroke-width="2.4" fill="none"/>`+stitch("M188,99 C206,104 232,104 248,100","#fff",.5)+rim("M204,82 C208,74 216,71 224,71",3,.4),
 cap:()=>`<path d="M232,90 C246,85 262,88 268,96 C256,99 244,98 234,96 Z" class="f-s"/><path d="M232,90 C246,86 258,88 264,93" class="s-l" stroke-width="2" fill="none" opacity=".7"/><path d="M196,92 C192,64 240,60 242,92 C226,86 210,86 196,92 Z" class="f-m"/>`+
  clip("M196,92 C192,64 240,60 242,92 C226,86 210,86 196,92 Z",`<path d="M224,56 L262,56 L262,100 L230,100 C236,86 232,70 224,56 Z" class="f-s" opacity=".8"/>${grain()}`)+
  `<path d="M219,64 L219,86" class="s-s" stroke-width="1.8"/><circle cx="219" cy="63" r="3.4" class="f-s"/>`+rim("M201,80 C205,72 212,67 220,67",3.5,.4),
 sunhat:()=>`<ellipse cx="218" cy="94" rx="52" ry="11" class="f-s"/><ellipse cx="216" cy="92" rx="50" ry="9" class="f-m"/><path d="M196,92 C194,64 242,62 240,92 Z" class="f-m"/>`+
  clip("M196,92 C194,64 242,62 240,92 Z",`<path d="M226,56 L250,56 L250,100 L228,100 C234,86 232,70 226,56 Z" class="f-s" opacity=".7"/>${grain()}`)+
  `<path d="M196,86 C210,82 228,82 240,86 L240,92 C226,88 210,88 196,92 Z" fill="#2E6B4F"/>`+
  `<path d="M170,92 C190,98 244,98 266,92" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" fill="none"/>`+Array.from({length:8},(_,i)=>`<path d="M${176+i*12},${93+Math.sin(i)*1.5} l5,2" class="s-s" stroke-width="1.2" opacity=".6"/>`).join(""),
 beret:()=>`<path d="M190,90 C180,68 240,56 252,82 C246,93 212,95 190,90 Z" class="f-m"/>`+clip("M190,90 C180,68 240,56 252,82 C246,93 212,95 190,90 Z",`<path d="M180,86 C210,92 240,88 260,78 L260,100 L180,100 Z" class="f-s"/>${grain()}`)+
  `<path d="M218,62 L220,54" class="s-s" stroke-width="3.5" stroke-linecap="round"/>`+rim("M198,78 C208,68 222,65 234,67",3.5,.35),
 headphones:()=>`<path d="M186,112 C180,56 254,50 250,108" class="s-s" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M188,106 C184,62 250,56 247,104" class="s-l" stroke-width="2" fill="none" opacity=".6"/>`+
  `<rect x="176" y="100" width="18" height="28" rx="8" class="f-m"/><rect x="186" y="100" width="8" height="28" rx="4" class="f-s"/><rect x="179" y="104" width="4" height="18" rx="2" fill="#fff" opacity=".35"/>`+
  `<rect x="242" y="96" width="14" height="26" rx="7" class="f-s"/>`
};
const GLASSES={
 round:(t)=>t.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="16.5" fill="#E9F4F8" fill-opacity=".18" class="s-m" stroke-width="3"/><path d="M${x-9},${y-8} A12,12 0 0 1 ${x+2},${y-12}" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none" stroke-linecap="round"/>`).join("")+bridge(t),
 shades:(t)=>t.map(([x,y])=>`<rect x="${x-17}" y="${y-12}" width="34" height="24" rx="10" class="f-m" opacity=".96"/><rect x="${x-17}" y="${y}" width="34" height="12" rx="6" class="f-s" opacity=".6"/><path d="M${x-10},${y-6} L${x-2},${y-9}" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>`).join("")+bridge(t),
 cateye:(t)=>t.map(([x,y])=>`<path d="M${x-16},${y-4} C${x-14},${y+14} ${x+12},${y+16} ${x+15},${y} L${x+20},${y-14} C${x+8},${y-10} ${x-10},${y-12} ${x-16},${y-4} Z" fill="#E9F4F8" fill-opacity=".2" class="s-m" stroke-width="3.6" stroke-linejoin="round"/><circle cx="${x+18}" cy="${y-12}" r="1.6" fill="#fff" opacity=".8"/>`).join("")+bridge(t)
};
function bridge(t){const[a,b]=t,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2-8;return `<path d="M${a[0]+15},${a[1]-3} Q${mx},${my} ${b[0]-15},${b[1]-3}" class="s-m" stroke-width="3" fill="none"/>`;}
const NECK={
 scarf:()=>`<path d="M156,104 C172,94 192,91 208,97 L206,112 C190,104 174,106 160,116 Z" class="f-m"/><path d="M156,104 C172,94 192,91 208,97 L207,102 C190,97 172,99 158,108 Z" class="f-l" opacity=".6"/>`+
  `<path d="M188,104 L200,104 L198,144 L185,146 Z" class="f-s"/>${[187,191,195].map(x=>`<path d="M${x},145 L${x},153" class="s-s" stroke-width="2" stroke-linecap="round"/>`).join("")}<path d="M187,118 L199,117 M186,130 L198,129" class="s-l" stroke-width="2.6"/>`,
 chain:()=>`<path d="M166,102 C176,126 198,126 208,104" class="s-m" stroke-width="3.2" stroke-dasharray="2.6 1.6" fill="none" stroke-linecap="round"/><circle cx="187" cy="123" r="5" class="f-m"/><circle cx="185.5" cy="121.5" r="1.6" fill="#fff" opacity=".8"/>`,
 bandana:()=>`<path d="M162,100 C180,94 198,94 208,99 L188,130 Z" class="f-m"/><path d="M188,130 L208,99 L196,98 Z" class="f-s" opacity=".7"/><path d="M162,100 C180,94 198,94 208,99" class="s-s" stroke-width="4" fill="none"/>`+[[178,104],[190,103],[184,113],[197,104],[188,121]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#fff" opacity=".9"/>`).join(""),
 shells:()=>`<path d="M166,102 C176,124 198,124 208,104" stroke="#8C6A4F" stroke-width="1.4" fill="none"/>`+[[167,104],[171,112],[177,118],[185,121],[193,121],[200,117],[205,110]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2.8" class="${i%2?"f-m":"f-l"}"/><path d="M${x-2},${y-.5} L${x+2},${y-.5}" class="s-s" stroke-width=".8"/>`).join("")
};
const BAGS={
 tote:()=>`<path d="M146,108 L124,150 M158,110 L142,150" class="s-s" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M116,148 L156,148 L152,182 L120,182 Z" class="f-m"/>`+clip("M116,148 L156,148 L152,182 L120,182 Z",`<path d="M140,140 L170,140 L170,190 L138,190 Z" class="f-s" opacity=".7"/>${grain()}`)+
  `<circle cx="134" cy="166" r="7" fill="#FDC700"/><path d="M130,167 C132,163 136,163 138,166" stroke="#003C6C" stroke-width="1.8" fill="none"/>`,
 backpack:()=>`<path d="M150,112 C164,108 178,110 186,120" class="s-s" stroke-width="6" fill="none" stroke-linecap="round"/><g transform="rotate(-24 118 140)"><rect x="96" y="112" width="44" height="54" rx="14" class="f-m"/>`+
  clip("M110,112 h16 a14,14 0 0 1 14,14 v26 a14,14 0 0 1 -14,14 h-16 a14,14 0 0 1 -14,-14 v-26 a14,14 0 0 1 14,-14 Z",`<rect x="122" y="100" width="30" height="80" class="f-s" opacity=".75"/>${grain()}`)+
  `<rect x="102" y="138" width="32" height="22" rx="7" class="f-s"/><path d="M102,142 L134,142" class="s-l" stroke-width="2"/><rect x="112" y="106" width="12" height="9" rx="4" class="f-d"/>`+rim("M102,124 C104,118 110,116 116,116",4,.4)+`</g>`,
 minibag:()=>`<path d="M186,100 L146,156" class="s-d" stroke-width="2.4" fill="none"/><path d="M128,152 L162,152 C164,152 165,154 165,156 L163,172 C163,174 161,175 159,175 L131,175 C129,175 127,174 127,172 L125,156 C125,154 126,152 128,152 Z" class="f-m"/>`+
  `<path d="M126,152 L164,152 L160,162 L130,162 Z" class="f-s"/><circle cx="145" cy="162" r="2.6" fill="#E8C46A"/>`+rim("M131,166 L131,172",2,.4),
 messenger:()=>`<path d="M198,98 L124,150" class="s-d" stroke-width="6" fill="none"/><rect x="98" y="140" width="58" height="40" rx="6" class="f-m"/>`+clip("M104,140 h46 a6,6 0 0 1 6,6 v28 a6,6 0 0 1 -6,6 h-46 a6,6 0 0 1 -6,-6 v-28 a6,6 0 0 1 6,-6 Z",`<rect x="130" y="130" width="40" height="60" class="f-s" opacity=".6"/>${grain()}`)+
  `<path d="M98,146 C98,142 101,140 104,140 L150,140 C153,140 156,142 156,146 L156,162 L98,162 Z" class="f-s"/><rect x="122" y="157" width="9" height="10" rx="2" fill="#C9A24A"/>`+stitch("M101,160 L153,160","#fff",.4)
};
const HELD={
 surfboard:()=>`<g transform="rotate(-14 60 96)"><ellipse cx="60" cy="96" rx="22" ry="86" class="f-m"/>`+clip("M60,10 C74,10 82,60 82,96 C82,140 74,182 60,182 C46,182 38,140 38,96 C38,60 46,10 60,10 Z",`<rect x="62" y="0" width="30" height="200" class="f-s" opacity=".6"/><rect x="38" y="0" width="10" height="200" class="f-l" opacity=".7"/>`)+
  `<path d="M60,12 L60,180" stroke="#fff" stroke-width="2.6" opacity=".85"/><path d="M46,48 C44,70 44,110 48,140" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/></g>`,
 skate:()=>`<rect x="34" y="178" width="180" height="8" rx="4" class="f-m"/><rect x="34" y="178" width="180" height="3" rx="1.5" class="f-l"/><rect x="34" y="183" width="180" height="3" rx="1.5" class="f-s"/>`+
  `<rect x="62" y="185" width="22" height="3" fill="#8A94A2"/><rect x="164" y="185" width="22" height="3" fill="#8A94A2"/>`+[66,80,168,182].map(x=>`<circle cx="${x}" cy="191" r="4.8" fill="#F4EEE4"/><circle cx="${x}" cy="191" r="1.6" fill="#8A94A2"/>`).join("")
};

/* ---------- face ---------- */
function eyeSvg(kind,x,y){
 const white=`<circle cx="${x}" cy="${y}" r="13.5" fill="#FFFDF8"/><path d="M${x-12},${y+5} A13.5,13.5 0 0 0 ${x+12},${y+5} A15,11 0 0 1 ${x-12},${y+5} Z" fill="#D9D2E6" opacity=".7"/>`;
 const pupil=`<circle cx="${x+3}" cy="${y+1}" r="7" fill="${INK}"/><circle cx="${x+5.5}" cy="${y-2.5}" r="2.6" fill="#fff"/><circle cx="${x+1}" cy="${y+4}" r="1" fill="#fff" opacity=".7"/>`;
 const lid=`<path d="M${x-14},${y} A14,14 0 0 1 ${x+14},${y} Z" class="f-sb"/><path d="M${x-14},${y} A14,14 0 0 1 ${x+14},${y} L${x+14},${y-4} A14,14 0 0 0 ${x-14},${y-4} Z" class="f-sl" opacity=".7"/>`;
 if(kind==="sleepy")return white+`<circle cx="${x+2}" cy="${y+4}" r="6.5" fill="${INK}"/><circle cx="${x+4}" cy="${y+2}" r="1.8" fill="#fff"/>`+lid+`<path d="M${x-12},${y+1} L${x+12},${y+1}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
 if(kind==="sparkle")return white+`<circle cx="${x+2}" cy="${y+1}" r="9" fill="${INK}"/><circle cx="${x+5.5}" cy="${y-3}" r="3.4" fill="#fff"/><circle cx="${x-1.5}" cy="${y+5}" r="1.8" fill="#fff"/><path d="M${x+17},${y-15} l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#FFE08A"/>`;
 if(kind==="lashes")return white+pupil+`<path d="M${x+5},${y-12} l3,-6 M${x+10},${y-9} l5,-4 M${x+12},${y-4} l6,-1" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
 return white+pupil;
}
function mouthSvg(kind,mood){
 if(mood==="stressed")return `<path d="M218,127 Q227,120 236,127" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`;
 if(kind==="grin")return `<path d="M216,121 Q227,137 238,121 Z" fill="${INK}"/><path d="M220,128 Q227,133 234,128 Q227,125 220,128 Z" fill="#F28AA0"/>`;
 if(kind==="cat")return `<path d="M216,122 Q221,128 227,122 Q232,128 237,122" stroke="${INK}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
 if(kind==="o")return `<ellipse cx="227" cy="125" rx="4.5" ry="5.5" fill="${INK}"/><ellipse cx="226" cy="123.5" rx="1.4" ry="1.6" fill="#fff" opacity=".4"/>`;
 return `<path d="M217,122 Q227,131 237,122" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`;
}

/* ---------- the slug ---------- */
const SPOTS=[[34,172,5,2.6,-8],[58,164,8,3.6,-12],[82,158,5,2.4,-14],[96,154,10,4.4,-16],[122,147,6,3,-22],[136,132,7,3.6,-40],[150,148,4,2.2,-18],[70,170,3.5,2,-6],[112,160,4,2,-10],[226,150,4,2.6,20],[214,160,3,2,10]];
function slug(o={}){
 const D=window.SHOPDATA;
 const L=Object.assign({body:"banana",eyes:"round",mouth:"smile",blush:true,spots:true},o.look||{}),W=o.wear||{};
 const B=(D.BODY.find(b=>b[0]===L.body)||D.BODY[0]);
 const base=B[2],shade=SA.mix(B[3],"#2E2A4A",.12),spot=B[4],light=SA.lt(base,.4);
 const mood=o.mood||"happy",tips=tipsFor(mood);
 const g=uid("g"),st=`--slug-base:${base};--slug-light:${light};--slug-shade:${shade};--slug-spot:${spot}`;
 const part=(set,k,arg)=>{const w=W[k];if(!w||!set[w.art])return "";return styled(w.color||"#888",set[w.art](arg,w),"slug/"+k);};
 const held=W.held&&W.held.art;
 const stalks=BASES.map(([a,b],i)=>{const[c,d]=tips[i],mx=(a+c)/2+(i?6:-6),my=(b+d)/2+6,P=`M${a},${b} Q${mx},${my} ${c},${d}`;
  return `<path d="${P}" class="s-ss" stroke-width="9" stroke-linecap="round" fill="none" transform="translate(1.8 .6)"/><path d="${P}" class="s-sb" stroke-width="8.5" stroke-linecap="round" fill="none" transform="translate(-.6 0)"/><path d="M${a-2.4},${b-2} Q${mx-2.4},${my-2} ${c-2.4},${d+7}" class="s-sl" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".85"/>`;}).join("");
 const spots=L.spots?SPOTS.map(([x,y,rx,ry,r])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" class="f-sp" opacity=".55"/>`).join(""):"";
 const blush=L.blush?`<ellipse cx="214" cy="134" rx="7.5" ry="4.2" fill="#FF8FA3" opacity=".6"/><ellipse cx="244" cy="133" rx="3.6" ry="3.4" fill="#FF8FA3" opacity=".45"/>`:"";
 const sag=mood==="stressed"?`transform="translate(0 3)"`:"";
 const w=o.w;
 const body=`<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sc-stop-l"/><stop offset=".42" class="sc-stop-b"/><stop offset="1" class="sc-stop-s"/></linearGradient></defs>`+
  `<path d="${BODY}" fill="url(#${g})"/>`+clip(BODY,
   /* the front of the head turns away from the light */
   `<path d="M232,70 C252,90 258,150 236,184 L270,184 L270,70 Z" class="f-ss" opacity=".55"/>`+
   /* underside */
   `<path d="M0,186 L0,170 C60,164 140,158 230,166 L260,186 Z" class="f-ss" opacity=".5"/>`+
   /* foot fringe: the paler skirt a banana slug glides on, with fine ridges */
   `<path d="${FOOT}" class="f-sl" opacity=".55"/>`+Array.from({length:22},(_,i)=>{const x=16+i*9.6;return `<path d="M${x},${177-(x>150?(x-150)*.06:0)} l2,-5" class="s-ss" stroke-width="1.2" opacity=".35"/>`;}).join("")+
   spots+grain(1)+
   /* back highlight and wet sheen */
   `<path d="${BACKLINE}" fill="none" stroke="#FFF9EC" stroke-opacity=".55" stroke-width="7" stroke-linecap="round"/>`+
   `<path d="${BACKLINE}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round" stroke-dasharray="26 18 8 30 14 40"/>`+
   [[60,161,3.4,1.4],[104,147,2.6,1.2],[188,85,3,1.4],[150,101,2,1]].map(([x,y,a,b])=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#fff" opacity=".85" transform="rotate(-18 ${x} ${y})"/>`).join(""));
 const mantle=`<path d="${MANTLE}" class="f-sl" opacity=".35"/><path d="M110,147 C134,157 164,159 186,151 C198,139 205,122 206,100" fill="none" class="s-ss" stroke-width="5" stroke-linecap="round" opacity=".28"/><path d="M112,145 C136,154 162,156 184,149" fill="none" class="s-sl" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`+
  `<path d="M114,138 C124,120 142,104 162,96" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>`+
  (W.top?"":`<ellipse cx="190" cy="138" rx="3.2" ry="2.4" class="f-ss" transform="rotate(-50 190 138)"/>`);
 const face=mouthSvg(L.mouth,mood)+blush+
  `<path d="M244,146 q8,2 10,10" class="s-ss" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M243,145 q7,2 9,8" class="s-sb" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
 const eyes=tips.map(([x,y])=>eyeSvg(L.eyes,x,y)).join("");
 return `<svg viewBox="-12 -8 280 204" ${w?`width="${w}" height="${Math.round(w*204/280)}"`:""} class="slug sc" role="img" aria-label="${esc(o.label||"Your slug")}" style="${st}">`+
  layer("slug/shadow",contact(130,held==="skate"?193:180,124,9)+`<path d="M20,179.5 L226,179.5" stroke="#2A2540" stroke-opacity=".1" stroke-width="4" stroke-linecap="round"/>`)+
  (held==="surfboard"||held==="skate"?part(HELD,"held"):"")+
  `<g ${held==="skate"?`transform="translate(0 -7)"`:W.shoes?`transform="translate(0 -5)"`:sag}>`+
  layer("slug/body",body)+layer("slug/mantle",mantle)+layer("slug/face",face)+
  part(SA.BOTTOMS||{},"bottom")+part(TOPS,"top")+part(SA.SHOES||{},"shoes")+part(BAGS,"bag")+part(NECK,"neck")+(W.hat?`<g transform="translate(217 92) scale(${W.hat.art==="headphones"?1.12:1.32}) translate(-217 -92)">${part(HATS,"hat")}</g>`:"")+
  layer("slug/stalks",stalks)+layer("slug/eyes",eyes)+part(GLASSES,"glasses",tips)+
  `</g></svg>`;
}
function head(o={}){
 return slug(Object.assign({},o,{label:o.label||"Your slug"})).replace(/viewBox="-12 -8 280 204"/,'viewBox="138 12 136 136"').replace('class="slug sc"','class="slug sc sh-head"');
}
Object.assign(SA,{slug,head,TOPS,HATS,GLASSES,NECK,BAGS,HELD,TIPS,BASES,BODYPATH:BODY});
})();
