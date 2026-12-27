(() => {
  const diary = document.getElementById('diary');
  if (!diary) return;
  const reader = diary.querySelector('.journal');
  const frames = Array.from(reader.querySelectorAll('[data-frame]'));
  const buttons = diary.querySelectorAll('[data-skip]');
  const label = reader.querySelector('[data-page]');
  let current = 1; // The cover precedes the first open spread.
  function turn(index) {
    current = (index + frames.length) % frames.length;
    frames.forEach((frame,i) => frame.hidden = i !== current);
    label.textContent = frames[current].dataset.frame;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(current === Number(b.dataset.skip))));
  }
  reader.querySelectorAll('[data-go]').forEach(b =>
    b.addEventListener('click', () => turn(current + Number(b.dataset.go))));
  buttons.forEach(b => b.addEventListener('click', () => {
    turn(Number(b.dataset.skip));
    if (matchMedia('(max-width:980px)').matches) {
      reader.querySelector('[data-go="1"]').focus({preventScroll:true});
      reader.scrollIntoView({block:'start'});
    }
  }));
  reader.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const moves = {ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:frames.length-1};
    if (!Object.hasOwn(moves,e.key)) return;
    e.preventDefault();
    if (e.target.closest('[data-frame]')) {
      reader.querySelector('[data-go="1"]').focus({preventScroll:true});
    }
    turn(moves[e.key]);
  });
  turn(current);
  diary.querySelectorAll('.chapters,.flip-buttons').forEach(el => el.hidden = false);
})();
