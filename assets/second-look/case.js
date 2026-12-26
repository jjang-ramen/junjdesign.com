// Shared round text and artwork come directly from the offline game.
(() => {
  const tabs = document.querySelector('.sl-switch');
  tabs.hidden = false;
  tabs.addEventListener('click', e => {
    const chosen = e.target.closest('[data-sl-page]');
    if (!chosen) return;
    const inside = chosen.dataset.slPage === 'inside';
    tabs.querySelectorAll('button').forEach(tab => tab.setAttribute('aria-pressed',String(tab === chosen)));
    document.querySelectorAll('[data-sl-cover]').forEach(img => img.hidden = inside);
    document.querySelectorAll('[data-sl-inside]').forEach(img => img.hidden = !inside);
  });

  const host = document.querySelector('[data-sl-game]');
  const el = key => host.querySelector('[data-sl-'+key+']');
  const boards = Array.from(host.querySelectorAll('.sl-round'));
  const choices = Array.from(host.querySelectorAll('[data-sl-choice]'));
  const clue = host.querySelector('#sl-clue');
  const pass = el('pass'), next = el('next');
  let index = 0, answered = false, points = 0, attempts = 0;
  const textScore = () => points + (points === 1 ? ' point' : ' points');
  function present() {
    answered = false;
    const data = boards[index].dataset;
    boards.forEach((board,i) => {
      board.hidden = i !== index;
      board.querySelector('[data-sl-track]').hidden = false;
      board.querySelector('[data-sl-reveal]').hidden = true;
    });
    host.style.setProperty('--sl-accent', data.accent);
    el('round').textContent = 'Round '+(index+1)+' of '+boards.length;
    el('score').textContent = textScore();
    clue.textContent = data.clue;
    el('question').hidden = false;
    el('result').hidden = true;
    choices[0].focus({preventScroll:true});
    el('announce').textContent = el('round').textContent+'. '+data.clue;
  }
  function answer(key) {
    if (answered) return;
    answered = true;
    const board = boards[index], data = board.dataset;
    const right = key === data.choice;
    if (key) attempts++;
    if (right) points++;
    const end = index === boards.length-1;
    const response = key ? (right ? 'Correct! ' : 'You picked '+key+'. ') : 'Revealed · ';
    el('heading').textContent = response+data.choice+' — '+data.bird+'.';
    el('fact').textContent = data.fact;
    let total = textScore();
    if (end) {
      total = attempts ? 'Final score '+points+' of '+attempts : 'Three birds revealed';
      if (attempts && attempts < boards.length) total += ' · '+(boards.length-attempts)+' unscored';
    }
    el('score').textContent = total;
    next.textContent = end ? 'Play again' : 'Next round';
    board.querySelector('[data-sl-reveal]').hidden = false;
    board.querySelector('[data-sl-track]').hidden = true;
    el('question').hidden = true;
    el('result').hidden = false;
    next.focus({preventScroll:true});
    el('announce').textContent = el('heading').textContent+' '+data.fact+' '+total;
  }
  choices.forEach(button => button.addEventListener('click', () => answer(button.dataset.slChoice)));
  pass.addEventListener('click', () => answer(null));
  next.addEventListener('click', () => {
    if (!answered) return;
    index = (index+1)%boards.length;
    if (!index) { points = 0; attempts = 0; }
    present();
  });
  // Scope shortcuts to the focused game so typing elsewhere never advances it.
  host.addEventListener('keydown', e => {
    if (answered || e.isComposing || e.repeat || e.altKey || e.ctrlKey || e.metaKey || !/^[abc]$/i.test(e.key)) return;
    e.preventDefault();
    answer(e.key.toUpperCase());
  });
  host.querySelector('.sl-choices').hidden = false;
  pass.hidden = false;
})();

