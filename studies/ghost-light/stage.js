(() => {
  'use strict';
  const find = selector => document.querySelector(selector);
  const list = selector => [...document.querySelectorAll(selector)];
  const figures = list('figure'), scenes = list('.act'), controls = list('nav button');
  const play = find('#play'), slider = find('#offset'), amount = find('output');
  const plate = find('#plate'), status = find('#status');
  const quiet = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 1, elapsed = 0, start = null, frame, running = false;
  const duration = 8500;
  const maximum = [[62, -40], [64, -34], [51, -22], [59, -17], [43, -32], [39, 39], [64, -34], [9, 9]];
  function shift(value) {
    const [dx, accent] = maximum[active];
    const [middle, top] = figures[active].querySelectorAll('.shift,.counter');
    const ratio = value / 100;
    const dy = active === 5 ? 19 * ratio : 0;
    middle.setAttribute('transform', 'translate(' + ratio * dx + ' ' + dy + ')');
    top.setAttribute('transform', 'translate(' + ratio * accent + ' ' + dy + ')');
    slider.value = value;
    amount.value = (value > 0 ? '+' : '') + value;
  }
  function show(index) {
    active = (index + figures.length) % figures.length;
    const n = '0' + (active + 1);
    figures.forEach((figure, i) => {
      figure.hidden = scenes[i].hidden = i !== active;
      controls[i].setAttribute('aria-pressed', i === active ? 'true' : 'false');
    });
    plate.href = 'plates/Act-' + n + '.svg';
    plate.firstChild.nodeValue = 'Act ' + n + ' drawing ';
    shift(0);
  }
  function stop(note = '') {
    running = false;
    cancelAnimationFrame(frame);
    start = null;
    play.textContent = elapsed ? 'Resume' : 'Play all acts';
    status.textContent = note;
  }
  function choose(i) {
    elapsed = 0;
    stop();
    show(i);
  }
  function tick(now) {
    if (!running) return;
    if (start === null) start = now - elapsed;
    elapsed = now - start;
    if (elapsed >= duration * figures.length) {
      elapsed = 0;
      shift(0);
      stop('Curtain. All eight acts have played.');
      return;
    }
    const act = Math.floor(elapsed / duration);
    if (active !== act) show(act);
    const t = elapsed / duration - act;
    const p = Math.min(1, Math.max(0, (t - .1) / .8));
    const value = quiet.matches ? 0 : Math.round(100 * Math.sin(2 * Math.PI * p));
    if (value !== Number(slider.value)) shift(value);
    frame = requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => {
    if (running) {
      stop('Projection paused.');
    } else {
      if (!elapsed) show(0);
      running = true;
      play.textContent = 'Pause';
      status.textContent = quiet.matches ? 'Playing eight stills with reduced motion.' : 'Playing eight acts. Adjust the offset to take over.';
      frame = requestAnimationFrame(tick);
    }
  });
  controls.forEach((button, i) => button.addEventListener('click', () => choose(i)));
  find('#prev').addEventListener('click', () => choose(active - 1));
  find('#next').addEventListener('click', () => choose(active + 1));
  slider.addEventListener('input', () => {
    elapsed = 0;
    stop();
    shift(Number(slider.value));
  });
  document.addEventListener('visibilitychange', () => {
    if (running && document.hidden) stop('Projection paused.');
  });
  function fromHash(){
    const match=/^#act-0?([1-8])$/.exec(location.hash);
    if(match)choose(Number(match[1])-1);
  }
  fromHash();
  window.addEventListener('hashchange',fromHash);
  document.querySelector('nav').addEventListener('keydown',evt=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(evt.key))return;
    evt.preventDefault();
    choose(evt.key==='Home'?0:evt.key==='End'?7:active+(evt.key==='ArrowRight'?1:-1));
    controls[active].focus({preventScroll:true});
  });
})();

