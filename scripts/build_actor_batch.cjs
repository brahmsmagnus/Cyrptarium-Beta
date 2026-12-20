/* Assemble all directions without partial output if any sheet fails validation.
 * Usage: node scripts/build_actor_batch.cjs creature-slug front.png back.png right.png
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const [slug,...sources]=process.argv.slice(2);
if(!slug||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||sources.length!==3)throw Error('Usage: creature-slug front.png back.png right.png');
sources.forEach(s=>{if(!fs.statSync(s).isFile())throw Error('Not a file: '+s)});
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cryptarium-packed-')),dirs=['front','back','right'],dest=path.join(__dirname,'..','assets','animations',slug);
try{
 for(let i=0;i<3;i++)execFileSync(process.execPath,[path.join(__dirname,'build_packed_actor.cjs'),sources[i],path.join(tmp,'packed-'+dirs[i]+'.webp')],{stdio:'inherit'});
 fs.mkdirSync(dest,{recursive:true});
 for(const d of dirs){const name='packed-'+d+'.webp';fs.copyFileSync(path.join(tmp,name),path.join(dest,name));}
 console.log('Built '+slug+': three directions, all three evolution forms (72 poses).');
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
