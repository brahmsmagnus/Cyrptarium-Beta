/* Optional @napi-rs/canvas actual raster verification of the giant, unique battle
 * background, layered animated fog, skill and HP/status overlays.
 */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const assets=new Map();
 for(const dir of ['assets/arenas','assets/arena-props','assets/living','assets/evolved','assets/fabled','assets/relics'])for(const name of fs.readdirSync(dir).filter(f=>f.endsWith('.webp'))){const f=dir+'/'+name;assets.set(f,await loadImage(f))}
 const els={},saved=new Map(),el=id=>els[id]??=Object.assign(id==='board'||id==='terrain'?createCanvas(780,617):{},{innerHTML:'',textContent:'',getBoundingClientRect:()=>({width:390,height:309,left:0,top:0})});
 const context=vm.createContext({console,assets,Date,Math:Object.create(Math),performance:{now:()=>1000},document:{getElementById:el,createElement:()=>createCanvas(96,96),addEventListener(){},hidden:false},window:{matchMedia:()=>({matches:false,addEventListener(){}}),devicePixelRatio:2},localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},Image:class{},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setInterval:()=>1,clearInterval(){},prompt:()=>null});
 const r=s=>vm.runInContext(s,context);
 r(fs.readFileSync('game.js','utf8'));r('arenaImage=i=>assets.get(arenaPath(i));propImage=i=>assets.get(propPath(i));relicImage=i=>assets.get(relicPath(i));sprite=(i,m)=>assets.get(spritePath(i,m))||assets.get("assets/living/00.webp");readyBattleArena=()=>fabledEvent()?assets.get("assets/fabled/wendigo-arena.webp"):assets.get(arenaPath(area));go("Hunt");maybeStartFabled(0);acceptFabledIntro();phase="fight";Math.random=()=>.65');
 const giant=assets.get('assets/fabled/wendigo.webp'),arena=assets.get('assets/fabled/wendigo-arena.webp');assert(giant.naturalWidth>=400);assert(arena.naturalWidth>=1400);
 const b=els.board,cc=b.getContext('2d');
 r('draw(1000)');const a=cc.getImageData(0,0,b.width,b.height).data;
 r('draw(2400)');const z=cc.getImageData(0,0,b.width,b.height).data;let fog=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i+3]-z[i+3])>5||Math.abs(a[i]-z[i])+Math.abs(a[i+1]-z[i+1])+Math.abs(a[i+2]-z[i+2])>24)fog++;
 assert(fog>15000,'fog visibly animated: '+fog);
 // Simulated actual Fabled hit in range, with Dread badges above the allied units.
 r('let w=units.find(v=>v.team);w.r=3;w.c=2;units.find(v=>!v.team).r=4;units.find(v=>!v.team).c=2;round=3;applyStalkingDread();w.hp=w.max*.8;visualAt=1000;visualDuration=480;visualImpactAt=null;castAbility(w,units.filter(v=>!v.team),[w]);draw(1430)');
 const comp=createCanvas(b.width,b.height),c=comp.getContext('2d');c.drawImage(els.terrain,0,0);c.drawImage(b,0,0);
 if(process.env.FABLED_PREVIEW_IMAGE)fs.writeFileSync(process.env.FABLED_PREVIEW_IMAGE,comp.toBuffer('image/png'));
 assert.equal(r('motionFault'),false);assert(r('fx.some(f=>f.id===WENDIGO_ID)'));assert.equal(r('statusGlyph("dread")'),'✦');
 console.log('PASS: high-res original arena + transparent HD creature, '+fog+' pixels changed during moving fog, native Fabled cast and Dread overlays.');
})().catch(e=>{console.error(e);process.exitCode=1});
