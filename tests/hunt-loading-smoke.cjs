const assert=require('node:assert/strict'),{session}=require('./living-smoke.cjs');
const flush=()=>new Promise(setImmediate);
function fixture(){
 const s=session(null,true),r=s.run;
 r(`
  let finishImage,slow=true,broken=false,timeoutFn,frames=[],panels=[];
  const oldCreate=document.createElement;
  document.createElement=tag=>{
   if(tag!=='div')return {getContext:()=>$('board').getContext('2d')};
   const children={};
   return {querySelector:k=>children[k]??={},remove(){this.removed=true}};
  };
  $('board').parentElement={append(el){panels.push(el)}};
  globalThis.setTimeout=fn=>{timeoutFn=fn;return 1};
  globalThis.clearTimeout=()=>{};
  requestAnimationFrame=fn=>frames.push(fn);
  Image.prototype.decode=function(){
   if(broken&&(this.asset.includes('arenas/')||this.asset.includes('animations/'))){
    this.naturalWidth=0;return Promise.reject(Error('test network failure'));
   }
   if(slow&&this.asset.includes('bigfoot'))return new Promise(resolve=>finishImage=resolve);
   return Promise.resolve();
  };
 `);
 return s;
}
(async()=>{
 const s=fixture(),r=s.run;
 r('go("Hunt");start()');await flush();
 assert.match(r("panels[0].innerHTML"),/loading-tome/);assert.match(r('panels[0].querySelector("strong").textContent'),/Preparing the hunt · [0-9]+%/);
 assert.equal(r('phase'),'prep');assert(r('$("begin-hunt").disabled'));
 assert.equal(s.draws.length,0);
 r('timeoutFn()');assert.equal(r('panels[0].querySelector("button").hidden'),false);
 r('finishImage()');await flush();
 assert(r('$("begin-hunt").disabled'));
 r('frames.shift()()');
 assert(r('panels[0].removed&&!$("begin-hunt").disabled'));
 assert(s.draws.some(d=>d[0].asset?.includes('bigfoot')));
 r('prepareHunt()');assert.equal(r('panels.length'),1);
 const late=fixture();late.run('go("Hunt");go("Home");finishImage()');await flush();
 assert.equal(late.run('frames.length'),0);
 const f=fixture(),q=f.run;
 q('slow=false;broken=true;go("Hunt")');await flush();
 assert(q('$("begin-hunt").disabled&&!panels[0].querySelector("button").hidden'));
 q('broken=false;panels[0].querySelector("button").onclick()');await flush();
 q('frames.shift()()');assert(!q('$("begin-hunt").disabled'));
 const fallback=fixture(),v=fallback.run;
 v('slow=false;broken=true;arenaImage(area).decode=()=>Promise.resolve();go("Hunt")');await flush();
 v('frames.shift()()');assert(!v('$("begin-hunt").disabled'));
 assert(fallback.draws.some(d=>d[0].asset==='assets/living/00.webp'));
 console.log('PASS delayed decode, first paint, warm entry, stale navigation, retry and portrait fallback');
})().catch(e=>{console.error(e);process.exitCode=1});
