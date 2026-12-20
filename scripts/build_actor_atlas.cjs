/* Normalize independently illustrated pose cels on a fixed foot baseline.
 * Usage: node scripts/build_actor_atlas.cjs source.png target.webp
 * Requires ImageMagick 7, transparent square source with 4×4 distinct poses.
 */
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const [src,out]=process.argv.slice(2);if(!src||!out)throw Error('source.png target.webp required');
const magick=(args)=>execFileSync('magick',args,{encoding:'utf8',env:{...process.env,MAGICK_THREAD_LIMIT:'2'}});
const [W,H]=magick(['identify','-format','%w %h',src]).trim().split(' ').map(Number);
const components=magick([src,'-alpha','extract','-threshold','15%','-define','connected-components:verbose=true','-connected-components','8','null:']).split('\n').map(s=>s.match(/^\s*\d+:\s+(\d+)x(\d+)\+(\d+)\+(\d+)\s+([\d.]+),([\d.]+)\s+(\d+)\s+srgb\(255,255,255\)/)).filter(Boolean).map(m=>({w:+m[1],h:+m[2],x:+m[3],y:+m[4],cx:+m[5],cy:+m[6],area:+m[7]}));
const cells=Array.from({length:16},(_,i)=>components.filter(c=>Math.floor(c.cx/W*4)===i%4&&Math.floor(c.cy/H*4)===Math.floor(i/4)).sort((a,b)=>b.area-a.area)[0]);
if(cells.some(c=>!c||c.area<W*H*.003))throw Error('Missing or disconnected pose '+JSON.stringify(cells));
const scale=174/((cells[0].h+cells[1].h)/2),temp=fs.mkdtempSync(path.join(os.tmpdir(),'cryptarium-atlas-'));
try{
 const paths=cells.map((b,i)=>{
  // Connected components cross nominal grid boundaries occasionally (an
  // outstretched fist or fallen body). Crop by actual opaque bounding box.
  const x=Math.max(0,b.x-2),y=Math.max(0,b.y-2),w=Math.min(W-x,b.w+4),h=Math.min(H-y,b.h+4);
  const deathHeight=[161,142,110,88],heightCap=i>=12?deathHeight[i-12]:179;
  const ratio=Math.min(scale,184/w,heightCap/h),nw=Math.round(w*ratio),nh=Math.round(h*ratio);
  const f=path.join(temp,i+'.png');
  magick([src,'-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-filter','point','-resize',nw+'x'+nh+'!','-background','none','-gravity','south','-extent','192x192+0-6',f]);
  return f;
 });
 // Ensure a fixed 192px cell grid, transparent border, high-quality color and lossless alpha.
 magick(['montage',...paths,'-tile','4x4','-geometry','192x192+0+0','-background','none','-alpha','on','-define','webp:lossless=false','-define','webp:alpha-quality=100','-define','webp:method=5','-quality','95',out]);
 console.log(out+' '+fs.statSync(out).size+' bytes, 16 cels; native neutral height '+cells[0].h+'px');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
