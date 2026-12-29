/* Dependency-free regression checks: browser API stubs simulate DOM/canvas calls.
 * Run: node tests/living-smoke.cjs
 * This is not a real browser rendering test. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('game.js','utf8');
function session(seed, reduced=false, motionSetting=null,preview=false,preferences={}){
 const saved=new Map(seed?[['cryptarium-beta-standalone',JSON.stringify(seed)]]:[]), elements={},draws=[],texts=[];
 if(motionSetting!==null)saved.set("cryptarium-beta-motion",motionSetting);
 for(const [key,value] of Object.entries(preferences))saved.set(key,String(value));
 const canvasCtx=new Proxy({}, {get(o,k){return k in o?o[k]:(...args)=>{if(k==='drawImage')draws.push(args);if(k==='fillText')texts.push(args);if(k==='createLinearGradient'||k==='createRadialGradient')return {addColorStop(){}};}}});
 const element=(id)=>elements[id]??=( {innerHTML:'',textContent:'',width:550,height:435,getContext:()=>canvasCtx,getBoundingClientRect:()=>({left:0,top:0,width:390,height:309})});
 const media={matches:reduced,addEventListener(){}};
 let now=1000,raf=0;
 const context=vm.createContext({console,Math:Object.create(Math),Date,performance:{now:()=>now},document:{getElementById:element,addEventListener(){},hidden:false},window:{location:{search:['bigfoot','animations','mothman','chupacabra','jersey-devil','black-shuck','nessie','jackalope','kelpie','banshee','kitsune','flatwoods-monster','cerberus','hydra','kraken','phoenix','nightcrawler','thunderbird','owlman','basilisk','selkie','tengu','will-o-the-wisp','griffin','oni','gargoyle','puca','leviathan','sphinx','wendigo'].includes(preview)?'?preview='+preview:preview==='hybrids'?'?preview=hybrids':preview==='nursery'?'?preview=nursery':preview==='care'?'?preview=care':preview==='totems'?'?preview=habitats&totems=1':preview==='habitats'?'?preview=habitats':preview==='world'?'?preview=world':preview==='shop'?'?preview=shop':preview?'?preview=fabled':''},crypto:{getRandomValues:a=>{a[0]=0xffffffff;return a}},matchMedia:()=>media,devicePixelRatio:2},Image:class{constructor(){this.complete=true;this.naturalWidth=160;}get src(){return this.source}set src(s){this.source=s;this.asset=s.split('?')[0];this.naturalWidth=this.asset.startsWith('assets/animations/')?768:160;this.naturalHeight=this.asset.includes('/packed-')?1152:this.naturalWidth;assert(fs.existsSync(this.asset),`Missing ${s}`)}},localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},requestAnimationFrame:()=>++raf,cancelAnimationFrame(){},setInterval:()=>1,clearInterval(){},prompt:()=>null});
 const run=s=>vm.runInContext(s,context);
 run(code);return {run,saved,elements,draws,texts,advance:ms=>now+=ms};
}
module.exports={session};
if(require.main===module){
// The station replaces one formerly deployable corner, including for old saves.
{
 const {run}=session();
 assert.equal(run('playableCells.length'),55);
 assert(run('playableCells.every(p=>cellAt(p.x,p.y)===p)'));
 assert(run('cellNeighbors.every(row=>!row.includes(49))'));
 assert(run(`playableCells.every(p=>{
  const {x,y,w,h}=battleStation;
  return Math.hypot(Math.max(x-p.x,0,p.x-x-w)/34,Math.max(y-p.y,0,p.y-y-h)/27)>1.10;
 })`));
 for(const id of ['0','WENDIGO_ID']){
  assert(run(`!fitsFootprint({i:${id}},7,0,[])`));
  run(`P.team=[{i:${id},r:7,c:0},{i:1,r:7,c:2}];relocateStationOccupant()`);
  assert(run('P.team.length===2&&fitsFootprint(P.team[0],P.team[0].r,P.team[0].c,[P.team[1]],4)'));
  assert(run('P.team[1].r===7&&P.team[1].c===2'));
 }
}
const getSave=s=>JSON.parse(s.saved.get('cryptarium-beta-standalone'));
let s=session();let fresh=getSave(s);assert.equal(fresh.money,150);assert.equal(Object.keys(fresh.owned).length,3);
// Campaign CTA must reflect campaign progress, not merely the presence of a save.
assert.match(s.elements.view.innerHTML,/Start Campaign/);
assert.match(s.elements.view.innerHTML,/Campaign · Not started/);
assert.equal(fresh.campaignStarted,undefined);
s.run("go('Profile');go('Home')");assert.match(s.elements.view.innerHTML,/Start Campaign/);
s.run("startCampaign();go('Home')");assert.match(s.elements.view.innerHTML,/Continue Campaign/);
assert.equal(getSave(s).campaignStarted,true);
s=session(getSave(s));assert.match(s.elements.view.innerHTML,/Continue Campaign/);
s=session({...fresh,wins:5});assert.match(s.elements.view.innerHTML,/Start Campaign/);
s=session({...fresh,stage:2});assert.match(s.elements.view.innerHTML,/Continue Campaign/);
s=session(fresh);assert.match(s.elements.view.innerHTML,/Start Campaign/);
const prior={...fresh,money:777,stage:8,wins:7,depth:4,bestDepth:3,reserve:{0:[{l:4,x:15,m:1,e:-1,uid:99,nick:'Old friend',trait:2,genes:[103,101],anomaly:true}]},eggs:[{i:0,ready:Date.now()+60000,trait:1,genes:[100,100],parents:[1,99],mutation:false,anomaly:false}],serial:100};prior.owned[0]={...prior.owned[0],l:5,x:33,nick:'Forest king',anomaly:true};s=session(prior);assert.deepEqual(getSave(s),prior);
s.run("go('Collection')");assert.match(s.elements.view.innerHTML,/Old friend/);assert.match(s.elements.view.innerHTML,/anomaly/);
s.run("D.slice(0,BASE_COUNT).forEach(d=>{if(!P.owned[d.id])addIndividual(d.id,{l:1,x:0,m:0,e:-1,anomaly:false})});go('Bestiary')");assert.equal((s.elements.view.innerHTML.match(/class="pixel-creature/g)||[]).length,28);
for(let i=0;i<28;i++){const file=`assets/living/${String(i).padStart(2,'0')}.webp`;let b=fs.readFileSync(file);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert(s.elements.view.innerHTML.includes(file));}
s.run("go('Hunt');draw()");assert.equal(s.elements.board.width,780);assert.equal(s.elements.terrain.width,780);assert(s.draws.length>=6);assert(s.run('animFrame>0'));
s.run('start()');for(let i=0;i<155&&s.run("phase==='fight'");i++){s.advance(650);s.run('tick()');}assert(s.run("phase==='win'||phase==='loss'"));
s.run("phase='win';P.pending={ids:[4,14],replay:false,area:1,result:null};choice=4;seal=0;go('Hunt')");assert.match(s.elements.reward.innerHTML,/Capture chance: <b>55%/);s.run('choose(14)');assert.match(s.elements.reward.innerHTML,/Capture chance: <b>12%/);const count=s.run('roster().length');s.run('Math.random=()=>0;bindCreature()');assert.match(s.elements.reward.innerHTML,/Creature bonded!/);assert.equal(s.run('roster().length'),count+1);assert.equal(getSave(s).pending.chosen,14);
s=session(getSave(s),true);s.run("go('Hunt')");assert.match(s.elements.reward.innerHTML,/Creature bonded!/);assert.match(s.elements.reward.innerHTML,/14\.webp/);assert.equal(s.run('animFrame'),0);s.run('next()');assert.equal(getSave(s).pending,null);assert.equal(getSave(s).stage,9);
console.log('PASS: 28 asset mappings, legacy save exact roundtrip, collection/anomaly render, canvas draw calls and resolution, full combat loop, capture rarity + outcome + reload, reduced animation.');

}

{
 const {run,elements,saved}=session(null,true);
 run("go('Hunt');weather=1;setup(false);hunt()");
 const before=run('JSON.stringify(P.team)');
 assert.match(elements.view.innerHTML,/id="hunt-field"/);
 assert.match(elements.view.innerHTML,/id="hunt-panel-Formation"/);
 assert.match(run('huntWeatherInfo()'),/Infernal \+15% attack/);
 assert.match(run('huntWeatherInfo()'),/Jersey Devil/);
 assert(run('playableCells.every(p=>cellAt(p.x,p.y)===p)'));
 run("selected=P.team[0].i;formationPicked=true;faster()");
 assert(run('formationPicked&&speed===2'));
 run("$('hunt-conditions').hidden=true;place({clientX:15*390/550,clientY:boundaryY*309/435})");
 assert.equal(elements['hunt-conditions'].hidden,false);
 run('toggleHuntGrid()');
 assert.equal(saved.get('cryptarium-hunt-grid'),'off');
 assert(!session(null,false,null,false,Object.fromEntries(saved)).run('showHuntGrid'));
 assert.equal(run('JSON.stringify(P.team)'),before);
 run("setHuntWide(true);setHuntWide(false);weather=0;units.filter(u=>u.team===0).forEach(u=>u.hp=u.max/2);updateCombatHud()");
 assert.match(elements['hunt-readout'].innerHTML,/50% HP/);
 assert.match(run('huntWeatherInfo()'),/Neither team/);
 run("phase='fight';hunt()");
 assert.doesNotMatch(elements.view.innerHTML,/id="begin-hunt"|id="hunt-panel-Formation"/);
 assert.match(elements.view.innerHTML,/id="hunt-panel-Status"/);
 assert.match(elements.view.innerHTML,/id="battle-speed"/);
 const panes=['Status','Synergies'].map(huntPanel=>({dataset:{huntPanel}}));
 run("$('hunt-rail')").querySelectorAll=selector=>selector==='[data-hunt-panel]'?panes:[];
 run("showHuntPanel('Synergies')");
 assert(panes[0].hidden&&!panes[1].hidden);
 console.log('PASS: Hunt weather, grid persistence, live health, tabs, speed, fullscreen state and formation preservation');
}

if(require.main===module){
 const {run,elements,saved}=session(null,true);
 run("go('Hunt');selectUnit(0);draw()");
 assert.match(elements['inspection-body'].innerHTML,/Earthshaker/);
 assert(run('placementHints.every(p=>p.r>=4&&!stationCell(p))'));
 assert(run('previewFor(focusUnit()).path.length>0'));
 const original=run('JSON.stringify(P.team)');
 run('saveLineup(0);autoArrange();saveLineup(1)');
 assert(run('validFormation()&&formationMember(1).r>formationMember(0).r'));
 assert.notEqual(run('JSON.stringify(P.team)'),original);
 run('loadLineup(0)');
 assert.equal(run('JSON.stringify(P.team)'),original);
 const reload=session(JSON.parse(saved.get('cryptarium-beta-standalone')));
 assert.equal(reload.run('JSON.stringify(P.formations[0])'),original);
 run("P.owned[0].duty='training';loadLineup(1);delete P.owned[0].duty");
 assert.equal(run('JSON.stringify(P.team)'),original);
 run("removeDeployed(0);draw()");
 const drop=run('cells[37]');
 const event={pointerId:2,isPrimary:true,button:0,pointerType:'mouse',currentTarget:{classList:{add(){},remove(){}}},clientX:0,clientY:0};
 run('e=>beginPick(e,0)')(event);
 event.clientX=drop.x*390/550;event.clientY=drop.y*309/435;
 run('e=>movePick(e)')(event);
 assert(run('dragPick.preview.i===0&&dragPick.preview.r===5'));
 run('draw()');
 run('e=>endPick(e)')({...event,type:'pointerup'});
 assert(run('validFormation()&&formationMember(0).r===5&&formationMember(0).c===2'));
 run("saveLineup(2);draw();inspectUnit(units.findIndex(u=>u.team))");
 assert.match(elements['inspection-body'].innerHTML,/Wild ·/);
 run("phase='fight';condition(inspected,'freeze',2);inspected.hp-=5;updateCombatHud();draw()");
 assert.match(elements['inspection-body'].innerHTML,/Effects/);
 assert.doesNotMatch(elements['inspection-body'].innerHTML,/NaN|undefined/);
 for(const [width,dpr,pixels] of [[390,3,1170],[1180,2,2360],[1920,1,2880],[3500,2,4096],[320,2,640]]){
  elements.board.getBoundingClientRect=()=>({width,height:width*435/550});
  run('window.devicePixelRatio='+dpr+';frameQuality.scale=.70;resizeHunt();draw()');
  for(const canvas of [elements.board,elements.terrain]){
   assert.equal(canvas.width,pixels);
   assert.equal(canvas.height,Math.round(pixels*435/550));
  }
 }
 console.log('PASS: formation presets, unavailable allies, drag preview and drop, inspection, resizing and DPR');
}

if(require.main===module){
 const {run,saved,elements}=session(null,true);
 run("go('Hunt')");
 assert.match(elements.view.innerHTML,/keeper-choice/);
 assert(!run("equipCommand('invalid')"));
 assert(run("equipCommand('restore')"));
 const restored=session(JSON.parse(saved.get('cryptarium-beta-standalone')));
 assert.equal(restored.run("command.id"),'restore');
 run("const savedWrite=localStorage.setItem;localStorage.setItem=()=>{throw Error()};");
 assert(!run("equipCommand('protect')"));
 assert.equal(run("command.id"),'restore');
 run("localStorage.setItem=savedWrite;maybeStartFabled=()=>false;start();");
 assert(!run("equipCommand('disrupt')"));
 run("activateCommand();draw()");
 assert(run("command.charge===0&&!command.armed"));
 run("for(const v of units)v.tempo=-50;for(let i=0;i<4;i++)tick();faster();draw()");
 assert.equal(run('command.charge'),80);
 run("tick();draw();const friend=units[0],foe=units.find(v=>v.team);activateCommand()");
 assert(run("command.armed&&!castCommand(foe)&&!castCommand(friend)&&command.charge===100"));
 run("friend.hp=friend.max*.5;condition(friend,'healblock',2)");
 assert(!run("castCommand(friend)"));
 run("delete friend.conditions.healblock;chooseStatusUnit(0);draw()");
 assert(run("friend.hp===friend.max*.75&&command.charge===0&&!command.armed"));
 assert(!run("castCommand(friend)"));
 run("phase='prep';setup();equipCommand('protect');phase='fight';round=1;command.charge=100;draw();const stationTap=()=>place({clientX:52*390/550,clientY:399*309/435});stationTap();draw()");
 assert(run('command.armed'));
 run("stationTap()");
 assert(run("!command.armed&&command.charge===100"));
 run("stationTap();const ally=units[0],pt=point(ally);place({clientX:pt.x*390/550,clientY:pt.y*309/435});draw()");
 assert(run('ally.shield===ally.max*.3&&command.charge===0'));
 run("round=4;beginRound(ally)");
 assert(run("ally.shield>0"));
 run("round=5;beginRound(ally)");
 assert.equal(run('ally.shield'),0);
 run("phase='prep';equipCommand('rally');phase='fight';command.charge=100;const baseSpeed=effectiveSpeed(ally);activateCommand();round+=3;draw()");
 assert(run("effectiveSpeed(ally)>baseSpeed&&!keeperEffect(foe)"));
 run("round++");
 assert.equal(run('effectiveSpeed(ally)'),run('baseSpeed'));
 run("phase='prep';equipCommand('focus');phase='fight';command.charge=100;const wild=units.filter(v=>v.team);activateCommand();castCommand(wild[1]);draw()");
 assert(run("openingTarget(ally,wild)===wild[1]"));
 run('round+=4');
 assert(run("openingTarget(ally,wild)===wild[0]"));
 run("phase='prep';equipCommand('disrupt');phase='fight';command.charge=100;const caster=make(0,0,0,1,false);units.push(caster);caster.energy=100;activateCommand();castCommand(caster)");
 assert(run("!castAbility(caster,[ally],[caster])&&caster.interruptPending&&caster.energy===100"));
 assert(run("caster.r=3;caster.c=ally.c;castAbility(caster,[ally],[caster])&&!caster.interruptPending&&caster.energy===0&&caster.casts===0"));
 run("phase='prep';setup();draw()");
 assert(run("!command.armed&&!command.charge&&!command.pulse&&!units.some(u=>u.interruptPending)"));
 console.log('PASS: Keeper loadout, charge, targeting, cancellation, all five effects, interrupts and resets');
}

if(require.main===module){
 const {run,elements}=session(null,true);
 run("go('Hunt')");
 for(let biome=0;biome<6;biome++){
  const seen=new Set();
  for(let win=0;win<7;win++){
   run('area='+biome+';P.wins='+win+';setup(false)');
   assert(run('groundSites.length===6&&new Set(groundSites.map(s=>s.p)).size===6'));
   assert(run('groundSites.every(({p,id})=>!stationCell(p)&&groundAt(p)===id&&groundAt({r:7-p.r,c:6-p.c})===id)'));
   seen.add(run('JSON.stringify(groundByCell)'));
  }
  assert.equal(seen.size,7);
 }
 run("P.wins=0;area=0;setup(false);hunt();draw();highlightSite('ridge')");
 assert.match(elements['site-tip'].textContent,/High Ground/);
 const layout=run('JSON.stringify(groundByCell)');
 run("autoArrange();draw();setHuntWide(true);draw();setHuntWide(false)");
 assert.equal(run('JSON.stringify(groundByCell)'),layout);
 assert(run("validFormation()&&groundAt(formationMember(1))==='ridge'"));
 run('selectUnit(1)');
 assert.match(elements['inspection-body'].innerHTML,/High Ground/);
 assert(run("terrainDamage(focusUnit(),true)===1.1&&terrainDamage(focusUnit(),false)===1"));
 run("const ranger=focusUnit(),siteTest=(id)=>{groundByCell=[];groundByCell[ranger.r*7+ranger.c]=id}");
 assert(run("groundAt({i:WENDIGO_ID,r:ranger.r,c:ranger.c-1})==='ridge'"));
 assert(run("siteTest('ruins');terrainDefense(ranger,100)===100*1.1"));
 assert(run("siteTest('pool');ranger.energy=95;beginRound(ranger);ranger.energy===100"));
 assert(run("siteTest('spring');ranger.hp=ranger.max*.5;terrainRound(ranger);Math.abs(ranger.hp/ranger.max-.54)<.0001"));
 assert(run("condition(ranger,'healblock',2);const hpNow=ranger.hp;terrainRound(ranger);ranger.hp===hpNow"));
 assert(run("siteTest('blight');ranger.hp=2;terrainRound(ranger);ranger.hp===1&&terrainDamage(ranger,false)===1.15"));
 assert(run("ranger.r--;!groundAt(ranger)&&terrainDamage(ranger,true)===1"));
 run("phase='fight';const a=units[0],b=units[1],v=units.find(u=>u.team);Object.assign(v,{r:3,c:2});Object.assign(a,{r:4,c:2});Object.assign(b,{r:5,c:2});groundByCell=[];groundByCell[30]='grass'");
 assert(run('openingTarget(v,[a,b])===b'));
 assert(run("condition(a,'taunt',2);openingTarget(v,[a,b])===a"));
 assert(run("v.team=0;a.team=b.team=1;delete a.conditions.taunt;command.focus=a;command.until=round+3;openingTarget(v,[a,b])===a"));
 console.log('PASS: 42 mirrored terrain layouts, formation stability, two-hex coverage and six terrain effects');
}

if(require.main===module){
 const {run,elements}=session(null,true);
 run("go('Hunt');const stageEvent=i=>{phase='prep';area=i;round=0;setup(false);hunt();phase='fight'};const advanceEvent=n=>{round=n;beginHuntEvent(performance.now());updateCombatHud()}");
 for(let i=0;i<6;i++){
  run('stageEvent('+i+')');
  assert(elements.view.innerHTML.includes(run('huntEvents[area].name')));
  for(let w=0;w<7;w++){
   run('P.wins='+w+';setup(false)');
   for(let t=1;t<=8;t++){
    run('updateEventTiles('+t+')');
    assert(run("encounterEvent.tiles.every(p=>!stationCell(p)&&!groundAt(p)&&encounterEvent.tiles.includes(cells[55-p.r*7-p.c]))"));
    if(i===3&&t===3)assert(run('encounterEvent.pattern.slice(1).every((p,n)=>hexDist(cells[p],cells[encounterEvent.pattern[n]])===1)'));
   }
  }
 }
 run("P.wins=0;stageEvent(0);advanceEvent(1);const root=encounterEvent.tiles[0],wide={i:WENDIGO_ID,r:root.r,c:root.c-1}");
 assert(run('eventRouteCost(wide,wide)===Infinity&&!free(root)'));
 run("const walker={i:0,r:root.r+1,c:root.c,hp:1},goal={i:1,r:root.r-1,c:root.c,hp:1};const route=()=>approachPath(walker,goal,[walker,goal])");
 assert(run('route().length>0&&!route().includes(root)'));
 run("advanceEvent(3)");
 assert(run('eventRouteCost(wide,wide)===1'));
 run("advanceEvent(9)");
 assert(run('encounterEvent.active&&eventRouteCost(wide,wide)===Infinity'));
 run("stageEvent(1);advanceEvent(1);const flood=encounterEvent.tiles[0]");
 assert(run("eventRouteCost(walker,flood)===3&&encounterEvent.tiles.length===2"));
 run('advanceEvent(3)');
 assert(run('encounterEvent.tiles.length===6'));
 run('stageEvent(2);const ranger5=units[0];Object.assign(ranger5,encounterEvent.tiles[0]);ranger5.energy=18;advanceEvent(4);draw();draw();faster();setHuntWide(true);draw()');
 assert(run('ranger5.energy===6'));
 run("advanceEvent(5)");
 assert(run('ranger5.energy===0'));
 run("stageEvent(3);const guest=units[0];guest.as=1;Object.assign(guest,encounterEvent.tiles[0]);advanceEvent(3);guest.r=7;guest.c=6;advanceEvent(4)");
 assert(run('effectiveSpeed(guest)===1.2'));
 run('advanceEvent(5)');
 assert(run('effectiveSpeed(guest)===1'));
 run("stageEvent(4);const guardian5=units[0],base5=effectiveAttack(guardian5);Object.assign(guardian5,encounterEvent.tiles[0]);advanceEvent(3)");
 assert(run("effectiveAttack(guardian5)===base5*1.15"));
 run("advanceEvent(6)");
 assert(run("effectiveAttack(guardian5)===base5"));
 run("stageEvent(5);advanceEvent(3);markAbyss();updateCombatHud();draw()");
 assert.equal(elements['event-time'].textContent,'Strike in 3');
 run("const marked=units.filter(v=>eventTouches(v));const dodge5=marked[0],shield5=marked[1],before5=dodge5.hp;dodge5.r=7;dodge5.c=6;shield5.shield=shield5.max*.3;advanceEvent(6)");
 assert(run("dodge5.hp===before5&&shield5.hp===shield5.max&&Math.abs(shield5.shield-shield5.max*.18)<.001"));
 run("advanceEvent(7);draw()");
 assert(run("!encounterEvent.tiles.length&&!encounterEvent.active"));
 console.log('PASS: event schedule, footprints, routing, mana drain, blessings, fixed strike marks and shields');
}

if(require.main===module){
 const {run,draws}=session();
 const png=fs.readFileSync('assets/arena-props/hunt-events.png');
 assert.equal(png.readUInt32BE(16),24*80);
 assert.equal(png.readUInt32BE(20),12*80);
 const art=run('huntEventArt()');
 art.naturalWidth=1920;art.naturalHeight=960;
 const drawAt=run("now=>{const c=$('board').getContext('2d');drawHuntEvent(c,now);drawEventCues(c,now)}");
 for(let i=0;i<6;i++){
  run('area='+i+';phase="fight";setup(false);round=encounterEvent.start-1;updateEventTiles(round);if(area===5){encounterEvent.marks=[cells[24],cells[31]];updateEventTiles(round)}');
  for(const warning of [true,false]){
   if(!warning)run('round++;updateEventTiles(round);encounterEvent.at=0');
   const before=run('JSON.stringify(encounterEvent)');
   draws.length=0;
   for(const ms of [0,75,150,300,480,625])drawAt(ms);
   const frames=draws.filter(call=>call[0]===art);
   assert(new Set(frames.map(call=>call[1])).size>1);
   for(const [,x,y,w,h] of frames){
    assert.equal(y,(i+(warning?6:0))*80);
    assert(x>=0&&x<1920&&x%80===0&&w===80&&h===80);
   }
   assert.equal(run('JSON.stringify(encounterEvent)'),before);
   run("motionMode='reduced'");draws.length=0;drawAt(50);drawAt(450);
   assert(draws.filter(call=>call[0]===art).every(call=>call[1]===960));
   run("motionMode='full'");
  }
 }
 console.log('PASS: Hunt event atlas dimensions, 12 animation rows, stable reduced motion and independent simulation');
}

if(require.main===module){
 const {run,draws}=session();
 const png=fs.readFileSync('assets/arena-props/tactical-terrain.png');
 assert.equal(png.readUInt32BE(16),80*16);
 assert.equal(png.readUInt32BE(20),64*18);
 const atlas=run('tacticalArt()');
 const paint=run("now=>{const c=$('board').getContext('2d');drawGroundSites(c,now);drawSiteMarkers(c,now)}");
 const rows=new Set();
 for(let i=0;i<6;i++){
  run('area='+i+';setup(false)');
  const before=run("JSON.stringify([groundSites,P.team])");
  draws.length=0;atlas.naturalWidth=0;paint(0);
  assert(!draws.some(d=>d[0]===atlas));
  atlas.naturalWidth=1280;atlas.naturalHeight=1152;
  run("motionMode='full'");
  for(let frame=0;frame<16;frame++)paint(frame*115);
  const sprites=draws.filter(d=>d[0]===atlas);
  assert.equal(sprites.length,96);
  for(let j=0;j<6;j++){
   const tiles=sprites.filter((_,n)=>n%6===j);
   assert.equal(new Set(tiles.map(d=>d[1])).size,16);
   for(const [,x,y,w,h] of tiles){
    assert.equal(y,64*(i*3+Math.floor(j/2)));
    rows.add(y);assert(x%80===0&&x>=0&&x<1280&&w===80&&h===64);
   }
  }
  draws.length=0;run("motionMode='reduced'");paint(0);paint(999);
  assert(draws.filter(d=>d[0]===atlas).every(d=>d[1]===320));
  assert.equal(run("JSON.stringify([groundSites,P.team])"),before);
 }
 assert.equal(rows.size,18);
 console.log('PASS: 18 biome terrain sprites, all 16 frames, missing-art fallback and reduced motion');
}
