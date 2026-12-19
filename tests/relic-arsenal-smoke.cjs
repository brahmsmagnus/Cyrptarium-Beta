/* v0.19 relic definitions, per-individual inventory transfer, real passive mechanics,
 * compact battlefield paint and touch hit testing. Stub browser; no DOM layout claims. */
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
let s=session(null,true),run=s.run;
const json=expr=>JSON.parse(run('JSON.stringify('+expr+')'));
const save=()=>JSON.parse(s.saved.get('cryptarium-beta-standalone'));
const near=(v,w)=>assert(Math.abs(v-w)<1e-7,`${v} ≈ ${w}`);
const defs=json('relics');assert.equal(defs.length,9);
assert.deepEqual(defs.slice(0,5).map(r=>[r.name,r.cost]),[['Cursed Fang',100],['Silver Talisman',120],['Witch’s Lantern',140],['Moonstone',130],['Philosopher’s Stone',180]]);
assert.equal(new Set(defs.map(r=>r.rarity)).size,5);
const hashes=new Set();for(let i=0;i<9;i++){const file=run('relicPath('+i+')'),bytes=fs.readFileSync(file);assert.equal(bytes.toString('ascii',8,12),'WEBP');hashes.add(crypto.createHash('sha256').update(bytes).digest('hex'))};assert.equal(hashes.size,9);
run("go('Relics')");assert.equal((s.elements.view.innerHTML.match(/class="relic-card"/g)||[]).length,9);assert.match(s.elements.view.innerHTML,/Legendary/);assert.match(s.elements.view.innerHTML,/Unlock at stage 13/);assert.match(s.elements.nav.innerHTML,/nav-active[^>]*data-destination="bestiary"/);
run("setRelicFilter('owned')");assert.match(s.elements.view.innerHTML,/No relics owned yet/);run("setRelicFilter('all');go('Sanctuary')");assert.match(s.elements.view.innerHTML,/id="relic-section"/);
run('P.money=1000');const money=run('P.money');assert.equal(run('buy(8)'),false);assert.equal(run('buy(-1)'),false);assert.equal(run('buy(0)'),true);assert.equal(run('P.money'),money-100);assert.equal(run('buy(0)'),false);
run('P.stage=13');assert.equal(run('buy(8)'),true);assert.equal(run('buy(1)'),true);
run('addIndividual(0,{l:4,x:20,m:1,e:-1,trait:0,genes:[100,100]});P.owned[0].e=0;P.owned[1].e=1;go("Collection")');
const uid0=run('P.owned[0].uid'),uid1=run('P.owned[1].uid'),reserve=run('P.reserve[0][0].uid');
const snapshot=save();
run('openRelicEquip('+reserve+')');assert.equal(s.elements['relic-dialog'].open,true);assert.match(s.elements['relic-dialog-content'].innerHTML,/Cursed Fang/);assert.match(s.elements['relic-dialog-content'].innerHTML,/Move relic/);
run('prepareRelicEquip('+reserve+',0)');assert.match(s.elements['relic-dialog-content'].innerHTML,/This moves the relic from/);assert.match(s.elements['relic-dialog-content'].innerHTML,/ATK/);assert.deepEqual(save(),snapshot);
assert.equal(run('confirmRelicEquip('+reserve+',0)'),true);assert.equal(run('P.reserve[0][0].e'),0);assert.equal(run('P.owned[0].e'),-1);assert.equal(run('P.owned[1].e'),1);assert.deepEqual(json('P.relics'),snapshot.relics);
run('openRelicAssign(0)');assert.match(s.elements['relic-dialog-content'].innerHTML,/Reserve/);run('prepareRelicEquip('+uid1+',0)');assert.match(s.elements['relic-dialog-content'].innerHTML,/Silver Talisman returns/);run('confirmRelicEquip('+uid1+',0)');assert.equal(run('P.owned[1].e'),0);assert.equal(run('P.reserve[0][0].e'),-1);assert.equal(run('relicOwner(1)'),null);
run('openRelicEquip('+uid1+');prepareRelicEquip('+uid1+',-1);confirmRelicEquip('+uid1+',-1)');assert.equal(run('P.owned[1].e'),-1);assert.deepEqual(json('P.relics'),snapshot.relics);
run('equipIndividual('+uid0+',0);equipIndividual('+reserve+',8);activate(0,'+reserve+')');assert.equal(run('P.owned[0].uid'),reserve);assert.equal(run('P.owned[0].e'),8);assert.equal(run('P.reserve[0][0].e'),0);
run('go("Hunt")');assert.match(s.elements.view.innerHTML,/Starfall Prism/);assert.match(s.elements.view.innerHTML,/relic-slot-compact/);
const legacy=save();s=session(legacy,true);run=s.run;assert.deepEqual(save(),legacy);assert.equal(run('P.owned[0].e'),8);assert.equal(run('P.reserve[0][0].e'),0);
run('phase="fight"');assert.equal(run('equipIndividual('+uid0+',8)'),false);assert.equal(run('buy(5)'),false);run('phase="prep";P.pending={ids:[0],result:null}');assert.equal(run('equipIndividual('+uid0+',8)'),false);assert.equal(run('buy(5)'),false);run('P.pending=null');
/* Stat bonuses are derived in the same combatStats path used by cards AND actual units. */
run('let testO={l:1,m:0,e:-1,trait:0,genes:[100,100],extraGenes:[100,100,100,100]},base=combatStats(0,testO);let statFor=j=>combatStats(0,{...testO,e:j});');
near(run('statFor(0).atk/base.atk'),1.2);
near(run('statFor(1).max/base.max'),1.25);assert.equal(run('statFor(1).armor-base.armor'),6);
near(run('statFor(2).abilityPower/base.abilityPower'),1.08);
assert.equal(run('statFor(3).crit-base.crit'),5);
assert.equal(run('statFor(4).resist-base.resist'),10);
near(run('statFor(5).max/base.max'),1.12);assert.equal(run('statFor(5).armor-base.armor'),10);
near(run('statFor(6).as/base.as'),1.08);assert.equal(run('statFor(6).dodge-base.dodge'),5);
near(run('statFor(7).max/base.max'),1.1);assert.equal(run('statFor(7).armor-base.armor'),10);
near(run('statFor(8).abilityPower/base.abilityPower'),1.12);assert.equal(run('statFor(8).resist-base.resist'),8);
/* Test the actual action loop for old bonus effects. */
run('let attacker,victim;function oneAttack(id){P.owned[0].e=id;round=0;phase="fight";units=[make(0,4,3,0,false),make(3,3,3,1,false)];[attacker,victim]=units;attacker.atk=10;attacker.as=1;attacker.energy=0;attacker.tempo=0;attacker.crit=0;victim.armor=0;victim.resist=0;victim.dodge=0;victim.hp=victim.max=100;victim.energy=0;victim.as=.4;victim.tempo=0;Math.random=()=>.99;tick();return [attacker.energy,100-victim.hp]}');
assert.deepEqual(json('oneAttack(-1)'),[24,10]);assert.deepEqual(json('oneAttack(2)'),[36,10]);assert.deepEqual(json('oneAttack(3)'),[24,12.5]);
run('P.owned[0].e=4;let u=make(0,4,3,0,false),v=make(3,3,3,1,false);units=[u,v];u.hp=u.max*.5;u.healPower=1;round=1;beginRound(u)');near(run('u.hp/u.max'),.53);
run('condition(u,"healblock",2,1,v);round=2;beginRound(u)');near(run('u.hp/u.max'),.53);
/* New procs trigger once per battle, with no extra RNG. */
run('P.owned[0].e=6;u=make(0,4,3,0,false);u.dodge=100;u.energy=0;Math.random=()=>0;hurt(u,10,true,v);hurt(u,10,true,v)');assert.equal(run('u.energy'),20);assert.equal(run('u.relicTriggered'),true);
run('P.owned[0].e=7;u=make(0,4,3,0,false);u.max=100;u.hp=50;u.healPower=2;round=2;hurt(u,15,false,v,"true")');assert.equal(run('u.hp'),35);assert.equal(run('u.shield'),18);assert.equal(run('u.shieldUntil'),5);run('round=6;beginRound(u);hurt(u,3,false,v,"true")');assert.equal(run('u.shield'),0);assert.equal(run('u.relicTriggered'),true);
run('u=make(0,4,3,0,false);u.hp=3;hurt(u,1000,false,v,"true")');assert.equal(run('u.hp'),0);assert.equal(run('u.relicTriggered'),false);
run('P.owned[0].e=8;u=make(0,4,3,0,false);v=make(3,3,3,1,false);units=[u,v];v.max=v.hp=10000;u.energy=100;round=1;castAbility(u,[v],[u])');assert.equal(run('u.energy'),30);run('u.energy=100;castAbility(u,[v],[u])');assert.equal(run('u.energy'),0);assert.equal(run('u.relicTriggered'),true);assert.equal(run('make(0,4,3,0,false).relicTriggered'),false);
/* Actual canvas paint and hit targets follow the same compact layout, including variants. */
run('phase="prep";P.owned[0].e=8;P.owned[0].variant="gilded";setup(false);go("Hunt");draw()');
assert(s.draws.some(a=>a[0].asset==='assets/relics/08.webp'),'equipped relic icon drawn');
assert(run('fieldRelicTargets.some(t=>t.u.i===0&&t.u.team===0)'));
assert(run('cells.every(p=>[0,1,2].every(m=>[-1,8].every(e=>["natural","bloodmoon"].every(variant=>{const q=unitBarLayout({m,e,variant},p);return q.bar<44*q.k&&q.badgeWidth<20*q.k+3&&q.barX>=0&&q.tierX+q.badgeWidth<=BOARD_W&&q.top>=8&&(e<0||q.iconX>=0&&q.iconY>=0&&q.iconX+q.iconSize<=BOARD_W)&&(!q.variantW||q.variantX+q.variantW<=BOARD_W)}))))'));
run('start();draw();let target=fieldRelicTargets.find(t=>t.u.i===0&&!t.u.team),rect=$("board").getBoundingClientRect();place({clientX:(target.x+target.size/2)*rect.width/BOARD_W+rect.left,clientY:(target.y+target.size/2)*rect.height/BOARD_H+rect.top})');
assert.equal(s.elements['relic-dialog'].open,true);assert.match(s.elements['relic-dialog-content'].innerHTML,/Astral Echo/);assert.match(s.elements['relic-dialog-content'].innerHTML,/30 mana/);assert.equal(run('phase'),'fight');assert.equal(run('round'),0);
assert.match(s.elements['combat-hud'].innerHTML,/Inspect Starfall Prism on Bigfoot/);
assert.equal(run('relicTargetAt(target.x+target.size/2,target.y+target.size/2,390,309).u.e'),8);run('target.u.hp=0;closeRelicDialog()');assert.equal(run('relicTargetAt(target.x+target.size/2,target.y+target.size/2,390,309)?.u===target.u'),false);
console.log('PASS: 9 unique icons, 5 rarity tiers, legacy IDs/prices and saves, stage gates, one-copy UID equip/transfer/unequip, all stat bonuses and six actual passive effects, once-per-battle resets, compact icon rendering and live tap inspection.');
