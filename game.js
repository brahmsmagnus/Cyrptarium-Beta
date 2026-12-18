'use strict';
const raw=[['Bigfoot','Cryptid','Guardian',0,'🦍',340,26,1,'slam'],['Mothman','Cryptid','Harbinger',1,'🦋',180,29,3,'omen'],['Chupacabra','Cryptid','Stalker',0,'🐺',210,23,1,'drain'],['Jackalope','Cryptid','Hunter',0,'🐇',170,25,3,'shot'],['Jersey Devil','Infernal','Ravager',1,'🦇',255,32,1,'rage'],['Black Shuck','Spectral','Stalker',1,'🐕',230,30,1,'drain'],['Kelpie','Fae','Hexer',1,'🐎',275,25,2,'pull'],['Banshee','Spectral','Harbinger',2,'👻',185,32,3,'wail'],['Nessie','Abyssal','Guardian',2,'🐉',420,25,1,'heal'],['Kitsune','Yokai','Mystic',2,'🦊',190,22,3,'support'],['Flatwoods Monster','Anomalous','Hexer',2,'👽',250,28,3,'wail'],['Cerberus','Mythic','Guardian',3,'🐺',460,38,1,'slam'],['Hydra','Mythic','Ravager',3,'🐲',390,35,2,'heal'],['Kraken','Abyssal','Hexer',3,'🐙',490,32,2,'wail'],['Phoenix','Celestial','Mystic',3,'🔥',250,34,3,'support'],['Nightcrawler','Anomalous','Stalker',1,'👣',190,27,1,'drain'],['Thunderbird','Celestial','Hunter',3,'🦅',300,40,3,'wail'],['Owlman','Cryptid','Hunter',1,'🦉',200,30,3,'shot'],['Basilisk','Mythic','Hexer',2,'🐍',300,30,2,'pull'],['Selkie','Fae','Mystic',1,'🦭',220,20,3,'support'],['Tengu','Yokai','Ravager',2,'🐦',275,35,1,'rage'],['Will-o’-the-Wisp','Spectral','Mystic',0,'✨',145,18,3,'support'],['Griffin','Mythic','Hunter',2,'🦅',320,34,2,'shot'],['Oni','Yokai','Guardian',2,'👹',390,30,1,'slam'],['Gargoyle','Spectral','Guardian',1,'🗿',350,25,1,'heal'],['Púca','Fae','Stalker',1,'🐈',230,29,1,'drain'],['Leviathan','Abyssal','Guardian',3,'🐋',540,35,1,'slam'],['Sphinx','Mythic','Harbinger',3,'🦁',310,39,3,'omen']];
const D=raw.map(([name,origin,role,rarity,art,hp,atk,range,skill],id)=>({id,name,origin,role,rarity,art,hp,atk,range,skill})), R=['Common','Rare','Epic','Legendary'], odds=[85,55,30,12], colors=['#b8c9b6','#85b9ef','#c5a0eb','#f3c66e'];
// Strategic Encounters: all numbers are round-based, independent of animation speed.
// Stable array indices are the original creature IDs; no changes to save data.
const signatures=[
 ['Earthshaker','Smashes nearby foes within two hexes for 2× ATK and freezes them for 1 round.',2,'physical'],
 ['Omen of Ruin','Deals 1.6× magic damage, marks the target for +25% damage taken and gains 15 dodge for 3 rounds.',3,'magic'],
 ['Blood Feast','Drains the weakest nearby foe for 2× physical damage, bleeds it for 3 rounds and heals for 75% of damage dealt.',2,'physical'],
 ['Antler Volley','Fires two 1.45× physical shots at nearby foes (both hit the same foe if alone), slowing them.',3,'physical'],
 ['Hellfire Dive','Dives at the target for 2.2× physical damage, burns it for 3 rounds and gains 25% ATK for 3 rounds.',2,'physical'],
 ['Dread Howl','Bites for 1.8× physical damage and fears nearby enemies, reducing their damage by 25% for 3 rounds.',2,'physical'],
 ['Drowning Lure','Pulls a distant foe within 4 hexes into an adjacent free hex, dealing 1.7× magic damage and freezing for 1 round.',4,'magic'],
 ['Deathly Wail','Deals 1.25× magic damage to up to 3 foes within 4 hexes, then fears and curses them.',4,'magic'],
 ['Ancient Tide','Heals for 18% max HP, shields for 12% max HP and deals 1.4× magic damage to a nearby enemy.',2,'magic'],
 ['Spirit Mirage','Gives the weakest ally a mirage shield worth 20% of Kitsune’s max HP and +25 dodge for 3 rounds.',99,'support'],
 ['Red Signal','Deals 1.7× magic damage to the target, reducing its armor and resistance by 18 for 4 rounds.',3,'magic'],
 ['Hell’s Gate','Attacks up to three foes within 2 hexes for 1.9× physical damage each and prevents healing for 2 rounds.',2,'physical'],
 ['Regrowth','Regenerates 18% max HP, gains up to 40% attack based on missing health, and deals 1.2× magic damage plus poison.',2,'magic'],
 ['Abyssal Grasp','Deals 1.55× magic damage to up to three foes within 3 hexes, freezes for 1 round and slows for 3.',3,'magic'],
 ['Ember Renewal','Heals the weakest ally for 2.1× ATK and burns a foe within 4 hexes. Revives once per battle with 35% HP.',99,'support'],
 ['Silent Step','Teleports beside a nearby vulnerable foe, deals 2.25× physical damage and bleeds it for 3 rounds.',4,'physical'],
 ['Stormcall','Lightning chains through up to three foes within 4 hexes for 1.7× magic damage each, with a 1-round freeze on the first.',4,'magic'],
 ['Nightwatch','Fires a 2.3× physical precision shot and marks the target for +25% damage taken for 3 rounds.',4,'physical'],
 ['Petrifying Gaze','Deals 1.55× magic damage and freezes the target for 2 rounds; poisons it for 3 rounds.',3,'magic'],
 ['Moonlit Song','Heals the two weakest allies for 1.55× ATK each and removes poison, burn, bleed, fear and curse.',99,'support'],
 ['Gale Cutter','Deals 1.9× physical damage to the target and one other nearby foe, and gains +30% attack speed for 4 rounds.',2,'physical'],
 ['Guiding Light','Grants the two weakest allies 25 mana and shields each for 1.1× ATK for 3 rounds.',99,'support'],
 ['Royal Pounce','Strikes a target up to 3 hexes away for 2.5× physical damage, guaranteed critical hit against a marked foe.',3,'physical'],
 ['Demon’s Roar','Smashes foes within 2 hexes for 1.9× physical damage, fears them and shields itself for 15% max HP.',2,'physical'],
 ['Stoneform','Gains +35 armor and resistance for 4 rounds, shields for 16% max HP and taunts enemies within 2 hexes.',99,'support'],
 ['Trickster’s Hex','Deals 1.65× magic damage to a nearby foe, curses and slows it, and gains +20 dodge for 3 rounds.',2,'magic'],
 ['Tidal Crush','Crushes up to three nearby foes for 2.1× magic damage, slows them and shields itself for 12% max HP.',2,'magic'],
 ['Riddle of Fate','Deals 1.9× magic damage to the enemy with the most mana within 4 hexes, drains 35 mana and curses it.',4,'magic']
];
// Armor, resistance, actions per combat round, crit %, dodge %. Role determines starting profile, species refine it.
const tacticalStats=[
 [30,15,.88,7,4],[8,23,1.08,12,10],[12,9,1.19,17,10],[8,8,1.2,19,12],[16,13,1.02,15,6],[13,19,1.14,12,12],[18,24,.98,7,7],[6,29,1.02,9,10],[32,25,.8,5,4],[8,24,1.08,9,16],[18,24,.94,8,5],[29,24,.85,10,5],[23,20,.91,9,6],[28,28,.82,6,4],[8,25,1.05,14,8],[9,12,1.24,17,15],[15,21,1.0,16,8],[9,14,1.15,23,10],[18,22,.97,10,6],[12,23,1.04,6,9],[16,15,1.12,14,10],[4,20,1.2,5,18],[21,12,1.06,19,8],[30,16,.92,9,5],[38,24,.78,5,3],[10,18,1.18,13,14],[35,28,.76,8,4],[17,28,.92,13,7]
];
const originRules={
 Cryptid:{tiers:[2,3],texts:['+8 dodge','+13 dodge, +8% ATK'],apply:(u,k)=>{u.dodge+=k===2?13:8;if(k===2)u.atk*=1.08}},
 Infernal:{tiers:[1],texts:['+10% ATK while below half health'],apply:(u,k)=>u.infernal=true},
 Spectral:{tiers:[2,3],texts:['+14 resistance','+24 resistance, +6 dodge'],apply:(u,k)=>{u.resist+=k===2?24:14;if(k===2)u.dodge+=6}},
 Fae:{tiers:[2,3],texts:['+12% attack speed','+20% attack speed, +8 starting mana'],apply:(u,k)=>{u.as*=k===2?1.20:1.12;if(k===2)u.energy+=8}},
 Abyssal:{tiers:[2,3],texts:['+12% max HP','+20% max HP, +10 armor'],apply:(u,k)=>{u.max*=k===2?1.20:1.12;if(k===2)u.armor+=10}},
 Yokai:{tiers:[2,3],texts:['+8% ability damage','+16% ability damage, +10 starting mana'],apply:(u,k)=>{u.abilityPower*=k===2?1.16:1.08;if(k===2)u.energy+=10}},
 Anomalous:{tiers:[2],texts:['+10 dodge, +10 starting mana'],apply:u=>{u.dodge+=10;u.energy+=10}},
 Mythic:{tiers:[2,3],texts:['+8% ATK','+14% ATK, +8 resistance'],apply:(u,k)=>{u.atk*=k===2?1.14:1.08;if(k===2)u.resist+=8}},
 Celestial:{tiers:[2],texts:['+15 starting mana, +10% healing done'],apply:u=>{u.energy+=15;u.healPower*=1.1}}
};
const roleRules={
 Guardian:{tiers:[2,3],texts:['+18 armor, +6% max HP','+28 armor, +12% max HP'],apply:(u,k)=>{u.armor+=k===2?28:18;u.max*=k===2?1.12:1.06}},
 Harbinger:{tiers:[2,3],texts:['+10 starting mana','+20 starting mana, +10% ability damage'],apply:(u,k)=>{u.energy+=k===2?20:10;if(k===2)u.abilityPower*=1.1}},
 Stalker:{tiers:[2,3],texts:['+10 crit, 8% basic lifesteal','+16 crit, 14% basic lifesteal'],apply:(u,k)=>{u.crit+=k===2?16:10;u.lifesteal=k===2 ? .14 : .08}},
 Hunter:{tiers:[2,3],texts:['+10% attack speed','+18% attack speed, +8 crit'],apply:(u,k)=>{u.as*=k===2?1.18:1.1;if(k===2)u.crit+=8}},
 Ravager:{tiers:[2,3],texts:['+10% ATK','+18% ATK'],apply:(u,k)=>u.atk*=k===2?1.18:1.1},
 Hexer:{tiers:[2,3],texts:['+1 round on negative effects','+1 effect round, +12% ability damage'],apply:(u,k)=>{u.hex=1;if(k===2)u.abilityPower*=1.12}},
 Mystic:{tiers:[2,3],texts:['+15% healing/shield power','+25% healing/shield power, +10 starting mana'],apply:(u,k)=>{u.healPower*=k===2?1.25:1.15;if(k===2)u.energy+=10}}
};
const STATUS={poison:['Poison','#8ed879'],burn:['Burn','#f5a251'],bleed:['Bleed','#f27582'],freeze:['Freeze','#8ce8fb'],fear:['Fear','#cda5f5'],curse:['Curse','#df8dff'],slow:['Slow','#95b4d5'],mark:['Mark','#ffdf86'],shred:['Sunder','#e38c77'],healblock:['Heal block','#f188aa'],dodge:['Mirage','#9cf2d4'],fury:['Fury','#ffac74'],haste:['Haste','#f8de93'],guard:['Stoneform','#c6c8d0'],taunt:['Taunt','#eec586']};
const TRAPS=[{id:0,name:'Basic binding',cost:0,bonus:()=>0,desc:'Free'},{id:12,name:'Iron snare',cost:25,bonus:(i,w)=>w>=10?18:5,desc:'+18% if weakened; otherwise +5%'},{id:15,name:'Silver seal',cost:30,bonus:()=>15,desc:'+15% any creature'},{id:22,name:'Spirit trap',cost:50,bonus:i=>['Spectral','Fae','Yokai'].includes(D[i].origin)?26:8,desc:'+26% Spectral, Fae or Yokai; otherwise +8%'},{id:30,name:'Arcane seal',cost:70,bonus:()=>30,desc:'+30% any creature'}];
function activeTier(rule,count){return rule.tiers.filter(n=>count>=n).length}
function synergyCounts(list,field){const counts={};for(const u of list){const d=D[u.i];if(d)counts[d[field]]=(counts[d[field]]||0)+1}return counts}
function applySynergies(list){for(const team of [0,1]){const side=list.filter(u=>u.team===team);for(const [field,rules] of [['origin',originRules],['role',roleRules]]){const counts=synergyCounts(side,field);for(const u of side){const rule=rules[D[u.i][field]],tier=rule&&activeTier(rule,counts[D[u.i][field]]);if(tier)rule.apply(u,tier)}}for(const u of side){u.hp=u.max;u.energy=Math.min(100,u.energy)}}}
function synergyPanel(){const list=P.team;const parts=[];for(const [field,rules,label] of [['origin',originRules,'Origins'],['role',roleRules,'Roles']]){const counts=synergyCounts(list,field);const rows=Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([name,n])=>{const rule=rules[name],tier=activeTier(rule,n),next=rule.tiers[tier];return `<div class="synergy-chip ${tier?'active':''}"><b>${name} ${n}${next?`/${next}`:''}</b><small>${tier?rule.texts[tier-1]:'Next: '+rule.texts[0]}${tier&&next?` · Next at ${next}`:''}</small></div>`});parts.push(`<div class="synergy-group"><h4>${label}</h4>${rows.join('')||'<small>No creatures deployed.</small>'}</div>`)}return `<details class="panel synergy-panel" open><summary>Formation synergies <span>${Object.entries(synergyCounts(list,'origin')).filter(([n,v])=>activeTier(originRules[n],v)).length+Object.entries(synergyCounts(list,'role')).filter(([n,v])=>activeTier(roleRules[n],v)).length} active</span></summary><p class="hint">Bonuses affect members of that origin or role and persist for the battle. Stats shown in the Bestiary exclude formation and weather bonuses.</p><div class="synergy-grid">${parts.join('')}</div></details>`}

