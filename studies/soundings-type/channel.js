'use strict';
const sea=document.querySelector('#sea'),round=document.querySelector('#round'),report=document.querySelector('#report'),next=document.querySelector('#next'),miles=document.querySelector('#miles');
const moves={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
const rocks=[[2,0],[2,1],[2,3],[2,4],[2,5],[4,2],[4,3],[4,4],[5,2],[5,4],[6,4],[7,1],[7,2],[7,5],[7,6],[8,1]];
const obstacle=(x,y)=>rocks.some(([a,b])=>a===x&&b===y);
let x,y,count,storm=false,won=false,wake=[];
function reset(){
  x=0;y=3;count=0;wake=[];won=false;
  next.hidden=true;
  document.querySelector('.pad').hidden=false;
  round.textContent=storm?'Passage 02 / Running tide':'Passage 01 / Still water';
  render('');
}
function render(status){
  let s='<title>Chart of the crossing</title><defs><pattern id="stripe" viewBox="0 0 20 20" width="20" height="20" patternUnits="userSpaceOnUse"><path fill="#F6DC50" d="M0 0h20v20H0z"/><path stroke="#102C40" stroke-width="10" d="M-10 10 10 -10M0 20 20 0M10 30 30 10"/></pattern></defs>';
  for(let i=0;i<10;i++)for(let j=0;j<7;j++){
    s+='<g transform="translate('+(80*i)+' '+(80*j)+')">';
    s+='<rect width="80" height="80" stroke="#102C40" stroke-opacity=".25" fill="none"/>';
    if(obstacle(i,j))s+='<path fill="#102C40" d="M8 58 20 21 49 9 71 44 62 68 27 71Z"/><path stroke="#A6D6E4" stroke-width="3" fill="none" d="m20 48 8-20 16-6"/>';
    else if(i===9&&j===3)s+='<rect width="74" x="3" y="3" height="74" fill="url(#stripe)"/>';
    else s+='<path d="m32 40q4-5 8 0t8 0" stroke="#102C40" fill="none" stroke-width="2"/>';
    s+='</g>';
  }
  s+='<polyline points="'+[...wake,[x,y]].map(([i,j])=>(i*80+40)+','+(j*80+40)).join(' ')+'" stroke="#102C40" stroke-width="4" stroke-dasharray="6 8" fill="none"/>';
  s+='<g transform="translate('+(80*x)+' '+(80*y)+')"><circle cx="40" cy="40" r="33" stroke="#102C40" stroke-width="4" fill="#F0522B"/><path fill="#F4F0DF" d="M17 43h46l-7 12H24zM27 39V27h13v-6h5v6h6v12z"/></g>';
  sea.innerHTML=s;
  const here='Column '+(x+1)+', row '+(y+1)+'. Dock at column 10, row 4.';
  sea.setAttribute('aria-label',here+' Rocks at '+rocks.map(([a,b])=>(a+1)+', '+(b+1)).join('; ')+'.');
  miles.textContent=count+(count===1?' move':' moves');
  const against=storm&&count%3===2;
  report.textContent=won?(storm?'Home again. Both crossings complete.':'Docked. Try the same route with a running tide.'):(status+here+' '+(storm?(against?'Tide rising. Your next move is reversed.':'The tide reverses every third move. '+(2-count%3)+' normal '+(count%3===1?'move':'moves')+' left.'):'Calm water. Steer around the rocks.'));
  if(won){
    next.hidden=false;next.textContent=storm?'Play again ↻':'Next passage →';
    document.querySelector('.pad').hidden=true;next.focus({preventScroll:true});
  }
}
function step(key){
  if(won||!(key in moves))return;
  const [a,b]=moves[key],d=storm&&count%3===2?-1:1,u=x+a*d,v=y+b*d;
  let status=d===-1?'Reversed. ':'';
  if(u<0||u>9||v<0||v>6||obstacle(u,v)){
    render(status+'Blocked. Try again. ');return;
  }
  wake.push([x,y]);x=u;y=v;count++;won=x===9&&y===3;render(status);
}
document.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>step(b.dataset.step)));
document.addEventListener('keydown',e=>{
  if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key in moves&&!won&&(e.target===document.body||e.target.closest('.seamap'))){e.preventDefault();step(e.key)}
});
document.querySelector('#reset').addEventListener('click',reset);
next.addEventListener('click',()=>{storm=!storm;reset();sea.focus({preventScroll:true})});
reset();
