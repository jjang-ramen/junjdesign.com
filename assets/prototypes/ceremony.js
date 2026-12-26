/* The five screens are actual prototype captures. A tap only links documented states. */
(() => {
  'use strict';
  const root=document.querySelector('.ce-tour');
  if(!root)return;
  const one=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
  const player=one('.ce-player'), consoleView=one('.ce-console'), screen=one('.ce-screen');
  const panes=all('.ce-pane'), steps=all('[data-ce-step]'), notes=all('.ce-note');
  const play=one('.ce-play'), back=one('.ce-back'), next=one('.ce-next'), count=one('.ce-count');
  const rail=one('.ce-rail i'), status=one('.ce-status');
  const dialog=one('.ce-detail'), full=one('.ce-full'), zoom=one('.ce-zoom');
  const magnifier=one('.ce-magnifier'), crop=one('.ce-crop');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const titles=['Enter the café','Pick a drink','Meet the ube latte','Answer the question','Check your choice'];
  // Keep all directions in the capture's original coordinate space. The question
  // and the checked answer share a viewport, so the green check stays under the eye.
  const dwell=[5600,5200,6100,5000,3000];
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=t=>t*t*(3-2*t);
  const fraction=()=>screen.scrollTop/Math.max(1,screen.scrollHeight-screen.clientHeight);
  const scroll=r=>{screen.scrollTop=(screen.scrollHeight-screen.clientHeight)*clamp(r);};
  let index=0,elapsed=0,playing=!reduced.matches,onScreen=false,clock=0,frame=0;
  let finished=false,from=0,initial=0,zoomed=false;
  function controls(){
    play.textContent=playing?'Pause':finished?'Replay':'Play';
    play.setAttribute('aria-label',play.textContent+' tour');
    back.disabled=index===0;
    next.disabled=index===panes.length-1;
    count.textContent=(index+1)+' / '+panes.length;
    rail.style.transform='scaleX('+((index+elapsed/dwell[index])/panes.length)+')';
    consoleView.toggleAttribute('data-hint',playing&&onScreen&&!document.hidden&&index!==2&&index!==4&&elapsed>dwell[index]-1350);
  }
  function show(n,manual=false){
    const prior=index,ratio=fraction();
    index=n;
    finished=false;elapsed=0;initial=0;
    panes.forEach((p,j)=>{
      p.hidden=j!==index;
      notes[j].hidden=p.hidden;
      steps[j].setAttribute('aria-current',j===index?'step':'false');
    });
    if(index>=3&&prior>=3)from=ratio;
    else if(index===4)from=.65;
    else from=0;
    scroll(from);
    screen.setAttribute('aria-label',titles[index]+'. Scroll inside the screen to pause the tour.');
    if(manual)status.textContent=titles[index]+'. '+notes[index].querySelector('p').textContent;
    controls();
  }
  function run(now){
    if(!playing||!onScreen||document.hidden)return;
    if(clock)elapsed+=Math.min(80,now-clock);
    clock=now;
    const duration=dwell[index];
    if(elapsed>=duration){
      if(index===panes.length-1){
        elapsed=duration;playing=false;finished=true;controls();return;
      }
      show(index+1);
    }else if(index<4&&!reduced.matches){
      const t=clamp((elapsed-initial)/(duration-initial));
      const speed=smooth(clamp((t-.16)/.57));
      // The order target is 509px down, the glass at 470px and the first
      // checkbox at 438px. Keep those positions visible in small landscape windows.
      const room=Math.max(1,screen.scrollHeight-screen.clientHeight);
      const scale=screen.scrollHeight/874;
      const stops=[509,470,874,438];
      const finish=index===2?1:clamp((stops[index]*scale-screen.clientHeight*.41)/room);
      scroll(from+(finish-from)*speed);
    }
    rail.style.transform='scaleX('+((index+elapsed/dwell[index])/panes.length)+')';
    consoleView.toggleAttribute('data-hint',index!==2&&index!==4&&elapsed>dwell[index]-1350);
    frame=requestAnimationFrame(run);
  }
  function schedule(){
    cancelAnimationFrame(frame);clock=0;
    if(playing&&onScreen&&!document.hidden)frame=requestAnimationFrame(run);
    controls();
  }
  function pause(){
    if(!playing)return;
    playing=false;schedule();
  }
  function select(n,focusScreen){
    if(n<0||n>=panes.length)return;
    pause();show(n,true);
    if(focusScreen)screen.focus({preventScroll:true});
  }
  function bringIntoView(){
    const r=consoleView.getBoundingClientRect();
    if(r.top<0||r.bottom>innerHeight)consoleView.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
  }
  play.addEventListener('click',()=>{
    if(playing){pause();return;}
    if(finished)show(0);
    from=fraction();initial=elapsed;
    playing=true;schedule();
  });
  next.addEventListener('click',()=>{
    select(index+1);
    if(next.disabled)back.focus({preventScroll:true});
  });
  back.addEventListener('click',()=>{
    select(index-1);
    if(back.disabled)next.focus({preventScroll:true});
  });
  steps.forEach((b,i)=>b.addEventListener('click',()=>{select(i);bringIntoView();}));
  all('[data-ce-to]').forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset.ceTo),true)));
  ['wheel','pointerdown','focusin','keydown'].forEach(event=>screen.addEventListener(event,pause,{passive:true}));
  screen.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    e.preventDefault();
    select(index+(e.key==='ArrowLeft'?-1:1),true);
  });
  const visibility=new IntersectionObserver(entries=>{
    onScreen=entries[0].isIntersecting&&entries[0].intersectionRatio>=.35;
    schedule();
  },{threshold:[0,.35]});
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',()=>{if(reduced.matches)pause();});
  function setZoom(value){
    const r=magnifier.scrollTop/Math.max(1,magnifier.scrollHeight-magnifier.clientHeight);
    zoomed=value;
    zoom.textContent=value?'Zoom out':'Zoom in';
    zoom.setAttribute('aria-pressed',String(value));
    magnifier.classList.toggle('ce-closeup',value);
    magnifier.scrollTop=(magnifier.scrollHeight-magnifier.clientHeight)*r;
    magnifier.scrollLeft=(magnifier.scrollWidth-magnifier.clientWidth)/2;
  }
  full.addEventListener('click',()=>{
    pause();
    const image=panes[index].querySelector('img');
    if(!dialog.showModal){window.open(image.src,'_blank','noopener');return;}
    one('#ce-detail-title').textContent=titles[index];
    crop.replaceChildren(image.cloneNode(false));
    document.documentElement.classList.add('ce-inspecting');
    dialog.showModal();setZoom(false);
    magnifier.scrollTop=(magnifier.scrollHeight-magnifier.clientHeight)*fraction();
  });
  zoom.addEventListener('click',()=>setZoom(!zoomed));
  one('.ce-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{
    document.documentElement.classList.remove('ce-inspecting');
    full.focus({preventScroll:true});
  });
  player.hidden=false;
  show(0);
  visibility.observe(consoleView);
})();
