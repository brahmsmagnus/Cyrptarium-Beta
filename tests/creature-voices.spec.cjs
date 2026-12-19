/* Optional real-browser mobile Web Audio + actual tap integration.
   Serve repository on http://127.0.0.1:8732 before running. */
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const local='http://127.0.0.1:8732/';
  await page.goto(local);assert.equal(await page.evaluate(()=>creatureVoiceAudio),null);
  const original=await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone'));
  await page.getByRole('button',{name:'Codex',exact:true}).click();
  const bigfoot=page.getByRole('button',{name:'Hear Bigfoot',exact:true});
  await bigfoot.click();
  await page.waitForFunction(()=>creatureVoiceAudio?.state==='running'&&cryBufferCache.has(0));
  assert.equal(await page.evaluate(()=>creatureVoiceId),0);
  await page.waitForTimeout(400);await page.getByRole('button',{name:'Hear Mothman',exact:true}).click();
  await page.waitForFunction(()=>cryBufferCache.has(1));assert.equal(await page.evaluate(()=>creatureVoiceId),1);
  assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone')),original);
  for(const width of [320,360,390,430,768]){
   await page.setViewportSize({width,height:844});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);
  }
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Hunt',exact:true}).click();
  await page.waitForTimeout(400);await page.getByRole('button',{name:'Select Bigfoot'}).click();
  assert.equal(await page.evaluate(()=>creatureVoiceId),0);
  await page.getByRole('button',{name:'Bench Bigfoot'}).click();await page.waitForTimeout(400);
  await page.getByRole('button',{name:'Select Bigfoot'}).click();assert.equal(await page.evaluate(()=>creatureVoiceId),0);
  const mute=page.getByRole('button',{name:'Creature voices',exact:true});
  await mute.click();assert.equal(await mute.getAttribute('aria-pressed'),'false');
  await page.waitForTimeout(400);await page.getByRole('button',{name:'Select Mothman'}).click();
  assert.equal(await page.evaluate(()=>creatureVoiceId),-1);
  await page.reload();assert.equal(await mute.getAttribute('aria-pressed'),'false');await mute.click();
  const beforePreview=await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone'));
  await page.goto(local+'?preview=shop');await page.locator('.market-offer .creature-cry-button').first().click();
  await page.waitForFunction(()=>cryBufferCache.size===1);
  await mute.click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-creature-voices')),'on');
  assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone')),beforePreview);
  assert.deepEqual(errors,[]);console.log('PASS: real mobile taps, running Web Audio, card and formation/bench playback, mute persistence and preview isolation.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
