/* Regression coverage for independent terrain/animation layers and visual timeline. */
const {session}=require('./living-smoke.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const s=session(),run=v=>s.run(v),J=v=>JSON.parse(run('JSON.stringify('+v+')'));
run("go('Hunt')");
assert.match(s.elements.view.innerHTML,/id="terrain"[^>]*aria-hidden="true"/);
assert.equal(s.elements.terrain.width,780);assert.equal(s.elements.board.width,780);
const terrainBefore=s.draws.filter(([im])=>im.asset?.includes('/hd-')).length;
const beforeDraws=s.draws.filter(([im])=>im.asset==='assets/animations/bigfoot/0-back.webp').length;
run('clearFrameClock()');
for(let i=0;i<60;i++){s.advance(1000/60);run('renderFrame(performance.now())')}
assert.equal(s.draws.filter(([im])=>im.asset==='assets/animations/bigfoot/0-back.webp').length-beforeDraws,60,'60 simulated 60Hz callbacks paint the same creature 60 times');
assert.equal(s.draws.filter(([im])=>im.asset?.includes('/hd-')).length,terrainBefore,'static terrain should not repaint per animation frame');
run('weather=(weather+1)%6;draw()');
assert.equal(s.draws.filter(([im])=>im.asset?.includes('/hd-')).length,terrainBefore+1,'weather change invalidates ground');
// Sustained slow frames lower the effects layer resolution only; fast recovery restores it.
run('for(let i=0;i<40;i++)measureFrame(20,34);draw()');
assert.equal(run('frameQuality.scale'),.70);assert.equal(s.elements.board.width,546);assert.equal(s.elements.terrain.width,780);
run('for(let i=0;i<310;i++)measureFrame(4,16.7);draw()');
assert.equal(run('frameQuality.scale'),1);assert.equal(s.elements.board.width,780);
// Every realm has a distinct higher-resolution asset and individually animated scenery prop.
for(let i=0;i<6;i++){let f=run('arenaPath('+i+')'),p=run('propPath('+i+')');assert(fs.existsSync(f));assert(fs.existsSync(p));run('area='+i+';draw()');assert(s.draws.some(([im])=>im.asset===f));assert(s.draws.some(([im])=>im.asset===p));}
run("area=0;phase='fight';setup(false);const traveler=units[0];const oldPoint=point(traveler);visualAt=performance.now();visualDuration=240;stepVisual(traveler,4,2);visualAt+=240;stepVisual(traveler,4,1);visualAt=null;visualDuration=0");
assert.equal(run('traveler.visualMoves.length'),2);
let a=J('motionPoint(traveler,performance.now())'),b=J('motionPoint(traveler,performance.now()+120)'),c=J('motionPoint(traveler,performance.now()+240)'),d=J('motionPoint(traveler,performance.now()+360)'),e=J('motionPoint(traveler,performance.now()+480)');
assert(a.x>b.x&&b.x>c.x&&c.x>d.x&&d.x>e.x,'two moves interpolate continuously in order');
assert.equal(c.x,run('cells[4*7+2].x'));assert.equal(e.x,run('cells[4*7+1].x'));
s.advance(120);const pre=J('motionPoint(traveler,performance.now())');run('retimeVisuals(1,3)');const post=J('motionPoint(traveler,performance.now())');assert(Math.abs(pre.x-post.x)<1e-8&&Math.abs(pre.y-post.y)<1e-8,'speed changes preserve pose');
run("const target=units.find(u=>u.team);visualAt=performance.now()+100;visualDuration=200;actVisual(traveler,target,'attack');visualAt+=200;actVisual(traveler,target,'attack');visualAt=null;visualDuration=0;visualImpactAt=null");
assert.equal(run('traveler.visualActions.length'),2);assert(run('traveler.visualActions[1].at>=traveler.visualActions[0].at+traveler.visualActions[0].duration'));
run('let calls=0;Math.random=()=>{calls++;return .42};draw();renderFrame(performance.now()+17)');assert.equal(run('calls'),0);
const finale=session();finale.run("go('Hunt');phase='fight';let pendingReveal=null,revealWait=0;globalThis.setTimeout=(fn,ms)=>{pendingReveal=fn;revealWait=ms};finish(true)");
assert.equal(finale.run('phase'),'win');assert(JSON.parse(finale.saved.get('cryptarium-beta-standalone')).pending);assert.match(finale.elements.view.innerHTML,/id="board"/);
assert(finale.run('revealWait>=180&&revealWait<=700'));finale.run('pendingReveal()');assert.match(finale.elements.view.innerHTML,/Capture opportunity/);
const reduced=session(null,true);reduced.run("go('Hunt');draw()");assert.equal(reduced.run('animFrame'),0);
console.log('PASS: 60Hz frame scheduling, cached terrain and separate high DPI, sustained-load adaptive overlay, six HD arenas/props, consecutive move/attack interpolation, speed retiming, RNG isolation and reduced motion.');
