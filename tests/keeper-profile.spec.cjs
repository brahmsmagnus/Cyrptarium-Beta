/* Mobile browser profile regression. Start an HTTP server on 127.0.0.1:8732 first. */
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const errors=[],missing=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url())});
  await page.goto('http://127.0.0.1:8732/');await page.getByRole('button',{name:'Player profile',exact:true}).click();
  assert(await page.getByRole('heading',{name:'Keeper profile',exact:true}).isVisible());
  assert.equal(await page.locator('.profile-portrait-option').count(),4);
  await page.locator('#keeper-name').fill('Brahms of the Veil');await page.getByRole('button',{name:'Save name',exact:true}).click();
  await page.getByRole('button',{name:'Equip Bigfoot portrait',exact:true}).click();
  assert.match(await page.locator('.profile-header-button img').getAttribute('src'),/00\.webp/);
  await page.locator('.profile-portrait-controls select').selectOption('originals');assert.equal(await page.locator('.profile-portrait-option').count(),16);
  assert.equal(await page.locator('.profile-portrait-option.is-locked').first().isDisabled(),true);
  await page.getByRole('button',{name:'Next',exact:true}).click();assert.equal(await page.locator('.profile-portrait-option').count(),12);
  await page.getByRole('button',{name:'Titles',exact:true}).click();assert(await page.getByRole('button',{name:'Locked First Light',exact:true}).isDisabled());
  await page.evaluate(()=>{P.wins=1;render()});
  await page.getByRole('button',{name:'Equip First Light',exact:true}).click();
  await page.getByRole('button',{name:'Favorite',exact:true}).click();
  await page.evaluate(()=>{addIndividual(0,{l:5,x:0,m:2,e:-1,nick:'Golden Guardian',variant:'gilded',bond:150,trait:0});render()});
  await page.getByRole('searchbox',{name:'Search creatures'}).fill('Golden Guardian');
  await page.getByRole('button',{name:/Favorite Golden Guardian #/}).click();
  assert.match(await page.locator('.keeper-favorite-card').innerText(),/Golden Guardian/);assert.match(await page.locator('.keeper-favorite-card').innerText(),/Gilded/);
  assert.equal(await page.locator('.keeper-favorite-card .codex-evolution').innerText(),'III');
  const profile=await page.evaluate(()=>JSON.parse(localStorage.getItem('cryptarium-beta-standalone')).profile);
  for(const width of [320,360,390,430,768,1024]){
   await page.setViewportSize({width,height:844});
   for(const section of ['portraits','titles','favorite']){
    await page.evaluate(s=>openProfileSection(s),section);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),section+' overflow at '+width);
    assert(await page.locator('.profile-tabs button,.profile-header-button').evaluateAll(nodes=>nodes.every(n=>n.getBoundingClientRect().height>=44)),'touch target at '+width);
   }
  }
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{openProfileSection('portraits');window.scrollTo(0,0)});
  await page.screenshot({path:'tests/profile-mobile.png',fullPage:true,animations:'disabled'});
  await page.reload();await page.getByRole('button',{name:'Open keeper profile',exact:true}).click();
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('cryptarium-beta-standalone')).profile),profile);
  assert.match(await page.locator('.identity-name').innerText(),/Brahms of the Veil/);assert.match(await page.locator('.identity-name').innerText(),/First Light/);assert.match(await page.locator('.keeper-favorite-card').innerText(),/Golden Guardian/);
  await page.getByRole('button',{name:'Change',exact:true}).click();await page.getByRole('button',{name:'Clear favorite',exact:true}).click();
  assert(await page.getByRole('button',{name:'Choose favorite',exact:true}).isVisible());
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
  console.log('PASS: browser profile, name/portrait/title/favorite interactions, reload, all three picker views at six mobile/desktop widths, minimum touch targets.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
