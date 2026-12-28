/* Cosmetic profile unlocks, identity, released species and save compatibility. */
const assert=require('node:assert/strict'),fs=require('node:fs'),{session}=require('./living-smoke.cjs');
let s=session(null,true),run=x=>s.run(x),json=x=>JSON.parse(run('JSON.stringify('+x+')')),saved=()=>JSON.parse(s.saved.get('cryptarium-beta-standalone')),view=()=>s.elements.view.innerHTML;
const original=saved();
assert.equal(run('P.profile'),undefined);assert.match(view(),/profile-home-banner/);assert.match(s.elements['profile-header'].innerHTML,/Player profile/);
run("go('Profile')");assert.match(view(),/Keeper profile/);assert.match(view(),/Wanderer of the Veil/);assert.match(view(),/4\/407 unlocked/);assert.match(view(),/Choose favorite/);assert.equal((s.elements.nav.innerHTML.match(/aria-current="page"/g)||[]).length,1);assert.deepEqual(saved(),original);
assert.equal(run('equipProfilePortrait(4)'),false);assert.equal(run('equipProfilePortrait(999)'),false);assert.equal(run('equipProfileTitle("legend-keeper")'),false);assert.equal(run('setFavoriteCreature(9999)'),false);assert.equal(run('saveKeeperName("  ")'),false);assert.deepEqual(saved(),original);
assert(run('saveKeeperName("  Moon <Keeper> & Co  ")'));assert.equal(run('keeperProfile().name'),'Moon <Keeper> & Co');assert.match(view(),/Moon &lt;Keeper&gt; &amp; Co/);assert(!view().includes('Moon <Keeper>'));
run('saveKeeperName("ABCDEFGHIJKLMNOPQRSTUVWXYZ")');assert.equal(run('keeperProfile().name.length'),24);run('saveKeeperName("Brahms");equipProfilePortrait(0)');
assert.match(s.elements['profile-header'].innerHTML,/assets\/living\/00.webp/);assert.equal(run('keeperProfile().avatar'),0);
run('filterProfilePortraits("originals")');assert.match(s.elements['profile-results'].innerHTML,/28 portraits/);assert.match(s.elements['profile-results'].innerHTML,/Capture to unlock/);
run('filterProfilePortraits("hybrids");searchProfilePortraits("Sasquahart")');assert.match(s.elements['profile-results'].innerHTML,/0 portraits/);
const hybrid=run('hybridId(0,3)');run('P.money=1000;addIndividual(3,{l:1,x:0,m:0,e:-1});prepareHybrid('+hybrid+');go("Profile");filterProfilePortraits("hybrids");searchProfilePortraits("Sasquahart")');
assert.match(s.elements['profile-results'].innerHTML,/Sasquahart/);assert.match(s.elements['profile-results'].innerHTML,/Hatch to unlock/);assert(!s.elements['profile-results'].innerHTML.includes('assets/hybrids/'));assert.equal(run('equipProfilePortrait('+hybrid+')'),false);
// Actual capture success/failure paths; do not unlock simply encountering a species.
run('phase="win";P.pending={ids:[4],area:0,replay:true,result:null};choice=4;seal=0;go("Hunt");Math.random=()=>.999;bindCreature()');assert.equal(run('P.pending.result'),'failure');assert.equal(run('equipProfilePortrait(4)'),false);
run('next();phase="win";P.pending={ids:[4],area:0,replay:true,result:null};choice=4;seal=0;go("Hunt");Math.random=()=>0;bindCreature()');assert.equal(run('P.pending.result'),'success');run('next();go("Profile")');assert(run('equipProfilePortrait(4)'));
// Breed then hatch, never reveal portrait before the egg is hatched.
run('P.money=1000;P.soulshards=10;let pa=P.owned[0].uid,pb=P.owned[3].uid;breed(pa,pb)');
assert.equal(run('P.eggs[0].i'),hybrid);assert.equal(run('equipProfilePortrait('+hybrid+')'),false);
run('P.eggs[0].ready=Date.now()-1;hatch(0);go("Profile")');assert(run('equipProfilePortrait('+hybrid+')'));assert.equal(run('keeperProfile().avatar'),hybrid);
// Title unlocks by reaching a milestone, not by collecting Essence.
run('P.wins=1;go("Profile");openProfileSection("titles")');assert.match(view(),/First Light/);assert.equal(run('profileTitles().find(t=>t.id==="first-hunt").unlocked'),true);
const balance=run('P.money');assert(run('equipProfileTitle("first-hunt")'));assert.equal(run('P.money'),balance);assert(!json('P.achievements?.claimed||[]').includes('first-hunt'));assert(run('claimAchievements("first-hunt")'));assert.equal(run('P.money'),balance+25);assert.equal(run('keeperProfile().title'),'First Light');assert.equal(run('profileTitles().length'),33);assert.equal(run('new Set(profileTitles().map(t=>t.title)).size'),33);
// Favorite is a specific reserve or active UID, survives the active swap, keeps variant and tier.
run('let reserveFavorite=addIndividual(0,{l:5,x:0,m:2,e:-1,nick:"Golden Guardian",variant:"gilded",bond:150,trait:0});go("Profile");openProfileSection("favorite");searchProfileFavorite("Golden Guardian")');
const uid=run('reserveFavorite.uid');assert.match(s.elements['profile-results'].innerHTML,/Golden Guardian/);assert.match(s.elements['profile-results'].innerHTML,/Reserve/);
assert(run('setFavoriteCreature('+uid+')'));assert.match(view(),/keeper-favorite-card/);assert.match(view(),/Golden Guardian/);assert.match(view(),/Gilded/);assert.match(view(),/Kindred/);assert.match(view(),/assets\/evolved\/00-2\.webp/);assert.match(view(),/codex-evolution[^>]*>III/);
run('activate(0,'+uid+')');assert.equal(run('keeperProfile().favorite.o.uid'),uid);
const preserved=saved();s=session(preserved,true);assert.deepEqual(saved(),preserved);run('go("Profile")');assert.equal(run('keeperProfile().name'),'Brahms');assert.equal(run('keeperProfile().title'),'First Light');assert.equal(run('keeperProfile().avatar'),hybrid);assert.equal(run('keeperProfile().favorite.o.uid'),uid);
run('go("Collection");requestRelease('+uid+')');assert.match(s.elements['release-review'].innerHTML,/clear your favorite creature slot/);run('cancelRelease()');assert.equal(run('keeperProfile().favorite.o.uid'),uid);
run('requestRelease('+uid+');confirmRelease('+uid+');go("Profile")');assert.equal(run('keeperProfile().favorite'),null);assert.match(view(),/Choose favorite/);assert(run('equipProfilePortrait(0)'));assert(run('equipProfileTitle("first-ascension")'));
run('let released=P.owned[4].uid;go("Collection");requestRelease(released);confirmRelease(released);go("Profile")');assert.equal(run('!!P.owned[4]'),false);assert(run('equipProfilePortrait(4)'));assert.match(s.elements['profile-header'].innerHTML,/assets\/living\/04.webp/);
run('setFavoriteCreature(P.owned[0].uid);setFavoriteCreature(null)');assert.equal(run('keeperProfile().favorite'),null);
run('P.profile={name:"",avatar:999,title:"invalid",favoriteUid:999};go("Profile")');assert.equal(run('keeperProfile().name'),'Keeper');assert.equal(run('keeperProfile().avatar'),null);assert.equal(run('keeperProfile().titleId'),run('PROFILE_DEFAULT_TITLE'));assert.equal(run('keeperProfile().favorite'),null);
run('openProfileSection("portraits");filterProfilePortraits("all");searchProfilePortraits("");setProfilePage("portraits",1000)');assert.equal(run("profilePortraitPage"),25);assert.match(s.elements["profile-results"].innerHTML,/26 \/ 26/);
assert.match(fs.readFileSync('index.html','utf8'),/profile\.css\?v=076creator/);
console.log('PASS: legacy save exact roundtrip, starter + all species portrait gates, failed/successful capture, mix/egg/hatch secrecy, 33 milestone titles and independent Essence reward, name validation/escaping, favorite UID/variant/evolution/swap/reload, release retention and stale slot safety.');
const identity={name:'Brahms',avatar:0,favoriteUid:original.owned[0].uid};
const previous=session({...original,profile:{...identity,look:{body:1,hair:4,scene:1}}});
previous.run("go('Profile');save()");
assert.doesNotMatch(previous.elements.view.innerHTML,/Player sprite|Customize character/);
const migrated=JSON.parse(previous.saved.get('cryptarium-beta-standalone'));
assert.deepEqual(migrated.profile,identity);
assert.deepEqual(migrated.owned,original.owned);
assert.deepEqual(migrated.team,original.team);
console.log('PASS: retired appearance removed without changing identity, team or collection');
{
 const test=session(),check=x=>test.run(x);
 check("go('Profile')");
 assert.match(test.elements.view.innerHTML,/Character Creator/);
 assert.equal(check('P.profile'),undefined);
 assert.equal(check("chooseCharacter('model','invalid')"),false);
 assert.equal(check("chooseCharacter('hair','abc')"),false);
 assert.equal(check("chooseCharacter('model','female')"),true);
 for(const [key,wins] of [['spirit',3],['lagoon',10],['temple',25]]){
  assert.equal(check("P.wins="+(wins-1)+";chooseCharacter('scene','"+key+"')"),false);
  assert.equal(check("P.wins="+wins+";chooseCharacter('scene','"+key+"')"),true);
 }
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone')));
 assert.equal(reload.run('characterSelection().model'),'female');
 assert.equal(reload.run('characterSelection().scene[0]'),'temple');
 assert(reload.run("chooseCharacter('model','male')"));
 assert.equal(reload.run("characterSelection().scene[0]"),'temple');
 assert.equal(reload.run("P.wins=0;characterSelection().scene[0]"),'woodland');
 console.log('PASS: two models, four background gates and persistence');
}
{
 const test=session(),draw=test.run('modelFrame');
 const calls=[],ctx=new Proxy({canvas:{width:320,height:480}},{
  get:(target,key)=>target[key]||((...args)=>calls.push([key,...args]))
 });
 function frame(female,dir,phase,still){
  calls.length=0;
  draw(ctx,{},female,dir,phase,still);
  assert.equal(calls.filter(x=>x[0]==='save').length,calls.filter(x=>x[0]==='restore').length);
  assert(calls.some(x=>x[0]==='drawImage'));
  return JSON.stringify(calls);
 }
 for(const female of [true,false])for(const dir of ['idle','left','right','up','down']){
  const html=test.run("characterControls('"+dir+"')");
  assert(html.includes('pose="'+dir+'"'));
  assert.equal(html.match(/data-pose-button/g).length,5);
  assert.notEqual(frame(female,dir,0,false),frame(female,dir,.25,false));
  assert.equal(frame(female,dir,0,true),frame(female,dir,.25,true));
 }
 console.log('PASS: both models move in five previews and respect paused motion');
}

