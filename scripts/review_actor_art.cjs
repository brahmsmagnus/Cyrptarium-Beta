/*
 * Mandatory visual review artifact, not an automatic anatomy classifier.
 * Usage: node scripts/review_actor_art.cjs 8 nessie /tmp/actor-review [atlas-folder]
 * Needs @napi-rs/canvas. Original evolution portraits and every actual packed
 * or legacy cel are shown at enlarged and in-battle size. No network/API.
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..');
const directions=['front','back','right','left'];
const legacy=['idle','breathe','hurt','recover','stride A','stride B','stride C','stride D','windup','strike','signature','recovery','stagger','fall','collapse','defeat'];
const compact=['idle','breathe','stride A','stride B','strike','signature','hurt','defeat'];
const forms=['Emergent I','Awakened II','Ascendant III'];
const scales=[1,1.10,1.21],tile=192;
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const referenceFile=(id,m)=>path.join(root,'assets',m?'evolved/'+String(id).padStart(2,'0')+'-'+m+'.webp':'living/'+String(id).padStart(2,'0')+'.webp');
async function review(id,slug,out,atlasDir=path.join(root,'assets','animations',slug)){
 if(!Number.isInteger(id)||id<0||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw Error('Usage: species-id creature-slug output-directory [atlas-folder]');
 fs.mkdirSync(out,{recursive:true});
 const packed=fs.existsSync(path.join(atlasDir,'packed-front.webp')),labels=packed?compact:legacy;
 const records=[],atlasHashes={},portraitHashes={};
 for(let m=0;m<3;m++){
  const portraitFile=referenceFile(id,m);portraitHashes[m]=sha(portraitFile);
  const portrait=await loadImage(portraitFile),imgs={};
  for(const d of directions.slice(0,3)){
   const name=(packed?'packed':m)+'-'+d+'.webp',file=path.join(atlasDir,name),img=await loadImage(file);atlasHashes[name]=sha(file);
   if(img.width!==768||img.height!==(packed?1152:768))throw Error('Unexpected atlas dimensions for '+d);
   imgs[d]=img;
  }
  const frameRows=labels.length/4;const width=4*276+128,height=210+directions.length*frameRows*224;
  const cv=createCanvas(width,height),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  c.fillStyle='#171225';c.fillRect(0,0,width,height);c.fillStyle='#efcd9b';c.font='bold 22px sans-serif';c.fillText(slug+' — '+forms[m],16,28);
  c.font='14px sans-serif';c.fillStyle='#ded3e7';c.fillText('Original portrait  •  reference anatomy, markings and proportion',205,58);
  c.drawImage(portrait,18,40,160,160);
  c.fillText('Each cell: source sprite at 1× (192 px) + actual battle-scale sample (63–76 px).',205,85);
  c.fillText('Inspect every pose and direction: head/jaw/eye, limbs, fins/wing attachment, distinctive markings.',205,108);
  c.fillText('Rear must turn the whole anatomy; strike/idle/defeat must retain the same creature and direction.',205,130);
  const sampleSize=Math.round(63*scales[m]);
  c.fillText('Check mobile legibility before approval. Transparent cells alone do not certify anatomy.',205,153);
  for(const [dIndex,d] of directions.entries()){
   const im=imgs[d==='left'?'right':d],mirrored=d==='left';
   for(let f=0;f<labels.length;f++){
    const frame=f+(packed?8*m:0),sx=frame%4*tile,sy=Math.floor(frame/4)*tile,x=128+276*(f%4),y=210+224*(dIndex*frameRows+Math.floor(f/4));
    if(f%4===0){c.fillStyle='#dfc598';c.font='bold 17px sans-serif';c.fillText(d.toUpperCase(),12,y+26);c.font='13px sans-serif';c.fillText(mirrored?'mirrored':'native',12,y+46);}
    c.fillStyle='#251c34';c.fillRect(x+1,y+1,274,220);
    c.fillStyle='#d7c4e3';c.font='13px sans-serif';c.fillText(f+' · '+labels[f],x+7,y+17);
    function draw(dx,dy,size){
     c.save();if(mirrored){c.translate(dx+size,dy);c.scale(-1,1);dx=0;dy=0;}
     c.drawImage(im,sx,sy,tile,tile,dx,dy,size,size);c.restore();
    }
    draw(x+3,y+24,tile);draw(x+195,y+212-sampleSize,sampleSize);
    records.push({form:m,direction:d,frame:f,action:labels[f],checked:false});
   }
  }
  fs.writeFileSync(path.join(out,slug+'-form-'+(m+1)+'.png'),cv.toBuffer('image/png'));
 }
 // Empty checkboxes deliberately require actual visual judgment before sign-off.
 const checklist={speciesId:id,slug,reference:'original evolution portraits',layout:packed?'compact-8':'legacy-16',poseCount:records.length,atlasHashes,portraitHashes,approved:false,reviewedBy:'',notes:'',poses:records};
 fs.writeFileSync(path.join(out,slug+'-review.json'),JSON.stringify(checklist,null,2)+'\n');
 console.log('Review sheets: '+slug+' | '+records.length+' views/poses including mirrored left. Visual approval is still required.');
 return checklist;
}
if(require.main===module){const [id,slug,out,dir]=process.argv.slice(2);if(!out)throw Error('Usage: species-id creature-slug output-directory [atlas-folder]');review(Number(id),slug,out,dir).catch(e=>{console.error(e);process.exit(1)});}
function validateCompactApproval(manifest,candidate){
 const slug=manifest.slug,id=manifest.speciesId;
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug||'')||!Number.isInteger(id)||id<0||id>=28||manifest.layout!=='compact-8')throw Error('Not a valid compact original-creature review');
 if(manifest.approved!==true||!manifest.reviewedBy?.trim()||!manifest.notes?.trim())throw Error('Visual review not signed off');
 const expected=new Set();
 for(let m=0;m<3;m++)for(const direction of directions)for(let f=0;f<compact.length;f++)expected.add(m+'|'+direction+'|'+f);
 if(manifest.poseCount!==expected.size||manifest.poses?.length!==expected.size)throw Error('Missing visual review frames');
 for(const p of manifest.poses){
  const key=p.form+'|'+p.direction+'|'+p.frame;
  if(p.checked!==true||p.action!==compact[p.frame]||!expected.delete(key))throw Error('Unchecked, wrong or repeated pose '+key);
 }
 if(expected.size)throw Error('Missing poses');
 for(const d of directions.slice(0,3)){const f='packed-'+d+'.webp';if(sha(path.join(candidate,f))!==manifest.atlasHashes?.[f])throw Error('Atlas changed since visual review: '+f)}
 for(let m=0;m<3;m++)if(sha(referenceFile(id,m))!==manifest.portraitHashes?.[m])throw Error('Reference portrait changed since review: '+m);
 return true;
}
module.exports={review,validateCompactApproval};
