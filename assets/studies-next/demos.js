(()=>{
const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
if(q('#activity-step')&&typeof activities!=='undefined'){
    for(const [k,v] of Object.entries(activities))v[0]={look:'By eye',listen:'By ear',draw:'By hand'}[k];
    q('#activity-step').textContent=activities.look[0];
}
if(q('#minute-step')&&typeof prompts!=='undefined'){
    ['Look.','Listen.','Notice.'].forEach((verb,i)=>prompts[i][0]=verb);
    q('#minute-step').textContent=prompts[0][0];
}
const preset=q('.sn-preset');
if(preset){
    preset.hidden=false;
    const props=['mode','seed','density','gap','tension'];
    const fields=props.map(prop=>q('#pause-'+prop));
    const states={'17':['fold',17,38,22,65],'41':['drift',41,54,22,78],'83':['interference',83,72,22,55]};
    const buttons=all('[data-sn-seed]');
    const sync=()=>buttons.forEach(b=>b.setAttribute('aria-pressed',String(states[b.dataset.snSeed].every((x,i)=>String(x)===fields[i].value))));
    buttons.forEach(b=>b.addEventListener('click',()=>{
        fields.forEach((f,i)=>f.value=states[b.dataset.snSeed][i]);
        fields[0].dispatchEvent(new Event('change',{bubbles:true}));
        sync();
    }));
    fields.forEach(f=>{f.addEventListener('input',sync);f.addEventListener('change',sync)});
    q('#pause-another').addEventListener('click',sync);sync();
}
if(q('#type-preview')){
    const preview=q('#type-preview'), saveButton=q('#type-save-developed');
    const safe=txt=>String(txt).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[x]));
    const ctx=document.createElement('canvas').getContext('2d');
    let textGraphic='';
    function draw(){
        const words=q('#type-words').value.trim()||'hello.',mode=q('#type-form').value,weight=q('#type-weight').value,spacing=Number(q('#type-space').value)/100;
        const letters=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(words)].map(d=>d.segment):[...words];
        const orbit=mode==='orbit';
        ctx.font=weight+' 100px Atkinson,Arial,sans-serif';
        const widths=letters.map(c=>Math.max(.14,ctx.measureText(c).width/100));
        const total=widths.reduce((s,v)=>s+v,0)+spacing*(letters.length-1);
        const r=267;
        const size=orbit?Math.min(144,r*5.4/Math.max(.5,total)):Math.min(265,1020/Math.max(.5,total));
        let advance=-total*size/2;
        const pieces=letters.map((c,i)=>{
            const width=widths[i]*size,offset=advance+width/2;
            advance+=width+spacing*size;
            let x=600+offset,y=415+size*.33,rotation=0;
            if(orbit){
                const ang=-Math.PI*.55+offset/r;
                x=600+Math.cos(ang)*r;y=420+Math.sin(ang)*r;rotation=90+ang*180/Math.PI;
            }
            if(mode==='wave'){y+=Math.sin(i*.9)*size*.52;rotation=-14+i*28/Math.max(1,letters.length-1)}
            return '<text text-anchor="middle" transform="translate('+x.toFixed(2)+' '+y.toFixed(2)+') rotate('+rotation.toFixed(2)+')">'+safe(c)+'</text>';
        }).join('');
        let layers='';
        if(mode==='echo'){
            for(let n=8;n>=1;n--)layers+='<g fill="none" stroke="#cfe8dd" stroke-width="1.5" opacity="'+(1-.09*n).toFixed(2)+'" transform="translate('+n*4+' '+n*Math.min(18,size*.11)+')">'+pieces+'</g>';
        }
        textGraphic='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 840" aria-hidden="true"><title>'+safe(words)+' / '+mode+'</title><desc>Weight '+weight+' / spacing '+spacing+' em</desc><rect width="1200" height="840" fill="#171717"/><g font-family="Atkinson Hyperlegible Next, Atkinson, Arial, sans-serif" font-size="'+size.toFixed(2)+'" font-weight="'+weight+'" letter-spacing="0">'+layers+'<g fill="#f8f7f3">'+pieces+'</g></g></svg>';
        preview.innerHTML=textGraphic;
        preview.setAttribute('aria-label',words+' / '+mode+' specimen, weight '+weight+', spacing '+spacing+' em');
    }
    document.addEventListener('input',e=>{if(e.target.matches('#type-words,#type-weight,#type-space'))draw()});
    document.addEventListener('click',e=>{if(e.target.closest('[data-weight]'))draw()});
    q('#type-form').addEventListener('change',draw);
    window.addEventListener('resize',draw);
    saveButton.addEventListener('click',e=>{e.stopImmediatePropagation();draw();download('A-Word-Has-Weight-'+q('#type-form').value+'.svg',textGraphic.replace('aria-hidden="true"','role="img"'))},true);
    draw();document.fonts.ready.then(draw);
}
})();
