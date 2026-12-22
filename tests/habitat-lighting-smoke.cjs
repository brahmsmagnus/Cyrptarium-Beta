/* v0.30.1 — static terrain illumination, continuous ambient loops, no needless clock repaint. */
const assert=require('node:assert/strict'),fs=require('node:fs');
const {session}=require('./living-smoke.cjs');
const s=session(),seed=s.saved.get('cryptarium-beta-standalone');
const preview=session(JSON.parse(seed),false,null,'habitats');
for(let j=0;j<4;j++){
 preview.run(`openHabitat(${j})`);
 for(let level=0;level<=5;level++){
  preview.run(`setHabitatPreviewLevel(${j},${level})`);
  const html=preview.elements.view.innerHTML;
  const light=html.match(/<div class="habitat-illumination" aria-hidden="true">([\s\S]*?)<\/div>/)?.[1];
  const weather=html.match(/<div class="habitat-weather habitat-weather-[^"]+" aria-hidden="true">([\s\S]*?)<\/div>/)?.[1];
  assert(light&&weather,'separate static and animated layers at every stage');
  assert.doesNotMatch(light,/habitat-(particle|ripple|leaf|veil|caustics|lagoon-shimmer|dust)\b/);
  assert.doesNotMatch(weather,/habitat-(building-light|ritual-light|ritual-shimmer|waterlight|sunshaft|canopy-light|spirit-glow|temple-ray|amber-glow)\b/);
  assert.match(weather,/habitat-particle/);if(j===3)assert.doesNotMatch(weather,/habitat-ripple/);else assert.match(weather,/habitat-ripple/);
  if(level>0)assert.match(light,/habitat-building-light/);
  if(level===5)assert.match(light,/habitat-ritual-shimmer/);
  assert.match(html,/habitat-walker/);
 }
}
preview.run("setHabitatMotion('paused')");
assert.match(preview.elements.view.innerHTML,/habitat-static/);
assert.equal(preview.saved.get('cryptarium-beta-standalone'),seed);
const ui=fs.readFileSync('ui.css','utf8'),habitats=fs.readFileSync('habitats.css','utf8');
const css=ui.slice(ui.indexOf('/* Soft, localized weather animation.'),ui.indexOf('/* Pausing is separate'))+'\n'+habitats;
assert.doesNotMatch(css,/mix-blend-mode\s*:\s*(?!normal\b)[a-z-]+/);
assert.doesNotMatch(css,/mask-image\s*:|repeating-radial-gradient\(/);
assert.match(css,/\.habitat-illumination i\s*\{[^}]*animation:none!important/);
assert.match(css,/@keyframes habitatRipples\{0%\{[^}]*opacity:0\}20%\{opacity:\.42\}/);
for(const name of ['habitatVeilDrift','habitatCausticDrift','habitatWaterGleam']){
 const [_,frames]=css.match(new RegExp('@keyframes '+name+'\\s*\\{([^\\n]+)'))||[];
 assert(frames,'moving atmosphere remains '+name);assert.doesNotMatch(frames,/opacity|filter|background|brightness/);
}
// Clock must not replace or rewrite unchanged nodes every second. It still updates when Essence increases.
s.run(`go('Sanctuary');openHabitat(0);habitat(0);P.habitatMeta[0].bank=0;P.habitats[0]=Date.now();`);
s.run(`var clockWrites=0;var amountNode={dataset:{habitatAmount:'0'}},collectNode={dataset:{habitatCollect:'0'}},meterNode={dataset:{habitatMeter:'0'},style:{}};
 function observe(obj,key,value){Object.defineProperty(obj,key,{get(){return value},set(v){clockWrites++;value=v}})}
 observe(amountNode,'textContent','◈0');observe(collectNode,'textContent','Collect ◈0');observe(collectNode,'disabled',true);observe(meterNode.style,'width','0%');
 document.querySelectorAll=sel=>sel==='[data-habitat-amount]'?[amountNode]:sel==='[data-habitat-collect]'?[collectNode]:sel==='[data-habitat-meter]'?[meterNode]:[];
 habitatClock();habitatClock();`);
assert.equal(s.run('clockWrites'),0,'same values do not trigger DOM or style writes');
s.run('P.habitatMeta[0].bank=5;habitatClock()');
assert.equal(s.run('clockWrites'),4);assert.equal(s.run('amountNode.textContent'),'◈5');assert.equal(s.run('collectNode.disabled'),false);assert.equal(s.run('collectNode.textContent'),'Collect ◈5');assert(s.run('parseFloat(meterNode.style.width)>0'));
s.run('habitatClock()');assert.equal(s.run('clockWrites'),4,'no repeated writes once display is current');
console.log('PASS: separate steady lighting on all 24 habitat scenes, motion and pause preserved, no animated blend/mask/screen-wide brightness, gradual ripple loops, clock updates only when values change.');
