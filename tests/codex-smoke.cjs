/* Keeper's Codex UI state + markup regression. Not a real mobile browser. */
const assert=require('node:assert/strict'),fs=require('node:fs');
const {session}=require('./living-smoke.cjs');
const s=session(null,true),run=s.run;
const saved=()=>JSON.parse(s.saved.get('cryptarium-beta-standalone'));
const start=saved();
assert.match(s.elements.nav.innerHTML,/aria-current="page"[^>]*onclick="go\('Home'\)"/);
assert.equal((s.elements.nav.innerHTML.match(/class="nav-item/g)||[]).length,5);
assert.match(s.elements.stats.innerHTML,/Essence/);assert.match(s.elements.stats.innerHTML,/150/);
assert.match(s.elements.view.innerHTML,/keeper-hero/);assert.match(s.elements.view.innerHTML,/Continue campaign/);assert.match(s.elements.view.innerHTML,/Daily quests/);
for(const tab of ['World','Bestiary','Collection','Hybrids','Sanctuary','Hunt','Home']){
 run('go('+JSON.stringify(tab)+')');assert(s.elements.view.innerHTML.length>100,tab);
 assert.equal(run('tab'),tab);
 assert.equal((s.elements.nav.innerHTML.match(/aria-current="page"/g)||[]).length,1);
}
assert.deepEqual(saved(),start,'navigation must not change save');
run("go('Bestiary')");assert.match(s.elements.view.innerHTML,/codex-tabs/);assert.match(s.elements.view.innerHTML,/28 of 28 species/);assert.match(s.elements.view.innerHTML,/Stats &amp; bloodline/);
run('setBestiaryOwned("owned")');assert.match(s.elements['bestiary-results'].innerHTML,/3 of 28 species/);
run('setBestiaryQuery("Mothman")');assert.match(s.elements['bestiary-results'].innerHTML,/1 of 28 species/);assert.match(s.elements['bestiary-results'].innerHTML,/Mothman/);assert.doesNotMatch(s.elements['bestiary-results'].innerHTML,/Bigfoot/);
run("go('Collection')");assert.match(s.elements.view.innerHTML,/3 individuals/);
run('addIndividual(0,{l:1,x:0,m:0,e:-1,trait:0,nick:"Moon <Friend>",genes:[100,100]});setRosterQuery("Moon")');assert.match(s.elements['roster-results'].innerHTML,/Moon &lt;Friend&gt;/);
run('setRosterFilter("active")');assert.match(s.elements['roster-results'].innerHTML,/No matching individuals/);
run('setRosterFilter("reserve")');assert.match(s.elements['roster-results'].innerHTML,/Reserve/);assert.match(s.elements['roster-results'].innerHTML,/Activate/);
run('setRosterQuery("");setRosterFilter("all");D.slice(0,28).forEach(d=>{if(!P.owned[d.id])addIndividual(d.id,{l:1,x:0,m:0,e:-1,trait:0,genes:[100,100]})});setRosterPage(1)');assert.match(s.elements['roster-results'].innerHTML,/Page 2 of 2/);assert.equal((s.elements['roster-results'].innerHTML.match(/individual-card/g)||[]).length,5);
run("go('Hybrids');setHybridSearch('Sasquahart')");assert.match(s.elements['hybrid-results'].innerHTML,/0 recipes/);
run('prepareHybrid(hybridId(0,3));go("Hybrids");setHybridSearch("Sasquahart")');assert.match(s.elements['hybrid-results'].innerHTML,/1 recipes/);assert.match(s.elements['hybrid-results'].innerHTML,/Sasquahart/);assert.match(s.elements['hybrid-results'].innerHTML,/hybrid-silhouette/);assert.match(s.elements['hybrid-results'].innerHTML,/12-0.webp/);
run('setHybridSearch("Kraken")');assert.doesNotMatch(s.elements['hybrid-results'].innerHTML,/Lochkraken/);assert.match(s.elements['hybrid-results'].innerHTML,/Undiscovered hybrid/);
run("go('Sanctuary')");assert.match(s.elements.view.innerHTML,/sanctuary-tabs/);for(const id of ['care-section','nursery-section','habitat-section','relic-section'])assert.match(s.elements.view.innerHTML,new RegExp('id="'+id+'"'));
run("go('Hunt')");assert.match(s.elements.view.innerHTML,/formation-strip/);assert.match(s.elements.view.innerHTML,/bench-search/);assert.match(s.elements.view.innerHTML,/Begin hunt/);const count=run('P.team.length');run('removeDeployed(P.team[0].i)');assert.equal(run('P.team.length'),count-1);
run("phase='win';P.pending={ids:[1,4],area:0,replay:false,result:null};choice=1;seal=0;go('Hunt')");assert.match(s.elements.reward.innerHTML,/class="primary"[^>]*onclick="bindCreature\(\)"/);assert.match(s.elements.reward.innerHTML,/Capture chance: <b>55%/);
const html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('ui.css','utf8');
assert.match(html,/viewport-fit=cover/);assert.match(html,/ui.css\?v=022keeperprofile/);assert.match(html,/aria-label="Main navigation"/);assert.match(css,/#nav\{position:fixed/);assert.match(css,/safe-area-inset-bottom/);assert.match(css,/prefers-reduced-motion/);assert.match(css,/focus-visible/);
console.log('PASS: five-tab navigation, unchanged save, resource header, filtered original collection, searchable/paged reserve collection, hybrid search/art reference, sanctuary anchors, formation removal, primary capture action and responsive shell markup.');
