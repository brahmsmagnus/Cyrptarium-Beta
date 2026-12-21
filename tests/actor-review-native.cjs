/* Test the approval gate and the actual Nessie asset review record. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {review,validateCompactApproval}=require('../scripts/review_actor_art.cjs');
const {loadImage}=require('@napi-rs/canvas');
const {session}=require('./living-smoke.cjs');
(async()=>{
 const base=path.resolve('assets/animations/nessie'),committed=JSON.parse(fs.readFileSync(path.join(base,'ART-REVIEW.json'),'utf8'));
 assert(validateCompactApproval(committed,base),'published Nessie atlases match the signed-off hashes and all 96 poses');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cryptarium-art-review-')),candidate=path.join(tmp,'candidate');
 try{
  fs.mkdirSync(candidate);
  for(const d of ['front','back','right'])fs.copyFileSync(path.join(base,'packed-'+d+'.webp'),path.join(candidate,'packed-'+d+'.webp'));
  const m=await review(8,'nessie',tmp,candidate);
  assert.equal(m.poses.length,96);assert(m.poses.every(v=>!v.checked));
  assert.throws(()=>validateCompactApproval(m,candidate),/not signed off/);
  for(let form=1;form<=3;form++){const im=await loadImage(path.join(tmp,'nessie-form-'+form+'.png'));assert.equal(im.width,1232);assert.equal(im.height,2002)}
  // Fixture approval tests the gate; this temporary record is not a visual approval.
  const fixture={...m,approved:true,reviewedBy:'test fixture',notes:'testing only',poses:m.poses.map(p=>({...p,checked:true}))};
  assert(validateCompactApproval(fixture,candidate));
  const missing={...fixture,poses:fixture.poses.map((p,i)=>({...p,checked:i!==9}))};
  assert.throws(()=>validateCompactApproval(missing,candidate),/Unchecked/);
  const duplicate={...fixture,poses:[...fixture.poses.slice(0,95),fixture.poses[0]]};
  assert.throws(()=>validateCompactApproval(duplicate,candidate),/repeated/);
  fs.appendFileSync(path.join(candidate,'packed-back.webp'),'changed post review');
  assert.throws(()=>validateCompactApproval(fixture,candidate),/changed since visual review/);
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 // Directly exercise the reported Awakened rear breathing pose in the live selection code.
 const s=session(null,false,null,'nessie'),r=s.run;
 // Three-form sheets use review manifests. The single-form Wendigo has dedicated native checks.
 for(const id of r("[...ACTOR_ANIMATED].filter(i=>actorPacked({i})&&!ACTOR_PROFILES[i].views&&i!==4&&i!==5)")){
  const slug=r("ACTOR_PROFILES["+id+"].folder"),dir=path.resolve("assets/animations",slug);
  const record=JSON.parse(fs.readFileSync(path.join(dir,"ART-REVIEW.json"),"utf8"));
  assert.equal(record.speciesId,id);assert.equal(record.slug,slug);
  assert(validateCompactApproval(record,dir),slug);
 }
 assert.equal(r('ACTOR_PROFILES[8].version'),'041nessie');
 r('setActorDemoForm(1);setActorDemoDirection("back");setActorDemoState("idle");draw(performance.now()+900)');
 assert(s.draws.some(d=>d[0].asset==='assets/animations/nessie/packed-back.webp'&&d[1]===192&&d[2]===384));
 console.log('PASS: reviewed Nessie atlas/portrait hashes, per-pose visual gate, incomplete/tampered review rejection, 3 complete review sheets and exact Awakened breathing frame selection.');
})().catch(e=>{console.error(e);process.exit(1)});
