/* v0.38: new actor atlas integrity, combat hooks, per-creature movement and lab isolation. */
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
const read=s=>JSON.parse(s.saved.get('cryptarium-beta-standalone')),names=['bigfoot','mothman','chupacabra'];
let total=0;const hashes=new Set();
for(const name of names)for(let m=0;m<3;m++)for(const dir of ['front','back','right']){
 const p='assets/animations/'+name+'/'+m+'-'+dir+'.webp',b=fs.readFileSync(p);
 assert.equal(b.toString('ascii',0,4),'RIFF',p);assert.equal(b.toString('ascii',8,12),'WEBP',p);
 assert.equal(b.toString('ascii',12,16),'VP8X',p);assert.equal(b.readUIntLE(24,3)+1,768,p);assert.equal(b.readUIntLE(27,3)+1,768,p);assert(b[20]&16,p+' alpha');
 assert(b.length<470000,p+' asset budget');total+=b.length;
 const hash=crypto.createHash('sha256').update(b).digest('hex');assert(!hashes.has(hash),p+' duplicate');hashes.add(hash);
}
assert.equal(hashes.size,27);assert(total<10000000);
const s=session(null,false),r=s.run,seed=read(s);
r('go("Hunt");phase="fight"');
for(const name of names)assert(s.draws.some(d=>d[0].asset==='assets/animations/'+name+'/0-back.webp'&&d.length===9),name+' drawn on initial board');
for(const i of [1,2]){
 const spec=i===1?'omen':'feast';
 r('phase="fight";P.team=[{i:'+i+',r:4,c:3}];setup(false);var actor=units.find(v=>v.i==='+i+'&&!v.team);var enemy=units.find(v=>v.team);enemy.r=3;enemy.c=4;');
 assert.equal(r('actorPose(actor,point(actor),1000,true).direction'),'back');
 assert.equal(r('actorPose({...actor,team:1,visualFacing:undefined},point(actor),1000,true).direction'),'front');
 assert.equal(r('actorAtlasPath({i:'+i+',m:2},"left")'),'assets/animations/'+names[i]+'/2-right.webp');
 r('visualAt=1000;visualDuration=240;stepVisual(actor,4,4);visualAt=1240;stepVisual(actor,3,4);visualAt=null;visualDuration=0;');
 assert.equal(r('actorPose(actor,motionPoint(actor,1120),1120,true).state'),'walk');
 assert.equal(r('actorPose(actor,motionPoint(actor,1120),1120,true).direction'),'right');
 assert.equal(r('actorPose(actor,motionPoint(actor,1300),1300,true).direction'),'back');
 assert.equal(r('actorPose(actor,motionPoint(actor,1500),1500,true).direction'),'back','persist last facing');
 r('enemy.r=3;enemy.c=3;visualAt=1600;visualDuration=400;actVisual(actor,enemy,"attack");visualAt=null;visualDuration=0;');
 assert.equal(r('actorPose(actor,point(actor),'+(i===1?1848:1780)+',true).frame'),9);
 assert.equal(r('actorPose(actor,point(actor),1850,true).direction'),'left');
 if(i===1){assert.equal(r('actorFrameFor("attack",.65,actor)'),9);assert(r('actorFlightLift(actor,{state:"idle",q:0},1000,true)')<0);assert.equal(r('actorFlightLift(actor,{state:"death",q:1},1000,true)'),0);assert.equal(r('actorFlightLift(actor,{state:"idle",q:0},1000,false)'),0)}
 else assert.equal(r('actorFlightLift(actor,{state:"idle",q:0},1000,true)'),0);
 r('enemy.r=3;enemy.c=5;actor.energy=100;visualAt=2100;visualDuration=400;castAbility(actor,[enemy],[actor]);visualAt=null;visualDuration=0;');
 assert.equal(r('actorPose(actor,point(actor),2348,true).state'),spec);
 assert.equal(r('actorPose(actor,point(actor),2348,true).frame'),10);
 assert.equal(r('actorPose(actor,point(actor),2348,true).direction'),'right');
 assert(r('fx.some(f=>f.kind==="signature"&&f.id==='+i+')'),'existing ability VFX');
 r('visualImpactAt=2600;hurt(actor,5,false,null,"true");visualImpactAt=null;');
 assert.equal(r('actorPose(actor,point(actor),2600,true).state'),'hurt');
 assert.equal(r('actorPose(actor,point(actor),2750,true).frame'),3);
 r('visualImpactAt=3000;hurt(actor,1e6,false,null,"true");visualImpactAt=null;');
 assert.equal(r('actor.hp'),0);assert.equal(r('actorDeathSpan(actor)'),780);
 assert.deepEqual(JSON.parse(r('JSON.stringify([3000,3200,3400,3600].map(t=>actorPose(actor,point(actor),t,true).frame))')),[12,13,14,15]);
 assert.equal(r('actorDeathOpacity(actor,3780)'),0);
}
assert.deepEqual(read(s),seed,'ephemeral combat animation does not modify saves');
assert.equal(r('setActorDemoSpecies(1)'),false);
r('for(const i of ACTOR_ANIMATED)for(let m=0;m<3;m++)for(const d of ["front","back","right"])actorAtlas({i,m},d)');
assert(r('actorCacheWeight(actorAtlases)')<=r('ACTOR_ATLAS_CACHE_LIMIT*2'),'bounded decoded atlas pixels');assert(r('actorAtlases.size')<=r('ACTOR_ATLAS_CACHE_LIMIT'));
const p=session(seed,false,null,'animations'),q=p.run;
assert(q('ACTOR_PREVIEW'));assert.equal(q('tab'),'Hunt');assert.match(p.elements.view.innerHTML,/Creature<\/b>/);
for(const [i,special] of [[0,'slam'],[1,'omen'],[2,'feast']]){
 assert(q('setActorDemoSpecies('+i+')'));assert.equal(q('actorPreviewSpecies'),i);
 assert.equal(q('P.team[0].i'),i);
 const name=['Bigfoot','Mothman','Chupacabra'][i];assert.match(p.elements.view.innerHTML,new RegExp(name+' animation workshop'));
 for(let m=0;m<3;m++){assert(q('setActorDemoForm('+m+')'));assert.equal(q('P.owned['+i+'].m'),m)}
 for(const dir of ['front','back','left','right']){
  assert(q('setActorDemoDirection("'+dir+'")'));
  for(const state of ['idle','walk','attack',special,'hurt','death']){
   assert(q('setActorDemoState("'+state+'")'));const pose=JSON.parse(q('JSON.stringify(actorPose(units.find(v=>v.i==='+i+'&&!v.team),{},performance.now()+10,true))'));
   assert.equal(pose.direction,dir);assert.equal(pose.state,state);assert.equal(pose.mirror,dir==='left');
  }
 }
}
assert(!q('setActorDemoSpecies(24)'));assert(!q('setActorDemoState("omen")'),'wrong signature refused for Chupacabra');
q('start()');assert.equal(q('phase'),'fight');assert(!q('actorPreviewActive'));
for(let k=0;k<6&&q('phase==="fight"');k++){p.advance(650);q('tick();draw()')}
assert.deepEqual(read(p),seed,'multi-creature workshop is isolated');
for(const [url,id] of [['bigfoot',0],['mothman',1],['chupacabra',2]]){
 const d=session(seed,true,null,url);assert.equal(d.run('actorPreviewSpecies'),id);assert(d.run('ACTOR_PREVIEW'));assert.equal(d.run('animFrame'),0);
 assert.deepEqual(read(d),seed);
}
console.log('PASS: 27 unique transparent atlases, 9 forms, actual directional combat events and signature VFX, flight behavior, bounded cache, all 3 preview URLs, full multi-creature workshop, reduced motion and unchanged save.');
