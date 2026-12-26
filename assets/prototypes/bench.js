(() => {
  'use strict';
  const mount = document.querySelector('#prototype');
  if (!mount) return;
  const one = selector => mount.querySelector(selector);
  const many = selector => Array.from(mount.querySelectorAll(selector));
  const choose = (group, index) => group.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === index));
  });
  const wallet = one('.rex-game');
  if (wallet) {
    const cards = many('.rex-card img');
    const seats = many('[data-seat-card]');
    const slider = one('#pull-stub');
    const sleeve = one('.rex-card');
    const caption = one('.rex-slide output');
    const pull = () => {
      sleeve.style.setProperty('--draw', (slider.valueAsNumber * 126 / 120.95) + '%');
      slider.setAttribute('aria-valuetext', slider.value === '0' ? 'Inside the sleeve' :
        slider.value === '100' ? 'Out of the sleeve' : slider.value + '% withdrawn');
    };
    seats.forEach((seat,i) => seat.addEventListener('click', () => {
      choose(seats,i);
      cards.forEach((card,j) => {card.hidden = i !== j;});
      caption.textContent = cards[i].alt.split(', ').slice(1).join(' · ');
      slider.value = '100';
      pull();
    }));
    slider.addEventListener('input',pull);
    wallet.hidden = false;
    pull();
    const buttons = many('.bench-switch button');
    const comparisons = many('.rex-compare figure');
    const compare = index => {
      choose(buttons,index);
      comparisons.forEach((panel,i) => {panel.hidden = i !== index;});
    };
    buttons.forEach((button,i) => button.addEventListener('click', () => compare(i)));
    one('.bench-switch').hidden = false;
    compare(1);
  }
  const deck = one('.focus-deck');
  if (deck) {
    const frames = many('[data-still]');
    const screen = one('.focus-screen img');
    const text = one('.focus-panel p');
    const count = one('.focus-step strong');
    let current = 0;
    const show = index => {
      current = (index + frames.length) % frames.length;
      choose(frames,current);
      const frame = frames[current];
      screen.src = frame.querySelector('img').src;
      screen.alt = 'Frame ' + (current+1) + '. ' + frame.dataset.still;
      count.textContent = (current+1) + ' / ' + frames.length;
      text.textContent = frame.dataset.still;
    };
    frames.forEach((b,i) => b.addEventListener('click', () => show(i)));
    many('.focus-step button').forEach((b,i) => b.addEventListener('click', () => show(current+(i?1:-1))));
    deck.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return;
      event.preventDefault();
      show(event.key === 'Home' ? 0 : event.key === 'End' ? frames.length-1 : current+(event.key==='ArrowRight'?1:-1));
      if (event.target.closest('[data-still]')) frames[current].focus();
    });
    deck.hidden = false;
  }
})();
