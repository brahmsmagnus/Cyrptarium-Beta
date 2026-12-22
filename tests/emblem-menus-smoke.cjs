/* v0.18 visual identity and menu routing: no save-schema or gameplay changes. */
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {session}=require('./living-smoke.cjs');
const html=fs.readFileSync('index.html','utf8'),theme=fs.readFileSync('emblem.css','utf8'),legacy=fs.readFileSync('ui.css','utf8');
const hash=path=>crypto.createHash('sha256').update(fs.readFileSync(path)).digest('hex');
assert.equal(hash('assets/brand/cryptarium-emblem.webp'),'773c57dd2ac7e18143f96a7da6c0564d8a3286471bb55e67d8419467b66418d9','exact supplied original emblem');
for(const path of ['assets/brand/cryptarium-emblem.webp','assets/brand/pixel-emblem.webp','assets/brand/rune-tome.png','assets/brand/tome-pages.webp'])assert(fs.statSync(path).size>0,path);
assert.match(html,/emblem\.css\?v=058yards/);assert.match(html,/game\.js\?v=070profile/);
assert.match(html,/theme-color" content="#0e0916"/);assert.match(html,/apple-touch-icon" href="assets\/brand\/rune-tome\.png"/);
assert.match(html,/class="brand-mark" src="assets\/brand\/rune-tome\.png"/);
for(const match of theme.matchAll(/url\(['"]?([^'")]+)['"]?\)/g))assert(fs.existsSync(match[1].split('?')[0]),match[1]);
assert.match(theme,/\.card:where\(:not\(\.codex-card\)\)/,'theme must not override creature border or animation');
assert.match(theme,/min-width:740px/);assert.match(theme,/max-width:350px/);
assert.match(legacy,/#nav\{position:fixed/);assert.match(theme,/prefers-reduced-motion/);assert.match(theme,/focus-visible/);
function luma(hex){const rgb=hex.match(/[0-9a-f]{2}/gi).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]}
function contrast(a,b){const x=luma(a),y=luma(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
for(const [foreground,background] of [['f6ecdf','251832'],['cabbd5','251832'],['f4d39d','251832'],['261522','b88148'],['cebed8','20152b'],['ffe6bc','49315b']])assert(contrast(foreground,background)>=4.5,`${foreground}/${background}`);
const s=session(null,true),run=s.run,read=()=>JSON.parse(s.saved.get('cryptarium-beta-standalone')),original=read();
const home=()=>s.elements.view.innerHTML;
assert.match(home(),/class="game-emblem" src="assets\/brand\/pixel-emblem.webp"/);
assert.match(home(),/keeper-hub/);assert.match(home(),/Continue campaign/);
for(const [label,destination] of [['Collection','Collection'],['Hybrids','Hybrids'],['Nursery','Sanctuary'],['Achievements','Achievements']]){
  assert.match(home(),new RegExp('aria-label="'+label+'"[^>]*onclick="go\\(\''+destination+'\'\\)'));
}
for(const tab of ['World','Hunt','Bestiary','Hybrids','Collection','Sanctuary','Achievements','Home']){
 run('go('+JSON.stringify(tab)+')');
 assert.equal(run('tab'),tab);assert.equal((s.elements.nav.innerHTML.match(/aria-current="page"/g)||[]).length,1);
 assert(s.elements.view.innerHTML.length>=100);
}
assert.deepEqual(read(),original,'menu navigation preserves saves');
run("P.owned[0].variant='gilded';go('Collection')");
assert.match(s.elements.view.innerHTML,/codex-card[^"]*codex-variant/);assert.match(s.elements.view.innerHTML,/--variant-color:/);assert.match(s.elements.view.innerHTML,/variant-vfx-gilded/);assert.match(s.elements.view.innerHTML,/card-scene-img/);
run("go('Hunt')");assert.match(s.elements.view.innerHTML,/formation-card/);assert.match(s.elements.view.innerHTML,/Gilded/);
console.log('PASS: exact emblem and icon assets, theme references, accessible core palette, responsive layout rules, all menu routes, unchanged save, variant/rarity presentation and deployment.');
