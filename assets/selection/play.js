(() => {
  const button = document.querySelector('.p9-shuffle');
  const entries = document.querySelectorAll('.p9-go');
  if (!button || !entries.length) return;
  button.addEventListener('click', () => {
    const choice = entries[Math.floor(Math.random() * entries.length)];
    window.location.assign(choice.href);
  });
  button.hidden = false;
})();
