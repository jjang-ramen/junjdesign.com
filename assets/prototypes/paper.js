(() => {
  const root = document.querySelector('#prototype');
  if (!root) return;
  const find = s => root.querySelector(s);
  const buttons = [...root.querySelectorAll('.pp-switch button')];
  const select = i => buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  const match = (image, name) => image.src.replace(/[^/]+\.webp$/, name + '.webp');

  if (find('.pp-dial')) {
    const disc = find('.pp-dial'), chart = disc.firstElementChild, mask = disc.lastElementChild;
    const angle = find('#sky-angle'), degrees = find('#degrees'), lift = find('[data-lift]');
    const caption = find('[data-sky-caption]');
    const signs = 'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ');
    let sun = false, drag = null;
    const update = () => {
      const a = Number(angle.value), shown = !mask.hidden;
      degrees.value = a + '°';
      mask.style.transform = 'rotate(' + a + 'deg)';
      const index = Math.floor(a / 30) % 12;
      const name = signs[index], center = index * 30 + 15;
      const left = signs[(index + (a % 30 < 15 ? 11 : 0)) % 12];
      const right = signs[(index + (a % 30 < 15 ? 0 : 1)) % 12];
      const text = !shown ? (sun ? 'The complete solar collage.' : 'All twelve signs around Earth.')
        : sun ? (a % 360 === 0 ? 'Hermes is in the window above the Sun.' : 'Turn to 0° to frame Hermes above the Sun.')
          : a === center ? 'The window is centered on ' + name + '. Each sign spans 30°.'
            : (Math.abs(a % 30 - 15) > 1 ? left + ' and ' + right + ' share the window. ' : '') +
              'Turn to ' + center + '° to center ' + name + '.';
      if (caption.textContent !== text) caption.textContent = text;
      disc.setAttribute('aria-label', (sun ? 'Sun collage. ' : 'Earth chart. ') + text);
      angle.setAttribute('aria-valuetext', a + ' degrees' + (sun || a%30===0 ? '' : ', ' + name));
    };
    const showMask = yes => {
      mask.hidden = !yes;
      angle.disabled = find('[data-step]').disabled = !yes;
      disc.classList.toggle('pp-bare', !yes);
      lift.textContent = yes ? 'Lift the mask' : 'Replace the mask';
      update();
    };
    buttons.forEach((button, i) => button.addEventListener('click', () => {
      select(i);
      sun = i === 1;
      chart.src = match(chart, sun ? 'sun' : 'earth');
      update();
    }));
    lift.onclick = () => showMask(mask.hidden);
    angle.oninput = update;
    find('[data-step]').onclick = () => { angle.value = (Number(angle.value) + 30) % 360; update(); };
    const bearing = e => {
      const b = disc.getBoundingClientRect();
      return Math.atan2(e.clientY-b.y-b.height/2,e.clientX-b.x-b.width/2)*180/Math.PI;
    };
    disc.onpointerdown = e => {
      if (mask.hidden || !e.isPrimary || e.button !== 0) return;
      drag = bearing(e) - Number(angle.value);
      disc.setPointerCapture(e.pointerId);
    };
    disc.onpointermove = e => {
      if (drag === null || !disc.hasPointerCapture(e.pointerId)) return;
      angle.value = Math.round(bearing(e)-drag+720) % 360;
      update();
    };
    disc.onlostpointercapture = () => { drag = null; };
    update();
  }

  if (find('.pp-sleeve')) {
    const holder = find('.pp-sleeve'), card = holder.firstElementChild;
    const pull = find('[data-pull]'), part = find('[data-part]');
    const lines = ['Memory begins before us. Family as inherited atmosphere.',
      'Loss, distance, and words arriving late.', 'The body becomes visible.',
      'Fragmentation, triggers, and atmosphere.', 'Letters written toward people, places, and past selves.',
      'Care as a structure that holds without fixing.'];
    let which = 0, open = false;
    const position = () => {
      holder.classList.toggle('pp-out', open);
      pull.textContent = open ? 'Put the bookmark back' : 'Pull out the bookmark';
      holder.setAttribute('aria-label', buttons[which].textContent + (open ? ' bookmark beside the pocket' : ' bookmark inside the pocket'));
    };
    buttons.forEach((b,i) => b.onclick = () => {
      which = i;
      const title = b.textContent, folio = [4,16,28,35,45,55][i];
      select(i);
      card.src = match(card, title.toLowerCase());
      find('[data-verse]').textContent = lines[i];
      find('[data-folio]').textContent = 'Printed page ' + folio + ' · PDF page ' + (folio+2);
      part.textContent = 'Read ' + title + ' ↗︎';
      part.hash = 'page=' + (folio + 2);
      position();
    });
    pull.onclick = () => { open = !open; position(); };
    holder.onclick = pull.onclick;
  }

  if (find('.pp-tent')) {
    const tent = find('.pp-tent'), rail = find('.pp-rail'), turn = find('[data-pp-turn]'), flip = find('[data-pp-flip]');
    let back = false, second = false;
    turn.onclick = () => {
      back = !back;
      tent.classList.toggle('pp-reverse',back);
      tent.setAttribute('aria-label', back ? 'Angular poster face' : 'Curved poster face');
      find('[data-face]').textContent = back ? 'The angles.' : 'The curves.';
      turn.textContent = back ? 'Turn to the curves ↻' : 'Turn to the angles ↻';
    };
    tent.onclick = turn.onclick;
    flip.onclick = () => {
      second = !second;
      const img = rail.firstElementChild;
      img.src = match(img, second ? 'rail-back' : 'rail');
      img.alt = (second ? 'Second' : 'First') + ' half of the exhibition text';
      rail.href = img.src;
      flip.textContent = second ? 'Return to the first half ↻' : 'Turn the caption ↻';
    };
  }
  find('.pp-experiment').hidden = false;
})();
