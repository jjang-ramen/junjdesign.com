(() => {
  'use strict';
  const tour = document.querySelector('#tour.r8');
  if (!tour) return;
  const $ = s => tour.querySelector(s), all = s => Array.from(tour.querySelectorAll(s));
  const holder = $('.r8-holder'), player = $('.r8-player'), dialog = $('.r8-dialog');
  const view = $('.r8-view'), play = $('.r8-play'), expand = $('.r8-full'), zoom = $('.r8-zoom');
  const range = $('.r8-progress'), back = $('.r8-back'), next = $('.r8-next');
  const tabs = all('[data-r8-index]'), tracks = all('[data-r8-track]'), sizes = all('[data-r8-device]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width:700px)'), fin = player.dataset.r8 === 'finland';
  const max = tabs.length, clamp = (a,m=1) => Math.min(m,Math.max(0,a));
  let mode = small.matches?'m':'d', step = -1, offset = 0, rolling = !reduced.matches;
  let manualMode = false, zoomed = false, visible=false, prev=0, frame=0, lastY=0;
  let active, stops=[];
  const scene = i => active.querySelector('[data-r8-image="'+tabs[i].dataset.r8Src+'"]');
  function status() {
    play.textContent = rolling ? 'Pause tour' : atEnd() ? 'Replay' : 'Play tour';
    play.classList.toggle('is-playing',rolling);
    range.value = (step + offset)*1000;
    range.setAttribute('aria-valuetext',tabs[step].textContent+' · '+(step+1)+' of '+max);
  }
  const atEnd = () => step === max-1 && offset >= 1;
  function describe(i) {
    if (i===step) return;
    step=i;
    tabs.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));
    $('.r8-notes h2').textContent = tabs[i].textContent;
    $('.r8-notes p').textContent = tabs[i].dataset.r8Note;
    const names= fin?['Under the tree','Curriculum','Korean','Workbooks','English','Writing','Restart']:
      ['Open shelf','Read brief','Try color','Swap inks','See poster','Try ticket','Restart'];
    next.innerHTML=names[i]+' <span aria-hidden="true">'+(i===max-1?'↺':'→')+'</span>';
    next.setAttribute('aria-label','Next screen, '+tabs[(i+1)%max].textContent);
    if (!fin) all('[data-r8-track] .r8-scene').forEach(node=>{
      node.hidden=node.dataset.r8Image!==tabs[i].dataset.r8Src;
    });
    back.setAttribute('aria-label', 'Previous screen, '+tabs[(i+max-1)%max].textContent);
  }
  function measure() {
    active=tracks.find(track=>track.dataset.r8Track===mode);
    tracks.forEach(t=>t.hidden=t!==active);
    sizes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.r8Device===mode)));
    player.classList.toggle('is-mobile',mode==='m');
    player.classList.toggle('is-zoom',zoomed);
    zoom.textContent=zoomed?'Fit screen':'Zoom in';
    zoom.setAttribute('aria-pressed',String(zoomed));
    if (fin) stops=tabs.map((t,i)=>{
      const el=scene(i),img=el.querySelector('img');
      return el.offsetTop+el.clientWidth/Number(img.getAttribute('width'))*Number(t.getAttribute('data-r8-'+mode));
    });
  }
  function bounds() {
    const bottom=Math.max(0,view.scrollHeight-view.clientHeight);
    return fin ? [Math.min(stops[step],bottom),Math.min(stops[step+1]??bottom,bottom)] : [0,bottom];
  }
  const holdStart=0.17, holdEnd=0.88;
  function paint() {
    const [start,end]=bounds();
    const u=clamp((offset-holdStart)/(holdEnd-holdStart));
    view.scrollTop=start+(end-start)*u;
    lastY=view.scrollTop;
    range.value=Math.round((step+offset)*1000);
  }
  function seek(i,part=0) {
    i=(i+max)%max;
    if (step!==i) view.scrollLeft=0;
    describe(i);
    offset=clamp(part);
    paint();
    status();
  }
  function refit(){
    measure();
    paint();
    status();
  }
  function schedule() {
    if (!rolling || !visible || document.hidden || frame) return;
    frame=requestAnimationFrame(tick);
  }
  function tick(time) {
    frame=0;
    if (!rolling || !visible || document.hidden) {prev=0;return;}
    const dt=prev?clamp(time-prev,65):0;
    prev=time;
    const [start,end]=bounds();
    const travel=(end-start)/view.clientHeight;
    // Hold the two alternate outputs on the same artwork instead of replaying
    // the entire mobile lesson after the visitor has seen it.
    const paired=!fin && mode==='m' && (step===4 || step===6) && offset>=holdEnd;
    const duration = paired?34000:(fin?3700:4200)+Math.min(15900,travel*3400);
    offset+=dt/duration;
    if (offset>=1) {
      if (step===max-1) {offset=1;paint();pause();return;}
      seek(step+1,!fin && mode==='m' && (step===3 || step===5) ? holdEnd : 0);
    } else paint();
    schedule();
  }
  function pause(){
    rolling=false;prev=0;
    cancelAnimationFrame(frame);frame=0;
    status();
  }
  function manual(i,part=0,reveal=true) {
    pause();
    seek(i,part);
    if(reveal){
      const r=view.getBoundingClientRect();
      if(r.top < -3 || r.bottom > innerHeight+3){
        view.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
      }
    }
  }
  play.addEventListener('click',()=>{
    if (rolling) return pause();
    if (atEnd()) seek(0);
    rolling=true;prev=0;status();schedule();
  });
  back.addEventListener('click',()=>manual(step-1));
  next.addEventListener('click',()=>manual(step+1,(!fin&&mode==='m'&&[3,5].includes(step)) ? .94:0));
  tabs.forEach((el,i)=>el.addEventListener('click',()=>manual(i,!fin&&i>=2&&mode==='m' ? .93:0)));
  all('[data-r8-go]').forEach(el=>el.addEventListener('click',()=>{
    const id=Number(el.dataset.r8Go),swap=(!fin&&id>=3&&Math.floor((id-1)/2)===Math.floor((step-1)/2));
    const left=view.scrollLeft;
    manual(id,mode==='m'&&swap ? holdEnd:0);
    if (swap) view.scrollLeft=left;
    view.focus({preventScroll:true});
  }));
  sizes.forEach(el=>el.addEventListener('click',()=>{
    pause();manualMode=true;mode=el.dataset.r8Device;zoomed=false;view.scrollLeft=0;refit();
  }));
  zoom.addEventListener('click',()=>{
    pause();
    const rx=(view.scrollLeft+view.clientWidth/2)/view.scrollWidth;
    const ry=(view.scrollTop+view.clientHeight/2)/view.scrollHeight;
    zoomed=!zoomed;measure();
    view.scrollLeft=rx*view.scrollWidth-view.clientWidth/2;
    view.scrollTop=ry*view.scrollHeight-view.clientHeight/2;
    syncScroll();
  });
  function syncScroll(){
    if (rolling) return;
    const y=view.scrollTop;
    if (fin) describe(Math.max(0,stops.filter(x=>x<=y+1).length-1));
    const [start,end]=bounds();
    if(end>start) offset=y>=end-1 ? .999:holdStart+clamp((y-start)/(end-start))*(holdEnd-holdStart);
    lastY=y;status();
  }
  view.addEventListener('scroll',()=>{if (Math.abs(lastY-view.scrollTop)>1) syncScroll();},{passive:true});
  ['wheel','pointerdown','touchstart','keydown','focusin'].forEach(ev=>view.addEventListener(ev,pause,{passive:true}));
  range.addEventListener('input',()=>{
    const t=Number(range.value)/1000;
    manual(Math.min(max-1,Math.floor(t)),t>=max?1:t%1,false);
  });
  range.addEventListener('keydown',ev=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key)) return;
    ev.preventDefault();
    const t=clamp(step+offset+(['ArrowLeft','ArrowDown'].includes(ev.key)?-.1:.1),max);
    manual(Math.min(max-1,Math.floor(t)),t>=max?1:t%1,false);
  });
  expand.addEventListener('click',()=>{
    if(dialog.open) return dialog.close();
    const wasRolling=rolling;
    holder.style.height=player.offsetHeight+'px';dialog.append(player);expand.textContent='Close';dialog.showModal();
    visible=true;refit();expand.focus({preventScroll:true});
    if (wasRolling) {rolling=true;status();schedule();}
  });
  dialog.addEventListener('close',()=>{
    holder.append(player);expand.textContent='Expand';refit();expand.focus({preventScroll:true});
    holder.style.height='';
  });
  const visibility=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>=.25;
    prev=0;schedule();
  },{threshold:[0,.25,.75]});
  document.addEventListener('visibilitychange',()=>{prev=0;schedule();});
  reduced.addEventListener('change',()=>{if(reduced.matches)pause();});
  small.addEventListener('change',()=>{if(!manualMode)mode=small.matches?'m':'d';refit();});
  tour.classList.add('r8-ready');
  describe(0);refit();
  new ResizeObserver(refit).observe(view);
  visibility.observe(view);
})();
