/* Reward/defeat receipts, lifetime achievement claims and evolution visual scale. */
const assert=require('node:assert/strict'),{session}=require('./living-smoke.cjs');
const saved=s=>JSON.parse(s.saved.get('cryptarium-beta-standalone'));
let s=session(null,true),run=s.run,J=x=>JSON.parse(run('JSON.stringify('+x+')'));
const fresh=saved(s);
run("go('Home')");assert.match(s.elements.view.innerHTML,/Achievements/);
run("go('Achievements')");assert.match(s.elements.view.innerHTML,/0\/32 rewards claimed/);
assert.equal(run('ACHIEVEMENTS.length'),32);assert.equal(run('new Set(ACHIEVEMENTS.map(a=>a.id)).size'),32);
assert.deepEqual(saved(s),fresh,'opening achievements must not migrate or change old save');
assert.equal(run("claimAchievements('first-hunt')"),false);
run("go('Hunt');P.owned[0].x=90;P.owned[0].bond=99;setup(false);start();round=9;units.filter(u=>u.team).forEach(u=>u.hp=0);units[0].damageDone=340;units[0].casts=2;finish(true)");
const victory=saved(s),r=victory.pending.report;
assert.equal(victory.money,fresh.money+44);assert.equal(r.total,44);assert.equal(r.round,9);assert.equal(r.growth[0].xp,50);assert.equal(r.growth[0].bond,2);assert.equal(r.growth[0].after,2);
assert.equal(r.allies[0].damage,340);assert.equal(r.allies[0].casts,2);
assert.match(s.elements.view.innerHTML,/victory-result/);assert.match(s.elements.view.innerHTML,/Essence earned/);assert.match(s.elements.view.innerHTML,/◈ \+44/);assert.match(s.elements.view.innerHTML,/Lv\.1 → 2/);
assert.match(s.elements.view.innerHTML,/Capture opportunity/);assert.match(s.elements.reward.innerHTML,/Choose one creature to capture/);assert.match(s.elements.view.innerHTML,/Battle recap · 9 rounds/);
run('finish(true)');assert.deepEqual(saved(s),victory,'same win cannot pay twice');
s=session(victory,true);run=s.run;J=x=>JSON.parse(run('JSON.stringify('+x+')'));assert.deepEqual(saved(s),victory);run("go('Hunt')");assert.match(s.elements.view.innerHTML,/◈ \+44/);assert.match(s.elements.view.innerHTML,/340 damage/);
run("go('Achievements')");assert.match(s.elements.view.innerHTML,/First Hunt/);assert.equal(run("readyAchievements().some(a=>a.id==='first-hunt')"),true);
const moneyBefore=run('P.money');assert.equal(run("claimAchievements('first-hunt')"),true);assert.equal(run('P.money'),moneyBefore+25);assert.equal(run("claimAchievements('first-hunt')"),false);
assert.equal(run("P.achievements.claimed.filter(v=>v==='first-hunt').length"),1);
assert.equal(run("claimAchievements('soulbound')"),true);assert.equal(run('P.money'),moneyBefore+100);
run("go('Hunt');release();next()");assert.equal(run('P.stage'),2);assert.equal(run('P.pending'),null);
const preDefeat=saved(s);run("start();round=12;units.filter(u=>!u.team).forEach(u=>u.hp=0);finish(false)");
const loss=saved(s);
assert.equal(loss.money,preDefeat.money);assert.equal(loss.wins,preDefeat.wins);assert.deepEqual(loss.owned,preDefeat.owned);assert.equal(loss.stage,preDefeat.stage);assert.equal(loss.pending,null);assert.equal(loss.defeatReport.win,false);assert.equal(loss.defeatReport.round,12);
assert.match(s.elements.view.innerHTML,/defeat-result/);assert.match(s.elements.view.innerHTML,/Adjust formation &amp; retry/);assert.doesNotMatch(s.elements.view.innerHTML,/id="board"/);
s=session(loss,true);run=s.run;assert.equal(run('phase'),'loss');assert.deepEqual(saved(s),loss);run("go('Hunt')");assert.match(s.elements.view.innerHTML,/12 rounds/);
run('reset()');assert.equal(run('phase'),'prep');assert.equal(run('P.defeatReport'),undefined);assert.match(s.elements.view.innerHTML,/id="board"/);
run("P.depth=4;expedition();start();round=7;units.filter(u=>u.team).forEach(u=>u.hp=0);finish(true)");assert.equal(run('P.pending.report.endlessBonus'),16);assert.equal(run('P.pending.report.depth'),4);assert.equal(run('P.depth'),5);assert.equal(run('P.bestDepth'),4);
run('release();next();expedition();start();round=150;finish(false)');const endlessLoss=saved(s);assert.equal(endlessLoss.defeatReport.depth,5);assert.match(endlessLoss.defeatReport.reason,/round limit/);
s=session(endlessLoss,true);run=s.run;assert.equal(run('endless'),true);assert.equal(run('replay'),true);assert.equal(run('phase'),'loss');run("go('Hunt');reset()");assert.equal(run('endless'),true);assert.equal(run('P.depth'),5);
// Expedition defeat resumes the same route; boss completion bonus is displayed but not paid until capture resolution.
s=session(null,true);run=s.run;run("startRealm(0);chooseWaypoint('shrine');chooseWaypoint('secret');start();round=6;finish(true);release();next();chooseWaypoint('boss');start();round=9;finish(false)");
const bossLoss=saved(s),encounter=JSON.stringify(bossLoss.realms.active.encounter);
s=session(bossLoss,true);run=s.run;assert.equal(run('phase'),'loss');assert.equal(run('JSON.stringify(realmEncounter())'),encounter);
run("go('Hunt');reset();start();round=9");const beforeBoss=run('P.money'),bossReward=run('realmEncounter().reward');run('finish(true)');
assert.equal(run('P.pending.report.realmBonus'),115);assert.equal(run('P.money'),beforeBoss+Math.round(bossReward*.6));assert.match(s.elements.view.innerHTML,/Realm completion · \+115 Essence \+ ✦2 Soulshards after resolving capture/);
run('release();next()');assert.equal(run('P.money'),beforeBoss+Math.round(bossReward*.6)+115);assert.equal(run('realmActive()'),null);assert.equal(run('realmRecord(0).crest'),true);assert(run("readyAchievements().some(a=>a.id==='realm-crest')"));
// Achievements recognize previously earned progress; claims are once-only and persist across reloads.
const legacy={...fresh,wins:25,stage:13,bestDepth:15};
legacy.owned[0]={...legacy.owned[0],m:2,l:10,bond:100,anomaly:true};s=session(legacy,true);run=s.run;
assert.deepEqual(saved(s),legacy);run("go('Achievements')");assert(run('readyAchievements().length>=10'));const amount=run('readyAchievements().reduce((sum,a)=>sum+a.reward,0)'),before=run('P.money');
assert.equal(run('claimAchievements()'),true);assert.equal(run('P.money'),before+amount);assert.equal(run('readyAchievements().length'),0);assert.equal(run('claimAchievements()'),false);
run("selectAchievementFilter('claimed')");assert.match(s.elements.view.innerHTML,/First Hunt/);assert.doesNotMatch(s.elements.view.innerHTML,/Locked Woodland/);
const claimed=saved(s);s=session(claimed,true);run=s.run;assert.deepEqual(saved(s),claimed);assert.equal(run('claimAchievements()'),false);
// Release must not erase unclaimed achievement progress for trained/evolved/special individuals.
s=session(legacy,true);run=s.run;run("go('Collection');requestRelease(P.owned[0].uid);confirmRelease(P.owned[0].uid)");
assert.equal(run('achievementMetrics().form'),2);assert.equal(run('achievementMetrics().level'),10);assert.equal(run('achievementMetrics().bond'),100);assert.equal(run('achievementMetrics().anomaly'),1);
assert.equal(run("readyAchievements().some(a=>a.id==='first-ascension')"),true);
// Roman numeral badges really are drawn and higher forms use larger asset render rectangles.
s=session(null,true);run=s.run;
run("go('Hunt');P.team=[{i:0,r:6,c:3}];setup(false)");
let widths=[];
for(let m=0;m<3;m++){
 s.draws.length=0;s.texts.length=0;run('P.owned[0].m='+m+';setup(false);draw()');
 const path=run('actorAtlasPath({i:0,m:'+m+'},"back")');const draw=s.draws.find(v=>v[0].asset===path);
 assert(draw,'sprite image drawn for tier '+m);widths.push(draw[7]);assert(s.texts.some(v=>v[0]===['I','II','III'][m]),'Roman numeral rendered for tier '+m);
 assert.match(run('evolutionRoman(P.owned[0])'),new RegExp('^'+['I','II','III'][m]+'$'));
}
assert(Math.abs(widths[1]/widths[0]-1.1)<1e-9);assert(Math.abs(widths[2]/widths[1]-1.1)<1e-9);
assert(run('cells.every(p=>FORM_SCALES.every((_,m)=>{const q=unitBarLayout({m},p);return q.barX>=0&&q.tierX+q.badgeWidth<=BOARD_W&&q.top>=8}))'));
assert(run('unitBarLayout({m:2},cells[45]).top<unitBarLayout({m:0},cells[45]).top'));
console.log('PASS: persistent victory/defeat receipts, accurate base/endless/XP/bond rewards, old-save/achievement claim-all idempotency, released achievement peaks, retry/timeout, tier I/II/III canvas badges and +10% per evolution size.');
