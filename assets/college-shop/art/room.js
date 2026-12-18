/* Slug College art, part 3 of 6: the four homes and the room items.
   Isometric diorama, cut away like a dollhouse: two walls with thick cut edges and a floor slab.
   Iso units: the floor is 10 x 10, walls are 10 tall. P(x,y,z) gives the screen point.
   The window and its light are the game's one bold element. room({month}) picks the sky,
   weather and the warm patch of light that falls across the floor, so the room changes every month.
   Spots: 6 wall (room/wall-slot-1..6), 8 floor (room/floor-slot-1..8), 4 desk (room/desk-slot-1..4).
   room({edit:true}) draws each empty spot as a numbered dashed tile for Decorate. */
(function(){
const SA=window.__SA,{uid,esc,clip,grain,contact,layer,styled,rim,dk,lt,mix}=SA;
const P=(x,y,z=0)=>[180+(x-y)*16,120+(x+y)*8-z*11];
const r1=v=>Math.round(v*10)/10;
const pt=a=>a.map(p=>p.map(r1).join(",")).join(" ");
const poly=(pts,fill,extra="")=>`<polygon points="${pt(pts)}" ${fill.startsWith("class=")?fill:`fill="${fill}"`} ${extra}/>`;
const line=(a,b,st,w=1.2,op=.35,extra="")=>`<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${st}" stroke-opacity="${op}" stroke-width="${w}" ${extra}/>`;
/* plane transforms: draw flat art in a local space where 10px = 1 iso unit */
const M={
 L:(y0=0,z0=0)=>`matrix(-1.6,.8,0,1.1,${r1(180-16*y0)},${r1(120+8*y0-11*z0)})`,   /* left wall x=0: local x = y (grows to screen-left), local y = -z */
 Lr:`matrix(1.6,-.8,0,1.1,20,200)`,                                              /* left wall read left-to-right: local x = 10-y */
 R:`matrix(1.6,.8,0,1.1,180,120)`,                                               /* right wall y=0: local x = x, local y = -z */
 F:(z=0)=>`matrix(1.6,.8,-1.6,.8,180,${r1(120-11*z)})`,                            /* floor or any horizontal plane at height z */
 FY:(y,z=0)=>`matrix(1.6,.8,0,1.1,${r1(180-16*y)},${r1(120+8*y-11*z)})`,          /* a face that faces +y (screen lower-left), local x = x */
 FX:(x,z=0)=>`matrix(-1.6,.8,0,1.1,${r1(180+16*x)},${r1(120+8*x-11*z)})`          /* a face that faces +x (screen lower-right), local x = y, mirrored */
};
const at=(tf,inner)=>`<g transform="${tf}">${inner}</g>`;
/* a shaded box: top light, +y face main, +x face shade (light comes from the upper left) */
function box(x,y,z,w,d,h,c,o={}){
 const t=[P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)];
 const fy=[P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)];
 const fx=[P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)];
 const T=Array.isArray(c)?c:[lt(c,.16),c,dk(c,.2)];
 return poly(fy,T[1])+poly(fx,T[2])+poly(t,T[0])+
  (o.rim===false?"":line(P(x,y+d,z+h),P(x+w,y+d,z+h),"#FFF8EA",1.2,.55)+line(P(x+w,y,z+h),P(x+w,y+d,z+h),"#FFF8EA",1,.3));
}
/* same box but in item colors through CSS classes */
function cbox(x,y,z,w,d,h,o={}){
 const t=[P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)];
 const fy=[P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)];
 const fx=[P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)];
 return poly(fy,'class="f-m"')+poly(fx,'class="f-s"')+poly(t,'class="f-l"')+(o.rim===false?"":line(P(x,y+d,z+h),P(x+w,y+d,z+h),"#FFF8EA",1.1,.5));
}
const floorShadow=(x,y,rx,ry,o=1)=>{const c=P(x,y);return contact(r1(c[0]),r1(c[1]),rx,ry,o);};
const aoBox=(x,y,w,d,o=.22)=>poly([P(x-.15,y-.15),P(x+w+.25,y-.15),P(x+w+.35,y+d+.3),P(x-.15,y+d+.3)],"#2A2540",`opacity="${o}"`);

/* ---------- months: the light through the window ---------- */
/* index 0 = September, the first month of the game */
const MONTHS={
 sep:{n:"September",sky:["#9CC7E0","#E9EEDD"],sun:"#FFE2A6",pa:.5,dz:.95,fog:.15,tint:["#FFD58A",.05],rain:0,leaf:"#3F7A57"},
 oct:{n:"October",sky:["#F0A97A","#FBDDB0"],sun:"#FFC979",pa:.55,dz:.8,fog:.05,tint:["#FFB45E",.08],rain:0,leaf:"#4C7A4A"},
 nov:{n:"November",sky:["#A9B4C6","#E4DCD2"],sun:"#FFD9A0",pa:.32,dz:.72,fog:.35,tint:["#8E9BB8",.05],rain:0,leaf:"#3D6A50"},
 dec:{n:"December",sky:["#6F7F9A","#C9CCD3"],sun:"#FFE3B5",pa:.18,dz:.62,fog:.3,tint:["#5C6F9A",.1],rain:1,leaf:"#2F5A45",lamp:1},
 jan:{n:"January",sky:["#65768F","#BCC4CC"],sun:"#FFE3B5",pa:.15,dz:.6,fog:.35,tint:["#56698F",.12],rain:2,leaf:"#2F5A45",lamp:1},
 feb:{n:"February",sky:["#8DA0B8","#D9DCDA"],sun:"#FFE6B8",pa:.25,dz:.66,fog:.3,tint:["#6E83A6",.07],rain:1,leaf:"#3A6A4E",lamp:1},
 mar:{n:"March",sky:["#A6CBE0","#EAF0E2"],sun:"#FFEDC2",pa:.38,dz:.78,fog:.2,tint:["#B9E0B0",.05],rain:0,leaf:"#4E8E57"},
 apr:{n:"April",sky:["#9FD0EA","#F3F1DE"],sun:"#FFEBB8",pa:.48,dz:.88,fog:.1,tint:["#CDEBB0",.05],rain:0,leaf:"#5A9A5A"},
 may:{n:"May",sky:["#8FC8EA","#F7EED8"],sun:"#FFE7A8",pa:.55,dz:1,fog:.05,tint:["#FFE7A8",.05],rain:0,leaf:"#4E8E57"},
 jun:{n:"June",sky:["#C9CFD4","#E9E8E2"],sun:"#FFF0CC",pa:.3,dz:1.1,fog:.6,tint:["#C9CFD4",.06],rain:0,leaf:"#3F7A57"},
 jul:{n:"July",sky:["#86C2E8","#F6EAD0"],sun:"#FFE09A",pa:.6,dz:1.15,fog:.25,tint:["#FFD98A",.05],rain:0,leaf:"#3F7A57"},
 aug:{n:"August",sky:["#F2B27E","#FBE3B6"],sun:"#FFC36E",pa:.6,dz:1.05,fog:.1,tint:["#FFB45E",.07],rain:0,leaf:"#3F7A57"}
};
const MKEYS=["sep","oct","nov","dec","jan","feb","mar","apr","may","jun","jul","aug"];
const monthOf=m=>typeof m==="string"?(MONTHS[m.slice(0,3).toLowerCase()]||MONTHS.oct):MONTHS[MKEYS[((m||1)%12+12)%12]];

/* ---------- homes ---------- */
const HOMES={
 campus:{label:"Your dorm room",lw:"#ECE5D6",rw:"#F4EEE2",floor:"#CDBFA5",wallTex:"block",floorTex:"tile",trim:"#FFFFFF",blanket:"#2F8F9D",frame:"#B9A78C",desk:"#C8A57D",view:"trees",cut:"#D8CFC0"},
 shared:{label:"Your room in a shared house",lw:"#DCE5D3",rw:"#E8EEDF",floor:"#BF875A",wallTex:"wainscot",floorTex:"plank",trim:"#F7F3EA",blanket:"#E9B935",frame:"#7F5B3E",desk:"#9C6E48",view:"roofs",cut:"#C9D4BF"},
 own:{label:"Your studio apartment",lw:"#F2E1CC",rw:"#F8ECDD",floor:"#D2A272",wallTex:"plaster",floorTex:"plank",trim:"#FFFDF8",blanket:"#E8735A",frame:"#6E4A30",desk:"#B98758",view:"ocean",cut:"#E3CDB2"},
 family:{label:"Your room at home",lw:"#E6DCEE",rw:"#F0E8F5",floor:"#C9B7A4",wallTex:"paper",floorTex:"carpet",trim:"#FFFFFF",blanket:"#E58FB1",frame:"#A8805C",desk:"#B48D66",view:"street",cut:"#D8CBE2"}
};

