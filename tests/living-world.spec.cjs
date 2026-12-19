/* Optional real browser mobile atlas, track and research interaction.
 * Serve repo at http://127.0.0.1:8732 before running. */
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[],missing=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url())});
  const url='http://127.0.0.1:8732/';
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url);const old=await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone'));
  await page.goto(url+'?preview=world');await page.getByRole('heading',{name:'Field journal',exact:true}).waitFor();
  for(const width of [320,360,390,430,768]){await page.setViewportSize({width,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'journal overflow '+width)}
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Track Bigfoot for 3 clues'}).tap();
  await page.getByRole('heading',{name:'Bigfoot',exact:true}).waitFor();assert.equal(await page.evaluate(()=>fieldRecord(0).clues),3);
  assert(await page.evaluate(()=>units.some(u=>u.team&&u.i===0)));
  await page.getByRole('button',{name:'Begin hunt',exact:true}).tap();
  await page.evaluate(()=>{finish(true)});await page.getByRole('heading',{name:'Field hunt victory'}).waitFor();
  await page.locator('.capture-option').filter({hasText:'Bigfoot'}).getByRole('button',{name:/Choose|Selected/}).click();
  await page.evaluate(()=>{const random=Math.random;Math.random=()=>0;try{bindCreature()}finally{Math.random=random}});
  await page.getByRole('heading',{name:'Creature bonded!'}).waitFor();assert.equal(await page.evaluate(()=>fieldStudyCount(0)),3);
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.locator('.realm-card').first().getByRole('button',{name:/Field journal/}).tap();
  assert.match(await page.locator('.field-rank-meter').innerText(),/Trailfinder/);
  await page.locator('.field-research-card').filter({hasText:'Bigfoot'}).locator('summary').tap();
  assert.match(await page.locator('.field-note').filter({hasText:'woodland giant'}).innerText(),/woodland giant/);
  const research=page.locator('.field-research-card').filter({hasText:'Bigfoot'});
  await research.getByRole('button',{name:'Claim',exact:true}).first().tap();assert.equal(await research.getByRole('button',{name:'Claimed',exact:true}).count(),1);
  await page.getByRole('button',{name:'Investigate phenomenon'}).tap();assert.equal(await page.evaluate(()=>fieldEncounter().kind),'phenomenon');
  await page.getByRole('button',{name:'World',exact:true}).tap();assert.match(await page.locator('.field-active').innerText(),/Crimson Canopy/);
  page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Abandon hunt'}).tap();assert.match(await page.locator('.field-atlas-event').innerText(),/investigated today/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone')),old);
  for(const i of [36,37,38])for(let m=0;m<3;m++){const dimensions=await page.evaluate(async path=>{const im=new Image();im.src=path;await im.decode();return [im.naturalWidth,im.naturalHeight]},'assets/hybrids/'+i+'-'+m+'.webp');assert.deepEqual(dimensions,[256,256])}
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);console.log('PASS: mobile field journal, track, battle result, research claim, daily event, preview save isolation, nine sprite decodes.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
