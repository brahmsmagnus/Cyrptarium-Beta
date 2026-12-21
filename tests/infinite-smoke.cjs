/* Exhaustive registry, breeding and battle regression checks; Node VM, not mobile rendering. */
const assert=require('node:assert/strict'),fs=require('node:fs');
const {session}=require('./living-smoke.cjs');
let s=session(null,true), run=x=>s.run(x), J=x=>JSON.parse(run('JSON.stringify('+x+')')),saved=()=>JSON.parse(s.saved.get('cryptarium-beta-standalone'));
assert.equal(run('BASE_COUNT'),28);assert.equal(run('HYBRID_COUNT'),378);assert.equal(run('D.length'),407);assert.equal(run('new Set(D.map(d=>d.name)).size'),407);
assert.equal(run('new Set(hybridSpecies.map(d=>d.id)).size'),378);assert.equal(run('new Set(signatures.map(s=>s[0])).size'),407);
assert.equal(run('hybridSpecies.every(d=>hybridId(...d.parents)===d.id&&hybridId(d.parents[1],d.parents[0])===d.id)'),true);
assert.equal(run('hybridSpecies.every(d=>d.parents.length===2&&d.parents[0]<d.parents[1]&&d.parents[1]<28)'),true);
assert.equal(run('hybridSpecies.filter(d=>hybridArtReady(d.id)).length'),51);
for(const d of J('hybridSpecies.filter(d=>hybridArtReady(d.id))'))for(let m=0;m<3;m++){
 const f=run('spritePath('+d.id+','+m+')');let b=fs.readFileSync(f);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
}
const legacy=saved();s=session(legacy,true);assert.deepEqual(saved(),legacy);
run("go('Hybrids')");assert.match(s.elements.view.innerHTML,/0 \/ 378/);assert.match(s.elements.view.innerHTML,/3<\/b><small>Recipes available/);assert.doesNotMatch(s.elements.view.innerHTML,/Mothfoot/);assert.match(s.elements.view.innerHTML,/hybrid-silhouette/);
run('setHybridFilter("illustrated")');assert.match(s.elements.view.innerHTML,/51 recipes/);run('setHybridParent(0)');assert.match(s.elements.view.innerHTML,/6 recipes/);run('setHybridFilter("all");setHybridParent(-1);setHybridPage(100)');assert.equal(run('hybridPage'),15);
run('prepareHybrid(hybridId(0,1))');assert.equal(run('tab'),'Sanctuary');assert.match(s.elements.view.innerHTML,/Expected offspring/);assert.match(s.elements.view.innerHTML,/Mothfoot/);
run("go('Home');P.money=100000;P.soulshards=800;D.slice(0,28).forEach(d=>{if(!P.owned[d.id])addIndividual(d.id,{l:1,x:0,m:0,e:-1,trait:0,genes:[100,100],extraGenes:[100,100,100,100]})});let price=P.money");
let pairCount=0,locked=0;
// Check all recipes, including locked pairings, in alternating parent order.
for(let a=0;a<28;a++)for(let b=a+1;b<28;b++){
 const [x,y]=(pairCount+locked)%2?[a,b]:[b,a];
 if(!run('hybridArtReady(hybridId('+x+','+y+'))')){
  const before=run('JSON.stringify([P.money,P.soulshards,P.eggs,P.hybridPreviews])');
  assert.equal(run('breed(P.owned['+x+'].uid,P.owned['+y+'].uid)'),false);
  assert.equal(run('JSON.stringify([P.money,P.soulshards,P.eggs,P.hybridPreviews])'),before);
  locked++;continue;
 }
 run('breed(P.owned['+x+'].uid,P.owned['+y+'].uid)');
 assert.equal(run('P.eggs.length'),1,'egg '+a+':'+b);
 assert.equal(run('P.eggs[0].i'),run('hybridId('+a+','+b+')'));
 if(pairCount===0){run('hatch(0)');assert.equal(run('P.eggs.length'),1,'no early hatch')}
 run('P.eggs[0].ready=Date.now()-1;hatch(0)');
 assert.equal(run('P.eggs.length'),0);
 assert(run('!!P.owned[hybridId('+a+','+b+')]'));
 pairCount++;
}
assert.equal(locked,327);assert.equal(pairCount,51);assert.equal(run('hybridCount()'),51);assert.equal(run('speciesCount()'),28);assert.equal(run('P.money'),run('price-51*200'));
let prior=saved();s=session(prior,true);assert.deepEqual(saved(),prior);
run('go("Hybrids");setHybridFilter("owned");setHybridParent(0)');assert.match(s.elements.view.innerHTML,/6 recipes/);assert.match(s.elements.view.innerHTML,/Train · ◈60/);assert.doesNotMatch(s.elements.view.innerHTML,/development-ribbon/);
run('setHybridFilter("all");setHybridPage(0)');assert.match(s.elements.view.innerHTML,/In development/);
run('addIndividual(hybridId(0,4),{l:1,x:0,m:0,e:-1,trait:0,genes:[100,100]});save()');
s=session(saved(),true);assert(run('!!P.owned[hybridId(0,4)]'));assert(run('card(hybridId(0,4)).includes("In development")'));
assert.equal(run('compatibility(roster().find(v=>v.i===28),roster().find(v=>v.i===29)).ok'),false);
assert.equal(run('compatibility(roster().find(v=>v.i===28),roster().find(v=>v.i===0)).ok'),false);
run('addIndividual(0,{l:1,x:0,m:0,e:-1,trait:0,genes:[100,100]});let pure=P.reserve[0][0];breed(P.owned[0].uid,pure.uid)');assert.equal(run('P.eggs[0].i'),0);run('P.eggs[0].ready=Date.now()-1;hatch(0)');
run('let hybrid=hybridId(0,5);addIndividual(hybrid,{l:1,x:0,m:0,e:-1,trait:0,genes:[100,100]});let pureH=P.reserve[hybrid][0];breed(P.owned[hybrid].uid,pureH.uid)');assert.equal(run('P.eggs[0].i'),run('hybrid'));run('P.eggs[0].ready=Date.now()-1;hatch(0)');
// Dual origin counts once per origin and once for same-origin hybrids.
let a=run('hybridId(0,5)'),b=run('hybridId(0,1)');assert.deepEqual(J('synergyCounts([{i:'+a+'},{i:'+b+'}],"origin")'),{Cryptid:2,Spectral:1});
run('P.team=[{i:'+a+',r:4,c:3},{i:'+b+',r:5,c:3}];setup(false);go("Hunt")');assert.match(s.elements.view.innerHTML,/Cryptid 2/);assert.match(s.elements.view.innerHTML,/Spectral 1/);assert(s.draws.length>0);
run('let h=make(hybridId(0,1),4,3,0,false),enemy=make(3,3,3,1,false);units=[h,enemy];round=1;h.energy=100');assert.equal(run('castAbility(h,[enemy],[h])'),true);assert.equal(run('h.casts'),1);run('enemy.hp=enemy.max;h.energy=100');assert.equal(run('castAbility(h,[enemy],[h])'),true);assert.equal(run('h.casts'),2);
assert(run('units.every(u=>Number.isFinite(u.hp)&&u.hp>=0&&u.hp<=u.max)'));
// Every hybrid's two parental signatures must execute without invalid state.
for(let i=28;i<406;i++){
 if(!run("P.owned["+i+"]"))run("addIndividual("+i+",{l:1,x:0,m:0,e:-1,trait:0,genes:[100,100]})"); // simulate legacy collections
 run('round=1;units=[make('+i+',4,3,0,false),make(0,4,2,0,false),make(3,3,3,1,false),make(8,3,2,1,false)];units[0].energy=100;units[0].hp*=.7;units[1].hp*=.55;Math.random=()=>.9');
 assert.equal(run('castAbility(units[0],units.slice(2),units.slice(0,2))'),true,'first cast '+i);
 run('units.slice(2).forEach(v=>v.hp=v.max);units[0].energy=100');
 assert.equal(run('castAbility(units[0],units.slice(2),units.slice(0,2))'),true,'second cast '+i);
 assert(run('units.every(u=>Number.isFinite(u.hp)&&u.hp>=0&&u.hp<=u.max&&u.energy>=0&&u.energy<=100)'), 'invalid battle state '+i);
}
run('let ev=hybridId(0,1);P.owned[ev].l=6;manifest(ev);manifest(ev);go("Hybrids");setHybridFilter("owned");setHybridParent(0)');assert.match(s.elements.view.innerHTML,/assets\/hybrids\/00-2.webp/);
run('endless=true;setup(false)');assert(run('units.filter(u=>u.team).every(u=>u.i<28)'));
console.log('PASS: 51 breeding paths and 327 blocked recipes, 407 unique names (including the Fabled), 153 hybrid form assets, legacy and hybrid save roundtrips, pure-species reproduction, higher-gen restrictions, journal filters, dual origins, 756 valid hybrid signature casts, evolution, hatch-only wild pools.');
