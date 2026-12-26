/* Interaction dimensions follow the printed pieces in millimetres. */
(() => {
  const base = document.querySelector('#prototype.obj');
  if (!base) return;
  const one = s => base.querySelector(s);
  const all = s => Array.from(base.querySelectorAll(s));
  const keys = all('.obj-keys button');
  const choose = (n, fn) => {
    keys.forEach((key, i) => key.setAttribute('aria-pressed',String(i === n)));
    fn(n);
  };
  const bind = fn => keys.forEach((key, i) => key.addEventListener('click', () => choose(i, fn)));
  const display = (items, n) => items.forEach((item, i) => item.hidden = i !== n);
  if (one('.mc-object')) {
    const art = one('.mc-object'), range = one('#mc-travel'), strips = all('.mc-strip');
    const caption = one('.obj-note'), readout = one('output');
    let current = 0, start, grip;
    function shift() {
      const d = range.valueAsNumber;
      const text = d ? Math.abs(d)+' mm '+(d < 0 ? 'left' : 'right') : 'Centered';
      art.style.setProperty('--travel', d / 172 * 100 + '%');
      range.setAttribute('aria-valuetext',text);
      readout.textContent = text;
      art.setAttribute('aria-label',(current ? 'Red' : 'Yellow')+' insert under the fixed blue grooves. '+text+'.');
    }
    const set = value => { range.value = String(value); shift(); };
    const pick = n => {
      current = n;
      display(strips,n);
      caption.textContent = n
        ? 'With 32 intervals against 37, the lines meet every 8.6 mm even at the center setting.'
        : 'With 37 intervals on both layers, the black lines disappear behind the blue at the center setting.';
      shift();
    };
    range.addEventListener('input',shift);
    one('.mc-zero').addEventListener('click', () => set(0));
    one('.mc-nudge').addEventListener('click', () => set(5));
    art.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      start = e.clientX;
      grip = range.valueAsNumber;
      art.setPointerCapture(e.pointerId);
    });
    art.addEventListener('pointermove', e => {
      if (e.isPrimary && art.hasPointerCapture(e.pointerId)) {
        set(grip + 172 * (e.clientX - start) / art.getBoundingClientRect().width);
      }
    });
    bind(pick); choose(0,pick);
    one('.mc-desk').hidden = false;
  }
  if (one('.sy-table')) {
    const art = one('.sy-table'), cards = all('.sy-card img'), action = one('.sy-lift');
    let id = 0, phase = 0;
    const hints = [
      ['Look for the longest line on the stem.', 'Follow one vein from the stem all the way to the tip.', 'Draw it in one stroke. Where did your line bend?'],
      ['How many orange dots can you count?', 'Twelve dots form a ring. Can you find another circle nearby?', 'Draw that circle as large as you can in the square.'],
      ['Follow the pairs from the bottom up.', 'The leaves climb in pairs. Look for a pattern that repeats outside.', 'Repeat one shape. Change the space between each pair.']
    ];
    const descriptions = ['Four leaves on a curving stem','Twelve orange dots on a seed head','A frond with paired leaflets'];
    function show() {
      display(cards,id*2+Number(phase===2));
      art.classList.toggle('sy-apart',phase!==0);
      art.setAttribute('aria-label',phase===2 ? 'A blank square for your sketch on the back of the '+keys[id].textContent+' card.' : descriptions[id]+(phase===0?' through the window.':' beside the empty frame.'));
      one('.obj-note').textContent = hints[id][phase];
      action.textContent = ['Lift the frame','Turn the card over','Replace the frame'][phase];
    }
    const pick = n => { id=n; phase=0; show(); };
    bind(pick);
    action.addEventListener('click', () => { phase=(phase+1)%3; show(); });
    choose(0,pick);
    one('.sy-paper').hidden=false;
  }
  if (one('.lr-paper')) {
    const paper = one('.lr-paper'), cards = all('.lr-paper img'), threads = all('.lr-paper line');
    const counts = [0,0,0], add = one('.lr-add'), undo = one('.lr-undo');
    let id = 0;
    function show() {
      const n=counts[id], label=keys[id].textContent.toLowerCase();
      display(cards,id);
      paper.classList.toggle('lr-reverse',id===2);
      threads.forEach((t,i)=>t.classList.toggle('lr-in',i<n));
      paper.setAttribute('aria-label',(n===6 ? 'Unpick all stitches on the ' : 'Add a stitch to the ')+label);
      one('#lr-progress').textContent=n+' of 6 stitches'+(n===6?' · Row complete!':'');
      add.textContent=n===6?'Unpick all':'Add stitch';
      undo.disabled=n===0;
    }
    function sew(){counts[id]=(counts[id]+1)%7;show();}
    const pick=n=> {id=n;show();};
    bind(pick);
    paper.addEventListener('click',sew);
    add.addEventListener('click',sew);
    undo.addEventListener('click',()=>{
      counts[id]=Math.max(0,counts[id]-1);
      if(!counts[id])add.focus({preventScroll:true});
      show();
    });
    choose(0,pick);
    one('.lr-machine').hidden=false;
  }
})();
