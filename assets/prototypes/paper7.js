/* The printed whole is 192 mm. Use integer lengths so unlike tiles align exactly. */
(() => {
  const table=document.querySelector('[data-match]');
  if(!table)return;
  const find = s=>table.querySelector(s), all = s=>[...table.querySelectorAll(s)];
  const goals=all('[data-goal]'), cards=all('.eq-card'), tracks=all('[data-track]'), selectors=all('[data-choose]');
  const pieces=all('[data-piece]'), note=find('[role=status]'), mark=find('.eq-line'), next=find('.eq-next');
  const undo=find('.eq-undo'), reset=find('.eq-reset'), flip=find('.eq-answer');
  const targets=[96,64,144], labels=['1/2','1/3','3/4'], rowNames=['Top','Bottom'];
  const records=goals.map(()=>({rows:[[],[]],history:[],row:0}));
  let challenge=0, state=records[challenge];
  const width=row=>row.length?row.length*192/row[0]:0;
  const fraction=row=>row.length?row.length+'/'+row[0]:'empty';
  const equal=row=>width(row)===targets[challenge];
  const announce=msg=>{note.textContent=msg;};
  function draw(message=''){
    const {rows,row,history}=state;
    const [a,b]=rows, matched=equal(a)&&equal(b);
    goals.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===challenge));
      cards[i].hidden=i!==challenge;
    });
    tracks.forEach((track,i)=>{
      track.replaceChildren(...rows[i].map(n=>{
        const tile=pieces.find(p=>Number(p.dataset.piece)===n).querySelector('img').cloneNode(false);
        tile.style.width=100/n+'%';
        tile.loading='eager';
        return tile;
      }));
      track.setAttribute('aria-label',rowNames[i]+' row, '+fraction(rows[i])+', '+width(rows[i])+' millimeters');
      selectors[i].setAttribute('aria-pressed',String(!matched&&row===i));
      track.setAttribute('aria-pressed',String(!matched&&row===i));
    });
    undo.disabled=reset.disabled=!history.length;
    mark.hidden=next.hidden=!matched;
    if(matched){
      mark.style.left=(16+targets[challenge])/224*100+'%';
      message=fraction(a)+' = '+fraction(b)+'. Both rows reach '+targets[challenge]+' mm.';
    }
    if(!message) {
      const current=rows[row];
      if(!a.length&&!b.length) message='Make '+labels[challenge]+' on the '+rowNames[row].toLowerCase()+' row. Choose a tile to begin.';
      else if(equal(current)) message='That row matches. Choose the other row to keep going.';
      else if(equal(rows[1-row])&&!current.length) message='One match! Use a different tile size on the '+rowNames[row].toLowerCase()+' row.';
      else if(current.length && targets[challenge]%(192/current[0])!==0)
        message='This size can’t reach '+labels[challenge]+' exactly. Undo and try a different size.';
      else message=current.length?rowNames[row]+' row · '+fraction(current)+'. Add another tile of the same size.':'Choose a tile for the '+rowNames[row].toLowerCase()+' row.';
    }
    announce(message);
  }
  function turn(back){
    find('.eq-cardbox').classList.toggle('eq-back',back);
    flip.textContent=back?'Show the question':'Turn the card over';
    cards.forEach(card=>[...card.children].forEach((face,i)=>face.setAttribute('aria-hidden',String(i!==Number(back)))));
    flip.setAttribute('aria-pressed',String(back));
  }
  function choose(i){
    challenge=i;state=records[i];turn(false);draw();
  }
  function add(n,i){
    const curr=state.rows[i], other=state.rows[1-i];
    if(equal(curr)&&equal(other))return draw();
    if(equal(curr))return announce('That row already matches. Tap the other row.');
    if(other[0]===n)return announce('You used that size in the other row. Try a different tile.');
    if(curr.length&&curr[0]!==n)return announce('Keep one size per row. Add another 1/'+curr[0]+' or undo.');
    if(width(curr)+192/n>targets[challenge])return announce('That tile goes past '+labels[challenge]+'. Try a smaller size or undo.');
    state.history.push(i);
    curr.push(n);
    state.row=equal(curr)?1-i:i;
    draw();
  }
  goals.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
  flip.addEventListener('click',()=>turn(flip.getAttribute('aria-pressed')!=='true'));
  next.addEventListener('click',()=>{const i=(challenge+1)%goals.length;choose(i);goals[i].focus({preventScroll:true});});
  for(const list of [tracks,selectors])list.forEach((button,i)=>button.addEventListener('click',()=>{state.row=i;draw();}));
  undo.addEventListener('click',()=>{
    if(!state.history.length)return;
    state.row=state.history.pop();
    state.rows[state.row].pop();
    draw();
  });
  reset.addEventListener('click',()=>{
    state.rows=[[],[]];state.history=[];state.row=0;turn(false);draw();
  });
  // Pointer drops and keyboard-activated buttons share the same rule checks.
  function over(x,y) {
    return tracks.findIndex(track=>{
      const r=track.getBoundingClientRect();
      return x>=r.left-6 && x<=r.right+6 && y>=r.top-5 && y<=r.bottom+5;
    });
  }
  pieces.forEach(tile=>{
    const n=Number(tile.dataset.piece);
    let start,ghost,suppress=false;
    tile.addEventListener('click',e=>{if(!suppress||e.detail===0)add(n,state.row); suppress=false;});
    tile.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return;
      suppress=false;
      start=[e.pointerId,e.clientX,e.clientY];tile.setPointerCapture(e.pointerId);
    });
    tile.addEventListener('pointermove',e=>{
      if(!start||start[0]!==e.pointerId)return;
      if(!ghost&&Math.hypot(start[1]-e.clientX,start[2]-e.clientY)<7)return;
      if(!ghost){
        ghost=tile.querySelector('img').cloneNode(false);
        ghost.className='eq-float';
        ghost.loading='eager';
        ghost.style.width=tracks[0].getBoundingClientRect().width/n+'px';
        document.body.appendChild(ghost);
      }
      ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
      const target=over(e.clientX,e.clientY);
      tracks.forEach((t,i)=>t.classList.toggle('eq-hover',i===target));
    });
    function finish(e){
      if(!start||start[0]!==e.pointerId)return;
      start=null;
      if(!ghost)return;
      suppress=true;
      ghost.remove();ghost=null;
      tracks.forEach(t=>t.classList.remove('eq-hover'));
      const i=over(e.clientX,e.clientY);
      if(e.type==='pointerup'&&i!==-1)add(n,i);
    }
    ['pointerup','pointercancel','lostpointercapture'].forEach(evt=>tile.addEventListener(evt,finish));
  });
  choose(0);table.hidden=false;
})();

