/* Slug College art: icons for the Dec 2026 clothing line (bottoms, shoes, sweatshirts),
   UCSC prints on campus store items, and food from real Santa Cruz places.
   Same rules as items.js: 100 x 100, lit from the upper left, contact shadow at y=91. */
(function(){
const SA=window.__SA,{clip,grain,contact}=SA;
const ground=(rx=30,o=1)=>contact(50,91,rx,5,o);
const tone=(path,o={})=>`<path d="${path}" class="f-m"/>`+clip(path,`<rect x="${o.sx||53}" y="-10" width="80" height="120" class="f-s" opacity="${o.so||.7}"/><path d="M-10,40 C20,32 30,20 44,-10 L-10,-10 Z" class="f-l" opacity=".7"/>${o.tex||""}${grain(.9)}`);
const hanger=`<path d="M50,19 C50,12 56,12 56,7.5 C56,3 49.5,2.5 48,6" stroke="#8C8F96" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M20,27 L50,17 L80,27" stroke="#B98A5A" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;
const LONG="M38,19 L50,23 L62,19 L80,27 C84,29 86,33 87,38 L92,74 L80,77 L74,47 L74,90 L26,90 L26,47 L20,77 L8,74 L13,38 C14,33 16,29 20,27 Z";
const TEE="M38,19 L50,23 L62,19 L80,27 L90,44 L76,51 L73,46 L73,88 L27,88 L27,46 L24,51 L10,44 L20,27 Z";
const ribs=`<path d="M8,74 L20,77 L19.4,81 L7.4,78 Z M92,74 L80,77 L80.6,81 L92.6,78 Z" class="f-s"/><rect x="26" y="85" width="48" height="5" class="f-s"/>`;
const PRINT={
 ucsc:(y=52)=>`<text x="50" y="${y}" font-family="Fraunces,Georgia,serif" font-size="13" font-weight="800" fill="#FDC700" text-anchor="middle">UCSC</text>`,
 slugs:(y=52)=>`<text x="50" y="${y}" font-family="Fraunces,Georgia,serif" font-size="12" font-style="italic" font-weight="800" fill="#FDC700" text-anchor="middle">Slugs</text>`,
 slug:(y=52)=>`<g transform="translate(50 ${y-4})"><path d="M-14,6 C-6,4 0,-2 5,-7 C9,-11 14,-11 16,-5 C18,1 14,6 7,7 Z" fill="#FDC700"/><path d="M9,-9 l-2,-6 M14,-9 l1,-6" stroke="#FDC700" stroke-width="1.6" stroke-linecap="round"/></g>`,
 seal:(y=52)=>`<g transform="translate(50 ${y-4})"><circle r="10" fill="none" stroke="#FDC700" stroke-width="1.6"/><circle r="6.6" fill="none" stroke="#FDC700" stroke-width=".9"/></g>`
};
const printOf=id=>{const D=window.SHOPDATA,i=id&&D&&D.item(id);return i&&i.print&&PRINT[i.print]?PRINT[i.print]:null;};
const legs=(end=90,flare=0)=>`M28,14 L72,14 L${76+flare},${end} L55,${end} L50,40 L45,${end} L${24-flare},${end} Z`;
const waistband=`<rect x="27" y="12" width="46" height="7" class="f-s"/><path d="M50,19 L50,32" class="s-d" stroke-width="1.4"/>`;
const shoeIcon=(k)=>{const up={sneaker:"M14,72 L14,58 C18,48 34,46 44,52 C56,58 72,60 84,66 C88,68 88,72 86,74 L14,74 Z",runner:"M14,72 L16,56 C22,46 36,48 46,54 C58,60 72,60 86,68 L86,74 L14,74 Z",boot:"M18,74 L18,30 C22,26 44,26 48,30 L50,56 C62,58 76,62 82,68 L82,74 Z",loafer:"M12,74 L14,62 C28,56 52,56 66,60 C78,63 86,66 86,70 L86,74 Z",slide:"M18,70 C26,54 66,52 78,68 L76,72 L20,72 Z",platform:"M14,64 L14,52 C18,42 34,40 44,46 C56,52 72,54 84,60 C88,62 88,66 86,66 L14,66 Z"}[k];
 const sole=k==="boot"||k==="loafer"?"#3A2A22":"#F4F1EA",sy=k==="platform"?66:74,sh=k==="platform"?14:k==="slide"?4:7;
 return ground(36)+`<rect x="10" y="${sy}" width="80" height="${sh}" rx="3" fill="${sole}"/><rect x="10" y="${sy+sh-2}" width="80" height="2" fill="#2A2540" opacity=".2"/>`+tone(up)+
  (k==="sneaker"||k==="platform"?[0,1,2,3].map(i=>`<path d="M${26+i*6},${(k==="platform"?44:52)+i*1.6} l5,4" stroke="#F4F1EA" stroke-width="2.2" stroke-linecap="round"/>`).join(""):"")+
  (k==="runner"?`<path d="M24,66 L50,58 L66,68" stroke="#F4F1EA" stroke-width="3" fill="none"/>`:"")+(k==="boot"?`<path d="M18,40 L48,40" class="s-s" stroke-width="3"/>`:"")+(k==="loafer"?`<path d="M40,60 L60,61" class="s-d" stroke-width="3"/>`:"");};
const MORE={
 zip:(id)=>hanger+tone(LONG)+`<path d="M37,19 C36,10 64,10 63,19 C60,28 40,28 37,19 Z" class="f-s"/><path d="M50,24 L50,90" stroke="#C9CED6" stroke-width="2.4"/><rect x="48" y="28" width="4" height="7" rx="1.4" fill="#C9CED6"/>${ribs}`+(printOf(id)?printOf(id)(50).replace('x="50"','x="62"').replace('font-size="13"','font-size="8"'):""),
 crew:(id)=>hanger+tone(LONG)+`<path d="M38,19 C42,28 58,28 62,19" class="s-s" stroke-width="4.6" fill="none"/>${ribs}`+(printOf(id)||PRINT.ucsc)(56),
 jersey:(id)=>hanger+tone(TEE)+`<rect x="27" y="66" width="46" height="7" fill="#FDC700"/><path d="M38,19 C42,28 58,28 62,19" class="s-d" stroke-width="3" fill="none"/>`+PRINT.ucsc(52),
 jeans:()=>ground(26)+tone(legs())+waistband+`<path d="M30,20 C36,30 42,30 46,24 M70,20 C64,30 58,30 54,24" stroke="#E8A23A" stroke-width="1.2" fill="none"/><path d="M24,84 L45,84 M55,84 L76,84" stroke="#E8A23A" stroke-width="1.2" stroke-dasharray="2.4 2"/>`,
 pants:()=>ground(26)+tone(legs())+waistband,
 cargo:()=>ground(26)+tone(legs())+waistband+`<rect x="26" y="50" width="14" height="14" rx="2" class="f-s"/><rect x="60" y="50" width="14" height="14" rx="2" class="f-s"/>`,
 joggers:()=>ground(26)+tone(legs(86))+`<rect x="27" y="12" width="46" height="8" class="f-s"/><path d="M47,20 l-1,10 M53,20 l1,10" stroke="#F2E8D8" stroke-width="1.6"/><rect x="24" y="84" width="21" height="6" class="f-s"/><rect x="55" y="84" width="21" height="6" class="f-s"/>`,
 trousers:()=>ground(28)+tone(legs(90,3))+`<rect x="27" y="12" width="46" height="6" class="f-d"/><path d="M36,22 L34,88 M64,22 L66,88" class="s-l" stroke-width="1" opacity=".8"/>`,
 shorts:()=>ground(26)+tone(legs(58))+waistband,
 runshorts:()=>ground(26)+tone("M28,14 L72,14 L76,54 L55,50 L50,36 L45,50 L24,54 Z")+`<rect x="27" y="12" width="46" height="7" class="f-s"/><path d="M24,54 L45,50 M55,50 L76,54" stroke="#fff" stroke-width="2.4"/>`,
 skirt:()=>ground(30)+tone("M32,16 L68,16 L82,70 L18,70 Z")+`<rect x="31" y="13" width="38" height="6" class="f-s"/>${[36,46,56,64].map(x=>`<path d="M${x},20 L${x+(x-50)*.5},70" class="s-s" stroke-width="1.6" opacity=".6"/>`).join("")}`,
 sneakers:()=>shoeIcon("sneaker"),runners:()=>shoeIcon("runner"),boots:()=>shoeIcon("boot"),loafers:()=>shoeIcon("loafer"),slides:()=>shoeIcon("slide"),platforms:()=>shoeIcon("platform"),
 /* food from real places (generic drawings, no logos) */
 slice:()=>ground(30)+`<path d="M14,34 C38,22 62,22 86,34 L52,90 Z" fill="#E8B04A"/><path d="M14,34 C38,22 62,22 86,34 L82,40 C60,30 40,30 18,40 Z" fill="#C98A3A"/><path d="M20,40 C40,32 60,32 80,40 L52,86 Z" fill="#F6D27A"/>${[[40,46],[58,48],[50,62],[46,74]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#C9463A"/><circle cx="${x-1.4}" cy="${y-1.4}" r="1.4" fill="#fff" opacity=".4"/>`).join("")}`,
 pizza:()=>ground(38)+`<circle cx="50" cy="56" r="36" fill="#C98A3A"/><circle cx="50" cy="56" r="31" fill="#F6D27A"/>${[0,1,2,3,4,5].map(i=>`<path d="M50,56 L${50+31*Math.cos(i*Math.PI/3)},${56+31*Math.sin(i*Math.PI/3)}" stroke="#C98A3A" stroke-width="1.4"/>`).join("")}`,
 taco:()=>ground(34)+`<path d="M12,76 C12,40 88,40 88,76 Z" fill="#E8C46A"/><path d="M18,74 C20,50 80,50 82,74" fill="#5E8C3A"/><path d="M22,72 C26,56 74,56 78,72" fill="#8A4A2A"/>${[[36,60],[50,56],[64,60]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#F4F1EA"/>`).join("")}<path d="M12,76 C12,40 88,40 88,76" fill="none" stroke="#C99A3A" stroke-width="4"/>`,
 croissant:()=>ground(34)+`<path d="M12,66 C14,40 86,40 88,66 C80,76 20,76 12,66 Z" fill="#D9973A"/>${[30,44,56,70].map(x=>`<path d="M${x},46 C${x-4},56 ${x-2},66 ${x},72" stroke="#A8692A" stroke-width="2.4" fill="none"/>`).join("")}<path d="M22,52 C36,44 60,44 76,50" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none"/>`,
 drip:()=>ground(26)+`<path d="M28,30 L72,30 L66,88 L34,88 Z" fill="#F4EEE4"/><path d="M28,46 L71,46 L69,66 L31,66 Z" fill="#8A6A4F"/><rect x="24" y="24" width="52" height="9" rx="4" fill="#2B2F45"/><path d="M40,18 C36,12 44,8 40,2" stroke="#C9CED6" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
 books:()=>ground(34)+`<rect x="18" y="58" width="64" height="12" rx="2" fill="#22677A"/><rect x="22" y="46" width="58" height="12" rx="2" fill="#C4663A"/><rect x="16" y="70" width="68" height="14" rx="2" class="f-m"/><path d="M20,64 L78,64 M24,52 L76,52" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/>`
};
function install(){if(!SA.ICONS)return setTimeout(install,0);Object.assign(SA.ICONS,MORE);
 /* UCSC prints on the existing hoodie, tee and cap icons for campus store items */
 for(const k of ["hoodie","tee","cap","beanie","bucket"]){const f=SA.ICONS[k];if(!f||f.__p)continue;const g=id=>{const p=printOf(id);return f(id)+(p?p(k==="tee"||k==="hoodie"?56:k==="cap"?46:50).replace('font-size="13"',k==="tee"||k==="hoodie"?'font-size="13"':'font-size="9"'):"");};g.__p=1;SA.ICONS[k]=g;}}
install();
SA.PRINTS=PRINT;
})();