{
 const test=session(),run=test.run;
 assert.equal(run('characterSelection().hair'),'none');
 assert(run("chooseCharacter('hair','bob')"));
 assert(run("chooseCharacter('color','copper')"));
 assert(run("chooseCharacter('model','female')"));
 assert.equal(run('characterSelection().hair'),'none');
 assert(run("chooseCharacter('hair','tail')"));
 assert.equal(run("chooseCharacter('color','invalid')"),false);
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone')));
 assert.equal(reload.run('characterSelection().hair'),'tail');
 assert(reload.run("chooseCharacter('model','male')"));
 assert.match(reload.run("characterControls('left')"),/data-hair="bob" data-color="copper"/);
 console.log('PASS: independent hairstyles and colors survive reload');
}

{
 const test=session(),run=test.run;
 assert.equal(run('characterSelection().shirt'),'base');
 assert(!run("chooseCharacter('shirt','invalid')"));
 assert(!run("chooseCharacter('dye','invalid')"));
 assert(run("chooseCharacter('shirt','field')"));
 assert(run("chooseCharacter('dye','wine')"));
 assert(run("chooseCharacter('hair','tail')"));
 assert(run("chooseCharacter('model','female')"));
 assert.equal(run('characterSelection().shirt'),'base');
 assert(run("chooseCharacter('shirt','stripe')"));
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone')));
 assert.equal(reload.run('characterSelection().shirt'),'stripe');
 assert(reload.run("chooseCharacter('model','male')"));
 assert.match(reload.run("characterControls('up')"),/data-shirt="field" data-dye="wine" data-hair="tail"/);
 console.log('PASS: independent shirt styles, colors and hair survive reload');
}

