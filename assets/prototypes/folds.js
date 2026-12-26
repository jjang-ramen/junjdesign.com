(() => {
  const root = document.querySelector('main #prototype');
  if (!root) return;
  const q = s => root.querySelector(s);
  const picks = [...root.querySelectorAll('.fp-options button')];
  const press = i => picks.forEach((b,j) => b.setAttribute('aria-pressed',String(i === j)));
  const path = (img, name) => img.src.replace(/[^/]+\.webp$/, name + '.webp');

  if (q('.fp-print')) {
    const panel = q('.fp-print'), background = panel.firstElementChild, card = q('.fp-hole');
    const lift = q('[data-fp-lift]'), x = q('#fp-x'), y = q('#fp-y');
    const starts = [[94,91],[73,92],[67.5,100.5]];
    let print = 2, grab = null;
    const draw = () => {
      card.style.left = 100 * x.value / 148.5 + '%';
      card.style.top = 100 * y.value / 210 + '%';
      x.setAttribute('aria-valuetext',x.value+' millimetres from the left');
      y.setAttribute('aria-valuetext',y.value+' millimetres from the top');
      panel.setAttribute('aria-label',picks[print].textContent + (card.hidden ? ', full poster' :
        ', window centered ' + x.value + ' mm across, ' + y.value + ' mm down'));
    };
    function reveal(visible) {
      card.hidden = !visible;
      x.disabled = y.disabled = !visible;
      lift.textContent = visible ? 'Lift the card' : 'Replace the card';
      panel.classList.toggle('fp-uncovered',!visible);
      draw();
    }
    function choose(i) {
      print = i;
      press(i);
      background.src = path(background,picks[i].textContent.toLowerCase());
      [x.value, y.value] = starts[i];
      reveal(true);
    }
    picks.forEach((b,i) => b.onclick = () => choose(i));
    x.oninput = y.oninput = draw;
    lift.onclick = () => reveal(card.hidden);
    q('[data-fp-reset]').onclick = () => choose(2);
    const coords = e => {
      const r = panel.getBoundingClientRect();
      return [(e.clientX-r.left)*148.5/r.width,(e.clientY-r.top)*210/r.height];
    };
    function drag(e) {
      if (!grab || !panel.hasPointerCapture(e.pointerId)) return;
      const [u,v] = coords(e);
      x.value = Math.round((u-grab[0])*2)/2;
      y.value = Math.round((v-grab[1])*2)/2;
      draw();
    }
    panel.onpointerdown = e => {
      if (e.button !== 0 || !e.isPrimary || card.hidden) return;
      const [u,v] = coords(e);
      grab = Math.abs(u-x.value)<48 && Math.abs(v-y.value)<60 ? [u-x.value,v-y.value] : [0,0];
      panel.setPointerCapture(e.pointerId);
      drag(e);
    };
    panel.onpointermove = drag;
    panel.onlostpointercapture = () => {grab = null;};
    draw();
  }

  if (q('.fp-map')) {
    const angle = q('#fp-angle'), blade = q('#fp-blade'), cone = q('#fp-cone');
    const update = () => {
      const deg = Number(angle.value), turn = deg*Math.PI/180;
      const u = 100+100/3*Math.cos(turn), v = 100/3*Math.sin(turn);
      const span = (Math.atan2(50,100)-Math.atan2(50-v,u))*180/Math.PI;
      blade.setAttribute('x2',u);
      blade.setAttribute('y2',v);
      cone.setAttribute('d','M0 50L100 0L'+u+' '+v+'Z');
      q('#fp-deg').value = deg+'°';
      q('#fp-width').textContent = span.toFixed(1)+'°';
      angle.setAttribute('aria-valuetext',deg+' degrees from wall, '+span.toFixed(1)+' degrees visible in plan');
      press(deg===90 ? 1 : deg===0 ? 0 : -1);
      q('#fp-reading').textContent = deg===0 ? 'The sign sits flat along the corridor wall.' :
        deg===90 ? 'The projecting sign shows its face to the entrance.' : 'The red wedge marks the view between the two ends of the sign.';
    };
    angle.oninput = update;
    picks.forEach((b,i)=>b.onclick=()=>{angle.value=i*90;update();});
    update();
  }

  if (q('.fp-letter')) {
    const paper = q('.fp-letter'), button = q('[data-fp-close]'), back = q('[data-fp-rear]'), clear = q('[data-fp-clear]');
    const source = q('.fp-chapter'), note = q('#fp-line'), text = q('.fp-answer');
    const questions = ['Which memory explains you better than any introduction could?',
      'If the future could only keep one sentence from you, what should it be?',
      'If your memories had weather, what season are you living in?'];
    const drafts = ['','',''];
    let active = 0, closed = false, rear = false;
    function show() {
      paper.classList.toggle('fp-folded',closed);
      paper.classList.toggle('fp-rear',rear);
      q('.fp-response').hidden = closed;
      back.hidden = !closed;
      clear.hidden = closed || !note.value;
      button.textContent = closed ? 'Unfold the letter' : 'Fold the letter';
      back.textContent = rear ? 'Show the front' : 'Turn it over';
      paper.setAttribute('aria-label',closed ? (rear ? 'Back of paper band with a space for the opening date' : 'Folded letter with the title on the paper band') :
        'Open letter with prompt '+['06','09','17'][active]);
    }
    function write(){
      drafts[active] = note.value;
      text.textContent = note.value.trim().replace(/\s+/g,' ');
      clear.hidden = !note.value;
    }
    note.oninput = write;
    clear.onclick = () => {note.value='';write();note.focus();};
    picks.forEach((b,i) => b.onclick = () => {
      active=i;closed=false;rear=false;
      press(i);
      q('.fp-question').textContent=questions[i];
      const page = [12,15,25][i];
      source.hash='page='+page;
      source.textContent='Diary page '+page+' ↗';
      for (const img of paper.querySelectorAll('.fp-top img,.fp-bottom img')) img.src=path(img,'letter-'+(i+1));
      note.value=drafts[i];write();show();
    });
    button.onclick=()=>{closed=!closed;rear=false;show();};
    back.onclick=()=>{rear=!rear;show();};
    paper.onclick=()=>button.click();
    window.addEventListener('pagehide',()=>{drafts.fill('');note.value='';write();});
    note.value='';show();
  }
  q('.fp-stage').hidden=false;
})();
