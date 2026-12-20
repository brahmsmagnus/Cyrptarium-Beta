/* v0.36 Rune interface: resolution, local assets, route semantics and save safety. */
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
const s=session(null,true),r=s.run,seed=JSON.parse(s.saved.get('cryptarium-beta-standalone'));
const css=fs.readFileSync('pixel-interface.css','utf8'),html=fs.readFileSync('index.html','utf8');
const eggs=JSON.parse(r('JSON.stringify(EGG_KINDS.map(k=>k.id))'));
const icons='home world hunt bestiary sanctuary shop essence soulshards collection hybrids nursery achievements profile settings relic care'.split(' ');
const hashes=new Set();
function asset(path,side,max){
 const b=fs.readFileSync(path);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 let size;
 for(let i=12;i+8<b.length;){
  const chunk=b.toString('ascii',i,i+4),n=b.readUInt32LE(i+4),p=i+8;
  if(chunk==='VP8X'){size=[b.readUIntLE(p+4,3)+1,b.readUIntLE(p+7,3)+1,Boolean(b[p]&16)];break}
  if(chunk==='VP8L'){const x=b.readUInt32LE(p+1);size=[(x&16383)+1,((x>>>14)&16383)+1,Boolean(x&(1<<28))];break}
  i=p+n+(n&1);
 }
 assert.deepEqual(size,[side,side,true],path);assert(b.length>100&&b.length<max,path);
 const hash=crypto.createHash('sha256').update(b).digest('hex');assert(!hashes.has(hash),path+' duplicate art');hashes.add(hash);
 assert.equal(r('pixelArtUrl('+JSON.stringify(path)+')'),path+'?v=036rune');
}
assert.equal(eggs.length,12);
for(const n of eggs)asset('assets/nursery/eggs/'+n+'.webp',640,260000);
for(const n of icons){
 asset('assets/ui/'+n+'.webp',64,15000);
 const markup=r('uiIcon('+JSON.stringify(n)+',"*")');
 assert.match(markup,/aria-hidden="true"/);assert.match(markup,/alt=""/);
 assert.match(markup,/width="64" height="64"/);assert.match(markup,/onerror=/);
}
const font=fs.readFileSync('assets/ui/cryptarium-rune.woff');assert.equal(font.toString('ascii',0,4),'wOFF');assert(font.length<20000);
const frame=fs.readFileSync('assets/ui/gilded-frame.png');
assert.equal(frame.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(frame.readUInt32BE(16),32);assert.equal(frame.readUInt32BE(20),32);
assert.match(html,/assets\/ui\/cryptarium-rune\.woff\?v=036rune" as="font"/);
assert(html.indexOf('pixel-interface.css?v=036rune')>html.indexOf('pixel-theme.css?v=035hd'));
assert.match(css,/@font-face/);assert.match(css,/border-image:var\(--rune-frame\)/);
assert.match(css,/\.nursery-egg-icon\{image-rendering:auto\}/);
assert.match(css,/font-family:var\(--reading-font\)/);assert.match(css,/prefers-reduced-motion/);
const nav=s.elements.nav.innerHTML;assert.equal((nav.match(/aria-current="page"/g)||[]).length,1);
for(const n of icons.slice(0,6))assert(nav.includes('assets/ui/'+n+'.webp?v=036rune'),n+' nav');
for(const n of ['essence','soulshards'])assert(s.elements.stats.innerHTML.includes('assets/ui/'+n+'.webp?v=036rune'));
for(const n of ['collection','hybrids','nursery','achievements','profile'])assert(s.elements.view.innerHTML.includes('assets/ui/'+n+'.webp?v=036rune'));
r("go('Profile')");assert.match(s.elements.view.innerHTML,/assets\/ui\/settings\.webp\?v=036rune/);r('openProfileSettings()');assert.match(s.elements.view.innerHTML,/Settings/i);
r("go('Sanctuary')");for(const n of ['sanctuary','care','nursery','relic'])assert(s.elements.view.innerHTML.includes('assets/ui/'+n+'.webp?v=036rune'));
for(const tab of ['World','Hunt','Bestiary','Collection','Hybrids','Achievements','Home'])r('go('+JSON.stringify(tab)+')');
assert.deepEqual(JSON.parse(s.saved.get('cryptarium-beta-standalone')),seed,'navigation cannot modify save');
const nursery=session(seed,true,null,'nursery');
assert.match(nursery.elements.view.innerHTML,/nursery\/eggs\/\w+\.webp\?v=036rune" width="640" height="640"/);
assert.deepEqual(JSON.parse(nursery.saved.get('cryptarium-beta-standalone')),seed,'preview is isolated');
console.log('PASS: 12 unique 640px transparent eggs, 16 unique 64px transparent UI icons, local WOFF and pixel frame, responsive CSS, accessible routes, versioned URLs, unchanged save and isolated nursery.');
