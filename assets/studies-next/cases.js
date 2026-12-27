(()=>{
const root=document.querySelector('.sn-case');
if(!root)return;
const q=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
const load=q('[data-load-study]');
if(load){
    const name=load.textContent;
    load.addEventListener('click',()=>{load.textContent=load.getAttribute('aria-expanded')==='true'?'Close this view ↑':name});
    const open=()=>{if(load.getAttribute('aria-expanded')!=='true')load.click()};
    all('[data-sn-launch]').forEach(a=>a.addEventListener('click',e=>{if(!e.ctrlKey&&!e.shiftKey&&!e.metaKey&&!e.altKey)open()}));
    window.addEventListener('hashchange',()=>{if(location.hash==='#try-it')open()});
    if(location.hash==='#try-it')open();
}
const w=q('#sn-wght');
if(w){w.parentElement.hidden=false;w.oninput=()=>{q('.sn-tone').style.fontWeight=w.value;w.setAttribute('aria-valuetext','Weight '+w.value)}}
const pages=all('.sn-leaves figure'),turn=q('.sn-turn');
if(turn&&pages.length===8){
    let i=0;
    const labels=['Cover','Arrival','First thoughts','A line','A question','Memory','Handoff','Back cover'];
    const show=n=>{
        i=(n+pages.length)%pages.length;
        pages.forEach((p,j)=>p.hidden=i!==j);
        q('#sn-leaf').textContent=labels[i];
    };
    turn.hidden=false;turn.parentElement.parentElement.classList.add('sn-open-book');
    all('[data-turn]').forEach(b=>b.addEventListener('click',()=>show(i+Number(b.dataset.turn))));show(i);
}
const bar=q('.sn-bar');
if(bar){
    q('.sn-math-keys').hidden=false;
    all('[data-pieces]').forEach(b=>b.addEventListener('click',()=>{
        const n=Number(b.dataset.pieces);all('[data-strip]').forEach(plate=>{
            plate.hidden=Number(plate.dataset.strip)!==n;
        });
        bar.setAttribute('aria-label',n/2+' of '+n+' pieces shaded. Exactly one half.');
        all('[data-pieces]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    }));
}
})();
