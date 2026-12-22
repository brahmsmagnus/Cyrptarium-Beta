/* v0.31: origin diets, rare food loot, daily limits, persistent receipts and no-save preview. */
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
let s=session(),fresh=s.saved.get('cryptarium-beta-standalone'),run=x=>s.run(x),json=x=>JSON.parse(run('JSON.stringify('+x+')'));
assert.equal(run('FOODS.length'),18);
assert.equal(run('FOOD_DAILY_LIMIT'),2);
const foods=json('FOODS'),hashes=new Set();
for(const f of foods){
 assert(f.id&&f.name&&f.desc&&f.types.length&&[0,1,2,3].includes(f.rarity));
 const sprite=run(`mealSprite(foodDef("${f.id}"))`);assert.match(sprite,/<path/);if([0,3].includes(f.rarity)){hashes.add(sprite);continue;}
 const b=fs.readFileSync('assets/care/food/'+f.id+'.webp');
 assert.equal(b.toString('ascii',8,12),'WEBP');assert(b.length<50000);
 hashes.add(crypto.createHash('sha256').update(b).digest('hex'));
}
assert.equal(hashes.size,18);
for(const key of ['woodland','spirit','lagoon','temple']){
 const b=fs.readFileSync('assets/care/enclosures/'+key+'.webp');assert.equal(b.toString('ascii',8,12),'WEBP');assert(b.length<150000);hashes.add(crypto.createHash('sha256').update(b).digest('hex'));
}
assert.equal(hashes.size,22);
assert(run('D.every(d=>FOODS.some(f=>foodFits(d.id,f)))'),'every original, hybrid and Fabled has valid food');
assert(run('D.every(d=>FOODS.every(f=>foodFits(d.id,f)===originsOf(d).some(t=>f.types.includes(t))))'));
const hybrid=run("hybridId(0,8)");assert(run(`foodFits(${hybrid},foodDef('wildberry'))&&foodFits(${hybrid},foodDef('tidal-roe'))&&!foodFits(${hybrid},foodDef('cinderpod'))`));
assert(run("foodFits(WENDIGO_ID,foodDef('wildberry'))&&!foodFits(WENDIGO_ID,foodDef('tidal-roe'))"));
run("go('Sanctuary')");assert.equal(s.saved.get('cryptarium-beta-standalone'),fresh,'reading care neither creates food nor migrates saves');
assert.match(s.elements.view.innerHTML,/care-enclosure care-woodland/);
assert.match(s.elements.view.innerHTML,/care-creature-walker/);
assert.match(s.elements.view.innerHTML,/Wildwood Forage/);
assert.match(s.elements.view.innerHTML,/Other foods/);
assert.match(s.elements.view.innerHTML,/Wrong type/);
assert.equal(run("feedCreature(careChoice,'wildberry')"),false,'no stock');
run("awardFood('wildberry',4);awardFood('heartroot-honey',2);awardFood('tidal-roe',2);render()");
let uid=run('careChoice'),bond=run('bondOf(P.owned[0])');
assert.equal(run(`feedCreature(${uid},'tidal-roe')`),false);assert.equal(run("foodQuantity('tidal-roe')"),2);
assert.equal(run("feedCreature(123456789,'wildberry')"),false);
assert.equal(run(`feedCreature(${uid},'unknown')`),false);
assert.equal(run(`feedCreature(${uid},'wildberry')`),true);
assert.equal(run('bondOf(P.owned[0])'),bond+4);
assert.equal(run('fedToday(P.owned[0])'),1);assert.equal(run("foodQuantity('wildberry')"),3);
assert.match(s.elements.view.innerHTML,/care-feeding/);assert.match(s.elements.view.innerHTML,/care-meal/);assert.match(s.elements.view.innerHTML,/\+4 bond!/);
assert.equal(run(`feedCreature(${uid},'heartroot-honey')`),true);assert.equal(run('bondOf(P.owned[0])'),bond+11);
assert.equal(run(`feedCreature(${uid},'wildberry')`),false);assert.equal(run("foodQuantity('wildberry')"),3);
assert.match(s.elements.view.innerHTML,/2\/2 servings today/);
run(`care(${uid});resetCare(${uid})`);assert.equal(run('fedToday(P.owned[0])'),2,'ritual reset cannot reset servings');
const saved=JSON.parse(s.saved.get('cryptarium-beta-standalone'));s=session(saved);run=x=>s.run(x);json=x=>JSON.parse(run('JSON.stringify('+x+')'));
assert.equal(run('fedToday(P.owned[0])'),2);assert.equal(run(`feedCreature(${uid},'wildberry')`),false);
run("P.owned[0].fedOn='previous day';go('Sanctuary')");assert.equal(run('fedToday(P.owned[0])'),0);
assert.equal(run(`feedCreature(${uid},'wildberry')`),true);
assert.equal(run('fedToday(P.owned[0])'),1);
const other=run('P.owned[1].uid');assert.equal(run(`feedCreature(${other},'wildberry')`),true,'separate limit for each unique creature');
run('phase="fight"');assert.equal(run(`feedCreature(${uid},'wildberry')`),false);
run('phase="prep";P.pending={ids:[0]}');assert.equal(run(`feedCreature(${uid},'wildberry')`),false);
run('P.pending=null;P.owned[0].bond=BOND_MAX');assert.equal(run(`feedCreature(${uid},'wildberry')`),false);
// Drop boundaries and type pools, including elite, secret, boss and endless expeditions.
run("P.foods={}");
assert.equal(run("foodDropChance({win:true},null)"),.12);
assert.equal(run("foodDropChance({win:true},{kind:'normal'})"),.20);
assert.equal(run("foodDropChance({win:true},{kind:'elite'})"),.24);
assert.equal(run("foodDropChance({win:true},{kind:'secret'})"),.24);
assert.equal(run("foodDropChance({win:true},{kind:'boss'})"),.30);
assert.equal(run("foodDropChance({win:true,endless:true},null)"),.17);
assert.equal(run("rollFoodDrop([0],{win:true},null,.12,0,0)"),null);
assert.equal(run("rollFoodDrop([0],{win:false},null,0,0,0)"),null);
assert.equal(run("rollFoodDrop([0],{win:true},null,.119,.99,0).id"),'wildberry');
assert.equal(run("rollFoodDrop([0],{win:true},null,.119,.01,0).id"),'heartroot-honey');
assert.equal(run("rollFoodDrop([8],{win:true},{kind:'boss'},.29,.99,0).id"),'tidal-roe');
assert.equal(run("rollFoodDrop([8],{win:true},{kind:'boss'},.30,0,0)"),null);
// Real finish(true) commits loot together with the pending receipt. No extra claim/reload award.
function winLoot(expedition){
 s=session();run=x=>s.run(x);json=x=>JSON.parse(run('JSON.stringify('+x+')'));
 if(expedition)run("startRealm(0);chooseWaypoint('trail')");else run("go('Hunt');setup()");
 run(`(()=>{const r=battleSnapshot(true),enc=realmEncounter(),ids=captureCandidates(units.filter(u=>u.team)).map(u=>u.i);
  for(let w=1;w<1000;w++){const key=['provisions',w,P.stage,r.area,r.depth??0,r.mode,realmActive()?.id??0,realmActive()?.step??0],roll=n=>realmHash(...key,n)/4294967296;
   if(rollFoodDrop(ids,r,enc,roll('drop'),roll('rarity'),roll('choice'))){P.wins=w-1;break}}
  phase='fight';finish(true)})()`);
 const drop=json('P.pending.report.foodDrop');assert(drop&&drop.quantity===1);
 assert.equal(run(`foodQuantity('${drop.id}')`),1);
 assert.match(run('victoryPanel(P.pending)'),/food-reward/);
 assert(run(`P.pending.ids.some(i=>foodFits(i,foodDef('${drop.id}')))`));
 const after=JSON.parse(s.saved.get('cryptarium-beta-standalone'));assert.equal(after.foods[drop.id],1);
 run('finish(true)');assert.equal(run(`foodQuantity('${drop.id}')`),1);
 s=session(after);run=x=>s.run(x);assert.equal(run(`foodQuantity('${drop.id}')`),1);
 assert.match(run('victoryPanel(P.pending)'),/food-reward/);
 run('release();next()');assert.equal(run(`foodQuantity('${drop.id}')`),1);
}
winLoot(false);winLoot(true);
s=session();run=x=>s.run(x);run("go('Hunt');phase='fight';finish(false)");assert.equal(run('P.foods'),undefined);assert(!run('P.defeatReport.foodDrop'));
// Preview has all foods and representative creatures but never changes real progress/preferences.
const p=session(JSON.parse(fresh),false,null,'care',{'cryptarium-beta-habitat-motion':'paused'});
assert.equal(p.run('tab'),'Sanctuary');assert.match(p.elements['preview-notice'].innerHTML,/Creature care test preview/);assert(p.run('FOODS.every(f=>foodQuantity(f.id)===5)'));
assert(p.run('new Set(roster().map(v=>D[v.i].origin)).size')>=9);
for(const key of ['woodland','spirit','lagoon','temple']){
 p.run(`chooseCare(roster().find(v=>careEnclosureKey(v.i)==='${key}').o.uid)`);
 assert.match(p.elements.view.innerHTML,new RegExp('care-enclosure care-'+key+' habitat-static'));
}
p.run("chooseCare(P.owned[0].uid);feedCreature(careChoice,'wildberry')");
assert.match(p.elements.view.innerHTML,/care-feed-notice/);assert.doesNotMatch(p.elements.view.innerHTML,/id="care-feed-animation"/);
p.run("setHabitatMotion('full');feedCreature(careChoice,'wildberry')");
assert.match(p.elements.view.innerHTML,/id="care-feed-animation"/);
assert.equal(p.saved.get('cryptarium-beta-standalone'),fresh);assert.equal(p.saved.get('cryptarium-beta-habitat-motion'),'paused');
assert.match(fs.readFileSync('index.html','utf8'),/care\.css\?v=060meals/);
const css=fs.readFileSync('care.css','utf8');for(const k of ['careWander','careFeedApproach','careEat','careMeal','careHeart','careGain'])assert(css.includes('@keyframes '+k));
assert.match(css,/habitat-static[^\n]+animation-play-state:paused!important/);
console.log('PASS: 18 foods and 4 enclosures, exact origin compatibility (all hybrids and Fabled), per-specimen daily limits, feeding animation/paused mode, loot odds and actual hunt/expedition receipts, loss/reload/idempotence, safe preview and legacy saves.');
s=session();
run("P.owned[0].bond=BOND_MAX;awardFood('elder-heart',8);go('Sanctuary')");
const beforeMeal=json('combatStats(0,P.owned[0])');
assert.equal(run("rollFoodDrop([0],{win:true},null,0,.005,0).id"),'elder-heart');
assert.equal(run("rollFoodDrop([0],{win:true},null,0,.3,0).id"),'moss-cap');
assert(run("feedCreature(P.owned[0].uid,'elder-heart')"));
assert.match(s.elements.view.innerHTML,/care-meal"><svg/);
s=session(JSON.parse(s.saved.get('cryptarium-beta-standalone')));
assert.equal(run('combatStats(0,P.owned[0]).max'),beforeMeal.max+10);
assert.equal(run('combatStats(0,P.owned[0]).atk'),beforeMeal.atk+1);
for(let n=0;n<4;n++)assert(run("P.owned[0].fedOn='yesterday';feedCreature(P.owned[0].uid,'elder-heart')"));
assert.equal(run("P.owned[0].fedOn='yesterday';feedCreature(P.owned[0].uid,'elder-heart')"),false);
assert.equal(run("foodQuantity('elder-heart')"),3);
console.log('PASS: meal sprites, loot, persistent bonuses, max bond and caps');
