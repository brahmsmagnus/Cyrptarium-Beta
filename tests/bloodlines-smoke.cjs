/* Node VM regression test (not real browser rendering). */
const assert=require('node:assert/strict'),fs=require('node:fs');
const {session}=require('./living-smoke.cjs');
let s=session(null,true),run=x=>s.run(x),J=x=>JSON.parse(run('JSON.stringify('+x+')')),saved=()=>JSON.parse(s.saved.get('cryptarium-beta-standalone'));
const legacy=saved();
assert.deepEqual(J('genomeOf(P.owned[0]).slice(2)'),[100,100,100,100]);assert.equal(run('bondOf(P.owned[0])'),0);
for(let i=0;i<28;i++)for(let m=1;m<=2;m++){const p=run('spritePath('+i+','+m+')');const b=fs.readFileSync(p);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.notDeepEqual(b,fs.readFileSync(run('spritePath('+i+',0)')))}
run('P.owned[0].trait=0;P.owned[0].genes=[100,100];let base=combatStats(0,P.owned[0]);P.owned[0].extraGenes=[120,110,115,120];P.owned[0].passive="focus";P.owned[0].bond=100;let buff=combatStats(0,P.owned[0])');
for(const f of ['max','atk','armor','resist','as','crit','dodge','abilityPower','healPower','startMana'])assert(run('buff.'+f+'>base.'+f),f);
assert.equal(run('buff.startMana'),14);
run('P.money=1000;P.owned[0].l=6;manifest(0);manifest(0);go("Bestiary")');assert.match(s.elements.view.innerHTML,/00-2.webp/);assert.equal(run('P.owned[0].m'),2);run('go("Hunt")');assert(s.draws.some(d=>d[0].asset==='assets/animations/bigfoot/2-back.webp'));
run('let a=P.owned[0].uid,b=P.owned[1].uid;P.owned[0].variant="gilded";P.owned[0].passive="ironhide";P.owned[0].genes=[110,110];P.owned[1].genes=[100,100];P.owned[1].extraGenes=[100,100,100,100];go("Sanctuary")');
assert.match(s.elements.view.innerHTML,/80% compatibility/);assert.match(s.elements.view.innerHTML,/Vitality/);assert.match(s.elements.view.innerHTML,/Mysticism/);
run('let money=P.money;breed(a,a)');assert.equal(run('P.money===money'),true);assert.equal(run('P.eggs.length'),0);
run('Math.random=()=>0;breed(a,b)');let egg=J('P.eggs[0]');assert.equal(egg.variant,'gilded');assert.equal(egg.passive,'ironhide');assert.equal(egg.mutation,true);assert.equal(egg.mutatedGene,0);assert.equal(egg.genes[0],111);assert.equal(egg.genes.length+egg.extraGenes.length,6);assert.equal(run('P.money'),run('money-200'));run('hatch(0)');assert.equal(run('P.eggs.length'),1);
let prior=saved();s=session(prior,true);assert.deepEqual(saved(),prior);run('P.eggs[0].ready=Date.now()-1;go("Sanctuary");let before=roster().length;hatch(0)');assert.equal(run('P.eggs.length'),0);assert.equal(run('roster().length'),run('before+1'));assert.match(s.elements.view.innerHTML,/Welcome, Mothfoot!/);
let baby=J('P.owned[hybridId(0,1)]');assert.equal(baby.variant,'gilded');assert.equal(baby.passive,'ironhide');assert.deepEqual(baby.parents,egg.parents);run('let child=roster().find(v=>v.o.parents?.length);let parent=roster().find(v=>v.o.uid===child.o.parents[0]);');assert.equal(run('compatibility(child,parent).ok'),false);
run('let uid=child.o.uid;care(uid);care(uid)');assert.equal(run('child.o.bond'),5);run('go("Collection")');assert.match(s.elements.view.innerHTML,/Genes &amp; family tree/);assert.match(s.elements.view.innerHTML,/Gilded/);
prior=saved();s=session(prior,true);assert.deepEqual(saved(),prior);run('let c=roster().find(v=>v.o.parents?.length);care(c.o.uid)');assert.equal(run('c.o.bond'),5);
run('P.money=1000;P.owned[1].bond=0;train(1)');assert.equal(run('P.owned[1].bond'),1);run('P.owned[1].bond=219;train(1)');assert.equal(run('P.owned[1].bond'),220);
run('let wild=JSON.stringify(units.filter(u=>u.team).map(u=>u.variant));setup(false)');assert.equal(run('JSON.stringify(units.filter(u=>u.team).map(u=>u.variant))===wild'),true);
run('phase="win";P.pending={ids:[4],area:0,replay:false,result:null,variants:{4:"bloodmoon"}};choice=4;seal=0;go("Hunt")');assert.match(s.elements.reward.innerHTML,/Bloodmoon/);assert.equal(run('captureOdds(4).chance'),55);run('Math.random=()=>0;bindCreature()');assert.equal(run('P.owned[4].variant'),'bloodmoon');assert.equal(run('P.pending.variant'),'bloodmoon');assert.match(s.elements.reward.innerHTML,/Bloodmoon/);
prior=saved();s=session(prior,true);assert.deepEqual(saved(),prior);run('go("Hunt")');assert.match(s.elements.reward.innerHTML,/Bloodmoon/);run('next()');
assert.deepEqual(['bloodmoon','voidborn','spectral','gilded','albino','natural'],J('[.001,.005,.01,.02,.04,.5].map(rollVariant)'));
console.log('PASS: 56 distinct evolution assets, combat genes/passive/bond, manifestation, wrong-parent rejection, inheritance/mutation, egg timing and reload, family tree, kinship, care cooldown, bond cap, wild variant stability, capture and reload.');
