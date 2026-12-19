/* Run with Node; uses the same dependency-free DOM and canvas stubs as living-smoke. */
const assert=require('node:assert/strict');
const {session}=require('./living-smoke.cjs');
const s=session(null,true), run=s.run, json=expr=>JSON.parse(run(`JSON.stringify(${expr})`));
const getSave=()=>JSON.parse(s.saved.get('cryptarium-beta-standalone'));
assert.equal(run('signatures.slice(0,BASE_COUNT).length'),28);assert.equal(run('new Set(signatures.slice(0,BASE_COUNT).map(s=>s[0])).size'),28);assert.equal(run('tacticalStats.slice(0,BASE_COUNT).length'),28);
assert.equal(run('D.every(d=>originRules[d.origin]&&roleRules[d.role])'),true);
assert.equal(run('units.filter(u=>!u.team).every(u=>u.dodge>=tacticalStats[u.i][4]+13)'),true);
assert.match(run('synergyPanel()'),/Cryptid 3/);assert.match(run('synergyPanel()'),/13 dodge/);
run("go('Hunt')");assert.match(s.elements.view.innerHTML,/Earthshaker/);assert.match(s.elements.view.innerHTML,/Formation synergies/);
run("let priorWeather=weather;changed()");assert.equal(run('weather===priorWeather'),true);
run("D.slice(0,BASE_COUNT).forEach(d=>{if(!P.owned[d.id])addIndividual(d.id,{l:1,x:0,m:0,e:-1,trait:0,genes:[100,100]})});go('Bestiary')");
for(const title of json('signatures.slice(0,BASE_COUNT).map(s=>s[0])'))assert(s.elements.view.innerHTML.includes(title),title);
// Exercise all 28 signatures individually with valid targets and injured allies; no NaN or invalid health/mana.
for(let i=0;i<28;i++){
 run(`round=1;units=[make(${i},4,3,0,false),make(0,4,2,0,false),make(3,3,3,1,false),make(8,3,2,1,false),make(2,4,4,1,false)];units[0].energy=100;units[0].hp*=.6;units[1].hp*=.55;units[2].energy=75;units[3].energy=25;Math.random=()=>.9`);
 assert.equal(run('castAbility(units[0],units.slice(2),units.slice(0,2))'),true,`ability ${i}`);
 assert.equal(run('units[0].casts'),1);assert.equal(run('units[0].energy<=100'),true);assert(run('units.every(u=>Number.isFinite(u.hp)&&u.hp>=0&&u.hp<=u.max&&u.energy>=0&&u.energy<=100)'),`invalid state ${i}`);
}
// Defenses, dodge, crit and status behavior.
run('round=1;units=[make(0,4,3,0,false),make(8,3,3,1,false)];let u=units[0],v=units[1];u.crit=0;v.dodge=0;v.armor=30;v.resist=60;let hp=v.hp');
assert(Math.abs(run('hurt(v,100,false,u,"physical")')-100/1.3)<.01);
run('v.hp=hp;v.dodge=100;Math.random=()=>0');assert.equal(run('hurt(v,100,true,u)'),0);
run('v.hp=hp;v.dodge=0;u.crit=100;Math.random=()=>0');assert(Math.abs(run('hurt(v,100,true,u)')-150/1.3)<.01);
run('v.hp=hp;condition(v,"poison",3,10,u);condition(v,"burn",3,10,u);condition(v,"bleed",3,10,u);round=2;beginRound(v)');assert(run('v.hp<hp'));
run('condition(v,"healblock",2);let blockedHP=v.hp;heal(v,100,u)');assert.equal(run('v.hp===blockedHP'),true);
run('round=10;beginRound(v);heal(v,20,u)');assert(run('v.hp>blockedHP'));assert.equal(run('Object.keys(v.conditions).length'),0);
run('round=11;v.hp=v.max;shield(v,100,v);let shieldHP=v.hp;hurt(v,25,false,u)');assert.equal(run('v.hp===shieldHP'),true);assert(run('v.shield<100'));
run('round=20;v.minLiving=.19;v.bound=true');assert.deepEqual(json('captureInfo(v)'),{weakness:15,condition:5});
// An old, unresolved pending encounter still has its original rarity odds, without retroactively granting bonuses.
run("P.pending={ids:[4,14,7],area:0,replay:false,result:null};phase='win';choice=14;seal=0;go('Hunt')");assert.equal(run('captureOdds(14).chance'),12);
run('P.pending.capture={14:{weakness:15,condition:5},7:{weakness:10,condition:0}};P.money=100;go("Shop");buyAid(12);go("Hunt");choose(14);selectTrap(12)');assert.equal(run('captureOdds(14).chance'),50);assert.equal(run('captureOdds(7,22).chance'),66);assert.equal(run('captureOdds(4,22).chance'),63);
assert.equal(run('captureOdds(0,30).chance'),95); // cap
assert.equal(getSave().pending.trap,12);assert.equal(getSave().pending.selected,14);
run('P.money=0;P.captureAids[12]=0;bindCreature()');assert.equal(run('P.pending.result'),null);
run('P.money=100;P.captureAids[12]=1;Math.random=()=>0;bindCreature()');assert.equal(run('P.pending.result'), 'success');assert.equal(run('P.money'),100);assert.equal(run('aidQuantity(12)'),0);assert.equal(run('P.pending.finalChance'),50);const n=run('roster().length');run('bindCreature()');assert.equal(run('roster().length'),n);assert.equal(run('P.money'),100);
const reload=session(getSave(),true);reload.run("go('Hunt')");assert.match(reload.elements.reward.innerHTML,/Creature bonded/);assert.match(reload.elements.reward.innerHTML,/Binding chance: 50%/);
console.log('PASS: 28 unique ability executions, stats, origin/role synergies, DOT, armor/resist, dodge/crit, shields, healing block, capture math, trap affordability, one attempt and save round trip.');
