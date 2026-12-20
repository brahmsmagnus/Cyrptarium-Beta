const assert=require('node:assert/strict'),fs=require('node:fs'),{session}=require('./living-smoke.cjs');
const s=session(),r=s.run;
const code=fs.readFileSync('game.js','utf8');
r(`let Card,observe,frames=[];
class HTMLElement{}
class IntersectionObserver{constructor(fn){observe=fn}observe(){}unobserve(){}}
window.IntersectionObserver=IntersectionObserver;
const customElements=window.customElements={define:(name,component)=>Card=component};
document.createElement=()=>({style:{},getContext:()=>({save(){},restore(){},setTransform(){},drawImage(...args){frames.push(args)}})});
`+code.slice(code.indexOf('if(window.customElements'),code.indexOf('function hunt(){')));
(async()=>{
 assert.equal(r('actorAtlases.size'),0);
 assert(!r('codexArt(D[0],null,"?").includes("card-idle")'));
 assert(!r('card(15).includes("card-idle")'));
 assert(!session(null,true).run('card(0).includes("card-idle")'));
 for(let i=0;i<15;i++)for(let m=0;m<3;m++){
  assert(r('card('+i+',"",{m:'+m+',variant:"gilded"}).includes(\'data-variant="gilded"\')'));
  r(`var el=Object.assign(new Card(),{dataset:{i:${i},m:${m},variant:'natural',anomaly:'0'},isConnected:true,previousElementSibling:{style:{removeProperty(){}}},append(){},replaceChildren(){}});
  frames=[];observe([{target:el,isIntersecting:true}]);`);
  await new Promise(setImmediate);
  assert.equal(r('frames.length'),2);
  assert(r('frames[0][0].asset.endsWith("-front.webp")'));
  assert.equal(r('frames[1][1]'),192);
  assert.equal(r('frames[0][2]'),i<3?0:m*384);
  r('el.disconnectedCallback()');assert.equal(r('el.ticket'),null);
 }
 console.log('PASS 45 card idles, hidden cards, reduced motion and cleanup');
})().catch(e=>{console.error(e);process.exitCode=1});
