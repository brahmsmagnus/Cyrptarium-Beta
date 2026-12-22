// Run with --preview to export the four live game canvases for PR review.
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),assert=require('node:assert/strict');
const run=require('./living-smoke.cjs').session(null,false,null,'totems').run;
(async()=>{
 const output=createCanvas(1212,1212),ctx=output.getContext('2d');
 ctx.fillStyle='#160f20';ctx.fillRect(0,0,1212,1212);
 run('sheet=>valleySheet=sheet')(await loadImage('assets/habitats/valley-atlas.webp'));
 for(let j=0;j<4;j++){
  const surface=createCanvas(600,600),c=surface.getContext('2d');
  const actors=run('habitatMembers('+j+').map(({i,o})=>({u:{...o,i}}))');
  for(const {u} of actors){
   const path=run('actorAtlasPath')(u,'right');
   run('actorAtlases').set(path,await loadImage(path));
  }
  const draw=t=>run('drawWild')(c,j,actors,t,false);
  draw(1.9);
  const first=surface.toBuffer('image/png');
  draw(5.32);
  assert(!first.equals(surface.toBuffer('image/png')));
  const x=j%2*612,y=j>1?612:0;
  ctx.drawImage(await loadImage(run('habitatMapPath')(j,5)),x,y,600,600);
  ctx.drawImage(surface,x,y);
 }
 if(process.argv.includes('--preview'))fs.writeFileSync('docs/totem-valleys.webp',output.toBuffer('image/webp',90));
 console.log('PASS live habitat rendering with native atlas frames');
})().catch(e=>{console.error(e);process.exitCode=1});
