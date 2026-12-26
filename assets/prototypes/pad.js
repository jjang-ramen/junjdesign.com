/* Store the pencil paths in print coordinates. Resizing only changes the CSS scale. */
(() => {
  const root = document.querySelector('[data-pad6]');
  if (!root) return;
  const get = selector => root.querySelector(selector);
  const canvas = get('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const paper = get('[data-pad6-sheet]');
  const tip = get('.pad6-tip');
  const status = get('.pad6-status');
  const undo = get('[data-pad6-undo]');
  const clear = get('[data-pad6-clear]');
  const save = get('[data-pad6-save]');
  const pages = Array.from(root.querySelectorAll('[data-pad6-form]'), (button,i) => ({
    button, marks: [], x: i === 0 ? 287 : 735, y: 630
  }));
  let page = pages[0], pen = null, pointer = null;
  const offset = 756; // The drawing field begins 54 mm below the binding edge.
  ctx.strokeStyle = ctx.fillStyle = '#143b4d';
  ctx.lineWidth = 10;
  ctx.lineJoin = ctx.lineCap = 'round';

  function controls() {
    undo.disabled = !page.marks.length;
    clear.disabled = !page.marks.at(-1);
  }
  function segment([x,y], [u,v]) {
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(u,v);
    ctx.stroke();
  }
  function paint(mark) {
    const [[x,y]] = mark.points;
    if (mark.shape === 'x') {
      segment([x-28,y-28], [x+28,y+28]);
      segment([x+28,y-28], [x-28,y+28]);
    } else if (mark.shape === 'o') {
      ctx.beginPath();
      ctx.arc(x,y,34,0,2*Math.PI);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x,y,5,0,2*Math.PI);
      ctx.fill();
      for (let i=1; i<mark.points.length; i++) segment(mark.points[i-1],mark.points[i]);
    }
  }
  function refresh() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    page.marks.slice(page.marks.lastIndexOf(null)+1).forEach(paint);
    controls();
  }
  function begin(shape) {
    status.textContent = '';
    const mark = {shape, points: [[page.x,page.y]]};
    page.marks.push(mark);
    pen = shape ? null : mark;
    paint(mark);
    controls();
  }
  function move(x,y) {
    page.x = Math.max(5,Math.min(x,canvas.width-5));
    page.y = Math.max(5,Math.min(y,canvas.height-5));
    if (pen) {
      const point = [page.x,page.y];
      segment(pen.points.at(-1),point);
      pen.points.push(point);
    }
  }
  function stop() {
    if (pointer !== null && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    pointer = pen = null;
    tip.hidden = true;
  }
  function cursor() {
    tip.hidden = false;
    tip.style.left = (100*page.x/canvas.width)+'%';
    tip.style.top = (100*(page.y+offset)/2296)+'%';
    tip.toggleAttribute('data-inking',Boolean(pen));
  }
  function locate(event) {
    const box = canvas.getBoundingClientRect();
    move((event.clientX-box.left)*canvas.width/box.width,
         (event.clientY-box.top)*canvas.height/box.height);
  }
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointer !== null) return;
    canvas.focus({preventScroll:true});
    stop();
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    locate(event);
    begin();
  });
  canvas.addEventListener('pointermove', event => {
    if (pointer === event.pointerId) locate(event);
  });
  for (const name of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(name, event => {
      if (pointer === event.pointerId) stop();
    });
  }
  canvas.addEventListener('blur',stop);
  canvas.addEventListener('focus',cursor);
  canvas.addEventListener('keydown', event => {
    if (pointer !== null || event.altKey || event.metaKey || event.ctrlKey) return;
    const key = event.key.toLowerCase();
    const delta = {arrowup:[0,-1], arrowdown:[0,1], arrowleft:[-1,0], arrowright:[1,0]}[key];
    if (delta) {
      const step = event.shiftKey ? 7 : 28;
      move(page.x+step*delta[0],page.y+step*delta[1]);
    } else if (key === ' ' || key === 'x' || key === 'o' || key === 'escape') {
      event.preventDefault();
      if (event.repeat) return;
      if (key === 'x' || key === 'o') {
        begin(key);
        status.textContent = key === 'x' ? 'Cross added.' : 'Circle added.';
      } else {
        if (pen || key === 'escape') pen = null;
        else begin();
        status.textContent = pen ? 'Pencil down.' : 'Pencil lifted.';
      }
    } else return;
    cursor();
    event.preventDefault();
  });
  pages.forEach(entry => entry.button.addEventListener('click', () => {
    stop();
    page = entry;
    const {pad6Prompt,pad6Form,pad6Line,pad6Action} = entry.button.dataset;
    const label = entry.button.textContent;
    pages.forEach(item => item.button.setAttribute('aria-pressed',String(entry === item)));
    const cover = get('[data-pad6-cover]');
    cover.src = pad6Prompt;
    cover.alt = label+'. '+pad6Line;
    get('[data-pad6-short]').textContent = pad6Line;
    paper.src = pad6Form;
    paper.alt = pad6Action;
    canvas.setAttribute('aria-label',label+' drawing area. '+pad6Action);
    status.textContent = '';
    refresh();
  }));
  undo.addEventListener('click', () => {
    stop();
    const action = page.marks.pop();
    refresh();
    status.textContent = action ? 'Last mark removed.' : 'Drawing restored.';
  });
  clear.addEventListener('click', () => {
    stop();
    page.marks.push(null); // Clearing is reversible for each page separately.
    refresh();
    status.textContent = 'Page cleared. Undo restores it.';
  });
  save.addEventListener('click', async () => {
    stop();
    const current = page;
    try {
      await paper.decode();
      if (current !== page) return;
      const image = document.createElement('canvas');
      image.width = 1470;
      image.height = 2296;
      const output = image.getContext('2d');
      output.drawImage(paper,0,0,image.width,image.height);
      output.drawImage(canvas,0,offset);
      const blob = await new Promise(resolve => image.toBlob(resolve,'image/png'));
      if (!blob) throw new Error('PNG unavailable');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'One-Minute-Outside-'+current.button.textContent+'.png';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href),60000);
      if (page === current) status.textContent = 'PNG ready. Check your downloads.';
    } catch {
      if (page === current) status.textContent = 'Couldn’t save this page. Try the web preview or take a screenshot.';
    }
  });
  get('.pad6-tools').hidden = get('.pad6-choices').hidden = canvas.hidden = false;
  controls();
})();