/* ---------- spots ---------- */
const WALL_SLOTS=[{w:"L",u:2.3,v:6.4,s:1},{w:"L",u:5.6,v:6.9,s:1},{w:"L",u:8.4,v:6.5,s:.9},{w:"R",u:2.4,v:6.6,s:1},{w:"R",u:9.25,v:6.6,s:.75},{w:"R",u:6.4,v:9.35,s:.55}];
const FLOOR_SLOTS=[[0.95,0.95],[3.7,1.0],[9.2,3.5],[0.95,3.1],[9.2,6.2],[9.15,9.0],[4.6,9.2],[3.9,3.7]];
const DESK_SLOTS=[[8.5,1.0],[5.7,0.95],[7.0,0.65],[6.3,1.65]];
const DESK_Z=3.2;

/* ---------- textures ---------- */
function wallTex(H,side){
 const T=side==="L"?M.Lr:M.R,base=side==="L"?H.lw:H.rw;let s="";
 if(H.wallTex==="block"){for(let r=0;r<12;r++){const y=-r*8.6;s+=`<path d="M0,${r1(y)} L100,${r1(y)}" stroke="${dk(base,.14)}" stroke-width=".9" opacity=".5"/>`;for(let c=0;c<6;c++){const x=c*20+(r%2?10:0);s+=`<path d="M${x},${r1(y)} L${x},${r1(y-8.6)}" stroke="${dk(base,.14)}" stroke-width=".9" opacity=".45"/>`;}}}
 if(H.wallTex==="wainscot"){s+=`<rect x="0" y="-34" width="100" height="34" fill="${mix(base,"#FFFFFF",.35)}"/><rect x="0" y="-35.5" width="100" height="3" fill="#FFFFFF" opacity=".9"/><rect x="0" y="-33" width="100" height="1.2" fill="${dk(base,.2)}" opacity=".4"/>`+Array.from({length:14},(_,i)=>`<rect x="${i*7.4+2}" y="-31" width="1" height="30" fill="${dk(base,.15)}" opacity=".35"/>`).join("")+
  Array.from({length:12},(_,i)=>`<path d="M${i*9+4},-40 l0,-56" stroke="${lt(base,.3)}" stroke-width="3" opacity=".35"/>`).join("");}
 if(H.wallTex==="plaster"){let seed=3;const r=()=>(seed=(seed*9301+49297)%233280)/233280;for(let i=0;i<40;i++){s+=`<ellipse cx="${r1(r()*100)}" cy="${r1(-r()*100)}" rx="${r1(4+r()*10)}" ry="${r1(2+r()*4)}" fill="${r()>.5?lt(base,.35):dk(base,.06)}" opacity=".16"/>`;}}
 if(H.wallTex==="paper"){for(let c=0;c<11;c++)for(let r=0;r<11;r++){const x=c*10+(r%2?5:0),y=-r*9-4;s+=`<path d="M${x},${y-2.5} l2.2,2.5 -2.2,2.5 -2.2,-2.5 Z" fill="${dk(base,.12)}" opacity=".45"/><circle cx="${x+5}" cy="${y-4.5}" r=".9" fill="#fff" opacity=".7"/>`;}}
 return at(T,s);
}
function floorTex(H){
 const base=H.floor;let s="";
 if(H.floorTex==="tile"){for(let i=0;i<5;i++)for(let j=0;j<5;j++)if((i+j)%2)s+=`<rect x="${i*20}" y="${j*20}" width="20" height="20" fill="${dk(base,.06)}"/>`;for(let i=1;i<5;i++)s+=`<path d="M${i*20},0 L${i*20},100 M0,${i*20} L100,${i*20}" stroke="${lt(base,.25)}" stroke-width=".8" opacity=".6"/>`;
  s+=`<circle cx="62" cy="38" r="2.4" fill="${dk(base,.2)}" opacity=".35"/>`;}
 if(H.floorTex==="plank"){let seed=11;const r=()=>(seed=(seed*9301+49297)%233280)/233280;for(let i=0;i<10;i++){const x=i*10;s+=`<rect x="${x}" y="0" width="10" height="100" fill="${r()>.5?lt(base,.06):dk(base,.06)}"/><path d="M${x},0 L${x},100" stroke="${dk(base,.3)}" stroke-width=".8" opacity=".6"/>`;
  let y=r()*40;while(y<100){s+=`<path d="M${x},${r1(y)} L${x+10},${r1(y)}" stroke="${dk(base,.3)}" stroke-width=".7" opacity=".5"/>`;y+=30+r()*40;}
  for(let k=0;k<3;k++){const gy=r()*100;s+=`<path d="M${x+2+r()*5},${r1(gy)} q1.5,6 0,${r1(8+r()*8)}" stroke="${dk(base,.18)}" stroke-width=".6" fill="none" opacity=".5"/>`;}}}
 if(H.floorTex==="carpet"){let seed=5;const r=()=>(seed=(seed*9301+49297)%233280)/233280;for(let i=0;i<260;i++)s+=`<circle cx="${r1(r()*100)}" cy="${r1(r()*100)}" r=".7" fill="${r()>.5?lt(base,.3):dk(base,.15)}" opacity=".5"/>`;}
 return at(M.F(0),s);
}

