/* Optional real-browser touch, settings, Web Audio gain and card taps.
   Serve repository on http://127.0.0.1:8732 before running. */
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const local='http://127.0.0.1:8732/';
  const settings=async()=>{await page.getByRole('button',{name:'Player profile'}).click();await page.locator('.profile-settings-entry').click()};
  const codex=()=>page.locator('#nav [data-destination=bestiary]').click();
  const hunt=()=>page.getByRole('button',{name:'Hunt',exact:true}).click();
  const volume=(id)=>page.locator('#settings-'+id+'-volume');
  const toggle=(id)=>page.locator('#settings-'+id+'-switch');
  await page.goto(local);assert.equal(await page.evaluate(()=>creatureVoiceAudio),null);
  const original=await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone'));
  assert.equal(await page.locator('#creature-voice-toggle').count(),0);
  await codex();assert.equal(await page.locator('.creature-cry-button').count(),0);
  await page.locator('.codex-card[data-cry-id="0"] .codex-art').tap();
  await page.waitForFunction(()=>creatureVoiceAudio?.state==='running'&&cryBufferCache.has(0));
  await page.waitForTimeout(400);await page.locator('.codex-card[data-cry-id="1"] .codex-art').tap();
  await page.waitForFunction(()=>cryBufferCache.has(1));assert.equal(await page.evaluate(()=>creatureVoiceId),1);
  assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone')),original);
  await settings();assert.equal(await toggle('creature').getAttribute('aria-checked'),'true');
  for(const width of [320,360,390,430,768]){
   await page.setViewportSize({width,height:844});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'settings overflow at '+width);
  }
  await page.setViewportSize({width:390,height:844});
  await volume('creature').fill('25');assert.equal(await page.locator('#settings-creature-value').innerText(),'25%');
  await volume('battle').fill('60');await toggle('battle').click();
  assert(Math.abs(await page.evaluate(()=>battleAudioMaster.gain.value)-.6)<.0001);
  await page.locator('#settings-battle-motion').selectOption('reduced');
  await page.locator('#settings-card-motion').selectOption('paused');
  await page.locator('#settings-habitat-motion').selectOption('paused');
  await hunt();await page.waitForTimeout(400);await page.getByRole('button',{name:'Select Bigfoot'}).click();
  assert.equal(await page.evaluate(()=>creatureVoiceId),0);
  assert(Math.abs(await page.evaluate(()=>creatureVoicePlaying.gain.gain.value)-.12)<.0001);
  assert.equal(await page.locator('#motion-mode,#battle-sound').count(),0);
  await page.getByRole('button',{name:'Bench Bigfoot'}).click();await page.waitForTimeout(400);
  await page.getByRole('button',{name:'Select Bigfoot'}).click();assert.equal(await page.evaluate(()=>creatureVoiceId),0);
  await settings();await toggle('creature').click();assert.equal(await toggle('creature').getAttribute('aria-checked'),'false');
  await hunt();await page.waitForTimeout(400);await page.getByRole('button',{name:'Select Mothman'}).click();
  assert.equal(await page.evaluate(()=>creatureVoiceId),-1);
  await page.reload();await settings();assert.equal(await toggle('creature').getAttribute('aria-checked'),'false');assert.equal(await volume('creature').inputValue(),'25');
  assert.equal(await volume('battle').inputValue(),'60');assert.equal(await toggle('battle').getAttribute('aria-checked'),'true');
  for(const [id,value] of [['battle','reduced'],['card','paused'],['habitat','paused']])assert.equal(await page.locator('#settings-'+id+'-motion').inputValue(),value);
  await toggle('creature').click();const beforePreview=await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone'));
  await page.goto(local+'?preview=shop');await page.locator('.market-offer .codex-art').first().tap();
  await page.waitForFunction(()=>cryBufferCache.size===1);
  await settings();await volume('creature').fill('90');await toggle('creature').click();await volume('battle').fill('10');
  assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-creature-voices')),'on');
  assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-creature-volume')),'25');
  assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-battle-volume')),'60');
  assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone')),beforePreview);
  assert.deepEqual(errors,[]);console.log('PASS: mobile card/formation taps, two audio sliders and switches, three animation modes, real Web Audio gain, persistence and preview isolation.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
