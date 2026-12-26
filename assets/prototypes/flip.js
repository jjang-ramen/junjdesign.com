(() => {
  'use strict';
  document.querySelectorAll('.flip6').forEach(book => {
    const find = selector => book.querySelector(selector);
    const stack = find('.flip6-stack');
    const first = stack.querySelector('img');
    const range = find('input');
    const play = find('.flip6-play');
    const reverse = find('.flip6-reverse');
    const message = find('.flip6-status');
    const count = Number(range.max);
    const index = n => String(n).padStart(2, '0');
    const weight = n => Math.round(200 + 600 * (n - 1) / (count - 1));
    const frames = new Map();
    let direction = 1;
    let current = 1;
    let playing = false;
    let timer;
    let revision = 0;

    // Keep each bitmap off the page until it is ready to replace the last one.
    function frame(n) {
      if (!frames.has(n)) {
        const img = n === 1 ? first : new Image();
        img.loading = 'eager';
        if (n !== 1) {
          img.alt = 'hello. in black type on pale mint paper, at weight ' + weight(n);
          img.src = first.src.replace('leaf-01.webp', 'leaf-' + index(n) + '.webp');
        }
        const ready = img.decode ? img.decode() : new Promise((resolve, reject) => {
          if (img.complete) return img.naturalWidth ? resolve() : reject();
          img.onload = resolve;
          img.onerror = reject;
        });
        frames.set(n, ready.then(() => img, () => {
          frames.delete(n);
          return img.naturalWidth ? img : null;
        }));
      }
      return frames.get(n);
    }

    function preload() {
      for (let n = 1; n <= count; n++) frame(n);
    }

    function pause() {
      playing = false;
      clearTimeout(timer);
      play.textContent = 'Play';
    }

    function atEnd() {
      return current === (direction > 0 ? count : 1);
    }

    async function show(n) {
      clearTimeout(timer);
      const request = ++revision;
      current = n;
      const img = await frame(n);
      if (request !== revision) return;
      if (!img) {
        pause();
        message.textContent = 'This leaf could not load. Move the slider to try again.';
        return;
      }
      message.textContent = '';
      if (stack.firstElementChild !== img) stack.replaceChildren(img);
      find('.flip6-number').textContent = index(n);
      find('.flip6-weight').textContent = weight(n);
      range.value = String(n);
      range.setAttribute('aria-valuetext', 'Leaf ' + n + ' of ' + count + ', weight ' + weight(n));
      if (!playing) return;
      if (atEnd()) pause();
      else timer = setTimeout(() => show(current + direction), 135);
    }

    range.value = '1';
    range.addEventListener('input', () => {
      pause();
      show(Number(range.value));
    });
    play.addEventListener('click', () => {
      if (playing) return pause();
      playing = true;
      play.textContent = 'Pause';
      show(atEnd() ? (direction > 0 ? 1 : count) : current);
    });
    reverse.addEventListener('click', () => {
      direction = -direction;
      reverse.setAttribute('aria-pressed', String(direction < 0));
      book.toggleAttribute('data-reverse', direction < 0);
      show(atEnd() ? (direction > 0 ? 1 : count) : current);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pause();
    });
    find('.flip6-controls').hidden = false;
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        preload();
      }, {rootMargin: '450px 0px'});
      observer.observe(book);
    } else preload();
  });
})();
