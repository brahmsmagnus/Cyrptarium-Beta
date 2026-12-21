const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let update,intersect,background;
const frames=new Set(),limits=new Set(),watching=new Set();
const view={nodeType:1,contains:n=>!n.gone,closest:()=>null,matches:()=>false,querySelectorAll:()=>[]};
const context={
 document:{getElementById:()=>view,createElement:()=>({setAttribute(){},remove(){this.removed=true}})},
 MutationObserver:class{constructor(f){update=f}observe(){}},
 IntersectionObserver:class{constructor(f){intersect=f}observe(t){watching.add(t)}unobserve(t){watching.delete(t)}},
 getComputedStyle:t=>({position:'static',backgroundImage:t.bg}),
 Image:class{decode(){return new Promise(resolve=>background=resolve)}},
 setTimeout:f=>(limits.add(f),f),clearTimeout:f=>limits.delete(f),
 requestAnimationFrame:f=>(frames.add(f),f),cancelAnimationFrame:f=>frames.delete(f)
};
context.window=context;
vm.runInNewContext(fs.readFileSync('section-books.js','utf8'),context);
function tile(cls,images,bg='none'){
 const t={...view,bg,querySelectorAll:()=>images,matches:s=>s.includes(cls),append:c=>t.cover=c,
  classList:{add(){},remove(){}},setAttribute(){t.busy=true},removeAttribute(){t.busy=false}};
 for(const im of images)Object.assign(im,{tagName:'IMG',closest:()=>t});
 update([{addedNodes:[t],removedNodes:[]}]);
 return t;
}
const show=t=>intersect([{target:t,isIntersecting:true}]);
const paint=()=>{for(const f of frames){frames.delete(f);f()}};
const flush=()=>new Promise(setImmediate);
(async()=>{
 let done;
 const card=tile('.codex-art',[{decode:()=>Promise.reject(Error('broken'))},{decode:()=>new Promise(r=>done=r)}]);
 const map=tile('.habitat-map',[],'linear-gradient(red,blue),url("map.webp")');
 const shop=tile('.shop-aid-art',[{decode:()=>Promise.resolve()}]);
 assert.equal(watching.size,3);
 show(card);show(map);show(shop);await flush();paint();
 assert(!shop.cover);assert(card.busy&&map.busy);assert.match(card.cover.innerHTML,/loading-tome/);
 done();await flush();assert(card.cover.removed&&map.busy);
 background();await flush();assert(map.cover.removed);
 const hung=()=>tile('.caravan-hero',[{decode:()=>new Promise(()=>{})}]);
 const old=hung(),offscreen=hung();show(old);paint();old.gone=offscreen.gone=true;
 update([{addedNodes:[],removedNodes:[old,offscreen]}]);
 assert(old.cover.removed&&!watching.size&&!limits.size);
 const timeout=hung();show(timeout);paint();for(const f of limits)f();assert(timeout.cover.removed);
 console.log('PASS independent book covers, deferred images, CSS backgrounds, failure, navigation and timeout');
})();
