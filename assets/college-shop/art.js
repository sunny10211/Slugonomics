/* Slug College shop: art. Soft, shaded vector style (no outlines), isometric rooms.
   Everything is drawn in code so colorways and outfits combine freely. */
(function(){
const D=window.SHOPDATA;
const INK="#1E2A24";
let N=0;const uid=p=>"sa"+p+(N++);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* color helpers */
function rgb(h){h=String(h||"#888").replace("#","");if(h.length===3)h=h.split("").map(c=>c+c).join("");const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255];}
function shade(h,a){const[r,g,b]=rgb(h),t=a<0?0:255,p=Math.abs(a);const f=v=>Math.round(v+(t-v)*p).toString(16).padStart(2,"0");return "#"+f(r)+f(g)+f(b);}
function lum(h){const[r,g,b]=rgb(h);return(.299*r+.587*g+.114*b)/255;}
const dk=(c,a=.22)=>shade(c,-a),lt=(c,a=.22)=>shade(c,a);

/* ============================== THE SLUG ============================== */
const BODYP="M10,175 C40,163 85,150 125,140 C150,133 160,112 168,92 C178,70 210,62 228,80 C244,96 245,140 231,160 C221,172 205,177 187,177 L30,178 C20,178 12,177 10,175 Z";
const STALKS=[[200,78,186,26],[222,82,228,30]];
const FULL="M92,166 C96,132 130,108 160,98 C176,93 190,92 199,96 C196,118 182,140 170,171 L98,172 C94,171 92,169 92,166 Z";
const TEEP="M98,167 C102,134 132,110 160,100 C174,96 186,95 196,98 C193,118 183,140 173,171 L100,172 Z";
const CROPP="M124,147 C134,122 148,106 164,99 C178,93 190,92 199,96 C197,110 192,122 186,135 C168,141 146,146 124,147 Z";
const HOOD="M156,104 C152,82 172,68 194,70 L199,97 C184,94 168,97 156,104 Z";
const FRONT="M198,98 C194,120 183,142 171,170";
const glossy=(id,o=.28)=>`<path d="M104,152 C114,128 138,112 160,104" stroke="#fff" stroke-opacity="${o}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
function clipped(path,inner){const id=uid("c");return `<clipPath id="${id}"><path d="${path}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;}
const hem=(c,y=164,x1=96,x2=173)=>`<path d="M${x1},${y} L${x2+1},${y} L${x2-2},172 L${x1+2},172 Z" fill="${c}"/>`;

const TOPS={
 hoodie:c=>`<path d="${FULL}" fill="${c}"/><path d="${HOOD}" fill="${dk(c)}"/>${clipped(FULL,`<path d="M60,190 L200,60 L240,60 L240,200 Z" fill="${dk(c,.1)}"/>`)}
  <path d="M112,150 C112,146 116,144 120,144 L146,144 C150,144 152,148 150,152 L148,160 L114,160 Z" fill="${dk(c,.16)}"/>${glossy()}
  <path d="M188,102 L183,126 M196,100 L194,124" stroke="#F3F1EA" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="183" cy="127" r="2.5" fill="#F3F1EA"/><circle cx="194" cy="125" r="2.5" fill="#F3F1EA"/>`,
 tee:c=>`<path d="${TEEP}" fill="${c}"/>${clipped(TEEP,`<path d="M60,190 L196,64 L240,60 L240,200 Z" fill="${dk(c,.08)}"/>`)}<path d="M166,99 C178,95 188,95 196,98" stroke="${dk(c,.25)}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="140" cy="136" r="9" fill="${lum(c)>.6?"#22395B":"#F2C230"}" opacity=".9"/><path d="M134,138 C138,132 144,132 147,136" stroke="${lum(c)>.6?"#fff":"#22395B"}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${glossy("",.18)}`,
 rain:c=>`<path d="${FULL}" fill="${c}"/><path d="${HOOD}" fill="${dk(c)}"/><path d="${FRONT}" stroke="#F2C230" stroke-width="3.5" fill="none"/>
  <path d="M118,150 L140,148" stroke="${dk(c,.25)}" stroke-width="4" stroke-linecap="round"/><path d="M100,158 C112,124 138,108 168,98" stroke="#fff" stroke-opacity=".45" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M124,160 C130,140 146,124 160,118" stroke="#fff" stroke-opacity=".25" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 fleece:c=>{const p=uid("p");return `<defs><pattern id="${p}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#fff" opacity=".35"/><circle cx="5.5" cy="5.5" r="1.2" fill="${dk(c,.2)}" opacity=".35"/></pattern></defs>
  <path d="${FULL}" fill="${c}"/><path d="${FULL}" fill="url(#${p})"/><path d="M164,99 C178,92 190,90 200,94 L199,104 C188,100 176,102 166,108 Z" fill="${dk(c,.15)}"/><path d="M199,100 L192,124" stroke="${dk(c,.35)}" stroke-width="2.5"/><rect x="188" y="122" width="5" height="9" rx="2" fill="#C9CED6" transform="rotate(16 190 126)"/>${hem(dk(c,.12))}`;},
 puffer:c=>`<path d="M88,168 C90,130 126,102 160,92 C178,87 194,87 204,92 C202,118 188,142 176,173 L94,174 C90,173 88,171 88,168 Z" fill="${c}"/>${clipped("M88,168 C90,130 126,102 160,92 C178,87 194,87 204,92 C202,118 188,142 176,173 L94,174 C90,173 88,171 88,168 Z",
  [108,124,140,156].map(y=>`<path d="M60,${y+30} C110,${y+8} 170,${y-26} 230,${y-48}" stroke="${dk(c,.22)}" stroke-width="3" fill="none"/><path d="M60,${y+22} C110,${y} 170,${y-34} 230,${y-56}" stroke="#fff" stroke-opacity=".3" stroke-width="5" fill="none"/>`).join(""))}
  <path d="M166,96 C180,89 194,88 204,92 L202,104 C190,99 178,101 168,106 Z" fill="${dk(c,.12)}"/><path d="M203,96 C198,120 186,144 175,171" stroke="${dk(c,.35)}" stroke-width="2.5" fill="none"/>`,
 blazer:c=>`<path d="${FULL}" fill="${c}"/>${clipped(FULL,`<path d="M60,190 L200,60 L240,60 L240,200 Z" fill="${dk(c,.1)}"/>`)}<path d="M199,96 L186,98 L180,132 Z" fill="#F4F4F0"/><path d="M199,96 L193,97 L184,122 Z" fill="#8DA4C2" opacity=".8"/>
  <path d="M186,98 L170,104 L176,112 L170,116 L180,132 Z" fill="${dk(c,.2)}"/><circle cx="176" cy="146" r="3" fill="${dk(c,.45)}"/><path d="M118,152 L142,148" stroke="${dk(c,.3)}" stroke-width="2.5" stroke-linecap="round"/><path d="M150,122 L162,119 L163,124 L151,127 Z" fill="#F2C230" opacity=".0"/>`,
 sweater:c=>{const z=Array.from({length:14},(_,i)=>`${90+i*10},${i%2?128:136}`).join(" ");return `<path d="${FULL}" fill="${c}"/>${clipped(FULL,`<path d="M60,190 L200,60 L240,60 L240,200 Z" fill="${dk(c,.08)}"/><polyline points="${z}" transform="rotate(-24 150 130)" fill="none" stroke="${lt(c,.55)}" stroke-width="4"/><polyline points="${z}" transform="translate(0 14) rotate(-24 150 130)" fill="none" stroke="${dk(c,.25)}" stroke-width="3"/>`)}
  <path d="M164,99 C178,93 190,92 199,96" stroke="${dk(c,.2)}" stroke-width="7" fill="none" stroke-linecap="round"/>${hem(dk(c,.14))}${[104,116,128,140,152,164].map(x=>`<path d="M${x},165 L${x},172" stroke="${dk(c,.3)}" stroke-width="1.5"/>`).join("")}`;},
 bomber:c=>`<path d="${FULL}" fill="${c}"/>${clipped(FULL,`<path d="M60,190 L200,60 L240,60 L240,200 Z" fill="${dk(c,.1)}"/>`)}<path d="M162,100 C176,94 190,92 199,96" stroke="${INK}" stroke-opacity=".75" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="${FRONT}" stroke="#C9CED6" stroke-width="3" fill="none"/>${hem("#2B2F45")}<path d="M150,120 L164,116" stroke="${dk(c,.3)}" stroke-width="3" stroke-linecap="round"/><rect x="150" y="128" width="9" height="6" rx="1.5" fill="#F2C230" transform="rotate(-18 154 131)"/>${glossy("",.2)}`,
 crop:c=>`<path d="${CROPP}" fill="${c}"/><path d="M164,99 C178,93 190,92 199,96" stroke="${dk(c,.2)}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M126,145 C148,144 168,139 186,133" stroke="${dk(c,.18)}" stroke-width="5" fill="none"/><path d="M140,130 C150,118 162,110 174,106" stroke="#fff" stroke-opacity=".3" stroke-width="5" fill="none" stroke-linecap="round"/>`,
 mesh:c=>{const p=uid("m");return `<defs><pattern id="${p}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L0,8 M0,0 L8,0" stroke="${lum(c)<.35?"#fff":dk(c,.4)}" stroke-opacity=".35" stroke-width="1.4"/></pattern></defs>
  <path d="${TEEP}" fill="${c}" opacity=".92"/><path d="${TEEP}" fill="url(#${p})"/><path d="M166,99 C178,95 188,95 196,98" stroke="${dk(c,.2)}" stroke-width="5" fill="none" stroke-linecap="round"/>`;},
 leather:c=>`<path d="${FULL}" fill="${c}"/>${clipped(FULL,`<path d="M60,190 L200,60 L240,60 L240,200 Z" fill="${dk(c,.15)}"/>`)}<path d="M199,96 L184,100 L178,118 L190,112 Z" fill="${dk(c,.3)}"/><path d="M190,112 C182,128 170,146 160,170" stroke="#C9CED6" stroke-width="2.5" fill="none"/>
  <path d="M106,150 C118,124 140,110 162,102" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M118,156 C128,138 140,128 150,122" stroke="#fff" stroke-opacity=".22" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="175" cy="122" r="2.4" fill="#C9CED6"/>${hem(dk(c,.2))}`,
 denim:c=>`<path d="${FULL}" fill="${c}"/>${clipped(FULL,`<path d="M60,190 L200,60 L240,60 L240,200 Z" fill="${dk(c,.1)}"/>`)}<path d="M164,99 C178,93 190,92 199,96" stroke="${dk(c,.22)}" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="${FRONT}" stroke="#E8D8A8" stroke-width="1.8" stroke-dasharray="4 3" fill="none"/><path d="M140,126 L158,120 L160,132 L144,138 Z" fill="${dk(c,.18)}"/><path d="M140,126 L158,120" stroke="#E8D8A8" stroke-width="1.6" stroke-dasharray="3 2"/>
  ${[[192,112],[186,130],[178,148]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#C9A24A"/>`).join("")}${hem(dk(c,.15))}`,
 cardigan:c=>`<path d="${FULL}" fill="${c}"/>${clipped(FULL,`<path d="M60,190 L200,60 L240,60 L240,200 Z" fill="${dk(c,.08)}"/>`)}<path d="M199,96 L190,98 L184,124 Z" fill="#F4F4F0" opacity=".9"/>
  <path d="M190,98 C186,120 180,146 171,170" stroke="${dk(c,.25)}" stroke-width="4" fill="none"/>${[[186,126],[181,142],[176,158]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="${lt(c,.6)}"/>`).join("")}${hem(dk(c,.14))}`,
 flannel:c=>{const p=uid("f"),d=dk(c,.35),l=lt(c,.5);return `<defs><pattern id="${p}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><rect width="22" height="22" fill="${c}"/><rect x="0" y="7" width="22" height="8" fill="${d}" opacity=".45"/><rect x="7" y="0" width="8" height="22" fill="${d}" opacity=".45"/><path d="M0,3 L22,3 M3,0 L3,22" stroke="${l}" stroke-width="1.2" opacity=".7"/></pattern></defs>
  <path d="${FULL}" fill="url(#${p})"/><path d="M164,99 C178,93 190,92 199,96" stroke="${d}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${FRONT}" stroke="${d}" stroke-width="2" fill="none"/>${[[194,112],[188,130],[180,148]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#F4F4F0"/>`).join("")}`;}
};
const HATS={
 beanie:c=>`<path d="M190,84 C186,58 236,54 238,88 C222,80 204,80 190,84 Z" fill="${c}"/><path d="M189,86 C204,79 224,80 239,89 L238,98 C222,89 204,88 189,95 Z" fill="${dk(c,.18)}"/>
  ${[198,207,216,225,233].map(x=>`<path d="M${x},${x>226?86:83} L${x+1},93" stroke="${dk(c,.32)}" stroke-width="2" fill="none"/>`).join("")}<circle cx="212" cy="58" r="8" fill="${lt(c,.5)}"/><path d="M196,74 C200,64 210,60 220,60" stroke="#fff" stroke-opacity=".3" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 bucket:c=>`<g transform="translate(214 92) scale(1.35) translate(-214 -92)"><path d="M182,92 C186,84 240,84 246,94 C230,100 198,100 182,92 Z" fill="${dk(c,.14)}"/><path d="M194,88 C194,66 234,64 236,88 Z" fill="${c}"/><path d="M194,86 C206,83 224,83 236,86" stroke="${dk(c,.25)}" stroke-width="2.5" fill="none"/><path d="M200,78 C204,70 212,68 220,68" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
 cap:c=>`<path d="M228,84 C242,79 258,82 264,90 C252,93 240,92 230,90 Z" fill="${dk(c,.2)}"/><path d="M190,88 C186,62 236,58 238,88 C222,82 206,82 190,88 Z" fill="${c}"/><path d="M214,62 L214,84" stroke="${dk(c,.2)}" stroke-width="2"/><circle cx="214" cy="61" r="3.5" fill="${dk(c,.2)}"/><path d="M196,76 C200,68 208,64 216,64" stroke="#fff" stroke-opacity=".3" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 sunhat:c=>`<ellipse cx="214" cy="90" rx="50" ry="10" fill="${dk(c,.1)}"/><path d="M190,90 C188,62 240,60 238,90 Z" fill="${c}"/><path d="M190,86 C206,82 224,82 238,86 L238,92 C222,88 206,88 190,92 Z" fill="#2E6B4F"/><ellipse cx="214" cy="88" rx="50" ry="8" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>`,
 beret:c=>`<path d="M186,86 C178,66 238,54 248,80 C240,90 206,92 186,86 Z" fill="${c}"/><path d="M192,86 C210,90 232,88 246,82" stroke="${dk(c,.25)}" stroke-width="3" fill="none"/><path d="M214,61 L216,54" stroke="${dk(c,.2)}" stroke-width="4" stroke-linecap="round"/><path d="M196,74 C206,66 220,64 230,66" stroke="#fff" stroke-opacity=".25" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 headphones:c=>`<path d="M180,110 C176,58 250,52 246,104" stroke="${dk(c,.15)}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="170" y="98" width="16" height="26" rx="7" fill="${c}"/><rect x="238" y="94" width="16" height="26" rx="7" fill="${c}"/><rect x="174" y="102" width="5" height="18" rx="2.5" fill="#fff" opacity=".3"/>`
};
const GLASSES={
 round:(c)=>STALKS.map(([,,x,y])=>`<circle cx="${x}" cy="${y}" r="16.5" fill="#fff" fill-opacity=".12" stroke="${c}" stroke-width="3"/>`).join("")+`<path d="M202,24 Q207,17 212,27" stroke="${c}" stroke-width="3" fill="none"/>`,
 shades:(c)=>STALKS.map(([,,x,y])=>`<rect x="${x-17}" y="${y-12}" width="34" height="24" rx="10" fill="${c}" opacity=".93"/><path d="M${x-10},${y-6} L${x-2},${y-9}" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>`).join("")+`<path d="M203,24 Q207,19 211,26" stroke="${dk(c,.3)}" stroke-width="3" fill="none"/>`,
 cateye:(c)=>STALKS.map(([,,x,y])=>`<path d="M${x-16},${y-4} C${x-14},${y+14} ${x+12},${y+16} ${x+15},${y} L${x+20},${y-14} C${x+8},${y-10} ${x-10},${y-12} ${x-16},${y-4} Z" fill="#fff" fill-opacity=".14" stroke="${c}" stroke-width="3.5" stroke-linejoin="round"/>`).join("")+`<path d="M203,24 Q207,18 212,27" stroke="${c}" stroke-width="3" fill="none"/>`
};
const NECK={
 scarf:c=>`<path d="M156,104 C172,94 190,91 205,97 L203,111 C188,104 172,106 160,115 Z" fill="${c}"/><path d="M188,104 L198,104 L196,142 L184,144 Z" fill="${dk(c,.15)}"/>${[186,190,194].map(x=>`<path d="M${x},143 L${x},150" stroke="${dk(c,.15)}" stroke-width="2"/>`).join("")}<path d="M160,104 C174,96 190,94 202,99" stroke="#fff" stroke-opacity=".28" stroke-width="3" fill="none"/><path d="M186,118 L197,117 M185,128 L196,127" stroke="${lt(c,.4)}" stroke-width="2.5"/>`,
 chain:c=>`<path d="M166,102 C176,124 196,124 206,104" stroke="${c}" stroke-width="3.2" stroke-dasharray="2.5 1.6" fill="none" stroke-linecap="round"/><circle cx="186" cy="121" r="4.5" fill="${c}"/><circle cx="185" cy="119.5" r="1.4" fill="#fff" opacity=".7"/>`,
 bandana:c=>`<path d="M162,100 C180,94 196,94 206,99 L186,128 Z" fill="${c}"/><path d="M162,100 C180,94 196,94 206,99" stroke="${dk(c,.2)}" stroke-width="4" fill="none"/>${[[178,104],[190,103],[184,113],[196,104],[186,120]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#fff" opacity=".85"/>`).join("")}`,
 shells:c=>`<path d="M166,102 C176,122 196,122 206,104" stroke="#8C6A4F" stroke-width="1.4" fill="none"/>${[[167,104],[171,111],[177,116],[184,119],[191,119],[198,115],[203,109]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2.6" fill="${i%2?c:lt(c,.4)}" stroke="#D8C9A8" stroke-width=".8"/>`).join("")}`
};
const BAGS={
 tote:c=>`<path d="M146,108 L124,150 M158,110 L142,150" stroke="${dk(c,.35)}" stroke-width="5" fill="none"/><path d="M116,148 L156,148 L152,180 L120,180 Z" fill="${c}"/><path d="M116,148 L156,148 L155,155 L117,155 Z" fill="${dk(c,.1)}"/><circle cx="136" cy="165" r="6.5" fill="#F2C230"/><path d="M132,166 C134,162 138,162 140,165" stroke="#22395B" stroke-width="1.6" fill="none"/>`,
 backpack:c=>`<path d="M150,112 C164,108 176,110 184,120" stroke="${dk(c,.3)}" stroke-width="6" fill="none" stroke-linecap="round"/><g transform="rotate(-24 118 140)"><rect x="96" y="112" width="44" height="52" rx="14" fill="${c}"/><rect x="102" y="138" width="32" height="20" rx="7" fill="${dk(c,.14)}"/><path d="M102,140 L134,140" stroke="${lt(c,.3)}" stroke-width="2"/><rect x="112" y="106" width="12" height="9" rx="4" fill="${dk(c,.3)}"/><path d="M102,122 C104,116 110,114 116,114" stroke="#fff" stroke-opacity=".3" stroke-width="4" fill="none" stroke-linecap="round"/></g>`,
 minibag:c=>`<path d="M184,100 L144,154" stroke="${dk(c,.3)}" stroke-width="2.5" fill="none"/><path d="M128,150 L160,150 C162,150 163,152 163,154 L161,170 C161,172 159,173 157,173 L131,173 C129,173 127,172 127,170 L125,154 C125,152 126,150 128,150 Z" fill="${c}"/><path d="M126,150 L162,150 L158,160 L130,160 Z" fill="${dk(c,.12)}"/><circle cx="144" cy="160" r="2.4" fill="#F2C230"/>`,
 messenger:c=>`<path d="M196,98 L124,150" stroke="${dk(c,.3)}" stroke-width="6" fill="none"/><rect x="98" y="140" width="56" height="38" rx="6" fill="${c}"/><path d="M98,146 C98,142 101,140 104,140 L148,140 C151,140 154,142 154,146 L154,160 L98,160 Z" fill="${dk(c,.14)}"/><rect x="122" y="155" width="9" height="10" rx="2" fill="#C9A24A"/>`
};
const HELD={
 surfboard:c=>`<g transform="rotate(-14 62 96)"><ellipse cx="62" cy="96" rx="22" ry="86" fill="${c}" stroke="${dk(c,.25)}" stroke-width="2"/><path d="M62,12 L62,180" stroke="#fff" stroke-width="3" opacity=".85"/><ellipse cx="54" cy="74" rx="6" ry="40" fill="#fff" opacity=".25"/></g>`,
 skate:c=>`<rect x="36" y="178" width="176" height="8" rx="4" fill="${c}"/><rect x="36" y="178" width="176" height="3" rx="1.5" fill="${lt(c,.35)}"/><rect x="62" y="185" width="22" height="3" fill="#9AA6B2"/><rect x="164" y="185" width="22" height="3" fill="#9AA6B2"/>${[66,80,168,182].map(x=>`<circle cx="${x}" cy="190" r="4.5" fill="#F4F4F0"/>`).join("")}`
};
function eyeSvg(kind,x,y,body){
 const pupil=`<circle cx="${x+3}" cy="${y+1}" r="6.5" fill="${INK}"/><circle cx="${x+5}" cy="${y-2}" r="2.2" fill="#fff"/>`;
 const white=`<circle cx="${x}" cy="${y}" r="13" fill="#fff"/><circle cx="${x}" cy="${y}" r="13" fill="none" stroke="${dk(body,.3)}" stroke-opacity=".35" stroke-width="1.5"/>`;
 if(kind==="sleepy")return white+`<circle cx="${x+2}" cy="${y+4}" r="6" fill="${INK}"/><circle cx="${x+4}" cy="${y+2}" r="1.8" fill="#fff"/><path d="M${x-13.5},${y} A13.5,13.5 0 0 1 ${x+13.5},${y} Z" fill="${body}"/><path d="M${x-12},${y+1} L${x+12},${y+1}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`;
 if(kind==="sparkle")return white+`<circle cx="${x+2}" cy="${y+1}" r="8.5" fill="${INK}"/><circle cx="${x+5}" cy="${y-3}" r="3" fill="#fff"/><circle cx="${x-1}" cy="${y+5}" r="1.6" fill="#fff"/><path d="M${x+16},${y-14} l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#FFE08A"/>`;
 if(kind==="lashes")return white+pupil+`<path d="M${x+6},${y-12} l3,-6 M${x+10},${y-9} l5,-4 M${x+12},${y-4} l6,-1" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`;
 return white+pupil;
}
function mouthSvg(kind){
 if(kind==="grin")return `<path d="M212,119 Q222,134 233,119 Z" fill="${INK}"/><path d="M216,126 Q222,131 228,126 Q222,123 216,126 Z" fill="#FF8FA3"/>`;
 if(kind==="cat")return `<path d="M212,120 Q217,126 222,120 Q227,126 232,120" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`;
 if(kind==="o")return `<ellipse cx="222" cy="123" rx="4.5" ry="5.5" fill="${INK}"/>`;
 return `<path d="M213,120 Q222,129 232,120" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
}
function slug(o={}){
 const L=Object.assign({body:"banana",eyes:"round",mouth:"smile",blush:true,spots:true},o.look||{}),W=o.wear||{};
 const B=(D.BODY.find(b=>b[0]===L.body)||D.BODY[0]),base=B[2],dark=B[3],spot=B[4];
 const g=uid("g"),sh=uid("s"),hl=uid("h");
 const defs=`<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt(base,.3)}"/><stop offset=".55" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
 <radialGradient id="${sh}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#0B1F33" stop-opacity=".26"/><stop offset="1" stop-color="#0B1F33" stop-opacity="0"/></radialGradient>
 <linearGradient id="${hl}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
 const part=(set,k)=>W[k]&&set[W[k].art]?set[W[k].art](W[k].color||"#888"):"";
 const stalks=STALKS.map(([a,b,c,d])=>`<path d="M${a},${b} C${a-4},${(b+d)/2+10} ${c+2},${(b+d)/2} ${c},${d}" stroke="${shade(base,-.06)}" stroke-width="11" stroke-linecap="round" fill="none"/>`).join("");
 const spots=L.spots?[[60,166,7,4],[92,156,9,5],[118,160,6,3.5],[150,150,5,3],[80,170,4,2.5]].map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${spot}" opacity=".5"/>`).join(""):"";
 const blush=L.blush?`<ellipse cx="208" cy="131" rx="7" ry="4" fill="#FF8FA3" opacity=".7"/><ellipse cx="238" cy="131" rx="4" ry="3.5" fill="#FF8FA3" opacity=".55"/>`:"";
 const held=W.held&&W.held.art;
 const w=o.w;
 return `<svg viewBox="-12 -8 280 204" ${w?`width="${w}" height="${Math.round(w*204/280)}"`:""} class="slug" role="img" aria-label="${esc(o.label||"Your slug")}">${defs}
 <ellipse cx="130" cy="${held==="skate"?192:182}" rx="118" ry="11" fill="url(#${sh})"/>${held==="surfboard"?part(HELD,"held"):""}${held==="skate"?part(HELD,"held"):""}
 <g ${held==="skate"?`transform="translate(0 -6)"`:""}>${stalks}
 <path d="${BODYP}" fill="url(#${g})"/><path d="M40,165 C80,150 120,142 140,135 C156,128 166,104 176,88 C186,76 206,72 218,78" stroke="url(#${hl})" stroke-width="9" fill="none" stroke-linecap="round" opacity=".9"/>
 <path d="M30,172 L190,171" stroke="${lt(base,.55)}" stroke-width="5" stroke-linecap="round" opacity=".8"/>${spots}${mouthSvg(L.mouth)}${blush}
 <path d="M240,140 q8,2 11,9" stroke="${dark}" stroke-width="5" stroke-linecap="round" fill="none"/>
 ${part(TOPS,"top")}${part(BAGS,"bag")}${part(NECK,"neck")}${part(HATS,"hat")}${STALKS.map(([,,c,d])=>eyeSvg(L.eyes,c,d,base)).join("")}${part(GLASSES,"glasses")}</g></svg>`;
}

