/* Native scrolling over the two original captures. All y values are in source pixels. */
(() => {
  const root = document.getElementById('tour');
  if (!root) return;
  const find = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
  const layout = find('.bn-layout'), player = find('.bn-player'), box = find('.bn-scroll');
  const play = find('.bn-play'), slider = find('input'), zoom = find('.bn-zoom');
  const devices = all('[data-device]'), steps = all('[data-bn-step]'), sheets = all('[data-layout]');
  const rows = all('.bn-row'), thumbs = all('[data-bn-thumb]');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const data = {
    desktop: [3319,3772,4191,4644,5062,5515,5934,6387,6805,7258,7677,8130,8548,9001,9420,
              11317,11770,12188,12594,13005,13458,13877,14330,14858],
    mobile: [3754,4072,4367,4685,4981,5276,5572,5889,6185,6481,6776,7072,7367,7641,7928,
             9781,10099,10373,10653,10946,11241,11559,11855,12118]
  };
  const keys = {
    desktop: [0,1040,2510,data.desktop[1],10672,data.desktop[18],data.desktop[23]],
    mobile: [0,1015,1928,data.mobile[1],8575,data.mobile[18],data.mobile[23]]
  };
  const info = [
    ['A familiar face','The illustration opens the page. Below it, animals turn the letters in ENGLISH into a landscape.'],
    ['Two stages, one decision','Navy and violet separate the sets. Each photograph shows everything a parent would unpack.'],
    ['Fifteen materials','Select a cover to go straight to its description. Each card pairs the name with a count.'],
    ['Inside the set','A small strip keeps the whole set in reach. Choose a thumbnail to change materials.'],
    ['A smaller shelf','The coral grid holds nine choices. Pick an activity to see how it works.'],
    ['From words to sentences','The same grid opens onto a second run of books, games and practice tools.'],
    ['Beyond the books','The last item connects the printed set to the app. Replay the tour or switch layouts to compare.']
  ];
  let device = matchMedia('(max-width:700px)').matches ? 'mobile' : 'desktop';
  let scale = 1, limit = 0, last = 0, playing = !reduced.matches, visible = false;
  let frame = 0, time = 0, to = 0, wait = 1500, previous = '';
  const clamp = n => Math.min(limit,Math.max(0,n));
  const position = () => clamp(box.scrollTop/scale);
  const index = (array,y) => array.reduce((p,v,i) => v<=y+3 ? i : p,-1);
  // The final two products can share one tall viewport. Keep two distinct stops.
  function targets() {
    const d = data[device].slice();
    d[22]=Math.min(d[22],limit-(device==='mobile'?125:215));
    d[23]=limit;
    return d;
  }
  function distances() {
    const d = targets();
    return [0,keys[device][1],keys[device][2],...d.slice(0,15),keys[device][4],...d.slice(15)].map(clamp);
  }
  function button() {
    play.textContent = playing ? 'Pause' : limit && position()>=limit-2 ? 'Replay' : 'Play';
    play.setAttribute('aria-label',play.textContent+' tour');
    play.dataset.on = playing?'yes':'no';
  }
  function draw() {
    const y = position(), d = targets(), k = keys[device];
    let item = index(d,y);
    if (limit && y>=limit-2) item=23;
    if (y>=k[4]-4 && y<d[15]-4) item=-1;
    if (item===14 && y>(device==='mobile'?8300:10000)) item=-1;
    let i = index(k,y+(device==='mobile'?100:200));
    if (item>=0) i=item===23 ? 6 : item>=15 ? 5 : 3;
    if (item===-1 && y>d[14] && y<d[15]) i=4;
    if (item===-1 && i===3 && y<d[0]) i=2;
    if (item===-1 && i===5 && y<d[15]) i=4;
    const state = [device,i,item].join('-');
    if (state!==previous) {
      previous=state;
      steps.forEach((s,j)=>s.setAttribute('aria-current',String(j===i)));
      rows.forEach((r,j)=>r.hidden = device!=='desktop' || item<0 || j!==Number(item>=15));
      thumbs.forEach((t,j)=>t.setAttribute('aria-current',String(j===item)));
      find('.bn-tip h3').textContent = item>=0 ? thumbs[item].getAttribute('aria-label') : info[i][0];
      find('.bn-tip p').textContent = device==='mobile' && item>=0 && i!==6 ?
        'On a phone, the photograph sits above its description. Scroll to the next item or jump back to a set.' : info[i][1];
    }
    slider.value = Math.round(y / (limit||1) * 1000);
    slider.setAttribute('aria-valuetext',find('.bn-tip h3').textContent+' · '+Math.round(slider.value/10)+'%');
    last=y;
    if (!playing) button();
  }
  function seek(y) { box.scrollTop=clamp(y)*scale; draw(); }
  function measure(y, keep = false) {
    const endIndex = keep && limit ? index(targets(),y) : -1;
    scale=box.clientWidth/(device==='mobile'?375:1425);
    if (!scale) {scale=1;return;}
    limit=(box.scrollHeight-box.clientHeight)/scale;
    seek(endIndex >= 22 ? targets()[endIndex] : y);
    to=position();
  }
  function tick(now) {
    const dt = time ? Math.min(55,now-time) : 0;
    time=now;
    if (wait>0) wait-=dt;
    else {
      const cut=keys[device],y=to;
      // Dwell on the overview and first examples, then glide through each run of products.
      const stops=[cut[1],cut[2],data[device][0],cut[3],cut[4],cut[5],limit];
      const target=stops.find(v=>v>y+.1)??limit;
      const speed=(device==='mobile'?172:283)*Math.min(1,.22+(target-y)/270);
      to=Math.min(target,to+speed*dt/1000);
      seek(to);
      if (to>=limit-.5) {pause();return;}
      if (target===to) wait=1550;
    }
    frame=requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);time=0;
    if (playing && visible && !document.hidden) frame=requestAnimationFrame(tick);
    button();
  }
  function pause() {playing=false;schedule();}
  function jump(y) {pause();seek(y);}
  function show(key) {
    const before=distances(), n=limit ? index(before,last) : 0;
    const frac=(last-before[n])/((before[n+1]??limit)-before[n]||1);
    const atEnd=limit>0 && last>=limit-2;
    device=key;
    player.dataset.view=key;
    devices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.device===key)));
    sheets.forEach(s=>s.hidden=s.dataset.layout!==key);
    measure(0);
    const after=distances();
    measure(atEnd ? limit : after[n]+frac*((after[n+1]??limit)-after[n]));
  }
  play.addEventListener('click',()=>{
    if (playing) return pause();
    if (position()>=limit-2) seek(0);
    playing=true;wait=280;to=position();schedule();
  });
  for (const event of ['pointerdown','wheel','keydown']) box.addEventListener(event,pause,{passive:true});
  box.addEventListener('scroll',()=>{ if(!playing) draw(); },{passive:true});
  slider.addEventListener('pointerdown',pause);
  slider.addEventListener('input',()=>jump(limit * slider.value/1000));
  devices.forEach(b=>b.addEventListener('click',()=>{ pause();show(b.dataset.device); }));
  function reveal() {
    const bounds=player.getBoundingClientRect();
    if (bounds.top < -20 || bounds.top > innerHeight*.6)
      player.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
  }
  steps.forEach((s,i)=>s.addEventListener('click',()=>{jump(keys[device][i]);reveal();}));
  all('[data-bn-card],[data-bn-thumb]').forEach(b=>b.addEventListener('click',()=>{
    const i=Number(b.dataset.bnCard??b.dataset.bnThumb);
    jump(targets()[i]);
    if (b.dataset.bnCard && device==='desktop' && !rows[Number(i>=15)].hidden) thumbs[i].focus({preventScroll:true});
    else if(b.dataset.bnCard) box.focus({preventScroll:true});
  }));
  function expand(open) {
    const y=last;
    document.documentElement.classList.toggle('bn-locked',open);
    player.classList.toggle('bn-open',open);
    zoom.setAttribute('aria-pressed',String(open));
    zoom.title=open?'Close expanded tour':'Expand tour';
    zoom.setAttribute('aria-label',zoom.title);
    zoom.querySelector('path').setAttribute('d',open?'M3 3L17 17 M17 3L3 17':'M2 8V2H8 M12 2H18V8 M18 12V18H12 M8 18H2V12');
    for(let current=player;current!==document.body;current=current.parentElement) {
      for(const el of current.parentElement.children) {
        if(el===current) continue;
        if(open && !el.inert){el.dataset.bnInert='';el.inert=true;}
        else if(!open && el.hasAttribute('data-bn-inert')){el.inert=false;delete el.dataset.bnInert;}
      }
    }
    measure(y,true);
    zoom.focus({preventScroll:true});
  }
  zoom.addEventListener('click',()=>expand(!player.classList.contains('bn-open')));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&player.classList.contains('bn-open'))expand(false);});
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',()=>{if(reduced.matches)pause();});
  layout.hidden=false;
  find('.bn-source').hidden=false;
  show(device);
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting && entries[0].intersectionRatio>=.18;
    schedule();
  },{threshold:[0,.18]});
  observer.observe(player);
  new ResizeObserver(()=>measure(last,true)).observe(box);
  button();
})();
