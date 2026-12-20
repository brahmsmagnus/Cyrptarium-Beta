/* Two-phase compact actor pipeline. Render review sheets BEFORE installing.
 * Stage: node scripts/build_actor_batch.cjs stage 8 nessie front.png back.png right.png /tmp/nessie-review
 * After inspecting every pose and marking the manifest: 
 * Promote: node scripts/build_actor_batch.cjs promote /tmp/nessie-review/nessie-review.json
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {review,validateCompactApproval}=require('./review_actor_art.cjs');
const dirs=['front','back','right'];
async function main(){
 const [command,...args]=process.argv.slice(2);
 if(command==='stage'){
  const [idText,slug,...rest]=args,id=Number(idText),sources=rest.slice(0,3),out=rest[3];
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug||'')||rest.length!==4||!Number.isInteger(id)||id<0||id>=28)throw Error('Usage: stage species-id creature-slug front.png back.png right.png review-directory');
  sources.forEach(s=>{if(!fs.statSync(s).isFile())throw Error('Not a file: '+s)});
  const candidate=path.join(path.resolve(out),'candidate');
  if(fs.existsSync(candidate))throw Error('Candidate already exists; use a fresh review directory');
  fs.mkdirSync(candidate,{recursive:true});
  try{
   for(let i=0;i<3;i++)execFileSync(process.execPath,[path.join(__dirname,'build_packed_actor.cjs'),sources[i],path.join(candidate,'packed-'+dirs[i]+'.webp')],{stdio:'inherit'});
   await review(id,slug,path.resolve(out),candidate);
  }catch(e){fs.rmSync(candidate,{recursive:true,force:true});throw e;}
  console.log('Staged only. Inspect every pose and sign off the review JSON before promotion.');
 }else if(command==='promote'){
  if(args.length!==1)throw Error('Usage: promote review-manifest.json');
  const file=path.resolve(args[0]),manifest=JSON.parse(fs.readFileSync(file,'utf8')),candidate=path.join(path.dirname(file),'candidate');
  validateCompactApproval(manifest,candidate);
  const dest=path.join(__dirname,'..','assets','animations',manifest.slug);
  fs.mkdirSync(dest,{recursive:true});
  for(const d of dirs){const name='packed-'+d+'.webp';fs.copyFileSync(path.join(candidate,name),path.join(dest,name));}
  fs.copyFileSync(file,path.join(dest,'ART-REVIEW.json'));
  console.log('Promoted '+manifest.slug+' after complete, hash-matched visual sign-off.');
 }else throw Error('Use stage or promote; read assets/animations/PACKED-ACTORS.md.');
}
main().catch(e=>{console.error(e.message);process.exit(1)});