/* ---------- the window: sky, Santa Cruz and weather ---------- */
const WIN={u0:4.6,u1:8.2,v0:4.6,v1:8.6};
function windowView(H,mo,o){
 /* drawn in right-wall space: local x 46..82, local y -86..-46 */
 const id=uid("sky");const x0=46,x1=82,y0=-86,y1=-46,w=x1-x0;
 let s=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mo.sky[0]}"/><stop offset="1" stop-color="${mo.sky[1]}"/></linearGradient></defs><rect x="${x0}" y="${y0}" width="${w}" height="40" fill="url(#${id})"/>`;
 /* distant ridge of redwoods, always: this is Santa Cruz */
 s+=`<path d="M${x0},-60 C52,-64 58,-61 64,-65 C70,-62 76,-66 ${x1},-63 L${x1},${y1} L${x0},${y1} Z" fill="${mix(mo.leaf,mo.sky[1],.55)}"/>`;
 if(H.view==="trees"){[[50,14],[55,20],[61,16],[67,22],[73,15],[79,19]].forEach(([x,h])=>{s+=`<path d="M${x},${y1} L${x-4},${y1} L${x},${y1-h} L${x+4},${y1} Z" fill="${mo.leaf}"/><path d="M${x},${y1-h} L${x+4},${y1} L${x},${y1} Z" fill="${dk(mo.leaf,.2)}"/><rect x="${x-.8}" y="${y1-3}" width="1.6" height="3" fill="#6E3B2A"/>`;});}
 if(H.view==="roofs"){s+=`<path d="M${x0},-52 L52,-58 L58,-52 L58,${y1} L${x0},${y1} Z" fill="#B9785A"/><path d="M56,-50 L64,-57 L72,-50 L72,${y1} L56,${y1} Z" fill="#E7D2B6"/><path d="M70,-54 L76,-60 L82,-54 L82,${y1} L70,${y1} Z" fill="#A9B9C4"/><rect x="61" y="-49" width="4" height="4" fill="${mo.lamp?"#FFD98A":"#DDEEF5"}"/><rect x="74" y="-51" width="3" height="3" fill="#DDEEF5"/><path d="M${x0},-47 L${x1},-47" stroke="#6E5A4A" stroke-width=".6" opacity=".6"/>`;}
 if(H.view==="ocean"){s+=`<rect x="${x0}" y="-60" width="${w}" height="9" fill="#4E8FB5"/><rect x="${x0}" y="-60" width="${w}" height="1.5" fill="#fff" opacity=".45"/><path d="M${x0},-51 L${x1},-51 L${x1},${y1} L${x0},${y1} Z" fill="#E3CFA2"/><path d="M${x0},-51 C56,-53 66,-50 ${x1},-52" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/>`+
  /* a faraway boardwalk-style coaster and wheel, no names */
  `<path d="M66,-61 l2,-5 l2,3 l2,-6 l2,4 l2,-2 l0,6 Z" fill="none" stroke="#B9473B" stroke-width=".6" opacity=".7"/><circle cx="58" cy="-64" r="3.2" fill="none" stroke="#B9473B" stroke-width=".6" opacity=".7"/>`;}
 if(H.view==="street"){s+=`<rect x="${x0}" y="-56" width="${w}" height="10" fill="#C9C2B8"/><path d="M50,-56 L50,-68 L58,-74 L66,-68 L66,-56 Z" fill="#EADCC6"/><rect x="56" y="-63" width="4" height="7" fill="#7A5230"/><rect x="52" y="-66" width="3" height="3" fill="${mo.lamp?"#FFD98A":"#DDEEF5"}"/><path d="M72,-56 C70,-62 72,-70 76,-72 C80,-70 82,-62 80,-56 Z" fill="${mo.leaf}"/><rect x="75.5" y="-58" width="1.2" height="4" fill="#6E3B2A"/><path d="M${x0},-50 L${x1},-50" stroke="#fff" stroke-width=".8" stroke-dasharray="3 3" opacity=".7"/>`;}
 if(o&&o.car){s+=`<g transform="translate(${H.view==="ocean"?47:60} ${H.view==="street"?-56:-52}) scale(.16)">${SA.carSide?SA.carSide(o.car):""}</g>`;}
 /* fog band */
 if(mo.fog>0)s+=`<rect x="${x0}" y="-68" width="${w}" height="16" fill="#F3F1EC" opacity="${mo.fog}"/><rect x="${x0}" y="-74" width="${w}" height="8" fill="#F3F1EC" opacity="${r1(mo.fog*.6)}"/>`;
 /* rain on the glass */
 if(mo.rain){let seed=9;const r=()=>(seed=(seed*9301+49297)%233280)/233280;for(let i=0;i<(mo.rain>1?26:14);i++){const x=x0+r()*w,y=y0+r()*38;s+=`<path d="M${r1(x)},${r1(y)} l-.8,${r1(3+r()*3)}" stroke="#fff" stroke-width=".7" opacity=".7" stroke-linecap="round"/>`;}
  for(let i=0;i<6;i++){const x=x0+3+r()*(w-6),y=y0+r()*36;s+=`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="1" ry="1.3" fill="#fff" opacity=".6"/>`;}}
 return clip(`M${x0},${y0} L${x1},${y0} L${x1},${y1} L${x0},${y1} Z`,s);
}
function windowFrame(H,mo){
 const x0=46,x1=82,y0=-86,y1=-46,tr=H.trim;
 return `<path d="M${x0-2.5},${y0-2.5} L${x1+2.5},${y0-2.5} L${x1+2.5},${y1+2.5} L${x0-2.5},${y1+2.5} Z M${x0},${y0} L${x0},${y1} L${x1},${y1} L${x1},${y0} Z" fill="${tr}" fill-rule="evenodd"/>`+
  `<rect x="${x0-2.5}" y="${y1-.2}" width="${x1-x0+5}" height="2.7" fill="${dk(tr,.12)}"/><rect x="63" y="${y0}" width="2" height="40" fill="${tr}"/><rect x="${x0}" y="-67" width="36" height="1.8" fill="${tr}"/>`+
  `<path d="M${x0+1},${y0+1} L${x0+12},${y0+1} L${x0+3},${y1-1} L${x0+1},${y1-1} Z" fill="#fff" opacity=".18"/>`;
}
/* the patch of light the window throws on the floor, and a faint shaft */
function lightPatch(mo){
 const d=mo.dz,k=t=>t/d;   /* how far into the room light travels per unit of height */
 const hit=(u,z)=>{const t=Math.min(k(z),9.8);return[u-.06*t,t];};
 const a=hit(WIN.u0,WIN.v0),b=hit(WIN.u1,WIN.v0),c=hit(WIN.u1,Math.min(WIN.v1,9.8*d)),e=hit(WIN.u0,Math.min(WIN.v1,9.8*d));
 const pts=[P(a[0],a[1]),P(b[0],b[1]),P(c[0],c[1]),P(e[0],e[1])];
 const id=uid("sh"),fc=uid("fc");
 return `<defs><clipPath id="${fc}"><polygon points="${pt([P(0,0),P(10,0),P(10,10),P(0,10)])}"/></clipPath><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mo.sun}" stop-opacity="${r1(mo.pa*.5)}"/><stop offset="1" stop-color="${mo.sun}" stop-opacity="0"/></linearGradient></defs>`+
  layer("room/light-shaft",poly([P(WIN.u0,0,WIN.v1),P(WIN.u1,0,WIN.v1),P(c[0],c[1]),P(e[0],e[1])],`url(#${id})`,`opacity=".55"`)+poly([P(WIN.u0,0,WIN.v0),P(WIN.u1,0,WIN.v0),P(b[0],b[1]),P(a[0],a[1])],`url(#${id})`,`opacity=".35"`))+
  layer("room/light-patch",`<g clip-path="url(#${fc})">`+poly(pts,mo.sun,`opacity="${r1(Math.min(.85,mo.pa*1.3))}" style="mix-blend-mode:screen"`)+poly(pts,mo.sun,`opacity="${r1(mo.pa*.5)}"`)+
   /* window mullion shadows inside the patch */
   (()=>{const m1=hit(6.4,WIN.v0),m2=hit(6.4,Math.min(WIN.v1,9.8*d));return line(P(m1[0],m1[1]),P(m2[0],m2[1]),"#2A2540",2.4,r1(mo.pa*.35));})()+`</g>`);
}