const regions=[['Hollow Woods',[3,4,5,17,21,0,1,2],4],['Drowned Highlands',[6,7,8,19,25],13],['Veiled Frontier',[10,15,17,24,21],10],['Spirit Isles',[9,20,23,25,19],23],['Forgotten Pantheon',[11,12,14,18,22,27],12],['The Endless Deep',[13,26,8,16,14],26]];
const relics=[['Cursed Fang',100],['Silver Talisman',120],['Witch’s Lantern',140],['Moonstone',130],['Philosopher’s Stone',180]], habitats=[['Woodland Grove',['Cryptid','Fae']],['Spirit Hollow',['Spectral','Yokai','Anomalous']],['Moonlit Lagoon',['Abyssal']],['Ancient Temple',['Mythic','Celestial','Infernal']]];
const today=()=>new Date().toDateString(), fresh=()=>({date:today(),wins:0,captures:0,training:0,claimed:[]});let P={money:150,stage:1,wins:0,owned:{0:{l:1,x:0,m:0,e:-1},1:{l:1,x:0,m:0,e:-1},2:{l:1,x:0,m:0,e:-1}},team:[{i:0,r:4,c:3},{i:1,r:6,c:2},{i:2,r:5,c:4}],pending:null,relics:[],habitats:{},daily:fresh()};try{let p=JSON.parse(localStorage.getItem('cryptarium-beta-standalone'));if(p?.owned&&p.team)P=p}catch{}let storage=true;function save(){try{localStorage.setItem('cryptarium-beta-standalone',JSON.stringify(P))}catch{storage=false}}function daily(){if(P.daily.date!==today())P.daily=fresh()}
const personalities=[['Bold',1,1.12],['Stalwart',1.15,1],['Swift',.95,1.08],['Calm',1.08,1.04],['Wild',.95,1.18]];
const rollTrait=()=>Math.floor(Math.random()*personalities.length);
function blood(o){if(!Number.isInteger(o.trait))o.trait=rollTrait();if(typeof o.anomaly!=='boolean')o.anomaly=false;return o}
P.reserve=P.reserve||{};P.serial=P.serial||0;
function individual(o){blood(o);if(!o.uid)o.uid=++P.serial;if(!o.nick)o.nick='';if(!o.genes)o.genes=[95+Math.floor(Math.random()*11),95+Math.floor(Math.random()*11)];return o}
Object.values(P.owned).forEach(individual);Object.values(P.reserve).flat().forEach(individual);
function addIndividual(i,o){individual(o);if(!P.owned[i])P.owned[i]=o;else (P.reserve[i]||(P.reserve[i]=[])).push(o)}
function roster(){return Object.entries(P.owned).flatMap(([i,o])=>[{i:+i,o},...(P.reserve[i]||[]).map(o=>({i:+i,o}))])}
function activate(i,uid){if(phase==='fight'||P.pending)return;let a=P.reserve[i]||[],k=a.findIndex(o=>o.uid===uid);if(k<0)return;let old=P.owned[i];P.owned[i]=a[k];a[k]=old;changed()}
function renameCreature(uid){let r=roster().find(r=>r.o.uid===uid);if(!r)return;let n=prompt('Creature nickname',r.o.nick||D[r.i].name);if(n!==null){r.o.nick=n.slice(0,24);render()}}
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function rosterPanel(){return '<h2>Individual collection</h2><p>Choose one active individual per species for your battle formation. Reserves retain their own levels, traits and genes.</p><div class="cards">'+roster().map(({i,o})=>'<div class="card"><div class="art">'+portrait(i,o.anomaly)+(o.anomaly?' ✦':'')+'</div><b>'+safe(o.nick||D[i].name)+'</b><p>'+D[i].name+' #'+o.uid+' · Lv.'+o.l+'<br>'+personalities[o.trait][0]+' · HP gene '+o.genes[0]+'% · ATK gene '+o.genes[1]+'%</p>'+btn('Nickname','renameCreature('+o.uid+')')+btn(P.owned[i]===o?'Active':'Activate','activate('+i+','+o.uid+')',P.owned[i]===o||phase==='fight'||!!P.pending)+'</div>').join('')+'</div>'}
P.depth=P.depth||1;P.bestDepth=P.bestDepth||0;P.eggs=P.eggs||[];let endless=false,weather=0;
const climates=[['Clear',null],['Blood Moon','Infernal'],['Spirit Fog','Spectral'],['Storm','Celestial'],['Deep Rain','Abyssal'],['Wild Bloom','Fae']];
function breed(a,b){let r=roster(),x=r.find(v=>v.o.uid===a),y=r.find(v=>v.o.uid===b);if(phase==='fight'||a===b||!x||!y||D[x.i].origin!==D[y.i].origin||P.money<120||P.eggs.length>=3)return;P.money-=120;let mutation=Math.random()<.08;P.eggs.push({i:Math.random()<.5?x.i:y.i,trait:Math.random()<.5?x.o.trait:y.o.trait,genes:[0,1].map(k=>Math.min(125,Math.max(85,Math.round((x.o.genes[k]+y.o.genes[k])/2)+(mutation?8:Math.floor(Math.random()*5)-2)))),mutation,parents:[a,b],anomaly:Math.random()<((x.o.anomaly||y.o.anomaly) ? .1 : .02),ready:Date.now()+60000});render()}
function hatch(k){let e=P.eggs[k];if(!e||Date.now()<e.ready||phase==='fight')return;addIndividual(e.i,{l:1,x:0,m:0,e:-1,trait:e.trait,anomaly:e.anomaly,genes:e.genes,parents:e.parents,mutation:e.mutation});P.eggs.splice(k,1);changed()}
function bloodPanel(){let options=roster().map(({i,o})=>'<option value="'+o.uid+'">'+safe(o.nick||D[i].name)+' #'+o.uid+' · '+D[i].origin+'</option>').join('');return '<div class="panel"><h2>Bloodlines nursery</h2><p>Pair distinct individuals of the same origin for 120 Essence. Offspring inherit genes and personalities. 8% chance of a gene mutation.</p><select id="parentA">'+options+'</select><select id="parentB">'+options+'</select>'+btn('Breed','breed(+$(&quot;parentA&quot;).value,+$(&quot;parentB&quot;).value)',phase==='fight'||P.money<120)+P.eggs.map((e,k)=>'<p>Egg '+(k+1)+' · '+(Date.now()>=e.ready?'Ready':Math.ceil((e.ready-Date.now())/1000)+'s remaining')+' '+btn('Hatch','hatch('+k+')',Date.now()<e.ready||phase==='fight')+'</p>').join('')+btn('Refresh nursery','render()')+'</div>'}
function expedition(){if(phase==='fight'||P.pending)return;endless=true;replay=true;area=(P.depth-1)%regions.length;phase='prep';setup();go('Hunt')}
const $=id=>document.getElementById(id), view=$('view');let tab='Home',phase=P.pending?'win':'prep',selected=0,area=Math.min(5,Math.floor((P.stage-1)/4)),replay=false,units=[],speed=1,timer=null,round=0,logs=[],choice=null,seal=0;const current=()=>Math.min(5,Math.floor((P.stage-1)/4)),cap=()=>Math.min(6,3+Math.floor((P.stage-1)/4)),boss=()=>!replay&&P.stage%4===0;const power=o=>1+(o.l-1)*.12+o.m*.25;function xp(i,n){let o=P.owned[i];o.x+=n;while(o.x>=o.l*100){o.x-=o.l*100;o.l++}}function log(s){logs.unshift(s);logs=logs.slice(0,5);if($('log'))$('log').textContent=logs.join(' · ')}
function card(i,extra=''){let d=D[i],o=P.owned[i];return `<div class="card" style="border-color:${colors[d.rarity]}"><div class="art">${portrait(i,!!o?.anomaly)}</div><b>${d.name}${o?.anomaly?' ✦':''}</b>${o?`<br><small>${personalities[blood(o).trait][0]}</small>`:''}<br><small style="color:${colors[d.rarity]}">${R[d.rarity]}</small><br><small>${d.origin} · ${d.role}</small>${extra}</div>`}function btn(s,fn,disabled=false){return `<button onclick="${fn}" ${disabled?'disabled':''}>${s}</button>`}function go(t){tab=t;if(t!=='Hunt'){cancelAnimationFrame(animFrame);animFrame=0;}render()}function render(){daily();$('stats').textContent=`◈ ${P.money} Essence · ${Object.keys(P.owned).length}/28 collected · Keeper Lv.${1+Math.floor(P.wins/3)}`;$('nav').innerHTML=['Home','World','Hunt','Bestiary','Collection','Sanctuary'].map(t=>btn(t,`go('${t}')`)).join('');if(tab==='Home'){view.innerHTML=`<div class="panel"><h2>Welcome, Keeper</h2><p>Discover what lies beyond the veil.</p><button class="gold" onclick="go('Hunt')">${P.pending?'Resolve capture':'Continue expedition'}</button></div><div class="panel"><h2>Daily quests</h2>${[['wins',3,100],['captures',2,120],['training',2,80]].map(([k,n,v])=>`<p>${k}: ${Math.min(n,P.daily[k])}/${n} · ◈${v} ${btn(P.daily.claimed.includes(k)?'Claimed':'Claim',`quest('${k}',${n},${v})`,P.daily[k]<n||P.daily.claimed.includes(k))}</p>`).join('')}</div><small>${storage?'Local save enabled':'Session only: storage unavailable'}</small>`}else if(tab==='World'){view.innerHTML='<h2>Atlas of the Unseen</h2>'+regions.map((r,i)=>`<div class="panel"><h3>${r[0]}</h3><p>${r[1].filter(j=>P.owned[j]).length}/${r[1].length} native creatures · Boss: ${D[r[2]].name}</p>${btn(P.stage<i*4+1?'Locked':'Explore',`explore(${i})`,P.stage<i*4+1||phase==='fight'||!!P.pending)}</div>`).join('')}else if(tab==='Bestiary'){view.innerHTML='<h2>Bestiary</h2><div class="cards">'+D.map(d=>{let o=P.owned[d.id];return o?card(d.id,`<p>Lv.${o.l} · ${['Emergent','Awakened','Ascendant'][o.m]}</p>${unitStatsHtml(d,o)}<div class="meter"><i style="width:${o.x/(o.l*100)*100}%"></i></div>${btn('Train · ◈40',`train(${d.id})`,P.money<40||phase==='fight')}${o.m<2?btn(o.m?'Ascend · ◈250':'Awaken · ◈100',`manifest(${d.id})`,o.l<(o.m?6:3)||P.money<(o.m?250:100)||phase==='fight'):''}<select ${phase==='fight'?'disabled':''} onchange="equip(${d.id},+this.value)"><option value="-1">No relic</option>${P.relics.map(j=>`<option value="${j}" ${o.e===j?'selected':''}>${relics[j][0]}</option>`).join('')}</select>`):`<div class="card"><div class="art">?</div><b>Undiscovered</b><p>${R[d.rarity]}</p></div>`}).join('')+'</div>'}else if(tab==='Collection'){view.innerHTML=rosterPanel()}else if(tab==='Sanctuary'){view.innerHTML=bloodPanel()+'<h2>Habitats</h2>'+habitats.map((h,j)=>`<div class="panel"><h3>${h[0]}</h3><small>${h[1].join(' · ')}</small><p>${btn(P.habitats[j]?'Collect ◈'+income(j):'Build ◈100',`habitat(${j})`,P.habitats[j]?!income(j):P.money<100)}</p></div>`).join('')+'<h2>Relic forge</h2>'+relics.map((r,j)=>`<div class="panel">${r[0]} ${btn(P.relics.includes(j)?'Owned':'Buy ◈'+r[1],`buy(${j})`,P.relics.includes(j)||P.money<r[1])}</div>`).join('')}else hunt();if(tab==='Home')view.innerHTML+=`<div class="panel"><h2>Endless expeditions</h2><p>Depth ${P.depth} · Record ${P.bestDepth}</p>${btn('Enter the endless veil','expedition()',phase==='fight'||!!P.pending)}</div>`;save()}
function quest(k,n,v){daily();if(P.daily[k]>=n&&!P.daily.claimed.includes(k)){P.daily.claimed.push(k);P.money+=v;render()}}function train(i){if(P.money<40||phase==='fight')return;P.money-=40;xp(i,50);P.daily.training++;changed()}function manifest(i){let o=P.owned[i],c=o.m?250:100;if(phase==='fight'||o.m>=2||o.l<(o.m?6:3)||P.money<c)return;P.money-=c;o.m++;changed()}function equip(i,j){if(phase==='fight'||j!==-1&&!P.relics.includes(j))return;if(j>=0)roster().forEach(({o})=>{if(o.e===j)o.e=-1});P.owned[i].e=j;changed()}function buy(j){if(P.money>=relics[j][1]&&!P.relics.includes(j)){P.money-=relics[j][1];P.relics.push(j);render()}}function income(j){return Math.min(240,Math.max(0,Math.floor((Date.now()-P.habitats[j])/60000))*2*Object.keys(P.owned).filter(i=>habitats[j][1].includes(D[i].origin)).length)}function habitat(j){if(P.habitats[j])P.money+=income(j);else{if(P.money<100)return;P.money-=100}P.habitats[j]=Date.now();render()}function changed(){if(phase==='prep')setup(false);render()}
const cells=Array.from({length:56},(_,i)=>{let r=Math.floor(i/7),c=i%7;return{r,c,x:42+c*67+(r%2)*33.5,y:45+r*49}});function dist(a,b){let r=a.r-b.r,q=a.c-Math.floor(a.r/2)-b.c+Math.floor(b.r/2);return(Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2}function explore(i){if(phase==='fight'||P.pending||P.stage<i*4+1)return;endless=false;area=i;replay=i!==current();phase='prep';setup();go('Hunt')}
function selectUnit(i){selected=i;hunt()}function place(e){if(phase!=='prep')return;let b=$('board').getBoundingClientRect(),x=(e.clientX-b.left)*550/b.width,y=(e.clientY-b.top)*435/b.height,p=cells.reduce((a,c)=>Math.hypot(c.x-x,c.y-y)<Math.hypot(a.x-x,a.y-y)?c:a);if(p.r<4||Math.hypot(p.x-x,p.y-y)>32)return;let old=P.team.find(f=>f.i===selected),occ=P.team.find(f=>f.r===p.r&&f.c===p.c);if(old===occ&&old)P.team=P.team.filter(f=>f!==old);else if(old){if(occ){occ.r=old.r;occ.c=old.c}old.r=p.r;old.c=p.c}else if(occ)occ.i=selected;else if(P.team.length<cap())P.team.push({i:selected,r:p.r,c:p.c});changed()}
// Living Legends: assets and visual-only animation. Creature IDs/save data stay unchanged.
const portraits=[];
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const flying=new Set([1,4,14,16,17,20,22,24,27]);
const floating=new Set([7,10,21]);
const swimming=new Set([6,8,12,13,18,19,26]);
const spriteMotion=i=>flying.has(i)?'winged':floating.has(i)?'floating':swimming.has(i)?'swimming':'grounded';
const spritePath=i=>`assets/living/${String(i).padStart(2,'0')}.webp`;
function portrait(i,variant=false){
  return `<span class="sprite-stage ${variant?'anomaly':''}"><img class="pixel-creature motion-${spriteMotion(i)}" src="${spritePath(i)}" alt="${D[i].name}" width="128" height="128" loading="lazy" decoding="async" style="--delay:${-(i%7)*.29}s"></span>`;
}
function sprite(i){
  if(!portraits[i]){let im=new Image();im.onload=()=>draw(performance.now());im.src=spritePath(i);portraits[i]=im}
  return portraits[i];
}
const ease=t=>1-Math.pow(1-t,3), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const point=u=>cells[u.r*7+u.c];
const fx=[],floaters=[];
let animFrame=0,lastFrame=0;
function motionPoint(u,now){
  let p=point(u), m=u.motion;
  if(!m||reducedMotion.matches)return p;
  let k=ease(clamp((now-m.at)/m.duration,0,1));
  return {x:m.x+(p.x-m.x)*k,y:m.y+(p.y-m.y)*k};
}
function stepVisual(u,r,c){let now=performance.now(),p=motionPoint(u,now);u.motion={x:p.x,y:p.y,at:now,duration:Math.min(310,420/speed)};u.r=r;u.c=c}
function actVisual(u,t,kind){
  const now=performance.now(),a=point(u),b=point(t),duration=Math.max(130,Math.min(360,550/speed));
  u.action={at:now,duration,dx:b.x-a.x,dy:b.y-a.y,kind};
  if(!reducedMotion.matches&&tab==='Hunt'&&(kind==='cast'||D[u.i].range>1)){fx.push({kind:kind==='cast'?'magic':'bolt',x:a.x,y:a.y-7,tx:b.x,ty:b.y-7,at:now,duration:duration+70,color:kind==='cast'?'#cfadee':'#ffdc88'});}
}
function impactVisual(u,kind){u.hit={at:performance.now(),kind};}
function renderFrame(now){
  animFrame=0;
  if(tab!=='Hunt'||!$('board')||document.hidden)return;
  if(now-lastFrame>=30){draw(now);lastFrame=now;}
  if(!reducedMotion.matches)animFrame=requestAnimationFrame(renderFrame);
}
function ensureAnimation(){if(!animFrame&&tab==='Hunt'&&!document.hidden&&!reducedMotion.matches)animFrame=requestAnimationFrame(renderFrame)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(animFrame);animFrame=0}else{draw();ensureAnimation()}});
reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches){cancelAnimationFrame(animFrame);animFrame=0;draw()}else ensureAnimation()});
function draw(now=performance.now()){
  let cv=$('board');if(!cv)return;
  // Keep the existing 550x435 logical geometry while rendering sharply at device scale.
  let dpr=Math.min(2,Math.max(1,window.devicePixelRatio||1)),w=Math.round(550*dpr),h=Math.round(435*dpr);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  let c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingEnabled=false;c.clearRect(0,0,550,435);
  const terrain=[['#45323e','#233e36'],['#3d344b','#29394a'],['#493b32','#34483c'],['#29394d','#20434a'],['#4c3037','#433b2b'],['#37364b','#283e45']][area]||['#45323e','#233e36'];
  for(let p of cells){c.beginPath();for(let j=0;j<6;j++){let a=(j*60-30)*Math.PI/180,x=p.x+29*Math.cos(a),y=p.y+29*Math.sin(a);j?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.fillStyle=terrain[p.r<4?0:1];c.fill();c.strokeStyle='#67766e';c.lineWidth=.7;c.stroke()}
  let moving=!reducedMotion.matches;
  let active=units.filter(u=>u.hp>0).map(u=>({u,p:motionPoint(u,now)})).sort((a,b)=>a.p.y-b.p.y);
  for(let {u,p} of active){
    let x=p.x,y=p.y,t=now/1000+u.i*.71,kind=spriteMotion(u.i),bob=0,sx=1,sy=1,shiftX=0,shiftY=0,angle=0;
    if(moving){
      if(kind==='floating'){bob=Math.sin(t*2.7)*2.8-1;sy=1+Math.sin(t*2.7)*.018;}
      else if(kind==='winged'){bob=Math.sin(t*4.2)*1.65;sx=1+Math.sin(t*4.2)*.045;sy=1-Math.sin(t*4.2)*.022;}
      else if(kind==='swimming'){bob=Math.sin(t*3)*.9;shiftX=Math.sin(t*3)*1.1;angle=Math.sin(t*3)*.022;}
      else{sy=1+Math.sin(t*2.5)*.025;sx=1-Math.sin(t*2.5)*.012;}
      if(u.action){let a=u.action,k=(now-a.at)/a.duration;if(k>=0&&k<1){let len=Math.hypot(a.dx,a.dy)||1,lunge=Math.sin(k*Math.PI)*(a.kind==='cast'?4:D[u.i].range===1?11:4);shiftX+=lunge*a.dx/len;shiftY+=lunge*a.dy/len;angle+=a.dx/len*Math.sin(k*Math.PI)*.07;}}
      if(u.hit&&now-u.hit.at<180&&u.hit.kind==='damage'){shiftX+=Math.sin((now-u.hit.at)/180*Math.PI*4)*1.8*(1-(now-u.hit.at)/180);}
    }
    c.save();c.fillStyle='#10171b99';c.beginPath();c.ellipse(x,y+19,17,4,0,0,Math.PI*2);c.fill();c.restore();
    let im=sprite(u.i);
    if(im.complete&&im.naturalWidth){c.save();c.translate(Math.round(x+shiftX),Math.round(y+19+bob+shiftY));c.rotate(angle);c.scale(sx,sy);if(!u.team&&P.owned[u.i]?.anomaly)c.filter='hue-rotate(125deg) saturate(1.25) drop-shadow(0 0 2px #72e3ef)';c.drawImage(im,-24,-46,48,48);c.restore();}
    else {c.font='22px sans-serif';c.textAlign='center';c.fillText(D[u.i].art,x,y+7);}
    if(moving&&u.hit&&now-u.hit.at<260){let k=(now-u.hit.at)/260;c.save();c.globalAlpha=.7*(1-k);c.strokeStyle=u.hit.kind==='heal'?'#99f7bf':'#ffb080';c.lineWidth=1.5;c.beginPath();c.arc(x,y-7,9+k*15,0,Math.PI*2);c.stroke();c.restore();}
  }
  // Effects sit above creatures but never cover their health indicators.
  for(let j=fx.length-1;j>=0;j--){let f=fx[j],k=(now-f.at)/f.duration;if(k>=1){fx.splice(j,1);continue}if(!moving||k<0)continue;let x=f.x+(f.tx-f.x)*k,y=f.y+(f.ty-f.y)*k-Math.sin(k*Math.PI)*7;c.save();c.strokeStyle=f.color;c.fillStyle=f.color;c.globalAlpha=1-k*.6;if(f.kind==='magic'){c.lineWidth=1.5;c.beginPath();c.arc(f.tx,f.ty,5+k*21,0,Math.PI*2);c.stroke();for(let a=0;a<5;a++){let r=8+k*15,theta=a*2*Math.PI/5+k*2;c.fillRect(f.tx+Math.cos(theta)*r,f.ty+Math.sin(theta)*r,2,2)}}else{c.lineWidth=2;c.beginPath();c.moveTo(x-(f.tx-f.x)*.07,y-(f.ty-f.y)*.07);c.lineTo(x,y);c.stroke();c.fillRect(x-1.5,y-1.5,3,3)}c.restore();}
  for(let j=floaters.length-1;j>=0;j--){let f=floaters[j],k=(now-f.at)/f.duration;if(k>=1){floaters.splice(j,1);continue}if(!moving||k<0)continue;c.save();c.globalAlpha=1-k*.85;c.font='bold 11px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#10151c';c.strokeText(f.label,f.x,f.y-12*k);c.fillStyle=f.color;c.fillText(f.label,f.x,f.y-12*k);c.restore();}
  for(let {u,p} of active){let x=p.x,y=p.y;c.fillStyle='#121820';c.fillRect(x-21,y-34,42,5);c.fillStyle=u.team?'#e88779':'#8ed5a2';c.fillRect(x-21,y-34,42*clamp(u.hp/u.max,0,1),5);c.fillStyle='#88baf0';c.fillRect(x-21,y-28,42*u.energy/100,2);c.textAlign='center';c.font='9px system-ui';c.lineWidth=2;c.strokeStyle='#111820';let name=D[u.i].name;c.strokeText(name,x,y+25,63);c.fillStyle='#eee1c5';c.fillText(name,x,y+25,63);if(u.shield>0){c.fillStyle='#d5e5fa';c.fillRect(x-21,y-35,42*clamp(u.shield/u.max,0,1),1.5)}let keys=Object.keys(u.conditions).filter(k=>status(u,k)).slice(0,5);keys.forEach((k,j)=>{c.fillStyle=STATUS[k][1];c.fillRect(x-keys.length*3+j*6,y+28,4,3)})}
}

// Combat state is ephemeral. All existing persistent creature records still use the same fields.
function combatStats(i,o,team=0,b=false,withWeather=false){
 const d=D[i],base=tacticalStats[i],p=team?[1,1]:personalities[blood(o).trait].slice(1),genes=team?[100,100]:o.genes;
 const scale=power(o)*(team ? .82 : 1)*(b?1.65:1)*(team&&endless?1+P.depth*.12:1);
 return {max:d.hp*scale*(o.e===1?1.25:1)*p[0]*genes[0]/100,atk:d.atk*scale*(o.e===0?1.2:1)*p[1]*genes[1]/100*(withWeather&&climates[weather][1]===d.origin?1.15:1),armor:base[0],resist:base[1],as:base[2]*(!team&&o.trait===2?1.08:1),crit:base[3]+(!team&&o.trait===4?4:0),dodge:base[4],abilityPower:1,healPower:1,lifesteal:0,hex:0};
}
function make(i,r,c,team,b){const o=team?{l:Math.max(1,Math.ceil((replay?area*4+1:P.stage)/3)),m:0,e:-1}:P.owned[i];const stats=combatStats(i,o,team,b,true);return {i,r,c,team,...stats,hp:stats.max,energy:0,e:o.e,m:o.m,revived:false,conditions:{},shield:0,shieldUntil:0,tempo:0,minLiving:1,bound:false,boss:!!b,damageDone:0,healingDone:0,casts:0}}
function unitStatsHtml(d,o){const v=combatStats(d.id,o);return `<div class="combat-stat-grid"><span>HP <b>${Math.round(v.max)}</b></span><span>ATK <b>${Math.round(v.atk)}</b></span><span>Armor <b>${v.armor}</b></span><span>Resist <b>${v.resist}</b></span><span title="Actions per combat round">Speed <b>${v.as.toFixed(2)}</b></span><span>Crit <b>${v.crit}%</b></span><span>Dodge <b>${v.dodge}%</b></span><span>Range <b>${d.range}</b></span></div><div class="signature"><b>${signatures[d.id][0]} · 100 mana</b><small>${signatures[d.id][1]}</small></div>`}
function setup(rollWeather=true){fx.length=0;floaters.length=0;if(rollWeather)weather=Math.floor(Math.random()*climates.length);let a=regions[area][1],k=(P.stage-1)%a.length,ids=Array.from({length:Math.min(cap(),a.length)},(_,j)=>a[(k+j)%a.length]);if(endless)ids=Array.from({length:Math.min(cap(),6)},(_,j)=>(P.depth*7+j*11)%D.length);if(boss())ids=[regions[area][2],...ids.filter(i=>i!==regions[area][2])].slice(0,cap());units=[...P.team.map(f=>make(f.i,f.r,f.c,0,false)),...ids.map((i,k)=>make(i,1+Math.floor(k/3),1+(k%3)*2,1,boss()&&k===0))];applySynergies(units)}
function status(u,key){const v=u.conditions[key];return v&&round<=v.until?v:null}
function value(u,key){return status(u,key)?.val||0}
function condition(u,key,duration,val=1,source=null){if(!u.hp)return;const old=status(u,key),extra=source?.hex&&['poison','burn','bleed','freeze','fear','curse','slow','mark','shred','healblock'].includes(key)?source.hex:0;let v=Math.max(val,old?.val||0);u.conditions[key]={until:Math.max(round+duration+extra,old?.until||0),val:v,applied:old?.applied??round,source:old&&old.val>val?old.source:source};if(['freeze','curse','fear','mark'].includes(key))u.bound=true}
function shield(u,amount,source=u,duration=3){if(!u.hp)return;u.shield=Math.min(u.max*.5,Math.max(u.shield,amount*source.healPower));u.shieldUntil=Math.max(u.shieldUntil,round+duration);impactVisual(u,'heal')}
function mana(u,n){u.energy=clamp(u.energy+n,0,100)}
function effectiveAttack(u){return u.atk*(1+value(u,'fury'))*(1-value(u,'fear'))*(u.infernal&&u.hp/u.max<.5?1.10:1)}
function effectiveSpeed(u){return clamp(u.as*(1+value(u,'haste'))*(1-value(u,'slow')),.4,1.85)}
function floater(u,label,color){if(tab!=='Hunt'||reducedMotion.matches)return;const p=motionPoint(u,performance.now());floaters.push({x:p.x,y:p.y-15,label:String(label),color,at:performance.now(),duration:550});if(floaters.length>48)floaters.shift()}
function hurt(u,n,basic=false,source=null,type='physical',opts={}){
 if(!u.hp||n<=0)return 0;
 if(basic&&!opts.noDodge&&Math.random()*100<clamp(u.dodge+value(u,'dodge'),0,55)){floater(u,'DODGE','#b9d7ea');return 0}
 const stat=type==='magic'?u.resist:u.armor;
 const defense=Math.max(0,stat+value(u,'guard')-value(u,'shred'));
 let critical=opts.critical||basic&&source&&Math.random()*100<clamp(source.crit,0,65);
 let damage=n*(type==='true'?1:100/(100+defense))*(critical?1.5:1)*(1+value(u,'mark'));
 const blocked=Math.min(u.shield,damage);u.shield-=blocked;damage-=blocked;
 const actual=Math.min(u.hp,Math.max(0,damage));u.hp=Math.max(0,u.hp-actual);if(source)source.damageDone+=actual;
 if(actual>0){mana(u,7);impactVisual(u,'damage');floater(u,(critical?'✦ ':'')+Math.max(1,Math.round(actual)),critical?'#ffe09c':'#ff9f98')}else if(blocked>0)floater(u,'BLOCK','#b3d6ff');
 if(u.hp>0)u.minLiving=Math.min(u.minLiving,u.hp/u.max);
 if(!u.hp&&u.i===14&&!u.revived){u.revived=true;u.hp=u.max*.35;u.shield=0;u.conditions={};u.minLiving=Math.min(u.minLiving,.35);log('Phoenix rises from the ashes');floater(u,'REBIRTH','#ffd36d')}
 return actual;
}
function heal(u,n,source=u){if(!u.hp||n<=0||status(u,'healblock'))return 0;const gain=Math.min(u.max-u.hp,n*source.healPower*(1-value(u,'curse')));if(gain>0){u.hp+=gain;source.healingDone+=gain;impactVisual(u,'heal');floater(u,'+'+Math.max(1,Math.round(gain)),'#a0ecb5')}return gain}
function nearby(u,foes,range){return foes.filter(v=>v.hp>0&&dist(u,v)<=range).sort((a,b)=>dist(u,a)-dist(u,b)||a.hp/a.max-b.hp/b.max)}
function lowest(list){return [...list].filter(u=>u.hp>0).sort((a,b)=>a.hp/a.max-b.hp/b.max)}
function free(p){return !units.some(u=>u.hp>0&&u.r===p.r&&u.c===p.c)}
function move(u,t){let q=[{r:u.r,c:u.c,path:[]}],seen=new Set([u.r+','+u.c]);while(q.length){let p=q.shift();if(p.path.length&&dist(p,t)<=D[u.i].range){stepVisual(u,p.path[0].r,p.path[0].c);return true}for(let n of cells.filter(n=>dist(n,p)===1&&free(n))){let k=n.r+','+n.c;if(!seen.has(k)){seen.add(k);q.push({...n,path:[...p.path,n]})}}}return false}
function castAbility(u,foes,allies){
 const id=u.i,def=signatures[id],targets=nearby(u,foes,def[2]),t=targets[0],weak=lowest(allies),n=effectiveAttack(u)*u.abilityPower;
 if(def[3]!=='support'&&!t)return false;
 const hit=(v,m,type=def[3],opts={})=>hurt(v,n*m,false,u,type,opts), st=(v,k,d,p=1)=>condition(v,k,d,p,u), dot=(v,k,d,p)=>st(v,k,d,n*p), sh=(v,p)=>shield(v,p,u);
 u.energy=0;u.casts++;actVisual(u,def[3]==='support'?(id===24?u:weak[0]||u):t,'cast');log(`${D[id].name} · ${def[0]}`);
 switch(id){
 case 0: targets.forEach(v=>{hit(v,2);st(v,'freeze',1)});break;
 case 1: hit(t,1.6);st(t,'mark',3,.25);st(u,'dodge',3,15);break;
 case 2:{const v=lowest(targets)[0],dealt=hit(v,2);dot(v,'bleed',3,.27);heal(u,dealt*.75,u);break}
 case 3: (targets.length===1?[t,t]:targets.slice(0,2)).forEach(v=>{hit(v,1.45);st(v,'slow',2,.20)});break;
 case 4:hit(t,2.2);dot(t,'burn',3,.32);st(u,'fury',3,.25);break;
 case 5:hit(t,1.8);targets.forEach(v=>st(v,'fear',3,.25));break;
 case 6:{const v=targets.at(-1),p=cells.filter(p=>free(p)&&dist(p,u)===1).sort((a,b)=>dist(a,v)-dist(b,v))[0];if(p)stepVisual(v,p.r,p.c);hit(v,1.7);st(v,'freeze',1);break}
 case 7:targets.slice(0,3).forEach(v=>{hit(v,1.25);st(v,'fear',3,.25);st(v,'curse',3,.40)});break;
 case 8:heal(u,u.max*.18);sh(u,u.max*.12);hit(t,1.4);break;
 case 9:sh(weak[0],u.max*.20);st(weak[0],'dodge',3,25);break;
 case 10:hit(t,1.7);st(t,'shred',4,18);break;
 case 11:targets.slice(0,3).forEach(v=>{hit(v,1.9);st(v,'healblock',2)});break;
 case 12:{const f=.40*(1-u.hp/u.max);heal(u,u.max*.18);st(u,'fury',4,f);hit(t,1.2);dot(t,'poison',3,.30);break}
 case 13:targets.slice(0,3).forEach(v=>{hit(v,1.55);st(v,'freeze',1);st(v,'slow',3,.25)});break;
 case 14:heal(weak[0],n*2.1,u);if(t&&dist(u,t)<=4)dot(t,'burn',3,.45);break;
 case 15:{const v=lowest(targets)[0],p=cells.filter(p=>free(p)&&dist(p,v)===1).sort((a,b)=>dist(a,u)-dist(b,u))[0];if(p)stepVisual(u,p.r,p.c);hit(v,2.25);dot(v,'bleed',3,.28);break}
 case 16:targets.slice(0,3).forEach((v,i)=>{hit(v,1.7);if(i===0)st(v,'freeze',1)});break;
 case 17:hit(t,2.3,'physical',{noDodge:true});st(t,'mark',3,.25);break;
 case 18:hit(t,1.55);st(t,'freeze',2);dot(t,'poison',3,.30);break;
 case 19:weak.slice(0,2).forEach(v=>{heal(v,n*1.55,u);for(const k of ['poison','burn','bleed','fear','curse'])delete v.conditions[k]});break;
 case 20:targets.slice(0,2).forEach(v=>hit(v,1.9));st(u,'haste',4,.30);break;
 case 21:weak.sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,2).forEach(v=>{mana(v,25);sh(v,n*1.1)});break;
 case 22:hit(t,2.5,'physical',{critical:!!status(t,'mark')});break;
 case 23:targets.forEach(v=>{hit(v,1.9);st(v,'fear',3,.25)});sh(u,u.max*.15);break;
 case 24:st(u,'guard',4,35);sh(u,u.max*.16);st(u,'taunt',2);break;
 case 25:hit(t,1.65);st(t,'curse',3,.40);st(t,'slow',3,.25);st(u,'dodge',3,20);break;
 case 26:targets.slice(0,3).forEach(v=>{hit(v,2.1);st(v,'slow',3,.25)});sh(u,u.max*.12);break;
 case 27:{const v=[...targets].sort((a,b)=>b.energy-a.energy)[0];hit(v,1.9);mana(v,-35);st(v,'curse',3,.40);break}
 }
 return true;
}
function beginRound(u){if(!u.hp)return;if(round>u.shieldUntil)u.shield=0;for(const k of Object.keys(u.conditions)){const v=u.conditions[k];if(round>v.until){delete u.conditions[k];continue}if(u.hp&&['poison','burn','bleed'].includes(k)&&round>v.applied)hurt(u,v.val,false,v.source,k==='bleed'?'physical':'magic')}
 if(u.hp&&u.e===4)heal(u,u.max*.03);}