/* ============================== ITEM ICONS ============================== */
const SHIRT="M30,26 L42,18 C46,28 54,28 58,18 L70,26 L82,52 L72,56 L72,86 L28,86 L28,56 L18,52 Z";
const TEEI="M32,22 L44,18 C46,26 54,26 56,18 L68,22 L84,36 L74,46 L70,42 L70,84 L30,84 L30,42 L26,46 L16,36 Z";
const CROPI="M32,26 L44,20 C46,28 54,28 56,20 L68,26 L82,44 L72,48 L70,46 L70,66 L30,66 L30,46 L28,48 L18,44 Z";
const halfR=(p,c)=>`<g clip-path="url(#${p})"><rect x="50" y="0" width="50" height="100" fill="#000" opacity=".1"/></g>`;
function shirtIcon(path,c,extra=""){const p=uid("i");return `<clipPath id="${p}"><path d="${path}"/></clipPath><path d="${path}" fill="${c}"/>${halfR(p,c)}${extra}`;}
const ground=`<ellipse cx="50" cy="90" rx="32" ry="5" fill="#0B1F33" opacity=".1"/>`;
const ICONS={
 hoodie:c=>shirtIcon(SHIRT,c,`<path d="M40,20 C40,10 60,10 60,20 C58,30 42,30 40,20 Z" fill="${dk(c,.2)}"/><rect x="38" y="62" width="24" height="12" rx="4" fill="${dk(c,.15)}"/><path d="M46,28 L45,42 M54,28 L55,42" stroke="#F3F1EA" stroke-width="2.4" stroke-linecap="round"/>`),
 tee:c=>shirtIcon(TEEI,c,`<path d="M44,18 C46,26 54,26 56,18" stroke="${dk(c,.25)}" stroke-width="3" fill="none"/><circle cx="50" cy="50" r="8" fill="${lum(c)>.6?"#22395B":"#F2C230"}"/>`),
 rain:c=>shirtIcon(SHIRT,c,`<path d="M40,20 C40,8 60,8 60,20 C58,28 42,28 40,20 Z" fill="${dk(c,.2)}"/><path d="M50,28 L50,86" stroke="#F2C230" stroke-width="2.6"/><path d="M32,40 C34,32 38,28 42,26" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>`),
 fleece:c=>shirtIcon(SHIRT,c,`<path d="M42,18 L50,30 L58,18" fill="${dk(c,.15)}"/><path d="M50,30 L50,52" stroke="${dk(c,.4)}" stroke-width="2"/><rect x="48" y="50" width="4" height="7" rx="1.5" fill="#C9CED6"/><rect x="28" y="80" width="44" height="6" fill="${dk(c,.12)}"/>`),
 puffer:c=>shirtIcon("M28,26 L42,16 C46,26 54,26 58,16 L72,26 L86,52 L74,58 L74,88 L26,88 L26,58 L14,52 Z",c,[40,54,68,80].map(y=>`<path d="M14,${y} L86,${y}" stroke="${dk(c,.2)}" stroke-width="2.5"/>`).join("")+`<path d="M50,24 L50,88" stroke="${dk(c,.35)}" stroke-width="2"/>`),
 blazer:c=>shirtIcon(SHIRT,c,`<path d="M42,18 L50,30 L58,18 L56,18 L50,58 L44,18 Z" fill="#F4F4F0"/><path d="M42,18 L36,30 L41,34 L50,58 Z M58,18 L64,30 L59,34 L50,58 Z" fill="${dk(c,.2)}"/><circle cx="50" cy="66" r="2.5" fill="${dk(c,.45)}"/>`),
 sweater:c=>shirtIcon(SHIRT,c,`<polyline points="18,52 24,46 30,52 36,46 42,52 48,46 54,52 60,46 66,52 72,46 78,52 84,46" fill="none" stroke="${lt(c,.55)}" stroke-width="3.5"/><rect x="28" y="80" width="44" height="6" fill="${dk(c,.14)}"/><path d="M42,18 C46,28 54,28 58,18" stroke="${dk(c,.2)}" stroke-width="4" fill="none"/>`),
 bomber:c=>shirtIcon(SHIRT,c,`<path d="M42,18 C46,28 54,28 58,18" stroke="#2B2F45" stroke-width="5" fill="none"/><rect x="28" y="80" width="44" height="6" fill="#2B2F45"/><path d="M50,28 L50,80" stroke="#C9CED6" stroke-width="2"/><rect x="30" y="40" width="7" height="5" rx="1" fill="#F2C230"/>`),
 crop:c=>shirtIcon(CROPI,c,`<path d="M44,20 C46,28 54,28 56,20" stroke="${dk(c,.2)}" stroke-width="3" fill="none"/><rect x="30" y="61" width="40" height="5" fill="${dk(c,.14)}"/>`),
 mesh:c=>{const p=uid("m");return `<defs><pattern id="${p}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L0,6 M0,0 L6,0" stroke="${lum(c)<.35?"#fff":dk(c,.4)}" stroke-opacity=".4" stroke-width="1.2"/></pattern></defs>`+shirtIcon(TEEI,c,`<path d="${TEEI}" fill="url(#${p})"/>`);},
 leather:c=>shirtIcon(SHIRT,c,`<path d="M42,18 L36,32 L48,36 Z M58,18 L64,32 L54,36 Z" fill="${dk(c,.3)}"/><path d="M52,34 L44,86" stroke="#C9CED6" stroke-width="2"/><path d="M30,40 C32,32 36,28 40,26" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>`),
 denim:c=>shirtIcon(SHIRT,c,`<path d="M50,30 L50,86" stroke="#E8D8A8" stroke-width="1.8" stroke-dasharray="3 2"/><rect x="34" y="42" width="10" height="9" rx="2" fill="${dk(c,.2)}"/><rect x="56" y="42" width="10" height="9" rx="2" fill="${dk(c,.2)}"/>${[40,56,72].map(y=>`<circle cx="54" cy="${y}" r="1.8" fill="#C9A24A"/>`).join("")}`),
 cardigan:c=>shirtIcon(SHIRT,c,`<path d="M42,18 L50,40 L58,18" fill="#F4F4F0"/><path d="M50,40 L50,86" stroke="${dk(c,.3)}" stroke-width="2.5"/>${[50,62,74].map(y=>`<circle cx="54" cy="${y}" r="2.2" fill="${lt(c,.6)}"/>`).join("")}`),
 flannel:c=>{const p=uid("f"),d=dk(c,.35);return `<defs><pattern id="${p}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${c}"/><rect y="4" width="14" height="5" fill="${d}" opacity=".45"/><rect x="4" width="5" height="14" fill="${d}" opacity=".45"/></pattern></defs>`+shirtIcon(SHIRT,`url(#${p})`,`<path d="M50,30 L50,86" stroke="${d}" stroke-width="2"/>`);},
 beanie:c=>`${ground}<path d="M22,68 C20,28 80,28 78,68 Z" fill="${c}"/><rect x="18" y="62" width="64" height="18" rx="7" fill="${dk(c,.18)}"/>${[28,38,48,58,68].map(x=>`<path d="M${x},64 L${x},78" stroke="${dk(c,.3)}" stroke-width="2"/>`).join("")}<circle cx="50" cy="24" r="9" fill="${lt(c,.5)}"/>`,
 bucket:c=>`${ground}<path d="M12,66 C18,54 82,54 88,66 C72,78 28,78 12,66 Z" fill="${dk(c,.14)}"/><path d="M26,62 C26,30 74,30 74,62 Z" fill="${c}"/><path d="M26,58 C40,54 60,54 74,58" stroke="${dk(c,.25)}" stroke-width="2.5" fill="none"/>`,
 cap:c=>`${ground}<path d="M56,64 C70,58 86,60 92,70 C80,74 66,72 56,70 Z" fill="${dk(c,.2)}"/><path d="M14,68 C10,30 70,26 72,68 C54,62 32,62 14,68 Z" fill="${c}"/><circle cx="43" cy="32" r="4" fill="${dk(c,.2)}"/><path d="M43,34 L43,64" stroke="${dk(c,.2)}" stroke-width="2"/>`,
 sunhat:c=>`${ground}<ellipse cx="50" cy="66" rx="44" ry="13" fill="${dk(c,.1)}"/><path d="M28,66 C26,32 74,32 72,66 Z" fill="${c}"/><path d="M28,58 C42,54 58,54 72,58 L72,64 C58,60 42,60 28,64 Z" fill="#2E6B4F"/>`,
 beret:c=>`${ground}<path d="M14,62 C8,36 84,26 90,54 C84,68 40,72 14,62 Z" fill="${c}"/><path d="M20,62 C42,68 70,66 88,58" stroke="${dk(c,.25)}" stroke-width="3" fill="none"/><path d="M52,34 L54,24" stroke="${dk(c,.2)}" stroke-width="4" stroke-linecap="round"/>`,
 headphones:c=>`${ground}<path d="M22,62 C18,14 82,14 78,62" stroke="${dk(c,.15)}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="12" y="50" width="20" height="32" rx="9" fill="${c}"/><rect x="68" y="50" width="20" height="32" rx="9" fill="${c}"/><rect x="16" y="56" width="6" height="20" rx="3" fill="#fff" opacity=".3"/>`,
 round:c=>`<circle cx="31" cy="52" r="16" fill="#9FD3F0" fill-opacity=".25" stroke="${c}" stroke-width="4"/><circle cx="69" cy="52" r="16" fill="#9FD3F0" fill-opacity=".25" stroke="${c}" stroke-width="4"/><path d="M45,48 Q50,42 55,48" stroke="${c}" stroke-width="3.5" fill="none"/>`,
 shades:c=>`<rect x="12" y="38" width="36" height="28" rx="12" fill="${c}"/><rect x="52" y="38" width="36" height="28" rx="12" fill="${c}"/><path d="M46,46 Q50,40 54,46" stroke="${dk(c,.3)}" stroke-width="3.5" fill="none"/><path d="M20,46 L30,42 M60,46 L70,42" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>`,
 cateye:c=>`<path d="M10,46 C12,68 42,70 46,52 L50,38 C38,40 18,38 10,46 Z" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><path d="M90,46 C88,68 58,70 54,52 L50,38 C62,40 82,38 90,46 Z" fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`,
 scarf:c=>`${ground}<path d="M18,30 C36,20 64,20 82,30 L80,44 C62,36 38,36 20,44 Z" fill="${c}"/><path d="M54,38 L68,38 L66,82 L50,84 Z" fill="${dk(c,.15)}"/>${[52,57,62].map(x=>`<path d="M${x},84 L${x},91" stroke="${dk(c,.15)}" stroke-width="2.4"/>`).join("")}<path d="M52,52 L67,51 M51,66 L66,65" stroke="${lt(c,.4)}" stroke-width="3"/>`,
 chain:c=>`<path d="M18,26 C24,74 76,74 82,26" stroke="${c}" stroke-width="5" stroke-dasharray="4 2.5" fill="none" stroke-linecap="round"/><circle cx="50" cy="66" r="9" fill="${c}"/><circle cx="47" cy="63" r="3" fill="#fff" opacity=".6"/>`,
 bandana:c=>`<path d="M10,30 C36,22 64,22 90,30 L50,86 Z" fill="${c}"/>${[[30,34],[50,32],[70,34],[40,48],[60,48],[50,64]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity=".85"/>`).join("")}<path d="M10,30 C36,22 64,22 90,30" stroke="${dk(c,.2)}" stroke-width="5" fill="none"/>`,
 shells:c=>`<path d="M16,28 C22,76 78,76 84,28" stroke="#8C6A4F" stroke-width="2" fill="none"/>${[[18,36],[22,50],[30,60],[40,67],[50,69],[60,67],[70,60],[78,50],[82,36]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="6" ry="4.5" fill="${i%2?c:lt(c,.45)}" stroke="#D8C9A8" stroke-width="1.2"/>`).join("")}`,
 backpack:c=>`${ground}<rect x="22" y="16" width="56" height="72" rx="18" fill="${c}"/><rect x="30" y="52" width="40" height="28" rx="9" fill="${dk(c,.14)}"/><path d="M30,56 L70,56" stroke="${lt(c,.3)}" stroke-width="2.4"/><rect x="42" y="8" width="16" height="12" rx="5" fill="${dk(c,.3)}"/><path d="M30,30 C32,24 38,22 44,22" stroke="#fff" stroke-opacity=".3" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 minibag:c=>`${ground}<path d="M30,40 C30,16 70,16 70,40" stroke="${dk(c,.3)}" stroke-width="3" fill="none"/><rect x="22" y="40" width="56" height="42" rx="9" fill="${c}"/><path d="M22,48 C22,43 26,40 31,40 L69,40 C74,40 78,43 78,48 L74,60 L26,60 Z" fill="${dk(c,.12)}"/><circle cx="50" cy="60" r="3.5" fill="#F2C230"/>`,
 messenger:c=>`${ground}<path d="M16,40 C16,10 84,10 84,40" stroke="${dk(c,.3)}" stroke-width="5" fill="none"/><rect x="14" y="36" width="72" height="50" rx="7" fill="${c}"/><path d="M14,43 C14,39 17,36 21,36 L79,36 C83,36 86,39 86,43 L86,64 L14,64 Z" fill="${dk(c,.14)}"/><rect x="45" y="58" width="10" height="12" rx="2" fill="#C9A24A"/>`,
 tote:c=>`${ground}<path d="M36,36 C36,14 64,14 64,36" stroke="${dk(c,.35)}" stroke-width="4" fill="none"/><path d="M22,36 L78,36 L74,86 L26,86 Z" fill="${c}"/><circle cx="50" cy="62" r="9" fill="#F2C230"/><path d="M44,63 C46,58 54,58 56,62" stroke="#22395B" stroke-width="2" fill="none"/>`,
 surfboard:c=>`<g transform="rotate(35 50 50)"><ellipse cx="50" cy="50" rx="14" ry="46" fill="${c}" stroke="${dk(c,.25)}" stroke-width="2"/><path d="M50,4 L50,96" stroke="#fff" stroke-width="2.5"/><ellipse cx="45" cy="38" rx="4" ry="20" fill="#fff" opacity=".25"/></g>`,
 skate:c=>`${ground}<rect x="8" y="50" width="84" height="12" rx="6" fill="${c}"/><rect x="8" y="50" width="84" height="4" rx="2" fill="${lt(c,.35)}"/>${[22,34,66,78].map(x=>`<circle cx="${x}" cy="70" r="6" fill="#F4F4F0"/><circle cx="${x}" cy="70" r="2" fill="#9AA6B2"/>`).join("")}`,
 /* room */
 poster:c=>`<rect x="20" y="10" width="60" height="80" rx="3" fill="#fff"/><rect x="25" y="15" width="50" height="70" fill="${c}"/><circle cx="50" cy="40" r="12" fill="#F2C230"/><path d="M25,70 C35,58 45,74 55,62 C63,54 70,66 75,60 L75,85 L25,85 Z" fill="${dk(c,.3)}"/>`,
 lights:c=>`<path d="M6,28 C30,52 70,52 94,28" stroke="#4A5466" stroke-width="2" fill="none"/>${[[14,36],[26,44],[38,48],[50,50],[62,48],[74,44],[86,36]].map(([x,y])=>`<circle cx="${x}" cy="${y+8}" r="9" fill="${c}" opacity=".25"/><ellipse cx="${x}" cy="${y+7}" rx="4" ry="5.5" fill="${c}"/>`).join("")}`,
 shelf:c=>`${ground}<rect x="12" y="58" width="76" height="8" rx="2" fill="${c}"/><rect x="12" y="64" width="76" height="4" fill="${dk(c,.2)}"/><rect x="18" y="30" width="9" height="28" rx="1.5" fill="#2A6F9E"/><rect x="28" y="36" width="8" height="22" rx="1.5" fill="#FF7A59"/><rect x="37" y="32" width="9" height="26" rx="1.5" fill="#F2C230"/><path d="M62,58 L64,46 L78,46 L80,58 Z" fill="#C9472E"/><path d="M71,46 C66,36 62,34 60,30 M71,46 C72,34 78,30 82,26" stroke="#3F8A5F" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 mirror:c=>`<circle cx="50" cy="50" r="38" fill="${c}"/><circle cx="50" cy="50" r="32" fill="#CFE6F2"/><path d="M30,40 C34,30 42,24 52,22" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M36,58 L58,32" stroke="#fff" stroke-width="3" opacity=".5"/>`,
 curtains:c=>`<rect x="8" y="12" width="84" height="4" rx="2" fill="#7A5230"/><path d="M12,16 L42,16 C40,40 44,64 40,90 L14,90 C18,64 10,40 12,16 Z" fill="${c}"/><path d="M58,16 L88,16 C90,40 82,64 86,90 L60,90 C56,64 60,40 58,16 Z" fill="${c}"/>${[22,32,68,78].map(x=>`<path d="M${x},18 C${x-2},44 ${x+2},64 ${x},88" stroke="${dk(c,.25)}" stroke-width="2" fill="none"/>`).join("")}`,
 rug:c=>`<path d="M50,24 L94,50 L50,76 L6,50 Z" fill="${c}"/><path d="M50,32 L80,50 L50,68 L20,50 Z" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" stroke-dasharray="4 4"/><path d="M50,42 L64,50 L50,58 L36,50 Z" fill="${dk(c,.2)}"/>`,
 plant:c=>`${ground}<path d="M34,64 L38,88 L62,88 L66,64 Z" fill="${c}"/><rect x="31" y="60" width="38" height="8" rx="3" fill="${dk(c,.15)}"/>${[[-22,40,-30],[0,30,0],[20,38,28],[-10,24,-14],[12,26,14]].map(([dx,h,a])=>`<ellipse cx="${50+dx*.8}" cy="${60-h*.7}" rx="8" ry="${h*.45}" fill="${a%2?"#3F8A5F":"#2E6B4F"}" transform="rotate(${a} ${50+dx*.8} ${60-h*.7})"/>`).join("")}`,
 beanbag:c=>`${ground}<path d="M14,80 C8,56 24,30 50,30 C76,30 92,56 86,80 C70,90 30,90 14,80 Z" fill="${c}"/><path d="M28,60 C34,52 46,50 56,54" stroke="${dk(c,.2)}" stroke-width="3" fill="none"/><path d="M26,48 C30,40 38,36 46,36" stroke="#fff" stroke-opacity=".3" stroke-width="5" fill="none" stroke-linecap="round"/>`,
 floorlamp:c=>`${ground}<circle cx="50" cy="22" r="22" fill="#FFE08A" opacity=".3"/><path d="M34,8 L66,8 L72,30 L28,30 Z" fill="${c}"/><path d="M50,30 L50,86" stroke="#4F6377" stroke-width="4"/><ellipse cx="50" cy="88" rx="14" ry="4" fill="#4F6377"/>`,
 hamper:c=>`${ground}<path d="M26,30 L74,30 L70,88 L30,88 Z" fill="${c}"/><path d="M28,48 L72,48 M29,66 L71,66" stroke="${dk(c,.2)}" stroke-width="2"/><path d="M32,30 C36,20 44,18 50,24 C56,16 66,20 68,30" fill="#9FE0C8"/>`,
 desklamp:c=>`${ground}<path d="M44,86 L70,86" stroke="#4F6377" stroke-width="6" stroke-linecap="round"/><path d="M56,86 L42,52 L62,28" stroke="#4F6377" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M54,20 L78,22 L74,44 Z" fill="${c}"/><circle cx="72" cy="44" r="12" fill="#FFE08A" opacity=".4"/>`,
 succulent:c=>`${ground}<path d="M34,62 L38,86 L62,86 L66,62 Z" fill="${c}"/>${[[-14,-20],[0,0],[14,20],[-8,-50],[8,50]].map(([dx,a])=>`<ellipse cx="${50+dx}" cy="52" rx="6" ry="13" fill="#7DBF8E" transform="rotate(${a} ${50+dx} 58)"/>`).join("")}`,
 candle:c=>`${ground}<circle cx="50" cy="26" r="16" fill="#FFE08A" opacity=".35"/><rect x="30" y="40" width="40" height="46" rx="6" fill="${c}"/><rect x="30" y="52" width="40" height="18" fill="#fff" opacity=".6"/><path d="M50,40 L50,34" stroke="#4A5466" stroke-width="2"/><path d="M50,22 C56,28 54,34 50,34 C46,34 44,28 50,22 Z" fill="#FFB347"/>`,
 fridge:c=>`${ground}<rect x="26" y="12" width="48" height="76" rx="6" fill="${c}"/><rect x="50" y="12" width="24" height="76" fill="#000" opacity=".06"/><path d="M26,38 L74,38" stroke="${dk(c,.2)}" stroke-width="2"/><rect x="64" y="20" width="4" height="12" rx="2" fill="#9DB2C7"/><rect x="64" y="44" width="4" height="16" rx="2" fill="#9DB2C7"/>`,
 chair:c=>`${ground}<rect x="28" y="12" width="44" height="34" rx="8" fill="${c}"/><rect x="24" y="50" width="52" height="12" rx="5" fill="${dk(c,.12)}"/><path d="M50,62 L50,78 M34,86 L50,78 L66,86" stroke="#4F6377" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 guitar:c=>`<g transform="rotate(30 50 50)"><rect x="46" y="2" width="8" height="46" rx="2" fill="#7A5230"/><rect x="44" y="0" width="12" height="10" rx="2" fill="#4A3524"/><circle cx="50" cy="62" r="17" fill="${c}"/><circle cx="50" cy="80" r="14" fill="${c}"/><circle cx="50" cy="64" r="6" fill="#3A2A1C"/><rect x="42" y="78" width="16" height="4" fill="#3A2A1C"/></g>`,
 record:c=>`${ground}<rect x="10" y="44" width="80" height="38" rx="5" fill="${c}"/><rect x="10" y="74" width="80" height="8" fill="#000" opacity=".12"/><ellipse cx="44" cy="56" rx="26" ry="9" fill="#1E2230"/><ellipse cx="44" cy="56" rx="7" ry="2.5" fill="#FF7A59"/><path d="M76,48 L66,58" stroke="#C9CED6" stroke-width="3" stroke-linecap="round"/>`,
 monitor:c=>`${ground}<rect x="10" y="14" width="80" height="54" rx="4" fill="${c}"/><rect x="15" y="19" width="70" height="44" rx="2" fill="#8EC1F0"/><path d="M15,50 L40,34 L58,46 L85,28 L85,63 L15,63 Z" fill="#5E9BD8" opacity=".6"/><rect x="44" y="68" width="12" height="14" fill="#4F6377"/><rect x="30" y="82" width="40" height="6" rx="3" fill="#4F6377"/>`,
 speaker:c=>`${ground}<rect x="24" y="16" width="52" height="72" rx="10" fill="${c}"/><circle cx="50" cy="62" r="15" fill="${dk(c,.3)}"/><circle cx="50" cy="62" r="6" fill="${dk(c,.5)}"/><circle cx="50" cy="32" r="7" fill="${dk(c,.3)}"/>`,
 coffee:c=>`${ground}<rect x="22" y="14" width="56" height="16" rx="5" fill="${c}"/><rect x="58" y="28" width="20" height="58" fill="${c}"/><rect x="22" y="80" width="56" height="8" rx="3" fill="${dk(c,.2)}"/><path d="M28,50 L50,50 L48,78 L30,78 Z" fill="#CFE6F2" opacity=".8"/><path d="M30,64 L48,64 L48,78 L30,78 Z" fill="#6B4226"/>`,
 earbuds:c=>`${ground}<rect x="22" y="40" width="56" height="44" rx="20" fill="${c}"/><path d="M22,58 L78,58" stroke="${dk(c,.15)}" stroke-width="2"/><circle cx="50" cy="70" r="2" fill="#7DBF8E"/><path d="M30,30 C30,18 44,18 44,30 L42,44" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M56,30 C56,18 70,18 70,30 L68,44" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
 laptop:c=>`${ground}<rect x="18" y="20" width="64" height="44" rx="4" fill="${c}"/><rect x="22" y="24" width="56" height="36" rx="2" fill="#8EC1F0"/><path d="M8,66 L92,66 L86,78 L14,78 Z" fill="${lt(c,.15)}"/><rect x="42" y="68" width="16" height="4" rx="2" fill="${dk(c,.2)}"/>`,
 tv:c=>`<rect x="10" y="18" width="80" height="54" rx="6" fill="#2B2F45"/><rect x="15" y="23" width="70" height="44" rx="3" fill="${c||"#B9A3E3"}"/><path d="M44,36 L60,45 L44,54 Z" fill="#fff"/><path d="M40,80 L60,80" stroke="#2B2F45" stroke-width="5" stroke-linecap="round"/>`,
 music:c=>`<circle cx="50" cy="50" r="40" fill="${c||"#7DBF8E"}"/><path d="M40,64 L40,30 L66,24 L66,58" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/><circle cx="35" cy="65" r="7" fill="#fff"/><circle cx="61" cy="59" r="7" fill="#fff"/>`,
 cloud:c=>`<path d="M26,72 C12,72 10,52 24,48 C24,32 44,26 52,38 C58,28 78,32 76,48 C90,50 88,72 74,72 Z" fill="${c||"#8EC1F0"}"/><path d="M50,64 L50,48 M42,54 L50,46 L58,54" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
 shield:c=>`<path d="M50,10 L82,22 C82,54 70,76 50,90 C30,76 18,54 18,22 Z" fill="${c||"#2E6B4F"}"/><path d="M50,10 L82,22 C82,54 70,76 50,90 Z" fill="#000" opacity=".12"/><path d="M36,50 L46,60 L66,38" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
 /* treats */
 boba:c=>`${ground}<path d="M28,30 L72,30 L66,88 L34,88 Z" fill="${c||"#E8C9A8"}"/><path d="M28,30 L72,30 L71,40 L29,40 Z" fill="#fff" opacity=".35"/>${[[40,80],[50,82],[60,80],[45,74],[56,74]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#3A2A1C"/>`).join("")}<rect x="24" y="24" width="52" height="8" rx="4" fill="#fff" opacity=".85"/><path d="M56,28 L64,4" stroke="#FF7A59" stroke-width="6" stroke-linecap="round"/>`,
 latte:c=>`${ground}<path d="M24,40 L76,40 L70,86 L30,86 Z" fill="${c||"#F4F4F0"}"/><path d="M76,48 C90,48 90,68 74,68" stroke="${c||"#F4F4F0"}" stroke-width="6" fill="none"/><ellipse cx="50" cy="40" rx="26" ry="6" fill="#C79A6A"/><path d="M44,40 C46,36 54,36 56,40 C54,42 46,42 44,40 Z" fill="#fff"/><path d="M40,30 C36,24 44,20 40,12 M56,30 C52,24 60,20 56,12" stroke="#C9CED6" stroke-width="3" fill="none" stroke-linecap="round"/>`,
 burrito:c=>`${ground}<g transform="rotate(-24 50 56)"><rect x="12" y="38" width="76" height="36" rx="18" fill="#C0C6CE"/><rect x="58" y="38" width="30" height="36" rx="16" fill="#F2D79A"/><ellipse cx="80" cy="56" rx="6" ry="14" fill="#E9A15A"/><circle cx="80" cy="50" r="3" fill="#3F8A5F"/><circle cx="82" cy="60" r="3" fill="#D9473B"/><path d="M20,44 L54,44" stroke="#fff" stroke-width="3" opacity=".6"/></g>`,
 acai:c=>`${ground}<path d="M14,48 L86,48 C84,72 70,86 50,86 C30,86 16,72 14,48 Z" fill="${c||"#EFE4CF"}"/><ellipse cx="50" cy="48" rx="36" ry="10" fill="#5B2A5E"/><circle cx="36" cy="44" r="5" fill="#F2C230"/><circle cx="48" cy="42" r="5" fill="#D9473B"/><ellipse cx="62" cy="45" rx="7" ry="3.5" fill="#F4E3A1"/><circle cx="56" cy="50" r="2.5" fill="#22395B"/><circle cx="42" cy="51" r="2.5" fill="#22395B"/>`,
 icecream:c=>`<path d="M34,50 L66,50 L50,92 Z" fill="#E1B26E"/><path d="M38,58 L62,58 M41,66 L59,66 M44,74 L56,74" stroke="#C78E48" stroke-width="2"/><circle cx="50" cy="36" r="18" fill="${c||"#F49AC1"}"/><circle cx="42" cy="30" r="5" fill="#fff" opacity=".4"/><path d="M32,48 C36,54 40,46 44,52 C48,56 52,48 56,52 C60,56 64,48 68,50" stroke="${c||"#F49AC1"}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
 sushi:c=>`${ground}<ellipse cx="50" cy="70" rx="42" ry="14" fill="#2B2F45"/>${[[28,62],[50,58],[72,62]].map(([x,y])=>`<rect x="${x-12}" y="${y-10}" width="24" height="16" rx="7" fill="#F4F4F0"/><rect x="${x-13}" y="${y-14}" width="26" height="9" rx="4.5" fill="#FF8C69"/><path d="M${x-8},${y-12} L${x-4},${y-7} M${x},${y-12} L${x+4},${y-7}" stroke="#fff" stroke-width="1.5" opacity=".7"/>`).join("")}`,
 /* rides */
 lock:c=>`${ground}<path d="M32,50 L32,30 C32,10 68,10 68,30 L68,50" stroke="${c||"#2B2F45"}" stroke-width="9" fill="none"/><rect x="22" y="46" width="56" height="18" rx="6" fill="#F2C230"/><rect x="22" y="58" width="56" height="6" rx="3" fill="#000" opacity=".15"/><circle cx="62" cy="55" r="3" fill="#2B2F45"/>`,
 bike:c=>bikeIcon(c||"#2E6B4F",false),
 ebike:c=>bikeIcon(c||"#2B2F45",true),
 scooter:c=>`${ground}<circle cx="22" cy="78" r="9" fill="#2B2F45"/><circle cx="78" cy="78" r="9" fill="#2B2F45"/><circle cx="22" cy="78" r="3" fill="#C9CED6"/><circle cx="78" cy="78" r="3" fill="#C9CED6"/><path d="M22,78 L28,70 L70,70 L78,78" stroke="${c||"#2B2F45"}" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M70,70 L62,14" stroke="${c||"#2B2F45"}" stroke-width="5" stroke-linecap="round"/><path d="M52,14 L72,14" stroke="#2B2F45" stroke-width="5" stroke-linecap="round"/>`,
 hatch:c=>carSide({art:"hatch",color:c}),sedan:c=>carSide({art:"sedan",color:c}),suv:c=>carSide({art:"suv",color:c})
};
function bikeIcon(c,e){return `${ground}<circle cx="24" cy="66" r="17" fill="none" stroke="#2B2F45" stroke-width="5"/><circle cx="76" cy="66" r="17" fill="none" stroke="#2B2F45" stroke-width="5"/><path d="M24,66 L42,40 L68,40 L76,66 M42,40 L52,66 L68,40 M52,66 L24,66" stroke="${c}" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M38,32 L48,32 M64,30 L72,26" stroke="#2B2F45" stroke-width="5" stroke-linecap="round"/><path d="M68,40 L64,30" stroke="${c}" stroke-width="4"/>${e?`<rect x="40" y="44" width="22" height="10" rx="4" fill="#4F6377" transform="rotate(-50 51 49)"/><path d="M48,48 L52,44 L50,48 L54,46" stroke="#F2C230" stroke-width="2" fill="none"/>`:""}`;}
function icon(item,c){
 const art=typeof item==="string"?item:item.art,f=ICONS[art];
 const color=c||(item.colors&&item.colors[0]&&D.PAL[item.colors[0]])||"#9AA6B2";
 return `<svg viewBox="0 0 100 100" aria-hidden="true" class="sh-ico">${f?f(color):`<circle cx="50" cy="50" r="30" fill="${color}"/>`}</svg>`;
}

