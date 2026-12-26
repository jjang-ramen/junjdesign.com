(()=>{
'use strict';
const all=(selector,parent=document)=>[...parent.querySelectorAll(selector)];
for (let pager of all('[data-pager]')){
 const pages=all('[data-frame]',pager),out=pager.querySelector('[data-page]');
 let n=0;
 const show=i=>{n=(i+pages.length)%pages.length;pages.forEach((p,j)=>p.hidden=j!==n);out.textContent=pages[n].dataset.frame;all('[data-skip]',pager.parentNode).forEach(b=>b.setAttribute('aria-pressed',String(n===+b.dataset.skip)))};
 all('[data-go]',pager).forEach(b=>b.onclick=()=>show(n+Number(b.dataset.go)));
 all('[data-skip]',pager.parentNode).forEach(b=>b.onclick=()=>{show(+b.dataset.skip);if(matchMedia('(max-width:750px)').matches)pager.scrollIntoView({block:'start'})});
 pager.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(n+(e.key==='ArrowRight'?1:-1))}});
 show(0);
}
all('[data-live]').forEach(frame=>{
 const launch=frame.closest('.launch'),full=launch.querySelector('.go-full'),tabs=all('[data-dock]',launch);
 let ro,waiting=false,live;
 function fit(){
   if(!live || waiting)return;
   waiting=true;requestAnimationFrame(()=>{
     waiting=false;
     if(!live.isConnected||!live.getBoundingClientRect().height)return;
     let height=Math.ceil(live.getBoundingClientRect().height)+2;
     if(height>90&&height<16000&&Math.abs(height-frame.height)>0)frame.height=height;
   });
 }
 function load(){
    ro?.disconnect();
    const doc=frame.contentDocument;
    if(!doc?.body||!doc.URL.startsWith(location.origin+'/'))return;
    live=doc.body;
    live.style.minHeight='0';doc.documentElement.style.minHeight='0';
    const dest=new URL(doc.URL);
    full.href=dest.href;
    tabs.forEach(t=>{if(new URL(t.href).pathname===dest.pathname)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current')});
    ro=new ResizeObserver(fit);ro.observe(live);fit();
    doc.fonts.ready.then(fit);
    doc.addEventListener('click',ev=>{
       const a=ev.target.closest('a[href]');if(!a||a.download||a.target)return;
       const next=new URL(a.href);
       if(next.origin===location.origin&&next.pathname===dest.pathname&&next.hash&&doc.getElementById(next.hash.slice(1))){
          ev.preventDefault();doc.getElementById(next.hash.slice(1)).scrollIntoView({block:'start'});
       }
    });
 }
 frame.addEventListener('load',load);
 if(frame.contentDocument?.readyState==='complete')load();
 tabs.forEach(t=>t.addEventListener('click',ev=>{
   if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
   ev.preventDefault();if(!t.hasAttribute('aria-current')){
      frame.src=t.href;
      launch.scrollIntoView({block:'start',behavior:'instant'});
   }
 }));
});
all('[data-turn]').forEach(b=>{
 const faces=all('figure',b.parentNode);let back=false;
 const flip=()=>{faces[0].hidden=back;faces[1].hidden=!back;b.setAttribute('aria-pressed',String(back));b.textContent=back?'Show cover ↺':'Turn over ↻'};
 b.onclick=()=>{back=!back;flip()};flip();
});
const cut=document.querySelector('[data-split]');
if(cut){cut.oninput=()=>document.querySelector('[data-glyph]').style.fontVariationSettings='"SPLC" '+cut.value;cut.oninput()}
const disc=document.querySelector('[data-disc]');
if(!disc)return;
const offset=document.querySelector('[data-offset]'),lines=document.querySelector('[data-lines]'),spin=document.querySelector('[data-spin]'),ring=disc.querySelector('[data-ring]');
let angle=0,run=false,frame=0,last=0;
function draw(){
 for(const [layer,c] of [[disc.querySelector('[data-base]'),'#1235c8'],[ring,'#111725']]){
  let n=+lines.value,g=194/n;
  const circles=document.createDocumentFragment();
  for(let i=0;i<n;i++){
   const ci=document.createElementNS('http://www.w3.org/2000/svg','circle');
   ci.setAttribute('cx',330);ci.setAttribute('cy',330);ci.setAttribute('r',(61+i*g).toFixed(3));circles.append(ci)
  }
  layer.setAttribute('fill','none');layer.setAttribute('stroke',c);
  layer.setAttribute('stroke-width',(g*.32).toFixed(3));layer.replaceChildren(circles)
 }
 place();
}
function place(){
 const a=(+offset.value)*.5;
 ring.setAttribute('transform','translate('+(Math.cos(angle)*a).toFixed(2)+' '+(Math.sin(angle)*a).toFixed(2)+')');
 disc.querySelector('[data-base]').setAttribute('transform','translate('+(-Math.cos(angle)*a).toFixed(2)+' '+(-Math.sin(angle)*a).toFixed(2)+')');
}
function move(t){if(!run)return;angle+=Math.min(48,t-last)*.00046;last=t;place();frame=requestAnimationFrame(move)}
function motion(on){run=on;spin.textContent=on?'Pause':'Spin';spin.setAttribute('aria-pressed',String(on));cancelAnimationFrame(frame);if(on){if(!+offset.value)offset.value=48;last=performance.now();frame=requestAnimationFrame(move)}}
draw();lines.oninput=draw;offset.oninput=place;spin.onclick=()=>motion(!run);
document.querySelector('[data-center]').onclick=()=>{motion(false);offset.value=0;angle=0;place()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)motion(false)});
document.querySelector('[data-svg]').onclick=()=>{
 const file=disc.cloneNode(true);file.setAttribute('width','1320');file.setAttribute('height','1320');
 const link=document.createElement('a');link.download='Moire-Club-'+lines.value+'-grooves.svg';link.href=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(file)],{type:'image/svg+xml;charset=utf-8'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
};
})();
