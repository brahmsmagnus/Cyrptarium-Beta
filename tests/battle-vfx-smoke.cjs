/* Signature VFX, health chip, visible status and optional audio regressions. No combat changes. */
const assert=require('node:assert/strict'),{session}=require('./living-smoke.cjs');
const s=session(),r=s.run,J=x=>JSON.parse(r('JSON.stringify('+x+')'));
r('go("Hunt");phase="fight";Math.random=()=>.65;');
assert.equal(r('SPELL_VFX.filter(Boolean).length'),29);assert.equal(r('new Set(SPELL_VFX.filter(Boolean).map(v=>v[0])).size'),29);
assert.equal(r('Object.keys(STATUS).every(k=>STATUS_GLYPHS[k]&&STATUS_ORDER.includes(k)&&AUDIO_RECIPES[k])'),true);
assert.doesNotMatch(s.elements.view.innerHTML,/id="battle-sound"/);assert.equal(r("battleSoundOn"),false);assert.match(s.elements.view.innerHTML,/Battle effect icons/);
for(let id=0;id<28;id++){
 r(`fx.length=0;floaters.length=0;units=[make(${id},4,3,1,false),make(4,3,3,1,false),make(5,3,4,1,false),make(0,4,4,1,false)];units[0].team=units[3].team=0;units[0].hp*=.7;units[3].hp*=.5;round=1;visualAt=performance.now();visualDuration=480;visualImpactAt=null;units[0].energy=100`);
 assert.equal(r('castAbility(units[0],units.slice(1,3),[units[0],units[3]])'),true,'cast '+id);
 assert.equal(r('fx.filter(f=>f.kind==="signature").length'),1,'one signature effect '+id);
 assert.equal(r('fx[0].id'),id);assert.equal(r('fx[0].name'),r('SPELL_VFX['+id+'][0]'));assert.equal(r('units[0].visualActions[0].pose'),r('SPELL_VFX['+id+'][1]'));
 assert(r('fx[0].targets.length>=1&&fx[0].targets.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y))'));
 r('draw(performance.now()+100);draw(performance.now()+420);draw(performance.now()+720)');
 assert.equal(r('motionFault'),false);
}
// Farthest-target lure, weakest-target drain, chain, and support targeting.
r('fx.length=0;units=[make(6,4,3,1,false),make(0,3,3,1,false),make(8,1,3,1,false)];units[0].team=0;visualAt=performance.now();visualImpactAt=null;units[0].energy=100;let far=point(units[2]);castAbility(units[0],units.slice(1),[units[0]])');
assert.equal(r('fx[0].targets[0].x'),r('far.x'));assert.equal(r('fx[0].targets[0].y'),r('far.y'));
r('fx.length=0;units=[make(19,4,3,1,false),make(0,4,4,1,false),make(5,3,3,1,false)];units[0].team=units[1].team=0;units[1].hp*=.5;visualImpactAt=null;castAbility(units[0],[units[2]],[units[0],units[1]])');
assert.equal(r('fx[0].targets.length'),2);assert(r('fx[0].targets.every(p=>p.team===0)'));
r('fx.length=0;let hybrid=hybridId(0,16);units=[make(hybrid,4,3,1,false),make(4,3,3,1,false)];units[0].team=0;visualAt=performance.now();visualImpactAt=null;castAbility(units[0],[units[1]],[units[0]]);castAbility(units[0],[units[1]],[units[0]])');
assert.deepEqual(J('fx.filter(f=>f.kind==="signature").map(f=>f.id)'),[0,16]);
// Damage applies to the health bar at the impact timestamp, amber chip outlasts it.
r('let victim=make(0,4,3,1,false);units=[victim];victim.hp=victim.max;visualAt=performance.now();visualImpactAt=performance.now()+200;hurt(victim,victim.max*.3,false,null,"true");let hitAt=visualImpactAt');
const initial=r('victim.max'),after=r('victim.hp');
assert.equal(r('visualHealthAt(victim,hitAt-1).hp'),initial);
assert.equal(r('visualHealthAt(victim,hitAt).hp'),after);
assert.equal(r('visualHealthAt(victim,hitAt).trail'),initial);
assert(r('visualHealthAt(victim,hitAt+300).trail<victim.max'));
assert.equal(r('visualHealthAt(victim,hitAt+500).trail'),after);
r('visualImpactAt=performance.now()+200;victim.hp=victim.max;victim.visualHealth=[];hurt(victim,victim.max*.2,false,null,"true");hurt(victim,victim.max*.2,false,null,"true")');
assert(Math.abs(r('visualHealthAt(victim,visualImpactAt).hp')-initial*.6)<1e-7);assert.equal(r('visualHealthAt(victim,visualImpactAt).trail'),initial);
// Status icons are visible across each status, freeze prevents action, and expiry clears glyphs.
r('victim.conditions={};victim.hp=victim.max;round=1;visualImpactAt=performance.now()+200;for(const k of Object.keys(STATUS))condition(victim,k,2,1);victim.shield=20');
assert.deepEqual(J('visibleStatuses(victim,visualImpactAt-1)'),['shield']);
assert.equal(r('visibleStatuses(victim,visualImpactAt).length'),17);
r('round=4;victim.shield=0;beginRound(victim)');assert.equal(r('visibleStatuses(victim).length'),0);
r('round=1;visualImpactAt=null;condition(victim,"freeze",1)');
assert.equal(r('statusDisplay("freeze")'),'Frozen · stunned');
r('victim.hp=victim.max;units=[victim];visualAt=performance.now();visualImpactAt=performance.now()+200;victim.visualHealth=[];hurt(victim,20,false,null,"true");let previous=visualHealthAt(victim,performance.now()).hp;retimeVisuals(1,3)');
assert.equal(r('visualHealthAt(victim,performance.now()).hp'),r('previous'));
assert(r('victim.visualHealth[0].duration<450'));
r('setMotionMode("reduced");condition(victim,"burn",2);');assert.equal(r('fx.length'),0);assert.equal(r('visibleStatuses(victim).includes("burn")'),true);assert.equal(r('visualHealthAt(victim,performance.now()).hp'),r('victim.hp'));
// Each of the six realm boss affixes also gets an impact-timed visual.
for(let i=0;i<6;i++){
 const b=session(),run=b.run;
 run(`P.stage=21;startRealm(${i});realmActive().step=2;chooseWaypoint('boss');phase='fight';round=4;fx.length=0;visualAt=performance.now();visualImpactAt=null;let affixBoss=units.find(u=>u.team&&u.boss);affixBoss.hp=affixBoss.max*.4;realmBossPulse(affixBoss)`);
 assert.equal(run('fx.filter(f=>f.kind==="signature").length'),1,'affix '+i);
 assert.equal(run('fx[0].id'),[11,13,10,23,12,24][i]);assert.equal(run('fx[0].label'),i===3?'Wrath':run('BIOMES['+i+'].affix.split(" — ")[0]'));
}
// Audio setting stays separate from game data; mocked WebAudio checks envelopes, mute, voice cap, and no RNG.
r('let notes=0;window.AudioContext=class{constructor(){this.state="running";this.currentTime=5;this.destination={}}createOscillator(){return {frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){},start(){notes++},stop(){}}}createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}}}};let beforeSave=JSON.stringify(P);setBattleSound();battleSound("freeze",performance.now());battleSound("freeze",performance.now())');
assert.equal(r('notes'),1);assert.equal(s.saved.get('cryptarium-beta-battle-sound'),'on');assert.equal(r('JSON.stringify(P)'),r('beforeSave'));
r('setBattleSound();battleSound("burn")');assert.equal(r('notes'),1);assert.equal(r('battleSoundVoices'),0);
console.log('PASS: 29 registered signature effects, actual recipients, hybrid alternation, hit-timed health/trailing damage, 17 status icons, expiry and reduced motion, retiming, sound opt-in/mute and throttling.');
