/* v0.31.1: stable coordinate system, real durations even with system reduced motion, feed continuity. */
const assert=require('node:assert/strict'),fs=require('node:fs');
const {session}=require('./living-smoke.cjs');
const seed=session().saved.get('cryptarium-beta-standalone');
const p=session(JSON.parse(seed),true,null,'care',{'cryptarium-beta-habitat-motion':'full'});
const run=x=>p.run(x),J=x=>JSON.parse(run('JSON.stringify('+x+')'));
assert.equal(run('habitatMotionReduced()'),false,'explicit full overrides system reduction');
assert.match(p.elements.view.innerHTML,/care-enclosure care-woodland habitat-full/);
assert.match(p.elements.view.innerHTML,/care-creature-walker[^"]*"[^>]*><div class="care-creature-body">/);
for(const w of [280,320,390,600,768]){
 const h=w/2,box={left:11,top:22,width:w,height:h},body={left:11+w*.29-20,top:22+h*.66-20,width:40,height:40};
 assert.deepEqual(J(`careFeedStart(${JSON.stringify(box)},${JSON.stringify(body)})`),{x:29,y:66});
}
assert.deepEqual(J('careFeedStart(null,null)'),{x:66,y:64});
assert.deepEqual(J('careFeedStart({left:0,top:0,width:100,height:100},{left:-80,top:200,width:20,height:20})'),{x:18,y:76});
assert.deepEqual(J('careFeedStart({left:0,top:0,width:0,height:100},{left:1,top:1,width:20,height:20})'),{x:66,y:64});
run(`var careBox=$('care-enclosure');careBox.getBoundingClientRect=()=>({left:10,top:20,width:300,height:150});
 careBox.querySelector=()=>({getBoundingClientRect:()=>({left:67,top:89,width:60,height:60})});`);
assert.equal(run("feedCreature(careChoice,'wildberry')"),true);
assert.deepEqual(J('careFeedFx.start'),{x:29,y:66});
assert.match(p.elements.view.innerHTML,/--care-feed-start-x:29%;--care-feed-start-y:66%/);
assert.equal(run('CARE_FEED_DURATION'),4800);
assert(run('careFeedFx.until-Date.now()>=4700'));
const token=run('careFeedFx.token');run(`completeCareFeed(${token-1})`);assert.equal(run('careFeedFx.token'),token);run(`completeCareFeed(${token})`);assert.equal(run('careFeedFx'),null);
run("setHabitatMotion('paused')");assert.match(p.elements.view.innerHTML,/habitat-static/);assert.equal(run('habitatMotionReduced()'),true);
assert.equal(p.saved.get('cryptarium-beta-standalone'),seed);assert.equal(p.saved.get('cryptarium-beta-habitat-motion'),'full');
const css=fs.readFileSync('care.css','utf8'),ui=fs.readFileSync('ui.css','utf8');
assert.match(ui,/prefers-reduced-motion:reduce[^\n]*animation-duration:0\.01ms!important/);
assert.match(css,/\.care-enclosure\.habitat-full \.care-creature-walker,\s*\.care-enclosure\.habitat-full \.care-creature-avatar\{animation-duration:34s!important;/);
assert.match(css,/\.care-enclosure\.habitat-full\.care-feeding \.care-creature-walker,\s*\.care-enclosure\.habitat-full\.care-feeding \.care-creature-avatar\{animation-duration:4\.8s!important;/);
assert.match(css,/\.care-enclosure\.habitat-full \.care-meal\{animation-duration:4\.8s!important/);
assert.match(css,/position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none/);
const walk=css.slice(css.indexOf('@keyframes careWander'),css.indexOf('@keyframes careFacing'));
assert.doesNotMatch(walk,/cqw|cqh|vw|vh/);
assert.match(walk,/0%,12%\{transform:translate3d\(66%,64%,0\)\}/);
assert.match(walk,/44%,57%\{transform:translate3d\(29%,66%,0\)\}/);
assert.match(walk,/89%,100%\{transform:translate3d\(66%,64%,0\)\}/);
assert.match(css,/@keyframes careFacing\{0%,50%\{transform:scaleX\(-1\)\}51%,100%\{transform:scaleX\(1\)\}\}/,'turn occurs while paused');
assert.match(css,/@keyframes careFeedApproach\{0%\{transform:translate3d\(var\(--care-feed-start-x,66%\),var\(--care-feed-start-y,64%\),0\)\}58%,100%\{transform:translate3d\(66%,64%,0\)\}\}/,'feeding and wander end/start coordinates match');
// No per-second changes to unchanged care labels or disabled buttons.
const s=session();s.run(`go('Sanctuary');var writes=0,careBtn={dataset:{careUid:String(careChoice)}},resetBtn={dataset:{careReset:String(careChoice)}};
 function observe(obj,key,value){Object.defineProperty(obj,key,{get(){return value},set(v){writes++;value=v}})}
 observe(careBtn,'textContent',careLabel(P.owned[0]));observe(careBtn,'disabled',false);observe(resetBtn,'disabled',true);
 document.querySelectorAll=k=>k==='[data-care-uid]'?[careBtn]:k==='[data-care-reset]'?[resetBtn]:[];
 nurseryClock();nurseryClock();`);
assert.equal(s.run('writes'),0);s.run('P.owned[0].lastCare=Date.now();nurseryClock()');assert(s.run('writes>=2'));
console.log('PASS: scoped full-motion duration despite OS preference, slow closed route and turns during rests, viewport-independent positions, continuous feeding and completion, pause and no-op timer writes.');
