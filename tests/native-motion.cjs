/* Optional native raster regression: npm install @napi-rs/canvas, then node tests/native-motion.cjs. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const assets=new Map();const files=['assets/arenas','assets/arena-props','assets/living','assets/evolved','assets/relics','assets/animations/bigfoot','assets/animations/mothman','assets/animations/chupacabra','assets/animations/jersey-devil','assets/animations/black-shuck','assets/animations/nessie'].flatMap(dir=>fs.readdirSync(dir).filter(f=>f.endsWith('.webp')).map(f=>dir+'/'+f));
 await Promise.all(files.map(async f=>{let im=await loadImage(f);assets.set(f,im)}));
 const elements={},saved=new Map();
 const el=id=>elements[id]??=Object.assign(id==='board'||id==='terrain'?createCanvas(780,617):{}, {innerHTML:'',textContent:'',getBoundingClientRect:()=>({width:390,height:309,left:0,top:0})});
 const context=vm.createContext({console,assets,Date,Math,performance:{now:()=>1000},document:{getElementById:el,createElement:()=>createCanvas(96,96),addEventListener(){},hidden:false},window:{matchMedia:()=>({matches:false,addEventListener(){}}),devicePixelRatio:2},localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},Image:class{},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setInterval:()=>1,clearInterval(){},prompt:()=>null});
 const run=s=>vm.runInContext(s,context);
 run(fs.readFileSync('game.js','utf8'));run('arenaImage=i=>assets.get(arenaPath(i));propImage=i=>assets.get(propPath(i));relicImage=i=>assets.get(relicPath(i));sprite=(i,m)=>assets.get(spritePath(i,m))||assets.get("assets/living/00.webp");actorAtlas=(u,d)=>assets.get(actorAtlasPath(u,d));go("Hunt")');
 const sample=()=>{let cv=elements.board;return cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data};
 const fraction=(a,b)=>{let changed=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])+Math.abs(a[i+3]-b[i+3])>20)changed++;return changed/(a.length/4)};
 for(let i=0;i<6;i++){
  run('area='+i+';motionMode="full";draw(1500)');let a=sample();run('draw(2100)');let b=sample(),d=fraction(a,b);assert(d>.015,'realm motion too subtle: '+i+' '+d);
  run('motionMode="reduced";draw(1500)');a=sample();run('draw(2100)');b=sample();assert.equal(fraction(a,b),0,'reduced motion should be still');
  console.log('Realm '+i+' changing overlay pixels '+(d*100).toFixed(1)+'%; reduced still.');
 }
 // Native raster check for actual evolved art and every tier badge.
 run('area=0;P.owned[0].m=0;P.owned[1].m=1;P.owned[2].m=2;setup(false);motionMode="reduced";draw(2100)');
 const tiers=JSON.parse(run('JSON.stringify(units.filter(u=>!u.team).map(u=>({m:u.m,...unitBarLayout(u,point(u))})))'));
 assert.deepEqual(tiers.map(t=>t.m),[0,1,2]);
 const cv=elements.board,c=cv.getContext('2d'),sx=cv.width/550,sy=cv.height/435;
 for(const tier of tiers){const w=Math.floor(tier.badgeWidth*sx)-2,h=Math.floor(tier.badgeHeight*sy)-2,region=c.getImageData(Math.ceil(tier.tierX*sx)+1,Math.ceil(tier.tierY*sy)+1,w,h).data;let opaque=0,bright=0;for(let i=0;i<region.length;i+=4){if(region[i+3]>190)opaque++;if(region[i]+region[i+1]+region[i+2]>490&&region[i+3]>180)bright++}assert(opaque>w*h*.70,'tier '+tier.m+' badge background visible');assert(bright>3,'tier '+tier.m+' badge letter visible')}
 if(process.env.CRYPTARIUM_PREVIEW){const composite=createCanvas(cv.width,cv.height),cc=composite.getContext('2d');cc.drawImage(elements.terrain,0,0);cc.drawImage(elements.board,0,0);fs.writeFileSync(process.env.CRYPTARIUM_PREVIEW,composite.toBuffer('image/png'))}
 console.log('Native raster: all three evolution tiers and their badges rendered.');
 // Verify real icon pixels in the layout shared with touch hit targets.
 run('motionMode="reduced";draw(2100)');const withoutRelics=sample();
 run('P.relics=[0,2,8];P.owned[0].e=0;P.owned[1].e=2;P.owned[2].e=8;setup(false);draw(2100)');
 const withRelics=sample(),targets=JSON.parse(run('JSON.stringify(fieldRelicTargets.map(({u,x,y,size})=>({e:u.e,x,y,size})))'));
 assert.deepEqual(targets.map(t=>t.e).sort((a,b)=>a-b),[0,2,8]);
 for(const t of targets){const x0=Math.ceil(t.x*sx),y0=Math.ceil(t.y*sy),w=Math.floor(t.size*sx)-1,h=Math.floor(t.size*sy)-1;let diff=0,opaque=0;for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const i=4*(y*cv.width+x);if(withRelics[i+3]>200)opaque++;if([0,1,2,3].reduce((n,k)=>n+Math.abs(withRelics[i+k]-withoutRelics[i+k]),0)>20)diff++}assert(opaque>w*h*.85,'icon opaque '+t.e);assert(diff>w*h*.65,'icon adds visible pixels '+t.e); }
 console.log('Native raster: equipped relic artwork appears in compact battle indicators, using the same coordinates as tap inspection.');
 if(process.env.CRYPTARIUM_RELIC_PREVIEW){const composite=createCanvas(cv.width,cv.height),cc=composite.getContext('2d');cc.drawImage(elements.terrain,0,0);cc.drawImage(elements.board,0,0);fs.writeFileSync(process.env.CRYPTARIUM_RELIC_PREVIEW,composite.toBuffer('image/png'))}
 run('P.owned[0].e=-1;P.owned[1].e=-1;P.owned[2].e=-1;setup(false)');

 // Real pixel recoloring via the shared DOM/battle renderer, without browser-only Canvas filter.
 const original=assets.get('assets/living/00.webp'),raw=createCanvas(original.naturalWidth,original.naturalHeight),rc=raw.getContext('2d');rc.drawImage(original,0,0);const basePixels=rc.getImageData(0,0,raw.width,raw.height).data;
 const variants=['albino','gilded','spectral','voidborn','bloodmoon','anomaly'],hashes=new Set();
 run('P.owned[0].m=0;P.owned[0].variant="natural";P.owned[0].anomaly=false;setup(false);motionMode="reduced";draw(2200)');const naturalBattle=sample();
 const cards=[];
 for(const v of variants){
   const spec=v==='anomaly'?'{anomaly:true}':`{variant:'${v}'}`;
   const colored=run(`variantCanvas(assets.get('assets/living/00.webp'),${spec},'assets/living/00.webp')`);
   assert.notEqual(colored,original,'actual pixel canvas for '+v);assert.equal(colored.width,original.naturalWidth);assert.equal(colored.height,original.naturalHeight);
   const pixels=colored.getContext('2d').getImageData(0,0,colored.width,colored.height).data;let opaque=0,changed=0;for(let i=0;i<pixels.length;i+=4){assert.equal(pixels[i+3],basePixels[i+3],'alpha preserved');if(basePixels[i+3]>200){opaque++;if(Math.abs(pixels[i]-basePixels[i])+Math.abs(pixels[i+1]-basePixels[i+1])+Math.abs(pixels[i+2]-basePixels[i+2])>20)changed++}}
   assert(changed/opaque>.35,'palette visibly differs from original: '+v);hashes.add(crypto.createHash('sha256').update(Buffer.from(pixels)).digest('hex'));cards.push({v,colored});
   run(`P.owned[0].variant='${v==='anomaly'?'natural':v}';P.owned[0].anomaly=${v==='anomaly'};setup(false);draw(2200)`);assert(fraction(naturalBattle,sample())>.001,'battle overlay shows variant '+v);
 }
 assert.equal(hashes.size,6);console.log('Native raster: all five named variant palettes plus anomaly change real sprite pixels and the battle overlay, preserving transparency.');
 if(process.env.CRYPTARIUM_CARD_PREVIEW){const bg=await loadImage('assets/card-scenes/00.webp'),preview=createCanvas(570,394),pc=preview.getContext('2d'),colors=['#e8edf0','#ffd36a','#92d9ff','#cc9dff','#ff778d','#78eee7'];for(let k=0;k<cards.length;k++){const {v,colored}=cards[k],x=k%3*190,y=Math.floor(k/3)*197;pc.fillStyle='#101a20';pc.fillRect(x,y,190,197);pc.strokeStyle=colors[k];pc.lineWidth=2;pc.strokeRect(x+3,y+3,184,191);pc.drawImage(bg,(bg.width-bg.height)/2,0,bg.height,bg.height,x+8,y+8,174,156);pc.fillStyle='rgba(9,14,18,.15)';pc.fillRect(x+8,y+8,174,156);pc.drawImage(colored,x+33,y+24,124,124);pc.fillStyle=colors[k];pc.font='bold 13px sans-serif';pc.textAlign='center';pc.fillText(v.toUpperCase(),x+95,y+181)}fs.writeFileSync(process.env.CRYPTARIUM_CARD_PREVIEW,preview.toBuffer('image/png'));}

 // Compact creatures use real sprite pixels in all three bands on the live arena.
 run('for(const [i,m] of [[4,0],[5,1],[8,2]]){if(!P.owned[i])addIndividual(i,{l:6,x:0,m,e:-1,variant:"natural"});Object.assign(P.owned[i],{m,e:-1,variant:"natural",anomaly:false})}P.team=[{i:4,r:4,c:1},{i:5,r:4,c:3},{i:8,r:4,c:5}];setup(false);motionMode="reduced";draw(2100)');
 assert.deepEqual(JSON.parse(run('JSON.stringify(units.filter(u=>!u.team).map(u=>[u.i,u.m]))')),[[4,0],[5,1],[8,2]]);
 const compactNatural=sample();
 run('P.owned[5].variant="gilded";setup(false);draw(2100)');
 assert(fraction(compactNatural,sample())>.0006,'compact palette changes real battle pixels');
 run('motionMode="full";phase="fight";visualAt=2100;visualDuration=500;for(const u of units.filter(u=>!u.team))actVisual(u,units.find(v=>v.team),"attack");visualAt=null;visualDuration=0;draw(2325)');
 assert(fraction(compactNatural,sample())>.002,'compact actors animate on battle canvas');
 if(process.env.CRYPTARIUM_PACKED_PREVIEW){const composite=createCanvas(cv.width,cv.height),cc=composite.getContext('2d');cc.drawImage(elements.terrain,0,0);cc.drawImage(elements.board,0,0);fs.writeFileSync(process.env.CRYPTARIUM_PACKED_PREVIEW,composite.toBuffer('image/png'))}
 console.log('Native raster: compact species render in all three evolution bands, animate on the arena and retain variant coloration.');

})().catch(e=>{console.error(e);process.exit(1)});