/* ---------- fixed furniture ---------- */
function bed(H){
 const fr=H.frame,bl=H.blanket;
 let s=aoBox(0,4.2,3.4,5.8,.2)+box(0,4.2,0,3.4,5.8,1.15,fr);
 if(H.wallTex==="block")s+=at(M.FY(10,0),`<rect x="4" y="-9" width="12" height="6" rx="1" fill="${dk(fr,.12)}"/><rect x="18" y="-9" width="12" height="6" rx="1" fill="${dk(fr,.12)}"/><circle cx="10" cy="-6" r=".9" fill="#F4EEE4"/><circle cx="24" cy="-6" r=".9" fill="#F4EEE4"/>`);
 s+=box(0,4.2,0,3.4,.32,H.wallTex==="block"?2.3:2.9,fr)+at(M.FY(4.52,0),`<rect x="4" y="-${H.wallTex==="block"?21:27}" width="26" height="1.4" fill="#fff" opacity=".25"/>`);
 /* mattress with rounded top */
 s+=box(.1,4.3,1.15,3.2,5.6,.75,["#FBF8F2","#E9E1D3","#DCD3C4"]);
 /* blanket: drapes over the front and the side */
 const top=[P(.05,6.2,1.95),P(3.35,6.2,1.95),P(3.35,10.05,1.95),P(.05,10.05,1.95)];
 s+=poly(top,lt(bl,.12))+poly([P(.05,10.05,1.95),P(3.35,10.05,1.95),P(3.35,10.05,1.05),P(.05,10.05,1.15)],bl)+poly([P(3.35,6.2,1.95),P(3.35,10.05,1.95),P(3.35,10.05,1.05),P(3.35,6.2,1.25)],dk(bl,.2));
 s+=at(M.F(1.96),`<path d="M4,64 C14,66 24,62 33,65" stroke="${dk(bl,.2)}" stroke-width="1.2" fill="none" opacity=".6"/><path d="M6,78 C16,80 24,76 32,79" stroke="${dk(bl,.2)}" stroke-width="1.2" fill="none" opacity=".5"/><path d="M2,63 L34,63" stroke="${dk(bl,.25)}" stroke-width="2.4" opacity=".5"/>`);
 s+=at(M.F(1.96),`<rect x="2" y="62" width="32" height="3.4" fill="${lt(bl,.45)}" opacity=".9"/>`);
 /* pillow */
 const pc=P(1.6,5.2,2.15);
 s+=`<path d="M${r1(pc[0]-22)},${r1(pc[1]+2)} C${r1(pc[0]-20)},${r1(pc[1]-10)} ${r1(pc[0]+14)},${r1(pc[1]-14)} ${r1(pc[0]+22)},${r1(pc[1]-2)} C${r1(pc[0]+18)},${r1(pc[1]+10)} ${r1(pc[0]-16)},${r1(pc[1]+12)} ${r1(pc[0]-22)},${r1(pc[1]+2)} Z" fill="#FFFFFF"/><path d="M${r1(pc[0]-8)},${r1(pc[1]+7)} C${r1(pc[0])},${r1(pc[1]+9)} ${r1(pc[0]+10)},${r1(pc[1]+6)} ${r1(pc[0]+18)},${r1(pc[1]+1)}" stroke="#D9D0C2" stroke-width="2" fill="none"/>`;
 /* headboard against the left wall */
 return layer("room/bed",s);
}
function desk(H){
 const c=H.desk;let s=aoBox(5,0,4.2,2.2,.2);
 /* legs and a top, so the floor shows underneath */
 s+=box(5.05,1.75,0,.3,.3,3.0,dk(c,.1))+box(8.85,1.75,0,.3,.3,3.0,dk(c,.1))+box(8.85,.1,0,.3,.3,3.0,dk(c,.1));
 s+=box(7.0,.05,0,2.2,2.0,2.8,c);   /* drawer stack */
 s+=at(M.FY(2.05,0),`<rect x="71.5" y="-26" width="19" height="11" rx="1" fill="${lt(c,.1)}"/><rect x="71.5" y="-13" width="19" height="11" rx="1" fill="${lt(c,.1)}"/><rect x="78" y="-21.5" width="6" height="1.6" rx=".8" fill="${dk(c,.4)}"/><rect x="78" y="-8.5" width="6" height="1.6" rx=".8" fill="${dk(c,.4)}"/>`);
 s+=box(5,0,2.95,4.2,2.2,.25,c);
 return s;
}
/* story details: small things that change with play */
const DETAILS={
 ramen:()=>{const c=P(5.45,1.75,DESK_Z+.25);return `<path d="M${r1(c[0]-5)},${r1(c[1]-9)} L${r1(c[0]+5)},${r1(c[1]-9)} L${r1(c[0]+4)},${r1(c[1])} L${r1(c[0]-4)},${r1(c[1])} Z" fill="#F4EEE4"/><rect x="${r1(c[0]-5)}" y="${r1(c[1]-7)}" width="10" height="2.6" fill="#D9473B"/><ellipse cx="${r1(c[0])}" cy="${r1(c[1]-9)}" rx="5" ry="1.6" fill="#E9D3A6"/><path d="M${r1(c[0]+1)},${r1(c[1]-10)} l3,-6" stroke="#B9874F" stroke-width="1"/>`;},
 fafsa:()=>{const c=P(7.55,1.8,DESK_Z+.26);return at(`translate(${r1(c[0])} ${r1(c[1])}) skewX(-30) scale(1 .58) rotate(8)`,`<rect x="-7" y="-9" width="14" height="18" fill="#FFFFFF"/><rect x="-5" y="-7" width="7" height="1.6" fill="#003C6C"/><rect x="-5" y="-4" width="10" height="1" fill="#9AA6B2"/><rect x="-5" y="-2" width="10" height="1" fill="#9AA6B2"/><rect x="-5" y="0" width="8" height="1" fill="#9AA6B2"/><rect x="1" y="4" width="4" height="3" fill="#FDC700"/>`);},
 textbooks:()=>box(.4,1.0,0,1.1,1.4,.35,"#2A6F9E")+box(.5,1.1,.35,1.0,1.2,.3,"#C9472E")+box(.45,1.05,.65,1.05,1.3,.32,"#E9B935"),
 laundry:()=>{const c=P(2.6,3.2);return contact(r1(c[0]),r1(c[1]),18,6,.8)+`<path d="M${r1(c[0]-16)},${r1(c[1])} C${r1(c[0]-14)},${r1(c[1]-10)} ${r1(c[0]-2)},${r1(c[1]-12)} ${r1(c[0]+4)},${r1(c[1]-8)} C${r1(c[0]+12)},${r1(c[1]-11)} ${r1(c[0]+18)},${r1(c[1]-4)} ${r1(c[0]+14)},${r1(c[1]+2)} Z" fill="#9FC9E0"/><path d="M${r1(c[0]-6)},${r1(c[1]-4)} C${r1(c[0]-2)},${r1(c[1]-12)} ${r1(c[0]+8)},${r1(c[1]-10)} ${r1(c[0]+10)},${r1(c[1]-3)}" fill="#F28AA0"/>`;},
 raincoat:()=>{const c=P(1.0,0,7.4);return `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="1.4" fill="#8A94A2"/><path d="M${r1(c[0])},${r1(c[1])} l-8,6 l-2,22 l18,2 l2,-22 Z" fill="#E8742F"/><path d="M${r1(c[0])},${r1(c[1])} l8,6 l0,22 l-6,2 Z" fill="${dk("#E8742F",.2)}"/>${[0,1,2].map(i=>`<ellipse cx="${r1(c[0]-4+i*4)}" cy="${r1(c[1]+33+i*2)}" rx="1" ry="1.4" fill="#9FC9E0"/>`).join("")}`;},
 pizza:()=>box(3.9,8.3,0,1.6,1.6,.22,"#E9D3A6")+(()=>{const c=P(4.7,9.1,.22);return `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="2" fill="#D9473B" opacity=".6"/>`;})(),
 care:()=>box(1.2,1.4,0,1.4,1.2,1.0,"#C9A577")+(()=>{const a=P(1.2,2.6,1),b=P(2.6,2.6,1);return line(a,b,"#E8E2D6",1.6,.9)+at(M.FY(2.6,0),`<rect x="15" y="-8" width="7" height="4" fill="#fff"/><path d="M16,-6 l5,0" stroke="#D9473B" stroke-width=".8"/>`);})()
};
/* home-specific fixtures, the small truths of each place */
function fixtures(H,home,mo){
 let s="";
 if(home==="campus"){ /* door with a name sign and a lanyard hook, built-in wardrobe edge */
  s+=at(M.Lr,`<rect x="74" y="-66" width="20" height="66" fill="#C8A57D"/><rect x="74" y="-66" width="20" height="66" fill="url(#sc-grain)"/><rect x="76" y="-63" width="16" height="12" rx="1" fill="#FFFFFF"/><path d="M78,-59 h9 M78,-56 h6" stroke="#22677A" stroke-width="1.2"/><circle cx="90" cy="-33" r="1.4" fill="#C9CED6"/><path d="M80,-44 q3,8 6,0" stroke="#22677A" stroke-width="1" fill="none"/><rect x="81.4" y="-38" width="3.4" height="4.4" rx=".6" fill="#FDC700"/>`);
 }
 if(home==="shared"){ /* radiator under the window, a door with a poster from the last tenant */
  s+=at(M.R,`<rect x="50" y="-26" width="28" height="15" rx="2" fill="#E9E3D8"/>${Array.from({length:8},(_,i)=>`<rect x="${52+i*3.2}" y="-25" width="2" height="13" rx="1" fill="#D3CBBE"/>`).join("")}<rect x="49" y="-12" width="30" height="2" fill="#C9C1B4"/>`);
  s+=at(M.Lr,`<rect x="74" y="-68" width="20" height="68" fill="#F7F3EA"/><rect x="77" y="-64" width="14" height="24" fill="#EDE6D8"/><rect x="77" y="-36" width="14" height="30" fill="#EDE6D8"/><circle cx="91" cy="-34" r="1.4" fill="#C9A24A"/>`);
 }
 if(home==="own"){ /* a tiny kitchenette on the left wall: counter, two burners, a kettle */
  s+=box(0,.2,0,1.6,3.4,2.9,"#E9E1D3")+box(0,.15,2.9,1.7,3.5,.22,"#7F8C8D")+at(M.FX(1.6,0),`<rect x="4" y="-27" width="14" height="11" rx="1" fill="#F4EEE4"/><rect x="20" y="-27" width="13" height="11" rx="1" fill="#F4EEE4"/><circle cx="16" cy="-21" r=".9" fill="#7F8C8D"/><circle cx="22" cy="-21" r=".9" fill="#7F8C8D"/>`)+
   (()=>{const c=P(.9,1.3,3.12),k=P(.9,2.8,3.12);return `<ellipse cx="${r1(c[0])}" cy="${r1(c[1])}" rx="6" ry="3" fill="#3A3F4A"/><ellipse cx="${r1(k[0])}" cy="${r1(k[1]-5)}" rx="5" ry="5.5" fill="#E8735A"/><ellipse cx="${r1(k[0]-1.5)}" cy="${r1(k[1]-7)}" rx="1.6" ry="2" fill="#fff" opacity=".5"/><path d="M${r1(k[0]+4)},${r1(k[1]-6)} l4,-2" stroke="#E8735A" stroke-width="2"/>`;})()+
   at(M.Lr,`<rect x="68" y="-66" width="24" height="10" rx="1" fill="#F4EEE4"/><rect x="70" y="-64" width="4" height="6" fill="#C9A577"/><rect x="76" y="-65" width="3" height="7" fill="#22677A"/><rect x="81" y="-63" width="7" height="5" rx="1" fill="#E8735A"/>`);
 }
 if(home==="family"){ /* old trophies, a family photo and growth marks on the door frame */
  s+=at(M.Lr,`<rect x="70" y="-60" width="24" height="2" fill="#A8805C"/><rect x="73" y="-67" width="3" height="7" fill="#E9B935"/><rect x="72" y="-61" width="5" height="1.6" fill="#8A6A3C"/><rect x="80" y="-69" width="10" height="9" fill="#F4EEE4"/><rect x="81" y="-68" width="8" height="7" fill="#9FC9E0"/><circle cx="83.5" cy="-64.6" r="1.2" fill="#E58FB1"/><circle cx="86.5" cy="-64.4" r="1.2" fill="#8A6A3C"/>`+
   `<rect x="96" y="-70" width="3" height="70" fill="#FFFFFF"/>${[-18,-24,-30,-35].map((y,i)=>`<path d="M96.5,${y} h2" stroke="#8A3D2A" stroke-width=".6"/>`).join("")}`);
 }
 if(mo.lamp)s+=layer("room/evening-glow",`<circle cx="${P(7.4,1.4,4)[0]}" cy="${P(7.4,1.4,4)[1]}" r="70" fill="url(#sc-glow)" opacity=".7"/>`);
 return s;
}

