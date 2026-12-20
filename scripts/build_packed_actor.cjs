/* Compact 3-form actor pipeline. Requires ImageMagick 7.
 * node scripts/build_packed_actor.cjs source.png destination.webp [rectangles.json] [--mirror=19]
 * 4 columns × 6 rows: pairs of rows = evolution I / II / III.
 * Each pair: idle, breathe, stride A, stride B, strike, signature, hurt, defeat.
 * A 24-element optional array of [x,y,w,h] can correct an irregular source grid.
 * No per-frame recoloring or geometry synthesis; the output retains the illustrated poses.
 */
'use strict';
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const [src,out,...opts]=process.argv.slice(2);if(!src||!out)throw Error('source.png destination.webp required');
const rects=opts.find(o=>!o.startsWith('--')),mirrorOpt=opts.find(o=>o.startsWith('--mirror='));
const mirrored=new Set(mirrorOpt?mirrorOpt.slice(9).split(',').map(Number):[]);
if([...mirrored].some(v=>!Number.isInteger(v)||v<0||v>=24))throw Error('Invalid mirror cell index');

const magick=args=>execFileSync('magick',args,{encoding:'utf8',env:{...process.env,MAGICK_THREAD_LIMIT:'2'}});
const [W,H]=magick(['identify','-format','%w %h',src]).trim().split(' ').map(Number);
const cols=4,rows=6,tile=192,count=cols*rows;
const parts=magick([src,'-alpha','extract','-threshold','15%','-define','connected-components:verbose=true','-connected-components','8','null:']).split('\n').map(s=>s.match(/^\s*\d+:\s+(\d+)x(\d+)\+(\d+)\+(\d+)\s+([\d.]+),([\d.]+)\s+(\d+)\s+srgb\(255,255,255\)/)).filter(Boolean).map(m=>({w:+m[1],h:+m[2],x:+m[3],y:+m[4],cx:+m[5],cy:+m[6],area:+m[7]}));
const belongs=(c,i)=>Math.min(cols-1,Math.floor(c.cx/W*cols))===i%cols&&Math.min(rows-1,Math.floor(c.cy/H*rows))===Math.floor(i/cols);
const primary=Array.from({length:count},(_,i)=>parts.filter(c=>belongs(c,i)).sort((a,b)=>b.area-a.area)[0]);
let cells;
if(rects){
 cells=JSON.parse(fs.readFileSync(rects,'utf8')).map(([x,y,w,h])=>({x,y,w,h}));
 if(cells.length!==count||cells.some(b=>!Number.isInteger(b.x)||!Number.isInteger(b.y)||!Number.isInteger(b.w)||!Number.isInteger(b.h)||b.x<0||b.y<0||b.w<15||b.h<15||b.x+b.w>W||b.y+b.h>H))throw Error('Invalid 24-cell rectangle manifest');
}else{
 const invalid=primary.map((c,i)=>!c||c.area<W*H*.0011||c.w>W/cols*1.38||c.h>H/rows*1.38?i:null).filter(i=>i!==null);
 if(invalid.length)throw Error('Missing or overlapping pose(s) '+invalid.join(', ')+'; inspect source or provide rectangles');
 cells=primary.map((b,i)=>{
  const others=parts.filter(c=>c!==b&&!primary.includes(c)&&c.area>=12&&belongs(c,i)&&Math.max(0,c.x-b.x-b.w,b.x-c.x-c.w,c.y-b.y-b.h,b.y-c.y-c.h)<Math.min(W,H)*.045);
  const group=[b,...others],x=Math.min(...group.map(c=>c.x)),y=Math.min(...group.map(c=>c.y));
  return {x,y,w:Math.max(...group.map(c=>c.x+c.w))-x,h:Math.max(...group.map(c=>c.y+c.h))-y};
 });
}
// Position each pose on a shared contact baseline. Uniform scale within an
// evolution & direction prevents a character suddenly shrinking on an attack.
// Use separate evolution bands; the game's existing evolution scale provides
// the size progression during actual combat.
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'cryptarium-compact-'));
try{
 const crops=cells.map(b=>({x:Math.max(0,b.x-1),y:Math.max(0,b.y-1),w:Math.min(W-Math.max(0,b.x-1),b.w+2),h:Math.min(H-Math.max(0,b.y-1),b.h+2)}));
 const scales=[0,1,2].map(m=>{const b=crops.slice(m*8,m*8+8);return Math.min(174/Math.max(b[0].h,b[1].h),184/Math.max(...b.map(c=>c.w)),178/Math.max(...b.slice(0,7).map(c=>c.h)))});
 const files=crops.map((b,i)=>{
  const scale=Math.min(scales[Math.floor(i/8)],i%8===7?105/b.h:178/b.h);
  const nw=Math.round(b.w*scale),nh=Math.round(b.h*scale),f=path.join(temp,i+'.png');
  magick([src,'-crop',b.w+'x'+b.h+'+'+b.x+'+'+b.y,'+repage',...(mirrored.has(i)?['-flop']:[]),'-filter','point','-resize',nw+'x'+nh+'!','-background','none','-gravity','south','-extent',tile+'x'+tile+'+0-6',f]);
  return f;
 });
 fs.mkdirSync(path.dirname(out),{recursive:true});
 magick(['montage',...files,'-tile','4x6','-geometry','192x192+0+0','-background','none','-alpha','on','-define','webp:lossless=false','-define','webp:alpha-quality=100','-define','webp:method=5','-quality','95',out]);
 const [w,h]=magick(['identify','-format','%w %h',out]).trim().split(' ').map(Number);
 if(w!==768||h!==1152)throw Error('Unexpected atlas dimensions '+w+'×'+h);
 console.log(out+' '+fs.statSync(out).size+' bytes: 24 illustrated cels, 3 distinct evolution bands');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
