/* v0.32 Bloodline Chamber: deterministic, dependency-free save and UI tests.
   The VM verifies markup and event handlers, not browser frames. */
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
const key='cryptarium-beta-standalone', saved=s=>JSON.parse(s.saved.get(key));
let s=session(null,true),r=s.run,j=expr=>JSON.parse(r('JSON.stringify('+expr+')'));
const names=j('EGG_KINDS.map(k=>k.id)'),durations=[1800000,7200000,21600000,43200000];
assert.equal(names.length,12);assert.equal(new Set(names).size,12);
assert.deepEqual(j('EGG_INCUBATIONS'),durations);
let hashes=new Set();
for(const path of ['assets/nursery/chamber.webp',...names.map(n=>'assets/nursery/eggs/'+n+'.webp')]){
 const b=fs.readFileSync(path);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');hashes.add(crypto.createHash('sha256').update(b).digest('hex'));
}
assert.equal(hashes.size,13);assert.match(fs.readFileSync('index.html','utf8'),/nursery\.css\?v=034pixel/);
// Every original species maps to its origin shell, and all 378 hybrids to Confluence.
assert.equal(r('D.slice(0,BASE_COUNT).every(d=>eggKind({i:d.id}).origin===d.origin)'),true);
assert.equal(r('D.filter(d=>isHybrid(d.id)).every(d=>eggKind({i:d.id}).id==="confluence"&&deriveEggTier({i:d.id})>=1)'),true);
assert.deepEqual(j('EGG_KINDS.map(k=>eggKind({i:k.sample,variant:k.variant,anomaly:k.anomaly}).id)'),names);
assert.deepEqual(j('Object.keys(VARIANTS).map(variant=>deriveEggTier({i:0,variant}))'),[0,1,1,2,3,3]);
assert.equal(r('deriveEggTier({i:0,anomaly:true})'),2);
assert.equal(r('deriveEggTier({i:0,anomaly:true,variant:"bloodmoon"})'),3);
assert.equal(r('eggKind({i:10}).id'),'riftglass');assert.equal(r('eggKind({i:10,anomaly:true,variant:"bloodmoon"}).id'),'aberrant');
assert.equal(r('eggKind({i:hybridId(0,1),variant:"albino"}).id'),'resonant');
assert.equal(r('deriveEggTier({i:14,variant:"albino"})'),3);
// Real breed transactions at all four tiers. Keep the costs, genes, and capacity rules.
r('P.money=10000;P.soulshards=100;Math.random=()=>.9;go("Sanctuary");let pairs={};for(const i of [0,8,14]){if(!P.owned[i])addIndividual(i,{l:1,x:0,m:0,e:-1,trait:0,genes:[100,100]});let o=addIndividual(i,{l:1,x:0,m:0,e:-1,trait:0,genes:[100,100]});pairs[i]=[P.owned[i].uid,o.uid]}');
const breedPair=(expr,tier,kind)=>{
 assert.equal(r('breed(...'+expr+')'),true);const e=j('P.eggs[P.eggs.length-1]');assert.equal(e.eggTier,tier);assert.equal(e.eggKind,kind);assert.equal(e.incubationMs,durations[tier]);assert.equal(e.ready-e.created,durations[tier]);assert.equal(e.variant,'natural');return e;
};
const common=breedPair('pairs[0]',0,'wildheart');const rare=breedPair('[P.owned[0].uid,P.owned[1].uid]',1,'confluence');const epic=breedPair('pairs[8]',2,'tideglass');
assert.equal(r('hatch(0)'),false);assert.equal(r('breed(...pairs[14])'),false);assert.match(s.elements.view.innerHTML,/30m incubation/);assert.match(s.elements.view.innerHTML,/2h incubation/);assert.match(s.elements.view.innerHTML,/6h incubation/);
const prev=saved(s);s=session(prev,true);r=s.run;assert.deepEqual(saved(s),prev);assert.equal(r('eggDuration(P.eggs[0])'),durations[0]);assert.equal(r('P.eggs[0].ready'),common.ready);
r('go("Sanctuary");P.eggs[0].ready=Date.now()-1');assert.equal(r('hatch(0)'),true);assert.equal(r('hatchReveal.playing'),false);assert.match(s.elements.view.innerHTML,/hatch-complete/);assert.match(s.elements.view.innerHTML,/Welcome, Bigfoot!/);
r('P.money=10000;P.soulshards=100;Math.random=()=>.9;let pair14=roster().filter(v=>v.i===14).map(v=>v.o.uid)');breedPair('pair14',3,'starforged');
assert.match(s.elements.view.innerHTML,/12h incubation/);assert.equal(r('previewNurseryEgg("wildheart")'),false);
assert.equal(r('compatibility({i:D.find(d=>isFabled(d.id)).id,o:{uid:1}},{i:0,o:{uid:2}}).ok'),false);
// Old eggs retain every stored field, including a shorter pre-update timer.
let old=saved(session(null,true));let now=Date.now();
old.eggs=[{i:0,ready:now+600000,created:now-300000,genes:[103,101],extraGenes:[102,103,104,105],trait:0,variant:'gilded',parents:[1,2],anomaly:false}];
s=session(old,true);r=s.run;assert.deepEqual(saved(s),old);r('go("Sanctuary")');assert.deepEqual(saved(s),old);assert.equal(r('eggDuration(P.eggs[0])'),900000);assert.match(s.elements.view.innerHTML,/15m incubation/);assert.match(s.elements.view.innerHTML,/Resonant Egg/);
// Hatch with motion enabled, persist immediately, and skip safely.
s=session(null,false,null,false,{'cryptarium-beta-habitat-motion':'full'});r=s.run;
r('go("Sanctuary");let uidBefore=roster().length;P.eggs.push(sealEgg({i:0,variant:"bloodmoon",anomaly:false,trait:0,genes:[111,109],extraGenes:[100,101,102,103],passive:"ironhide",parents:[1,2],mutation:true,mutatedGene:0},Date.now()-13*3600000));save()');
assert.equal(r('hatch(0)'),true);assert.equal(r('P.eggs.length'),0);assert.equal(r('roster().length===uidBefore+1'),true);assert.equal(r('hatchReveal.playing'),true);
assert.match(s.elements.view.innerHTML,/hatch-playing/);assert.match(s.elements.view.innerHTML,/hatch-shell-left/);assert.match(s.elements.view.innerHTML,/hatch-shell-right/);assert.match(s.elements.view.innerHTML,/nurseryHatchCreature/);assert.match(s.elements.view.innerHTML,/nursery-hatch-details" aria-live="polite" hidden/);
const after=saved(s),baby=after.reserve[0].at(-1);assert.equal(baby.variant,'bloodmoon');assert.deepEqual(baby.genes,[111,109]);assert.equal(baby.passive,'ironhide');assert.deepEqual(baby.parents,[1,2]);assert.equal(after.eggs.length,0);
assert.equal(r('hatch(0)'),false);assert.equal(r('finishHatchReveal(-1)'),false);assert.equal(r('finishHatchReveal(hatchReveal.token)'),true);assert.equal(r('hatchReveal.playing'),false);assert.equal(s.elements['nursery-hatch-details'].hidden,false);
assert.deepEqual(saved(s),after);const reload=session(after,false);assert.deepEqual(saved(reload),after);assert.equal(reload.run('hatchReveal'),null);
// Preview samples every illustrated shell, including variant/anomaly, without saving.
const seed=saved(session(null,true));s=session(seed,false,null,'nursery');r=s.run;
assert.equal(r('P.eggs.length'),3);assert.match(s.elements.view.innerHTML,/Add ready sample egg/);assert.match(s.elements['preview-notice'].innerHTML,/Bloodlines nursery test preview/);assert.deepEqual(saved(s),seed);
for(let i=0;i<3;i++){assert.equal(r('hatch(0)'),true);r('finishHatchReveal(hatchReveal.token)')}
for(const name of names){
 assert.equal(r('previewNurseryEgg('+JSON.stringify(name)+')'),true);assert.equal(r('P.eggs[0].eggKind'),name);assert.equal(r('hatch(0)'),true);const html=s.elements.view.innerHTML;assert(html.includes('assets/nursery/eggs/'+name+'.webp'));r('finishHatchReveal(hatchReveal.token)');
}
assert.deepEqual(saved(s),seed);
const css=fs.readFileSync('nursery.css','utf8');
for(const anim of ['Rock','Whole','Crack','Left','Right','Creature','Mote'])assert(css.includes('@keyframes nurseryHatch'+anim));
assert.match(css,/\.nursery-motion-full \.hatch-playing \.nursery-hatch-creature\{animation:nurseryHatchCreature var\(--hatch-duration\) var\(--hatch-offset\).*both!important/);
assert.match(css,/\.nursery-motion-paused \.nursery-hatch-stage \*\{animation:none!important\}/);
assert(!css.includes('brightness('));assert.match(css,/assets\/nursery\/chamber\.webp/);
console.log('PASS: 12 individually illustrated shells, all original and hybrid origin mappings, variant/anomaly rarity floors, 4 real breeding tiers, capacity and costs, exact legacy deadlines, saved-once hatch, reveal/skip/reload, reduced motion, and isolated sample preview.');
