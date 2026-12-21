/* Optional native raster test. npm install @napi-rs/canvas; node tests/packed-actors-native.cjs */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const names=['jersey-devil','black-shuck','nessie','jackalope','kelpie','banshee','kitsune','flatwoods-monster','cerberus','hydra','kraken','phoenix','nightcrawler','thunderbird','owlman','basilisk','selkie','tengu','will-o-the-wisp','griffin','oni','gargoyle','puca','leviathan','sphinx'],ids=[4,5,8,3,6,7,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27],assets=new Map();
 for(const name of names){const dir='assets/animations/'+name;for(const file of fs.readdirSync(dir).filter(f=>f.endsWith('.webp')))assets.set(dir+'/'+file,await loadImage(dir+'/'+file));}
 assert.equal(assets.size,75);
 const c=createCanvas(192,192),ctx=c.getContext('2d'),elements={},saved=new Map();
 const el=id=>elements[id]??={innerHTML:'',textContent:'',getBoundingClientRect:()=>({width:390,height:309}),getContext:()=>ctx};
 const context=vm.createContext({console,ctx,assets,Date,Math,performance:{now:()=>1000},document:{getElementById:el,createElement:()=>createCanvas(96,96),addEventListener(){},hidden:false},window:{matchMedia:()=>({matches:false,addEventListener(){}}),devicePixelRatio:2},localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},Image:class{},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setInterval:()=>1,clearInterval(){},prompt:()=>null});
 const r=s=>vm.runInContext(s,context);
 r(fs.readFileSync('game.js','utf8'));r('actorAtlas=(u,d)=>assets.get(actorAtlasPath(u,d))');
 const pixels=(i,m,d,f,v='natural')=>{
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,192,192);ctx.translate(96,192);
  assert(r('actorFrameImage(ctx,{i:'+i+',m:'+m+',variant:"'+v+'"},{direction:"'+d+'",frame:'+f+',mirror:'+(d==='left')+'},192,0)'), 'atlas draw');
  return ctx.getImageData(0,0,192,192).data;
 };
 const hash=p=>crypto.createHash('sha256').update(Buffer.from(p)).digest('hex');
 function bounds(p){let x0=192,y0=192,x1=-1,y1=-1,n=0;for(let y=0;y<192;y++)for(let x=0;x<192;x++)if(p[(y*192+x)*4+3]>32){n++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}return {x0,y0,x1,y1,n,h:y1-y0+1}}
 for(let index=0;index<ids.length;index++){const i=ids[index];
 const gallery=createCanvas(8*132,9*155),gc=gallery.getContext('2d');
 gc.fillStyle='#191326';gc.fillRect(0,0,gallery.width,gallery.height);let row=0;
 for(let m=0;m<3;m++)for(const d of ['front','back','right']){
  const hashes=new Set(),bb=[];
  for(let f=0;f<8;f++){const p=pixels(i,m,d,f),b=bounds(p);bb.push(b);
   assert(b.n>1300&&b.x0>=2&&b.x1<=189&&b.y0>=2&&b.y1>=172&&b.y1<=190,JSON.stringify({i,m,d,f,b}));
   hashes.add(hash(p));
  }
  assert.equal(hashes.size,8,'distinct artwork '+i+' '+m+' '+d);
  assert(bb[7].h<bb[0].h*.82,'death lowers character silhouette '+i+' '+m+' '+d+' '+bb[7].h+'/'+bb[0].h);
  for(const [col,f] of [0,1,2,3,4,5,6,7].entries()){
   pixels(i,m,d,f);gc.imageSmoothingEnabled=false;gc.drawImage(c,col*132,row*155,132,132);
  }
  gc.font='12px system-ui';gc.fillStyle='#eed5a7';gc.fillText(['Emergent','Awakened','Ascendant'][m]+'  •  '+d,4,row*155+145);
  row++;
 }
 // Verify true mirrored pixels, and variants recolored from the animated atlas.
 for(let m=0;m<3;m++){
  const right=pixels(i,m,'right',5),left=pixels(i,m,'left',5),recolored=pixels(i,m,'right',5,'gilded');
  let diff=0,opaque=0;
  for(let y=0;y<192;y++)for(let x=0;x<192;x++){
   const a=(y*192+x)*4,b=(y*192+191-x)*4;
   for(let k=0;k<4;k++)assert.equal(right[a+k],left[b+k],'mirror '+m);
   assert.equal(recolored[a+3],right[a+3],'variant alpha');
   if(right[a+3]>200){opaque++;if(Math.abs(right[a]-recolored[a])+Math.abs(right[a+1]-recolored[a+1])+Math.abs(right[a+2]-recolored[a+2])>15)diff++}
  }
  assert(diff/opaque>.4,'variant visibly changes pose');
 }
 if(process.env.CRYPTARIUM_ACTOR_PREVIEW)fs.writeFileSync(process.env.CRYPTARIUM_ACTOR_PREVIEW.replace(/\.png$/,'-'+names[index]+'.png'),gallery.toBuffer('image/png'));
 }
 console.log('PASS: 1800 distinct actual pixel cels, transparent safe margins, stable baselines, collapse silhouettes, exact mirrored profiles, animated variant recoloring and canvas draw.');
})().catch(e=>{console.error(e);process.exit(1)});
