(() => {
  const piece=document.querySelector('#prototype.rk');
  if(!piece)return;
  const pick=q=>piece.querySelector(q), all=q=>Array.from(piece.querySelectorAll(q));
  const pressed=(group,n)=>group.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
  if(pick('.wild-hand')){
    const cards=all('.wild-faces img'), select=all('.wild-select button');
    const slider=pick('.wild-pair'),button=pick('.wild-draw'),notes=pick('.wild-guess p');
    const birds=[['Abbott, the American crow.','One toe points back and three point forward.'],['Stompy, the emu.','None point back. All three toes point forward.'],['Tico, the blue and gold macaw.','Two point back and two point forward.']];
    let id=0,state=0;
    function show(){
      pressed(select,id);
      slider.classList.toggle('withdrawn',state>0);
      const index=id*2+Number(state===2);
      cards.forEach((c,i)=>{c.hidden=i!==index;c.alt=state?(i===index?birds[id][0]+(state===2?' Footprint':' Portrait'):''):'A bird peeks through the circular window';});
      notes.textContent=state===0?'Look through the circle. Make your guess, then pull the card.':birds[id][0]+(state===1?' Turn the card over to check your guess.':' '+birds[id][1]);
      button.textContent=['Pull the card →','Turn it over ↻','Put it back ←'][state];
    }
    select.forEach((b,i)=>b.addEventListener('click',()=>{state=0;id=i;show()}));
    button.addEventListener('click',()=>{state=(state+1)%3;show()});
    pick('.wild-hand').hidden=false;
    show();
  }
  if(pick('.harbor-instrument')){
    const labels=['At zero the two arms of the K still meet its stem.','At fifty the stem tilts in Drift. Small breaks appear in Splice.','At a hundred the stencil opens into separate strokes.'];
    const stops=all('.harbor-stops button'),disc=pick('.harbor-rotor');
    let pos=0;
    function set(n){
      pos=n;
      const i=(n%3+3)%3;
      pressed(stops,i);
      disc.style.transform='rotate('+(n*120)+'deg)';
      pick('.harbor-wheel').setAttribute('aria-label','Beacon, Drift and Splice at '+i*50+'. '+labels[i]);
      pick('.harbor-answer').textContent=labels[i];
    }
    stops.forEach((b,i)=>b.addEventListener('click',()=>set(pos+((i-pos%3+4)%3)-1)));
    pick('.harbor-turn').addEventListener('click',()=>set(pos+1));
    pick('.harbor-instrument').hidden=false;
    set(0);
  }
  if(pick('.ghost-box')){
    const angle=pick('#view-angle'), scene=pick('.ghost-audience');
    const seats=all('.ghost-sides button');
    function move(){
      const n=angle.valueAsNumber;
      const delta=24*Math.tan(n*Math.PI/180)*100/176;
      scene.style.setProperty('--dx',delta+'%');
      const seat=n===0?'Center stage':Math.abs(n)+'° to the '+(n<0?'left':'right');
      pick('.ghost-seat output').textContent=seat;
      angle.setAttribute('aria-valuetext',seat);
      scene.setAttribute('aria-label',seat+'. The striped face is in front of the cream face.');
      pressed(seats,[-6,0,6].indexOf(n));
    }
    angle.addEventListener('input',move);
    seats.forEach(b=>b.addEventListener('click',()=>{angle.value=b.dataset.deg;move()}));
    pick('.ghost-box').hidden=false;
    move();
  }
})();