/* The sleeve is 152 × 100 mm on a 150 × 210 mm sheet. Both trial and final apertures share a center. */
(() => {
  const studio=document.querySelector('[data-finder]');
  if(!studio)return;
  const find=s=>studio.querySelector(s), all=s=>[...studio.querySelectorAll(s)];
  const fields=all('[data-field]'), prints=all('[data-print]'), slots=all('[data-window]');
  const paper=find('.vf-face'), frame=find('.vf-mask'), height=find('#vf-height');
  const label=find('.vf-caption'), output=find('output'), center=find('.vf-center');
  const describe=find('.vf-description');
  let aperture=1;
  function changePrint(i){
    prints.forEach((b,j)=>{
      fields[j].hidden=j!==i;
      b.setAttribute('aria-pressed',String(i===j));
    });
    label.textContent=fields[i].alt;
  }
  function move(value){
    const y=Math.max(0,Math.min(110,Math.round(value)));
    height.value=y;output.textContent=y+' mm';
    height.setAttribute('aria-valuetext',y+' millimeters from top'+(y===55?', centered':''));
    frame.style.top=y/210*100+'%';
  }
  function setAperture(i){
    aperture=i;
    slots.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    frame.dataset.aperture=i;
    frame.hidden=height.disabled=center.disabled=i===2;
    describe.textContent=[
      'At the center, the 32 mm window shows only paper. Move it to find the lines again.',
      'The 68 mm window leaves both sets of line tips in view at the center.',
      'The full print. Choose a window height to return the frame to its last position.'
    ][i];
  }
  prints.forEach((b,i)=>b.addEventListener('click',()=>changePrint(i)));
  slots.forEach((b,i)=>b.addEventListener('click',()=>setAperture(i)));
  height.addEventListener('input',()=>move(height.value));
  center.addEventListener('click',()=>move(55));
  let start=null;
  frame.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||aperture===2)return;
    start=[e.pointerId,e.clientY,Number(height.value)];
    frame.setPointerCapture(e.pointerId);
    frame.classList.add('vf-drag');
  });
  frame.addEventListener('pointermove',e=>{
    if(start&&start[0]===e.pointerId)move(start[2]+(e.clientY-start[1])*210/paper.getBoundingClientRect().height);
  });
  frame.addEventListener('lostpointercapture',()=>{start=null;frame.classList.remove('vf-drag');});
  changePrint(1);move(55);setAperture(1);studio.hidden=false;
})();
