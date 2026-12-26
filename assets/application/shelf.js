// Jump into the same material in the active tour. Leave the static comparison intact without JS.
(() => {
  const launch = document.querySelector('.bn-example');
  const step = document.querySelector('[data-bn-step="3"]');
  const player = document.querySelector('.bn-player');
  const layout = document.querySelector('.bn-layout');
  if (!launch || !player || !step || !layout || layout.hidden) return;
  launch.hidden = false;
  launch.addEventListener('click', () => {
    step.click();
    player.querySelector('.bn-play')?.focus({preventScroll:true});
    player.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  });
})();