{
 const test=session(),run=test.run;
 assert.equal(run('characterSelection().bottom'),'original');
 assert(!run("chooseCharacter('bottom','invalid')"));
 assert(!run("chooseCharacter('bottomColor','invalid')"));
 assert(run("chooseCharacter('bottom','cargo')"));
 assert(run("chooseCharacter('bottomColor','wine')"));
 assert(run("chooseCharacter('dye','pine')"));
 assert(run("chooseCharacter('shirt','field')"));
 assert(run("chooseCharacter('model','female')"));
 assert.equal(run('characterSelection().bottom'),'original');
 assert(run("chooseCharacter('bottom','sport')"));
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone')));
 assert.equal(reload.run('characterSelection().bottom'),'sport');
 assert(reload.run("chooseCharacter('model','male')"));
 assert.match(reload.run("characterControls('left')"),/data-bottom="cargo" data-bottom-color="wine" data-shirt="field" data-dye="pine"/);
 for(const id of ['jeans','cargo','sport','cuffed']){
  assert(run("chooseCharacter('bottom','"+id+"')"));
  assert(run("characterControls()").includes('data-bottom="'+id+'"'));
 }
 console.log('PASS: pants, shorts and independent garment colors survive model changes and reload');
}

{
 const test=session(),run=test.run;
 assert.equal(run('characterSelection().face'),'classic');
 assert(!run("chooseCharacter('face','invalid')"));
 for(const face of ['round','square','heart','long']){
  assert(run("chooseCharacter('face','"+face+"')"));
  assert(run("characterControls('left')").includes('data-face="'+face+'"'));
 }
 assert(run("chooseCharacter('hair','bob')"));
 assert(run("chooseCharacter('model','female')"));
 assert.equal(run('characterSelection().face'),'classic');
 assert(run("chooseCharacter('face','heart')"));
 assert(run("chooseCharacter('bottom','cargo')"));
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone')));
 assert.equal(reload.run('characterSelection().face'),'heart');
 assert(reload.run("chooseCharacter('model','male')"));
 assert.equal(reload.run('characterSelection().face'),'long');
 assert.equal(reload.run('characterSelection().hair'),'bob');
 console.log('PASS: face shapes persist per model alongside hair and clothing');
}

{
 const test=session(),run=test.run;
 assert.equal(run('characterSelection().shoe'),'bare');
 assert(!run("chooseCharacter('shoe','invalid')"));
 assert(!run("chooseCharacter('shoeColor','invalid')"));
 for(const id of ['sneaker','high','hiker','tall']){
  assert(run("chooseCharacter('shoe','"+id+"')"));
  assert(run("characterControls('left')").includes('data-shoe="'+id+'"'));
 }
 assert(run("chooseCharacter('shoeColor','pine')"));
 assert(run("chooseCharacter('bottomColor','wine')"));
 assert(run("chooseCharacter('model','female')"));
 assert.equal(run('characterSelection().shoe'),'bare');
 assert(run("chooseCharacter('shoe','high')"));
 assert(run("chooseCharacter('face','heart')"));
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone')));
 assert.equal(reload.run('characterSelection().shoe'),'high');
 assert(reload.run("chooseCharacter('model','male')"));
 assert.equal(reload.run('characterSelection().shoe'),'tall');
 assert.equal(reload.run('characterSelection().shoeColor'),'pine');
 assert.equal(reload.run('characterSelection().bottomColor'),'wine');
 console.log('PASS: shoes and colors persist independently for each model');
}

{
 const test=session(),run=test.run;
 for(const group of ['face','hair','beard','headwear','facewear','shirt','bottom','shoe','scene']){
  const html=run("characterControls('right','"+group+"')");
  assert.equal(html.match(/data-group-button=/g).length,9);
  assert(html.includes('data-group-button="'+group+'" aria-pressed="true"'));
  assert(html.includes('pose="right"'));
  assert.equal((html.match(/<look-sample/g)||[]).length,group==='scene'?0:group==='hair'?9:group==='beard'?7:['headwear','facewear'].includes(group)?6:5);
 }
 assert(run("chooseCharacter('shoe','hiker')"));
 assert.match(run("creatorOptions('shoe')"),/Hiking boots/);
 assert.match(run("creatorOptions('shoe')"),/creator-colors/);
 console.log('PASS: nine male creator categories, active preview and contextual palette');
}

{
 const test=session(),run=test.run;
 for(const [model,own,other] of [['male',['quiff','hawk','curtain'],'waves'],['female',['buns','braids','waves'],'quiff']]){
  assert(run("chooseCharacter('model','"+model+"')"));
  const html=run("creatorOptions('hair')");
  assert(!html.includes('data-id="'+other+'"'));
  assert(!run("chooseCharacter('hair','"+other+"')"));
  for(const id of ['curls',...own]){
   assert(html.includes('data-id="'+id+'"'));
   assert(run("chooseCharacter('hair','"+id+"')"));
  }
 }
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone')));
 assert.equal(reload.run('characterSelection().hair'),'waves');
 assert(reload.run("chooseCharacter('model','male')"));
 assert.equal(reload.run('characterSelection().hair'),'curtain');
 console.log('PASS: exclusive hairstyles, shared curls and separate saved styles');
}

