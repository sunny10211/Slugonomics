/* ======================= SLUG COLLEGE: RETRO FRONT PAGE =======================
   The screens before the game starts (profile, welcome back, quick check, start college) use a retro,
   pixel-art look, combining ideas from Slug Freshman by Dutch Turner: a pixel redwood sunset,
   a slug crawling across it with a slime trail, framed pixel panels and a make-your-slug maker.
   The pixel slug is the player's real slug, drawn small and blown up, so it matches the game. */
(function(){
if(typeof render!=="function")return;
const SA=window.__SA,A=window.SHOPART;
const FRONT=["start","profile","picker","create","check"];
const isFront=()=>FRONT.includes(UI.screen)||!C;
const reduce=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

/* the slug as a standalone SVG image (its shared gradients and grain travel with it) */
function standalone(look){
 let s=A.slug({look:Object.assign({blush:true,spots:true},look||{}),mood:"happy",label:"Your slug"});
 s=s.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="280" height="204" ');
 return s.replace(/(<svg[^>]*>)/,`$1<style>${SA.CSS||""}</style><defs>${SA.DEFS||""}</defs>`);
}
const cache={};
/* draw it into a tiny canvas, then let CSS blow it up with hard pixel edges */
function drawPx(cv){
 let look={};try{look=JSON.parse(cv.dataset.pxlook||"{}");}catch(e){}
 const across=+cv.dataset.pxn||64,w=+cv.dataset.pxw||160,h=Math.round(across*204/280);
 cv.width=across;cv.height=h;cv.style.width=w+"px";cv.style.height=Math.round(w*204/280)+"px";
 const key=JSON.stringify(look)+across;
 const paint=img=>{const c=cv.getContext("2d");c.imageSmoothingEnabled=true;c.clearRect(0,0,across,h);c.drawImage(img,0,0,across,h);
  try{const d=c.getImageData(0,0,across,h),p=d.data;
   for(let i=0;i<p.length;i+=4){p[i+3]=p[i+3]>110?255:0;for(let k=0;k<3;k++)p[i+k]=Math.round(p[i+k]/24)*24;} /* hard edges, fewer colors */
   c.putImageData(d,0,0);}catch(e){/* some browsers won't let us read an SVG back; the plain small drawing still looks pixelated */}};
 if(cache[key]&&cache[key].complete){paint(cache[key]);return;}
 const img=new Image();img.onload=()=>paint(img);img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(standalone(look));cache[key]=img;
}
function heroLook(){
 if(UI.screen==="profile"&&UI.pf&&UI.pf.look)return UI.pf.look;
 if(typeof PROF!=="undefined"&&PROF&&PROF.look)return PROF.look;
 return {body:"banana",eyes:"round",mouth:"smile"};
}
const _render=render;
render=function(){
 _render.apply(this,arguments);
 const front=isFront();
 document.body.classList.toggle("front-retro",front);
 if(front){
  const hero=document.querySelector("#app .hero");
  if(hero&&!hero.querySelector(".rt-crawler")){
   hero.insertAdjacentHTML("afterbegin",`<div class="rt-scene" aria-hidden="true"><div class="rt-trail"></div><canvas class="pxslug rt-crawler" data-pxlook='${SA.esc(JSON.stringify(heroLook()))}' data-pxn="46" data-pxw="92"></canvas></div>`);
   if(reduce())hero.classList.add("rt-still");
  }
 }
 const cr=document.querySelector("#app .credit");if(cr&&front&&!cr.querySelector(".rt-cr"))cr.insertAdjacentHTML("beforeend",`<span class="rt-cr"> · Retro look from Slug Freshman by <b>Dutch Turner</b></span>`);
 document.querySelectorAll("canvas.pxslug").forEach(drawPx);
};
render(); /* the first paint ran before this file loaded */
})();