/* ---------- room items (20), each drawn for its spot ---------- */
/* wall items are drawn flat in wall space (10px = 1 unit) centered on (0,0), then placed on a wall */
const WALL_ART={
 poster:(sc)=>`<rect x="-10" y="-14" width="20" height="28" fill="#FBF8F2"/><rect x="-8.5" y="-12.5" width="17" height="25" class="f-m"/><circle cx="2" cy="-4" r="4.2" fill="#FDC700"/><path d="M-8.5,7 C-5,0 -1,4 2,-1 C5,3 7,1 8.5,4 L8.5,12.5 L-8.5,12.5 Z" class="f-d"/><path d="M-8.5,10 C-3,6 3,9 8.5,7 L8.5,12.5 L-8.5,12.5 Z" class="f-s"/><rect x="-10" y="-14" width="20" height="28" fill="url(#sc-grain)"/><circle cx="0" cy="-13" r=".9" fill="#D9473B"/>`,
 mirror:()=>`<ellipse cx="0" cy="0" rx="11" ry="13" class="f-m"/><ellipse cx="1" cy="1" rx="11" ry="13" class="f-s" opacity=".5"/><ellipse cx="0" cy="0" rx="8.8" ry="10.8" fill="url(#sc-glass)"/><path d="M-5,-3 L1,-9 M-4,3 L5,-6" stroke="#fff" stroke-width="1.8" opacity=".7"/>`,
 shelf:()=>`<rect x="-13" y="2" width="26" height="2.4" class="f-m"/><rect x="-13" y="4.4" width="26" height="1.4" class="f-s"/><path d="M-10,5.8 l0,3 l3,0 Z M10,5.8 l0,3 l-3,0 Z" class="f-d"/>`+
  `<rect x="-11" y="-9" width="3" height="11" fill="#2A6F9E"/><rect x="-7.6" y="-7" width="2.6" height="9" fill="#E8735A"/><rect x="-4.6" y="-10" width="3" height="12" fill="#E9B935"/><rect x="-1" y="-6" width="2.6" height="8" fill="#22677A" transform="rotate(12 0 2)"/>`+
  `<path d="M5,2 L6,-4 L11,-4 L12,2 Z" fill="#C9472E"/><path d="M8.5,-4 C6,-9 7,-12 8.5,-13 C10,-12 11,-9 8.5,-4" fill="#4E8E57"/>`,
 clock:()=>`<circle cx="0" cy="0" r="6" fill="#FBF8F2"/><circle cx="0" cy="0" r="6" fill="none" stroke="#8A3D2A" stroke-width="1.2"/><path d="M0,0 L0,-4 M0,0 L3,1" stroke="#1E3B33" stroke-width="1" stroke-linecap="round"/>`
};
const FLOOR_ART={
 plant:(x,y)=>{const b=P(x,y,1.1);return floorShadow(x,y,18,8)+cbox(x-.45,y-.45,0,.9,.9,1.1)+`<ellipse cx="${b[0]}" cy="${b[1]}" rx="13" ry="5" fill="#5A3A28"/>`+
  [[-16,30,-26,"#3F7A57"],[-6,36,-8,"#2F6A4A"],[6,34,10,"#4E8E57"],[14,28,28,"#3F7A57"],[0,26,0,"#5A9A5A"],[-10,22,-40,"#4E8E57"],[10,20,44,"#2F6A4A"]].map(([dx,h,a,c])=>{const cx=b[0]+dx*.6,cy=b[1]-h*.45;return `<path d="M${r1(cx)},${r1(cy+h*.45)} C${r1(cx-7)},${r1(cy)} ${r1(cx-5)},${r1(cy-h*.5)} ${r1(cx)},${r1(cy-h*.55)} C${r1(cx+5)},${r1(cy-h*.5)} ${r1(cx+7)},${r1(cy)} ${r1(cx)},${r1(cy+h*.45)} Z" fill="${c}" transform="rotate(${a} ${r1(b[0])} ${r1(b[1])})"/><path d="M${r1(cx)},${r1(cy+h*.4)} L${r1(cx)},${r1(cy-h*.4)}" stroke="#fff" stroke-opacity=".25" stroke-width="1" transform="rotate(${a} ${r1(b[0])} ${r1(b[1])})"/>`;}).join("");},
 beanbag:(x,y)=>{const b=P(x,y);return floorShadow(x,y,30,12)+`<path d="M${b[0]-28},${b[1]+2} C${b[0]-32},${b[1]-22} ${b[0]-16},${b[1]-40} ${b[0]},${b[1]-38} C${b[0]+18},${b[1]-38} ${b[0]+32},${b[1]-22} ${b[0]+28},${b[1]+2} C${b[0]+14},${b[1]+10} ${b[0]-14},${b[1]+10} ${b[0]-28},${b[1]+2} Z" class="f-m"/>`+
  `<path d="M${b[0]+4},${b[1]-38} C${b[0]+20},${b[1]-36} ${b[0]+32},${b[1]-22} ${b[0]+28},${b[1]+2} C${b[0]+20},${b[1]+7} ${b[0]+10},${b[1]+8} ${b[0]+2},${b[1]+8} C${b[0]+12},${b[1]-8} ${b[0]+12},${b[1]-24} ${b[0]+4},${b[1]-38} Z" class="f-s"/>`+
  `<path d="M${b[0]-14},${b[1]-18} C${b[0]-6},${b[1]-24} ${b[0]+6},${b[1]-24} ${b[0]+14},${b[1]-17}" class="s-d" stroke-width="2.4" fill="none" opacity=".6"/><path d="M${b[0]-20},${b[1]-24} C${b[0]-16},${b[1]-32} ${b[0]-8},${b[1]-35} ${b[0]},${b[1]-35}" stroke="#fff" stroke-opacity=".35" stroke-width="4" fill="none" stroke-linecap="round"/>`;},
 floorlamp:(x,y)=>{const b=P(x,y),t=P(x,y,6);return floorShadow(x,y,12,5)+`<circle cx="${t[0]}" cy="${t[1]+8}" r="50" fill="url(#sc-glow)"/><ellipse cx="${b[0]}" cy="${b[1]}" rx="10" ry="4.4" fill="#3E4652"/><line x1="${b[0]}" y1="${b[1]}" x2="${t[0]}" y2="${t[1]}" stroke="#3E4652" stroke-width="2.6"/><line x1="${b[0]-1}" y1="${b[1]}" x2="${t[0]-1}" y2="${t[1]}" stroke="#fff" stroke-opacity=".3" stroke-width=".8"/>`+
  `<path d="M${t[0]-10},${t[1]-15} L${t[0]+10},${t[1]-15} L${t[0]+15},${t[1]+4} L${t[0]-15},${t[1]+4} Z" class="f-m"/><path d="M${t[0]},${t[1]-15} L${t[0]+10},${t[1]-15} L${t[0]+15},${t[1]+4} L${t[0]},${t[1]+4} Z" class="f-s"/><ellipse cx="${t[0]}" cy="${t[1]+4}" rx="15" ry="3" fill="#FFE7A8"/>`;},
 hamper:(x,y)=>floorShadow(x,y,14,6)+cbox(x-.45,y-.45,0,.9,.9,1.6)+at(M.FY(y+.45,0),Array.from({length:4},(_,i)=>`<path d="M${r1((x-.45)*10+1+i*2.2)},-1 l0,-14" class="s-d" stroke-width=".7" opacity=".5"/>`).join(""))+(()=>{const t=P(x,y,1.6);return `<ellipse cx="${t[0]}" cy="${t[1]-3}" rx="11" ry="6" fill="#9FC9E0"/><ellipse cx="${t[0]+5}" cy="${t[1]-6}" rx="6" ry="4" fill="#F28AA0"/><path d="M${t[0]-6},${t[1]-6} q-6,6 -4,12" stroke="#F4EEE4" stroke-width="3" fill="none"/>`;})(),
 fridge:(x,y)=>floorShadow(x,y,20,9)+cbox(x-.65,y-.65,0,1.3,1.3,2.6)+(()=>{const a=P(x+.65,y-.25,2.2),b=P(x+.65,y-.25,1.5);return line(a,b,"#9DB2C7",2.6,1,'stroke-linecap="round"')+line(P(x+.65,y-.65,1.85),P(x+.65,y+.65,1.85),"#2A2540",1,.25)+at(M.FX(x+.65,0),`<rect x="${r1(-(y-.2)*10)}" y="-17" width="4" height="4" fill="#FDC700"/><rect x="${r1(-(y+.3)*10)}" y="-21" width="3" height="5" fill="#E8735A"/>`);})(),
 chair:(x,y)=>{const b=P(x,y,0),s=P(x,y,1.6);return floorShadow(x,y,16,7)+`<line x1="${b[0]}" y1="${b[1]}" x2="${s[0]}" y2="${s[1]}" stroke="#3E4652" stroke-width="3"/>`+[[-12,3],[12,-3],[-10,-4],[10,4]].map(([dx,dy])=>`<path d="M${b[0]},${b[1]} l${dx},${dy}" stroke="#3E4652" stroke-width="2.6" stroke-linecap="round"/><circle cx="${b[0]+dx}" cy="${b[1]+dy+1}" r="1.8" fill="#2A2540"/>`).join("")+cbox(x-.55,y-.55,1.6,1.1,1.1,.32)+cbox(x-.6,y-.55,1.92,.22,1.1,1.6);},
 guitar:(x,y)=>{const b=P(x,y,.6);return floorShadow(x,y,12,6)+`<g transform="rotate(-12 ${b[0]} ${b[1]})"><rect x="${b[0]-2.4}" y="${b[1]-62}" width="4.8" height="46" rx="2" fill="#6E4A30"/><rect x="${b[0]-4}" y="${b[1]-67}" width="8" height="8" rx="2" fill="#3A2A1C"/>`+
  `<path d="M${b[0]},${b[1]-24} C${b[0]-12},${b[1]-26} ${b[0]-12},${b[1]-10} ${b[0]-8},${b[1]-6} C${b[0]-16},${b[1]} ${b[0]-12},${b[1]+14} ${b[0]},${b[1]+14} C${b[0]+12},${b[1]+14} ${b[0]+16},${b[1]} ${b[0]+8},${b[1]-6} C${b[0]+12},${b[1]-10} ${b[0]+12},${b[1]-26} ${b[0]},${b[1]-24} Z" class="f-m"/>`+
  `<path d="M${b[0]+2},${b[1]-24} C${b[0]+12},${b[1]-24} ${b[0]+12},${b[1]-10} ${b[0]+8},${b[1]-6} C${b[0]+16},${b[1]} ${b[0]+12},${b[1]+14} ${b[0]+2},${b[1]+14} Z" class="f-s"/><circle cx="${b[0]}" cy="${b[1]-10}" r="3.8" fill="#2A1E16"/><rect x="${b[0]-6}" y="${b[1]+4}" width="12" height="2.4" fill="#2A1E16"/>`+
  [-1.2,0,1.2].map(d=>`<line x1="${b[0]+d}" y1="${b[1]-60}" x2="${b[1]?b[0]+d:0}" y2="${b[1]+5}" stroke="#E9E3D8" stroke-width=".4" opacity=".8"/>`).join("")+`</g>`;},
 rug:()=>""
};
const DESK_ART={
 desklamp:(x,y)=>{const b=P(x,y,DESK_Z),t=P(x-.25,y,DESK_Z+1.7);return `<circle cx="${t[0]}" cy="${t[1]+12}" r="42" fill="url(#sc-glow)"/><ellipse cx="${b[0]}" cy="${b[1]}" rx="8" ry="3.6" fill="#3E4652"/><path d="M${b[0]},${b[1]} L${b[0]-7},${b[1]-12} L${t[0]},${t[1]}" stroke="#3E4652" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`+
  `<path d="M${t[0]-9},${t[1]-3} L${t[0]+5},${t[1]-7} L${t[0]+9},${t[1]+5} L${t[0]-5},${t[1]+9} Z" class="f-m"/><path d="M${t[0]+5},${t[1]-7} L${t[0]+9},${t[1]+5} L${t[0]+2},${t[1]+7} Z" class="f-s"/><ellipse cx="${t[0]+2}" cy="${t[1]+7}" rx="6" ry="2.4" fill="#FFE7A8" transform="rotate(-20 ${t[0]+2} ${t[1]+7})"/>`;},
 succulent:(x,y)=>cbox(x-.3,y-.3,DESK_Z,.6,.6,.55)+(()=>{const t=P(x,y,DESK_Z+.55);return [[-6,-24,"#7DBF8E"],[0,0,"#5FA877"],[6,24,"#7DBF8E"],[-3,-50,"#8FCB9C"],[3,50,"#8FCB9C"]].map(([d,a,c])=>`<ellipse cx="${t[0]+d}" cy="${t[1]-5}" rx="3.4" ry="7.5" fill="${c}" transform="rotate(${a} ${t[0]+d} ${t[1]})"/>`).join("");})(),
 candle:(x,y)=>cbox(x-.3,y-.3,DESK_Z,.6,.6,.7)+(()=>{const t=P(x,y,DESK_Z+.7);return `<circle cx="${t[0]}" cy="${t[1]-6}" r="22" fill="url(#sc-glow)"/><path d="M${t[0]},${t[1]-2} l0,-3" stroke="#3A3F4A" stroke-width="1"/><path d="M${t[0]},${t[1]-12} C${t[0]+4},${t[1]-7} ${t[0]+3},${t[1]-4} ${t[0]},${t[1]-4} C${t[0]-3},${t[1]-4} ${t[0]-4},${t[1]-7} ${t[0]},${t[1]-12} Z" fill="#FFB347"/><path d="M${t[0]},${t[1]-9} C${t[0]+1.6},${t[1]-6.5} ${t[0]+1.2},${t[1]-5} ${t[0]},${t[1]-5} C${t[0]-1.2},${t[1]-5} ${t[0]-1.6},${t[1]-6.5} ${t[0]},${t[1]-9} Z" fill="#FFF2C8"/>`;})(),
 record:(x,y)=>cbox(x-.8,y-.6,DESK_Z,1.6,1.2,.35)+(()=>{const t=P(x,y,DESK_Z+.35);return `<ellipse cx="${t[0]}" cy="${t[1]}" rx="14" ry="7" fill="#1E2230"/><ellipse cx="${t[0]}" cy="${t[1]}" rx="10" ry="5" fill="none" stroke="#3A3F4A" stroke-width=".6"/><ellipse cx="${t[0]}" cy="${t[1]}" rx="3.6" ry="1.8" fill="#E8735A"/><path d="M${t[0]+16},${t[1]-6} L${t[0]+7},${t[1]+1}" stroke="#C9CED6" stroke-width="1.6" stroke-linecap="round"/>`;})(),
 monitor:(x,y)=>{const b=P(x,y,DESK_Z);return `<rect x="${b[0]-2.5}" y="${b[1]-15}" width="5" height="15" fill="#3E4652"/><ellipse cx="${b[0]}" cy="${b[1]}" rx="9" ry="3.6" fill="#3E4652"/>`+at(M.FY(y-.1,DESK_Z),`<rect x="${r1((x-1.05)*10)}" y="-28" width="21" height="14" rx="1.2" class="f-m"/><rect x="${r1((x-.95)*10)}" y="-27" width="19" height="12" rx=".6" fill="#1E3B33"/><rect x="${r1((x-.85)*10)}" y="-26" width="9" height="2" fill="#7FB8D6"/><rect x="${r1((x-.85)*10)}" y="-23" width="14" height="1.2" fill="#4E8E8F"/><rect x="${r1((x-.85)*10)}" y="-21" width="11" height="1.2" fill="#4E8E8F"/><path d="M${r1((x-.95)*10)},-27 l6,0 l-5,12 l-1,0 Z" fill="#fff" opacity=".1"/>`);},
 speaker:(x,y)=>cbox(x-.3,y-.3,DESK_Z,.6,.6,1.1)+at(M.FY(y+.3,DESK_Z),`<circle cx="${r1(x*10)}" cy="-4" r="2.4" class="f-d"/><circle cx="${r1(x*10)}" cy="-8.6" r="1.2" class="f-d"/>`),
 coffee:(x,y)=>cbox(x-.35,y-.35,DESK_Z,.7,.7,1.2)+at(M.FY(y+.35,DESK_Z),`<rect x="${r1((x-.25)*10)}" y="-6.5" width="5" height="4.5" rx=".8" fill="#E9F4F8" opacity=".8"/><rect x="${r1((x-.25)*10)}" y="-4.5" width="5" height="2.5" fill="#6B4226"/><rect x="${r1((x-.3)*10)}" y="-11" width="6" height="2" fill="#E9B935"/>`)
};
/* curtains and string lights hang at fixed places */
function curtains(){
 const panel=(a,b)=>at(M.R,`<path d="M${a},-89 L${b},-89 C${b+1},-70 ${b-1},-55 ${b+1},-43 L${a-1},-43 C${a+1},-60 ${a-1},-75 ${a},-89 Z" class="f-m"/><path d="M${(a+b)/2},-89 L${b},-89 C${b+1},-70 ${b-1},-55 ${b+1},-43 L${(a+b)/2+1},-43 C${(a+b)/2+2},-60 ${(a+b)/2},-75 ${(a+b)/2},-89 Z" class="f-s" opacity=".8"/>`+[.25,.75].map(f=>`<path d="M${a+(b-a)*f},-88 C${a+(b-a)*f-1},-70 ${a+(b-a)*f+1},-56 ${a+(b-a)*f},-44" class="s-d" stroke-width=".8" fill="none" opacity=".5"/>`).join(""));
 return at(M.R,`<rect x="40" y="-91" width="48" height="1.6" rx=".8" fill="#6E4A30"/>`)+panel(41,49)+panel(79,87);
}
function stringLights(){
 const seg=(T,a,b)=>{let pts=[],bulbs="";for(let i=0;i<=14;i++){const x=a+(b-a)*i/14,y=-96+Math.sin(i/14*Math.PI)*5;pts.push([x,y]);if(i%2)bulbs+=`<circle cx="${r1(x)}" cy="${r1(y+2.4)}" r="4.4" fill="url(#sc-glow)"/><ellipse cx="${r1(x)}" cy="${r1(y+2.2)}" rx="1.1" ry="1.6" class="f-m"/><ellipse cx="${r1(x-.3)}" cy="${r1(y+1.8)}" rx=".4" ry=".6" fill="#fff" opacity=".8"/>`;}
  return at(T,`<polyline points="${pts.map(p=>p.map(r1).join(",")).join(" ")}" fill="none" stroke="#4A5466" stroke-width=".6"/>${bulbs}`);};
 return seg(M.Lr,4,97)+seg(M.R,3,96);
}
function rug(){
 return at(M.F(.02),`<rect x="38" y="42" width="48" height="46" rx="3" class="f-m"/><rect x="38" y="42" width="48" height="46" rx="3" fill="url(#sc-grain)"/><rect x="42" y="46" width="40" height="38" rx="2" fill="none" stroke="#FBF8F2" stroke-opacity=".75" stroke-width="1.4" stroke-dasharray="3 3"/><rect x="44" y="50" width="36" height="3" class="f-s"/><rect x="44" y="77" width="36" height="3" class="f-s"/><rect x="44" y="55" width="36" height="1.4" class="f-l"/><rect x="44" y="74" width="36" height="1.4" class="f-l"/>`+
  Array.from({length:12},(_,i)=>`<path d="M${40+i*4},88 l0,2.4" class="s-l" stroke-width=".9"/>`).join(""));
}

