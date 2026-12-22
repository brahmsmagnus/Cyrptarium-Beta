/* v0.35: native finer-detail art, lightweight habitat previews and static HD terrain. */
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
function dimensions(b){assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');for(let at=12;at+8<b.length;){
 const tag=b.toString('ascii',at,at+4),len=b.readUInt32LE(at+4),p=at+8;
 if(tag==='VP8X')return [1+b.readUIntLE(p+4,3),1+b.readUIntLE(p+7,3)];
 if(tag==='VP8 ')return [b.readUInt16LE(p+6)&0x3fff,b.readUInt16LE(p+8)&0x3fff];
 if(tag==='VP8L'){const bits=b.readUInt32LE(p+1);return [(bits&0x3fff)+1,((bits>>14)&0x3fff)+1]}
 at=p+len+(len&1);
}throw Error('Missing dimensions')}
const read=(path,w,h,max)=>{const b=fs.readFileSync(path);assert.deepEqual(dimensions(b),[w,h],path);assert(b.length<=max,path+' size budget');return b};
const s=session(null,true),run=s.run,seed=s.saved.get('cryptarium-beta-standalone');
const hashes=new Set();
for(let j=0;j<4;j++){for(let l=0;l<6;l++){
 const path=run(`habitatMapPath(${j},${l})`),preview=path.replace('/habitats/','/habitats/previews/');
 for(const b of [read(path,1280,1280,550000),read(preview,640,640,150000)])hashes.add(crypto.createHash('sha256').update(b).digest('hex'));
 assert.equal(run(`habitatArtUrl(${j},${l})`),path+'?v=058yards');
 assert.equal(run(`habitatPreviewArtUrl(${j},${l})`),preview+'?v=058yards');
}}
assert.equal(hashes.size,48);
run("go('Sanctuary');closeHabitat()");assert.match(s.elements.view.innerHTML,/habitats\/previews\/woodland-\d\.webp\?v=058yards/);
run('openHabitat(0)');assert.match(s.elements.view.innerHTML,/habitats\/woodland-\d\.webp\?v=058yards/);assert.match(s.elements.view.innerHTML,/habitats\/previews\/woodland-\d\.webp\?v=058yards/);
for(let i=0;i<6;i++){const high=run('arenaPath('+i+')');read(high,1440,1139,500000);read(high.replace('/hd-','/'),576,456,110000);}
read('assets/fabled/wendigo-arena.webp',1440,1139,500000);
run("go('Hunt');area=0;let hi=arenaImage(0),lo=arenaPreviews.get(0);hi.complete=false;lo.complete=true;lo.naturalWidth=hi.naturalWidth;draw()");
assert.equal(run('terrainSource===lo'),true);
assert(s.draws.some(([im])=>im.asset==='assets/arenas/mosswood.webp'));
const sampled=[],ctx=s.elements.terrain.getContext('2d'),orig=ctx.drawImage;
ctx.drawImage=function(...args){if(args[0]?.asset?.includes('/hd-'))sampled.push(this.imageSmoothingQuality);return orig(...args)};
run('hi.complete=true;draw()');assert.equal(run('terrainSource===hi'),true,'HD replaces preview even with identical width');
assert(sampled.includes('high'),'static HD terrain uses high-quality sampling');
const before=sampled.length;run('frameQuality.scale=.70;draw()');assert.equal(sampled.length,before,'terrain not redrawn during adaptive animation');
assert.equal(s.elements.terrain.width,780);assert.equal(s.elements.board.width,546);
assert.equal(s.saved.get('cryptarium-beta-standalone'),seed);
const css=fs.readFileSync('pixel-theme.css','utf8');assert.match(css,/\.battle-layers #terrain\s*\{image-rendering:auto\}/);assert.match(css,/\.habitat-avatar \.pixel-creature,/);assert.match(css,/image-rendering: pixelated/);
console.log('PASS: 24 unique 1280px habitat maps and 24 smaller previews, seven high-resolution arenas, cache revision, HD arrival replaces preview, high-quality static sampling, independent adaptive motion, original save unchanged.');