function tick(){if(phase!=='fight')return;round++;for(const u of units)beginRound(u);
 // Alternate which side has initiative each round; faster creatures move earlier within each side.
 const ordered=[0,1].map(side=>units.filter(u=>u.team===side).sort((a,b)=>effectiveSpeed(b)-effectiveSpeed(a)));
 const order=[];for(let k=0;k<Math.max(...ordered.map(a=>a.length));k++){for(const side of round%2?[0,1]:[1,0])if(ordered[side][k])order.push(ordered[side][k])}
 for(const u of order){if(!u.hp||status(u,'freeze'))continue;u.tempo=Math.min(2,u.tempo+effectiveSpeed(u));while(u.tempo>=1&&u.hp){u.tempo-=1;const foes=units.filter(v=>v.hp>0&&v.team!==u.team).sort((a,b)=>dist(u,a)-dist(u,b)),allies=units.filter(v=>v.hp>0&&v.team===u.team);if(!foes.length)break;let t=foes.find(v=>status(v,'taunt')&&dist(u,v)<=2)||foes[0];if(u.energy>=100&&castAbility(u,foes,allies))continue;
 if(dist(u,t)<=D[u.i].range){actVisual(u,t,'attack');const type=['Mystic','Hexer','Harbinger'].includes(D[u.i].role)?'magic':'physical',dealt=hurt(t,effectiveAttack(u)*(u.e===3?1.25:1),true,u,type);mana(u,24+(u.e===2?12:0));if(u.lifesteal)heal(u,dealt*u.lifesteal)}else move(u,t);
 }}
 draw();updateCombatHud();let a=units.some(u=>!u.team&&u.hp),b=units.some(u=>u.team&&u.hp);if(!a||!b||round>=150)finish(a&&!b);
}
function start(){if(P.pending||phase==='fight'||!P.team.length)return;if(phase==='loss'){reset();return}phase='fight';round=0;logs=[];for(const u of units)u.tempo=0.5;timer=setInterval(tick,650/speed);render()}
function faster(){speed=speed%3+1;if(phase==='fight'){clearInterval(timer);timer=setInterval(tick,650/speed)}render()}
function reset(){if(P.pending||phase==='fight')return;phase='prep';round=0;logs=[];setup();render()}
function captureInfo(u){return {weakness:u.minLiving<=.20?15:u.minLiving<=.40?10:0,condition:u.bound?5:0}}
function finish(win){clearInterval(timer);if(phase!=='fight')return;phase=win?'win':'loss';if(win){daily();P.wins++;P.daily.wins++;P.money+=65+8*(replay?area*4+1:P.stage)+(boss()?80:0);P.team.forEach(f=>xp(f.i,70));if(endless){P.bestDepth=Math.max(P.bestDepth,P.depth);P.money+=P.depth*20;P.depth++}const enemies=units.filter(u=>u.team);P.pending={ids:[...new Set(enemies.map(u=>u.i))],replay,area,result:null,capture:Object.fromEntries(enemies.map(u=>[u.i,captureInfo(u)]))};choice=P.pending.ids[0];seal=0;save()}render()}