/* ---------- edit mode: numbered dashed tiles ---------- */
function slotMarker(kind,i,x,y,z=0){
 const sm=kind==="desk",c=P(x,y,z),label=`${kind==="wall"?"W":kind==="desk"?"D":"F"}${i+1}`;
 const shape=kind==="wall"?"":`<path d="M${r1(c[0])},${r1(c[1]-9)} l18,9 -18,9 -18,-9 Z" fill="#FBF8F2" fill-opacity=".55" stroke="#22677A" stroke-width="1.4" stroke-dasharray="3 2.4"/>`;
 return layer(`room/${kind}-slot-${i+1}`,(sm?"":shape)+`<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="${sm?5.6:7.5}" fill="#22677A" stroke="#FBF8F2" stroke-width="1"/><text x="${r1(c[0])}" y="${r1(c[1]+(sm?2.4:3))}" font-family="Figtree,system-ui,sans-serif" font-size="${sm?6.4:8}" font-weight="700" fill="#fff" text-anchor="middle">${label}</text>`,`data-slot="${kind}-${i+1}"`);
}
function wallMarker(sl,i){
 const T=sl.w==="L"?M.Lr:M.R,u=sl.w==="L"?(10-sl.u)*10:sl.u*10,v=-sl.v*10,w=sl.s*20,h=sl.s*24;
 return layer(`room/wall-slot-${i+1}`,at(T,`<rect x="${r1(u-w/2)}" y="${r1(v-h/2)}" width="${r1(w)}" height="${r1(h)}" rx="2" fill="#FBF8F2" fill-opacity=".5" stroke="#22677A" stroke-width="1.2" stroke-dasharray="3 2.4"/>`)+(()=>{const c=sl.w==="L"?P(0,sl.u,sl.v):P(sl.u,0,sl.v);return `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="7.5" fill="#22677A"/><text x="${r1(c[0])}" y="${r1(c[1]+3)}" font-family="Figtree,system-ui,sans-serif" font-size="8" font-weight="700" fill="#fff" text-anchor="middle">W${i+1}</text>`;})(),`data-slot="wall-${i+1}"`);
}

