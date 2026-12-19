/* v0.30: new high-res artwork, stage previews, atmospheric effects, and sandbox isolation. */
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
function webpDimensions(bytes){
 for(let at=12;at+8<bytes.length;){
  const tag=bytes.toString('ascii',at,at+4),len=bytes.readUInt32LE(at+4),p=at+8;
  if(tag==='VP8X')return [1+bytes.readUIntLE(p+4,3),1+bytes.readUIntLE(p+7,3)];
  if(tag==='VP8 '){assert.equal(bytes.readUIntLE(p+3,3),0x2a019d);return [bytes.readUInt16LE(p+6)&0x3fff,bytes.readUInt16LE(p+8)&0x3fff]}
  if(tag==='VP8L'){const bits=bytes.readUInt32LE(p+1);return [(bits&0x3fff)+1,((bits>>14)&0x3fff)+1]}
  at=p+len+(len%2);
 }
 throw Error('Missing WebP image data');
}
const s=session(),original=s.saved.get('cryptarium-beta-standalone'),seed=JSON.parse(original);
const themes=['habitat-sunshaft','habitat-veil','habitat-caustics','habitat-temple-ray'];
const hashes=new Set();
for(let j=0;j<4;j++){
 for(let level=0;level<=5;level++){
  const path=s.run(`habitatMapPath(${j},${level})`),b=fs.readFileSync(path),[w,h]=webpDimensions(b);
  assert.equal(w,h,path+' square');assert(w>=800,path+' high resolution');assert(b.length<260000,path+' mobile image budget');
  hashes.add(crypto.createHash('sha256').update(b).digest('hex'));
 }
 s.run(`go('Sanctuary');openHabitat(${j})`);
 assert.match(s.elements.view.innerHTML,/habitat-map-v030/);
 assert(s.elements.view.innerHTML.includes(themes[j]));
 assert.match(s.elements.view.innerHTML,/habitat-next-stage/);
 assert.doesNotMatch(s.elements.view.innerHTML,/habitat-preview-control/);
 assert.equal(s.run(`setHabitatPreviewLevel(${j},5)`),false);
}
assert.equal(hashes.size,24);
assert.equal(s.saved.get('cryptarium-beta-standalone'),original,'no save mutation when viewing maps');
const p=session(seed,false,null,'habitats',{'cryptarium-beta-habitat-motion':'paused'});
assert.equal(p.run('tab'),'Sanctuary');assert.equal(p.run('habitatOpen'),0);
assert.match(p.elements['preview-notice'].innerHTML,/Sanctuary art test preview/);
for(let j=0;j<4;j++){
 p.run(`openHabitat(${j})`);
 assert(p.run(`habitatMembers(${j}).length`)>0,'preview residents');
 for(let level=0;level<=5;level++){
  assert(p.run(`setHabitatPreviewLevel(${j},${level})`));
  assert.equal(p.run(`habitatLevel(${j})`),level);
  assert(p.elements.view.innerHTML.includes(p.run(`habitatArtUrl(${j},${level})`)));
  assert.match(p.elements.view.innerHTML,/habitat-preview-control/);
  assert.match(p.elements.view.innerHTML,/habitat-static/);
  assert.match(p.elements.view.innerHTML,level===5?/habitat-completed/:/habitat-next-stage/);
 }
}
assert.equal(p.run('setHabitatPreviewLevel(0,6)'),false);
assert.equal(p.run('setHabitatPreviewLevel(4,1)'),false);
p.run("setHabitatMotion('full');habitat(0);setHabitatPreviewLevel(0,0);habitat(0);upgradeHabitat(0)");
assert.equal(p.saved.get('cryptarium-beta-standalone'),original);
assert.equal(p.saved.get('cryptarium-beta-habitat-motion'),'paused');
const css=fs.readFileSync('habitats.css','utf8');
for(const name of ['habitatShaftSway','habitatLeafFall','habitatVeilDrift','habitatCausticDrift','habitatWaterGleam','habitatTempleSun'])assert(css.includes('@keyframes '+name));
assert.match(css,/\.habitat-map-v030\.habitat-static \.habitat-weather i\s*\{\s*animation-play-state:paused!important/);
assert.match(fs.readFileSync('index.html','utf8'),/habitats\.css\?v=030habitats/);
console.log('PASS: 24 unique square high-resolution maps under mobile budget; themed animated layers; all preview levels and residents; fully restored artwork; live save and settings isolation.');
