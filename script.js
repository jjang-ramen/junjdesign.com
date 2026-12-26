const menuButton=document.querySelector('.nav-toggle');
const navigation=document.querySelector('.navigation');
function closeMenu(){menuButton?.setAttribute('aria-expanded','false');navigation?.classList.remove('is-open');}
menuButton?.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menuButton.setAttribute('aria-expanded',String(open));navigation?.classList.toggle('is-open',open);});
navigation?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
window.matchMedia('(min-width:701px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
const clarity=document.querySelector('#clarity');
clarity?.addEventListener('input',()=>{const v=Number(clarity.value);document.querySelector('.signal')?.style.setProperty('--clarity',String(v/100));const note=document.querySelector('#signal-note');if(note)note.textContent=v<30?'There’s a message in there somewhere.':v<75?'A little less noise. A little more meaning.':'Hello. Sometimes that’s all you need.';});
const filters=[...document.querySelectorAll('[data-filter]')];const tiles=[...document.querySelectorAll('.project-index [data-category]')];
function applyFilter(category,updateUrl=false){if(!filters.some(b=>b.dataset.filter===category))category='all';filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));tiles.forEach(t=>t.hidden=category!=='all'&&!t.dataset.category.split(' ').includes(category));const count=tiles.filter(t=>!t.hidden).length;const status=document.querySelector('#filter-status');if(status)status.textContent=`${count} ${count===1?'project':'projects'} to explore`;if(updateUrl){const url=new URL(location.href);if(category==='all')url.searchParams.delete('discipline');else url.searchParams.set('discipline',category);history.replaceState(null,'',url);}}
filters.forEach(b=>b.addEventListener('click',()=>applyFilter(b.dataset.filter,true)));if(filters.length)applyFilter(new URL(location.href).searchParams.get('discipline')||'all');window.addEventListener('popstate',()=>{if(filters.length)applyFilter(new URL(location.href).searchParams.get('discipline')||'all');});
const legacy={celestial:'things-we-cannot-see',lego:'lego-zine',publications:'if-the-future-asks',memory:'if-we-could-meet','ceremony-details':'ceremony','brainnow-details':'brainnow','finland-details':'finland-literacy-lab','epic-details':'epic-chaos'};
if(location.pathname.endsWith('/work.html')&&legacy[location.hash.slice(1)])location.replace(`projects/${legacy[location.hash.slice(1)]}.html`);
const dialog=document.querySelector('.image-dialog');const galleryLinks=[...document.querySelectorAll('[data-lightbox]')];let gallery=[],currentImage=0,returnFocus=null;
function showImage(index){if(!gallery.length)return;currentImage=(index+gallery.length)%gallery.length;const link=gallery[currentImage];const image=dialog.querySelector('img');image.src=link.href;image.alt=link.querySelector('img')?.alt||link.dataset.title||'Project detail';dialog.querySelector('#image-dialog-title').textContent=link.dataset.title||'Artwork detail';dialog.querySelector('[data-lightbox-caption]').textContent=`View ${currentImage+1} of ${gallery.length}. ${link.dataset.caption||''}`;}
if(dialog&&typeof dialog.showModal==='function'){galleryLinks.forEach(link=>link.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();const unique=new Map();galleryLinks.forEach(item=>{if(!unique.has(item.href)||item===link)unique.set(item.href,item);});gallery=[...unique.values()];returnFocus=link;showImage(gallery.findIndex(item=>item.href===link.href));dialog.showModal();document.body.style.overflow='hidden';dialog.querySelector('[data-lightbox-close]').focus();}));dialog.querySelector('[data-lightbox-close]').addEventListener('click',()=>dialog.close());dialog.querySelector('[data-lightbox-prev]').addEventListener('click',()=>showImage(currentImage-1));dialog.querySelector('[data-lightbox-next]').addEventListener('click',()=>showImage(currentImage+1));dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();showImage(currentImage-1);}if(e.key==='ArrowRight'){e.preventDefault();showImage(currentImage+1);}});dialog.addEventListener('close',()=>{document.body.style.overflow='';returnFocus?.focus();});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)dialog.close();}});}
const habitatButtons=[...document.querySelectorAll('[data-habitat]')];const garden=document.querySelector('.garden');
const habitatCopy={flowers:'Native flowers can provide nectar and pollen. Different plants suit different places.',shelter:'Some insects use standing stems and fallen leaves for shelter. A garden can stay useful after its flowers fade.',space:'Undisturbed ground and small, less-managed areas can be part of a habitat, too.'};
function updateGarden(last){let count=0;habitatButtons.forEach(b=>{const on=b.getAttribute('aria-pressed')==='true';garden?.classList.toggle('has-'+b.dataset.habitat,on);if(on)count++;});const message=document.querySelector('#habitat-message');if(message)message.textContent=last?habitatCopy[last]:(count?'Food, shelter, and space. Small choices give a patch more ways to be useful.':'A patch of ground is a beginning. Try adding food, shelter, or a little undisturbed space.');const title=document.querySelector('#garden-title');if(title)title.textContent=count===0?'A patch of possibility.':count===3?'A little room for life.':'Small changes, more possibilities.';}
habitatButtons.forEach(b=>b.addEventListener('click',()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));updateGarden(b.dataset.habitat);}));document.querySelector('[data-habitat-reset]')?.addEventListener('click',()=>{habitatButtons.forEach(b=>b.setAttribute('aria-pressed','false'));updateGarden();});
// Playful studio interactions
const deskButtons=[...document.querySelectorAll('[data-desk-select]')];
const deskPapers=[...document.querySelectorAll('[data-desk-paper]')];
const deskControls=document.querySelector('.x-desk-controls');if(deskControls)deskControls.hidden=false;
deskButtons.forEach(button=>button.addEventListener('click',()=>{const slug=button.dataset.deskSelect;deskButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));deskPapers.forEach(p=>p.classList.toggle('is-front',p.dataset.deskPaper===slug));const status=document.querySelector('[data-desk-status]');if(status)status.textContent=deskPapers.find(p=>p.dataset.deskPaper===slug)?.getAttribute('aria-label')?.replace('View ','')+' is at the front. Follow the artwork to see the project.';}));
const detourButton=document.querySelector('[data-random-project]');
if(detourButton){detourButton.hidden=false;detourButton.addEventListener('click',()=>{const choices=[...document.querySelectorAll('[data-detour]')];if(choices.length)location.href=choices[Math.floor(Math.random()*choices.length)].href;});}
document.querySelectorAll('[data-load-study]').forEach(button=>{button.hidden=false;const host=document.getElementById(button.getAttribute('aria-controls'));let frame;button.addEventListener('click',()=>{const opening=button.getAttribute('aria-expanded')!=='true';if(opening&&!frame){frame=document.createElement('iframe');frame.className='x-study-frame';frame.title=document.querySelector('h1').textContent+' — working design study';frame.src=button.dataset.loadStudy;frame.loading='lazy';frame.setAttribute('referrerpolicy','same-origin');host.append(frame);}host.hidden=!opening;button.setAttribute('aria-expanded',String(opening));button.textContent=opening?'Close this view ↑':'Try it right here ↓';});});
window.addEventListener('message',event=>{if(event.origin!==location.origin||event.data?.type!=='portfolio-study-size')return;const frame=[...document.querySelectorAll('.x-study-frame')].find(f=>f.contentWindow===event.source);const height=Number(event.data.height);if(frame&&Number.isFinite(height))frame.style.height=Math.max(420,Math.min(1900,Math.ceil(height)))+'px';});
document.querySelectorAll('[data-art-reader]').forEach(reader=>{reader.hidden=false;const buttons=[...reader.querySelectorAll('[data-reader-src]')];const link=reader.querySelector('[data-reader-link]');let index=Math.max(0,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'));const select=i=>{index=Math.max(0,Math.min(buttons.length-1,i));const button=buttons[index];buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));link.href=button.dataset.readerSrc;link.dataset.title=button.dataset.readerTitle;link.dataset.caption=button.dataset.readerCaption;const img=link.querySelector('img');img.src=button.dataset.readerSrc;img.alt=button.dataset.readerTitle;img.removeAttribute('width');img.removeAttribute('height');reader.querySelector('h3[data-reader-title]').textContent=button.dataset.readerTitle;reader.querySelector('p[data-reader-caption]').textContent=button.dataset.readerCaption;const prev=reader.querySelector('[data-reader-prev]'),next=reader.querySelector('[data-reader-next]');if(prev)prev.disabled=index===0;if(next)next.disabled=index===buttons.length-1;};buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));reader.querySelector('[data-reader-prev]')?.addEventListener('click',()=>select(index-1));reader.querySelector('[data-reader-next]')?.addEventListener('click',()=>select(index+1));});
const distance=document.querySelector('[data-poster-distance]');if(distance){document.querySelector('[data-distance-controls]').hidden=false;const update=()=>{document.querySelector('.x-project-stage--illusion')?.style.setProperty('--view-scale',String(Number(distance.value)/100));document.querySelector('#poster-distance-value').textContent=distance.value+'%';};distance.addEventListener('input',update);document.querySelector('[data-distance-reset]').addEventListener('click',()=>{distance.value='100';update();});}

// Project index edition
// Featured work remains a normal case-study link. Selection is optional.
document.addEventListener('keydown', event => {
  const menu = document.querySelector('.nav-toggle');
  if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') menu.focus();
}, { capture: true });

(() => {
  const choices = [...document.querySelectorAll('[data-feature-select]')];
  const frames = [...document.querySelectorAll('[data-feature]')];
  if (!choices.length) return;
  const stage = document.querySelector('.j-feature-stage');
  const phone = window.matchMedia('(max-width: 700px)');
  let userSelected = false;
  let selected = 0;
  function select(index) {
    selected = (index + choices.length) % choices.length;
    const slug = choices[selected].dataset.featureSelect;
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
    frames.forEach(frame => { frame.hidden = frame.dataset.feature !== slug; });
    stage.dataset.featureReady = '';
    document.querySelector('[data-feature-status]').textContent = choices[selected].textContent.replace(/^\s*\d+\s*/, '').trim() + ' selected. Follow the artwork to view the project.';
  }
  function selectDefault() {
    if (userSelected) return;
    const frame = frames.find(frame => frame.hasAttribute(phone.matches ? 'data-default-mobile' : 'data-default-desktop'));
    select(choices.findIndex(choice => choice.dataset.featureSelect === frame.dataset.feature));
  }
  selectDefault();
  document.querySelector('.j-feature-controls').hidden = false;
  phone.addEventListener('change', selectDefault);
  choices.forEach((button, i) => button.addEventListener('click', () => { userSelected = true; select(i); }));
  document.querySelector('[data-feature-next]').addEventListener('click', () => { userSelected = true; select(selected + 1); });
})();
