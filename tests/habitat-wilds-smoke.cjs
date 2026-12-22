/* v0.16 dedicated assets, movement geometry and presentation-only preferences. */
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
let s=session(null,false),run=x=>s.run(x),J=x=>JSON.parse(run('JSON.stringify('+x+')')),save=()=>JSON.parse(s.saved.get('cryptarium-beta-standalone'));
const original=save(),hashes=new Set();
assert.equal(run('HABITAT_LIMIT'),6);
for(let j=0;j<4;j++){
 const scene=J('HABITAT_SCENES['+j+']');assert.match(scene.stages[4],/Temple/);assert.equal(scene.stages.length,5);
 for(let level=0;level<=5;level++){
  const file=run(`habitatMapPath(${j},${level})`),bytes=fs.readFileSync(file);assert.match(file,/^assets\/habitats\//);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert(bytes.length<=550000,'HD detail map budget');assert(fs.statSync(file.replace('/habitats/','/habitats/previews/')).size<=150000,'mobile-sized menu preview');hashes.add(crypto.createHash('sha256').update(bytes).digest('hex'));
 }
 run(`go('Sanctuary');openHabitat(${j})`);assert.match(s.elements.view.innerHTML,new RegExp('habitat-'+scene.key));assert.match(s.elements.view.innerHTML,new RegExp('habitat-weather-'+scene.effect));assert.match(s.elements.view.innerHTML,new RegExp(scene.key+'-0.webp'));assert.doesNotMatch(s.elements.view.innerHTML,/assets\/arenas\//);
 for(let k=0;k<6;k++)for(let t=0;t<70;t+=.5){const p=J(`wildPose(${j},0,${k},${t})`);assert(p.x>=8&&p.x<=91&&p.y>=40&&p.y<73);assert.equal(p.lift,0);for(const [x,y] of J("WILD_PROPS["+j+"]"))assert(Math.hypot((p.x-x)/4,(p.y-y)/2)>1,"clear obstacle footprint")}
}
assert.equal(hashes.size,24,'six unique stage images for each of four habitats');assert.deepEqual(save(),original,'opening maps cannot edit a save');
run('openHabitat(0)');assert.match(s.elements.view.innerHTML,/habitat-full/);assert.doesNotMatch(s.elements.view.innerHTML,/habitat-motion-button/);assert.match(s.elements.view.innerHTML,/<wild-stage/);
run('toggleHabitatMotion()');assert.equal(run('habitatMotionReduced()'),true);assert.match(s.elements.view.innerHTML,/habitat-static/);assert.doesNotMatch(s.elements.view.innerHTML,/habitat-motion-button/);assert.equal(s.saved.get('cryptarium-beta-habitat-motion'),'paused');assert.deepEqual(save(),original);
run('toggleHabitatMotion()');assert.equal(run('habitatMotionReduced()'),false);assert.equal(s.saved.get('cryptarium-beta-habitat-motion'),'full');assert.equal(s.saved.get('cryptarium-beta-motion'),undefined);assert.deepEqual(save(),original);
// Independent of system/battle motion; explicit user opt-in may resume even with system reduction.
s=session(original,true,'reduced');run('go("Sanctuary");openHabitat(0)');assert.equal(run('habitatMotionReduced()'),true);run('toggleHabitatMotion()');assert.equal(run('habitatMotionReduced()'),false);assert.equal(run('motionReduced()'),true);
run('P.money=10000;habitat(0)');for(let level=1;level<=5;level++){assert.match(s.elements.view.innerHTML,new RegExp('woodland-'+level+'.webp'));assert.equal(run('habitatLevel(0)'),level);if(level<5)assert(run('upgradeHabitat(0)'));}assert.match(s.elements.view.innerHTML,/Heartroot Temple/);assert.match(s.elements.view.innerHTML,/habitat-ritual-shimmer/);
run('for(let i=0;i<65;i++)addIndividual(0,{l:1,x:0,m:i%3,e:-1});render()');assert.equal((s.elements.view.innerHTML.match(/class="habitat-walker"/g)||[]).length,6);assert.match(s.elements.view.innerHTML,/6 residents/);run('selectHabitatCreature(P.owned[0].uid)');assert.equal(run('habitatSelected'),run('P.owned[0].uid'));
const css=fs.readFileSync('ui.css','utf8');for(const name of ['habitatWander','habitatFacing','habitatGait','habitatHover','habitatSwim','habitatFirefly','habitatWisp','habitatBubble','habitatEmber','habitatRipples'])assert(css.includes('@keyframes '+name),'missing keyframe '+name);assert.match(css,/width:clamp\(18px,var\(--resident-size\),72px\)/);assert.match(css,/animation-play-state:paused!important/);
console.log('PASS: 24 unique habitat maps, themed animation markup, six resident paths, structure upgrades and max temples, pause/resume and save isolation, resident capacity.');