function updateCombatHud(){const el=$('combat-hud');if(!el)return;el.innerHTML=[0,1].map(side=>`<div class="combat-side"><h4>${side?'Wild creatures':'Your formation'}</h4>${units.filter(u=>u.team===side).map(u=>{const st=Object.keys(u.conditions).filter(k=>status(u,k));return `<div class="combat-unit ${u.hp<=0?'defeated':''}"><div class="combat-unit-top"><b>${D[u.i].name}</b><span>${u.hp>0?Math.ceil(u.hp)+'/'+Math.ceil(u.max)+' HP':'Defeated'}</span></div><div class="battle-bars"><i style="width:${100*clamp(u.hp/u.max,0,1)}%"></i></div><div class="battle-bars mana"><i style="width:${u.energy}%"></i></div><small>${u.hp>0?`Mana ${Math.floor(u.energy)}/100${u.shield>0?' · Shield '+Math.ceil(u.shield):''}`:`${Math.round(u.damageDone)} DMG · ${u.casts} casts`}</small>${u.hp>0&&st.length?`<div class="status-chips">${st.map(k=>`<span style="--status:${STATUS[k][1]}">${STATUS[k][0]}</span>`).join('')}</div>`:''}</div>`}).join('')}</div>`).join('');const r=$('battle-round');if(r)r.textContent=phase==='fight'?`Round ${round} · ${speed}×`:`${phase==='prep'?'Preparation':phase==='win'?'Victory':'Defeat'} · ${P.team.length}/${cap()} deployed`}
function hunt(){let shown=P.owned[selected]?selected:+Object.keys(P.owned)[0];if(Number.isInteger(shown))selected=shown;const d=D[selected];if(P.pending){view.innerHTML=`<div class="hunt-heading"><h2>Victory · Capture opportunity</h2></div><div id="reward"></div>${round>0?`<details class="panel combat-details"><summary>Battle recap · ${round} rounds</summary><div class="combat-hud">${[0,1].map(side=>`<div class="combat-side"><h4>${side?'Wild creatures':'Your formation'}</h4>${units.filter(u=>u.team===side).map(u=>`<div class="combat-unit"><b>${D[u.i].name}</b><br><small>${Math.round(u.damageDone)} damage · ${Math.round(u.healingDone)} healing · ${u.casts} casts</small></div>`).join('')}</div>`).join('')}</div></details>`:''}`;cancelAnimationFrame(animFrame);animFrame=0;capture();return;}view.innerHTML=`<div class="hunt-heading"><h2>${endless?'Endless depth '+P.depth:regions[area][0]}</h2><small>${replay?'Explore':'Stage '+P.stage} · ${climates[weather][0]}${boss()?' · Boss':''}</small></div>
 <canvas id="board" width="550" height="435" aria-label="Hex battlefield"></canvas><div class="battle-toolbar"><span id="battle-round"></span><div>${btn(phase==='loss'?'Retry':'Begin hunt','start()',phase==='fight'||!!P.pending||!P.team.length)}${btn(speed+'×','faster()')}</div></div>
 <div id="reward"></div><p id="log" aria-live="polite">${logs.join(' · ')}</p>
 <details class="panel combat-details" ${phase==='fight'?'open':''}><summary>Battle status</summary><div id="combat-hud" class="combat-hud"></div></details>
 ${synergyPanel()}
 ${phase==='prep'?`<div class="panel"><h3>Deploy creatures</h3><small>Choose a creature, then tap a friendly hex. Tap its current hex to remove it.</small><details class="combat-help"><summary>How combat works</summary><p>Basic attacks grant 24 mana; taking damage grants 7. At 100 mana a creature uses its signature ability. Speed is actions per round, armor mitigates physical damage, resistance mitigates magic damage, and basic attacks can crit or be dodged. Freeze prevents actions; fear reduces damage; curse reduces healing.</p></details><div class="row deploy-row">${Object.keys(P.owned).map(i=>`<button class="${+i===selected?'selected':''}" onclick="selectUnit(${i})">${portrait(+i,!!P.owned[i]?.anomaly)} <span>${D[i].name}</span></button>`).join('')}</div>${d&&P.owned[selected]?`<div class="selected-species"><b>${d.name} · ${d.role} · ${d.origin}</b>${unitStatsHtml(d,P.owned[selected])}</div>`:''}${btn('Reset formation preview','reset()')}</div>`:''}`;draw();ensureAnimation();$('board').onpointerdown=place;updateCombatHud();if(P.pending)capture()}
