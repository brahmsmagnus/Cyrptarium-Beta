/* Real raster checks for workshop clipping and corrected Mothman profile. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const profiles=[[0,'bigfoot',16],[1,'mothman',16],[2,'chupacabra',16],[4,'jersey-devil',8],[5,'black-shuck',8],[8,'nessie',8]],assets=new Map();
 for(const [,name] of profiles){const dir='assets/animations/'+name;for(const f of fs.readdirSync(dir).filter(v=>v.endsWith('.webp'))){const file=dir+'/'+f;assets.set(file,await loadImage(file));}}
 const cv=createCanvas(256,256),ctx=cv.getContext('2d'),elements={},saved=new Map(),el=id=>elements[id]??={innerHTML:'',textContent:'',getContext:()=>ctx,getBoundingClientRect:()=>({width:390,height:309})};
 const vmCtx=vm.createContext({console,ctx,assets,Date,Math,performance:{now:()=>1000},document:{getElementById:el,createElement:()=>createCanvas(96,96),addEventListener(){},hidden:false},window:{matchMedia:()=>({matches:false,addEventListener(){}}),devicePixelRatio:2},localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},Image:class{},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setInterval:()=>1,clearInterval(){},prompt:()=>null});
 const r=s=>vm.runInContext(s,vmCtx);
 r(fs.readFileSync('game.js','utf8'));r('actorAtlas=(u,d)=>assets.get(actorAtlasPath(u,d))');
 let count=0;
 for(const [i,name,frames] of profiles)for(let m=0;m<3;m++)for(const d of ['front','back','right','left'])for(let f=0;f<frames;f++){
  // Exercise the maximum flight offset for every pose, not just idle.
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,256,256);
  assert(r(`(()=>{const g=actorLabGeometry(256,256,-12);ctx.translate(g.x,g.baseline);return actorFrameImage(ctx,{i:${i},m:${m},variant:"natural"},{direction:"${d}",frame:${f},mirror:${d==='left'}},g.size,1)})()`));
  const p=ctx.getImageData(0,0,256,256).data;let n=0,x0=256,y0=256,x1=-1,y1=-1;
  for(let y=0;y<256;y++)for(let x=0;x<256;x++)if(p[(y*256+x)*4+3]>32){n++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  assert(n>1300&&x0>=8&&x1<=247&&y0>=8&&y1<=247,JSON.stringify({i,m,d,f,n,x0,y0,x1,y1}));count++;
 }
 // Right-facing signature cels must have a bright red eye on the right side,
 // not two central forward-facing eyes (the original user-reported failure).
 const eyeCanvas=createCanvas(192,192),ec=eyeCanvas.getContext('2d');
 for(let m=0;m<3;m++){
  const im=assets.get('assets/animations/mothman/'+m+'-right.webp');
  ec.clearRect(0,0,192,192);ec.drawImage(im,384,384,192,192,0,0,192,192);
  const p=ec.getImageData(0,0,192,192).data;let eyes=0;
  for(let y=50;y<93;y++)for(let x=125;x<165;x++){const j=(y*192+x)*4;if(p[j+3]>200&&p[j]>160&&p[j]>p[j+1]*1.7&&p[j]>p[j+2]*1.5)eyes++}
  assert(eyes>=12,'right-facing eye visible in corrected cast tier '+m+': '+eyes);
 }
 console.log('PASS: '+count+' actual workshop raster poses with safe head/wing margins at maximum lift, and visible right-side eye in all three Mothman signature poses.');
})().catch(e=>{console.error(e);process.exit(1)});
