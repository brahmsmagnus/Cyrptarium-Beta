/* First Fabled: stable registry, exact event boundary, saved encounter lifecycle,
   two-cell geometry, cumulative defense debuff, capture and sandbox isolation. */
const assert=require('node:assert/strict'),fs=require('node:fs'),{session}=require('./living-smoke.cjs');
let s=session(null,true),r=x=>s.run(x),J=x=>JSON.parse(r('JSON.stringify('+x+')')),saved=()=>JSON.parse(s.saved.get('cryptarium-beta-standalone'));
const fresh=saved(),id=r('WENDIGO_ID');
assert.equal(id,406);assert.equal(r('BASE_COUNT'),28);assert.equal(r('HYBRID_COUNT'),378);assert.equal(r('isHybrid(WENDIGO_ID)'),false);assert.equal(r('R[D[WENDIGO_ID].rarity]'),'Fabled');assert.equal(r('odds[D[WENDIGO_ID].rarity]'),5);
assert(r('regions.every(reg=>!reg[1].includes(WENDIGO_ID))'));assert.equal(r('FABLED_RATE'),.0005);
for(const f of ['assets/fabled/wendigo.webp','assets/fabled/wendigo-arena.webp'])assert.equal(fs.readFileSync(f).toString('ascii',8,12),'WEBP');
r('go("Fabled")');assert.equal(r('tab'),'Bestiary');assert(!s.elements.view.innerHTML.includes("THE ETERNAL HUNGER"));assert(!s.elements.view.innerHTML.includes("go('Fabled')"));assert.deepEqual(saved(),fresh);
r('go("Hunt")');assert.equal(r('maybeStartFabled(.0005)'),false);assert.equal(r('maybeStartFabled(.000500001)'),false);
r('area=1');assert.equal(r('maybeStartFabled(0)'),false);r('area=0');assert.equal(r('maybeStartFabled(.000499999)'),true);assert.match(s.elements.view.innerHTML,/The forest falls silent\. Something ancient is hungry\./);
assert.equal(r('units.filter(u=>u.team).length'),1);assert.equal(r('units.find(u=>u.team).i'),id);assert.equal(r('fabledEvent().intro'),true);
assert.equal(r('maybeStartFabled(0)'),false);assert.equal(r('P.stage'),1);
const rare=saved();s=session(rare,true);r('go("Hunt")');assert.equal(r('fabledEvent().intro'),true);assert.match(s.elements.view.innerHTML,/fabled-intro/);r('start()');assert.equal(r('phase'),'prep');
r('acceptFabledIntro()');assert.match(s.elements.view.innerHTML,/fabled-encounter-banner/);assert.match(s.elements.view.innerHTML,/fabled-boss-hp/);
assert.equal(r('readyBattleArena().asset'),'assets/fabled/wendigo-arena.webp');
r('start()');assert.equal(r('phase'),'fight');assert.equal(r('units.find(u=>u.team).boss'),true);
r('round=1;applyStalkingDread()');assert(r('units.filter(u=>!u.team).every(v=>value(v,"dread")===4)'));
r('round=2;applyStalkingDread()');assert(r('units.filter(u=>!u.team).every(v=>value(v,"dread")===8)'));
r('for(let n=3;n<=20;n++){round=n;applyStalkingDread()}');assert(r('units.filter(u=>!u.team).every(v=>value(v,"dread")===40)'));
assert.equal(r('value(units.find(u=>u.team),"dread")'),0);
r('let v=units.find(u=>!u.team);let oldDef=v.armor;v.hp=v.max;let got=hurt(v,100,false,null,"physical");');assert(Math.abs(r('got-100*100/(100+Math.max(0,oldDef-40))'))<1e-7);
r('let wd=units.find(u=>u.team);wd.hp=wd.max*.8;let before=wd.hp;wd.r=3;wd.c=2;let enemy=units.find(v=>!v.team);enemy.r=4;enemy.c=2;castAbility(wd,[enemy],[wd])');assert(r('wd.hp>before'));assert(r('!!status(enemy,"fear")'));
r('finish(true)');assert.equal(r('P.pending.fabled'),true);assert.deepEqual(J('P.pending.ids'),[id]);assert.equal(r('P.stage'),1);assert.equal(r('P.bestDepth'),0);
const pending=saved();s=session(pending,true);r('go("Hunt")');assert.match(s.elements.view.innerHTML,/Fabled victory/);assert.equal(r('captureOdds(WENDIGO_ID).base'),5);r('Math.random=()=>0;bindCreature()');assert.equal(r('P.pending.result'),'success');assert(r('!!P.owned[WENDIGO_ID]'));assert.equal(r('P.pending.fabled'),true);
r('next()');assert.equal(r('fabledEvent()'),null);assert.equal(r('P.stage'),1);assert.equal(r('units.filter(u=>u.team).some(v=>isFabled(v.i))'),false);assert(r('hasDiscovered(WENDIGO_ID)'));assert.equal(r('compatibility({i:0,o:P.owned[0]},{i:WENDIGO_ID,o:P.owned[WENDIGO_ID]}).ok'),false);
assert(r('combatStats(WENDIGO_ID,P.owned[WENDIGO_ID]).max>combatStats(0,P.owned[0]).max*2'));
r('go("Profile");equipProfilePortrait(WENDIGO_ID);go("Fabled")');assert.match(s.elements.view.innerHTML,/1\/1 discovered/);assert.match(s.elements.view.innerHTML,/Deep within the Hollow Woods, where even the bravest explorers dare not wander, an insatiable presence lurks\. Those who hear its cries rarely return to tell the tale\./);assert.match(s.elements.view.innerHTML,/fabled-fog-spill/);assert(!s.elements.view.innerHTML.includes("codex-evolution"));assert(!s.elements.view.innerHTML.includes("manifest(406)"));assert.match(s.elements['profile-header'].innerHTML,/assets\/fabled\/wendigo.webp/);
// Team capacity, placement, hit selection on both hexes, overlap and right boundary.
r('go("Hunt");quickDeploy(WENDIGO_ID)');assert.equal(r('teamSlots()'),3);assert.equal(r('formationMember(WENDIGO_ID)'),undefined);
r('removeDeployed(0);removeDeployed(1);quickDeploy(WENDIGO_ID)');assert.equal(r('teamSlots()'),3);assert.equal(r('P.team.length'),2);assert(r('validFormation()'));
assert.equal(r('footprint(formationMember(WENDIGO_ID)).length'),2);
assert(r('formationAt(formationMember(WENDIGO_ID).r,formationMember(WENDIGO_ID).c+1).i===WENDIGO_ID'));
r('selectUnit(WENDIGO_ID)');assert.equal(r('moveFormationTo(7,6)'),false);assert(r('validFormation()'));
r('selectUnit(WENDIGO_ID)');assert.equal(r('moveFormationTo(7,0)'),true);assert(r('validFormation()'));
assert.equal(r('dist({i:WENDIGO_ID,r:7,c:0},{r:7,c:2})'),1);assert.equal(r('point({i:WENDIGO_ID,r:7,c:0}).x'),r('(cells[49].x+cells[50].x)/2'));
r('selectUnit(2);moveFormationTo(7,2);selectUnit(WENDIGO_ID)');assert.equal(r('moveFormationTo(7,1)'),false);assert(r('validFormation()'));
r('setup(false);let huge=units.find(v=>isFabled(v.i));let blocker=units.find(v=>v.i===2&&!v.team);huge.r=5;huge.c=1;blocker.r=5;blocker.c=3');assert.equal(r('free({r:5,c:2},huge)'),false);assert.equal(r('free({r:5,c:6},huge)'),false);assert(r('free({r:5,c:0},huge)'));
const owned=saved();s=session(owned,true);assert(r('validFormation()'));assert.equal(r('teamSlots()'),3);
// Defeat retains the rare opportunity for training/retry; explicit leave resumes normal hunt.
s=session(fresh,true);r('go("Hunt");maybeStartFabled(0);acceptFabledIntro();start();finish(false)');assert.match(s.elements.view.innerHTML,/Retry rare encounter/);r('reset()');assert(r('!!fabledEvent()'));assert.equal(r('phase'),'prep');r('leaveFabledEncounter()');assert.equal(r('fabledEvent()'),null);assert.equal(r('P.stage'),1);
r('startRealm(0);chooseWaypoint("trail");let enc=JSON.stringify(realmEncounter());let step=realmActive().step;maybeStartFabled(0);acceptFabledIntro();start();finish(true);release();next()');assert.equal(r('JSON.stringify(realmEncounter())'),r('enc'));assert.equal(r('realmActive().step'),r('step'));assert.equal(r('P.stage'),1);
r('abandonRealm();expedition();let depth=P.depth;maybeStartFabled(0);acceptFabledIntro();start();finish(true);release();next()');assert.equal(r('P.depth'),r('depth'));assert.equal(r('endless'),true);assert.equal(r('fabledEvent()'),null);
// Actual start rolls (test injected RNG), no reroll from repeated formation edits or reload.
s=session(fresh,true);r('go("Hunt");window.crypto.getRandomValues=a=>{a[0]=0;return a};start()');assert.equal(r('fabledEvent().intro'),true);r('acceptFabledIntro();reset();start()');assert.equal(r('phase'),'fight');
// Preview forcibly shows the rare event and has a test Wendigo without any save mutation.
s=session(fresh,true,null,true);assert.equal(r('FABLED_PREVIEW'),true);assert(r('fabledEvent().intro'));assert(r('!!P.owned[WENDIGO_ID]'));assert.match(s.elements['preview-notice'].innerHTML,/no game progress is saved/);r('acceptFabledIntro();start();finish(true);Math.random=()=>0;bindCreature();next();P.money+=999999;save()');assert.deepEqual(saved(),fresh);
console.log('PASS: 0.05% boundary and real start trigger, rare-event reload, victory/capture/defeat, preserved realm/endless/campaign, Fabled registry/profile, two-slot/two-hex occupancy, range, movement and Dread cap, signature healing/fear, and isolated preview.');
const workshop=session(fresh,false,null,'wendigo'),demo=workshop.run;
assert.equal(demo('actorPreviewSpecies'),id);
assert.equal(demo('teamSlots(P.team)'),2);
assert(!demo('actorDemoControls().includes("Evolution")'));
assert(!demo('setActorDemoForm(1)'));
for(const dir of ['front','back','left','right']){
 assert(demo('setActorDemoDirection("'+dir+'")'));
 for(const state of ['idle','walk','attack','maw','hurt','death']){
  assert(demo('setActorDemoState("'+state+'")'));
  assert.equal(demo('actorPose(units[0],{},actorPreviewState.at+220,true).state'),state);
 }
}
assert.deepEqual(JSON.parse(workshop.saved.get('cryptarium-beta-standalone')),fresh);
assert(!session(fresh,false,null,'animations').run('demoActorIds.includes(WENDIGO_ID)'));
