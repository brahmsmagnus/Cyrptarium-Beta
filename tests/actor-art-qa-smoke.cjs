/* v0.40: prevent raised heads/wings being clipped or covered by their own HUD. */
const assert=require('node:assert/strict'),{session}=require('./living-smoke.cjs');
const s=session(null,false,null,'animations'),r=s.run;
const coverage=r(`(()=>{
 let checks=0;
 for(const i of ACTOR_ANIMATED)for(let m=0;m<3;m++)for(const p of cells)for(const e of [-1,8])for(const variant of ['natural','gilded']){
  const u={i,m,e,variant,team:0},k=depthScale(p.y),size=63*k*evolutionScale(u);
  for(const q of [0,.25,.5,.75,.999])for(const state of ['idle','walk','attack',ACTOR_PROFILES[i].special,'hurt','death']){
   const lift=actorFlightLift(u,{state,q},1000,true)*k,dx=12*Math.sin(q*Math.PI),dy=-12*Math.sin(q*Math.PI);
   const g=actorHudGeometry(u,p,size,k,lift,dx,dy),l=g.layout,spriteTop=l.foot+g.bob+dy-size+3*k;
   if(spriteTop+1e-7<l.top+Math.max(8,l.badgeHeight+1)||spriteTop<0||l.barX<0||l.tierX+l.badgeWidth>BOARD_W||l.iconY<0&&e>=0||g.marker.x!==p.x+dx)throw Error('HUD overlap '+JSON.stringify({u,p,state,q,g,spriteTop}));
   checks++;
  }
 }
 for(const i of ACTOR_ANIMATED)for(let m=0;m<3;m++)for(const state of ['idle','walk','attack',ACTOR_PROFILES[i].special,'hurt','death'])for(const q of [0,.25,.5,.75,.999]){
  const lift=actorFlightLift({i,m,team:0},{state,q},1000,true),g=actorLabGeometry(256,256,lift);
  if(g.baseline-g.size<g.margin||g.baseline+3>256-g.margin+1e-7||g.x-g.size/2<g.margin||g.x+g.size/2>256-g.margin)throw Error('Workshop clipping '+JSON.stringify({i,m,state,q,g}));
  checks++;
 }
 return checks;
})()`);
assert(coverage>120000,'all forms and board cells tested');
assert.equal(r('ACTOR_PROFILES[1].version'),'040artqa','corrected art cache bust');
const save=s.saved.get('cryptarium-beta-standalone');
r('setActorDemoSpecies(1);setActorDemoForm(2);setActorDemoDirection("right");setActorDemoState("omen");draw(performance.now()+500)');
assert(s.draws.some(d=>d[0].asset==='assets/animations/mothman/2-right.webp'&&d[1]===384&&d[2]===384),'corrected side cast selected');
r('setActorDemoDirection("back");setActorDemoState("idle");draw(performance.now()+15)');
assert(s.draws.some(d=>d[0].asset==='assets/animations/mothman/2-back.webp'),'corrected rear pose selected');
assert.equal(s.saved.get('cryptarium-beta-standalone'),save,'QA workshop preserves save');
console.log('PASS: '+coverage+' head/HUD and workshop clearance cases, corrected Mothman art and side-cast selection, no save changes.');
