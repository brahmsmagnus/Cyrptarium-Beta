const assert=require('node:assert/strict'),fs=require('node:fs');
const {session}=require('./living-smoke.cjs');
const {loadImage,createCanvas}=require('@napi-rs/canvas');
(async()=>{
 const html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('tome.css','utf8');
 assert.match(html,/loading-tome/);assert.match(html,/@keyframes open-book/);assert.match(html,/@keyframes turn-page/);
 assert.match(html,/progress::-moz-progress-bar/);assert.match(css,/font-family:var\(--rune-font\)!important/);
 const sheet=await loadImage('assets/brand/tome-pages.webp'),c=createCanvas(192,192),ctx=c.getContext('2d'),frames=new Set();
 for(let k=0;k<8;k++){
  ctx.clearRect(0,0,192,192);ctx.drawImage(sheet,(k%4)*192,Math.floor(k/4)*192,192,192,0,0,192,192);
  const data=ctx.getImageData(0,0,192,192).data;
  let pixels=0;for(let j=3;j<data.length;j+=4)if(data[j]>80)pixels++;
  assert(pixels>2000&&pixels<33000);frames.add(c.toBuffer('image/png').toString('base64'));
 }
 assert.equal(frames.size,8);
 const s=session(null,true),r=s.run;
 r('go("Hunt");var active=false;document.documentElement={classList:{toggle(_,on){active=on}}}');
 assert.match(s.elements.view.innerHTML,/Fullscreen hunt/);
 await r('toggleHuntWide()');assert(r('huntWide&&active'));
 r('Math.random=()=>.8;start()');assert(r('phase==="fight"&&huntWide'));
 r('finish(true)');assert.match(s.elements.view.innerHTML,/hunt-binding/);assert.match(s.elements.view.innerHTML,/Exit fullscreen/);
 assert(!s.elements.reward.innerHTML.includes("buyAid("));
 r('P.money=1000');assert(!r('buyAid(30)'));assert(r('P.money===1000&&seal===0&&tab==="Hunt"'));
 r('bindCreature()');assert(r('P.pending.result&&huntWide&&tab==="Hunt"'));assert(!r('buyAid(30)'));
 r('next();go("Home")');assert(!r('active||huntWide'));
 r('go("Hunt");document.documentElement.requestFullscreen=async()=>{throw Error("unsupported")}');
 await r('toggleHuntWide()');assert(r('huntWide'));await r('toggleHuntWide()');assert(!r('huntWide'));
 r('document.documentElement.requestFullscreen=async()=>document.fullscreenElement=document.documentElement;document.exitFullscreen=async()=>document.fullscreenElement=null');
 await r('toggleHuntWide()');assert(r('ownFullscreen&&huntWide'));await r('toggleHuntWide()');assert(!r('document.fullscreenElement||huntWide'));
 console.log('PASS fullscreen, fallback, hunt binding and eight illustrated loader frames');
})().catch(e=>{console.error(e);process.exitCode=1});
