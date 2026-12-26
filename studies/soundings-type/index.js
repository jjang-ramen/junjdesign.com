'use strict';
const demo = document.querySelector('#demo');
const sample = document.querySelector('.big');
const label = document.querySelector('.stem span');
const glyphs = 'S3K0RM52A';
let index = 0;
function displayDemo() {
  sample.style.fontVariationSettings = '"SPLC" ' + demo.value;
  document.querySelector('output[for="demo"]').value = demo.value;
}
demo.addEventListener('input',displayDemo);
document.querySelector('#cycle').addEventListener('click',()=>{
  index=(index+1)%glyphs.length;
  sample.textContent=glyphs[index];
  label.textContent=glyphs[index]+'  /  Splice';
});
displayDemo();
for (const panel of document.querySelectorAll('.sample')) {
  const field=panel.querySelector('[type=text]');
  const slider=panel.querySelector('[type=range]');
  const axis=panel.dataset.axis;
  const update=()=>{
    panel.querySelector('output').value=slider.value;
    panel.querySelector('.tester').style.fontVariationSettings='"'+axis+'" '+slider.value;
    field.style.fontVariationSettings='"'+axis+'" '+slider.value;
  };
  const fit=()=>{
    if(axis==='SPLC') field.value=field.value.toUpperCase();
    const factor=axis==='POSI' ? 1 : axis==='WIND' ? .92 : .85;
    const w=field.clientWidth;
    const size=Math.max(20,Math.min(w*.184,w/Math.max(1,field.value.length)/factor*.94));
    field.style.fontSize=size+'px';
    field.style.height=(w*.278)+'px';
  };
  slider.addEventListener('input',update);
  field.addEventListener('input',fit);
  panel.querySelector('button').addEventListener('click',()=>{
    slider.value=slider.defaultValue;field.value=field.defaultValue;update();fit();
  });
  window.addEventListener('resize',fit);
  update();fit();
}

