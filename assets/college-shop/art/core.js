/* Slug College art, part 1 of 6: shared helpers.
   Art direction "Fog and Redwood": one warm light from the upper left, three tones per material
   (light, main, shade), no outlines, soft contact shadows and a fine paper grain.
   Colorways never change a drawing. A drawing reads CSS variables:
     --item-main, --item-light, --item-shade, --item-deep    (clothes, room items, icons)
     --slug-base, --slug-light, --slug-shade, --slug-spot   (the slug's body)
   through the classes .f-m .f-l .f-s .f-d (fill) and .s-m .s-l .s-s .s-d (stroke).
   Layers carry data-layer="slug/body", "room/wall-slot-1" and so on, so a developer can find them. */
(function(){
const SA=window.__SA={};
let N=0;SA.uid=p=>"sa"+p+(N++).toString(36);
SA.esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- palette ---------- */
SA.PAL={fog:"#F4EEE4",canopy:"#1E3B33",redwood:"#8A3D2A",banana:"#FDC700",pacific:"#22677A",navy:"#003C6C",
 ink:"#1E3B33",paper:"#FBF8F2",shadow:"#2A2540",light:"#FFF4DC"};

/* ---------- color math ---------- */
const rgb=h=>{h=String(h||"#888").replace("#","");if(h.length===3)h=h.split("").map(c=>c+c).join("");const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255];};
const hex=a=>"#"+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("");
SA.mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return hex(x.map((v,i)=>v+(y[i]-v)*t));};
SA.lum=h=>{const[r,g,b]=rgb(h);return(.299*r+.587*g+.114*b)/255;};
/* warm light, cool shadow: the light tone leans toward lamp cream, the shade toward dusk violet */
SA.tones=c=>{const L=SA.lum(c);return{
 m:c,
 l:SA.mix(c,"#FFF6E2",L>.75?.45:.28),
 s:SA.mix(c,"#2E2A4A",L<.25?.32:.26),
 d:SA.mix(c,"#1D1830",L<.25?.5:.46)};};
SA.vars=(c,prefix="item")=>{const t=SA.tones(c);return `--${prefix}-main:${t.m};--${prefix}-light:${t.l};--${prefix}-shade:${t.s};--${prefix}-deep:${t.d}`;};
SA.dk=(c,a=.22)=>SA.mix(c,"#1D1830",a);SA.lt=(c,a=.22)=>SA.mix(c,"#FFF6E2",a);

/* ---------- shared CSS and defs (injected once per page) ---------- */
SA.CSS=`.f-m{fill:var(--item-main)}.f-l{fill:var(--item-light)}.f-s{fill:var(--item-shade)}.f-d{fill:var(--item-deep)}
.s-m{stroke:var(--item-main)}.s-l{stroke:var(--item-light)}.s-s{stroke:var(--item-shade)}.s-d{stroke:var(--item-deep)}
.f-sb{fill:var(--slug-base)}.f-sl{fill:var(--slug-light)}.f-ss{fill:var(--slug-shade)}.f-sp{fill:var(--slug-spot)}
.s-sb{stroke:var(--slug-base)}.s-sl{stroke:var(--slug-light)}.s-ss{stroke:var(--slug-shade)}.s-sp{stroke:var(--slug-spot)}
.sc-stop-l{stop-color:var(--slug-light)}.sc-stop-b{stop-color:var(--slug-base)}.sc-stop-s{stop-color:var(--slug-shade)}
.sc-stop-il{stop-color:var(--item-light)}.sc-stop-im{stop-color:var(--item-main)}.sc-stop-is{stop-color:var(--item-shade)}
svg.sc{overflow:visible}svg.sh-head{overflow:hidden}`;
/* paper grain: a 48px tile of tiny light and dark specks, used at low opacity over flat fills */
function grainTile(){let s="",seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<150;i++){const x=(r()*48).toFixed(1),y=(r()*48).toFixed(1),rr=(.35+r()*.75).toFixed(2),w=r()>.5;
  s+=`<circle cx="${x}" cy="${y}" r="${rr}" fill="${w?"#fff":"#1D1830"}" opacity="${(w?.05+r()*.06:.03+r()*.05).toFixed(2)}"/>`;}
 return s;}
SA.DEFS=`<pattern id="sc-grain" width="48" height="48" patternUnits="userSpaceOnUse">${grainTile()}</pattern>
<pattern id="sc-grain-fine" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="scale(.5)">${grainTile()}</pattern>
<radialGradient id="sc-contact" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2A2540" stop-opacity=".32"/><stop offset=".6" stop-color="#2A2540" stop-opacity=".12"/><stop offset="1" stop-color="#2A2540" stop-opacity="0"/></radialGradient>
<radialGradient id="sc-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".75"/><stop offset=".5" stop-color="#FFD98A" stop-opacity=".25"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>
<linearGradient id="sc-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="sc-ao-up" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2A2540" stop-opacity=".28"/><stop offset="1" stop-color="#2A2540" stop-opacity="0"/></linearGradient>
<linearGradient id="sc-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9F4F8"/><stop offset="1" stop-color="#B9D6E2"/></linearGradient>`;
SA.ensure=function(){
 if(typeof document==="undefined"||document.getElementById("sc-art-defs"))return;
 const st=document.createElement("style");st.id="sc-art-css";st.textContent=SA.CSS;document.head.appendChild(st);
 const d=document.createElementNS("http://www.w3.org/2000/svg","svg");d.id="sc-art-defs";d.setAttribute("aria-hidden","true");
 d.setAttribute("width","0");d.setAttribute("height","0");d.style.cssText="position:absolute;width:0;height:0;overflow:hidden";
 d.innerHTML=`<defs>${SA.DEFS}</defs>`;(document.body||document.documentElement).appendChild(d);
};
if(typeof document!=="undefined"){if(document.body)SA.ensure();else document.addEventListener("DOMContentLoaded",SA.ensure);}

/* ---------- drawing helpers ---------- */
SA.clip=(path,inner)=>{const id=SA.uid("c");return `<clipPath id="${id}"><path d="${path}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;};
SA.grain=(o=1)=>`<rect x="-400" y="-400" width="1400" height="1400" fill="url(#sc-grain)" opacity="${o}"/>`;
SA.contact=(cx,cy,rx,ry,o=1)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#sc-contact)" opacity="${o}"/>`;
SA.layer=(name,inner,extra="")=>`<g data-layer="${name}"${extra?" "+extra:""}>${inner}</g>`;
SA.styled=(c,inner,name,prefix="item")=>`<g${name?` data-layer="${name}"`:""} style="${SA.vars(c,prefix)}">${inner}</g>`;
/* a soft highlight stroke along a path, for rim light on top edges */
SA.rim=(d,w=4,o=.5)=>`<path d="${d}" fill="none" stroke="#FFF8EA" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
SA.round=v=>Math.round(v*10)/10;
})();