/* ---------- the room ---------- */
function room(o={}){
 const home=HOMES[o.home]?o.home:"campus",H=HOMES[home],mo=monthOf(o.month!=null?o.month:1);
 const items=(o.items||[]).slice();
 const placed={wall:[],floor:[],desk:[]};items.forEach(i=>{(placed[i.slot]||placed.floor).push(i);});
 const used={wall:0,floor:0,desk:0};
 let s="";
 /* slab, walls, cut edges */
 s+=layer("room/slab",poly([P(0,10,0),P(10,10,0),P(10,10,-.7),P(0,10,-.7)],dk(H.floor,.28))+poly([P(10,0,0),P(10,10,0),P(10,10,-.7),P(10,0,-.7)],dk(H.floor,.38))+contact(180,292,170,10,.8));
 s+=layer("room/wall-left",poly([P(0,0),P(0,10),P(0,10,10),P(0,0,10)],H.lw)+wallTex(H,"L")+at(M.Lr,`<rect x="0" y="-100" width="100" height="100" fill="url(#sc-grain)"/>`)+
  /* corner shadow and a warm wash from the window */
  poly([P(0,0),P(0,2.2),P(0,2.2,10),P(0,0,10)],"#2A2540",`opacity=".08"`));
 s+=layer("room/wall-right",poly([P(0,0),P(10,0),P(10,0,10),P(0,0,10)],H.rw)+wallTex(H,"R")+at(M.R,`<rect x="0" y="-100" width="100" height="100" fill="url(#sc-grain)"/>`)+poly([P(0,0),P(1.4,0),P(1.4,0,10),P(0,0,10)],"#2A2540",`opacity=".06"`));
 s+=layer("room/floor",poly([P(0,0),P(10,0),P(10,10),P(0,10)],H.floor)+floorTex(H)+at(M.F(0),`<rect x="0" y="0" width="100" height="100" fill="url(#sc-grain)"/>`)+
  /* ambient occlusion where floor meets walls */
  poly([P(0,0),P(10,0),P(10,.9),P(.9,.9),P(.9,10),P(0,10)],"#2A2540",`opacity=".12"`));
 /* baseboards */
 s+=box(0,0,0,.12,10,.35,H.trim,{rim:false})+box(0,0,0,10,.12,.35,H.trim,{rim:false});
 /* wall cut edges (thickness) */
 const T=.32;s+=layer("room/wall-cut",poly([P(0,10,10),P(-T,10+T,10),P(-T,10+T,-.7),P(0,10,-.7)],H.cut)+poly([P(0,0,10),P(-T,-T,10),P(-T,10+T,10),P(0,10,10)],lt(H.cut,.45))+poly([P(0,0,10),P(10,0,10),P(10+T,-T,10),P(-T,-T,10)],lt(H.cut,.45))+poly([P(10,0,10),P(10+T,-T,10),P(10+T,-T,-.7),P(10,0,-.7)],dk(H.cut,.06)));
 /* window */
 s+=layer("room/window",at(M.R,windowView(H,mo,o)+windowFrame(H,mo)));
 if(placed.wall.some(i=>i.art==="curtains"))s+=styled(placed.wall.find(i=>i.art==="curtains").color,curtains(),"room/curtains");
 s+=fixtures(H,home,mo);
 /* wall items */
 placed.wall.filter(i=>i.art!=="lights"&&i.art!=="curtains").forEach(i=>{const k=used.wall++,sl=WALL_SLOTS[k];if(!sl||!WALL_ART[i.art])return;
  const T=sl.w==="L"?M.Lr:M.R,u=sl.w==="L"?(10-sl.u)*10:sl.u*10;
  s+=styled(i.color,at(T,`<g transform="translate(${r1(u)} ${r1(-sl.v*10)}) scale(${sl.s})"><g transform="translate(1.2 1.4)" opacity=".18">${WALL_ART[i.art]().replace(/class="f-[mlsd]"/g,'fill="#2A2540"').replace(/fill="(#[0-9A-Fa-f]{6}|url\(#sc-glass\))"/g,'fill="#2A2540"')}</g>${WALL_ART[i.art]()}</g>`),`room/wall-slot-${k+1}`);});
 const lights=placed.wall.find(i=>i.art==="lights");
 if(lights)s+=styled(lights.color,stringLights(),"room/string-lights");
 /* light from the window lands on the floor before anything stands on it */
 const rugI=placed.floor.find(i=>i.art==="rug");
 if(rugI)s+=styled(rugI.color,rug(),"room/rug");
 s+=lightPatch(mo);
 /* objects, sorted back to front */
 const obj=[];
 obj.push({d:8.8,s:bed(H)});
 let deskS=desk(H);
 const dk2=DESK_SLOTS.slice();
 const dItems=placed.desk.map(i=>{const k=used.desk++;const a=dk2[k];if(!a||!DESK_ART[i.art])return null;return {d:a[0]+a[1],s:styled(i.color,DESK_ART[i.art](a[0],a[1]),`room/desk-slot-${k+1}`)};}).filter(Boolean).sort((p,q)=>p.d-q.d);
 if(!placed.desk.length)deskS+=box(5.6,.5,DESK_Z+.25,1.2,.8,.3,"#2A6F9E")+box(5.7,.55,DESK_Z+.55,1.0,.7,.25,"#E9B935");
 const det=o.details||[];
 obj.push({d:8.2,s:layer("room/desk",deskS+dItems.map(x=>x.s).join("")+(det.includes("ramen")?DETAILS.ramen():"")+(det.includes("fafsa")?DETAILS.fafsa():""))});
 placed.floor.filter(i=>i.art!=="rug").forEach(i=>{let a;const k=used.floor;if(i.art==="chair"){a=[7.1,3.1];}else{a=FLOOR_SLOTS[used.floor++];}if(!a||!FLOOR_ART[i.art])return;obj.push({d:a[0]+a[1],s:styled(i.color,FLOOR_ART[i.art](a[0],a[1]),i.art==="chair"?"room/desk-chair":`room/floor-slot-${k+1}`)});});
 ["textbooks","laundry","care","pizza"].forEach(k=>{if(det.includes(k))obj.push({d:k==="pizza"?13:k==="laundry"?5.8:2.5,s:layer("room/detail-"+k,DETAILS[k]())});});
 if(det.includes("raincoat"))s+=layer("room/detail-raincoat",DETAILS.raincoat());
 if(o.slug!==false){const sl=P(5.9,6.2);obj.push({d:12,s:`<g data-layer="room/slug" transform="translate(${r1(sl[0]-66)} ${r1(sl[1]-84)}) scale(.48)">${SA.slug({look:o.look,wear:o.wear,mood:o.mood,w:280})}</g>`});}
 s+=obj.sort((a,b)=>a.d-b.d).map(x=>x.s).join("");
 /* the month's color wash over the whole room */
 s+=layer("room/month-tint",poly([P(0,0,10),P(10,0,10),P(10,0,0),P(10,10,0),P(0,10,0),P(0,10,10)],mo.tint[0],`opacity="${mo.tint[1]}" style="mix-blend-mode:multiply"`));
 if(o.edit){const cap=o.caps||{wall:6,floor:8,desk:4};WALL_SLOTS.forEach((sl,i)=>{if(i>=used.wall&&i<cap.wall)s+=wallMarker(sl,i);});FLOOR_SLOTS.forEach((f,i)=>{if(i>=used.floor&&i<cap.floor)s+=slotMarker("floor",i,f[0],f[1]);});DESK_SLOTS.forEach((f,i)=>{if(i>=used.desk&&i<cap.desk)s+=slotMarker("desk",i,f[0],f[1],DESK_Z+.26);});}
 const label=`${H.label} in ${mo.n}`;
 return `<svg viewBox="4 0 352 304" class="room sc" role="img" aria-label="${esc(o.label||label)}">${s}</svg>`;
}
Object.assign(SA,{room,HOMES,MONTHS,MKEYS,monthOf,WALL_SLOTS,FLOOR_SLOTS,DESK_SLOTS,P,isoBox:box,isoCbox:cbox,ISO_M:M,WALL_ART,FLOOR_ART,DESK_ART});
})();
