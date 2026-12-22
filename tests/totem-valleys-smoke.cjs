const assert=require('node:assert/strict'),{session}=require('./living-smoke.cjs');
const live=session(),key='cryptarium-beta-standalone',original=live.saved.get(key);
const s=session(JSON.parse(original),false,null,'totems'),run=s.run;
assert(run('HABITAT_PREVIEW&&GAME_PREVIEW&&tab==="Sanctuary"'));
for(let j=0;j<4;j++){
 run('openHabitat('+j+')');
 const html=s.elements.view.innerHTML;
 assert.match(html,/valley-atlas.webp/);
 assert(html.includes(run("TRAINING_GROUNDS["+j+"]")));assert.match(html,/training-grounds.webp/);
 assert.match(html,/Return to roam/);
 assert.equal(run('habitatLevel('+j+')'),5);
 assert(run('habitatStage('+j+').endsWith("Totem")'));
 assert.equal(run('habitatMembers('+j+').filter(v=>v.o.duty).length'),2);
 assert(run('P.team.every(f=>deployable(P.owned[f.i]))'));
 for(const key of ['train','rest']){
  const [x,y]=run('VALLEYS['+j+'].'+key);
  assert(x>10&&x<90&&y>15&&y<92);
 }
}
assert.equal(s.saved.get(key),original);
assert.equal(session(JSON.parse(original)).run('P.facilities'),undefined);
for(let k=0;k<6;k++)for(let tick=0;tick<300;tick++){
 const p=run('wildPose(0,0,'+k+','+tick/5+')');
 if(p.x>=27&&p.x<=41)assert(p.y>=52&&p.y<=56,'river crossing stays on bridge');
 const swimmer=run('wildPose(2,8,'+k+','+tick/5+')');
 assert(Math.hypot((swimmer.x-51)/20,(swimmer.y-72)/24)<1,'lagoon swimming route');
}
console.log('PASS totem preview isolation, station assignments, bridge crossing and lagoon movement');