function captureOdds(i,trapId=seal){const p=P.pending,w=p?.capture?.[i]?.weakness||0,c=p?.capture?.[i]?.condition||0,trap=TRAPS.find(t=>t.id===trapId)||TRAPS[0],base=odds[D[i].rarity],extra=trap.bonus(i,w);return {base,w,c,extra,chance:Math.min(95,base+w+c+extra),trap}}
function capture(){const p=P.pending;if(!p)return;if(p.result){$('reward').innerHTML=`<div class="panel capture-result ${p.result}">${Number.isInteger(p.chosen)?`<div class="capture-reveal">${portrait(p.chosen,!!p.anomaly)}</div>`:''}<h2>${p.result==='success'?'Creature bonded!':p.result==='skip'?'Released':'Creature escaped'}</h2>${typeof p.finalChance==='number'?`<small>Binding chance: ${p.finalChance}%</small>`:''}<div>${btn('Continue','next()')}</div></div>`;return}
 if(!p.ids.includes(choice))choice=p.ids.includes(p.selected)?p.selected:p.ids[0];if(!TRAPS.some(t=>t.id===seal&&t.cost<=P.money))seal=0;const c=captureOdds(choice);$('reward').innerHTML=`<div class="panel capture-planner"><h2>Choose one creature to capture</h2><p class="hint">Rarity sets base odds. A creature that survives below 40% HP earns +10%, or below 20% earns +15%. Fear, frost, curse or a mark adds +5%. One attempt per victory (95% maximum).</p><div class="cards capture-cards">${p.ids.map(i=>{const v=captureOdds(i);return `<div class="capture-option ${i===choice?'selected':''}">${card(i,`<div class="capture-odds">${v.chance}%<small>${v.w?`+${v.w} weakened`:''}${v.c?` · +${v.c} controlled`:''}</small></div>${btn(i===choice?'✓ Selected':'Choose',`choose(${i})`)}`)}</div>`}).join('')}</div><div class="capture-breakdown"><div><small>Base · ${R[D[choice].rarity]}</small><b>${c.base}%</b></div><div><small>Weakened</small><b>+${c.w}%</b></div><div><small>Controlled</small><b>+${c.c}%</b></div><div><small>Trap bonus</small><b>+${c.extra}%</b></div></div><div class="capture-total"><span>Capture chance: <b>${c.chance}%</b></span><div class="meter"><i style="width:${c.chance}%"></i></div></div><label for="capture-trap">Binding method</label><select id="capture-trap" onchange="selectTrap(+this.value)">${TRAPS.map(t=>`<option value="${t.id}" ${P.money<t.cost?'disabled':''} ${t.id===seal?'selected':''}>${t.name} · ${t.cost?`◈${t.cost}`:'Free'} · +${t.bonus(choice,c.w)}%</option>`).join('')}</select><small>${c.trap.desc}</small><div class="row">${btn(`Bind · ${c.chance}%${c.trap.cost?' · ◈'+c.trap.cost:''}`,'bindCreature()',P.money<c.trap.cost)}${btn('Release','release()')}</div></div>`}
