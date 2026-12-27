// Each answer stays in this tab's memory and is drawn over the original diary page.
(() => {
  const sample = document.querySelector('#prototype .fp-stage');
  if (!sample) return;
  const pick = [...sample.querySelectorAll('[data-leaf]')];
  const field = sample.querySelector('textarea');
  const prompt = sample.querySelector('.fp-question');
  const jump = sample.querySelector('.fp-chapter');
  const link = new URL(jump.href);
  const page = sample.querySelector('.writing-page img');
  const ink = sample.querySelector('.writing-page span');
  const clear = sample.querySelector('[data-erase]');
  const entries = new Map();
  let active;
  function write() {
    entries.set(active,field.value);
    ink.textContent=field.value.trim().replace(/\s+/g,' ');
    clear.hidden=!field.value;
  }
  function choose(button) {
    active=button.dataset.leaf;
    for (const option of pick) option.setAttribute('aria-pressed',String(button===option));
    const original=document.querySelector('#diary [data-frame] img[alt^="Diary page '+active+' ·"]');
    page.src=original.src;
    page.alt=original.alt;
    prompt.textContent=original.alt.split(' · ')[1];
    link.hash='page='+active;
    jump.href=link.href;
    jump.textContent='Diary page '+active+' ↗︎';
    field.value=entries.get(active) || '';
    write();
  }
  for (const button of pick) button.addEventListener('click',()=>choose(button));
  clear.addEventListener('click',()=>{ field.value=''; write(); field.focus(); });
  field.addEventListener('input',write);
  choose(pick[0]);
  sample.hidden=false;
})();
