/* Follow the recorded solo session. All positions use the player’s own scroll region. */
(() => {
  'use strict';
  const root = document.querySelector('.co-tour');
  if (!root) return;
  const one = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
  const board = one('.co-board'), box = one('.co-scroll'), map = one('.co-map');
  const shelf = one('.co-shelf'), sheet = one('.co-sheet'), library = one('.co-library');
  const slider = one('input'), play = one('.co-play'), expand = one('.co-full');
  const toggle = one('.co-toggle'), closeSheet = one('.co-close');
  const nav = all('[data-co-nav]'), notes = all('[data-co-note]');
  const maps = all('[data-co-map]'), hints = all('[data-co-hint]'), choices = all('.co-titles button');
  const stories = all('[data-co-story]'), actions = all('[data-co-go]');
  const media = matchMedia('(prefers-reduced-motion:reduce)');
  const narrow = matchMedia('(max-width:740px)');
  const clamp = (a,b,c) => Math.min(c,Math.max(b,a));
  const last = () => Math.max(0,box.scrollHeight-box.clientHeight);
  const y = el => el.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop;
  const anchor = el => clamp(y(el),0,last());
  const isOpen = () => !sheet.hidden;
  let current=0, table=1, book=0, expanded=false;
  let running=!media.matches, done=false, inView=false, tick=0, index=0, frame=0;
  let sheetTrigger=null, route=[], at=0, duration=0, start=0, target=0;
  const screenName=()=>isOpen()?'Rowan’s character sheet':current===4?choices[book].textContent:nav[current].textContent;

  function status(){
    const pct=last()?box.scrollTop/last():0;
    slider.value=Math.round(pct*1000);
    slider.setAttribute('aria-valuetext',screenName()+' · '+Math.round(pct*100)+'%');
    slider.disabled=isOpen();
    play.textContent=running?'Pause':done?'Replay':'Play';
    play.dataset.running=String(running);
    play.setAttribute('aria-label',play.textContent+' tour');
  }
  function display(n){
    current=n;
    if (n>0 && n<4) table=n;
    map.dataset.step=table;
    maps.forEach((img,i)=>img.hidden=hints[i].hidden=table!==i+1);
    one('.co-square').hidden=one('.co-move').hidden=table!==1;
    one('.co-d20').hidden=one('.co-roll').hidden=table!==2;
    one('.co-stories').hidden=table!==3;
    nav.forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
    notes.forEach(note=>note.hidden=note.dataset.coNote!==(isOpen()?'sheet':String(current)));
    toggle.hidden=current===0||current===4;
    toggle.setAttribute('aria-expanded',String(isOpen()));
    toggle.textContent=isOpen()?'Close character sheet':'Open character sheet';
    stories.forEach((page,i)=>{
      page.hidden=book!==i;
      choices[i].setAttribute('aria-pressed',String(book===i));
    });
    status();
  }
  function overlay(open,trigger){
    if (open===isOpen()) return;
    sheet.hidden=!open;
    box.inert=open;
    if (open) { sheetTrigger=trigger;sheet.scrollTop=0; }
    display(current);
    if (open && trigger) closeSheet.focus({preventScroll:true});
    if (!open && sheetTrigger && sheet.contains(document.activeElement)) {
      sheetTrigger.focus({preventScroll:true});
    }
    if (!open) sheetTrigger=null;
  }
  function setY(value) {
    box.scrollTop=clamp(value,0,last());status();
  }
  function tableSpot(){
    // On phones, keep Rowan and the bridge in view. The story column follows immediately below.
    return anchor(one('.co-scenes'));
  }
  function highlight(){
    if(isOpen())return;
    const physical=box.scrollTop+box.clientHeight*.40;
    const group=physical<y(one('.co-scenes'))?0:physical<y(library)?table:4;
    if(group!==current)display(group);
    else status();
  }
  function configure(){
    cancelAnimationFrame(frame);
    tick=0;status();
    if (running && inView && !document.hidden) frame=requestAnimationFrame(update);
  }
  function pause(){
    if(!running)return;
    running=false;configure();
  }
  function intervene(){
    pause();done=false;route=[];status();
  }
  function jump(value,trigger){
    intervene();
    if(value==='sheet') { overlay(!isOpen(),trigger);return; }
    overlay(false);
    const shelfOnly=value==='shelf';
    const n=shelfOnly?0:Number(value);
    if(n>=4)book=n-4;
    display(Math.min(n,4));
    setY(shelfOnly?y(shelf)-16:n===0?0:n<4?tableSpot():anchor(library));
    if (trigger?.hidden || trigger?.closest('[hidden]')) {
      (current===4?choices[book]:box).focus({preventScroll:true});
    }
    if(narrow.matches&&!expanded&&trigger?.closest('.co-guide')){
      const r=board.getBoundingClientRect();
      if(r.top< -65 || r.top>innerHeight*.35)board.scrollIntoView({behavior:media.matches?'instant':'smooth',block:'start'});
    }
  }
  // Each stop has a change of view, an optional pan, and time to read before playback advances.
  function buildRoute(){
    route=[];
    const hold=(ms,show=()=>{})=>route.push({ms,show});
    const pan=(ms,where,show=()=>{},layer=box)=>route.push({ms,where,show,layer});
    if(current===0){
      hold(2050);
      if(narrow.matches){
        pan(1650,()=>anchor(shelf)-24);
        hold(1650);
      }
      pan(2350,tableSpot,()=>{table=1;display(0);});
    }
    if(current<=1){
      hold(2500,()=>{display(1);setY(tableSpot());});
      if(narrow.matches){
        pan(1800,()=>anchor(one('.co-clue'))-16);
        hold(1600);
        pan(1500,tableSpot);
      }
    }
    if(current<=2){
      hold(2500,()=>{display(2);setY(tableSpot());});
      if(narrow.matches){
        pan(1500,()=>anchor(one('.co-clue'))-16);hold(1500);pan(1300,tableSpot);
      }
    }
    if(current<=3) {
      hold(3200,()=>{display(3);setY(tableSpot());});
      if(narrow.matches) {
        pan(1700,()=>anchor(one('.co-clue'))-16);hold(2000);pan(1400,tableSpot);
      }
      hold(1650,()=>overlay(true));
      pan(1700,()=>Math.max(0,sheet.scrollHeight-sheet.clientHeight),()=>{},sheet);
      hold(1400);
      hold(750,()=>overlay(false));
      pan(2350,()=>anchor(library),()=>{book=0;display(3);});
    }
    const firstBook=current===4 ? book : 0;
    for(let i=firstBook;i<stories.length;i++){
      hold(1700,()=>{
        book=i;display(4);
        if (i!==firstBook || current!==4 || box.scrollTop<anchor(library)) setY(anchor(library));
      });
      pan(2750,last);
      hold(1700);
      if(i<stories.length-1) pan(1550,()=>anchor(library));
    }
    index=0;activate();
  }
  function activate(){
    const stop=route[index];
    if(!stop){running=false;done=true;route=[];status();return;}
    stop.show();at=0;duration=stop.ms;
    if (stop.where) {
      start=stop.layer.scrollTop;
      target=Math.max(0,stop.where());
      if(Math.abs(target-start)<2)duration=100;
    }
  }
  function update(now){
    if(!running)return;
    const dt=tick?Math.min(85,now-tick):0;
    tick=now;at+=dt;
    const stop=route[index];
    if(!stop)return;
    const f=Math.min(1,at/duration);
    if(stop.where) {
      const v=start+(target-start)*f*f*(3-2*f);
      if(stop.layer===box){setY(v);highlight();}
      else stop.layer.scrollTop=v;
    }
    if(f===1){index++;activate();}
    if(running)frame=requestAnimationFrame(update);
  }
  function run(rewind){
    if (rewind){
      overlay(false);table=1;book=0;display(0);setY(0);route=[];
    }
    running=true;done=false;
    if(!route.length) {overlay(false);buildRoute();}
    configure();
  }
  function layout(){
    const n=current;
    if (n===4)setY(anchor(library));
    else if (n)setY(tableSpot());
    else setY(0);
    if(running){overlay(false);buildRoute();configure();}
    else route=[];
  }
  function expandTo(open){
    expanded=open;
    document.documentElement.classList.toggle('co-lock',open);
    board.classList.toggle('co-enlarged',open);
    expand.setAttribute('aria-pressed',String(open));
    expand.title=open?'Close expanded tour':'Expand tour';
    expand.setAttribute('aria-label',expand.title);
    expand.querySelector('path').setAttribute('d',open?'M4 4L20 20 M20 4L4 20':'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15');
    for(let node=board;node!==document.body;node=node.parentElement){
      for(const side of node.parentElement.children){
        if(node===side)continue;
        if(open&&!side.inert){side.dataset.coInert='';side.inert=true;}
        if(!open&&side.hasAttribute('data-co-inert')){side.inert=false;delete side.dataset.coInert;}
      }
    }
    layout();expand.focus({preventScroll:true});
  }
  actions.forEach(button=>button.addEventListener('click',()=>jump(button.dataset.coGo,button)));
  nav.forEach((button,i)=>button.addEventListener('click',()=>jump(String(i),button)));
  play.addEventListener('click',()=>running?pause():run(done));
  one('.co-rerun').addEventListener('click',()=>run(true));
  expand.addEventListener('click',()=>expandTo(!expanded));
  slider.addEventListener('pointerdown',intervene);
  slider.addEventListener('input',()=>{
    const value=Number(slider.value);
    intervene();setY(last()*value/1000);highlight();
  });
  for (const event of ['pointerdown','keydown','wheel','touchstart']){
    box.addEventListener(event,intervene,{passive:true});
    sheet.addEventListener(event,intervene,{passive:true});
  }
  board.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')&&e.target!==play)pause();});
  box.addEventListener('scroll',()=>{if(!running)highlight();},{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    if(isOpen()){intervene();overlay(false);}
    else if(expanded)expandTo(false);
  });
  document.addEventListener('visibilitychange',configure);
  media.addEventListener('change',()=>{if(media.matches)pause();});
  root.hidden=false;display(0);
  if(running)buildRoute();
  let size=box.clientWidth;
  new ResizeObserver(()=>{
    if(size!==box.clientWidth){size=box.clientWidth;layout();}
  }).observe(box);
  new IntersectionObserver(entries=>{
    inView=entries[0].intersectionRatio>=.17;
    configure();
  },{threshold:[0,.17]}).observe(one('.co-player'));
})();
