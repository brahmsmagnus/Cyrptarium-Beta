/* v0.34 -- art integrity, alpha, cache revision and unchanged save routing. */
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
const paths=[], transparent=new Set();
function group(dir,names,alpha=false){for(const name of names){const p='assets/'+dir+'/'+name+'.webp';paths.push(p);if(alpha)transparent.add(p)}}
const seq=(n,start=0)=>Array.from({length:n},(_,i)=>i+start);
const files=dir=>fs.readdirSync('assets/'+dir).filter(n=>n.endsWith('.webp')).map(n=>n.slice(0,-5));
const habitats=['woodland','spirit','lagoon','temple'],aids=['basic','iron','silver','spirit','arcane','eternal'];
group('habitats',habitats.flatMap(t=>seq(6).map(i=>t+'-'+i)));
group('care/enclosures',habitats);
group('care/food',files('care/food'),true);
group('nursery',['chamber']);
group('nursery/eggs',files('nursery/eggs'),true);
group('shop',['caravan']);group('shop',aids,true);group('shop/cards',aids);
group('relics',files('relics'),true);
group('card-scenes',files('card-scenes'));
group('arenas',files('arenas'));
group('arena-props',files('arena-props'),true);
group('fabled',['wendigo'],true);group('fabled',['wendigo-arena']);
group('hybrids',seq(3,36).flatMap(i=>seq(3).map(f=>i+'-'+f)),true);
assert.equal(paths.length,136);assert.equal(new Set(paths).size,136);
function meta(b){
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 for(let at=12;at+8<b.length;){
  const tag=b.toString('ascii',at,at+4),len=b.readUInt32LE(at+4),p=at+8;
  if(tag==='VP8X')return [1+b.readUIntLE(p+4,3),1+b.readUIntLE(p+7,3),Boolean(b[p]&16)];
  if(tag==='VP8 ')return [b.readUInt16LE(p+6)&0x3fff,b.readUInt16LE(p+8)&0x3fff,false];
  if(tag==='VP8L'){const bits=b.readUInt32LE(p+1);return [(bits&0x3fff)+1,((bits>>14)&0x3fff)+1,Boolean(bits&(1<<28))]}
  at=p+len+(len&1);
 }
 throw Error('Invalid image');
}
const hashes=new Set();let total=0;
for(const p of paths){
 const b=fs.readFileSync(p),[w,h,alpha]=meta(b);
 const environment=/^assets\/(?:habitats|arenas)\//.test(p)||p==='assets/fabled/wendigo-arena.webp';
 assert(w>=96&&h>=96,p);assert(w<=(environment?1440:1408)&&h<=(environment?1280:1117),p);assert(b.length<=(environment?550000:320000),p);
 if(transparent.has(p))assert(alpha,p+' must have transparent background');
 if(p.includes('habitats/'))assert.deepEqual([w,h],[1280,1280]);
 if(p.includes('hybrids/'))assert.deepEqual([w,h],[160,160]);
 hashes.add(crypto.createHash('sha256').update(b).digest('hex'));total+=b.length;
}
assert.equal(hashes.size,paths.length);assert(total<24000000,'keep refreshed art under 24 MB');
const s=session(null,true),r=s.run,seed=JSON.parse(s.saved.get('cryptarium-beta-standalone'));
for(const p of paths)assert.equal(r('pixelArtUrl('+JSON.stringify(p)+')'),p+'?v='+(p.startsWith('assets/care/enclosures/')?'059care':p.startsWith('assets/habitats/')?'058yards':/^assets\/(habitats|arenas)\//.test(p)||p==='assets/fabled/wendigo-arena.webp'?'035hd':p.includes('nursery/eggs/')?'036rune':'034pixel'));
for(const p of ['assets/living/00.webp','assets/evolved/00-1.webp','assets/biomes/00.webp','assets/brand/cryptarium-emblem.webp','assets/fabled/card-mist.webp','assets/hybrids/39-0.webp'])assert.equal(r('pixelArtUrl('+JSON.stringify(p)+')'),p);
for(const [preview,re] of [['shop',/shop\/caravan\.webp\?v=034pixel/],['care',/care\/enclosures\/(woodland|spirit|lagoon|temple)\.webp\?v=059care/],['habitats',/habitats\/\w+-\d\.webp\?v=058yards/],['nursery',/nursery\/eggs\/\w+\.webp\?v=036rune/]]){
 const p=session(seed,true,null,preview);
 assert.match(p.elements.view.innerHTML,re,preview);
 assert.deepEqual(JSON.parse(p.saved.get('cryptarium-beta-standalone')),seed,preview+' must not change real save');
}
for(const tab of ['World','Hunt','Bestiary','Collection','Sanctuary','Home'])r('go('+JSON.stringify(tab)+')');
assert.deepEqual(JSON.parse(s.saved.get('cryptarium-beta-standalone')),seed);
const css=fs.readFileSync('pixel-theme.css','utf8'),html=fs.readFileSync('index.html','utf8');
assert.match(css,/image-rendering:\s*pixelated/);
assert(!css.includes('@keyframes'),'no new looping animations');
assert.match(html,/pixel-theme\.css\?v=035hd/);
console.log('PASS: 136 unique optimized WebPs, transparent objects and sprites, 24 square habitat maps, 9 160px evolution sprites, versioned paths, unchanged original art URLs, four isolated previews, save-preserving navigation, and targeted pixel styling.');
