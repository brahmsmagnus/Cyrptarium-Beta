/* Real-browser Fabled sandbox smoke. Start http://127.0.0.1:8732 first. */
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const errors=[],missing=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url())});
  const local='http://127.0.0.1:8732/';await page.goto(local);
  const original=await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone'));
  await page.goto(local+'?preview=fabled');await page.locator('.fabled-intro').waitFor();
  await page.waitForFunction(()=>document.querySelector('#fabled-intro-text')?.textContent==='The forest falls silent. Something ancient is hungry.');
  assert(await page.getByRole('dialog',{name:'Fabled encounter'}).isVisible());
  await page.getByRole('button',{name:'Enter the fog'}).click();await page.getByRole('heading',{name:'The Wendigo',exact:true}).waitFor();
  await page.waitForFunction(()=>readyBattleArena().complete&&readyBattleArena().naturalWidth>=1400);
  assert(await page.locator('.fabled-preview-notice').isVisible());
  assert.match(await page.locator('.fabled-encounter-banner').innerText(),/STALKING DREAD/);
  const frame=await page.locator('#board').evaluate(c=>c.toDataURL());await page.waitForTimeout(600);
  assert.notEqual(await page.locator('#board').evaluate(c=>c.toDataURL()),frame);
  for(const width of [320,390,430,768]){await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'battle overflow '+width)}
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{removeDeployed(0);removeDeployed(1);quickDeploy(WENDIGO_ID)});
  assert.match(await page.locator('#formation-count').innerText(),/3\/3 deployed/);assert(await page.locator('.formation-strip .fabled-formation-card').isVisible());
  assert(await page.evaluate(()=>validFormation()));await page.screenshot({path:'tests/fabled-arena-mobile.png',fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:'Bestiary',exact:true}).click();
  await page.getByRole('button',{name:'Fabled',exact:true}).click();
  assert(await page.locator('.codex-fabled').isVisible());assert(await page.locator('.fabled-aura').isVisible());assert.match(await page.locator('body').innerText(),/THE ETERNAL HUNGER/);
  const wisp=page.locator('.fabled-codex-grid .spill-left');
  assert.equal(await wisp.evaluate(e=>getComputedStyle(e).animationName),'fabled-spill-left');
  const mistAt=await wisp.evaluate(e=>getComputedStyle(e).transform);
  await page.waitForTimeout(600);assert.notEqual(await wisp.evaluate(e=>getComputedStyle(e).transform),mistAt);
  assert.equal(await page.locator('.fabled-codex-grid .codex-evolution').count(),0);
  assert.equal(await page.locator('.fabled-codex-grid button[onclick="manifest(406)"]').count(),0);
  for(const width of [320,390,430,768]){await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'card overflow '+width)}
  await page.getByRole('button',{name:'Player profile'}).click();await page.locator('.profile-settings-entry').click();await page.locator('#settings-card-motion').selectOption('paused');await page.locator('#nav [data-destination=bestiary]').click();await page.getByRole('button',{name:'Fabled',exact:true}).click();assert.equal(await wisp.evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.getByRole('button',{name:'Player profile'}).click();await page.locator('.profile-settings-entry').click();await page.locator('#settings-card-motion').selectOption('full');await page.locator('#nav [data-destination=bestiary]').click();await page.getByRole('button',{name:'Fabled',exact:true}).click();assert.equal(await wisp.evaluate(e=>getComputedStyle(e).animationName),'fabled-spill-left');
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'tests/fabled-card-mobile.png',fullPage:true});
  assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone')),original);
  await page.goto(local);assert.equal(await page.evaluate(()=>!!P.owned[WENDIGO_ID]),false);await page.getByRole('button',{name:'Bestiary',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Fabled',exact:true}).count(),0);assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
  console.log('PASS: Fabled intro typing, sandbox isolation, live moving arena fog, two-slot UI, Fabled art/card and mobile viewport widths.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
