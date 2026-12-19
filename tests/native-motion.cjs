/* Optional native raster regression: npm install @napi-rs/canvas, then node tests/native-motion.cjs. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const assets=new Map();const files=['assets/arenas','assets/arena-props','assets/living'].flatMap(dir=>fs.readdirSync(dir).filter(f=>f.endsWith('.webp')).map(f=>dir+'/'+f));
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
})().catch(e=>{console.error(e);process.exit(1)});
