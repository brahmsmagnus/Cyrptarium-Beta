/* v0.33: twelve replacement art/lore entries, no new IDs or stat changes.
   VM regression covers game state, asset bytes and rendered markup, not browser pixels. */
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
const key='cryptarium-beta-standalone',saved=s=>JSON.parse(s.saved.get(key));
let s=session(null,true),r=s.run,j=expr=>JSON.parse(r('JSON.stringify('+expr+')'));
const specs=[
 [0,10,37,39,'Riftback',2],[2,18,96,40,'Venomspine',2],[3,21,123,41,'Lanternhart',1],
 [4,20,145,42,'Hellgale',2],[5,11,158,43,'Gravewarden',3],[6,13,181,44,'Brinewraith',3],
 [7,24,212,45,'Mournstone',2],[8,16,223,46,'Stormloch',3],[10,25,267,47,'Riftpooka',2],
 [15,21,333,48,'Lumistrider',1],[17,22,355,49,'Moonclaw',2],[19,26,376,50,'Pearltide',3]
];
assert.equal(r('HYBRID_COUNT'),378);assert.equal(r('D.length'),407);
assert.equal(r('hybridSpecies.filter(latestHybridArt).length'),12);
assert.equal(r('hybridSpecies.filter(d=>hybridArtReady(d.id)).length'),51);
assert.equal(r('new Set(D.map(d=>d.name)).size'),407);
const hashes=new Set();
for(const [a,b,id,index,name,rarity] of specs){
 assert.equal(r(`hybridId(${a},${b})`),id);assert.equal(r(`hybridId(${b},${a})`),id);
 assert.equal(r(`D[${id}].name`),name);assert.equal(r(`D[${id}].artIndex`),index);assert.equal(r(`D[${id}].rarity`),rarity);
 assert.equal(r(`D[${id}].hp===Math.round((D[${a}].hp+D[${b}].hp)*.48)`),true);
 assert.equal(r(`D[${id}].atk===Math.round((D[${a}].atk+D[${b}].atk)*.48)`),true);
 assert.equal(r(`D[${id}].lore.length>50`),true);
 assert.equal(r(`signatures[${id}][0]`),name+' · Twin Legacy');
 for(let m=0;m<3;m++){
  const path=r(`spritePath(${id},${m})`);assert.equal(path,`assets/hybrids/${index}-${m}.webp`);
  const b=fs.readFileSync(path);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
  const lossless=b.indexOf('VP8L',12,'ascii');assert(lossless>=12,'pixel sprite must use lossless WebP');assert.equal(b[lossless+8],0x2f);
  const dimensions=b.readUInt32LE(lossless+9);assert.equal((dimensions&0x3fff)+1,160);assert.equal(((dimensions>>>14)&0x3fff)+1,160);assert.equal((dimensions>>>28)&1,1,'transparent sprite');
  hashes.add(crypto.createHash('sha256').update(b).digest('hex'));
 }
}
assert.equal(hashes.size,36);assert(!r('HYBRID_PREVIEW'));
r('go("Hybrids");setHybridFilter("latest")');
assert.match(s.elements.view.innerHTML,/12 recipes/);assert.match(s.elements.view.innerHTML,/Latest illustrated/);assert.match(s.elements.view.innerHTML,/hybrid-silhouette/);
for(const spec of specs)assert(!s.elements.view.innerHTML.includes(spec[4]),'locked name not exposed');
// Pair discovery and actual egg/hatch pathway unlock the new sprite (no early reveal).
r('P.money=10000;P.soulshards=100;Math.random=()=>.9;addIndividual(10,{l:1,x:0,m:0,e:-1,trait:0,genes:[100,100]});prepareHybrid(hybridId(0,10))');
assert.match(s.elements.view.innerHTML,/Riftback/);assert.match(s.elements.view.innerHTML,/hybrid-silhouette/);
assert.equal(r('breed(P.owned[0].uid,P.owned[10].uid)'),true);
assert.equal(r('P.eggs[0].i'),37);assert.equal(r('P.eggs[0].eggKind'),'confluence');assert.equal(r('P.eggs[0].incubationMs'),21600000);
assert.equal(r('hatch(0)'),false);r('P.eggs[0].ready=Date.now()-1;hatch(0);go("Hybrids");setHybridFilter("latest")');
assert.equal(r('hasDiscovered(37)'),true);assert.match(s.elements.view.innerHTML,/assets\/hybrids\/39-0.webp/);
r('P.owned[37].l=6;manifest(37);manifest(37);go("Hybrids")');assert.match(s.elements.view.innerHTML,/assets\/hybrids\/39-2.webp/);
const prior=saved(s);s=session(prior,true);r=s.run;assert.deepEqual(saved(s),prior);
r('go("Hybrids");setHybridFilter("latest")');assert.match(s.elements.view.innerHTML,/Riftback/);assert.match(s.elements.view.innerHTML,/39-2.webp/);
// All twelve are testable, including both manifestation levels, without writing the live save.
const seed=saved(session(null,true));s=session(seed,true,null,'hybrids');r=s.run;
assert.equal(r('tab'),'Hybrids');assert.equal(r('hybridFilter'),'latest');assert.match(s.elements['preview-notice'].innerHTML,/New hybrid art test preview/);
for(const [a,b,id,index,name] of specs){
 assert.equal(r(`P.owned[${id}].l`),6);assert(r(`hasDiscovered(${id})`));assert(s.elements.view.innerHTML.includes(name));
 assert.equal(r(`P.owned[${id}].m`),0);assert(s.elements.view.innerHTML.includes(`assets/hybrids/${index}-0.webp`));
 assert.equal(r(`manifest(${id})`),true);assert(s.elements.view.innerHTML.includes(`assets/hybrids/${index}-1.webp`));
 assert.equal(r(`manifest(${id})`),true);assert(s.elements.view.innerHTML.includes(`assets/hybrids/${index}-2.webp`));
}
assert.deepEqual(saved(s),seed);
console.log('PASS: 12 new stable hybrid recipes, 36 unique form sprites, preserved rarity/stats/signatures, locked-name/silhouette rules, real incubation/hatch, manifestations, save roundtrip, latest filter and isolated preview.');
