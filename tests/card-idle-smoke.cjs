const assert=require('node:assert/strict'),fs=require('node:fs'),{session}=require('./living-smoke.cjs');
const s=session(),r=s.run;
const code=fs.readFileSync('game.js','utf8');
r(`let Card,frames=[],strip,serial=0,timers=new Map();
globalThis.setTimeout=f=>{timers.set(++serial,f);return serial};
globalThis.clearTimeout=id=>timers.delete(id);
class HTMLElement{}
const customElements=window.customElements={define:(name,component)=>Card=component};
document.createElement=()=>({style:{},getContext:()=>({save(){},restore(){},setTransform(){},drawImage(...args){frames.push(args)}})});
`+code.slice(code.indexOf('if(window.customElements'),code.indexOf('let huntWide=')));
(async()=>{
 assert.equal(r('actorAtlases.size'),0);
 assert(!r('codexArt(D[0],null,"?").includes("card-idle")'));
 assert(!r('card(28).includes("card-idle")'));
 assert(!session(null,true).run('card(0).includes("card-idle")'));
 const fabled=r('WENDIGO_ID');
 assert(!r('card(WENDIGO_ID).includes("card-idle")'));
 r('addIndividual(WENDIGO_ID,{l:1,x:0,m:0,e:-1,variant:"natural"})');
 for(const i of [...Array(28).keys(),fabled])for(let m=0;m<(i===fabled?1:3);m++){
  assert(r('card('+i+',"",{m:'+m+',variant:"gilded"}).includes(\'data-variant="gilded"\')'));
  r(`var el=Object.assign(new Card(),{dataset:{i:${i},m:${m},variant:'natural',anomaly:'0'},isConnected:true,previousElementSibling:{style:{removeProperty(){}}},replaceChildren(c){strip=c}});
  frames=[];var cardEl={querySelector:()=>el,dataset:{cryId:el.dataset.i},matches:()=>true};playCreatureCry=()=>false;`);
  assert.equal(r("frames.length"),0);r("creatureVoiceTap({target:{closest:q=>q.startsWith('button')?null:cardEl}})");
  await new Promise(setImmediate);
  assert.equal(r('frames.length'),2);
  assert(r('frames[0][0].asset.endsWith('+JSON.stringify(i===fabled?'wendigo/packed-views.webp':'-front.webp')+')'));
  assert.equal(r('frames[1][1]'),192);
  assert.equal(r('frames[0][2]'),i<3?0:m*384);
  const first=r('strip');r('[...timers.values()][0]()');assert.notEqual(r('strip'),first);
  r("[...timers.values()].forEach(fn=>fn())");assert.equal(r('timers.size'),0);assert.equal(r("el.ticket"),null);
  r("creatureVoiceKey({target:cardEl,key:'Enter',preventDefault(){}})");await new Promise(setImmediate);assert.equal(r("frames.length"),4);
  r('el.disconnectedCallback()');assert.equal(r('el.ticket'),null);
 }
 r(`var plays=0;const idleClip={animationName:"idle-breathe",effect:{updateTiming(t){if(t.iterations!==1)throw Error("repeat")}},play(){plays++}};
 const legacy={querySelector:q=>q==="card-idle"?null:{getAnimations:()=>[idleClip]}};
 animateCardCreature(legacy);animateCardCreature(legacy);`);
 assert.equal(r("plays"),2);
 r("cardMotionMode='paused';animateCardCreature(legacy)");assert.equal(r("plays"),2);
 for(let m=0;m<3;m++){
  const asset='assets/variants/wisp-gilded-'+m+'.png';
  assert(fs.existsSync(asset)&&r('card(21,"",{m:'+m+',variant:"gilded"})').includes(asset));
 }
 console.log('PASS 85 tap-only card idles and keyboard replays, hidden cards, reduced motion and cleanup');
})().catch(e=>{console.error(e);process.exitCode=1});
