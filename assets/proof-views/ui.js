(() => {
  for (const pair of document.querySelectorAll('[data-proof-pair]')) {
    const btn = pair.querySelector('button');
    const [study,original] = pair.querySelectorAll('a[data-lightbox]');
    const fig = pair.closest('figure')?.querySelector('figcaption');
    let second = false;
    function update(){
      study.hidden = second;
      original.hidden = !second;
      const active = second ? original : study;
      if (fig) fig.textContent = active.dataset.caption;
      btn.firstChild.nodeValue = second ? btn.dataset.back : btn.dataset.more;
      btn.lastElementChild.textContent = second ? '2 / 2' : '1 / 2';
      btn.setAttribute('aria-label',btn.firstChild.nodeValue+'. Current view: '+active.dataset.title);
    }
    btn.addEventListener('click',()=>{ second=!second; update(); });
    update();
    btn.hidden=false;
  }
})();