/* ============================== CARS ============================== */
function carSide(c){
 const k=c.art||"sedan",b=c.color||"#D9473B",d=dk(b,.25),g=uid("cg");
 const shapes={
  hatch:{body:"M8,64 C8,54 14,50 24,48 L36,30 C38,27 42,26 46,26 L74,26 C80,26 84,30 86,36 L92,50 C94,54 94,58 94,64 Z",win:"M40,32 L46,32 L46,46 L32,46 Z M50,32 L72,32 C76,32 78,34 80,38 L84,46 L50,46 Z"},
  sedan:{body:"M4,64 C4,56 8,52 18,50 L32,34 C34,31 38,30 42,30 L64,30 C68,30 72,32 74,35 L84,48 C92,49 96,54 96,64 Z",win:"M36,36 L48,36 L48,48 L26,48 Z M52,36 L64,36 C67,36 69,37 71,40 L77,48 L52,48 Z"},
  suv:{body:"M6,66 C6,52 10,48 18,46 L26,26 C28,22 32,20 36,20 L80,20 C86,20 88,24 90,30 L94,46 C96,50 96,56 96,66 Z",win:"M30,26 L46,26 L46,42 L24,42 Z M50,26 L68,26 L68,42 L50,42 Z M72,26 L82,26 C84,26 85,28 86,30 L89,42 L72,42 Z"}
 }[k]||{};
 return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt(b,.18)}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><ellipse cx="50" cy="76" rx="46" ry="5" fill="#0B1F33" opacity=".14"/><path d="${shapes.body}" fill="url(#${g})"/><path d="${shapes.win}" fill="#BFE0F2"/><path d="${shapes.win}" fill="#fff" opacity=".0"/>
 <path d="M8,56 L94,56" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><rect x="88" y="52" width="6" height="4" rx="1.5" fill="#FFE08A"/><rect x="5" y="54" width="5" height="4" rx="1.5" fill="#E4583A"/>
 ${[24,76].map(x=>`<circle cx="${x}" cy="66" r="11" fill="#222634"/><circle cx="${x}" cy="66" r="5" fill="#C9CED6"/>`).join("")}`;
}
function car(c){return `<svg viewBox="0 0 100 80" role="img" aria-label="${esc(c.n||"Car")}" class="sh-carsvg">${carSide(c)}</svg>`;}

/* ============================== STORE TILES ============================== */
function storeArt(k){
 const st=D.STORES[k]||{},c=st.color||"#888";
 const inner={
  campus:ICONS.hoodie("#003C6C")+`<path d="M46,58 C48,54 52,54 54,58" stroke="#FDC700" stroke-width="2.5" fill="none"/>`,
  thrift:`<path d="M50,16 C44,16 44,24 50,26 L50,30 L14,58 C10,61 12,66 16,66 L84,66 C88,66 90,61 86,58 L50,30" stroke="#4A5466" stroke-width="4" fill="none" stroke-linejoin="round"/><rect x="26" y="66" width="48" height="22" rx="3" fill="#8DB58F"/><path d="M26,72 L74,72" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`,
  dropzy:`<rect x="28" y="8" width="44" height="84" rx="9" fill="#2B2F45"/><rect x="32" y="16" width="36" height="66" rx="3" fill="#FCE4EF"/><rect x="36" y="22" width="28" height="22" rx="3" fill="#F49AC1"/><rect x="36" y="50" width="28" height="5" rx="2.5" fill="#D9473B"/><rect x="36" y="60" width="18" height="5" rx="2.5" fill="#9AA6B2"/><path d="M58,62 L52,74 L58,74 L54,84" stroke="#F2C230" stroke-width="3" fill="none" stroke-linejoin="round"/>`,
  fogline:`<path d="M4,82 L36,30 L54,58 L66,42 L96,82 Z" fill="#2E6B4F"/><path d="M36,30 L44,43 L38,40 L32,46 L29,41 Z" fill="#fff"/><path d="M30,82 L50,52 L70,82 Z" fill="#F2C230"/><path d="M50,52 L50,82" stroke="#D9A21F" stroke-width="2"/>`,
  kelp:ICONS.blazer("#7A3E6A"),
  nest:ICONS.floorlamp("#F0A58C"),
  market:`<path d="M14,40 L44,12 L86,12 L86,54 L56,84 Z" fill="#4C78A8"/><circle cx="72" cy="26" r="6" fill="#fff"/><path d="M38,52 L58,40 M34,62 L62,46" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  tech:ICONS.laptop("#4F6377"),
  treats:ICONS.boba(),
  wheels:bikeIcon("#D9473B",false)
 }[k]||"";
 return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="52" r="46" fill="${c}" opacity=".14"/>${inner}</svg>`;
}

/* ============================== ROOMS ============================== */
const P=(x,y,z=0)=>[180+(x-y)*16,120+(x+y)*8-z*11];
const pt=a=>a.map(p=>p.map(v=>Math.round(v*10)/10).join(",")).join(" ");
const poly=(pts,fill,extra="")=>`<polygon points="${pt(pts)}" fill="${fill}" ${extra}/>`;
function box(x,y,z,w,d,h,c){
 const t=[P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)];
 const l=[P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)];
 const r=[P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)];
 return poly(l,c[1])+poly(r,c[2])+poly(t,c[0]);
}
const tri=c=>[lt(c,.08),dk(c,.2),dk(c,.08)];
const wp=(w,u,v)=>w==="L"?P(0,u,v):P(u,0,v);
const wpoly=(w,pts,fill,extra="")=>poly(pts.map(([u,v])=>wp(w,u,v)),fill,extra);
const shadowAt=(x,y,r=.8)=>{const c=P(x,y);return `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${r*20}" ry="${r*10}" fill="#0B1F33" opacity=".14"/>`;};
const HOMES={
 campus:{lw:["#E8E2D6","#DCD4C5"],rw:["#F3EEE5","#E6DFD2"],floor:["#C7B79F","#B4A386"],tex:"block",blanket:"#2F8F9D",frame:"#9AA6B2",view:"trees",label:"Your dorm room"},
 shared:{lw:["#DCE6D5","#CBD8C2"],rw:["#E9F0E2","#DCE6D3"],floor:["#C98E5B","#B27646"],tex:"plank",blanket:"#F2C230",frame:"#8C6A4F",view:"roofs",label:"Your room in a shared house"},
 own:{lw:["#F3E3CF","#E5CDB2"],rw:["#FBF0E2","#F1DFC8"],floor:["#D6A574","#C08C5A"],tex:"plank",blanket:"#FF7A59",frame:"#7A5230",view:"ocean",label:"Your studio apartment"},
 family:{lw:["#E7DDF0","#D8CBE6"],rw:["#F1E9F7","#E4D8EE"],floor:["#CDBBA6","#BCA891"],tex:"carpet",blanket:"#F49AC1",frame:"#B38B64",view:"street",label:"Your room at home"}
};
const WALL_SLOTS=[["L",2.5,6.4],["R",2.3,6.6],["L",8.0,6.8],["L",5.3,7.2],["R",9.15,6.6],["R",6.4,9.3]];
const FLOOR_SLOTS=[[0.9,0.9],[9.1,3.8],[0.9,3.0],[4.1,0.9],[9.1,6.4],[9.2,9.0],[4.6,9.3],[3.4,3.4]];
const DESK_SLOTS=[[8.3,1.0],[5.7,0.9],[7.0,0.7],[6.4,1.6]];
const WALL_ART={
 poster:(w,u,v,c)=>wpoly(w,[[u-1,v-1.5],[u+1,v-1.5],[u+1,v+1.5],[u-1,v+1.5]],"#fff")+wpoly(w,[[u-.85,v-1.35],[u+.85,v-1.35],[u+.85,v+1.35],[u-.85,v+1.35]],c)+wpoly(w,[[u-.85,v-1.35],[u+.85,v-1.35],[u+.85,v-.3],[u,v-.6],[u-.85,v-.1]],dk(c,.3))+(()=>{const q=wp(w,u,v+.5);return `<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#F2C230"/>`;})(),
 mirror:(w,u,v,c)=>{const ring=(r,f)=>wpoly(w,Array.from({length:24},(_,i)=>[u+Math.cos(i/24*6.283)*r,v+Math.sin(i/24*6.283)*r*1.0]),f);return ring(1.1,c)+ring(.9,"#D6EBF5")+wpoly(w,[[u-.5,v+.2],[u-.2,v+.6],[u+.4,v-.3],[u+.1,v-.6]],"#fff","opacity=\".6\"");},
 shelf:(w,u,v,c)=>{const x=w==="L";const sh=x?box(0,u-1.3,v-.9,.7,2.6,.18,tri(c)):box(u-1.3,0,v-.9,2.6,.7,.18,tri(c));const bk=(o,h,col)=>x?box(0,u+o,v-.72,.5,.38,h,tri(col)):box(u+o,0,v-.72,.38,.5,h,tri(col));return sh+bk(-1.1,1,"#2A6F9E")+bk(-.66,.8,"#FF7A59")+bk(-.22,1.1,"#F2C230")+(x?box(0,u+.5,v-.72,.5,.6,.5,tri("#C9472E")):box(u+.5,0,v-.72,.6,.5,.5,tri("#C9472E")))+(()=>{const q=wp(w,u+.8,v);return `<ellipse cx="${q[0]+(x?6:-6)}" cy="${q[1]-2}" rx="6" ry="9" fill="#3F8A5F"/>`;})();},
 lights:()=>"",curtains:()=>""
};
function stringLights(c){
 const seg=(w,a,b,z)=>{let s="",pts=[];for(let i=0;i<=12;i++){const u=a+(b-a)*i/12,sag=Math.sin(i/12*Math.PI)*.5;pts.push(wp(w,u,z-sag));}
  s=`<polyline points="${pt(pts)}" fill="none" stroke="#4A5466" stroke-width="1.2"/>`;pts.forEach((p,i)=>{if(i%2)s+=`<circle cx="${p[0]}" cy="${p[1]+3}" r="6" fill="${c}" opacity=".28"/><ellipse cx="${p[0]}" cy="${p[1]+3}" rx="2.2" ry="3" fill="${c}"/>`;});return s;};
 return seg("L",9.6,.3,9.4)+seg("R",.3,9.6,9.4);
}
function curtainsAt(c){
 const panel=(u0,u1)=>wpoly("R",[[u0,9],[u1,9],[u1+.1,4.1],[u0-.1,4.1]],c)+[0.25,0.5,0.75].map(f=>{const u=u0+(u1-u0)*f,a=wp("R",u,9),b=wp("R",u,4.2);return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${dk(c,.22)}" stroke-width="1.5"/>`;}).join("");
 const rod=[wp("R",3.9,9.2),wp("R",8.9,9.2)];
 return `<line x1="${rod[0][0]}" y1="${rod[0][1]}" x2="${rod[1][0]}" y2="${rod[1][1]}" stroke="#7A5230" stroke-width="3" stroke-linecap="round"/>`+panel(4.0,5.0)+panel(7.8,8.8);
}
const FLOOR_ART={
 plant:(x,y,c)=>{const b=P(x,y,1.1);return shadowAt(x,y,.7)+box(x-.45,y-.45,0,.9,.9,1.1,tri(c))+[[-0.6,26,-18],[0.1,30,6],[0.7,24,28],[-0.2,20,-40],[0.4,22,48]].map(([dx,h,a])=>`<ellipse cx="${b[0]+dx*14}" cy="${b[1]-h*.55}" rx="8" ry="${h*.55}" fill="${a%4?"#3F8A5F":"#2E6B4F"}" transform="rotate(${a} ${b[0]+dx*14} ${b[1]-h*.55})"/>`).join("");},
 beanbag:(x,y,c)=>{const b=P(x,y);return shadowAt(x,y,1.2)+`<path d="M${b[0]-26},${b[1]} C${b[0]-30},${b[1]-24} ${b[0]-14},${b[1]-40} ${b[0]},${b[1]-38} C${b[0]+16},${b[1]-38} ${b[0]+30},${b[1]-22} ${b[0]+26},${b[1]} C${b[0]+14},${b[1]+8} ${b[0]-14},${b[1]+8} ${b[0]-26},${b[1]} Z" fill="${c}"/><path d="M${b[0]-12},${b[1]-16} C${b[0]-6},${b[1]-22} ${b[0]+6},${b[1]-22} ${b[0]+12},${b[1]-16}" stroke="${dk(c,.22)}" stroke-width="2.5" fill="none"/><path d="M${b[0]-18},${b[1]-24} C${b[0]-14},${b[1]-32} ${b[0]-6},${b[1]-34} ${b[0]+2},${b[1]-34}" stroke="#fff" stroke-opacity=".3" stroke-width="4" fill="none" stroke-linecap="round"/>`;},
 floorlamp:(x,y,c)=>{const b=P(x,y),t=P(x,y,6);return shadowAt(x,y,.6)+`<circle cx="${t[0]}" cy="${t[1]+6}" r="44" fill="url(#LAMPGLOW)"/><ellipse cx="${b[0]}" cy="${b[1]}" rx="11" ry="5" fill="#4F6377"/><line x1="${b[0]}" y1="${b[1]}" x2="${t[0]}" y2="${t[1]}" stroke="#4F6377" stroke-width="3"/><path d="M${t[0]-10},${t[1]-14} L${t[0]+10},${t[1]-14} L${t[0]+15},${t[1]+4} L${t[0]-15},${t[1]+4} Z" fill="${c}"/><path d="M${t[0]},${t[1]-14} L${t[0]+10},${t[1]-14} L${t[0]+15},${t[1]+4} L${t[0]},${t[1]+4} Z" fill="#000" opacity=".1"/>`;},
 hamper:(x,y,c)=>shadowAt(x,y,.6)+box(x-.45,y-.45,0,.9,.9,1.6,tri(c))+(()=>{const t=P(x,y,1.6);return `<ellipse cx="${t[0]}" cy="${t[1]-3}" rx="11" ry="6" fill="#9FE0C8"/><ellipse cx="${t[0]+5}" cy="${t[1]-6}" rx="6" ry="4" fill="#F49AC1"/>`;})(),
 fridge:(x,y,c)=>shadowAt(x,y,.8)+box(x-.65,y-.65,0,1.3,1.3,2.6,tri(c))+(()=>{const a=P(x+.65,y-.2,2.2),b=P(x+.65,y-.2,1.4),e=P(x-.65,y+.65,1.9),f=P(x+.65,y+.65,1.9);return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#9DB2C7" stroke-width="3" stroke-linecap="round"/><line x1="${e[0]}" y1="${e[1]}" x2="${f[0]}" y2="${f[1]}" stroke="${dk(c,.25)}" stroke-width="1.5"/>`;})(),
 chair:(x,y,c)=>{const b=P(x,y,0),s=P(x,y,1.6);return shadowAt(x,y,.7)+`<line x1="${b[0]}" y1="${b[1]}" x2="${s[0]}" y2="${s[1]}" stroke="#4F6377" stroke-width="3"/><path d="M${b[0]-12},${b[1]+3} L${b[0]+12},${b[1]-3} M${b[0]-10},${b[1]-4} L${b[0]+10},${b[1]+4}" stroke="#4F6377" stroke-width="3" stroke-linecap="round"/>`+box(x-.55,y-.55,1.6,1.1,1.1,.3,tri(c))+box(x-.6,y-.55,1.9,.2,1.1,1.6,tri(c));},
 guitar:(x,y,c)=>{const b=P(x,y,.6);return shadowAt(x,y,.6)+`<g transform="rotate(-12 ${b[0]} ${b[1]})"><rect x="${b[0]-2.5}" y="${b[1]-62}" width="5" height="44" rx="2" fill="#7A5230"/><rect x="${b[0]-4}" y="${b[1]-66}" width="8" height="8" rx="2" fill="#4A3524"/><circle cx="${b[0]}" cy="${b[1]-14}" r="10" fill="${c}"/><circle cx="${b[0]}" cy="${b[1]}" r="12" fill="${c}"/><circle cx="${b[0]}" cy="${b[1]-12}" r="3.6" fill="#3A2A1C"/><circle cx="${b[0]+4}" cy="${b[1]+3}" r="12" fill="#000" opacity=".1"/></g>`;},
 rug:()=>""
};
const DESK_ART={
 desklamp:(x,y,c)=>{const b=P(x,y,3.2),t=P(x-.2,y,4.9);return `<circle cx="${t[0]}" cy="${t[1]+10}" r="40" fill="url(#LAMPGLOW)"/><ellipse cx="${b[0]}" cy="${b[1]}" rx="9" ry="4" fill="#4F6377"/><path d="M${b[0]},${b[1]} L${b[0]-6},${b[1]-12} L${t[0]},${t[1]}" stroke="#4F6377" stroke-width="2.5" fill="none"/><path d="M${t[0]-8},${t[1]-3} L${t[0]+6},${t[1]-6} L${t[0]+8},${t[1]+6} L${t[0]-6},${t[1]+8} Z" fill="${c}"/>`;},
 succulent:(x,y,c)=>box(x-.3,y-.3,3.2,.6,.6,.55,tri(c))+(()=>{const t=P(x,y,3.75);return [-6,0,6].map((d,i)=>`<ellipse cx="${t[0]+d}" cy="${t[1]-4}" rx="3.5" ry="7" fill="${i===1?"#6FB383":"#7DBF8E"}" transform="rotate(${d*5} ${t[0]+d} ${t[1]})"/>`).join("");})(),
 candle:(x,y,c)=>box(x-.3,y-.3,3.2,.6,.6,.7,tri(c))+(()=>{const t=P(x,y,3.9);return `<circle cx="${t[0]}" cy="${t[1]-6}" r="18" fill="url(#LAMPGLOW)"/><path d="M${t[0]},${t[1]-12} C${t[0]+4},${t[1]-7} ${t[0]+3},${t[1]-3} ${t[0]},${t[1]-3} C${t[0]-3},${t[1]-3} ${t[0]-4},${t[1]-7} ${t[0]},${t[1]-12} Z" fill="#FFB347"/>`;})(),
 record:(x,y,c)=>box(x-.8,y-.6,3.2,1.6,1.2,.35,tri(c))+(()=>{const t=P(x,y,3.56);return `<ellipse cx="${t[0]}" cy="${t[1]}" rx="15" ry="7.5" fill="#1E2230"/><ellipse cx="${t[0]}" cy="${t[1]}" rx="4" ry="2" fill="#FF7A59"/>`;})(),
 monitor:(x,y,c)=>{const b=P(x,y,3.2);return `<rect x="${b[0]-3}" y="${b[1]-16}" width="6" height="16" fill="#4F6377"/><ellipse cx="${b[0]}" cy="${b[1]}" rx="10" ry="4" fill="#4F6377"/>`+poly([P(x-1,y-.1,4.4),P(x+1,y-.1,4.4),P(x+1,y-.1,5.9),P(x-1,y-.1,5.9)],c)+poly([P(x-.88,y-.05,4.52),P(x+.88,y-.05,4.52),P(x+.88,y-.05,5.78),P(x-.88,y-.05,5.78)],"#8EC1F0");},
 speaker:(x,y,c)=>box(x-.3,y-.3,3.2,.6,.6,1.1,tri(c))+(()=>{const t=P(x+.3,y+.05,3.7);return `<ellipse cx="${t[0]}" cy="${t[1]}" rx="3.5" ry="5" fill="${dk(c,.4)}"/>`;})(),
 coffee:(x,y,c)=>box(x-.35,y-.35,3.2,.7,.7,1.2,tri(c))+(()=>{const t=P(x+.1,y+.35,3.5);return `<rect x="${t[0]-5}" y="${t[1]-8}" width="10" height="9" rx="2" fill="#6B4226" opacity=".85"/>`;})()
};
function windowView(view,car){
 const W=[P(4.6,0,4.6),P(8.2,0,4.6),P(8.2,0,8.6),P(4.6,0,8.6)];
 let s=`<polygon points="${pt(W)}" fill="url(#SKY)"/>`;
 const at=(u,v)=>P(u,0,v);
 if(view==="trees")s+=[[5.2,2.6],[6.1,3.4],[7.2,2.9],[7.9,2.2],[5.7,1.8]].map(([u,h])=>poly([at(u-.4,4.6),at(u+.4,4.6),at(u,4.6+h)],"#2E5B46")).join("");
 if(view==="roofs")s+=poly([at(4.6,4.6),at(8.2,4.6),at(8.2,5.6),at(7.4,6.4),at(6.6,5.6),at(6.0,6.1),at(5.2,5.4),at(4.6,5.8)],"#B07A5A")+poly([at(6.8,5.2),at(7.1,5.2),at(7.1,5.9),at(6.8,5.9)],"#FFE08A");
 if(view==="ocean")s+=poly([at(4.6,4.6),at(8.2,4.6),at(8.2,6.0),at(4.6,6.0)],"#4E8FB5")+poly([at(4.6,5.8),at(8.2,5.8),at(8.2,6.0),at(4.6,6.0)],"#fff","opacity=\".5\"")+poly([at(4.6,4.6),at(5.8,4.6),at(5.4,5.1),at(4.6,5.3)],"#D8C08F");
 if(view==="street")s+=poly([at(5.0,4.6),at(6.6,4.6),at(6.6,6.0),at(5.8,6.8),at(5.0,6.0)],"#E8D6C0")+poly([at(5.6,4.6),at(6.0,4.6),at(6.0,5.4),at(5.6,5.4)],"#8C6A4F")+poly([at(7.0,4.6),at(7.4,4.6),at(7.2,7.6)],"#3F8A5F");
 if(car){const a=at(6.8,4.75);s+=`<g transform="translate(${a[0]-14} ${a[1]-20}) scale(.28) skewY(26)">${carSide({art:car.art||"sedan",color:car.color})}</g>`;}
 return s;
}
function room(o={}){
 const H=HOMES[o.home]||HOMES.campus;
 const items=(o.items||[]).slice();
 const L=WALL_SLOTS.slice(),F=FLOOR_SLOTS.slice(),Dk=DESK_SLOTS.slice();
 const defs=`<defs><linearGradient id="LWG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${H.lw[0]}"/><stop offset="1" stop-color="${H.lw[1]}"/></linearGradient>
 <linearGradient id="RWG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${H.rw[0]}"/><stop offset="1" stop-color="${H.rw[1]}"/></linearGradient>
 <linearGradient id="FLG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${H.floor[0]}"/><stop offset="1" stop-color="${H.floor[1]}"/></linearGradient>
 <linearGradient id="SKY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC9A3"/><stop offset=".6" stop-color="#FFE3C4"/><stop offset="1" stop-color="#E9F1F4"/></linearGradient>
 <linearGradient id="BEAM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE6B0" stop-opacity=".5"/><stop offset="1" stop-color="#FFE6B0" stop-opacity="0"/></linearGradient>
 <radialGradient id="LAMPGLOW" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE08A" stop-opacity=".6"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient>
 <clipPath id="WCLIP"><polygon points="${pt([P(4.6,0,4.6),P(8.2,0,4.6),P(8.2,0,8.6),P(4.6,0,8.6)])}"/></clipPath></defs>`;
 /* walls and floor */
 let s=poly([P(0,0),P(0,10),P(0,10,10),P(0,0,10)],"url(#LWG)")+poly([P(0,0),P(10,0),P(10,0,10),P(0,0,10)],"url(#RWG)")+poly([P(0,0),P(10,0),P(10,10),P(0,10)],"url(#FLG)");
 const line=(a,b,st,w=1.2,op=.35)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${st}" stroke-opacity="${op}" stroke-width="${w}"/>`;
 if(H.tex==="plank")for(let i=1;i<10;i++)s+=line(P(i,0),P(i,10),dk(H.floor[1],.15));
 if(H.tex==="block"){for(let i=1;i<10;i++){s+=line(P(i,0),P(i,10),dk(H.floor[1],.1),1,.25)+line(P(0,i),P(10,i),dk(H.floor[1],.1),1,.25);}for(let z=1;z<10;z+=1.1){s+=line(P(0,0,z),P(0,10,z),"#B9AE9C",1,.35)+line(P(0,0,z),P(10,0,z),"#B9AE9C",1,.3);}}
 if(o.home==="family")for(let u=.6;u<10;u+=1.2)s+=line(P(0,u,0),P(0,u,10),"#fff",3,.35);
 s+=line(P(0,0),P(0,0,10),dk(H.lw[1],.1),2,.6);
 /* baseboards */
 s+=poly([P(0,0,0),P(0,10,0),P(0,10,.35),P(0,0,.35)],"#fff","opacity=\".7\"")+poly([P(0,0,0),P(10,0,0),P(10,0,.35),P(0,0,.35)],"#fff","opacity=\".8\"");
 /* window */
 const win=[P(4.6,0,4.6),P(8.2,0,4.6),P(8.2,0,8.6),P(4.6,0,8.6)];
 s+=`<g clip-path="url(#WCLIP)">${windowView(H.view,o.car)}</g><polygon points="${pt(win)}" fill="none" stroke="#fff" stroke-width="4"/>`+line(P(6.4,0,4.6),P(6.4,0,8.6),"#fff",3,1)+box(4.4,0,4.3,4,0.5,0.3,["#fff","#E9DCCB","#F5EBDD"]);
 s+=poly([P(4.6,0,4.6),P(8.2,0,4.6),P(9.6,5.6,0),P(5.2,7.8,0)],"url(#BEAM)");
 /* wall items */
 const placed={wall:[],floor:[],desk:[]};items.forEach(i=>{(placed[i.slot]||placed.floor).push(i);});
 let hasLights=null,hasCurt=null;
 placed.wall.forEach(i=>{if(i.art==="lights"){hasLights=i;return;}if(i.art==="curtains"){hasCurt=i;return;}const a=L.shift();if(a&&WALL_ART[i.art])s+=WALL_ART[i.art](a[0],a[1],a[2],i.color);});
 if(hasCurt)s+=curtainsAt(hasCurt.color);
 if(hasLights)s+=stringLights(hasLights.color);
 /* rug */
 const rug=placed.floor.find(i=>i.art==="rug");
 if(rug){s+=poly([P(3.6,4),P(8.6,4),P(8.6,8.8),P(3.6,8.8)],rug.color)+poly([P(4,4.4),P(8.2,4.4),P(8.2,8.4),P(4,8.4)],"none",`stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-dasharray="5 6"`)+poly([P(5.4,5.6),P(6.8,5.6),P(6.8,7.2),P(5.4,7.2)],dk(rug.color,.18));}
 /* depth-sorted 3D objects */
 const obj=[];
 obj.push({d:8.8,s:box(0,4.2,0,3.4,5.8,1.2,tri(H.frame))+box(0.1,4.3,1.2,3.2,5.6,0.7,["#F7F4EE","#E2DBCF","#ECE6DB"])+box(0.1,6.4,1.9,3.2,3.5,0.25,tri(H.blanket))+box(0.4,4.5,1.9,2.4,1.5,0.5,["#FFFFFF","#E8E2D8","#F1ECE3"])+box(0,4.2,0,.3,5.8,2.6,tri(H.frame))});
 let deskS=box(5,0,0,4.2,2.2,3.2,["#C9A27A","#A27C57","#B38B64"]);
 const dItems=placed.desk.map(i=>{let a=Dk.shift();if(i.art==="monitor"){const k=Dk.indexOf(DESK_SLOTS[2]);if(a!==DESK_SLOTS[2]&&k>=0){Dk.splice(k,1,a);a=DESK_SLOTS[2];}}return a&&DESK_ART[i.art]?{d:a[0]+a[1],s:DESK_ART[i.art](a[0],a[1],i.color)}:null;}).filter(Boolean).sort((p,q)=>p.d-q.d);
 if(!placed.desk.length)deskS+=box(5.6,.5,3.2,1.2,.8,.3,tri("#2A6F9E"))+box(5.7,.55,3.5,1.0,.7,.25,tri("#F2C230"));
 obj.push({d:8.2,s:deskS+dItems.map(x=>x.s).join("")});
 placed.floor.filter(i=>i.art!=="rug").forEach(i=>{let a;if(i.art==="chair")a=[7.1,3.0];else if((i.art==="fridge"||i.art==="hamper")&&F.some(f=>f[0]===4.1))a=F.splice(F.findIndex(f=>f[0]===4.1),1)[0];else a=F.shift();if(a&&FLOOR_ART[i.art])obj.push({d:a[0]+a[1],s:FLOOR_ART[i.art](a[0],a[1],i.color)});});
 const sl=P(5.9,6.1);
 obj.push({d:12,s:`<g transform="translate(${sl[0]-70} ${sl[1]-94}) scale(.5)">${slug({look:o.look,wear:o.wear,w:280})}</g>`});
 s+=obj.sort((a,b)=>a.d-b.d).map(x=>x.s).join("");
 const ids=uid("r");
 return `<svg viewBox="0 8 360 284" class="room" role="img" aria-label="${esc(H.label)}">${(defs+s).replace(/\b(LWG|RWG|FLG|SKY|BEAM|LAMPGLOW|WCLIP)\b/g,"$1"+ids)}</svg>`;
}

/* ============================== SLUG HEAD (avatar) ============================== */
function head(o={}){const full=slug({look:o.look,wear:o.wear,label:o.label||"Your slug"});return full.replace(/viewBox="-12 -8 280 204"/,'viewBox="148 10 124 134"').replace('class="slug"','class="slug sh-head"');}

/* ============================== STOREFRONTS ============================== */
const ic=(art,c,x,y,w)=>`<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 100 100">${(ICONS[art]||(()=>""))(c)}</svg>`;
function awning(x,w,y,c,n=8){const sw=w/n;let s="";for(let i=0;i<n;i++)s+=`<path d="M${x+i*sw},${y} h${sw} v14 a${sw/2},${sw/2.4} 0 0 1 ${-sw},0 Z" fill="${i%2?"#FFFFFF":c}"/>`;return `<rect x="${x-3}" y="${y-4}" width="${w+6}" height="6" rx="2" fill="${dk(c,.25)}"/>`+s;}
function facade(wall,trim,aw,display,opt={}){
 return `<rect x="0" y="104" width="160" height="16" fill="#D9D3C7"/><rect x="0" y="104" width="160" height="2" fill="#C4BCAE"/>
 <rect x="8" y="${opt.top||14}" width="144" height="${92-(opt.top||14)}" fill="${wall}"/>${opt.roof||`<rect x="4" y="${(opt.top||14)-6}" width="152" height="8" rx="2" fill="${trim}"/>`}
 ${opt.siding?Array.from({length:7},(_,i)=>`<rect x="8" y="${(opt.top||14)+6+i*11}" width="144" height="1.5" fill="${dk(wall,.08)}"/>`).join(""):""}
 <rect x="16" y="46" width="86" height="54" rx="3" fill="${trim}"/><rect x="20" y="50" width="78" height="46" rx="2" fill="#DDEEF5"/><path d="M20,50 L44,50 L28,96 L20,96 Z" fill="#fff" opacity=".45"/>
 ${display}
 <rect x="110" y="50" width="34" height="54" rx="3" fill="${trim}"/><rect x="114" y="54" width="26" height="50" rx="2" fill="${dk(wall,.28)}"/><rect x="117" y="57" width="20" height="20" rx="2" fill="#DDEEF5" opacity=".8"/><circle cx="134" cy="82" r="2" fill="#F2C230"/>
 ${awning(14,90,38,aw)}`;
}
function storefront(k){
 const st=D.STORES[k]||{},c=st.color||"#888",P=D.PAL;let b="";
 const pot=(x)=>`<path d="M${x},96 l3,8 h10 l3,-8 Z" fill="#C4663A"/><ellipse cx="${x+8}" cy="90" rx="9" ry="8" fill="#3F8A5F"/>`;
 switch(k){
  case "campus":b=facade("#E9EEF4","#003C6C","#003C6C",ic("hoodie","#003C6C",22,54,40)+ic("cap",P.gold,60,62,34),{})+`<rect x="40" y="18" width="80" height="14" rx="3" fill="#FDC700"/><rect x="46" y="23" width="68" height="4" rx="2" fill="#003C6C" opacity=".85"/>`;break;
  case "thrift":b=facade("#F3E6D2","#7A5230",c,ic("cardigan",P.mustard,22,56,38)+ic("record","#7A5230",58,64,36),{siding:true})+`<path d="M48,14 h64 l-6,14 h-52 Z" fill="${c}"/><rect x="58" y="19" width="44" height="3.5" rx="1.75" fill="#fff" opacity=".9"/>`+pot(146);break;
  case "dropzy":b=`<rect x="0" y="0" width="160" height="120" fill="#FCE9F1"/><rect x="48" y="6" width="64" height="110" rx="12" fill="#2B2F45"/><rect x="53" y="16" width="54" height="92" rx="4" fill="#fff"/>
   <rect x="57" y="20" width="46" height="12" rx="3" fill="#F49AC1"/><rect x="61" y="24" width="20" height="4" rx="2" fill="#fff"/>${ic("crop",P.pink,57,36,22)}${ic("shades",P.sky,81,36,22)}${ic("bucket",P.lilac,57,60,22)}${ic("mesh","#2B2F45",81,60,22)}
   <rect x="57" y="86" width="46" height="16" rx="4" fill="#D9473B"/><rect x="62" y="92" width="36" height="4" rx="2" fill="#fff"/><circle cx="104" cy="16" r="7" fill="#D9473B"/><rect x="101" y="15" width="6" height="2" fill="#fff"/>`;break;
  case "fogline":b=`<path d="M0,40 L30,12 L52,30 L74,6 L108,34 L130,16 L160,38 L160,104 L0,104 Z" fill="#CFE0D6"/>`+facade("#E7DCC8","#2E4A3A","#2E6B4F",ic("rain",P.forest,22,56,38)+ic("fleece",P.cream,58,60,36),{top:24,siding:true,roof:`<path d="M2,26 L80,8 L158,26 Z" fill="#2E4A3A"/>`});break;
  case "kelp":b=facade("#F2EBF8","#5E4790","#B9A3E3",ic("blazer",P.navy,24,56,36)+ic("minibag",P.pink,60,64,32),{})+`<circle cx="80" cy="24" r="9" fill="#fff" stroke="#5E4790" stroke-width="2"/><path d="M80,18 C76,22 76,28 80,30 C84,28 84,22 80,18 Z" fill="#3F8A5F"/>`+pot(146);break;
  case "nest":b=facade("#FBEDE6","#A86B52","#F0A58C",ic("floorlamp","#F0A58C",22,52,40)+ic("plant",P.coral,58,58,38),{})+`<rect x="44" y="18" width="72" height="12" rx="6" fill="#A86B52"/><circle cx="54" cy="24" r="3" fill="#FFE08A"/><circle cx="80" cy="24" r="3" fill="#FFE08A"/><circle cx="106" cy="24" r="3" fill="#FFE08A"/>`;break;
  case "market":b=`<rect x="0" y="0" width="160" height="104" fill="#E6EEF4"/><path d="M14,104 V40 h132 v64" fill="none" stroke="#9AA6B2" stroke-width="3"/>
   <path d="M8,40 L80,16 L152,40 Z" fill="#4C78A8"/><path d="M8,40 L80,16 L80,40 Z" fill="#fff" opacity=".18"/><rect x="22" y="74" width="116" height="6" rx="2" fill="#B07A4A"/><path d="M30,80 v24 M130,80 v24" stroke="#8C6A4F" stroke-width="4"/>
   ${ic("guitar","#C4663A",20,26,48)}${ic("fridge","#C9D6E2",62,38,38)}${ic("record","#7A5230",96,44,36)}<path d="M104,56 l10,0 l4,6 l-4,6 l-10,0 Z" fill="#F2C230"/>`+`<rect x="0" y="104" width="160" height="16" fill="#D9D3C7"/>`;break;
  case "tech":b=facade("#E3E7EE","#2B2F45","#2B2F45",ic("laptop","#4F6377",20,54,42)+ic("earbuds","#F4F4F0",62,60,34),{})+`<rect x="40" y="16" width="80" height="14" rx="3" fill="#2B2F45"/><rect x="48" y="21" width="64" height="4" rx="2" fill="#8EC1F0"/>`;break;
  case "treats":b=`<rect x="0" y="0" width="160" height="104" fill="#FFF1E6"/><rect x="0" y="104" width="160" height="16" fill="#D9D3C7"/>
   <rect x="14" y="30" width="122" height="64" rx="10" fill="#FF7A59"/><rect x="136" y="56" width="18" height="38" rx="5" fill="#E4583A"/><rect x="26" y="40" width="84" height="32" rx="4" fill="#FFE9C9"/>
   ${awning(24,88,30,"#FF7A59",7)}${ic("boba",null,28,38,34)}${ic("icecream",P.pink,58,40,30)}${ic("burrito",null,82,42,30)}
   <circle cx="40" cy="98" r="10" fill="#2B2F45"/><circle cx="40" cy="98" r="4" fill="#C9CED6"/><circle cx="118" cy="98" r="10" fill="#2B2F45"/><circle cx="118" cy="98" r="4" fill="#C9CED6"/>`;break;
  case "wheels":b=`<rect x="0" y="0" width="160" height="104" fill="#EEF3F6"/><rect x="0" y="104" width="160" height="16" fill="#D9D3C7"/><path d="M0,14 Q40,26 80,14 Q120,26 160,14" fill="none" stroke="#9AA6B2" stroke-width="1.5"/>
   ${[10,30,50,70,90,110,130,150].map((x,i)=>`<path d="M${x-6},${15+Math.sin(i)*2} l6,12 l6,-12 Z" fill="${["#D9473B","#F2C230","#4C78A8"][i%3]}"/>`).join("")}
   <svg x="8" y="38" width="96" height="77" viewBox="0 0 100 80">${carSide({art:"hatch",color:"#D9473B"})}</svg>${ic("bike","#2E6B4F",104,56,50)}`;break;
 }
 return `<svg viewBox="0 0 160 120" aria-hidden="true" class="sh-front">${b}</svg>`;
}

/* ============================== UI ICONS (dock) ============================== */
const UI_ICONS={
 life:`<path d="M6,7 C10,5 14,5 16,8 C18,5 22,5 26,7 V25 C22,23 18,23 16,26 C14,23 10,23 6,25 Z" fill="#FFF3C7"/><path d="M16,8 V26" stroke="currentColor" stroke-width="2"/><path d="M6,7 C10,5 14,5 16,8 C18,5 22,5 26,7 V25 C22,23 18,23 16,26 C14,23 10,23 6,25 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9,12 h4 M9,16 h4 M19,12 h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
 school:`<path d="M3,12 L16,6 L29,12 L16,18 Z" fill="#FDC700" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9,15 V21 C12,24 20,24 23,21 V15" fill="none" stroke="currentColor" stroke-width="2"/><path d="M27,13 V20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
 money:`<rect x="4" y="9" width="24" height="16" rx="3" fill="#BFEBD3" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="17" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8,6 h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
 people:`<circle cx="11" cy="11" r="4" fill="#F49AA0" stroke="currentColor" stroke-width="2"/><circle cx="22" cy="12" r="3.4" fill="#CFE6FF" stroke="currentColor" stroke-width="2"/><path d="M4,26 C4,19 18,19 18,26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M17,21 C19,18 28,18 28,25" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
 do:`<rect x="5" y="7" width="22" height="20" rx="3" fill="#FFF3C7" stroke="currentColor" stroke-width="2"/><path d="M5,13 H27 M11,4 V9 M21,4 V9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M11,19 l3,3 l6,-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
 shop:`<path d="M7,11 H25 L23,27 H9 Z" fill="#F49AC1" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12,14 V9 C12,4 20,4 20,9 V14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
 board:`<path d="M10,5 H22 V12 C22,16 19,18 16,18 C13,18 10,16 10,12 Z" fill="#FDC700" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16,18 V23 M11,27 H21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`
};
const uiIcon=k=>`<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">${UI_ICONS[k]||""}</svg>`;

window.SHOPART={slug,icon,room,storeArt,car,shade,HOMES,head,storefront,uiIcon};
})();
