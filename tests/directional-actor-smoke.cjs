/* Verify complete sprite-state selection, actual combat event hooks and save isolation. */
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
const key='cryptarium-beta-standalone',read=s=>JSON.parse(s.saved.get(key)),hashes=new Set();
for(let m=0;m<3;m++)for(const dir of ['front','back','right']){
 const path='assets/animations/bigfoot/'+m+'-'+dir+'.webp',b=fs.readFileSync(path);
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 assert.equal(b.toString('ascii',12,16),'VP8X',path);assert.equal(b.readUIntLE(24,3)+1,768);assert.equal(b.readUIntLE(27,3)+1,768);assert(b[20]&16,'alpha '+path);
 assert(b.length<470000,path+' asset budget');const hash=crypto.createHash('sha256').update(b).digest('hex');assert(!hashes.has(hash));hashes.add(hash);
}
let s=session(null,false),r=s.run,j=e=>JSON.parse(r('JSON.stringify('+e+')')),seed=read(s);
r("go('Hunt');phase='fight';let actor=units.find(u=>u.i===0&&!u.team);let other=units.find(u=>u.team)");
assert.equal(r('actorPose(actor,point(actor),1000,true).direction'),'back');
assert.equal(r('actorPose({...actor,team:1,visualFacing:undefined},point(actor),1000,true).direction'),'front');
assert.deepEqual(j('[[1,0],[-1,0],[0,1],[0,-1],[33,-38],[-33,38]].map(v=>directionFromVector(...v))'),['right','left','front','back','back','front']);
assert.equal(r('actorPose({i:3}, {}, 1000, true)'),null);
assert.equal(r('actorAtlasPath({i:0,m:2},"left")'),'assets/animations/bigfoot/2-right.webp');
assert.equal(r('actorAtlases.size'),r('new Set(units.filter(hasActorAnimation).flatMap(u=>["front","back","right"].map(d=>actorAtlasPath(u,d)))).size'),'only current animated combatants preloaded');
assert(s.draws.some(d=>d[0].asset==='assets/animations/bigfoot/0-back.webp'&&d.length===9));
r('visualAt=1000;visualDuration=240;stepVisual(actor,4,4);visualAt=1240;stepVisual(actor,3,4);visualAt=null;visualDuration=0');
assert.equal(r('actorPose(actor,motionPoint(actor,1120),1120,true).direction'),'right');
assert.equal(r('actorPose(actor,motionPoint(actor,1120),1120,true).state'),'walk');
assert.equal(r('actorPose(actor,motionPoint(actor,1300),1300,true).direction'),'back');
assert.equal(r('actorPose(actor,motionPoint(actor,1500),1500,true).state'),'idle');
assert.equal(r('actorPose(actor,motionPoint(actor,1500),1500,true).direction'),'back','last turn persists');
r('visualAt=1600;visualDuration=400;actVisual(actor,{i:1,r:3,c:3},"attack");visualAt=null;visualDuration=0');
assert.equal(r('actorPose(actor,point(actor),1599,true).direction'),'back','future turn not shown early');
let pose=j('actorPose(actor,point(actor),1780,true)');assert.equal(pose.state,'attack');assert.equal(pose.direction,'left');assert.equal(pose.frame,9);assert(pose.mirror);
r('visualAt=2100;visualDuration=400;actVisual(actor,{i:1,r:3,c:5},"cast",0);visualAt=null;visualDuration=0');
pose=j('actorPose(actor,point(actor),2348,true)');assert.equal(pose.state,'slam');assert.equal(pose.frame,10);assert.equal(pose.direction,'right');
r('visualImpactAt=2600;hurt(actor,5,false,null,"true");visualImpactAt=null');
assert.equal(r('actorPose(actor,point(actor),2600,true).state'),'hurt');
assert.equal(r('actorPose(actor,point(actor),2600,true).frame'),2);assert.equal(r('actorPose(actor,point(actor),2750,true).frame'),3);
r('visualImpactAt=3000;hurt(actor,1e6,false,null,"true");visualImpactAt=null');
assert.equal(r('actor.hp'),0);assert.equal(r('actorDeathSpan(actor)'),780);
assert.equal(r('actorPose(actor,point(actor),2999,true).state'),'idle','no premature death');
assert.deepEqual(j('[3000,3200,3400,3600].map(t=>actorPose(actor,point(actor),t,true).frame)'),[12,13,14,15]);
assert.equal(r('actorDeathOpacity(actor,3000)'),1);assert(r('actorDeathOpacity(actor,3730)')<1);assert.equal(r('actorDeathOpacity(actor,3780)'),0);
r('actor.visualDeathAt=1400;actor.visualDeathDuration=780;actor.visualTurns=[{at:1450,direction:"left"}];retimeVisuals(1,2)');
assert.equal(r('actor.visualDeathAt'),1200);assert.equal(r('actorDeathSpan(actor)'),390);assert.equal(r('actor.visualTurns[0].at'),1225);
assert.deepEqual(read(s),seed,'pure animation events do not save or alter persistent stats');
// A decoding error must retain the old art, not prevent combat drawing.
r('actorAtlas({i:0,m:0},"back").actorFailed=true;phase="prep";setup(false);draw()');
assert(s.draws.some(d=>d[0].asset==='assets/living/00.webp'),'fallback sprite drawn');
const preview=session(seed,false,null,'bigfoot'),p=preview.run;
assert.equal(p('BIGFOOT_PREVIEW'),true);assert.equal(p('tab'),'Hunt');
assert.match(preview.elements.view.innerHTML,/Bigfoot animation workshop/);assert.match(preview.elements.view.innerHTML,/actor-lab-preview/);
for(let m=0;m<3;m++){assert(p('setActorDemoForm('+m+')'));assert.equal(p('P.owned[0].m'),m)}
for(const dir of ['front','back','right','left']){assert(p('setActorDemoDirection("'+dir+'")'));assert.equal(p('actorPose(units.find(v=>v.i===0&&!v.team),{},performance.now(),true).direction'),dir)}
for(const state of ['idle','walk','attack','slam','hurt','death']){assert(p('setActorDemoState("'+state+'")'));assert.equal(p('actorPose(units.find(v=>v.i===0&&!v.team),{},performance.now()+5,true).state'),state)}
assert.equal(p('setActorDemoState("constructor")'),false);
p('setMotionMode("reduced")');assert.equal(p('actorPose(units.find(v=>v.i===0&&!v.team),{},performance.now()+5,false).state'),'idle');
p('setMotionMode("full");start()');assert.equal(p('phase'),'fight');assert.equal(p('actorPreviewActive'),false);
for(let n=0;n<5&&p('phase==="fight"');n++){preview.advance(650);p('tick();draw()')}
assert.deepEqual(read(preview),seed,'all animation workshop activity is isolated');
assert.equal(r('setActorDemoForm(2)'),false,'normal gameplay cannot use preview controls');
const reduced=session(seed,true),rr=reduced.run;rr("go('Hunt');let big=units.find(v=>v.i===0&&!v.team);stepVisual(big,4,4)");
assert.equal(rr('actorPose(big,point(big),performance.now(),false).direction'),'right');assert.equal(rr('actorPose(big,point(big),performance.now(),false).frame'),0);assert.equal(rr('animFrame'),0);
console.log('PASS: nine alpha atlases, all three forms, four directional views, timed idle/walk/strike/slam/hurt/defeat states, queued direction, speed retiming, fallback, isolated workshop, reduced motion, unchanged save.');
