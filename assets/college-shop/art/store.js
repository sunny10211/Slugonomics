/* Slug College art, part 5 of 6: storefronts.
   Each storefront is 160 x 120 and shares one sidewalk line (y=104) and one roof line, so facades can
   stand edge to edge like a real block of Pacific Ave. Light comes from the upper left, so awnings throw
   a soft shadow down the wall. Signs use the game's two typefaces with a treatment per brand.
   The two app stores (Dropzy, Circuit Shack) are phone screens, because that's where you meet them. */
(function(){
const SA=window.__SA,{uid,esc,clip,grain,contact,layer,styled,rim,dk,lt,mix}=SA;
const ic=(art,c,x,y,w,id)=>`<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 100 100" style="${SA.vars(c)}">${(SA.ICONS[art]||(()=>""))(id||"")}</svg>`;
const DISPLAY="Fraunces,Georgia,serif",BODY="Figtree,system-ui,sans-serif";
const sidewalk=`<rect x="0" y="104" width="160" height="16" fill="#D8D1C4"/><rect x="0" y="104" width="160" height="2.4" fill="#C3BAAA"/>${[0,40,80,120].map(x=>`<path d="M${x+20},106 L${x+16},120" stroke="#C3BAAA" stroke-width="1"/>`).join("")}<rect x="0" y="117" width="160" height="3" fill="#B8AE9D"/>`;
const wallTex={
 stucco:(c)=>`<rect x="0" y="0" width="160" height="104" fill="${c}"/>`+Array.from({length:18},(_,i)=>`<ellipse cx="${(i*37)%160}" cy="${(i*23)%100}" rx="${8+(i%3)*4}" ry="${3+(i%2)*2}" fill="${i%2?lt(c,.3):dk(c,.05)}" opacity=".3"/>`).join(""),
 brick:(c)=>`<rect x="0" y="0" width="160" height="104" fill="${c}"/>`+Array.from({length:15},(_,r)=>Array.from({length:9},(_,k)=>`<rect x="${k*20-(r%2?10:0)+.6}" y="${r*7+.6}" width="18.8" height="5.8" rx=".6" fill="${(r*3+k*7)%5===0?dk(c,.1):(r+k)%4===0?lt(c,.08):c}"/>`).join("")).join("")+`<rect x="0" y="0" width="160" height="104" fill="${dk(c,.25)}" opacity=".0"/>`,
 siding:(c)=>`<rect x="0" y="0" width="160" height="104" fill="${c}"/>`+Array.from({length:13},(_,i)=>`<rect x="0" y="${i*8+6}" width="160" height="1.6" fill="${dk(c,.1)}"/><rect x="0" y="${i*8+7.6}" width="160" height="1" fill="${lt(c,.3)}" opacity=".6"/>`).join(""),
 wood:(c)=>`<rect x="0" y="0" width="160" height="104" fill="${c}"/>`+Array.from({length:16},(_,i)=>`<rect x="${i*10}" y="0" width="1" height="104" fill="${dk(c,.15)}"/>`).join("")+Array.from({length:10},(_,i)=>`<path d="M${i*16+4},${(i*31)%90+4} q2,5 0,10" stroke="${dk(c,.2)}" stroke-width=".7" fill="none"/>`).join("")
};
function shopWindow(x,y,w,h,trim,inside,o={}){
 const id=uid("w");
 return `<rect x="${x-3}" y="${y-3}" width="${w+6}" height="${h+6}" rx="2" fill="${trim}"/><rect x="${x-3}" y="${y+h}" width="${w+6}" height="4" fill="${dk(trim,.2)}"/>`+
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.glass||"#E7F0F0"}"/><stop offset="1" stop-color="${o.glass2||"#FFF1D6"}"/></linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`+
  `<rect x="${x}" y="${y+h-6}" width="${w}" height="6" fill="${dk(trim,.05)}" opacity=".35"/>`+inside+
  `<path d="M${x},${y} L${x+w*.32},${y} L${x+w*.12},${y+h} L${x},${y+h} Z" fill="#fff" opacity=".28"/><path d="M${x+w*.42},${y} L${x+w*.5},${y} L${x+w*.3},${y+h} L${x+w*.22},${y+h} Z" fill="#fff" opacity=".18"/>`;
}
function door(x,y,trim,c,o={}){
 return `<rect x="${x-3}" y="${y-3}" width="32" height="${107-y}" rx="2" fill="${trim}"/><rect x="${x}" y="${y}" width="26" height="${104-y}" fill="${c}"/><rect x="${x+3}" y="${y+3}" width="20" height="${(104-y)*.45}" rx="1.5" fill="#E7F0F0"/><path d="M${x+3},${y+3} l8,0 l-6,${(104-y)*.45} l-2,0 Z" fill="#fff" opacity=".35"/>`+
  `<rect x="${x+20}" y="${y+(104-y)*.58}" width="2.4" height="7" rx="1.2" fill="#E8C46A"/>`+(o.open?`<rect x="${x+6}" y="${y+10}" width="14" height="6" rx="1" fill="#FBF8F2"/><text x="${x+13}" y="${y+14.6}" font-family="${BODY}" font-size="4.4" font-weight="700" fill="#1E3B33" text-anchor="middle">Open</text>`:"");
}
function awning(x,w,y,c,o={}){
 const n=o.n||8,sw=w/n;let s=`<path d="M${x-2},${y+16} L${x+w+2},${y+16} L${x+w+6},${y+26} L${x-6},${y+26} Z" fill="#2A2540" opacity=".14"/>`;
 s+=`<path d="M${x-3},${y} L${x+w+3},${y} L${x+w+6},${y+14} L${x-6},${y+14} Z" fill="${c}"/>`;
 if(o.stripe!==false)for(let i=0;i<n;i+=2)s+=`<path d="M${x+i*sw},${y} L${x+(i+1)*sw},${y} L${x-6+(i+1)*(w+12)/n},${y+14} L${x-6+i*(w+12)/n},${y+14} Z" fill="${o.stripe||"#FBF8F2"}"/>`;
 s+=`<path d="M${x-3},${y} L${x+w+3},${y} L${x+w+4},${y+4} L${x-4},${y+4} Z" fill="#fff" opacity=".22"/>`;
 for(let i=0;i<n+2;i++){const cx=x-6+i*(w+12)/(n+1);s+=`<path d="M${cx-((w+12)/(n+1))/2},${y+14} a${((w+12)/(n+1))/2},4 0 0 0 ${(w+12)/(n+1)},0 Z" fill="${i%2&&o.stripe!==false?(o.stripe||"#FBF8F2"):c}"/>`;}
 return s+`<path d="M${x-6},${y+14} L${x+w+6},${y+14}" stroke="${dk(c,.25)}" stroke-width=".8" opacity=".5"/>`;
}
const sign=(x,y,w,h,bg,fg,text,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx||2}" fill="${bg}"/>`+(o.edge?`<rect x="${x+1.6}" y="${y+1.6}" width="${w-3.2}" height="${h-3.2}" rx="${(o.rx||2)-.6}" fill="none" stroke="${o.edge}" stroke-width=".8"/>`:"")+
 `<text x="${x+w/2}" y="${y+h/2+(o.fs||8)*.36}" font-family="${o.font||DISPLAY}" font-size="${o.fs||8}" font-weight="${o.fw||700}" fill="${fg}" text-anchor="middle" ${o.ls?`letter-spacing="${o.ls}"`:""} ${o.fit?`textLength="${w-10}" lengthAdjust="spacingAndGlyphs"`:""}>${esc(text)}</text>`;
const lamp=(x,y)=>`<path d="M${x},${y} l0,-4 l6,0" stroke="#3E4652" stroke-width="1.4" fill="none"/><path d="M${x+3},${y-4} l6,0 l-1.6,5 l-2.8,0 Z" fill="#3E4652"/><circle cx="${x+6}" cy="${y+2}" r="7" fill="url(#sc-glow)"/>`;
const pot=(x,c="#C4663A")=>`${contact(x+8,104,10,2.4)}<path d="M${x},96 l3,8 h10 l3,-8 Z" fill="${c}"/><path d="M${x+8},96 l8,0 l-3,8 h-5 Z" fill="${dk(c,.2)}"/><path d="M${x+8},96 C${x+2},86 ${x+4},80 ${x+8},78 C${x+12},80 ${x+14},86 ${x+8},96" fill="#3F7A57"/><path d="M${x+8},96 C${x},90 ${x-2},84 ${x+1},82 C${x+5},84 ${x+7},90 ${x+8},96" fill="#4E8E57"/><path d="M${x+8},96 C${x+16},90 ${x+18},84 ${x+15},82 C${x+11},84 ${x+9},90 ${x+8},96" fill="#2F6A4A"/>`;
const aframe=(x,lines)=>`${contact(x+9,104,11,2.4)}<path d="M${x},104 L${x+5},80 L${x+13},80 L${x+18},104" fill="#6E4A30"/><rect x="${x+3}" y="82" width="12" height="19" fill="#2E3A36" transform="skewX(-2)"/>`+lines.map((t,i)=>`<text x="${x+9}" y="${88+i*5}" font-family="${BODY}" font-size="3.6" font-weight="600" fill="#F4EEE4" text-anchor="middle">${esc(t)}</text>`).join("");

/* real places: a plain facade with the business name only (no logos), the street number over the door */
function placeFront(name,num,wall,trim,awn,goods,o={}){
 return (o.tex?wallTex[o.tex](wall):`<rect x="0" y="0" width="160" height="104" fill="${wall}"/>`)+`<rect x="0" y="0" width="160" height="6" fill="${dk(trim,.1)}"/>`+
  sign(22,12,116,17,trim,"#FBF8F2",name,{fs:name.length>16?7.4:9.4,fit:name.length>16,rx:3})+
  awning(14,88,38,awn,{stripe:o.stripe||"#FBF8F2",n:6})+shopWindow(18,56,80,42,trim,goods.map((g,i)=>ic(g[0],g[1],20+i*26,62,28,g[2])).join(""),{glass2:o.glass2||"#FFF1D6"})+
  door(110,54,trim,dk(trim,.3),{open:1})+`<rect x="111" y="44" width="24" height="7" rx="1" fill="#FBF8F2"/><text x="123" y="49.4" font-family="${BODY}" font-size="5" font-weight="750" fill="#1E3B33" text-anchor="middle">${esc(num)}</text>`+sidewalk;
}
const FRONTS={
 pmh:()=>placeFront("Pizza My Heart","1116","#F1E3CF","#A8322A","#C9463A",[["slice",""],["slice",""],["pizza",""]],{tex:"stucco"}),
 vallarta:()=>placeFront("Taqueria Vallarta","1221","#F3E0B5","#2F7A45","#D9473B",[["burrito",""],["taco",""],["taco",""]],{tex:"stucco",stripe:"#F4EEE4"}),
 verve:()=>placeFront("Verve Coffee Roasters","1540","#E7E2DA","#2B2F45","#5E646E",[["latte",""],["drip",""],["croissant",""]],{stripe:"#E7E2DA"}),
 books:()=>placeFront("Bookshop Santa Cruz","1520","#C98B6E","#22677A","#2F8F9D",[["books","#C4663A"],["books","#8DB58F"],["books","#B9A3E3"]],{tex:"brick"}),
 campus:()=>wallTex.stucco("#E6E9EE")+`<rect x="0" y="0" width="160" height="10" fill="#003C6C"/><rect x="0" y="10" width="160" height="2" fill="#FDC700"/>`+
  sign(36,16,88,15,"#003C6C","#FDC700","Bay Tree Campus Store",{fs:7,fit:1})+
  awning(12,92,38,"#003C6C",{stripe:false})+shopWindow(16,56,84,42,"#E6E9EE",ic("hoodie","#003C6C",18,58,34,"slughoodie")+ic("cap","#FDC700",52,66,26)+ic("beanie","#003C6C",74,66,26))+
  door(114,54,"#C9D1DB","#003C6C",{open:1})+lamp(108,46)+sidewalk+`<path d="M4,104 l0,-10 m4,10 l0,-10 m4,10 l0,-10" stroke="#9AA6B2" stroke-width="1.4"/>`,
 thrift:()=>wallTex.siding("#EAD8BC")+`<rect x="0" y="0" width="160" height="6" fill="#7A5230"/>`+
  `<path d="M30,12 L130,12 L126,32 L34,32 Z" fill="#7FA584"/><path d="M30,12 L130,12 L129,16 L31,16 Z" fill="#fff" opacity=".2"/><text x="80" y="26.4" font-family="${DISPLAY}" font-size="11" font-weight="700" fill="#FBF8F2" text-anchor="middle">Goodwill</text><text x="80" y="30.4" font-family="${BODY}" font-size="3.4" font-weight="700" fill="#E9E1D3" text-anchor="middle">donated goods</text>`+
  awning(14,88,38,"#7FA584")+shopWindow(18,56,80,42,"#7A5230",`<rect x="22" y="60" width="72" height="1.6" fill="#8C8F96"/>`+ic("flannel","#C4663A",20,60,28)+ic("denim","#4C78A8",44,60,28)+ic("cardigan","#D9A21F",68,60,28),{glass2:"#FCEBD2"})+
  door(110,54,"#7A5230","#9C6E48")+pot(140)+sidewalk+`<rect x="100" y="98" width="8" height="6" fill="#C9A577"/><rect x="98" y="96" width="12" height="2.4" fill="#B98A5A"/>`,
 fogline:()=>`<rect x="0" y="0" width="160" height="104" fill="#DCE7E0"/><path d="M0,36 L24,14 L40,26 L62,4 L92,30 L114,12 L140,28 L160,18 L160,104 L0,104 Z" fill="#B9CFC2"/>`+
  `<g clip-path="none"><svg x="0" y="24" width="160" height="80" viewBox="0 0 160 80" preserveAspectRatio="none">${wallTex.wood("#C49A6C")}</svg></g>`+
  `<path d="M-4,28 L80,8 L164,28 L164,34 L80,14 L-4,34 Z" fill="#2E4A3A"/><path d="M-4,28 L80,8 L80,14 L-4,34 Z" fill="#fff" opacity=".1"/>`+
  `<rect x="40" y="32" width="80" height="13" rx="2" fill="#5A3A22"/>${Array.from({length:4},(_,i)=>`<path d="M42,${35+i*3} L118,${35+i*3}" stroke="#4A2E1A" stroke-width=".6"/>`).join("")}<text x="80" y="41.6" font-family="${DISPLAY}" font-size="8.6" font-weight="700" fill="#F2E3C6" text-anchor="middle">Fogline Outfitters</text>`+
  shopWindow(16,54,82,44,"#2E4A3A",`<path d="M20,96 L36,74 L50,90 L60,80 L94,96 Z" fill="#9DB8A6" opacity=".7"/>`+ic("rain","#2E6B4F",18,58,30)+ic("fleece","#EFE4CF",46,58,30)+ic("sunhat","#7C7F3A",72,66,24))+
  door(112,52,"#2E4A3A","#7F5B3E")+lamp(104,48)+sidewalk+`<rect x="140" y="88" width="14" height="16" rx="1" fill="#3E4652"/><path d="M144,88 c0,-5 6,-5 6,0" stroke="#3E4652" stroke-width="1.6" fill="none"/>`,
 kelp:()=>wallTex.stucco("#EFE6F4")+`<rect x="0" y="0" width="160" height="8" fill="#5E4790"/>`+
  `<ellipse cx="80" cy="24" rx="40" ry="11" fill="#FBF8F2"/><ellipse cx="80" cy="24" rx="38" ry="9.4" fill="none" stroke="#5E4790" stroke-width=".8"/><text x="80" y="27.4" font-family="${DISPLAY}" font-size="10" font-weight="700" fill="#5E4790" text-anchor="middle">Kelp &amp; Co.</text>`+
  `<path d="M38,24 C34,18 36,12 40,10 M122,24 C126,18 124,12 120,10" stroke="#4E8E57" stroke-width="1.6" fill="none"/>`+
  awning(14,88,38,"#B9A3E3",{stripe:"#F4EEE4",n:6})+shopWindow(18,56,80,42,"#5E4790",`<rect x="28" y="62" width="2" height="34" fill="#C9CED6"/><ellipse cx="29" cy="62" rx="5" ry="3" fill="#E9E1D3"/>`+ic("blazer","#22395B",20,58,32)+ic("minibag","#F49AC1",56,68,22)+ic("sweater","#B9A3E3",72,62,26),{glass2:"#F6E6F0"})+
  door(110,54,"#5E4790","#E9E1D3")+pot(140,"#5E4790")+sidewalk,
 nest:()=>wallTex.brick("#C98B6E")+`<rect x="0" y="0" width="160" height="6" fill="#8A4F3A"/>`+
  sign(40,12,80,16,"#FBF8F2","#8A4F3A","Nest & Nook",{fs:9.6,rx:8,edge:"#E3B9A4"})+
  awning(14,88,36,"#F0A58C",{stripe:"#FBF8F2"})+shopWindow(18,54,80,44,"#8A4F3A",`<rect x="18" y="90" width="80" height="8" fill="#B98A5A"/>`+ic("floorlamp","#F0A58C",18,52,34)+ic("plant","#C4663A",48,62,28)+ic("candle","#B9A3E3",74,70,22),{glass2:"#FFE9C6"})+
  door(110,52,"#8A4F3A","#2F6A4A")+lamp(104,44)+sidewalk,
 market:()=>`<rect x="0" y="0" width="160" height="104" fill="#E3EAEE"/><path d="M0,70 C30,62 50,66 80,60 C110,56 130,62 160,58 L160,104 L0,104 Z" fill="#CFDAD2"/>`+
  `<rect x="8" y="18" width="70" height="52" rx="2" fill="#B98A5A"/><rect x="11" y="21" width="64" height="46" fill="#D9B98A"/>`+
  [[14,24,18,14,"#FBF8F2",-4],[36,24,16,18,"#FDE7A6",3],[56,26,16,14,"#CFE6F2",-2],[16,42,20,16,"#F7D3DF",2],[40,46,14,16,"#FBF8F2",-3],[58,44,14,18,"#DDEBCB",4]].map(([x,y,w,h,c,a])=>`<g transform="rotate(${a} ${x+w/2} ${y})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/><rect x="${x+2}" y="${y+3}" width="${w-4}" height="1.4" fill="#9AA6B2"/><rect x="${x+2}" y="${y+6}" width="${w-7}" height="1.4" fill="#9AA6B2"/>${Array.from({length:3},(_,k)=>`<path d="M${x+2+k*(w-4)/3},${y+h} l0,-3" stroke="#9AA6B2" stroke-width=".6"/>`).join("")}<circle cx="${x+w/2}" cy="${y+1}" r="1" fill="#D9473B"/></g>`).join("")+
  `<path d="M14,70 L14,104 M72,70 L72,104" stroke="#8C6A4F" stroke-width="3"/>`+sign(84,18,70,16,"#4C78A8","#FBF8F2","Westside Marketplace",{fs:6.4,fit:1})+
  `<rect x="86" y="74" width="66" height="5" rx="1" fill="#B98A5A"/><path d="M90,79 L90,104 M148,79 L148,104" stroke="#8C6A4F" stroke-width="2.4"/>`+ic("guitar","#C4663A",84,36,40)+ic("fridge","#D7DEE5",112,44,30)+ic("record","#7A5230",124,60,22)+
  `<path d="M132,56 l10,0 l4,5 l-4,5 l-10,0 Z" fill="#FDC700"/><text x="139" y="62.6" font-family="${BODY}" font-size="4.4" font-weight="750" fill="#1E3B33" text-anchor="middle">$40</text>`+sidewalk,
 treats:()=>`<rect x="0" y="0" width="160" height="104" fill="#F6E4D2"/><path d="M0,58 L160,58 L160,104 L0,104 Z" fill="#E9D3BC"/>`+
  `<path d="M20,20 C20,16 22,14 26,14 L116,14 C122,14 126,18 128,22 L138,52 L150,56 C154,57 156,60 156,64 L156,92 L12,92 C10,92 8,90 8,88 L8,32 C8,24 12,20 20,20 Z" fill="#E8735A"/>`+
  clip("M20,20 C20,16 22,14 26,14 L116,14 C122,14 126,18 128,22 L138,52 L150,56 C154,57 156,60 156,64 L156,92 L12,92 C10,92 8,90 8,88 L8,32 C8,24 12,20 20,20 Z",`<rect x="0" y="70" width="170" height="30" fill="#C4553D"/><rect x="0" y="10" width="170" height="14" fill="#fff" opacity=".18"/>${grain()}`)+
  `<rect x="20" y="30" width="92" height="34" rx="3" fill="#FFE9C9"/><path d="M20,30 L112,30 L112,36 L20,36 Z" fill="#E6C8A2"/>`+ic("boba","",22,34,30)+ic("icecream","#F49AC1",50,36,28)+ic("burrito","",76,38,30)+
  `<rect x="16" y="64" width="100" height="5" rx="1" fill="#B9472F"/><path d="M128,30 L136,52 L124,52 L118,30 Z" fill="#CFE6F2"/>`+
  sign(30,18,72,9,"#FBF8F2","#B9472F","Treats",{fs:7,rx:4})+
  `<circle cx="38" cy="96" r="10" fill="#22262F"/><circle cx="38" cy="96" r="4.4" fill="#C9CED6"/><circle cx="126" cy="96" r="10" fill="#22262F"/><circle cx="126" cy="96" r="4.4" fill="#C9CED6"/>`+contact(82,104,78,4)+sidewalk.replace('<rect x="0" y="104"','<rect x="0" y="105"')+aframe(140,["boba","$6"]),
 wheels:()=>`<rect x="0" y="0" width="160" height="104" fill="#E9EEF1"/><path d="M0,0 L160,0 L160,30 L0,30 Z" fill="#D7E0E6"/>`+
  `<path d="M0,10 Q40,22 80,10 Q120,22 160,10" fill="none" stroke="#9AA6B2" stroke-width="1"/>`+[8,24,40,56,72,88,104,120,136,152].map((x,i)=>`<path d="M${x-5},${11+Math.sin(i*.9)*3} l5,10 l5,-10 Z" fill="${["#D9473B","#FDC700","#22677A"][i%3]}"/>`).join("")+
  sign(46,28,68,14,"#22262F","#FBF8F2","Wheels",{fs:9})+
  `<rect x="0" y="62" width="160" height="42" fill="#5E646E"/>${[20,60,100,140].map(x=>`<path d="M${x},62 L${x-8},104" stroke="#F4EEE4" stroke-width="1.6" opacity=".8"/>`).join("")}`+
  `<g transform="translate(6 46) scale(.56)">${SA.carSide({art:"hatch",color:"#4C78A8"})}</g><g transform="translate(58 46) scale(.56)">${SA.carSide({art:"sedan",color:"#D9473B"})}</g>`+ic("bike","#2E6B4F",110,58,44,"newbike")+
  `<rect x="22" y="52" width="16" height="8" rx="1" fill="#FBF8F2"/><text x="30" y="57.6" font-family="${BODY}" font-size="4.6" font-weight="750" fill="#1E3B33" text-anchor="middle">$6,900</text>`+sidewalk,
 /* the two phone stores */
 dropzy:()=>`<rect x="0" y="0" width="160" height="120" fill="#F7DDE8"/>${Array.from({length:7},(_,i)=>`<circle cx="${(i*41)%160}" cy="${(i*29)%120}" r="${10+(i%3)*6}" fill="#F49AC1" opacity=".16"/>`).join("")}`+contact(80,116,40,4)+
  `<rect x="46" y="4" width="68" height="112" rx="13" fill="#22262F"/><rect x="51" y="12" width="58" height="98" rx="5" fill="#FFFFFF"/><rect x="72" y="7" width="16" height="3" rx="1.5" fill="#3A3F4A"/>`+
  `<rect x="51" y="12" width="58" height="14" fill="#F49AC1"/><text x="80" y="22.4" font-family="${DISPLAY}" font-size="8.4" font-weight="700" fill="#FFFFFF" text-anchor="middle">dropzy</text>`+
  `<rect x="54" y="29" width="52" height="8" rx="2" fill="#D9473B"/><text x="80" y="34.8" font-family="${BODY}" font-size="5" font-weight="750" fill="#FFFFFF" text-anchor="middle">Ends in 04:59</text>`+
  ic("crop","#F49AC1",54,40,24)+ic("shades","#8EC1F0",80,40,24)+ic("bucket","#B9A3E3",54,66,24)+ic("mesh","#2B2F45",80,66,24)+
  [[57,62],[83,62],[57,88],[83,88]].map(([x,y],i)=>`<rect x="${x}" y="${y}" width="18" height="4.6" rx="2.3" fill="#FFE2EC"/><text x="${x+9}" y="${y+3.5}" font-family="${BODY}" font-size="3.8" font-weight="750" fill="#B03A5B" text-anchor="middle">$${[9,7,8,6][i]}.99</text>`).join("")+
  `<rect x="54" y="96" width="52" height="10" rx="5" fill="#22262F"/><text x="80" y="102.6" font-family="${BODY}" font-size="4.6" font-weight="700" fill="#FFFFFF" text-anchor="middle">Only 2 left</text><circle cx="110" cy="12" r="7" fill="#D9473B"/><text x="110" y="14.4" font-family="${BODY}" font-size="6.4" font-weight="750" fill="#fff" text-anchor="middle">9</text>`,
 tech:()=>`<rect x="0" y="0" width="160" height="120" fill="#DDE5EA"/>`+contact(80,116,40,4)+
  `<rect x="46" y="4" width="68" height="112" rx="13" fill="#22262F"/><rect x="51" y="12" width="58" height="98" rx="5" fill="#F4F6F8"/><rect x="72" y="7" width="16" height="3" rx="1.5" fill="#3A3F4A"/>`+
  `<rect x="51" y="12" width="58" height="14" fill="#22262F"/><text x="80" y="22.2" font-family="${DISPLAY}" font-size="7.6" font-weight="700" fill="#8EC1F0" text-anchor="middle">Circuit Shack</text>`+
  ic("laptop","#4F6377",52,28,30)+ic("earbuds","#F4F4F0",80,30,26)+
  `<rect x="55" y="60" width="50" height="1" fill="#C9CED6"/>`+[["Streaming","$15/mo"],["Music","$11/mo"],["Cloud","$3/mo"]].map(([a,b],i)=>`<text x="56" y="${70+i*10}" font-family="${BODY}" font-size="5" font-weight="600" fill="#1E3B33">${a}</text><text x="104" y="${70+i*10}" font-family="${BODY}" font-size="5" font-weight="700" fill="#1E3B33" text-anchor="end">${b}</text>`).join("")+
  `<rect x="54" y="96" width="52" height="10" rx="5" fill="#22677A"/><text x="80" y="102.6" font-family="${BODY}" font-size="4.6" font-weight="700" fill="#FFFFFF" text-anchor="middle">Free trial, then $15</text>`
};

/* a store's inside: back wall, racks or shelves, a counter and the shopkeeper slug. 360 x 170 */
const INSIDE={
 campus:{wall:"#E6E9EE",trim:"#003C6C",keeper:"sky",goods:[["zip","#003C6C","ucscfullzip"],["tee","#003C6C","slugtee"],["cap","#003C6C","ballcap"],["crew","#8F98A3","ucsccrew"]],rack:"shelf"},
 thrift:{wall:"#EAD8BC",trim:"#7A5230",keeper:"peach",goods:[["flannel","#C4663A"],["denim","#4C78A8"],["cardigan","#D9A21F"],["blazer","#9AA6B2","thriftblazer"],["tee","#2B2F45","bandtee"]],rack:"rail"},
 fogline:{wall:"#C49A6C",trim:"#2E4A3A",keeper:"mint",goods:[["rain","#2E6B4F"],["fleece","#EFE4CF"],["puffer","#D9A21F"],["sunhat","#7C7F3A"]],rack:"rail"},
 kelp:{wall:"#EFE6F4",trim:"#5E4790",keeper:"lilac",goods:[["blazer","#22395B"],["sweater","#B9A3E3"],["bomber","#7A3E6A"],["minibag","#F49AC1"]],rack:"rail"},
 nest:{wall:"#F3DCCF",trim:"#8A4F3A",keeper:"banana",goods:[["floorlamp","#F0A58C"],["plant","#C4663A"],["rug","#B9A3E3"],["candle","#B9A3E3"],["mirror","#D9A21F"]],rack:"shelf"},
 market:{wall:"#DCE5EA",trim:"#4C78A8",keeper:"lime",goods:[["guitar","#C4663A"],["fridge","#D7DEE5"],["chair","#2B2F45"],["record","#7A5230"]],rack:"shelf"},
 pmh:{wall:"#F1E3CF",trim:"#A8322A",keeper:"peach",goods:[["slice",""],["pizza",""],["slice",""]],rack:"shelf"},
 vallarta:{wall:"#F3E0B5",trim:"#2F7A45",keeper:"lime",goods:[["burrito",""],["taco",""],["taco",""]],rack:"shelf"},
 verve:{wall:"#E7E2DA",trim:"#2B2F45",keeper:"midnight",goods:[["latte",""],["drip",""],["croissant",""]],rack:"shelf"},
 books:{wall:"#EAD8BC",trim:"#22677A",keeper:"sky",goods:[["books","#C4663A"],["books","#8DB58F"],["books","#B9A3E3"],["books","#22677A"]],rack:"shelf"},
 treats:{wall:"#F6E4D2",trim:"#B9472F",keeper:"lemon",goods:[["boba",""],["latte",""],["burrito",""],["icecream","#F49AC1"],["acai",""]],rack:"shelf"},
 wheels:{wall:"#E9EEF1",trim:"#22262F",keeper:"midnight",goods:[["bike","#2E6B4F","newbike"],["ebike","#2B2F45"],["scooter","#2B2F45"],["lock","#2B2F45"]],rack:"shelf"},
 dropzy:{wall:"#F7DDE8",trim:"#F49AC1",keeper:"peach",goods:[["crop","#F49AC1"],["mesh","#2B2F45"],["bucket","#B9A3E3"],["shades","#8EC1F0"]],rack:"shelf"},
 tech:{wall:"#DDE5EA",trim:"#22262F",keeper:"sky",goods:[["laptop","#4F6377"],["earbuds","#F4F4F0"],["monitor","#2B2F45"],["speaker","#22677A"]],rack:"shelf"}
};
function interior(k){
 const I=INSIDE[k]||INSIDE.thrift,w=I.wall,t=I.trim;let s=`<rect width="360" height="170" fill="${w}"/>`+(k==="thrift"||k==="fogline"?Array.from({length:22},(_,i)=>`<rect x="0" y="${i*8}" width="360" height="1.2" fill="${dk(w,.08)}"/>`).join(""):"");
 s+=`<rect x="0" y="0" width="360" height="12" fill="${t}"/><rect x="0" y="12" width="360" height="3" fill="${dk(t,.25)}" opacity=".4"/>`;
 /* windows of light from the street */
 s+=`<path d="M300,15 L340,15 L360,150 L300,150 Z" fill="#FFF4DC" opacity=".25"/>`;
 const n=I.goods.length,gw=Math.min(70,250/n);
 if(I.rack==="rail"){s+=`<rect x="14" y="30" width="250" height="3" rx="1.5" fill="#8C8F96"/><path d="M20,33 L20,118 M258,33 L258,118" stroke="#8C8F96" stroke-width="3"/>`;I.goods.forEach((g,i)=>{s+=ic(g[0],g[1],18+i*(244/n),26,gw,g[2]);});}
 else{[62,112].forEach(y=>{s+=`<rect x="10" y="${y}" width="256" height="5" fill="${lt(t,.2)}"/><rect x="10" y="${y+5}" width="256" height="3" fill="${dk(t,.1)}"/>`;});I.goods.forEach((g,i)=>{const row=i%2,col=Math.floor(i/2);s+=ic(g[0],g[1]||"#9AA6B2",16+col*80+row*36,row?64:14,50,g[2]);});}
 /* counter and keeper */
 s+=`<g transform="translate(218 30) scale(.52)">${SA.slug({look:{body:I.keeper,eyes:"round",mouth:"smile"},label:"Shopkeeper"})}</g>`;
 s+=`<rect x="236" y="120" width="124" height="50" fill="${t}"/><rect x="232" y="116" width="128" height="7" rx="2" fill="${lt(t,.25)}"/><rect x="236" y="123" width="124" height="4" fill="#2A2540" opacity=".2"/><rect x="300" y="104" width="22" height="13" rx="2" fill="#3E4652"/><rect x="303" y="106" width="16" height="7" fill="#9FC9E0"/>`;
 s+=`<rect x="0" y="150" width="236" height="20" fill="${dk(w,.18)}"/>`+contact(130,152,120,5);
 return `<svg viewBox="0 0 360 170" class="sh-inside sc" style="overflow:hidden" role="img" aria-label="Inside ${esc((window.SHOPDATA.STORES[k]||{}).n||k)}">${s}<rect width="360" height="170" fill="url(#sc-grain)"/></svg>`;
}
function storefront(k){
 const D=window.SHOPDATA,st=D.STORES[k]||{};
 const f=FRONTS[k];
 return `<svg viewBox="0 0 160 120" class="sh-front sc" style="overflow:hidden" role="img" aria-label="${esc((st.n||k)+(st.where?", "+st.where:""))}">${f?f():""}${f&&!/^(dropzy|tech)$/.test(k)?`<rect x="0" y="0" width="160" height="104" fill="url(#sc-grain)" opacity=".8"/>`:""}</svg>`;
}
/* small round badge for a store (used in lists and the diary) */
function storeArt(k){
 const D=window.SHOPDATA,st=D.STORES[k]||{},c=st.color||"#888";
 const pick={campus:["hoodie","#003C6C","slughoodie"],thrift:["cardigan","#D9A21F"],dropzy:["crop","#F49AC1"],fogline:["rain","#2E6B4F"],kelp:["blazer","#5E4790"],nest:["floorlamp","#F0A58C"],market:["guitar","#C4663A"],tech:["laptop","#4F6377"],treats:["boba",""],pmh:["slice",""],vallarta:["burrito",""],verve:["latte",""],books:["books","#22677A"],wheels:["bike","#D9473B","newbike"]}[k]||["tote",c];
 return `<svg viewBox="0 0 100 100" aria-hidden="true" class="sc"><circle cx="50" cy="50" r="48" fill="${c}" opacity=".16"/>${ic(pick[0],pick[1]||c,14,12,72,pick[2])}</svg>`;
}
Object.assign(SA,{storefront,storeArt,FRONTS,interior,INSIDE});
})();
