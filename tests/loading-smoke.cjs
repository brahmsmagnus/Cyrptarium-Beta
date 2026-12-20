const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),js=fs.readFileSync('game.js','utf8');
assert.equal(fs.readFileSync('game.bundle.css','utf8'),require('../scripts/build_styles.cjs'));
assert.equal(html.match(/rel="stylesheet"/g).length,1);
const s=require('./living-smoke.cjs').session(),r=s.run;
assert.equal(r('actorAtlases.size'),0);
r('go("Hunt")');
const paths=r('[...actorAtlases.keys()]');
assert.equal(paths.length,5);
const bytes=paths.reduce((sum,path)=>sum+fs.statSync(path).size,0);
assert(bytes<1700000);
r('recordActorTurn(units[0],1,0,1000);recordActorTurn(units[0],-1,0,2000)');
assert.equal(r('actorAtlases.size'),6);
async function launch(mode){
 let opened=0,unlocked=0,resolve;
 const image={src:'test.webp',tagName:'IMG',getBoundingClientRect:()=>({width:50,height:50,top:0,bottom:50}),
 decode:()=>new Promise((ok,fail)=>{resolve=mode==='error'?fail:ok})};
 const parts={progress:{},span:{},button:{}},timers={};
 const launchPanel={querySelector:k=>parts[k],remove:()=>opened++};
 const document={fonts:{load:()=>Promise.resolve()},querySelectorAll:q=>q==='main, #nav'?[{removeAttribute:()=>unlocked++}]:[image]};
 vm.runInNewContext(js.slice(js.indexOf('function finishLaunch(panel)')),{launchPanel,launchWatch:1,tab:'Home',document,innerHeight:800,getComputedStyle:()=>({backgroundImage:'none'}),setTimeout:(fn,t)=>{timers[t]=fn;return t},clearTimeout:t=>delete timers[t],requestAnimationFrame:fn=>fn()});
 await new Promise(setImmediate);
 assert.equal(opened,0);assert.equal(parts.progress.value,1);
 if(mode==='skip'){timers[2500]();assert.equal(parts.button.hidden,false);parts.button.onclick()}
 if(mode==='timeout')timers[8000]();
 resolve();await new Promise(setImmediate);
 assert.equal(opened,1);assert.equal(unlocked,1);
}
Promise.all(['ready','error','skip','timeout'].map(launch)).then(()=>console.log('PASS launch and turn budgets',bytes));
