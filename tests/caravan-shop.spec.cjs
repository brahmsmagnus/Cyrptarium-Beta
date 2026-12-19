/* Real browser test for the merchant and animated binding effects.
   Serve this repository at http://127.0.0.1:8732 first. */
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const errors=[],missing=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url())});
 const local='http://127.0.0.1:8732/';
 await page.goto(local);const original=await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone'));
 await page.goto(local+'?preview=shop');await page.getByRole('heading',{name:'The Wandering Caravan'}).waitFor();
 assert.equal(await page.locator('.shop-aid').count(),6);
 assert.equal(await page.locator('.aid-card-illustration').count(),6);
 assert.equal(await page.locator('.aid-lore').count(),6);
 assert.equal(await page.locator('.aid-effect').count(),6);
 for(const art of await page.locator('.aid-card-illustration').all()){await art.scrollIntoViewIfNeeded();await art.evaluate(i=>i.decode());assert.equal(await art.evaluate(i=>i.naturalWidth),512)}
assert.equal(await page.locator('.market-offer').count(),4);
 for(const width of [320,360,390,430,768]){await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'shop overflow at '+width)}
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Buy Eternal covenant for 50 Soulshards'}).click();assert.equal(await page.evaluate(()=>aidQuantity(100)),1);
 await page.locator('.market-buy').first().click();assert.equal(await page.locator('.market-buy').first().innerText(),'Sold out');
 await page.screenshot({path:'tests/caravan-mobile.png',fullPage:true});
 await page.getByRole('button',{name:/Try capture animation/}).click();await page.getByRole('button',{name:/Eternal covenant, 1 owned, 100%/}).click();
 await page.getByRole('button',{name:'Bind · 100%'}).click();
 const ritual=page.locator('.ritual-eternal.ritual-success');await ritual.waitFor();const instrument=ritual.locator('.ritual-instrument');
 const before=await instrument.evaluate(e=>getComputedStyle(e).transform);await page.waitForTimeout(380);assert.notEqual(await instrument.evaluate(e=>getComputedStyle(e).transform),before);
 await page.getByRole('heading',{name:'Creature bonded!'}).waitFor();assert.equal(await page.evaluate(()=>aidQuantity(100)),0);
 await page.waitForTimeout(1500);await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:'Shop',exact:true}).click();await page.getByRole('button',{name:/Try capture animation/}).click();
 await page.evaluate(()=>{Math.random=()=>.999});await page.getByRole('button',{name:/Basic binding, Unlimited/}).click();await page.getByRole('button',{name:/Bind · /}).click();await page.locator('.ritual-basic.ritual-failure').waitFor();
 assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone')),original);
 await page.goto(local);assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone')),original);
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);console.log('PASS: real mobile caravan layout/stock, market purchase, live capture success/failure animation, preview isolation');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