{
 const test=session(),run=test.run;
 assert.equal(run('characterSelection().skin'),'warm');
 assert(!run("chooseCharacter('skin','unknown')"));
 assert.equal(run("creatorOptions('face')").match(/data-option="skin-/g).length,8);
 assert(run("chooseCharacter('skin','umber')"));
 assert(run("chooseCharacter('hair','curls')"));
 assert(run("chooseCharacter('model','female')"));
 assert.equal(run('characterSelection().skin'),'warm');
 assert(run("chooseCharacter('skin','olive')"));
 assert(run("chooseCharacter('shirt','field')"));
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone')));
 assert.equal(reload.run('characterSelection().skin'),'olive');
 assert(reload.run("chooseCharacter('model','male')"));
 assert.match(reload.run("characterControls('right','face')"),/data-skin="umber"/);
 assert.equal(reload.run('characterSelection().hair'),'curls');
 console.log('PASS: eight skin tones, original default and model-specific saves');
}

{
 const test=session(),run=test.run;
 assert.match(run("characterControls('up','hair')"),/onclick="saveCharacter\(\)"/);
 assert(run("chooseCharacter('hair','curls')"));
 assert.equal(test.elements['character-save-status'].textContent,'Autosaved');
 test.saved.delete('cryptarium-beta-standalone');
 assert(run('saveCharacter()'));
 assert.equal(test.elements['character-save-status'].textContent,'Character saved on this device.');
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone')));
 assert.equal(reload.run('characterSelection().hair'),'curls');
 run("localStorage.setItem=()=>{throw Error('storage full')}");
 assert.equal(run('saveCharacter()'),false);
 assert.match(test.elements['character-save-status'].textContent,/Save failed/);
 const preview=session(null,false,null,'bigfoot');
 assert.equal(preview.run('saveCharacter()'),false);
 assert.match(preview.elements['character-save-status'].textContent,/preview mode/);
 console.log('PASS: manual character save, autosave, reload, storage errors and preview mode');
}

{
 const test=session(),run=test.run;
 assert(!run("chooseCharacter('shirt','thorn')"));
 assert(!run("buyBiomePiece('camp','shirt')"));
 run("P.soulshards=14;go('Shop')");
 assert(!run("buyBiomePiece('camp','shirt')"));
 assert.equal(run("shardWallet()"),14);
 assert.equal((run("shopPanel()").match(/onclick="buyBiomePiece/g)||[]).length,91);
 assert.match(run("shopPanel()"),/<h3>Outfits<\/h3>/);
 assert.match(run("shopPanel()"),/Camp Hollow ’84/);
 assert(!run("chooseCharacter('shirt','camp')"));
 const collection=["miami","vixen","aerobic","racer","goth","nocturne","beach","mall","ringmaster","harlequin","oracle","fool","varsity","metal","alive","hallow","survivor","agent","blood","hunter","veil","explorer","watch","signal"];
 for(const id of collection){
  assert(run("shopPanel()").includes('data-set="'+id+'"'));
  assert(!run("chooseCharacter('shirt','"+id+"')"));
 }
 run('P.soulshards=1125');
 assert(!run("buyBiomePiece('invalid','shirt')"));
 assert(!run("buyBiomePiece('thorn','invalid')"));
 for(const id of [...collection,'camp'])for(const slot of ['shirt','bottom','shoe']){
  const before=run('shardWallet()');
  assert(run("buyBiomePiece('"+id+"','"+slot+"')"));
  assert(!run("buyBiomePiece('"+id+"','"+slot+"')"));
  assert.equal(run('shardWallet()'),before-15);
  assert(run("wearBiomePiece('"+id+"','"+slot+"')"));
  assert.equal(run('characterSelection().'+slot),id);
 }
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone')));
 assert.equal(reload.run('shardWallet()'),0);
 assert.equal(reload.run('characterSelection().shirt'),'camp');
 assert(reload.run("chooseCharacter('model','female')"));
 for(const slot of ['shirt','bottom','shoe']){

  for(const id of [...collection,'camp']){
   assert(reload.run("creatorOptions('"+slot+"')").includes('data-id="'+id+'"'));
   assert(reload.run("chooseCharacter('"+slot+"','"+id+"')"));
  }
 }
 const failure=session();
 failure.run("go('Shop');P.soulshards=15;localStorage.setItem=()=>{throw Error('quota')}");
 assert(!failure.run("buyBiomePiece('camp','shoe')"));
 assert.equal(failure.run('shardWallet()'),15);
 assert(!failure.run("ownsBiomePiece('camp','shoe')"));
 console.log('PASS: outfit shop price, unlocks, duplicate protection, equip, shared ownership and rollback');
}

{
 const test=session(),run=test.run;
 for(const female of [false,true]){
  assert(run("chooseCharacter('model','"+(female?'female':'male')+"')"));
  for(const [slot,common,a,b] of [
   ['headwear',['cap','knit','rain'],['beret','bow'],['fedora','patrol']],
   ['facewear',['round','square','pilot'],['cat','heart'],['brow','wrap']]
  ]){
   for(const id of [...common,...(female?a:b)])assert(run("chooseCharacter('"+slot+"','"+id+"')"));
   for(const id of female?b:a)assert(!run("chooseCharacter('"+slot+"','"+id+"')"));
  }
 }
 const check=session(JSON.parse(test.saved.get('cryptarium-beta-standalone'))).run;
 assert(check("characterSelection().headwear==='bow'&&characterSelection().facewear==='heart'"));
 assert(check("chooseCharacter('model','male')&&characterSelection().headwear==='patrol'&&characterSelection().facewear==='wrap'"));
 run("P.soulshards=60;go('Shop')");
 assert(!run("buyBiomePiece('veil','facewear')"));
 assert(run("buyBiomePiece('veil','shirt')"));
 assert(!run("ownsBiomePiece('veil','headwear')"));
 assert(run("buyBiomePiece('veil','headwear')&&wearBiomePiece('veil','headwear')"));
 assert(run("buyBiomePiece('agent','facewear')&&buyBiomePiece('agent','shirt')&&wearBiomePiece('agent','facewear')"));
 assert.equal(run("shardWallet()"),0);
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone')));
 assert(reload.run("characterSelection().headwear==='veil'&&characterSelection().facewear==='agent'"));
 run("P.profile={wardrobe:{'agent-shirt':true,'veil-shirt':true},character:{model:'male',looks:{male:{shirt:'agent'},female:{shirt:'veil'}}}}");
 assert.equal(run("characterSelection().facewear"),'agent');
 assert(run("chooseCharacter('facewear','none')&&chooseCharacter('model','female')"));
 assert.equal(run("characterSelection().headwear"),'veil');
 assert(run("chooseCharacter('headwear','none')"));
 const legacy=session(JSON.parse(test.saved.get('cryptarium-beta-standalone'))).run;
 assert(legacy("characterSelection().headwear==='none'&&chooseCharacter('model','male')&&characterSelection().facewear==='none'"));
 console.log('PASS: model accessories, separate shop purchases, legacy ownership and removal');
}

{
 const test=session(),run=test.run;
 run("P.soulshards=30;go('Shop')");
 assert(run("buyBiomePiece('survivor','shirt')"));
 assert(!run("chooseCharacter('headwear','survivor')"));
 assert(run("buyBiomePiece('survivor','headwear')&&wearBiomePiece('survivor','headwear')"));
 assert.equal(run("shardWallet()"),0);
 const saved=session(JSON.parse(test.saved.get('cryptarium-beta-standalone'))).run;
 assert.equal(saved("characterSelection().headwear"),'survivor');
 assert(saved("chooseCharacter('model','female')&&chooseCharacter('headwear','survivor')"));
 run("P.profile={wardrobe:{'survivor-shirt':true}}");
 assert(run("ownsBiomePiece('survivor','headwear')"));
 console.log('PASS: Final Survivor headband purchase, reload and prior shirt ownership');
}

{
 const test=session(),run=test.run;
 const sets=['thorn','tide','dust','fox','sun','abyss'];
 run("go('Shop');P.soulshards=100");
 const shop=run("shopPanel()"),journal=run("achievementPanel()");
 for(const [i,id] of sets.entries()){
  assert(!shop.includes('data-set="'+id+'"'));
  assert(journal.includes('data-set="'+id+'"'));
  run('P.stage='+(i+1)*4);
  for(const slot of ['shirt','bottom','shoe']){
   assert(!run("buyBiomePiece('"+id+"','"+slot+"')"));
   assert(!run("ownsBiomePiece('"+id+"','"+slot+"')"));
  }
  for(const other of ['replay:true','fabled:true','fieldId:1','realmRun:1','report:{endless:true}']){
   run("P.pending={"+other+"}");
   assert(!run("ownsBiomePiece('"+id+"','shirt')"));
  }
  run("P.pending={area:"+i+",replay:false,result:true}");
  assert(run("victoryPanel(P.pending)").includes('outfit unlocked'));
  assert.equal(run("achievementEntries().filter(a=>a.outfit&&a.claimed).length"),i+1);
  run("next();go('Shop')");
  assert.equal(run("P.stage"),(i+1)*4+1);
  for(const slot of ['shirt','bottom','shoe'])assert(run("chooseCharacter('"+slot+"','"+id+"')"));
 }
 assert.equal(run("shardWallet()"),100);
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone'))).run;
 assert(reload("chooseCharacter('model','female')"));
 for(const id of sets)for(const slot of ['shirt','bottom','shoe'])assert(reload("chooseCharacter('"+slot+"','"+id+"')"));
 run("P.stage=1;P.profile={wardrobe:{'abyss-bottom':true}}");
 assert(run("chooseCharacter('bottom','abyss')"));
 assert(!run("chooseCharacter('shirt','abyss')"));
 console.log('PASS: six automatic campaign achievements, boss victories, exclusions, past progress and purchased pieces');
}

{
 const test=session(),run=test.run;
 run("go('Shop');P.soulshards=30");
 const html=run("shopPanel()");
 for(const name of ['Varsity Victim','Heavy Metal','Last One Alive','Hallow Woods Killer'])assert(html.includes(name));
 assert(run("buyBiomePiece('hallow','shirt')"));
 assert(!run("chooseCharacter('facewear','hallow')"));
 assert(run("buyBiomePiece('hallow','facewear')&&wearBiomePiece('hallow','facewear')"));
 assert.equal(run("shardWallet()"),0);
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone'))).run;
 assert.equal(reload("characterSelection().facewear"),'hallow');
 assert(reload("chooseCharacter('model','female')&&chooseCharacter('facewear','hallow')"));
 assert(reload("chooseCharacter('facewear','none')"));
 console.log('PASS: Summer Camp Horror shop and separate Hallow mask for both models');
}

{
 const test=session(),run=test.run;
 run("go('Shop');P.soulshards=285");
 assert.equal(run("biomeShop().split('Midnight Carnival').length-1"),4);
 assert(!run("buyBiomePiece('oracle','facewear')"));
 for(const id of ['ringmaster','harlequin','oracle','fool']){
  for(const slot of ['shirt','bottom','shoe','headwear','facewear']){
   if(id==='oracle'&&slot==='facewear')continue;
   assert(!run("chooseCharacter('"+slot+"','"+id+"')"));
   assert(run("buyBiomePiece('"+id+"','"+slot+"')"));
   assert(run("wearBiomePiece('"+id+"','"+slot+"')"));
  }
 }
 assert.equal(run("shardWallet()"),0);
 const check=session(JSON.parse(test.saved.get('cryptarium-beta-standalone'))).run;
 assert(check("characterSelection().headwear==='fool'&&characterSelection().facewear==='fool'"));
 assert(check("chooseCharacter('model','female')"));
 assert(check("chooseCharacter('facewear','harlequin')&&chooseCharacter('headwear','oracle')"));
 console.log('PASS: 19 independent Midnight Carnival pieces, shared purchases and saved accessories');
}

{
 const test=session(),run=test.run;
 run("go('Shop');P.soulshards=100");
 const slots={shirt:'base',bottom:'original',shoe:'bare',headwear:'none',facewear:'none'};
 const wardrobe=Object.fromEntries(Object.keys(slots).map(slot=>['puppet-'+slot,true]));
 const look=Object.fromEntries(Object.keys(slots).map(slot=>[slot,'puppet']));
 run('P.profile='+JSON.stringify({wardrobe,character:{model:'female',looks:{female:look,male:look}}})+';save()');
 const check=session(JSON.parse(test.saved.get('cryptarium-beta-standalone'))).run;
 check("go('Shop')");
 assert.doesNotMatch(check("shopPanel()"),/puppet|marionette/i);
 for(const model of ['male','female']){
  assert(check("chooseCharacter('model','"+model+"')"));
  for(const [slot,fallback] of Object.entries(slots)){
   assert.equal(check("characterSelection()."+slot),fallback);
   assert.doesNotMatch(check("creatorOptions('"+slot+"')"),/puppet|marionette/i);
   assert(!check("buyBiomePiece('puppet','"+slot+"')"));
   assert(!check("chooseCharacter('"+slot+"','puppet')"));
  }
 }
 assert.equal(check("shardWallet()"),100);
 console.log('PASS: retired carnival pieces fall back safely on both models');
}

{
 const test=session(),run=test.run;
 assert.equal(run('characterSelection().beard'),'none');
 assert(!run("chooseCharacter('beard','bad')"));
 for(const id of ['stubble','mustache','handlebar','goatee','boxed','full']){
  assert(run("chooseCharacter('beard','"+id+"')"));
  assert(run("characterControls('left','beard')").includes('data-beard="'+id+'"'));
 }
 assert(run("chooseCharacter('color','copper')&&chooseCharacter('model','female')"));
 assert(!run("chooseCharacter('beard','full')"));
 assert(!run("characterControls('right','beard')").includes('data-group-button="beard"'));
 assert.equal(run("characterSelection().beard"),'none');
 assert(run("chooseCharacter('model','male')"));
 const reload=session(JSON.parse(test.saved.get('cryptarium-beta-standalone'))).run;
 assert(reload("characterSelection().beard==='full'&&characterSelection().color==='copper'"));
 assert(reload("chooseCharacter('beard','none')"));
 console.log('PASS: male-only facial hair, shared color, model switching, reload and removal');
}

{
 const test=session(),run=test.run;
 assert(!run("chooseCharacter('makeup','catEye')"));
 assert(!run("chooseCharacter('lip','rose')"));
 assert(!run("characterControls('idle','makeup')").includes('data-group-button="makeup"'));
 assert(run("chooseCharacter('model','female')"));
 assert.equal(run("characterSelection().makeup"),'none');
 assert.equal(run("characterSelection().lip"),'match');
 assert.equal(run("creatorOptions('makeup')").match(/<look-sample/g).length,7);
 assert(!run("chooseCharacter('makeup','invalid')"));
 assert(!run("chooseCharacter('lip','invalid')"));
 for(const id of ['smoky','roseGold','siren','violet','gothic','catEye']){
  assert(run("chooseCharacter('makeup','"+id+"')"));
  assert(run("characterControls('right','makeup')").includes('data-makeup="'+id+'"'));
 }
 assert.match(run("creatorOptions('makeup')"),/Lip color/);
 for(const id of ['match','nude','rose','noir','berry','ruby'])assert(run("chooseCharacter('lip','"+id+"')"));
 assert(run("chooseCharacter('model','male')&&chooseCharacter('beard','boxed')"));
 assert.equal(run("characterSelection().makeup"),'none');
 const check=session(JSON.parse(test.saved.get('cryptarium-beta-standalone'))).run;
 assert(check("chooseCharacter('model','female')"));
 assert(check("characterSelection().makeup==='catEye'&&characterSelection().lip==='ruby'"));
 assert(check("chooseCharacter('makeup','none')"));
 assert(!check("creatorOptions('makeup')").includes('Lip color'));
 assert(check("chooseCharacter('model','male')&&characterSelection().beard==='boxed'"));
 console.log('PASS: female-only makeup, lip shades, removal, persistence and independent facial hair');
}

{
 const test=session(),run=test.run;
 run("go('Shop');P.soulshards=435");
 assert.equal(run("biomeShop().split('Nightlife ’89').length-1"),8);
 for(const id of ['miami','vixen','aerobic','racer','goth','nocturne','beach','mall']){
  const parts=['shirt','bottom','shoe'];
  if(['mall','aerobic'].includes(id))parts.push('headwear');
  if(['miami','nocturne','beach'].includes(id))parts.push('facewear');
  for(const part of parts){
   const args="('"+id+"','"+part+"')";
   assert(!run('ownsBiomePiece'+args));
   assert(run('buyBiomePiece'+args));
   assert(run('wearBiomePiece'+args));
   assert(!run('buyBiomePiece'+args));
  }
 }
 assert.equal(run('shardWallet()'),0);
 const check=session(JSON.parse(test.saved.get('cryptarium-beta-standalone'))).run;
 assert(check("characterSelection().headwear==='mall'&&characterSelection().facewear==='beach'"));
 assert(check("chooseCharacter('model','female')&&chooseCharacter('headwear','mall')&&chooseCharacter('facewear','miami')"));
 console.log('PASS: Nightlife ’89 purchases, separate accessories and shared wardrobe after reload');
}

{
 const creator=session();
 creator.run("chooseCharacter('model','female');chooseCharacter('shirt','field');chooseCharacter('bottom','cargo')");
 const hunt=session(JSON.parse(creator.saved.get('cryptarium-beta-standalone')),true);
 const {run,draws}=hunt;
 run(`document.createElement=()=>({getContext:()=>$('board').getContext('2d')});
  const keeperCalls=[];
  modelFrame=(...args)=>keeperCalls.push(args);
  go('Hunt');draw(850)`);
 assert(run("keeperCalls.length===1&&keeperCalls[0][2]&&keeperCalls[0][3]==='idleBack'&&keeperCalls[0][5]"));
 assert(run("keeperCalls[0][8]==='field'&&keeperCalls[0][10]==='cargo'"));
 assert(draws.some(([img,x,y,w,h])=>img.width===160&&x===36&&y===352&&w===32&&h===48));
 run("phase='fight';draw(2550)");
 assert.equal(run('keeperCalls.length'),1);
 run("motionMode='full';draw(850);draw(2550);draw(850)");
 assert(run("keeperCalls.length===3&&keeperCalls[1][4]!==keeperCalls[2][4]&&!keeperCalls[1][5]"));
 run("chooseCharacter('model','male');draw(850)");
 assert(run("keeperCalls.length===4&&!keeperCalls[3][2]"));
 console.log('PASS: saved keeper on Hunt station, idle poses, reduced motion and model changes');
}

{
 const {run,draws,advance}=session();
 run(`document.createElement=()=>({getContext:()=>$('board').getContext('2d')});
  modelFrame=()=>{};chooseCharacter('shirt','field');go('Hunt');
  const tapKeeper=()=>place({clientX:52*390/550,clientY:399*309/435})`);
 const team=run('JSON.stringify(P.team)');
 run('tapKeeper()');
 assert(run("keeperAction.kind==='cheer'&&keeperAction.at===performance.now()"));
 assert.equal(run('JSON.stringify(P.team)'),team);
 const layers=()=>{
  draws.length=0;run("drawStationKeeper($('board').getContext('2d'),performance.now(),true)");
  return draws.filter(([img])=>img.width===160).length;
 };
 // The fists fold in before the lift, stay overhead, and unfold last.
 assert(run(`keeperCheerPose(.17).curl===1&&keeperCheerPose(.17).reach<.05
  &&[.35,.5,.64].every(q=>keeperCheerPose(q).reach===1&&keeperCheerPose(q).curl===1)
  &&keeperCheerPose(.81).curl===1&&keeperCheerPose(.81).reach<.12
  &&[0,1].every(q=>Object.values(keeperCheerPose(q)).every(v=>v===0))`));
 advance(340);assert.equal(layers(),5);
 advance(1400);assert.equal(layers(),1);
 run("motionMode='reduced';tapKeeper()");assert.equal(layers(),1);
 run("motionMode='full';phase='fight';finish(true)");
 assert(run("keeperAction.kind==='victory'&&keeperAction.at===performance.now()"));
 run('setup()');assert.equal(layers(),1);
 console.log('PASS: keeper tap, victory celebration, return to idle, reduced motion and formation preservation');
}

{
 const player=session(),id=player.run('playerId');
 assert.match(id,/^CRY-\d{4}-\d{4}-\d{4}$/);
 assert.match(player.run('profilePanel()'),/Copy ID/);
 const reopen=()=>session(null,false,null,false,Object.fromEntries(player.saved));
 assert.equal(reopen().run('playerId'),id);
 assert.equal(player.run("equipProfileTitle('developer')"),false);
 assert.equal(player.run("P.testOutfits=true;testWardrobe()"),false);
 assert(!player.run('keeperSettingsPanel()').includes('Unlock all outfits'));
 const main=player.saved.get('cryptarium-beta-standalone');
 player.saved.set('cryptarium-beta-developer-mode','test');
 player.saved.set('cryptarium-beta-developer-save',JSON.stringify({...JSON.parse(main),profile:{title:'developer'},soulshards:150}));
 const dev=reopen(),run=dev.run;
 assert.equal(run('keeperProfile().title'),'Developer');
 assert.equal(run('playerId'),'CRY-000001');
 assert.match(run('keeperSettingsPanel()'),/Unlock all outfits/);
 assert(run(`Object.entries(biomeSlots).every(([slot,items])=>
  Object.keys(items).every(id=>!validOutfitPiece(id,slot)||availableLook(slot,id)))`));
 assert(run("go('Shop');wearBiomePiece('camp','shirt')"));
 assert(!run("buyBiomePiece('camp','shoe')"));
 assert(run("chooseCharacter('bottom','thorn')"));
 assert(run("characterSelection().bottom==='thorn'&&!campaignOutfitEarned('thorn')"));
 assert(run("!P.profile.wardrobe&&shardWallet()===150"));
 run("$('dev-outfits').setAttribute=()=>{};toggleTestWardrobe()");
 assert(!run('testWardrobe()'));
 assert(run("characterSelection().shirt==='base'&&characterSelection().bottom==='original'"));
 assert.equal(dev.saved.get('cryptarium-beta-standalone'),main);
 const resumed=session(null,false,null,false,Object.fromEntries(dev.saved));
 assert(!resumed.run('testWardrobe()'));
 resumed.run("window.location.reload=()=>{};exitDeveloperMode()");
 const normal=session(null,false,null,false,Object.fromEntries(resumed.saved));
 assert.equal(normal.run('playerId'),id);
 assert(!normal.run("availableLook('shirt','camp')"));
 assert.equal(normal.saved.get('cryptarium-beta-standalone'),main);
 assert(!session(null,false,null,'shop',Object.fromEntries(dev.saved)).run('developerMode'));
 console.log('PASS: local ID, isolated developer wardrobe, toggle persistence and return to player save');
}

{
 const s=session(),run=s.run;
 assert.equal(run('selectedStation()'),-1);
 assert.match(run('profilePanel()'),/Battle Stations/);
 assert.equal(run('stationChoices()').match(/Earn crest/g).length,6);
 assert(!run("equipStation('unknown')"));
 for(let i=0;i<6;i++){
  const id=run('crestStations['+i+'].id');
  assert(!run("equipStation('"+id+"')"));
  const award=`getRealms().active={id:32,region:${i},step:2,history:[],encounter:{kind:'boss',title:'Boss'}};
   applyRealmRewards({realmRun:32,realmStep:2})`;
  assert(run(award));
  assert.match(run('realmCompletion()'),/Battle Station unlocked/);
  assert(run("equipStation('"+id+"')"));
  const savedGame=JSON.parse(s.saved.get('cryptarium-beta-standalone'));
  assert.equal(session(savedGame).run('selectedStation()'),i);
  assert.equal(run('selectedStation()'),i);
  s.draws.length=0;
  run("drawBattleStation($('terrain').getContext('2d'))");
  const img=s.draws.find(args=>args[0].asset?.endsWith('crest-stations.webp'));
  assert.deepEqual(img.slice(1),[0,78*i,188,78,5,388,94,39]);
  assert(run(award));
  assert.doesNotMatch(run('realmCompletion()'),/Battle Station unlocked/);
 }
 assert(run("equipStation('classic')"));
 assert.equal(run('selectedStation()'),-1);
 run("localStorage.setItem=()=>{throw Error('storage full')}");
 assert(!run("equipStation('heartwood')"));
 assert.equal(run('selectedStation()'),-1);
 const old=session();
 assert(old.run("writeRecord(3).crest=true;equipStation('lantern')"));
 assert.equal(old.run("P.profile.station='oracle';selectedStation()"),-1);
 const dev=session(null,false,null,false,{'cryptarium-beta-developer-mode':'test'});
 assert(dev.run("equipStation('signal')&&!realmRecord(2).crest"));
 assert.equal(dev.run("P.testOutfits=false;selectedStation()"),-1);
 console.log('PASS: all six crest rewards, station picker, atlas crops, reload, storage failure, existing crests and test access');
}

{
 const s=session(),run=s.run;
 run("go('Shop');P.soulshards=29");
 assert.match(run('shopPanel()'),/id="station-shop"/);
 assert.deepEqual(Array.from(run("shopStations.map(item=>item.collection.toLowerCase())")).sort(),
  Array.from(run("Array.from(new Set(Object.entries(biomeSets).filter(([id])=>!campaignOutfits.includes(id)).map(([,s])=>s.place.toLowerCase().replace(' collection',''))))")).sort());
 assert(!run("stationShopAction('neon')"));
 run("P.soulshards=120");
 assert(!run("stationShopAction('heartwood')||stationShopAction('__proto__')"));
 for(const [n,id] of ['neon','campfire','carnival','eclipse'].entries()){
  assert(!run("equipStation('"+id+"')"));
  assert(run("stationShopAction('"+id+"')"));
  assert.equal(run("shardWallet()"),90-30*n);
  assert(run("stationShopAction('"+id+"')"));
  assert(!run("stationShopAction('"+id+"')"));
  assert.equal(run('shardWallet()'),90-30*n);
  const reload=session(JSON.parse(s.saved.get('cryptarium-beta-standalone')));
  assert.equal(reload.run('stations[selectedStation()].id'),id);
  reload.run("drawBattleStation($('terrain').getContext('2d'));for(const time of [0,500,3000])drawStationAnimation($('board').getContext('2d'),time);motionMode='reduced';drawStationAnimation($('board').getContext('2d'),500)");
  const frames=reload.draws.filter(d=>d[0].asset.endsWith('/station-'+id+'.webp'));
  assert.deepEqual(frames.map(d=>d[2]),[0,468,0,0]);
  assert(frames.every(d=>d.slice(3).join(',')==='188,78,5,388,94,39'));
  assert.equal(reload.run('stationFrameAt(2400)'),0);
 }
 assert(run("equipStation('classic')&&equipStation('campfire')"));
 const failure=session().run;
 failure("go('Shop');P.soulshards=30;localStorage.setItem=()=>{throw Error('storage full')}");
 assert(!failure("stationShopAction('campfire')"));
 assert(failure('shardWallet()===30&&!P.profile?.stations'));
 const dev=session(null,false,null,false,{'cryptarium-beta-developer-mode':'test'}).run;
 assert(dev("go('Shop');const initialShards=shardWallet();stationShopAction('eclipse')&&!P.profile.stations&&shardWallet()===initialShards"));
 assert.equal(dev('P.testOutfits=false;selectedStation()'),-1);
 console.log('PASS: collection coverage, station price, save rollback, equipment, animated frames, reduced motion and developer access');
}

{
 const {run,draws}=session();
 assert.equal(run("stationShop().split('<station-preview ').length-1"),4);
 assert.equal(run("stationChoices().split('<station-preview ').length-1"),4);
 run(`let StationPreview,visibility,clock=0,scheduled=new Map();
  globalThis.HTMLElement=class{isConnected=true;dataset={};replaceChildren(el){this.canvas=el}};
  globalThis.customElements={define(name,cls){StationPreview=cls}};
  globalThis.IntersectionObserver=class{
   constructor(fn){visibility=fn}
   observe(target){visibility([{target,isIntersecting:true}])}
   unobserve(){}
  };
  document.createElement=()=>({getContext:()=>$('board').getContext('2d')});
  requestAnimationFrame=fn=>{scheduled.set(++clock,fn);return clock};
  cancelAnimationFrame=id=>scheduled.delete(id);
  const syncShop=installStationPreviews();
  const previews=shopStations.map(item=>{
   const el=new StationPreview();el.dataset.stationId=item.id;el.connectedCallback();el.sheet.onload();return el;
  });
  function paintShopAt(ms){
   const callbacks=[...scheduled.values()];scheduled.clear();callbacks.forEach(fn=>fn(ms));
  }`);
 assert(run('previews.every(el=>el.canvas.width===188&&el.canvas.height===78)'));
 assert.equal(run('scheduled.size'),1);
 draws.length=0;
 run('for(let n=0;n<=36;n++)paintShopAt(n*3000/36+1)');
 assert.equal(draws.length,37*4);
 draws.forEach((d,i)=>assert.equal(d.slice(1).join(','),[0,Math.floor(i/4)%36*78,188,78,0,0,188,78].join(',')));
 draws.length=0;
 run("motionMode='reduced';syncShop()");
 assert.equal(run('scheduled.size'),0);
 assert.equal(draws.length,4);
 assert(draws.every(d=>d[2]===0));
 run("motionMode='full';syncShop();previews.forEach(el=>el.disconnectedCallback())");
 assert.equal(run('scheduled.size'),0);
 console.log('PASS: shop and profile station clock, exact frame boundaries, wrap, reduced motion and cleanup');
}


{
 const {run,advance}=session();
 run(`document.createElement=()=>({getContext:()=>$('board').getContext('2d')});
  modelFrame=()=>{};chooseCharacter('shirt','field');go('Hunt');
  maybeStartFabled=()=>false;start();`);
 assert.equal(run('keeperAction.kind'),'command');
 run('checkKeeperAlarm();draw();units[0].hp=0;checkKeeperAlarm()');
 assert.equal(run('keeperAction.kind'),'command');
 advance(1000);
 run('checkKeeperAlarm();draw()');
 assert.equal(run('keeperAction.kind'),'concern');
 const at=run('keeperAction.at');
 advance(1300);run('checkKeeperAlarm()');
 assert.equal(run('keeperAction.at'),at);
 run("command.charge=100;activateCommand();cheerKeeper()");
 assert(run("keeperAction.kind==='cast'&&keeperAction.color===keeperSkills.rally.color&&command.charge===0"));
 advance(300);run('draw();finish(false)');
 assert.equal(run('keeperAction.kind'),'defeat');
 advance(1300);run('draw();reset()');
 assert(run('!keeperAction&&!keeperAlarm'));
 run("phase='fight';units.forEach(u=>{if(!u.team)u.hp=u.max*.35});checkKeeperAlarm()");
 assert.equal(run('keeperAction.kind'),'concern');
 run("setMotionMode('reduced');cheerKeeper();keeperReaction('victory')");
 assert(run('!keeperAction'));
 for(const kind of run('Object.keys(keeperDurations)')){
  for(const q of [0,.15,.35,.5,.75,.95,1]){
   const pose=run('keeperPose("'+kind+'",'+q+')');
   for(const arm of [pose.left,pose.right])assert(Object.values(arm).every(Number.isFinite));
  }
 }
 console.log('PASS: Keeper commands, one-shot concern, casting priority, defeat, reset and reduced motion');
}
