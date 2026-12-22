const assert=require('node:assert/strict'),fs=require('node:fs');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {session}=require('./living-smoke.cjs');
const s=session(null,false,null,'care'),r=s.run;
(async()=>{
 const out=createCanvas(800,1024),c=out.getContext('2d');
 c.fillStyle='#190f23';c.fillRect(0,0,800,1024);
 const pose=r('carePose');
 for(const i of r('[...ACTOR_ANIMATED]')){
  const u={i,m:0};
  for(const ms of [0,15500,18100,33500])assert.equal(pose(u,ms,false).state,'idle');
  for(const ms of [6000,12100,25000])assert.equal(pose(u,ms,false).state,'walk');
  assert.equal(pose(u,1100,true).state,'walk');
  assert.equal(pose(u,1100,true,false).state,'idle');
  assert.equal(pose(u,3300,true).state,'idle');
  assert(r('careResident('+i+',{m:0},null)').includes('care-actor'));
 }
 assert(!r('careResident(28,{m:0},null)').includes('care-actor'));
 for(const [row,i] of [0,9,8,11].entries()){
  const bg=await loadImage('assets/care/enclosures/'+r('careEnclosureKey')(i)+'.webp');
  const u={i,m:0},path=r('actorAtlasPath')(u,'right');
  r('actorAtlases').set(path,await loadImage(path));
  const actor=createCanvas(192,192),ctx=actor.getContext('2d');
  const frames=new Set();
  for(let ms=5800;ms<7700;ms+=100){
   ctx.setTransform(1,0,0,1,96,192);ctx.clearRect(-96,-192,192,192);
   assert(r('actorFrameImage')(ctx,u,pose(u,ms,false),192,0));
   frames.add(actor.toBuffer('image/png').toString('base64'));
  }
  assert(frames.size>=2);
  c.drawImage(bg,0,row*256,800,250);
  c.save();c.translate(row%2?367:384,row*256+(row%2?178:148));
  if(!(row%2))c.scale(-1,1);
  c.fillStyle='#140e214f';c.beginPath();c.ellipse(0,40,42,7,0,0,2*Math.PI);c.fill();
  c.drawImage(actor,-60,-60,120,120);c.restore();
 }
 if(process.argv.includes('--preview'))fs.writeFileSync('docs/care-scenes.webp',out.toBuffer('image/webp',90));
 console.log('PASS all care actor timelines, meal transitions, portrait fallback and four native animated atlas samples');
})().catch(e=>{console.error(e);process.exitCode=1});
// Exercise the element's clock, including a stopped clock and a disconnected selection.
const source=fs.readFileSync('game.js','utf8'),clock=session().run;
clock(`let CareActor,rafCallback,clockTime=0,rendered=[],cancelled=false;
class HTMLElement{}
const customElements=window.customElements={define:(_,component)=>CareActor=component};
requestAnimationFrame=fn=>{rafCallback=fn;return 42};
cancelAnimationFrame=id=>cancelled=id===42;
actorFrameImage=(ctx,u,pose)=>{rendered.push(pose.state);return true};
`+source.slice(source.indexOf("if(typeof window.customElements!=='undefined')customElements.define('care-actor'"),source.indexOf('function careEnclosure(v)')));
clock(`const careTest=Object.assign(new CareActor(),{
 dataset:{i:'0',m:'0',variant:'natural',anomaly:'0',approach:'1'},isConnected:true,
 closest:()=>({getAnimations:()=>[{animationName:'careWander',currentTime:clockTime}]}),
 querySelector:()=>({getContext:()=>({setTransform(){},clearRect(){}})}),classList:{add(){}}
});
careTest.connectedCallback();rafCallback(100);clockTime=6800;rafCallback(200);rafCallback(400);careTest.disconnectedCallback()`);
assert.equal(clock('rendered.join()'),'idle,walk');
assert(clock('cancelled'));
