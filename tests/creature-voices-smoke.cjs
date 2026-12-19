/* All 407 specimen voices plus gesture, mute, selection and save regression checks. */
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),{session}=require('./living-smoke.cjs');
const hashes=new Set();let minRms=1,maxPeak=0,maxLen=0;
const sound=session();
assert.equal(sound.run('CRY_RECIPES.length'),28);
assert.equal(sound.run('D.length'),407);
assert.equal(sound.run('new Set(CRY_RECIPES.map(v=>v[0]).concat([WENDIGO_CRY[0]])).size'),29);
sound.run('Math.random=()=>{throw Error("Audio must not affect game RNG")}');
const digest=p=>crypto.createHash('sha256').update(Buffer.from(p.buffer,p.byteOffset,p.byteLength)).digest('hex');
for(let i=0;i<407;i++){
 const pcm=sound.run('creatureCryPCM('+i+')'); assert(pcm&&pcm.length>=6000&&pcm.length<=60000,'duration '+i);
 let peak=0,ss=0;for(const v of pcm){assert(Number.isFinite(v),'finite sample '+i);peak=Math.max(peak,Math.abs(v));ss+=v*v}
 const rms=Math.sqrt(ss/pcm.length);assert(peak<=.80001&&rms>.018,'usable unclipped signal '+i);
 assert.equal(Math.abs(pcm[0]),0);assert.equal(Math.abs(pcm[pcm.length-1]),0);
 minRms=Math.min(minRms,rms);maxPeak=Math.max(maxPeak,peak);maxLen=Math.max(maxLen,pcm.length);
 const hash=digest(pcm);assert(!hashes.has(hash),'unique audio '+i);hashes.add(hash);
 if(i===0||i===28||i===406)assert.equal(digest(sound.run('creatureCryPCM('+i+')')),hash);
}
assert.equal(hashes.size,407);
assert.equal(sound.run('baseCryCache.size'),29);
const mock=`
let heard=[],stops=0,resumes=0,voiceContexts=0;
window.AudioContext=class {
 constructor(){this.state='running';this.currentTime=1;this.destination={};voiceContexts++}
 createBuffer(ch,n,rate){const data=new Float32Array(n);return {n,rate,getChannelData:()=>data}}
 createBufferSource(){return {connect(){},disconnect(){},start(){heard.push(creatureVoiceId)},stop(){stops++}}}
 createGain(){return {gain:{value:0,cancelScheduledValues(){},setTargetAtTime(){}},connect(){},disconnect(){}}}
 resume(){this.state='running';resumes++;return Promise.resolve()}
};
`;
let s=session(null,true),r=s.run;const original=s.saved.get('cryptarium-beta-standalone');
assert.equal(r('playCreatureCry(0)'),false,'unavailable WebAudio tolerated');
assert.equal(r('creatureVoiceAudio'),null,'no context until a tap');
r(mock);assert.equal(r('voiceContexts'),0);
r("go('Bestiary')");let html=s.elements.view.innerHTML;
assert.match(html,/data-cry-id="0" tabindex="0" aria-label="Bigfoot"/);assert(!html.includes('aria-label="Banshee"'));assert(!html.includes("creature-cry-button"));
assert.equal(r('cryCardKnown(D[28],null)'),false,'locked hybrid');
assert.equal(r('cryCardKnown(D[406],null)'),false,'locked fabled');
r('P.hybridPreviews=[28]');assert.equal(r('cryCardKnown(D[28],null)'),false,'name-only hybrid');
r('delete P.hybridPreviews');
r("creatureVoiceTap({target:{closest:q=>q==='[data-cry-id]'?{dataset:{cryId:'0'}}:null}})");
assert.equal(r('heard.join(",")'),'0');assert.equal(r('cryBufferCache.size'),1);
assert.equal(r('playCreatureCry(0)'),false,'same-tap throttle');
s.advance(400);r("creatureVoiceTap({target:{closest:q=>q.startsWith('button')?{}:null}})");assert.equal(r('heard.length'),1,'native select handles itself');
assert.equal(r('playCreatureCry(7)'),true);assert.equal(r('heard.at(-1)'),7);assert.equal(r('stops'),1);
assert.equal(s.saved.get('cryptarium-beta-standalone'),original,'audio not progress');
r("go('Hunt')");s.advance(400);r('selectUnit(1)');assert.equal(r('heard.at(-1)'),1);
r('removeDeployed(0)');s.advance(400);r('selectUnit(0,true)');assert.equal(r('heard.at(-1)'),0,'bench');
s.advance(400);r('quickDeploy(0)');assert.equal(r('heard.at(-1)'),0,'deployment');
r('clearFormationPick()');s.advance(400);
r('const member=P.team.find(f=>f.i===1);const c=cells[member.r*7+member.c];place({clientX:c.x*390/550,clientY:c.y*309/435})');
assert.equal(r('heard.at(-1)'),1,'on-field tap');
s.advance(400);r('chooseCare(P.owned[0].uid)');assert.equal(r('heard.at(-1)'),0,'care selection');
s.advance(400);r('chooseParent(0,P.owned[1].uid)');assert.equal(r('heard.at(-1)'),1,'breeding selection');
s.advance(400);r('setFavoriteCreature(P.owned[0].uid)');assert.equal(r('heard.at(-1)'),0,'favorite');
s.advance(400);r('equipProfilePortrait(1)');assert.equal(r('heard.at(-1)'),1,'portrait');
s.advance(400);r("phase='win';P.pending={ids:[4,14],replay:false,area:1,result:null};choice=4;seal=0;go('Hunt');choose(14)");
assert.equal(r('heard.at(-1)'),14,'capture selection');
s.advance(400);r('document.hidden=true');assert.equal(r('playCreatureCry(0)'),false);
r('document.hidden=false;go("Profile");openProfileSettings()');const before=r('heard.length'),battle=r('battleSoundOn');
assert.equal(r('toggleCreatureVoices()'),false);assert.equal(r('playCreatureCry(0)'),false);assert.equal(r('heard.length'),before);
assert.equal(r('battleSoundOn'),battle);assert.equal(s.saved.get('cryptarium-beta-creature-voices'),'off');
assert.equal(s.elements['settings-creature-state'].textContent,'Off');
assert.equal(r('toggleCreatureVoices()'),true);assert.equal(s.saved.get('cryptarium-beta-creature-voices'),'on');
for(let i=0;i<30;i++){s.advance(400);r('playCreatureCry('+i+')')}
assert.equal(r('cryBufferCache.size'),24,'bounded cache');
assert.equal(r('voiceContexts'),1);
const prev=session(JSON.parse(original),true,null,true);prev.run(mock);prev.run('go("Fabled")');assert.match(prev.elements.view.innerHTML,/data-cry-id="406" tabindex="0" aria-label="The Wendigo"/);
prev.run('playCreatureCry(WENDIGO_ID);toggleCreatureVoices()');assert.equal(prev.run('heard.at(-1)'),406);
assert.equal(prev.saved.get('cryptarium-beta-standalone'),original);assert(!prev.saved.has('cryptarium-beta-creature-voices'));
const shop=session(JSON.parse(original),true,null,'shop');shop.run(mock);shop.run('go("Shop")');
assert.equal((shop.elements.view.innerHTML.match(/data-cry-id="\d+" tabindex="0"/g)||[]).length,4);assert(!shop.elements.view.innerHTML.includes("creature-cry-button"));
shop.run('toggleCreatureVoices()');assert(!shop.saved.has('cryptarium-beta-creature-voices'));
assert.match(fs.readFileSync('index.html','utf8'),/voices.css\?v=030habitats/);
assert.doesNotMatch(fs.readFileSync('index.html','utf8'),/creature-voice-toggle/);
console.log('PASS: 407 different deterministic, finite, normalized PCM clips; '+maxLen+' max samples, min RMS '+minRms.toFixed(3)+', max peak '+maxPeak.toFixed(3)+'; selection/card/board, locked codex, capture, mute, separate combat audio, bounded cache, preview isolation.');
