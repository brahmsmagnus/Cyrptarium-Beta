// Native Canvas checks for distinct real signature artwork, chip pixels and status glyphs.
// Optional: CRYPTARIUM_VFX_PREVIEW=/tmp/vfx-atlas.png node tests/battle-vfx-native.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const assets=new Map();
 for(const dir of ['assets/arenas','assets/arena-props','assets/living','assets/evolved','assets/relics'])for(const name of fs.readdirSync(dir).filter(f=>f.endsWith('.webp'))){const f=dir+'/'+name;assets.set(f,await loadImage(f))}
 const els={},saved=new Map(),el=id=>els[id]??=Object.assign(id==='board'||id==='terrain'?createCanvas(780,617):{},{innerHTML:'',textContent:'',getBoundingClientRect:()=>({width:390,height:309,left:0,top:0})});
 const effectCanvas=createCanvas(212,160),ctx=effectCanvas.getContext('2d');
 const context=vm.createContext({console,assets,ctx,Date,Math:Object.create(Math),performance:{now:()=>1000},document:{getElementById:el,createElement:()=>createCanvas(96,96),addEventListener(){},hidden:false},window:{matchMedia:()=>({matches:false,addEventListener(){}}),devicePixelRatio:2},localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},Image:class{},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setInterval:()=>1,clearInterval(){},prompt:()=>null});
 const r=s=>vm.runInContext(s,context);
 r(fs.readFileSync('game.js','utf8'));r('arenaImage=i=>assets.get(arenaPath(i));propImage=i=>assets.get(propPath(i));relicImage=i=>assets.get(relicPath(i));sprite=(i,m)=>assets.get(spritePath(i,m))||assets.get("assets/living/00.webp");go("Hunt");phase="fight";Math.random=()=>.65');
 const atlas=createCanvas(848,7*176),ac=atlas.getContext('2d'),hashes=new Set();
 for(let i=0;i<28;i++){
  const name=r('signatures['+i+'][0]'),color=r('SPELL_VFX['+i+'][2]');
  ctx.clearRect(0,0,212,160);
  r(`let preview${i}={id:${i},color:SPELL_VFX[${i}][2],kind:"signature",x:62,y:94,team:0,at:0,duration:800,impact:.48,targets:[{x:142,y:90,team:1},{x:162,y:112,team:1}]};drawSignatureFX(ctx,preview${i},500,true);drawSignatureFX(ctx,preview${i},500)`);
  const data=ctx.getImageData(0,0,212,160).data;let lit=0;for(let j=3;j<data.length;j+=4)if(data[j]>35)lit++;
  assert(lit>120,'signature should draw visible pixels '+name+' '+lit);hashes.add(crypto.createHash('sha256').update(data).digest('hex'));
  const x=(i%4)*212,y=Math.floor(i/4)*176;ac.fillStyle='#121a25';ac.fillRect(x,y,212,176);ac.fillStyle='#1b272c';ac.beginPath();ac.ellipse(x+106,y+106,101,61,0,0,Math.PI*2);ac.fill();
  const art=assets.get('assets/living/'+String(i).padStart(2,'0')+'.webp');ac.drawImage(art,x+28,y+36,68,68);
  ac.drawImage(assets.get('assets/living/00.webp'),x+113,y+36,62,62);
  ac.drawImage(effectCanvas,x,y);ac.fillStyle=color;ac.font='bold 12px system-ui';ac.fillText(name,x+8,y+166,196);
 }
 assert.equal(hashes.size,28,'all unique actual raster designs');
 // Verify status artwork is drawable without a glyph font, including the stun swirl.
 for(const key of JSON.parse(r('JSON.stringify(STATUS_ORDER)'))){
  ctx.clearRect(0,0,212,160);ctx.save();ctx.translate(106,80);ctx.strokeStyle=ctx.fillStyle='#eee';context.iconKey=key;
  r('drawStatusGlyph(ctx,iconKey,14)');ctx.restore();
  const pixels=ctx.getImageData(0,0,212,160).data;assert(pixels.some((v,i)=>i%4===3&&v>180),'status pictogram '+key);
 }
 // Render a real Earthshaker cast against three wild creatures with relic, freeze and chip bar.
 r('units=[make(0,4,3,1,false),make(4,3,3,1,false),make(5,3,4,1,false),make(8,4,4,1,false)];units[0].team=0;units[0].e=0;units[0].energy=100;round=1;visualAt=1000;visualDuration=480;visualImpactAt=null;castAbility(units[0],units.slice(1),[units[0]])');
 const b=els.board,cc=b.getContext('2d');r('draw(1100)');const pre=cc.getImageData(0,0,b.width,b.height).data;
 r('draw(1430)');const post=cc.getImageData(0,0,b.width,b.height).data;
 let changes=0,amber=0;for(let j=0;j<pre.length;j+=4){if(Math.abs(pre[j]-post[j])+Math.abs(pre[j+1]-post[j+1])+Math.abs(pre[j+2]-post[j+2])+Math.abs(pre[j+3]-post[j+3])>30)changes++;if(post[j]>230&&post[j+1]>150&&post[j+1]<235&&post[j+2]<125&&post[j+3]>150)amber++}
 assert(changes>1000,'real impact frame visibly differs');assert(amber>20,'visible amber impact/chip pixels');
 const out=createCanvas(b.width,b.height),c=out.getContext('2d');c.drawImage(els.terrain,0,0);c.drawImage(b,0,0);
 if(process.env.CRYPTARIUM_VFX_PREVIEW)fs.writeFileSync(process.env.CRYPTARIUM_VFX_PREVIEW,atlas.toBuffer('image/png'));
 if(process.env.CRYPTARIUM_EARTHSHAKER_PREVIEW)fs.writeFileSync(process.env.CRYPTARIUM_EARTHSHAKER_PREVIEW,out.toBuffer('image/png'));
 console.log('PASS: all 28 real Canvas signature rasters distinct, actual Earthshaker battle impact changes '+changes+' pixels; '+amber+' amber impact/chip pixels.');
})().catch(e=>{console.error(e);process.exitCode=1});
