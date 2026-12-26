(() => {
  const demo = document.querySelector('.hp-loan .hp-demo');
  if (!demo) return;
  const table = demo.querySelector('.hp-table');
  const pull = demo.querySelector('[data-pull]');
  const turn = demo.querySelector('[data-turnover]');
  const note = demo.querySelector('.hp-note');
  let state = 'tucked';
  function present(next) {
    state = next;
    const [action, flip, description] = {
      tucked: ['Pull out the slip','See the loan record','The quotation peeks out of the pocket.'],
      record: ['Pull out the slip','See the front','The back has room for four readers and dates.'],
      front: ['Put the slip back','Turn to the question','Page 4 · A line I kept. Copy a sentence in your own hand.'],
      back: ['Put the slip back','Turn to the quotation','Page 5 · I still wonder… What would you ask the next reader?']
    }[state];
    table.dataset.face = state;
    table.setAttribute('aria-label',description);
    pull.textContent = action;
    turn.textContent = flip;
    note.textContent = description;
  }
  turn.addEventListener('click', () => present(({record:'tucked',tucked:'record',front:'back',back:'front'})[state]));
  pull.addEventListener('click', () => present(state === 'tucked' || state === 'record' ? 'front' : 'tucked'));
  demo.hidden = false;
})();
