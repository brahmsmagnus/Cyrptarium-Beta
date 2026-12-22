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
assert.match(fs.readFileSync('index.html','utf8'),/profile\.css\?v=068figure/);
console.log('PASS: legacy save exact roundtrip, starter + all species portrait gates, failed/successful capture, mix/egg/hatch secrecy, 33 milestone titles and independent Essence reward, name validation/escaping, favorite UID/variant/evolution/swap/reload, release retention and stale slot safety.');

{
 const studio=session(),check=expr=>studio.run(expr);
 check("go('Profile')");
 assert.match(studio.elements.view.innerHTML,/Customize character/);
 assert.equal(check('P.profile'),undefined);
 assert.equal(check("dressKeeper('scene',1)"),false);
 assert.equal(check("dressKeeper('hair',999)"),false);
 assert.equal(check("dressKeeper('__proto__',0)"),false);
 check('P.wins=25');
 for(const key of JSON.parse(check('JSON.stringify(Object.keys(keeperParts))'))){
  const count=check('keeperParts.'+key+'.length');
  for(let n=0;n<count;n++){
   assert(check("dressKeeper('"+key+"',"+n+")"));
   assert.equal(check('keeperLook().'+key),n);
   assert.doesNotMatch(check('keeperFrame(keeperLook())'),/undefined|NaN/);
  }
 }
 const restored=session(JSON.parse(studio.saved.get('cryptarium-beta-standalone')));
 assert.equal(restored.run('JSON.stringify(keeperLook())'),check('JSON.stringify(keeperLook())'));
 console.log('PASS: keeper layers, locked scenes, validation and persisted wardrobe');
}
{
 const rig=session();
 assert(rig.run(`keeperParts.shirt.every((_,shirt)=>keeperParts.hair.every((_,hair)=>{
  const art=keeperParts.body.map((_,body)=>keeperFrame({...keeperLook(),body,hair,shirt}));
  return art[0]!==art[1]&&art.every(mask=>mask.length===64*96&&!/undefined|NaN/.test(mask));
 }))`));
 console.log('PASS: distinct silhouettes and shared animation layers across all shirts and hair');
}
{
 const rig=session(),check=x=>rig.run(x);
 check('P.profile={look:{head:2,hair:3}}');
 assert.equal(check('keeperLook().beard'),1);
 assert.equal(check('keeperLook().head'),0);
 check("dressKeeper('head',5)");
 assert.equal(check('keeperLook().beard'),1);
 check("dressKeeper('beard',0)");
 assert.equal(check('keeperLook().head'),5);
 assert(check(`keeperParts.hair.every((_,hair)=>keeperParts.body.every((_,body)=>{
   const look={...keeperLook(),body,hair};
   const poses=['idle','left','right','up','down'].map(d=>keeperFrame(look,d));
   return new Set(poses).size===5&&
    poses[3]===keeperFrame({...look,beard:5},'up')&&poses.every(svg=>!/NaN|undefined/.test(svg));
 }))`));
 console.log('PASS: independent beard, legacy conversion and directional Keeper poses');
}
{
 const frame=session().run('keeperFrame');
 const rgba=new Uint8ClampedArray(64*96*4);
 for(let i=0;i<24;i++){
  const look={body:i%2,head:i%7,hair:i%12,beard:i%6,color:i%6,skin:i%5,shirt:i%10,pants:i%7,shoes:i%7};
  for(const dir of ['left','up','right','down','idle']){
   const poses=new Set();
   for(let n=0;n<24;n+=3){
    const pixels=frame(look,dir,n/24);
    assert.equal(pixels.length,64*96);
    assert.match(pixels,/^\.{64}.*\.{64}$/);
    poses.add(pixels);
    if(n===0)frame(look,dir,0,rgba);
    if(dir==='left')assert.equal(frame(look,'right',n/24),pixels.match(/.{64}/g).map(r=>[...r].reverse().join('')).join(''));
   }
   assert(poses.size>=(dir==='idle'?3:6),dir+' needs distinct poses');
  }
 }
 console.log('PASS: 960 sampled poses, mirrored profiles, animation phases and frame bounds');
}
{
 const test=session(),read=x=>test.run(x);
 read("P.wins=30;dressKeeper('scene',3);equipFieldLook()");
 assert.equal(read("keeperLook().scene"),3);
 assert.equal(read("keeperLook().shirt"),8);
 const frame=read("keeperFrame"),look=read("keeperLook()");
 for(const dir of ['idle','up','down','left','right']){
  const data=new Uint8ClampedArray(64*96*4);
  for(let n=0;n<24;n++){
   frame(look,dir,n/24,data);
   assert(!data.slice(0,256).some(Boolean)&&!data.slice(-256).some(Boolean));
  }
 }
 console.log('PASS: blue jacket preset, scene retention and 120 rendered frame bounds');
}
