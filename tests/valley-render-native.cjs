// Run with --preview to export the four live game canvases for PR review.
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),assert=require('node:assert/strict');
const run=require('./living-smoke.cjs').session(null,false,null,'totems').run;
(async()=>{
 const resolution=run("valleyResolution");
 assert.equal(resolution(390,3),1200);
 assert.equal(resolution(800,2),1600);
 assert.equal(resolution(1200,2),1920);
 run('sheet=>trainingSheet=sheet')(await loadImage('assets/habitats/training-grounds.webp'));
 const yards=createCanvas(640,544),close=yards.getContext('2d');
 const output=createCanvas(1212,1212),ctx=output.getContext('2d');
 ctx.fillStyle='#160f20';ctx.fillRect(0,0,1212,1212);
 run('sheet=>valleySheet=sheet')(await loadImage('assets/habitats/valley-atlas.webp'));
 for(let j=0;j<4;j++){
  const side=j%2?resolution(800,2):resolution(390,3);
  const surface=createCanvas(side,side),c=surface.getContext('2d');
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
  ctx.drawImage(surface,x,y,600,600);
  const [ax,ay]=run('VALLEYS['+j+'].train');
  const tx=j%2*320,ty=j>1?272:0;
  const map=await loadImage(run('habitatMapPath')(j,5));
  for(const img of [map,surface]){
   const unit=img.width/100;
   close.drawImage(img,(ax-12.5)*unit,(ay-14)*unit,25*unit,21.25*unit,tx,ty,320,272);
  }
 }
 if(process.argv.includes('--preview'))fs.writeFileSync('docs/totem-valleys.webp',output.toBuffer('image/webp',90));
 if(process.argv.includes('--preview'))fs.writeFileSync('docs/training-grounds.webp',yards.toBuffer('image/webp',94));
 console.log('PASS live habitat rendering with native atlas frames');
})().catch(e=>{console.error(e);process.exitCode=1});
