// Enhance the existing image dialog, keeping the original image and gallery events.
(() => {
  const dialog = document.querySelector('.image-dialog');
  const img = dialog?.querySelector(':scope > img');
  if (!img || !dialog.showModal) return;
  const panel = document.createElement('div');
  panel.className = 'detail-window';
  panel.tabIndex = 0;
  panel.setAttribute('role','region');
  panel.setAttribute('aria-label','Artwork. Zoom in with plus, scroll with the arrow keys and press zero to fit.');
  img.replaceWith(panel);
  panel.append(img);
  img.draggable = false;
  const tools = document.createElement('div');
  tools.className = 'detail-tools';
  tools.innerHTML = '<button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Fit artwork to window">Fit</button><button type="button" aria-label="Zoom in">+</button>';
  const [less,reset,more] = tools.children;
  const toolbar=dialog.querySelector('.dialog-toolbar');
  toolbar.querySelector('[data-lightbox-close]').before(tools);
  const steps = [1,1.5,2,3,4,6];
  let level = 0;
  function size(next = 0, x, y) {
    const w=panel.offsetWidth, h=panel.offsetHeight;
    if (!w || !h || !img.naturalWidth || !img.naturalHeight) return;
    const vp=panel.getBoundingClientRect(), box=img.getBoundingClientRect();
    const focusX = x ?? vp.left+w/2, focusY = y ?? vp.top+h/2;
    const fx = (focusX-box.left)/box.width || .5, fy=(focusY-box.top)/box.height || .5;
    level = Math.min(steps.length-1,Math.max(0,next));
    const fit = Math.min(w/img.naturalWidth,h/img.naturalHeight);
    img.style.width = Math.floor(img.naturalWidth*fit*steps[level])+'px';
    img.style.height = 'auto';
    panel.classList.toggle('is-large',level>0);
    panel.scrollLeft = level ? fx*img.offsetWidth-(focusX-vp.left) : 0;
    panel.scrollTop = level ? fy*img.offsetHeight-(focusY-vp.top) : 0;
    reset.textContent = 'Fit';
    reset.title = level ? 'Fit to window' : 'Fitted to window';
    more.disabled=level===steps.length-1;
    less.disabled=level===0;
  }
  const fit = () => size(0);
  less.onclick=()=>size(level-1);
  more.onclick=()=>size(level+1);
  reset.onclick=fit;
  new MutationObserver(() => {
    img.style.removeProperty('width');
    img.style.removeProperty('height');
    requestAnimationFrame(fit);
  }).observe(img,{attributes:true,attributeFilter:['src']});
  img.addEventListener('load',fit);
  // Only refit for an actual viewport/dialog resize. Overflow scrollbars
  // change contentRect as soon as a print is magnified.
  new ResizeObserver(fit).observe(panel,{box:'border-box'});
  panel.addEventListener('keydown', e=>{
    if (!level || !e.key.startsWith('Arrow')) return;
    e.stopPropagation();
  });
  dialog.addEventListener('keydown', e=>{
    if(e.ctrlKey||e.metaKey||e.altKey) return;
    if(e.key==='+'||e.key==='=')size(level+1);
    else if(e.key==='-')size(level-1);
    else if(e.key==='0')fit();
  });
  let start,dragged=false;
  img.addEventListener('pointerdown',e=>{
    dragged=false;
    if(!level || e.pointerType!=='mouse'||e.button!==0)return;
    img.setPointerCapture(e.pointerId);
    start=[e.clientX,e.clientY,panel.scrollLeft,panel.scrollTop];
  });
  img.addEventListener('pointermove',e=>{
    if(!start)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    if(Math.abs(dx)+Math.abs(dy)>4)dragged=true;
    if(dragged){panel.scrollLeft=start[2]-dx;panel.scrollTop=start[3]-dy;}
  });
  img.addEventListener('lostpointercapture',()=>{start=null});
  img.addEventListener('click',e=>{
    if(!dragged)size(level ? 0 : 2,e.clientX,e.clientY);
  });
})();
