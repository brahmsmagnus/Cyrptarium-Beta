/* Real mobile-browser relic UI regression.
 * Start a local server on 127.0.0.1:8732, install a Chromium browser and run with Node.
 */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[],missing=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url())});
 await page.goto('http://127.0.0.1:8732/');
 await page.evaluate(()=>{P.stage=13;P.money=2000;go('Relics')});
 assert.equal(await page.locator('.relic-card').count(),9);
 await page.locator('.relic-card img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
 assert(await page.locator('.relic-card img').evaluateAll(imgs=>imgs.every(im=>im.naturalWidth===192)));
 const prism=page.locator('.relic-card').filter({hasText:'Starfall Prism'});
 await prism.getByRole('button',{name:/Buy/}).click();assert(await prism.getByRole('button',{name:'Equip relic'}).isEnabled());
 await prism.getByRole('button',{name:'Equip relic'}).click();
 const uid=await page.evaluate(()=>P.owned[0].uid);
 await page.locator('#relic-recipient').selectOption(String(uid));
 await page.getByRole('button',{name:'Review equip'}).click();
 const modal=page.locator('#relic-dialog');
 assert(await modal.isVisible());assert.match(await modal.innerText(),/Ability power/);assert.match(await modal.innerText(),/Astral Echo/);
 for(const width of [320,390,430,768,1024]){
  await page.setViewportSize({width,height:844});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert(await modal.evaluate(d=>{const r=d.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight+1}));
  assert(await modal.getByRole('button',{name:'Confirm equip'}).evaluate(b=>b.getBoundingClientRect().height>=44));
 }
 await page.setViewportSize({width:390,height:844});
 await modal.getByRole('button',{name:'Confirm equip'}).click();
 assert.equal(await page.evaluate(()=>P.owned[0].e),8);
 await page.reload();assert.equal(await page.evaluate(()=>P.owned[0].e),8);
 await page.evaluate(()=>{go('Hunt');start();clearInterval(timer);draw(performance.now())});
 await page.waitForFunction(()=>relicImage(8).complete&&relicImage(8).naturalWidth===192);
 await page.locator('#board').scrollIntoViewIfNeeded();
 const target=await page.evaluate(()=>{draw(performance.now());const t=fieldRelicTargets.find(t=>t.u.i===0&&!t.u.team),b=$('board').getBoundingClientRect();return {x:b.left+(t.x+t.size/2)*b.width/BOARD_W,y:b.top+(t.y+t.size/2)*b.height/BOARD_H}});
 await page.touchscreen.tap(target.x,target.y);assert(await modal.isVisible());
 assert.match(await modal.innerText(),/30 mana/);assert.equal(await page.evaluate(()=>phase),'fight');
 await modal.getByRole('button',{name:'Done'}).click();
 await page.getByRole('button',{name:'Inspect Starfall Prism on Bigfoot'}).click();assert(await modal.isVisible());await modal.getByRole('button',{name:'Done'}).click();
 await page.evaluate(()=>{phase='prep';setup(false);render()});
 await page.locator('#formation-team').getByRole('button',{name:'Change relic for Bigfoot'}).click();
 await modal.getByRole('button',{name:'Unequip',exact:true}).click();
 await modal.getByRole('button',{name:'Confirm unequip'}).click();assert.equal(await page.evaluate(()=>P.owned[0].e),-1);
 assert.equal(await page.evaluate(()=>P.relics.includes(8)),true);
 await page.evaluate(()=>go('Relics'));
 await page.screenshot({path:'tests/relic-codex-mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 console.log('PASS: real mobile relic cards, purchase, assignment, modal at five widths, save reload, field tap, status inspection and unequip.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
