// Decode visible tiles independently so one slow image never blocks a grid.
(()=>{
 const view=document.getElementById('view');
 if(!view||!window.MutationObserver)return;
 const scenes='.habitat-cover,.habitat-map,.care-enclosure,.home-link,.nursery-hero,.nursery-hatch-stage,.field-atlas-event,.realm-encounter-banner,.biome-banner,.keeper-hero,.result-hero';
 const tiles=scenes+',.codex-art,.formation-portrait,.shop-aid-art,.caravan-hero,.relic-card,.habitat-next-stage,.emblem-hero,.nursery-egg-portrait,.capture-aid-choice,.art';
 const active=new Map(),waiting=new Set();
 const nearby=window.IntersectionObserver&&new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting&&waiting.delete(entry.target)){
   nearby.unobserve(entry.target);
   start(entry.target);
  }
 },{rootMargin:'120px'});
 async function decoded(img){
  if(img.loading==='lazy')img.loading='eager';
  if(img.decode)return img.decode();
  if(img.complete)return;
  return new Promise(resolve=>{
   const finish=()=>{
    img.removeEventListener('load',finish);
    img.removeEventListener('error',finish);
    resolve();
   };
   img.addEventListener('load',finish);
   img.addEventListener('error',finish);
  });
 }
 function start(tile){
  if(!view.contains(tile))return;
  active.get(tile)?.();
  const images=[...tile.querySelectorAll('img')];
  const style=getComputedStyle(tile);
  if(tile.matches(scenes)){
   for(const [,src] of style.backgroundImage.matchAll(/url\(["']?([^"')]+)["']?\)/g)){
    const img=new Image();img.src=src;images.push(img);
   }
  }
  if(!images.length)return;
  let cover;
  function finish(){
   if(active.get(tile)!==finish)return;
   active.delete(tile);
   clearTimeout(limit);
   cancelAnimationFrame(frame);
   if(cover){
    cover.remove();
    tile.classList.remove('book-anchor');
    tile.removeAttribute('aria-busy');
   }
  }
  active.set(tile,finish);
  const limit=setTimeout(finish,10000);
  // Cached art can resolve before paint without flashing a loader.
  const frame=requestAnimationFrame(()=>{
   if(!view.contains(tile))return finish();
   cover=document.createElement('span');
   cover.className='section-book';
   cover.setAttribute('aria-hidden','true');
   cover.innerHTML='<span class="loading-tome"></span>';
   if(style.position==='static')tile.classList.add('book-anchor');
   tile.setAttribute('aria-busy','true');
   tile.append(cover);
  });
  Promise.allSettled(images.map(decoded)).then(finish);
 }
 function scan(root,targets){
  if(root.nodeType!==1||root.closest('.section-book')||!view.contains(root))return;
  function include(node){
   if(node.tagName!=='IMG'){targets.add(node);return}
   const host=node.closest(tiles)||node.parentElement;
   if(host!==view&&view.contains(host)&&!host.matches('picture,svg,select'))targets.add(host);
  }
  const selector='img,'+scenes;
  if(root.matches(selector))include(root);
  root.querySelectorAll(selector).forEach(include);
 }
 function update(records){
  const targets=new Set();
  let removed=false;
  for(const record of records){
   if(record.type==='attributes')scan(record.target,targets);
   else{
    if(record.removedNodes.length)removed=true;
    for(const node of record.addedNodes)scan(node,targets);
   }
  }
  if(removed){
   for(const tile of waiting)if(!view.contains(tile)){nearby.unobserve(tile);waiting.delete(tile)}
   for(const [tile,finish] of active)if(!view.contains(tile))finish();
  }
  for(const tile of targets){
   if(!nearby||active.has(tile))start(tile);
   else if(!waiting.has(tile)){waiting.add(tile);nearby.observe(tile)}
  }
 }
 new MutationObserver(update).observe(view,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
 update([{addedNodes:[view],removedNodes:[]}]);
})();
