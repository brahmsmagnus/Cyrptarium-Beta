/* Optional native raster regression: npm install @napi-rs/canvas, then node tests/native-motion.cjs. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const assets=new Map();const files=['assets/arenas','assets/arena-props','assets/living','assets/evolved'].flatMap(dir=>fs.readdirSync(dir).filter(f=>f.endsWith('.webp')).map(f=>dir+'/'+f));
 await Promise.all(files.map(async f=>{let im=await loadImage(f);assets.set(f,im)}));
 const elements={},saved=new Map();
 const el=id=>elements[id]??=Object.assign(id==='board'||id==='terrain'?createCanvas(780,617):{}, {innerHTML:'',textContent:'',getBoundingClientRect:()=>({width:390,height:309,left:0,top:0})});
 const context=vm.createContext({console,assets,Date,Math,performance:{now:()=>1000},document:{getElementById:el,createElement:()=>createCanvas(96,96),addEventListener(){},hidden:false},window:{matchMedia:()=>({matches:false,addEventListener(){}}),devicePixelRatio:2},localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},Image:class{},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setInterval:()=>1,clearInterval(){},prompt:()=>null});
 const run=s=>vm.runInContext(s,context);
 run(fs.readFileSync('game.js','utf8'));run('arenaImage=i=>assets.get(arenaPath(i));propImage=i=>assets.get(propPath(i));sprite=(i,m)=>assets.get(spritePath(i,m))||assets.get("assets/living/00.webp");go("Hunt")');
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
 for(const tier of tiers){const w=Math.floor(tier.badgeWidth*sx)-2,h=Math.floor(12*sy)-2,region=c.getImageData(Math.ceil(tier.tierX*sx)+1,Math.ceil((tier.top-4)*sy)+1,w,h).data;let opaque=0,bright=0;for(let i=0;i<region.length;i+=4){if(region[i+3]>190)opaque++;if(region[i]+region[i+1]+region[i+2]>490&&region[i+3]>180)bright++}assert(opaque>w*h*.70,'tier '+tier.m+' badge background visible');assert(bright>3,'tier '+tier.m+' badge letter visible')}
 if(process.env.CRYPTARIUM_PREVIEW){const composite=createCanvas(cv.width,cv.height),cc=composite.getContext('2d');cc.drawImage(elements.terrain,0,0);cc.drawImage(elements.board,0,0);fs.writeFileSync(process.env.CRYPTARIUM_PREVIEW,composite.toBuffer('image/png'))}
 console.log('Native raster: all three evolution tiers and their badges rendered.');
})().catch(e=>{console.error(e);process.exit(1)});
