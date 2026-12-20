/* Optional actual-browser mobile motion regression. Serve repo at http://127.0.0.1:8732 before running.
 * CHROMIUM_PATH can point to an installed Chromium browser. */
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await page.addInitScript(()=>localStorage.setItem('cryptarium-beta-habitat-motion','full'));
  await page.goto('http://127.0.0.1:8732/?preview=care');
  await page.locator('#care-enclosure').waitFor();
  assert.equal(await page.locator('.care-creature-walker').evaluate(el=>getComputedStyle(el).animationDuration),'34s');
  assert.equal(await page.locator('.care-creature-avatar').evaluate(el=>getComputedStyle(el).animationDuration),'34s');
  const take=async(time)=>page.evaluate(t=>{
   const enc=document.querySelector('#care-enclosure'),walker=enc.querySelector('.care-creature-walker'),avatar=enc.querySelector('.care-creature-avatar');
   for(const el of [walker,avatar]){const a=el.getAnimations()[0];a.pause();a.currentTime=t;}
   const b=enc.getBoundingClientRect(),r=enc.querySelector('.care-creature-body').getBoundingClientRect();
   return {x:(r.left+r.width/2-b.left)/b.width*100,y:(r.top+r.height/2-b.top)/b.height*100,
    facing:new DOMMatrix(getComputedStyle(avatar).transform).a};
  },time);
  const near=(actual,expected)=>assert(Math.abs(actual-expected)<1.5,`expected ${expected}, got ${actual}`);
  for(const width of [320,390,768]){
   await page.setViewportSize({width,height:844});
   const start=await take(0);near(start.x,66);near(start.y,64);
   const left=await take(15000);near(left.x,29);near(left.y,66);assert(left.facing<0);
   const turn=await take(18000);near(turn.x,29);near(turn.y,66);assert(turn.facing>0);
   const end=await take(33700);near(end.x,66);near(end.y,64);
  }
  await take(15000);
  await page.evaluate(()=>feedCreature(careChoice,'wildberry'));
  assert.equal(await page.locator('.care-creature-walker').evaluate(el=>getComputedStyle(el).animationDuration),'4.8s');
  const coords=await page.locator('#care-enclosure').evaluate(e=>[e.style.getPropertyValue('--care-feed-start-x'),e.style.getPropertyValue('--care-feed-start-y')]);
  near(parseFloat(coords[0]),29);near(parseFloat(coords[1]),66);
  await page.evaluate(()=>setHabitatMotion('paused'));
  assert.equal(await page.locator('.care-creature-walker').evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
  assert.equal(await page.evaluate(()=>localStorage.getItem('cryptarium-beta-standalone')),null);
  console.log('PASS: mobile system reduced motion override, actual computed durations, bounded path, stationary turns, feed starts at current location, pause, no save writes.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
