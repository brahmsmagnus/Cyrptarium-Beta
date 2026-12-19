const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const openSettings=async()=>{await page.getByRole('button',{name:'Player profile'}).click();await page.locator('.profile-settings-entry').click()};
 const changeMotion=async(id,value)=>{await openSettings();await page.locator('#settings-'+id+'-motion').selectOption(value)};
 const backToCodex=async()=>page.locator('#nav [data-destination="bestiary"]').click();
 const reopenHabitat=async()=>{await page.getByRole('button',{name:'Sanctuary',exact:true}).click();await page.getByRole('button',{name:'Enter Woodland Grove'}).click()};
 const errors=[],missing=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url())});
 const url='http://127.0.0.1:8732/';
 await page.goto(url);await page.waitForSelector('#stats');
 assert.match(await page.locator('body').innerText(),/v0\.29 · Beta/);
 await page.locator('.game-emblem').evaluate(im=>im.decode());
 assert.equal(await page.locator('.game-emblem').evaluate(im=>im.naturalWidth),1536);
 assert.equal(await page.locator('.brand-mark').evaluate(im=>im.decode().then(()=>im.naturalWidth)),192);
 assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).getPropertyValue('--bg').trim()),'#0d0913');
 assert.equal(await page.locator('.home-link').count(),4);
 assert(await page.locator('.home-link').evaluateAll(nodes=>nodes.every(b=>b.getBoundingClientRect().height>=44&&getComputedStyle(b).backgroundImage.includes('assets/'))));
 for(const width of [320,390,430,768,1024]){
  await page.setViewportSize({width,height:844});
  for(const tab of ['Home','World','Bestiary','Hybrids','Collection','Sanctuary','Achievements','Hunt']){
   await page.evaluate(t=>go(t),tab);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tab+' shell overflow at '+width);
   assert.equal(await page.locator('#nav [aria-current="page"]').count(),1);
   if(tab==='Home'){
    assert(await page.locator('.hero-cta').evaluate(b=>b.getBoundingClientRect().bottom<document.querySelector('#nav').getBoundingClientRect().top));
   }
  }
 }
 await page.evaluate(()=>go('Home'));
 await page.setViewportSize({width:390,height:844});
 await page.locator('.game-emblem').evaluate(im=>im.decode());
 await page.screenshot({path:'tests/emblem-home-mobile.png',fullPage:true});
 await page.getByRole('button',{name:'Collection',exact:true}).click();
 assert(await page.locator('.codex-card').first().evaluate(el=>{
  const style=getComputedStyle(el);
  const color=style.getPropertyValue('--rarity').trim();
  const probe=document.createElement('span');probe.style.color=color;el.append(probe);
  const expected=getComputedStyle(probe).color;probe.remove();
  return style.borderTopColor===expected;
 }),'card rarity frame must remain intact');
 await page.evaluate(()=>go('Home'));
 // Responsive shell checks at compact and large phone widths.
 for(const width of [320,390,430,768]){
   await page.setViewportSize({width,height:844});
   const layout=await page.evaluate(()=>{
     const nav=document.querySelector('#nav'),box=nav.getBoundingClientRect();
     return {width:innerWidth,scroll:document.documentElement.scrollWidth,bottom:box.bottom,tabs:[...nav.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)};
   });
   assert(layout.scroll<=layout.width+1,'horizontal page overflow at '+width);
   assert(Math.abs(layout.bottom-844)<=2,'navigation stays at bottom');
   assert.equal(layout.tabs.length,5);assert(layout.tabs.every(h=>h>=44),'navigation touch targets');
 }
 await page.setViewportSize({width:390,height:844});
 const initial=await page.evaluate(()=>JSON.parse(localStorage.getItem('cryptarium-beta-standalone')));
 assert.equal(initial.money,150);assert.equal(Object.keys(initial.owned).length,3);
 // Seed a real, old-version save with a reserve, nickname, anomaly, breeding and expedition data.
 const prior={...initial,money:777,stage:8,wins:7,depth:4,bestDepth:3,owned:{...initial.owned},reserve:{0:[{l:4,x:15,m:1,e:-1,uid:99,nick:'Old friend',trait:2,genes:[103,101],anomaly:true}]},eggs:[{i:0,ready:Date.now()+60000,trait:1,genes:[100,100],parents:[1,99],mutation:false,anomaly:false}],serial:100};
 prior.owned[0]={...prior.owned[0],l:5,x:33,nick:'Forest king',anomaly:true};
 await page.evaluate(p=>localStorage.setItem('cryptarium-beta-standalone',JSON.stringify(p)),prior);
 await page.reload();await page.waitForSelector('#stats');
 const restored=await page.evaluate(()=>JSON.parse(localStorage.getItem('cryptarium-beta-standalone')));assert.deepEqual(restored,prior);
 // Achievement menu recognizes the old save and protects one-time rewards.
 await page.locator('.achievement-home-link').click();
 assert(await page.getByRole('heading',{name:'Achievements',exact:true}).isVisible());
 const achievementBefore=await page.evaluate(()=>P.money);
 await page.getByRole('button',{name:'Claim First Hunt',exact:true}).click();
 assert.equal(await page.evaluate(()=>P.money),achievementBefore+25);
 assert(await page.getByRole('button',{name:'Claimed First Hunt',exact:true}).isDisabled());
 await page.getByRole('button',{name:'Ready',exact:true}).click();
 assert(await page.locator('.achievement-card').count()>=1);
 await page.getByRole('button',{name:/Claim all ·/}).click();
 assert.equal(await page.evaluate(()=>readyAchievements().length),0);
 await page.getByRole('button',{name:'Home',exact:true}).last().click();

 await page.getByRole('button',{name:'Collection',exact:true}).click();assert.match(await page.locator('body').innerText(),/Old friend/);
 // Per-individual release with a real confirmation dialog and no changes on cancel.
 await page.evaluate(()=>{addIndividual(0,{l:1,x:0,m:0,e:-1,nick:'Test duplicate',trait:0,genes:[100,100]});render()});
 const review=page.getByRole('button',{name:/Review release of Test duplicate/});
 const releaseBalance=await page.evaluate(()=>P.money);
 await review.click();assert(await page.locator('#release-dialog').evaluate(d=>d.open));
 assert.match(await page.locator('#release-review').innerText(),/10 Essence/);
 await page.getByRole('button',{name:'Keep creature',exact:true}).click();
 assert.equal(await page.evaluate(()=>P.money),releaseBalance);
 await review.click();await page.getByRole('button',{name:'Release for ◈10',exact:true}).click();
 assert.equal(await page.evaluate(()=>P.money),releaseBalance+10);
 assert.equal(await page.evaluate(()=>roster().some(v=>v.o.nick==='Test duplicate')),false);
 assert(await page.locator('.release-notice').isVisible());

 await page.evaluate(()=>{D.slice(0,BASE_COUNT).forEach(d=>{if(!P.owned[d.id])addIndividual(d.id,{l:1,x:0,m:0,e:-1,anomaly:false})});go('Bestiary')});
 await page.locator('.pixel-creature').evaluateAll(imgs=>Promise.all(imgs.map(im=>{im.loading='eager';return im.decode()})));
 assert.equal(await page.locator('.pixel-creature').count(),28);
 assert.equal(await page.locator('.pixel-creature').evaluateAll(imgs=>imgs.filter(i=>i.naturalWidth===160).length),28);
 await page.screenshot({path:'tests/bestiary-mobile.png',fullPage:true,animations:'disabled'});
 await page.getByRole('button',{name:'Hunt',exact:true}).click();
 await page.waitForSelector('#board');await page.waitForTimeout(350);
 assert.equal(await page.evaluate(()=>document.querySelector('#board').width),await page.evaluate(()=>boardPixels(document.querySelector('#board'),frameQuality.scale)[0]));
 await page.waitForFunction(()=>arenaImages.get(area)?.complete&&arenaImages.get(area)?.naturalWidth>=1400);
 await page.waitForFunction(()=>propImages.get(area)?.complete&&propImages.get(area)?.naturalWidth>0);
 assert.equal(await page.locator('#terrain').evaluate(el=>el.width),await page.evaluate(()=>boardPixels(document.querySelector('#board'),1,true)[0]));
 assert.match(await page.locator('.scene-guide').innerText(),/Your deployment zone/);
 assert.equal(await page.evaluate(()=>cells.every(p=>cellAt(p.x,p.y)===p)),true);
 assert(await page.locator('#combat-hud .form-tier').count()>0);
 // Active-only battlefield synergy overlay uses real tier bonuses and does not move the board.
 const glyph=page.getByRole('button',{name:/Cryptid synergy, tier 2/});
 assert(await glyph.isVisible());await glyph.click();
 assert.match(await page.locator('#field-synergy-detail').innerText(),/\+13 dodge, \+8% ATK/);
 assert.equal(await glyph.getAttribute('aria-expanded'),'true');
 await page.getByRole('button',{name:'Close synergy details'}).click();
 assert.equal(await glyph.getAttribute('aria-expanded'),'false');
 assert(await page.locator('.field-synergy-btn').evaluateAll(nodes=>nodes.every(b=>b.getBoundingClientRect().width>=44&&b.getBoundingClientRect().height>=44)));

 // The live formation editor: direct board selection, explicit bench action and quick deploy.
 const firstCreature=await page.evaluate(()=>P.team[0].i);
 await page.locator('#board').scrollIntoViewIfNeeded();
 const fieldPoint=await page.evaluate(()=>{const f=P.team[0],p=cells[f.r*7+f.c],b=$('board').getBoundingClientRect();return {x:b.left+p.x*b.width/BOARD_W,y:b.top+p.y*b.height/BOARD_H}});
 await page.mouse.click(fieldPoint.x,fieldPoint.y);
 assert.equal(await page.evaluate(()=>formationPicked),true);
 await page.locator('#formation-quick').click();
 assert.equal(await page.evaluate(i=>!!formationMember(i),firstCreature),false);
 await page.locator('#formation-action-'+firstCreature).click();
 assert.equal(await page.evaluate(i=>!!formationMember(i),firstCreature),true);
 const select=page.locator('#formation-pick-'+firstCreature);await select.click();
 assert.equal(await select.getAttribute('aria-pressed'),'true');
 await page.locator('#formation-clear').click();
 assert.equal(await page.evaluate(()=>formationPicked),false);
 for(const width of [320,390,430]){
  await page.setViewportSize({width,height:844});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert(await page.locator('.formation-action').evaluateAll(nodes=>nodes.every(b=>b.getBoundingClientRect().height>=44)));
 }
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:'tests/board-mobile.png'});
 const before=await page.evaluate(()=>JSON.stringify(units.map(u=>({r:u.r,c:u.c,hp:u.hp}))));
 await page.getByRole('button',{name:'Begin hunt'}).click();await page.waitForTimeout(1500);
 assert.notEqual(await page.evaluate(()=>JSON.stringify(units.map(u=>({r:u.r,c:u.c,hp:u.hp})))),before);
 assert.equal(await page.evaluate(()=>phase==='fight'||phase==='win'||phase==='loss'),true);
 assert.equal(await page.locator('.scene-guide').count(),0);
 // Exercise the dedicated defeat and victory receipts, including reload.
 await page.evaluate(()=>{clearInterval(timer);P.pending=null;phase='fight';round=9;units.filter(u=>!u.team).forEach(u=>u.hp=0);finish(false)});
 await page.waitForSelector('.defeat-result');assert.match(await page.locator('.defeat-result').innerText(),/Your collected creatures, Essence and progress are safe/);
 await page.reload();await page.getByRole('button',{name:'Hunt',exact:true}).click();assert(await page.locator('.defeat-result').isVisible());
 await page.getByRole('button',{name:'Adjust formation & retry'}).click();assert(await page.locator('#board').isVisible());
 await page.evaluate(()=>{start();round=8;units.filter(u=>u.team).forEach(u=>u.hp=0);finish(true)});
 await page.waitForSelector('.victory-result');assert.match(await page.locator('.victory-result').innerText(),/Essence earned/);
 assert.match(await page.locator('.victory-result').innerText(),/XP \/ creature/);assert(await page.locator('#reward').isVisible());

 // Deterministically exercise capture selection and persistence without waiting on chance.
 await page.evaluate(()=>{clearInterval(timer);phase='win';P.pending={ids:[4,14],replay:false,area:1,result:null};choice=4;seal=0;go('Hunt')});
 assert.match(await page.locator('#reward').innerText(),/55%/);
 await page.locator('.capture-option').filter({hasText:'Phoenix'}).getByRole('button',{name:'Choose'}).click();assert.match(await page.locator('#reward').innerText(),/Capture chance: 12%/);
 const count=await page.evaluate(()=>roster().length);
 await page.evaluate(()=>{let rand=Math.random;Math.random=()=>0;try{bindCreature()}finally{Math.random=rand}});
 assert.match(await page.locator('#reward').innerText(),/Creature bonded/);
 assert.equal(await page.evaluate(()=>roster().length),count+1);
 await page.reload();await page.getByRole('button',{name:'Hunt',exact:true}).click();assert.match(await page.locator('#reward').innerText(),/Creature bonded/);
 await page.getByRole('button',{name:'Continue',exact:true}).click();assert.equal(await page.evaluate(()=>P.pending),null);
 // Codex search stays focused and updates without full-page replacement.
 await page.getByRole('button',{name:'Bestiary',exact:true}).first().click();
 const search=page.locator('#view input[type=search]');
 await search.fill('Mothman');assert.match(await page.locator('#bestiary-results').innerText(),/Mothman/);
 assert.equal(await search.evaluate(el=>document.activeElement===el),true);
 await search.fill('');
 // Original card scenes and rare visual treatment, including DOM pixel recolor (not CSS-only).
 await page.evaluate(()=>{P.owned[0].variant='gilded';render()});
 const variantCard=page.locator('.codex-card.card-variant-gilded').first();await variantCard.scrollIntoViewIfNeeded();
 assert(await variantCard.locator('.card-scene-img').count()>0);await page.waitForFunction(()=>document.querySelector('.card-variant-gilded img[data-variant-render]')?.dataset.variantBaked==='1');
 assert.match(await variantCard.locator('.codex-variant-tag').innerText(),/Gilded/);
 const variantMote=variantCard.locator('.variant-mote').first();const samples=[];for(let k=0;k<4;k++){samples.push(await variantMote.evaluate(el=>getComputedStyle(el).transform));await page.waitForTimeout(400)}assert(new Set(samples).size>1,'variant particles actually move');
 await changeMotion('card','paused');await backToCodex();assert.equal(await page.locator('.card-variant-gilded').evaluate(el=>getComputedStyle(el).animationName),'none');
 await changeMotion('card','full');await backToCodex();
 await page.getByRole('button',{name:'Hybrids',exact:true}).click();
 await page.locator('#view input[type=search]').fill('Sasquahart');
 assert.match(await page.locator('#hybrid-results').innerText(),/0 recipes/);
 await page.evaluate(()=>{if(!P.owned[3])addIndividual(3,{l:1,x:0,m:0,e:-1});prepareHybrid(hybridId(0,3))});
 await page.getByRole('button',{name:'Bestiary',exact:true}).first().click();await page.getByRole('button',{name:'Hybrids',exact:true}).click();
 await page.locator('#view input[type=search]').fill('Sasquahart');assert.match(await page.locator('#hybrid-results').innerText(),/Sasquahart/);assert.equal(await page.locator('.hybrid-silhouette').count(),1);
 await page.getByRole('button',{name:'Sanctuary',exact:true}).click();await page.getByRole('button',{name:'Enter Woodland Grove'}).click();
 assert(await page.locator('.habitat-walker').count()>0);
 const walker=page.locator('.habitat-walker').first(), particle=page.locator('.habitat-particle').first();
 const motionSamples=async (el,n=6)=>{const values=[];for(let j=0;j<n;j++){values.push(await el.evaluate(x=>getComputedStyle(x).transform));await page.waitForTimeout(400)}return new Set(values).size};
 assert((await motionSamples(walker))>1,'creatures visibly change position');assert((await motionSamples(particle))>1,'habitat atmosphere animates');
 await changeMotion('habitat','paused');await reopenHabitat();assert.equal(await motionSamples(walker,3),1,'habitat remains still when paused');
 await walker.click();assert.match(await page.locator('#habitat-creature-detail').innerText(),/Evolution I|Evolution II|Evolution III/);
 await changeMotion('habitat','full');await reopenHabitat();
 assert.match(await page.locator('#habitat-map').evaluate(el=>getComputedStyle(el).backgroundImage),/assets\/habitats\/woodland-\d.webp/);
 const spriteWidth=await page.locator('.habitat-avatar').first().evaluate(el=>el.getBoundingClientRect().width);assert(spriteWidth<40,'miniature resident art on phone');
 await page.evaluate(()=>{for(let i=0;i<32;i++)addIndividual(0,{l:1,x:0,m:0,e:-1});render()});assert.equal(await page.locator('.habitat-walker').count(),30);assert.match(await page.locator('.habitat-page').innerText(),/Residents 1–30/);
 for(const width of [320,390,430,768]){await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'habitat layout overflow '+width)}
 await page.setViewportSize({width:390,height:844});
 // Realm atlas: select a region, investigate a clue, choose secret path and check reload determinism.
 await page.getByRole('button',{name:'World',exact:true}).click();await page.getByRole('button',{name:'Start expedition',exact:true}).first().click();
 await page.getByRole('button',{name:/The Hollow Lantern/}).click();assert.match(await page.locator('body').innerText(),/Secret clue found/);
 await page.getByRole('button',{name:/The Lantern Grove/}).click();const encounter=await page.evaluate(()=>JSON.stringify(realmEncounter()));assert.match(await page.locator('body').innerText(),/SECRET/);
 await page.reload();await page.getByRole('button',{name:'Hunt',exact:true}).click();assert.equal(await page.evaluate(()=>JSON.stringify(realmEncounter())),encounter);
 await page.getByRole('button',{name:'World',exact:true}).click();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Abandon expedition'}).click();assert.equal(await page.evaluate(()=>realmActive()),null);
 await page.getByRole('button',{name:'Hunt',exact:true}).click();
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>animFrame),0);
 assert.match(await page.locator('#motion-state').innerText(),/Reduced by system/);
 await changeMotion('battle','full');await page.getByRole('button',{name:'Hunt',exact:true}).click();
 await page.waitForFunction(()=>motionFPS>0);
 assert.match(await page.locator('#motion-state').innerText(),/Live · [0-9]+ FPS/);
 const sample=()=>page.locator('#board').evaluate(b=>b.toDataURL());
 const first=await sample();await page.waitForTimeout(400);assert.notEqual(await sample(),first,'full motion changes actual rendered canvas');
 await page.reload();await page.getByRole('button',{name:'Hunt',exact:true}).click();
 await openSettings();assert.equal(await page.locator('#settings-battle-motion').inputValue(),'full');
 await page.locator('#settings-battle-motion').selectOption('reduced');await page.getByRole('button',{name:'Hunt',exact:true}).click();
 assert.equal(await page.evaluate(()=>animFrame),0);assert.match(await page.locator('#motion-state').innerText(),/Reduced motion/);
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 await browser.close();console.log('PASS: 28 sprites decode, mobile board DPR, old save roundtrip, combat, rarity selection, capture persistence, reduced motion, no console/HTTP errors.');
})().catch(e=>{console.error(e);process.exit(1)});
