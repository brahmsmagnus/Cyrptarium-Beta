/* Settings navigation, separate audio gains, all three animation preferences,
 * legacy preferences/reload, keyboard/card taps and preview save isolation. */
const {session}=require('./living-smoke.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const s=session(null,false),r=s.run,view=()=>s.elements.view.innerHTML,original=s.saved.get('cryptarium-beta-standalone');
r('go("Profile")');assert.match(view(),/class="profile-settings-entry"/);assert.match(view(),/Audio and animations/);
r('openProfileSettings()');assert.equal(r('tab'),'Profile');assert(r('profileSettingsOpen'));assert.match(view(),/<h2>Settings<\/h2>/);
assert.equal((view().match(/type="range"/g)||[]).length,2);assert.equal((view().match(/role="switch"/g)||[]).length,2);
for(const name of ['settings-creature-volume','settings-battle-volume','settings-battle-motion','settings-card-motion','settings-habitat-motion'])assert(view().includes('id="'+name+'"'),name);
assert.equal(r('creatureVoiceOn'),true);assert.equal(r('battleSoundOn'),false);assert.equal(r('creatureVoiceVolume'),100);assert.equal(r('battleSoundVolume'),100);
assert.equal(r('creatureVoiceAudio'),null);assert.equal(r('battleAudio'),null);
r(`
let plays=0,notes=0,stops=0;
window.AudioContext=class {
 constructor(){this.state='running';this.currentTime=5;this.destination={}}
 createBuffer(ch,n,rate){const data=new Float32Array(n);return {getChannelData:()=>data}}
 createBufferSource(){return {connect(){},disconnect(){},start(){plays++},stop(){stops++}}}
 createOscillator(){return {frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){},start(){notes++},stop(){}}}
 createGain(){return {gain:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(v){this.value=v}},connect(){},disconnect(){}}}
};
`);
assert.equal(r('setAudioVolume("creature",25)'),25);
assert.equal(s.elements['settings-creature-value'].textContent,'25%');
assert.equal(s.saved.get('cryptarium-beta-creature-volume'),'25');
assert.equal(r('setAudioVolume("battle",60)'),60);
assert.equal(s.elements['settings-battle-value'].textContent,'60%');assert.equal(r('battleSoundVolume'),60);
assert.equal(r('playCreatureCry(0)'),true);assert.equal(r('creatureVoicePlaying.gain.gain.value'),.12);
r('setAudioVolume("creature",50)');assert.equal(r('creatureVoicePlaying.gain.gain.value'),.24,'live volume');
r('setAudioVolume("creature",0)');assert.equal(r('creatureVoicePlaying'),null);s.advance(400);assert.equal(r('playCreatureCry(0)'),false);assert.equal(r('creatureVoiceOn'),true,'0 is independent of switch');
r('setAudioVolume("creature",35);toggleCreatureVoices()');assert.equal(r('creatureVoiceOn'),false);assert.equal(r('playCreatureCry(0)'),false);assert.equal(r('creatureVoiceVolume'),35);
r('toggleCreatureVoices();setBattleSound()');assert.equal(r('creatureVoiceOn'),true);assert.equal(r('battleSoundOn'),true);assert.equal(r('battleAudioMaster.gain.value'),.6);
r('setAudioVolume("battle",30)');assert.equal(r('battleAudioMaster.gain.value'),.3);assert.equal(r('creatureVoiceVolume'),35);
assert.equal(r('setAudioVolume("creature",1000)'),100);assert.equal(r('setAudioVolume("creature",-8)'),0);assert.equal(r('setAudioVolume("creature","NaN")'),false);assert.equal(r('setAudioVolume("unknown",20)'),false);
r('setAudioVolume("creature",35);setMotionMode("reduced");setCardMotion("paused");setHabitatMotion("paused")');
assert(r('motionReduced()'));assert(r('cardMotionReduced()'));assert(r('habitatMotionReduced()'));
assert.equal(s.saved.get('cryptarium-beta-motion'),'reduced');assert.equal(s.saved.get('cryptarium-beta-card-motion'),'paused');assert.equal(s.saved.get('cryptarium-beta-habitat-motion'),'paused');
assert.deepEqual(s.saved.get('cryptarium-beta-standalone'),original,'settings never change collection/progress');
r('closeProfileSettings()');assert(!r('profileSettingsOpen'));assert.match(view(),/Keeper profile/);
r('go("Hunt")');assert.doesNotMatch(view(),/id="battle-sound"|id="motion-mode"/);assert.match(view(),/id="motion-state"/);assert.equal(r('animFrame'),0);
r('battleSound("freeze",performance.now())');assert.equal(r('notes'),1);
r('setAudioVolume("battle",0)');s.advance(100);r('battleSound("freeze",performance.now())');assert.equal(r('notes'),1);
r('setAudioVolume("battle",30);setBattleSound()');assert(!r('battleSoundOn'));assert.equal(r('battleSoundVolume'),30);
r('go("Bestiary")');assert.doesNotMatch(view(),/creature-cry-button|card-motion-control/);assert.match(view(),/data-cry-id="0" tabindex="0"/);
s.advance(400);r('creatureVoiceTap({target:{closest:q=>q==="[data-cry-id]"?{dataset:{cryId:"0"}}:null}})');assert.equal(r('creatureVoiceId'),0);
s.advance(400);r('let prevented=false;creatureVoiceKey({key:"Enter",target:{matches:()=>true,dataset:{cryId:"1"}},preventDefault(){prevented=true}})');assert(r('prevented'));assert.equal(r('creatureVoiceId'),1);
r('go("Sanctuary");openHabitat(0)');assert.match(view(),/habitat-static/);assert.doesNotMatch(view(),/habitat-motion-button/);
r('openKeeperProfile();openProfileSettings();go("Home");openKeeperProfile()');assert(!r('profileSettingsOpen'));assert.match(view(),/Keeper profile/);
const prefs=Object.fromEntries([...s.saved].filter(([k])=>k!=='cryptarium-beta-standalone'));
const reload=session(JSON.parse(original),true,null,false,prefs),rr=reload.run;
assert.equal(rr('creatureVoiceVolume'),35);assert.equal(rr('battleSoundVolume'),30);assert(rr('creatureVoiceOn'));assert(!rr('battleSoundOn'));
assert.equal(rr('motionMode'),'reduced');assert.equal(rr('cardMotionMode'),'paused');assert.equal(rr('habitatMotionMode'),'paused');
rr('go("Profile");openProfileSettings()');assert.match(reload.elements.view.innerHTML,/35%/);assert.match(reload.elements.view.innerHTML,/30%/);
rr('setMotionMode("auto");setCardMotion("auto");setHabitatMotion("auto")');assert(rr('motionReduced()&&cardMotionReduced()&&habitatMotionReduced()'));
rr('setMotionMode("full");setCardMotion("full");setHabitatMotion("full")');assert(rr('!motionReduced()&&!cardMotionReduced()&&!habitatMotionReduced()'));
for(const preview of [true,'shop']){
 const p=session(JSON.parse(original),false,null,preview,prefs);p.run('openKeeperProfile();openProfileSettings();toggleCreatureVoices();setBattleSound();setAudioVolume("creature",5);setAudioVolume("battle",9);setMotionMode("full");setCardMotion("full");setHabitatMotion("full");save()');
 assert.equal(p.saved.get('cryptarium-beta-standalone'),original);
 for(const [k,v] of Object.entries(prefs))assert.equal(p.saved.get(k),v,'preview preserved '+k);
}
assert.doesNotMatch(fs.readFileSync('index.html','utf8'),/creature-voice-toggle/);
console.log('PASS: settings navigation, two independent sound channels / gain and mute / 0%, volume and all three motion preference persistence, card tap and keyboard audition, clean screens, preview isolation, unchanged save.');
