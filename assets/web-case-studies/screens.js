(() => {
  const wrap=document.querySelector('.desk-choices');
  if(!wrap)return;
  const options=Array.from(wrap.querySelectorAll('button'));
  const set=i=>options.forEach((button,n)=>{
    button.setAttribute('aria-pressed',String(i===n));
    document.getElementById(button.getAttribute('aria-controls')).hidden=i!==n;
  });
  options.forEach((button,i)=>button.addEventListener('click',()=>set(i)));
  set(0); wrap.hidden=false;
})();
