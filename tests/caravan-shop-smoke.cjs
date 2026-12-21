/* Caravan purchases, persistent stock, variant diversity, capture inventory/receipts and preview isolation. */
const assert=require('node:assert/strict'),fs=require('node:fs'),{session}=require('./living-smoke.cjs');
let s=session(null,false),r=x=>s.run(x),J=x=>JSON.parse(r('JSON.stringify('+x+')')),saved=()=>JSON.parse(s.saved.get('cryptarium-beta-standalone')),view=()=>s.elements.view.innerHTML,reward=()=>s.elements.reward.innerHTML;
const initial=saved();
assert(!initial.captureAids&&!initial.caravanMarket);assert.match(s.elements.nav.innerHTML,/go\('Shop'\)/);
for(const name of ['caravan','basic','iron','silver','spirit','arcane','eternal'])assert.equal(fs.readFileSync('assets/shop/'+name+'.webp').toString('ascii',8,12),'WEBP');
r('go("Shop")');assert.match(view(),/The Wandering Caravan/);assert.match(view(),/Daily variant market/);assert.match(view(),/✦ 25 Soulshards/);assert.match(view(),/50 Soulshards/);
// Six independent, full-resolution illustration cards, each with meaningful lore
// and an independently readable unchanged capture effect, stock and price.
const aidData=J('TRAPS.map(({id,name,icon,tier,desc,lore,cost,shards})=>({id,name,icon,tier,desc,lore,cost,shards}))');
assert.equal(aidData.length,6);assert.equal(new Set(aidData.map(t=>t.lore)).size,6);
assert.equal((view().match(/class="aid-card-illustration"/g)||[]).length,6);
assert.equal((view().match(/class="aid-lore"/g)||[]).length,6);
assert.equal((view().match(/class="aid-effect"/g)||[]).length,6);
assert.deepEqual(aidData.map(t=>[t.id,t.cost,t.shards||0]),[[0,0,0],[12,25,0],[15,30,0],[22,50,0],[30,70,0],[100,0,50]]);
for(const t of aidData){
 const art='assets/shop/cards/'+t.icon+'.webp';
 assert.equal(fs.readFileSync(art).toString('ascii',8,12),'WEBP');
 assert(fs.statSync(art).size>10000);assert(t.lore.length>45);
 const card=r('shopAidCard(aidById('+t.id+'))');
 assert(card.includes(art));assert(card.includes(t.lore));assert(card.includes(t.desc));assert(card.includes(t.tier));
 assert(card.includes('class="aid-owned"'));assert(card.includes('width="512" height="512"'));
}
assert.equal(r('aidIcon(aidById(12)).includes("assets/shop/iron.webp")'),true);
const offers=J('P.caravanMarket.offers');assert.equal(offers.length,4);assert.equal(new Set(offers.map(o=>o.i)).size,4);assert.equal(new Set(offers.map(o=>o.variant)).size,4);assert(offers.every(o=>o.i>=0&&o.i<28&&o.variant!=='natural'&&!o.sold));
const day=r('P.caravanMarket.day');assert.deepEqual(J('generateShopOffers(P.caravanMarket.day)'),offers);assert.notDeepEqual(J('generateShopOffers("2031-01-02")'),J('generateShopOffers("2031-01-03")'));
assert.equal(r('buyAid(0)'),false);assert.equal(r('buyAid(100)'),false);assert.equal(r('buyMarketVariant(0,P.caravanMarket.day)'),false);
assert(r('buyAid(12)'));assert.equal(r('P.money'),125);assert.equal(r('aidQuantity(12)'),1);assert(r('buyAid(12)'));assert.equal(r('P.money'),100);assert.equal(r('aidQuantity(12)'),2);
r('P.money=0');assert.equal(r('buyAid(30)'),false);r('P.money=1000;P.soulshards=100;save()');assert(r('buyAid(100)'));assert.equal(r('P.soulshards'),50);assert.equal(r('aidQuantity(100)'),1);
const captureCount=r('P.daily.captures'),total=r('roster().length'),oldUid=r('P.owned[P.caravanMarket.offers[0].i]?.uid');
assert(r('buyMarketVariant(0,P.caravanMarket.day)'));assert.equal(r('P.soulshards'),25);assert.equal(r('roster().length'),total+1);assert.equal(r('P.daily.captures'),captureCount);assert.equal(r('P.caravanMarket.offers[0].sold'),true);assert.equal(r('buyMarketVariant(0,P.caravanMarket.day)'),false);assert.equal(r('P.soulshards'),25);
assert(r('roster().some(({i,o})=>i===P.caravanMarket.offers[0].i&&o.variant===P.caravanMarket.offers[0].variant)'));if(oldUid!==undefined)assert.equal(r('P.owned[P.caravanMarket.offers[0].i].uid'),oldUid);
assert.equal(r('buyMarketVariant(1,"1900-01-01")'),false);assert.equal(r('P.daily.captures'),captureCount);
const bought=saved();s=session(bought,false);r('go("Shop")');assert.deepEqual(saved(),bought);assert.match(view(),/Sold out/);assert.equal(r('buyMarketVariant(0,P.caravanMarket.day)'),false);
assert.equal(r('marketForDay(new Date(2000,0,1)).day'),day);assert.equal(r('marketForDay(new Date(2099,0,1)).day'),'2099-01-01');assert(r('P.caravanMarket.offers.every(o=>!o.sold)'));
assert.equal(r('marketForDay(new Date(2098,0,1)).day'),'2099-01-01');
s=session(bought,false);
r('phase="win";P.pending={ids:[14],area:0,replay:true,result:null};choice=14;seal=0;go("Hunt")');
assert.match(reward(),/Capture bag/);assert.match(reward(),/Visit shop/);assert.equal(r('selectTrap(30)'),false);
const preBalance=r('P.money');assert(!r('buyAid(30)'));r('go("Shop")');assert(r('buyAid(30)'));assert.equal(r('P.money'),preBalance-70);r('go("Hunt");selectTrap(30)');assert.equal(r('buyMarketVariant(1,P.caravanMarket.day)'),false);assert.equal(r("tab"),"Hunt");assert.equal(r("seal"),30);assert.equal(r('captureOdds(14).chance'),42);
const selected=saved();s=session(selected,false);r('go("Hunt")');assert.equal(r('seal'),30);const essence=r('P.money'),count=r('roster().length');r('Math.random=()=>.999999;bindCreature()');assert.equal(r('P.pending.result'),'failure');assert.match(reward(),/ritual-arcane ritual-failure/);assert.equal(r('aidQuantity(30)'),0);assert.equal(r('P.money'),essence);assert.equal(r('roster().length'),count);assert.equal(r('P.pending.usedAid'),30);
const fail=saved();r('bindCreature()');assert.deepEqual(saved(),fail);s=session(fail,false);r('go("Hunt")');assert(!reward().includes('binding-ritual'));assert.match(reward(),/1 consumed/);r('next()');
for(const [id,icon] of [[0,'basic'],[12,'iron'],[15,'silver'],[22,'spirit'],[30,'arcane']]){
 for(const success of [true,false]){
  s=session(initial,false);r('P.money=1000;go("Shop")');if(id)assert(r('buyAid('+id+')'));
  r('phase="win";P.pending={ids:[4],area:0,replay:true,result:null};choice=4;seal=0;go("Hunt");selectTrap('+id+');Math.random=()=>'+(success?'0':'.999999')+';bindCreature()');
  assert.equal(r('P.pending.result'),success?'success':'failure');assert.match(reward(),new RegExp('ritual-'+icon+' ritual-'+(success?'success':'failure')));
  if(id)assert.equal(r('aidQuantity('+id+')'),0);
 }
}
s=session(initial,false);r('P.soulshards=50;go("Shop");buyAid(100);go("Hunt");maybeStartFabled(0);acceptFabledIntro();start();finish(true);selectTrap(100)');
assert.equal(r('captureOdds(WENDIGO_ID).chance'),100);r('Math.random=()=>.999999;bindCreature()');assert.equal(r('P.pending.result'),'success');assert.equal(r('aidQuantity(100)'),0);assert.equal(r('P.soulshards'),1);assert(r('hasDiscovered(WENDIGO_ID)'));assert.match(reward(),/ritual-eternal ritual-success/);
s=session(initial,true);r('phase="win";P.pending={ids:[4],area:0,replay:true,result:null,trap:30};choice=4;seal=0;go("Hunt");Math.random=()=>0;bindCreature()');assert.equal(r('P.pending.usedAid'),0);assert(!reward().includes('binding-ritual'));
s=session(initial,false,null,true);r('P.money=1000;P.soulshards=100;go("Shop");buyAid(100);buyMarketVariant(0,P.caravanMarket.day);save()');assert.deepEqual(saved(),initial);
s=session(initial,false,null,'shop');assert.equal(r('tab'),'Shop');assert.equal(r('P.money'),1000);assert.equal(r('P.soulshards'),250);assert.match(s.elements['preview-notice'].innerHTML,/Caravan test preview/);assert.match(view(),/testShopCapture/);assert(r('buyAid(100)'));assert(r('buyMarketVariant(0,P.caravanMarket.day)'));assert(r('testShopCapture()'));r('selectTrap(100);bindCreature()');assert.equal(r('P.pending.result'),'success');assert.deepEqual(saved(),initial);
s=session(initial,false);r('go("Shop")');assert.equal(r('testShopCapture()'),false);assert(!view().includes('testShopCapture'));
const css=fs.readFileSync('shop.css','utf8');for(const k of ['ritual-lock','ritual-snare','ritual-seal','ritual-spirit','ritual-covenant','ritual-bonded','ritual-escape'])assert(css.includes('@keyframes '+k));
console.log('PASS: six aid icons, on-hand inventory, purchases before/after battle, distinct per-aid success/failure ritual classes, 100% Fabled catch, no duplicate charges, legacy pending fallback, stable daily market and single sale, variant reserve handling, midnight/clock rollback, previews and reduced motion.');
