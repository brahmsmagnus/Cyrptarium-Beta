/* Replace one pose for three legacy evolution atlases from a single 3-sprite strip.
 * Usage: node scripts/replace_actor_cels.cjs source.png folder frame view
 * Requires ImageMagick 7. Preserve the existing atlas grid and foot baseline.
 */
'use strict';
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const [src,folder,index,view]=process.argv.slice(2),f=Number(index);
if(!src||!folder||!/^(front|back|right)$/.test(view||'')||!Number.isInteger(f)||f<0||f>15)throw Error('source.png folder frame front|back|right required');
const magick=a=>execFileSync('magick',a,{encoding:'utf8',env:{...process.env,MAGICK_THREAD_LIMIT:'2'}});
const [W,H]=magick(['identify','-format','%w %h',src]).trim().split(' ').map(Number);
const parts=magick([src,'-alpha','extract','-threshold','15%','-define','connected-components:verbose=true','-connected-components','8','null:']).split('\n').map(s=>s.match(/^\s*\d+:\s+(\d+)x(\d+)\+(\d+)\+(\d+)\s+([\d.]+),([\d.]+)\s+(\d+)\s+srgb\(255,255,255\)/)).filter(Boolean).map(m=>({w:+m[1],h:+m[2],x:+m[3],y:+m[4],cx:+m[5],cy:+m[6],area:+m[7]}));
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'cryptarium-replace-'));
try{
 for(let m=0;m<3;m++){
  const inBand=parts.filter(c=>Math.min(2,Math.floor(c.cx/W*3))===m).sort((a,b)=>b.area-a.area),main=inBand[0];
  if(!main||main.area<W*H*.03||main.w>W*.4||main.h>H)throw Error('Missing or crossing pose: '+m);
  const group=inBand.filter(c=>c===main||c.area>=12&&Math.max(0,c.x-main.x-main.w,main.x-c.x-c.w,c.y-main.y-main.h,main.y-c.y-c.h)<H*.08);
  const x=Math.max(0,Math.min(...group.map(c=>c.x))-2),y=Math.max(0,Math.min(...group.map(c=>c.y))-2),w=Math.min(W-x,Math.max(...group.map(c=>c.x+c.w))-x+2),h=Math.min(H-y,Math.max(...group.map(c=>c.y+c.h))-y+2);
  const scale=Math.min(184/w,178/h),nw=Math.round(w*scale),nh=Math.round(h*scale);
  const cell=path.join(temp,m+'.png'),target=path.join(folder,m+'-'+view+'.webp'),out=path.join(temp,m+'.webp');
  magick([src,'-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-filter','point','-resize',nw+'x'+nh+'!','-background','none','-gravity','south','-extent','192x192+0-6',cell]);
  // Copy replaces the whole RGBA cell, rather than painting over the old pose.
  magick([target,cell,'-gravity','northwest','-geometry','+'+((f%4)*192)+'+'+(Math.floor(f/4)*192),'-compose','Copy','-composite','-define','webp:lossless=false','-define','webp:alpha-quality=100','-define','webp:method=5','-quality','95',out]);
  if(magick(['identify','-format','%w %h',out]).trim()!=='768 768')throw Error('Unexpected atlas dimensions');
 }
 for(let m=0;m<3;m++)fs.copyFileSync(path.join(temp,m+'.webp'),path.join(folder,m+'-'+view+'.webp'));
 console.log('Replaced cel '+f+' for all three '+view+' atlases.');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
