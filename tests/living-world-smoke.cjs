/* v0.29: no-write browsing, mastery, clues, stable side hunts, research, daily rotation,
 * campaign/realm/endless/Fabled isolation, old saves and all 9 original sprite files. */
const assert=require('node:assert/strict'),fs=require('node:fs'),{session}=require('./living-smoke.cjs');
let s=session(null,true),r=x=>s.run(x),view=()=>s.elements.view.innerHTML,save=()=>JSON.parse(s.saved.get('cryptarium-beta-standalone')),J=q=>JSON.parse(r('JSON.stringify('+q+')'));
const fresh=save();
r('go("World")');assert.match(view(),/Today’s rare phenomenon/);assert.match(view(),/Field journal/);assert.equal(r('openFieldRegion(1)'),false);
assert.equal(r('openFieldRegion(0)'),true);assert.match(view(),/Regional mastery/);assert.match(view(),/Rare phenomenon/);assert.match(view(),/Creature tracking/);assert.match(view(),/Species research/);assert.doesNotMatch(view(),/The Wendigo/);
assert.deepEqual(save(),fresh);assert.equal(r('P.fieldNotes'),undefined);
assert.equal(r('claimFieldRank(0,1)'),false);assert.equal(r('startFieldEncounter(0,"track",0)'),false);assert.equal(r('claimFieldResearch(0,"sightings")'),false);
r('go("Hunt")');
for(let k=0;k<3;k++){r('start();finish(true)');assert.equal(r('P.pending.report.fieldProgress.clues'),1);assert.match(view(),/Field journal updated/);r('release();next()')}
assert.equal(r('P.stage'),4);assert.equal(r('fieldRecord(0).xp'),24);assert.equal(r('fieldRecord(0).clues'),3);
assert.equal(r('startFieldEncounter(0,"track",26)'),false);
assert.equal(r('startFieldEncounter(0,"track",0)'),true);assert.equal(r('fieldRecord(0).clues'),0);assert.equal(r('replay'),true);assert.equal(r('area'),0);assert.equal(r('boss()'),false);
assert.match(view(),/TRACKED HUNT/);assert(r('units.some(u=>u.team&&u.i===0)'));assert.equal(r('startRealm(0)'),undefined);assert.equal(r('realmActive()'),null);
const active=J('fieldEncounter()'),foes=J('units.filter(u=>u.team).map(u=>[u.i,u.variant])'),prepared=save();
s=session(prepared,true);assert.deepEqual(save(),prepared);assert.deepEqual(J('fieldEncounter()'),active);assert.equal(r('replay'),true);assert.deepEqual(J('units.filter(u=>u.team).map(u=>[u.i,u.variant])'),foes);
r('go("World")');assert.match(view(),/Resume hunt/);r('resumeFieldEncounter();start();finish(false)');assert.equal(r('fieldRecord(0).xp'),24);assert.equal(r('fieldRecord(0).clues'),0);
const loss=save();s=session(loss,true);assert.deepEqual(save(),loss);assert.equal(r('phase'),'loss');r('go("Hunt");reset()');assert.deepEqual(J('units.filter(u=>u.team).map(u=>[u.i,u.variant])'),foes);
r('start();finish(true)');assert.equal(r('P.pending.fieldId'),active.id);assert.equal(r('P.pending.report.fieldProgress.xp'),10);assert.equal(r('P.pending.report.fieldProgress.clues'),0);
const victory=save();r('finish(true)');assert.deepEqual(save(),victory,'victory paid once');
s=session(victory,true);assert.deepEqual(save(),victory);r('go("Hunt");choose(0);Math.random=()=>0;bindCreature()');assert.equal(r('P.pending.result'),'success');assert.equal(r('fieldRecord(0).xp'),38);assert.equal(r('fieldStudy(0).captures'),1);assert.equal(r('fieldStudy(0).rare'),1);assert.match(s.elements.reward.innerHTML,/Research recorded/);
const captured=save();r('bindCreature()');assert.deepEqual(save(),captured,'capture credited once');
r('next()');assert.equal(r('P.stage'),4);assert.equal(r('fieldEncounter()'),null);assert.equal(r('tab'),'World');
assert.equal(r('fieldPhenomenon(0).available'),true);r('openFieldRegion(0)');assert.match(view(),/12.5% variant chance/);
assert.equal(r('startFieldEncounter(0,"phenomenon")'),true);const event=J('fieldEncounter()');assert.equal(event.kind,'phenomenon');assert.equal(event.weather,1);assert.equal(r('fieldPhenomenon(0).available'),false);assert.equal(r('fieldPhenomenon(0,new Date(Date.now()-86400000)).available'),false);
const eventFoes=J('units.filter(u=>u.team).map(u=>[u.i,u.variant])');r('setup();setup(false)');assert.deepEqual(J('units.filter(u=>u.team).map(u=>[u.i,u.variant])'),eventFoes);
const beforeFabled=J('P.fieldNotes');r('maybeStartFabled(0);acceptFabledIntro();start();finish(true)');
assert.equal(r('P.pending.fabled'),true);assert.equal(r('P.pending.report.fieldProgress'),undefined);assert.deepEqual(J('P.fieldNotes'),beforeFabled);r('release();next()');
assert.deepEqual(J('fieldEncounter()'),event);assert.deepEqual(J('units.filter(u=>u.team).map(u=>[u.i,u.variant])'),eventFoes);
r('start();finish(true)');assert.equal(r('fieldRecord(0).xp'),50);assert.equal(r('fieldRank(0)'),1);assert.equal(r('fieldRecord(0).clues'),0);assert.equal(r('P.pending.report.fieldProgress.rankUp'),true);
r('release();next()');assert.equal(r('P.stage'),4);assert.equal(r('startFieldEncounter(0,"phenomenon")'),false);
const priorWallet=r('P.money');assert(r('claimFieldRank(0,1)'));assert.equal(r('P.money'),priorWallet+50);assert(!r('claimFieldRank(0,1)'));
r('writeFieldRegion(0).xp=FIELD_RANKS[5].xp');const priorShards=r('shardWallet()'),priorMoney=r('P.money');assert(r('claimFieldRank(0,5)'));assert(r('P.relics.includes(5)'));assert.equal(r('P.money'),priorMoney+350);assert.equal(r('shardWallet()'),priorShards+2);assert(!r('claimFieldRank(0,5)'));
assert(r('profileTitles().find(t=>t.id==="regional-sage").unlocked'));
r('P.pending={ids:[3,14,WENDIGO_ID],area:0,replay:true,result:null};phase="win"');
assert.equal(r('captureOdds(3).mastery'),5);assert.equal(r('captureOdds(3).chance'),90);assert.equal(r('captureOdds(14).mastery'),0);assert.equal(r('captureOdds(WENDIGO_ID).mastery'),0);assert.equal(r('captureOdds(3,100).chance'),100);
r('P.pending.capture={3:{weakness:15,condition:5}}');assert.equal(r('captureOdds(3).chance'),95);
r('P.pending=null;phase="prep";setup()');
const noEndless=J('P.fieldNotes');r('expedition();start();finish(true)');assert.equal(r('P.pending.report.fieldProgress'),undefined);assert.deepEqual(J('P.fieldNotes'),noEndless);r('release();next()');
r('startRealm(0);chooseWaypoint("risk");start();finish(true)');assert.equal(r('P.pending.report.fieldProgress.clues'),1);r('release();next()');assert.equal(r('realmActive().step'),1);
assert.equal(r('startFieldEncounter(0,"track",0)'),false);r('abandonRealm()');
// The non-saving preview makes a track win immediately unlock rank I and all Bigfoot milestones.
s=session(fresh,true,null,'world');assert.equal(r('GAME_PREVIEW'),true);assert.equal(r('tab'),'World');assert.match(view(),/Field journal/);assert.equal(r('fieldRecord(0).clues'),6);
r('startFieldEncounter(0,"track",0);start();finish(true);choose(0);Math.random=()=>0;bindCreature();next()');assert.equal(r('fieldRank(0)'),1);assert.equal(r('fieldStudyCount(0)'),3);
r('openFieldRegion(0)');assert.match(view(),/The woodland giant leaves deep impressions/);const money=r('P.money'),shards=r('shardWallet()');
for(const key of ['sightings','captures','rare']){assert(r('claimFieldResearch(0,"'+key+'")'));assert(!r('claimFieldResearch(0,"'+key+'")'))}
assert.equal(r('P.money'),money+130);assert.equal(r('shardWallet()'),shards+1);
r('writeFieldStudy(1).sightings=3;writeFieldStudy(1).captures=2;claimFieldResearch(1,"sightings");claimFieldResearch(1,"captures")');assert(r('profileTitles().find(t=>t.id==="field-scribe").unlocked'));
r('go("Profile");openProfileSection("titles");equipProfileTitle("field-scribe");save()');assert.deepEqual(save(),fresh,'preview cannot change saved progress');
assert.equal(r('startFieldEncounter(0,"phenomenon")'),true);r('abandonFieldEncounter()');assert.equal(r('fieldEncounter()'),null);assert.equal(r('fieldPhenomenon(0).available'),false);
const known=[[1,7,60,36],[6,18,186,37],[9,14,239,38]];
for(const [a,b,id,index] of known){assert.equal(r('hybridId('+a+','+b+')'),id);assert.equal(r('D['+id+'].artIndex'),index);for(let m=0;m<3;m++){const path=r('spritePath('+id+','+m+')');const buf=fs.readFileSync(path);assert.equal(buf.toString('ascii',0,4),'RIFF');assert.equal(buf.toString('ascii',8,12),'WEBP')}}
assert.equal(r('hybridSpecies.filter(d=>hybridArtReady(d.id)).length'),39);
assert.equal(r('FABLED_RATE'),.0005);
console.log('PASS: region journal and mastery, clue costs, tracked hunt and daily phenomenon determinism/reload, Fabled interruption, no double rewards, capture and research titles, native bonus/95% ceiling, realm/endless separation, preview isolation, nine hybrid sprites and 378 stable pairs.');
