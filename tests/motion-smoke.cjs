/* Motion controls, reduced-motion preference, renderer recovery and save isolation. */
const assert=require('node:assert/strict'),{session}=require('./living-smoke.cjs');
const s=session(null,true),run=s.run,save=()=>s.saved.get('cryptarium-beta-standalone');
const initial=save();
run("go('Hunt')");
assert.match(s.elements.view.innerHTML,/Battle motion/);assert.doesNotMatch(s.elements.view.innerHTML,/id="motion-mode"/);
assert.match(s.elements.view.innerHTML,/Reduced by system/);
assert.equal(run('animFrame'),0);
run("setMotionMode('full')");
assert.equal(run('motionReduced()'),false);
assert(run('animFrame>0'));
assert.equal(s.saved.get('cryptarium-beta-motion'),'full');
const before=s.draws.filter(([im])=>im.asset?.includes('/hd-')).length;
for(let i=0;i<70;i++){s.advance(1000/60);run('renderFrame(performance.now())')}
assert(run('motionFPS>=50&&motionFPS<=60'));
assert.match(s.elements['motion-state'].textContent,/Live · [0-9]+ FPS/);
assert.equal(s.draws.filter(([im])=>im.asset?.includes('/hd-')).length,before);
const reloaded=session(JSON.parse(save()),true,'full');
reloaded.run("go('Hunt')");assert.equal(reloaded.run('motionReduced()'),false);assert(reloaded.run('animFrame>0'));
run("setMotionMode('reduced')");assert.equal(run('animFrame'),0);assert.equal(run('motionReduced()'),true);
assert.equal(s.elements['motion-state'].textContent,'Reduced motion');
run("setMotionMode('auto')");assert.equal(run('animFrame'),0);
assert.equal(s.elements['motion-state'].textContent,'Reduced by system');
assert.equal(save(),initial,'motion choices do not modify gameplay save');
run("setMotionMode('full');const originalDraw=draw;draw=()=>{throw Error('test fault')};renderFrame(performance.now()+17)");
assert.equal(run('motionFault'),true);assert.equal(run('animFrame'),0);
assert.equal(s.elements['motion-retry'].hidden,false);
run("draw=originalDraw;restartMotion()");assert.equal(run('motionFault'),false);assert(run('animFrame>0'));assert.equal(s.elements['motion-retry'].hidden,true);
console.log('PASS: explicit full motion overrides system reduction, live frame status, persistent separate settings, cached terrain, reduced mode, save isolation, renderer retry.');
