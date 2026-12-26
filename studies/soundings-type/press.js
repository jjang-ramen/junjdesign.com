'use strict';
const form=document.querySelector('#press'),boat=form.querySelector('#ship'),time=form.querySelector('#time'),join=form.querySelector('#join');
const palettes=[['#112E43','#F6DC50'],['#F0522B','#151F2C'],['#A6D6E4','#112E43']];
const examples=[['NORTH','21:30'],['SKIP','07:45'],['ORCA','16:10']];
let poster='',counter=0;
function letters(s,x,y,w,h,t){
  const dx=614,aw=dx*s.length;
  const sx=w/aw,sy=h/770;
  let path='';
  [...s].forEach((c,i)=>{
    const [a,b]=splicePaths[c];
    a.forEach((poly,j)=>{
      path+='M'+poly.map(([l,r],k)=>{
        const [q,d]=b[j][k];
        return [x+(i*dx+l+(q-l)*t)*sx,y+h-(r+(d-r)*t)*sy].map(v=>v.toFixed(2)).join(' ');
      }).join('L')+'Z';
    });
  });
  return '<path d="'+path+'"/>';
}
function draw(){
  const ship=boat.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,9)||'NORTH';
  const when=time.value.slice(0,5)||'21:30';
  const [bg,ink]=palettes[form.elements.ink.value];
  const t=join.valueAsNumber/100;
  form.querySelector('output').value=join.value;
  let waves='';
  for(let i=0;i<14;i++){
    const y=610+i*22;
    let d='M0 '+y;
    for(let j=0;j<=90;j++){
      const x=j*10,dy=Math.sin((j+2*i)*.15+t*4)*(.28*i+4+t*12);
      d+='L'+x+' '+(y+dy).toFixed(1);
    }
    waves+='<path fill="none" stroke="'+ink+'" stroke-width="8" d="'+d+'"/>';
  }
  poster='<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 891 1260" width="297mm" height="420mm"><title>'+ship+' departs at '+when+'</title><rect width="891" height="1260" fill="'+bg+'"/><g fill="'+ink+'">'+
    letters(ship,36,48,819,359,t)+
    '<path d="M48 505H326V511H48Z M48 441V503H138L115 473L138 441Z M154 441V503L236 473Z M247 441H319V503H247Z"/>'+
    '<path fill="'+bg+'" d="M274 441H290V503H274Z M247 464H319V480H247Z"/>'+
    letters('SOUNDINGS',50,531,265,44,0)+
    '<circle cx="603" cy="665" r="128"/>'+waves+
    '<rect x="32" y="815" width="302" height="85" fill="'+bg+'"/>'+
    letters('BERTH 03',50,836,266,43,0)+letters(when,32,966,645,250,.08)+
    '<path d="M757 982 848 1092 757 1202 716 1164 774 1092 716 1020Z"/></g></svg>';
  document.querySelector('#poster').innerHTML=poster;
}
boat.addEventListener('input',()=>{boat.value=boat.value.toUpperCase().replace(/[^A-Z0-9]/g,'')});
form.addEventListener('input',draw);
form.addEventListener('change',draw);
document.querySelector('#example').addEventListener('click',()=>{
  counter=(counter+1)%examples.length;
  [boat.value,time.value]=examples[counter];
  form.elements.ink.value=String(counter);join.value=[72,8,100][counter];draw();
});
form.addEventListener('submit',e=>{
  e.preventDefault();draw();
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([poster],{type:'image/svg+xml'}));
  a.download='Soundings-'+(boat.value||'NORTH')+'.svg';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
draw();
