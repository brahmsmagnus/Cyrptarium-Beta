/* v0.39: compact atlas layout, shared timeline & save isolation. */
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
const pilot=[[24,'gargoyle','stoneform','sentinel'],[25,'puca','hex','trickster'],[26,'leviathan','crush','seaDragon'],[27,'sphinx','riddle','oracle'],[21,'will-o-the-wisp','light','lantern'],[22,'griffin','pounce','royal'],[23,'oni','roar','brute'],[18,'basilisk','gaze','coils'],[19,'selkie','song','seal'],[20,'tengu','gale','windwalker'],[15,'nightcrawler','step','longstride'],[16,'thunderbird','storm','stormbird'],[17,'owlman','watch','nightbird'],[12,'hydra','regrowth','serpent'],[13,'kraken','grasp','cephalopod'],[14,'phoenix','renewal','firebird'],[9,'kitsune','mirage','fox'],[10,'flatwoods-monster','signal','hover'],[11,'cerberus','gate','hound'],[3,'jackalope','volley','hopper'],[6,'kelpie','lure','steed'],[7,'banshee','wail','spirit'],[4,'jersey-devil','hellfire','winged'],[5,'black-shuck','howl','quadruped'],[8,'nessie','tide','aquatic']],dirs=['front','back','right'];
const read=s=>JSON.parse(s.saved.get('cryptarium-beta-standalone')),hashes=new Set();
let bytes=0;
for(const [,name] of pilot)for(const dir of dirs){
 const path='assets/animations/'+name+'/packed-'+dir+'.webp',b=fs.readFileSync(path);
 assert.equal(b.toString('ascii',0,4),'RIFF',path);assert.equal(b.toString('ascii',8,12),'WEBP',path);
 assert.equal(b.toString('ascii',12,16),'VP8X',path);assert.equal(b.readUIntLE(24,3)+1,768,path);assert.equal(b.readUIntLE(27,3)+1,1152,path);
 assert(b[20]&16,path+' alpha');assert(b.length<650000,path+' transfer budget');bytes+=b.length;
 const hash=crypto.createHash('sha256').update(b).digest('hex');assert(!hashes.has(hash));hashes.add(hash);
}
assert.equal(hashes.size,75);assert(bytes<420000*hashes.size);
const s=session(null,false),r=s.run,seed=read(s),j=expr=>JSON.parse(r('JSON.stringify('+expr+')'));
assert.equal(r('ACTOR_ANIMATED.size'),28);
r('go("Hunt");phase="fight"');
for(const [i,name,special,template] of pilot){
 assert.equal(r('ACTOR_PROFILES['+i+'].template'),template);
 assert.equal(r('ACTOR_PROFILES['+i+'].specialLabel'),r('signatures['+i+'][0]'));
 r('if(!P.owned['+i+'])addIndividual('+i+',{l:6,x:0,m:0,e:-1,variant:"natural"});phase="fight";P.team=[{i:'+i+',r:4,c:3}];setup(false);var actor=units.find(v=>v.i==='+i+'&&!v.team),enemy=units.find(v=>v.team);enemy.r=3;enemy.c=4;');
 assert(r('actorAtlas({i:'+i+',m:0},"back")===actorAtlas({i:'+i+',m:2},"back")'),'all three forms share one image decode');
 assert.equal(r('actorAtlasPath({i:'+i+',m:2},"left")'),'assets/animations/'+name+'/packed-right.webp');
 assert.equal(r('actorPose(actor,{},1000,true).direction'),'back');
 assert.equal(r('actorPose({...actor,team:1,visualFacing:undefined},{},1000,true).direction'),'front');
 assert.deepEqual(j('[0,.25,.5,.75].map(q=>actorFrameFor("walk",q,actor))'),[2,0,3,0]);
 r('visualAt=1000;visualDuration=240;stepVisual(actor,4,4);visualAt=1240;stepVisual(actor,3,4);visualAt=null;visualDuration=0');
 assert.equal(r('actorPose(actor,motionPoint(actor,1120),1120,true).state'),'walk');assert.equal(r('actorPose(actor,motionPoint(actor,1120),1120,true).direction'),'right');assert.equal(r('actorPose(actor,motionPoint(actor,1310),1310,true).direction'),'back');
 r('enemy.r=3;enemy.c=3;visualAt=1600;visualDuration=400;actVisual(actor,enemy,"attack");visualAt=null;visualDuration=0');
 assert.equal(r('actorPose(actor,{},1780,true).frame'),4);assert.equal(r('actorPose(actor,{},1780,true).direction'),'left');
 r('enemy.r=3;enemy.c=5;if(actor.i===9||actor.i===14||actor.i===19||actor.i===21)enemy.c=2;actor.energy=100;visualAt=2100;visualDuration=400;var ally=make(0,3,5,0,false);ally.hp=1;castAbility(actor,[enemy],[actor,ally]);visualAt=null;visualDuration=0');
 // Stoneform targets the caster and keeps the facing of the previous attack.
 if(i===24||i===26)assert(r('actor.shield>0'),'defensive signature grants a shield');
 if(i===25||i===27)assert(r('enemy.conditions.curse'),'hex or riddle curses the target');
 if(i===21)assert(r('ally.shield>0'),'Guiding Light shields the injured ally');
 if(i===23)assert(r('actor.shield>0'),'Demon roar shields Oni');
 if(i===19)assert(r('ally.hp>1'),'Moonlit Song heals the injured ally');
 if(i===9)assert(r('ally.shield>0'),'Kitsune turns toward the injured ally for Spirit Mirage');
 // Silent Step moves diagonally up to (2,5) during the cast, overriding the initial turn.
 assert.equal(r('actorPose(actor,{},2348,true).state'),special);assert.equal(r('actorPose(actor,{},2348,true).frame'),5);assert.equal(r('actorPose(actor,{},2348,true).direction'),i===15?'back':i===24?'left':'right');
 assert(r('fx.some(f=>f.kind==="signature"&&f.id==='+i+')'),'signature VFX is retained');
 r('visualImpactAt=2600;hurt(actor,actor.shield+5,false,null,"true");visualImpactAt=null');
 assert.equal(r('actorPose(actor,{},2600,true).state'),'hurt');assert.equal(r('actorPose(actor,{},2600,true).frame'),6);
 if(i===14){
  assert(r('ally.hp>1'));
  r('visualImpactAt=2610;hurt(actor,1e6,false,null,"true");visualImpactAt=null');
  assert(r('actor.revived&&actor.hp===actor.max*.35'));
  assert.equal(r('actorPose(actor,{},2990,true).state'),'renewal');
 }
 r('visualImpactAt=3000;hurt(actor,1e6,false,null,"true");visualImpactAt=null');
 assert.equal(r('actor.hp'),0);assert.deepEqual(j('[3000,3200,3400,3600].map(t=>actorPose(actor,{},t,true).frame)'),[6,7,7,7]);
 assert.equal(r('actorDeathOpacity(actor,3780)'),0);
 assert.equal(r('actorPose(actor,{},3001,false).frame'),0,'reduced motion idle');
 assert.equal(r('actorFlightLift(actor,{state:"death",q:1},1000,true)'),0);
 // Runtime source rectangle must come from the right evolution band.
 for(let m=0;m<3;m++){
  r('actorFrameImage($("board").getContext("2d"),{i:'+i+',m:'+m+'},{direction:"right",frame:5},63,1)');
  const draw=s.draws.at(-1);assert.equal(draw[0].asset,'assets/animations/'+name+'/packed-right.webp');assert.equal(draw[1],192);assert.equal(draw[2],192*(m*2+1));assert.deepEqual(draw.slice(3,5),[192,192]);
 }
 // Load failure uses the original static creature art rather than making it disappear.
 r('actorAtlas({i:'+i+',m:0},"back").actorFailed=true;phase="prep";setup(false);draw()');
 assert(s.draws.some(d=>d[0].asset==='assets/living/'+String(i).padStart(2,'0')+'.webp'),'visible portrait fallback');
}
assert.deepEqual(read(s),seed,'no persistence from visual tracks');
r('for(const i of ACTOR_ANIMATED)for(let m=0;m<3;m++)for(const d of ["front","back","right"])actorAtlas({i,m},d)');
assert(r('actorCacheWeight(actorAtlases)')<=48,'mixed-size decoded-cache budget');
assert(r('actorAtlases.size')<=24);
for(const [i,name,special] of pilot){
 const p=session(seed,false,null,name),q=p.run;
 assert(q('ACTOR_PREVIEW'));assert.equal(q('actorPreviewSpecies'),i);assert.equal(q('P.team[0].i'),i);
 assert.match(p.elements.view.innerHTML,new RegExp(q('D['+i+'].name')+' animation workshop'));
 for(let m=0;m<3;m++){
  assert(q('setActorDemoForm('+m+')'));
  for(const dir of ['front','back','right','left']){
   assert(q('setActorDemoDirection("'+dir+'")'));
   for(const state of ['idle','walk','attack',special,'hurt','death']){
    assert(q('setActorDemoState("'+state+'")'));
    const pose=JSON.parse(q('JSON.stringify(actorPose(units.find(v=>v.i==='+i+'&&!v.team),{},performance.now()+5,true))'));
    assert.equal(pose.state,state);assert.equal(pose.direction,dir);assert.equal(pose.mirror,dir==='left');assert(pose.frame>=0&&pose.frame<8);
   }
  }
 }
 q('start()');assert.equal(q('phase'),'fight');
 for(let k=0;k<5&&q('phase==="fight"');k++){p.advance(650);q('tick();draw()')}
 assert.deepEqual(read(p),seed,'preview creates no actual captures or progress');
}
console.log('PASS: 75 compact atlases, 75 distinct forms, all 28 animated original species, shared form loading, battle actions and signatures, all facing angles, atlas cropping, bounded cache, isolated previews, reduced motion and save compatibility.');
