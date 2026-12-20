/* Economy v0.20: deterministic transaction, timing, migration and battle regressions. */
const assert=require('node:assert/strict');
const {session}=require('./living-smoke.cjs');
const save=s=>JSON.parse(s.saved.get('cryptarium-beta-standalone'));
let s=session(null,true),r=s.run;
assert.equal(r('P.soulshards'),3);assert.equal(r('P.money'),150);assert.equal(r('P.economyVersion'),20);
assert.match(s.elements.stats.innerHTML,/Soulshards/);assert.match(s.elements.view.innerHTML,/15 daily wins/);
const now=Date.now(),old=save(s);delete old.economyVersion;delete old.soulshards;
old.habitats={0:now-3600000};old.habitatMeta={0:{level:2,bank:17.25}};
old.owned[0].bond=100;old.owned[0].lastCare=now-3600000;
old.eggs=[{i:0,ready:now+30000,created:now-30000,genes:[100,100],trait:0,parents:[1,2]}];
s=session(old,true);r=s.run;const migrated=save(s);
assert.equal(migrated.money,old.money+480);assert.equal(migrated.habitatMeta[0].level,2);
assert.deepEqual(migrated.eggs,old.eggs);assert.equal(migrated.owned[0].bond,100);
assert.equal(migrated.owned[0].lastCare,old.owned[0].lastCare-21600000);assert.equal(r('eggDuration(P.eggs[0])'),60000);
assert.equal(r('P.soulshards'),3);assert.equal(r('migrateEconomy()'),false);
s=session(migrated,true);assert.deepEqual(save(s),migrated);
// Storage capped for every level and never credits the same hours twice.
s=session(null,true);r=s.run;r('P.money=20000;habitat(0);let t=Date.now();for(let k=0;k<30;k++)addIndividual(0,{l:1,x:0,m:0,e:-1});');
for(let l=1;l<=5;l++){
 r('P.habitats[0]=t-1000*3600000;P.habitatMeta[0].bank=0');
 assert.equal(r('habitatCapacity(0)'),[30,80,160,280,450][l-1]);assert.equal(r('habitatRate(0)'),[12,25,48,84,128][l-1]);
 assert.equal(r('habitatAccrued(0,t)'),r('habitatCapacity(0)'));
 if(l<5){let cap=r('habitatCapacity(0)');r('upgradeHabitat(0)');assert.equal(r('income(0)'),cap)}
}
let funds=r('P.money');r('habitat(0);habitat(0)');assert.equal(r('P.money'),funds+450);
r('P.habitats[0]=t;P.habitatMeta[0].bank=.5;settleHabitat(0,t-60000)');assert.equal(r('P.habitats[0]'),r('t'));assert.equal(r('habitatAccrued(0,t)'),.5);
r('go("Sanctuary");openHabitat(0)');assert.match(s.elements.view.innerHTML,/Offline storage cap/);assert.match(s.elements.view.innerHTML,/Per hour/);
// Breeding takes both wallets, leaves free previews intact, and preserves timers.
s=session(null,true);r=s.run;r('P.money=1000;let a=P.owned[0].uid,b=P.owned[1].uid;go("Sanctuary");mixParents()');
assert.equal(r('P.money'),1000);assert.equal(r('P.soulshards'),3);assert.match(s.elements.view.innerHTML,/Breed · ◈200 \+ ✦2/);
r('P.soulshards=1');assert.equal(r('breed(a,b)'),false);assert.equal(r('P.money'),1000);
r('P.soulshards=3;P.money=199');assert.equal(r('breed(a,b)'),false);assert.equal(r('P.soulshards'),3);
r('P.money=1000;Math.random=()=>.9');assert.equal(r('breed(a,b)'),true);assert.equal(r('P.money'),800);assert.equal(r('P.soulshards'),1);assert.equal(r('P.eggs[0].ready-P.eggs[0].created'),7200000);
r('addIndividual(0,{l:1,x:0,m:0,e:-1});let c=P.reserve[0][0].uid');assert.equal(r('breed(a,c)'),true);assert.equal(r('P.money'),650);assert.equal(r('P.soulshards'),0);assert.equal(r('breed(a,b)'),false);
// Care cooldown/reset debit exactly once; no charge at cap or while ready. All six tiers change combat stats.
r('P.soulshards=3;P.owned[0].bond=0;let o=P.owned[0];let before=combatStats(0,o)');
assert.equal(r('resetCare(a)'),false);assert.equal(r('care(a)'),true);assert.equal(r('bondOf(o)'),5);assert.equal(r('care(a)'),false);
assert(r('careRemaining(o)>43190000'));assert.equal(r('resetCare(a)'),true);assert.equal(r('P.soulshards'),2);assert.equal(r('bondOf(o)'),5);
assert.equal(r('resetCare(a)'),false);assert.equal(r('care(a)'),true);assert.equal(r('bondOf(o)'),10);
r('window.confirm=()=>false');assert.equal(r('resetCare(a)'),false);assert.equal(r('P.soulshards'),2);
r('window.confirm=()=>true;for(const tier of BOND_TIERS){o.bond=tier.at;const v=combatStats(0,o);if(Math.abs(v.max/before.max-(1+tier.hp))>1e-8||Math.abs(v.atk/before.atk-(1+tier.atk))>1e-8||v.armor-before.armor!==tier.armor||v.resist-before.resist!==tier.resist||v.startMana-before.startMana!==tier.mana||Math.abs(v.as/before.as-(1+tier.speed))>1e-8||v.crit-before.crit!==tier.crit||v.dodge-before.dodge!==tier.dodge)throw new Error(tier.name)}');
assert.equal(r('bondName(o)'),'Eternal');assert.equal(r('care(a)'),false);assert.equal(r('resetCare(a)'),false);assert.equal(r('P.soulshards'),2);
r('go("Sanctuary")');assert.match(s.elements.view.innerHTML,/Eternal/);assert.match(s.elements.view.innerHTML,/Bond tiers/);
// Daily milestone payout, no duplicate results, no endless record farming.
s=session(null,true);r=s.run;r('P.daily.wins=4;let original=P.soulshards;go("Hunt");start();finish(true)');
assert.equal(r('P.soulshards'),4);assert.equal(r('P.pending.report.total'),44);assert.equal(r('P.pending.report.xp'),50);assert.equal(r('P.pending.report.bond'),2);assert.equal(r('P.pending.report.shards'),1);assert.match(s.elements.view.innerHTML,/Soulshards/);
r('finish(true)');assert.equal(r('P.soulshards'),4);s=session(save(s),true);r=s.run;assert.equal(r('P.soulshards'),4);
r('go("Hunt");release();next();P.stage=4;P.daily.wins=15;area=0;setup();start();finish(true)');assert.equal(r('P.pending.report.shards'),1);assert.equal(r('P.soulshards'),5);
r('release();next();P.depth=5;expedition();start();finish(true)');assert.equal(r('P.pending.report.shards'),1);assert.equal(r('P.soulshards'),6);
r('release();next();P.depth=5;expedition();start();finish(true)');assert.equal(r('P.pending.report.shards'),0);assert.equal(r('P.soulshards'),6);
r('release();next();P.daily.wins=10;let m=P.money;quest("wins",0,999999)');assert.equal(r('P.money-m'),45);assert.equal(r('quest("wins")'),false);
r('let money=P.money;P.owned[0].x=0;P.owned[0].bond=0;train(0)');assert.equal(r('money-P.money'),60);assert.equal(r('P.owned[0].x'),35);assert.equal(r('P.owned[0].bond'),1);
// First crest award and pending old reward promise both survive reload; replay does not grant another crest bonus.
s=session(null,true);r=s.run;r('startRealm(0);realmActive().step=2;chooseWaypoint("boss");start();finish(true)');
let pending=save(s);assert.equal(pending.pending.report.realmShardBonus,2);assert.equal(pending.pending.report.realmBonus,115);
s=session(pending,true);r=s.run;r('go("Hunt");release();next()');assert.equal(r('P.soulshards'),5);assert.equal(r('P.realms.last.shards'),2);
r('startRealm(0);realmActive().step=2;chooseWaypoint("boss");start();finish(true);release();next()');assert.equal(r('P.soulshards'),5);assert.equal(r('P.realms.last.shards'),0);
delete pending.economyVersion;delete pending.soulshards;pending.pending.report.realmBonus=185;delete pending.pending.report.realmShardBonus;
s=session(pending,true);r=s.run;let bank=r('P.money');r('go("Hunt");release();next()');assert.equal(r('P.money'),bank+185);
console.log('PASS: legacy payment and timer migration, capped hourly storage at all 5 levels, dual-currency breeding, six stat tiers, cooldown reset and confirmation, daily/milestone currency, receipt/reload idempotency, quest and training costs, first-crest and legacy pending rewards.');