function choose(i){if(!P.pending||P.pending.result||!P.pending.ids.includes(i))return;choice=i;P.pending.selected=i;save();capture()}
function selectTrap(i){const t=TRAPS.find(t=>t.id===i);if(!P.pending||P.pending.result||!t||P.money<t.cost)return;seal=i;P.pending.trap=i;save();capture()}
function bindCreature(){const p=P.pending;if(!p||p.result||!p.ids.includes(choice))return;const c=captureOdds(choice);if(P.money<c.trap.cost)return;P.money-=c.trap.cost;p.chosen=choice;p.finalChance=c.chance;p.result=Math.random()*100<c.chance?'success':'failure';if(p.result==='success'){daily();P.daily.captures++;p.anomaly=Math.random()<.02;addIndividual(choice,{l:1,x:0,m:0,e:-1,anomaly:p.anomaly})}save();render()}
function release(){if(P.pending&&!P.pending.result){P.pending.chosen=choice;P.pending.result='skip';save();render()}}
function next(){if(!P.pending?.result)return;if(!P.pending.replay)P.stage++;P.pending=null;endless=false;area=current();replay=false;phase='prep';round=0;logs=[];choice=null;seal=0;setup();render()}

if(P.pending){area=P.pending.area;replay=P.pending.replay;choice=P.pending.ids.includes(P.pending.selected)?P.pending.selected:P.pending.ids[0];seal=TRAPS.some(t=>t.id===P.pending.trap)?P.pending.trap:0}setup();render();
