(() => {
  const board = document.querySelector('[data-dice]');
  if (!board) return;
  const row = board.querySelector('.jj-roll');
  const die = board.querySelector('.jj-die');
  const faces = die.querySelectorAll('text');
  const status = row.querySelector('[role=status]');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let rolls = 0;
  let spin;
  row.hidden = false;
  row.querySelector('button').addEventListener('click', () => {
    const score = 1 + Math.floor(Math.random() * 20);
    const nearby = [8,14,2];
    if (nearby.includes(score)) nearby[nearby.indexOf(score)] = 20;
    [...nearby,score].forEach((n,i) => { faces[i].textContent = n; });
    ++rolls;
    status.textContent = 'Roll ' + rolls + ' · ' + (score === 20 ? 'Natural 20!' : score === 1 ? 'Natural 1. Ouch.' : score + ' out of 20');
    if (spin) spin.cancel();
    if (motion.matches && die.animate) {
      spin = die.animate([
        {transform:'rotate(-9deg)'},
        {transform:'translateY(-10%) rotate(165deg)',offset:0.42},
        {transform:'translateY(1%) rotate(361deg)',offset:0.87},
        {transform:'rotate(351deg)'}
      ], {duration:475, easing:'ease-in-out'});
    }
  });
})();
