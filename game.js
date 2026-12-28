'use strict';
// v0.34 — revisioned display URLs for repainted artwork. Raw path helpers still
// identify files for preloading, asset caches and regression tests.
const PIXEL_ART_VERSION='034pixel',ENVIRONMENT_ART_VERSION='035hd',INTERFACE_ART_VERSION='036rune';
function pixelArtUrl(path){
 if(/^assets\/(nursery\/eggs|ui)\//.test(path))return path+'?v='+INTERFACE_ART_VERSION;
 if(path.startsWith('assets/care/enclosures/'))return path+'?v=059care';
 if(path.startsWith('assets/habitats/'))return path+'?v=058yards';
 if(/^assets\/arenas\//.test(path)||path==='assets/fabled/wendigo-arena.webp')return path+'?v='+ENVIRONMENT_ART_VERSION;
 const refreshed=/^assets\/(habitats|care|shop|nursery|relics|card-scenes|arenas|arena-props)\//.test(path)||/^assets\/fabled\/wendigo(?:-arena)?\.webp$/.test(path)||/^assets\/hybrids\/(?:36|37|38)-[012]\.webp$/.test(path);
 return refreshed?path+'?v='+PIXEL_ART_VERSION:path;
}

// Explicit sandbox URL: cloned in-memory save, no progression writes.
const FABLED_PREVIEW=/(?:^|[?&])preview=fabled(?:&|$)/.test(window.location?.search||'');
const SHOP_PREVIEW=/(?:^|[?&])preview=shop(?:&|$)/.test(window.location?.search||'')&&!FABLED_PREVIEW;
const WORLD_PREVIEW=/(?:^|[?&])preview=world(?:&|$)/.test(window.location?.search||'')&&!FABLED_PREVIEW&&!SHOP_PREVIEW;
const HABITAT_PREVIEW=/(?:^|[?&])preview=habitats(?:&|$)/.test(window.location?.search||'')&&!FABLED_PREVIEW&&!SHOP_PREVIEW&&!WORLD_PREVIEW;
const CARE_PREVIEW=/(?:^|[?&])preview=care(?:&|$)/.test(window.location?.search||'')&&!FABLED_PREVIEW&&!SHOP_PREVIEW&&!WORLD_PREVIEW&&!HABITAT_PREVIEW;
const NURSERY_PREVIEW=/(?:^|[?&])preview=nursery(?:&|$)/.test(window.location?.search||'')&&!FABLED_PREVIEW&&!SHOP_PREVIEW&&!WORLD_PREVIEW&&!HABITAT_PREVIEW&&!CARE_PREVIEW;
const HYBRID_PREVIEW=/(?:^|[?&])preview=hybrids(?:&|$)/.test(window.location?.search||'')&&!FABLED_PREVIEW&&!SHOP_PREVIEW&&!WORLD_PREVIEW&&!HABITAT_PREVIEW&&!CARE_PREVIEW&&!NURSERY_PREVIEW;
const BIGFOOT_PREVIEW=/(?:^|[?&])preview=bigfoot(?:&|$)/.test(window.location?.search||'')&&!FABLED_PREVIEW&&!SHOP_PREVIEW&&!WORLD_PREVIEW&&!HABITAT_PREVIEW&&!CARE_PREVIEW&&!NURSERY_PREVIEW&&!HYBRID_PREVIEW;
const NEW_ACTOR_PREVIEW=/(?:^|[?&])preview=(?:animations|mothman|chupacabra|jersey-devil|black-shuck|nessie|jackalope|kelpie|banshee|kitsune|flatwoods-monster|cerberus|hydra|kraken|phoenix|nightcrawler|thunderbird|owlman|basilisk|selkie|tengu|will-o-the-wisp|griffin|oni|gargoyle|puca|leviathan|sphinx|wendigo)(?:&|$)/.test(window.location?.search||'')&&!FABLED_PREVIEW&&!SHOP_PREVIEW&&!WORLD_PREVIEW&&!HABITAT_PREVIEW&&!CARE_PREVIEW&&!NURSERY_PREVIEW&&!HYBRID_PREVIEW;
const ACTOR_PREVIEW=BIGFOOT_PREVIEW||NEW_ACTOR_PREVIEW;
const GAME_PREVIEW=FABLED_PREVIEW||SHOP_PREVIEW||WORLD_PREVIEW||HABITAT_PREVIEW||CARE_PREVIEW||NURSERY_PREVIEW||HYBRID_PREVIEW||ACTOR_PREVIEW;
const raw=[['Bigfoot','Cryptid','Guardian',0,'🦍',340,26,1,'slam'],['Mothman','Cryptid','Harbinger',1,'🦋',180,29,3,'omen'],['Chupacabra','Cryptid','Stalker',0,'🐺',210,23,1,'drain'],['Jackalope','Cryptid','Hunter',0,'🐇',170,25,3,'shot'],['Jersey Devil','Infernal','Ravager',1,'🦇',255,32,1,'rage'],['Black Shuck','Spectral','Stalker',1,'🐕',230,30,1,'drain'],['Kelpie','Fae','Hexer',1,'🐎',275,25,2,'pull'],['Banshee','Spectral','Harbinger',2,'👻',185,32,3,'wail'],['Nessie','Abyssal','Guardian',2,'🐉',420,25,1,'heal'],['Kitsune','Yokai','Mystic',2,'🦊',190,22,3,'support'],['Flatwoods Monster','Anomalous','Hexer',2,'👽',250,28,3,'wail'],['Cerberus','Mythic','Guardian',3,'🐺',460,38,1,'slam'],['Hydra','Mythic','Ravager',3,'🐲',390,35,2,'heal'],['Kraken','Abyssal','Hexer',3,'🐙',490,32,2,'wail'],['Phoenix','Celestial','Mystic',3,'🔥',250,34,3,'support'],['Nightcrawler','Anomalous','Stalker',1,'👣',190,27,1,'drain'],['Thunderbird','Celestial','Hunter',3,'🦅',300,40,3,'wail'],['Owlman','Cryptid','Hunter',1,'🦉',200,30,3,'shot'],['Basilisk','Mythic','Hexer',2,'🐍',300,30,2,'pull'],['Selkie','Fae','Mystic',1,'🦭',220,20,3,'support'],['Tengu','Yokai','Ravager',2,'🐦',275,35,1,'rage'],['Will-o’-the-Wisp','Spectral','Mystic',0,'✨',145,18,3,'support'],['Griffin','Mythic','Hunter',2,'🦅',320,34,2,'shot'],['Oni','Yokai','Guardian',2,'👹',390,30,1,'slam'],['Gargoyle','Spectral','Guardian',1,'🗿',350,25,1,'heal'],['Púca','Fae','Stalker',1,'🐈',230,29,1,'drain'],['Leviathan','Abyssal','Guardian',3,'🐋',540,35,1,'slam'],['Sphinx','Mythic','Harbinger',3,'🦁',310,39,3,'omen']];
const D=raw.map(([name,origin,role,rarity,art,hp,atk,range,skill],id)=>({id,name,origin,role,rarity,art,hp,atk,range,skill})), R=['Common','Rare','Epic','Legendary','Fabled'], odds=[85,55,30,12,5], colors=['#b8c9b6','#85b9ef','#c5a0eb','#f3c66e','#f4a8b5'];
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
// Infinite Bloodlines — stable original IDs 0–27, one unordered ID per base pair.
// Registry order must never change. Names/art can be polished without changing IDs.
const BASE_COUNT=28;
const HYBRID_PREFIX=['Sasqua','Omen','Spine','Antler','Hell','Dread','Tide','Wail','Loch','Kitsu','Signal','Gate','Hydra','Abyss','Ember','Noct','Storm','Owl','Crown','Selk','Gale','Wisp','Griff','Oni','Stone','Trick','Levi','Riddle'];
const HYBRID_SUFFIX=['foot','wing','fang','hart','devil','hound','mare','veil','fin','fox','shade','maw','coil','kraken','flame','walker','bolt','owl','crest','seal','tengu','light','claw','ogre','goyle','pooka','serpent','sphinx'];
const HYBRID_ART={
 '0:1':['Mothfoot',0,'A hulking guardian bearing nocturnal wings and the eyes of an omen.'],
 '0:2':['Feralhide',1,'A forest giant with a jagged reptilian hide and a relentless hunger.'],
 '1:2':['Duskdrinker',2,'A winged hunter that stalks the moonlit canopy for prey.'],
 '2:3':['Thornhare',3,'An antlered runner with emerald scales and a wicked spine.'],
 '3:5':['Antlerfang',4,'A shadowy antlered wolf that slips between moonlit trees.'],
 '1:9':['Moonveil',5,'A many-tailed moth-winged fox that weaves illusions and omens.'],
 '0:24':['Stonefoot',6,'A forest guardian clad in living stone, with powerful gargoyle wings.'],
 '12:13':['Abysshydra',7,'Many serpentine heads rise from a roiling crown of deep-sea tentacles.'],
 '9:11':['Hellkitsune',8,'Three fox heads and a fan of flaming tails guard the gates of the spirit realm.'],
 '1:5':['Dreadwing',9,'A spectral hound with moth wings and blood-red prophetic eyes.'],
 '14:16':['Stormfire',10,'A radiant bird that carries both reborn flame and golden thunder.'],
 '6:26':['Abyssmare',11,'A finned sea-horse with a leviathan tail, born beneath the deepest currents.'],
 '0:3':['Sasquahart',12,'A horned forest giant with the agility of a jackalope.'],
 '0:5':['Sasquahound',13,'A massive spectral hound with the strength of the woodland guardian.'],
 '1:4':['Omendevil',14,'A winged harbinger bearing infernal horns and crimson eyes.'],
 '2:5':['Spinehound',15,'A jagged shadow hunter with emerald scales and spectral fur.'],
 '4:7':['Hellveil',16,'A banshee whose infernal wings bring a haunting fire.'],
 '6:8':['Tidefin',17,'A water horse with a serpentine loch-born body.'],
 '7:21':['Waillight',18,'A pale spirit wrapped in a halo of luminous blue flame.'],
 '8:13':['Lochkraken',19,'A long-necked sea beast rising above a tide of purple tentacles.'],
 '9:20':['Kitsutengu',20,'A fox spirit with feathered wings and a wind-cutting mask.'],
 '11:12':['Gatecoil',21,'A many-headed guardian formed from canine heads and serpent coils.'],
 '14:22':['Emberclaw',22,'A golden griffin crowned in the flames of a phoenix.'],
 '18:23':['Crownogre',23,'A horned ogre with a crested basilisk hide and serpentine strength.'],
 '3:25':['Antlerpooka',24,'A black trickster hare crowned in branching antlers and golden eyes.'],
 '4:14':['Hellflame',25,'A horned infernal flyer whose leathery wings bloom into phoenix fire.'],
 '5:24':['Dreadgoyle',26,'A spectral hound armoured in weathered gargoyle stone.'],
 '6:19':['Tideseal',27,'A silver-skinned water horse that swims on seal-like flippers.'],
 '7:9':['Wailfox',28,'A many-tailed fox spirit whose haunting mane trails a banshee wail.'],
 '8:26':['Lochserpent',29,'A loch-born long-necked leviathan with sapphire fins and emerald scales.'],
 '10:15':['Signalwalker',30,'A red-masked hooded visitor moving on impossible pale legs.'],
 '10:16':['Signalbolt',31,'A mysterious golden thunderbird carrying a luminous red signal beneath its hood.'],
 '11:27':['Gatesphinx',32,'A three-headed canine sphinx that guards the riddle of the underworld.'],
 '12:18':['Hydracrest',33,'A multi-headed basilisk hydra with crowned crests and living venom.'],
 '17:20':['Owltengu',34,'A long-nosed red-faced owl warrior with dark tengu feathers.'],
 '22:27':['Griffsphinx',35,'A regal winged lion bearing the sharp eagle features of a griffin.'],
 '1:7':['Omenveil',36,'A moth-winged phantom with prophetic crimson eyes and a banshee’s haunting voice.'],
 '6:18':['Tidecrest',37,'A crowned water horse with emerald basilisk scales, flowing reeds and a venomous serpentine tail.'],
 '9:14':['Kitsuflame',38,'A fox spirit with phoenix wings, luminous feathered tails and the warmth of reborn flame.'],
 '0:10':['Riftback',39,'The shaggy guardian of the woods bears an otherworldly crimson visage. Green light leaks through the plates of its impossible armor.'],
 '2:18':['Venomspine',40,'A crowned reptilian stalker whose jagged spines drip venom. Its gaze alone is said to leave prey rooted to the earth.'],
 '3:21':['Lanternhart',41,'A ghost-lit hare crowned with translucent antlers. Its blue light leads wanderers through the dark, though none can tell where.'],
 '4:20':['Hellgale',42,'A horned, red-faced spirit whose raven feathers merge into infernal wings. Every wingbeat carries the heat of the underworld.'],
 '5:11':['Gravewarden',43,'Three scarlet-eyed spectral hounds share a single body. Their chorus of howls fills the boundary between the living and the dead.'],
 '6:13':['Brinewraith',44,'A kelp-maned aquatic horse whose body descends into the twisting tentacles of a sea monster. It haunts the tides beneath moonlight.'],
 '7:24':['Mournstone',45,'A mournful specter encased in weathered gargoyle stone. Her cries resonate through the carved wings of forgotten cathedrals.'],
 '8:16':['Stormloch',46,'A long-necked lake serpent clothed in golden storm feathers. Thunder rolls across still water when its wings unfurl.'],
 '10:25':['Riftpooka',47,'An enigmatic trickster with a crimson mask and glimmering alien markings. It vanishes into cracks in the world between one heartbeat and the next.'],
 '15:21':['Lumistrider',48,'An uncanny pale walker carries a blue ghost-light where its head should be. It steps silently across the darkest fields.'],
 '17:22':['Moonclaw',49,'A winged lion crowned with the watchful face of an owl. It patrols the night sky, its gold-ringed eyes piercing every shadow.'],
 '19:26':['Pearltide',50,'A silver seal spirit with the winding body and sapphire scales of a leviathan. Pearlescent fins shimmer as it swims beneath ancient ocean currents.']
};
// Keep the most recent illustrated wave discoverable without revealing locked names.
const LATEST_HYBRID_ART_START=39;
const latestHybridArt=d=>Number.isInteger(d?.artIndex)&&d.artIndex>=LATEST_HYBRID_ART_START;
const hybridPairs=new Map(), hybridSpecies=[];
const pairKey=(a,b)=>[Math.min(a,b),Math.max(a,b)].join(':');
const hybridId=(a,b)=>a===b?a:hybridPairs.get(pairKey(a,b))?.id;
const isHybrid=i=>Number.isInteger(i)&&i>=BASE_COUNT&&i<BASE_COUNT+BASE_COUNT*(BASE_COUNT-1)/2;
const originsOf=d=>d?.origins||[d?.origin];
const originLabel=d=>originsOf(d).join(' / ');
for(let a=0;a<BASE_COUNT;a++)for(let b=a+1;b<BASE_COUNT;b++){
 const left=D[a],right=D[b],key=pairKey(a,b),art=HYBRID_ART[key],id=D.length;
 // Balanced averages; dual-origin versatility is the benefit, not inflated base power.
 const name=art?.[0]||HYBRID_PREFIX[a]+HYBRID_SUFFIX[b];
 const origins=[...new Set([left.origin,right.origin])],role=left.rarity>=right.rarity?left.role:right.role;
 const d={id,name,origin:origins[0],origins,role,rarity:Math.max(1,left.rarity,right.rarity),art:left.art,hp:Math.round((left.hp+right.hp)*.48),atk:Math.round((left.atk+right.atk)*.48),range:Math.max(1,Math.round((left.range+right.range)/2)),skill:'fusion',parents:[a,b],artIndex:art?.[1]??null,lore:art?.[2]||'A bloodline combining '+left.name+' and '+right.name+'; inherits the strengths of both lineages.'};
 D.push(d);hybridPairs.set(key,d);hybridSpecies.push(d);
 const sa=tacticalStats[a],sb=tacticalStats[b];tacticalStats.push(sa.map((v,k)=>k===2?Math.round((v+sb[k])*50)/100:Math.round((v+sb[k])/2)));
 signatures.push([name+' · Twin Legacy','Alternates '+signatures[a][0]+' and '+signatures[b][0]+' when a target is in range. '+left.name+' / '+right.name+' bloodline.',Math.max(signatures[a][2],signatures[b][2]),'fusion']);
}
const HYBRID_COUNT=hybridSpecies.length;
// Fabled IDs are appended, never inserted among the 28 originals or 378 bloodlines.
const WENDIGO_ID=BASE_COUNT+HYBRID_COUNT,FABLED_RATE=.0005;
const WENDIGO_LORE="Deep within the Hollow Woods, where even the bravest explorers dare not wander, an insatiable presence lurks. Those who hear its cries rarely return to tell the tale.";
D.push({id:WENDIGO_ID,name:'The Wendigo',title:'THE ETERNAL HUNGER',origin:'Cryptid',role:'Ravager',rarity:4,art:'☠',hp:1050,atk:86,range:1,skill:'hunger',lore:WENDIGO_LORE,fabled:true});
tacticalStats.push([46,40,.90,14,6]);
signatures.push(['Ravenous Maw','Claws up to two foes within two hexes for 1.8× physical damage, fears them for 3 rounds and restores 25% of the damage dealt.',2,'physical']);
const isFabled=i=>!!D[i]?.fabled;
const fabledCount=()=>discoveredIds().filter(isFabled).length;
const slotCost=i=>isFabled(i)?2:1;
const teamSlots=(list=P.team)=>list.reduce((n,f)=>n+slotCost(f.i),0);
const fabledPassive='Every combat round while alive, opponents lose 4 armor and resistance, stacking up to 40. The accumulated penalties last until the battle ends.';
function hybridArtReady(i){return isHybrid(i)&&D[i].artIndex!==null}
function discoveredIds(){return [...new Set([...Object.keys(P.owned).map(Number),...(P.releasedSpecies||[])])].filter(i=>Number.isInteger(i)&&!!D[i])}
function hasDiscovered(i){return !!P.owned[i]||(P.releasedSpecies||[]).includes(i)}
function hybridCount(){return discoveredIds().filter(isHybrid).length}
function speciesCount(){return discoveredIds().filter(i=>i<BASE_COUNT).length}
function lineageLabel(d){return d.parents?d.parents.map(i=>D[i].name).join(' × '):''}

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
const STATUS={dread:['Stalking Dread','#e5a4b7'],poison:['Poison','#8ed879'],burn:['Burn','#f5a251'],bleed:['Bleed','#f27582'],freeze:['Freeze','#8ce8fb'],fear:['Fear','#cda5f5'],curse:['Curse','#df8dff'],slow:['Slow','#95b4d5'],mark:['Mark','#ffdf86'],shred:['Sunder','#e38c77'],healblock:['Heal block','#f188aa'],dodge:['Mirage','#9cf2d4'],fury:['Fury','#ffac74'],haste:['Haste','#f8de93'],guard:['Stoneform','#c6c8d0'],taunt:['Taunt','#eec586']};
const TRAPS=[
 {id:0,name:'Basic binding',icon:'basic',tier:'Basic',color:'#b8ad94',cost:0,bonus:()=>0,desc:'Unlimited free binding',lore:"Braided by wandering keepers, this humble rope is threaded through a charm that tethers the unseen."},
 {id:12,name:'Iron snare',icon:'iron',tier:'Common',color:'#aaaebc',cost:25,bonus:(i,w)=>w>=10?18:5,desc:'+18% if weakened; otherwise +5%',lore:"Forged at a forgotten crossroads, its iron teeth hold fast when even the fiercest beast begins to falter."},
 {id:15,name:'Silver seal',icon:'silver',tier:'Rare',color:'#a6d5ff',cost:30,bonus:()=>15,desc:'+15% any creature',lore:"Struck beneath a full moon, this silver ward bends flesh and spirit alike to the keeper's call."},
 {id:22,name:'Spirit trap',icon:'spirit',tier:'Epic',color:'#87eddf',cost:50,bonus:i=>['Spectral','Fae','Yokai'].includes(D[i].origin)?26:8,desc:'+26% Spectral, Fae or Yokai; otherwise +8%',lore:"A witchglass lantern shelters a whispering flame that beckons wandering souls from beyond the veil."},
 {id:30,name:'Arcane seal',icon:'arcane',tier:'Legendary',color:'#d8a2ff',cost:70,bonus:()=>30,desc:'+30% any creature',lore:"Inscribed with forbidden runes from a lost grimoire, its circle closes around even the most formidable prey."},
 {id:100,name:'Eternal covenant',icon:'eternal',tier:'Celestial',color:'#ffda8a',cost:0,shards:50,guaranteed:true,bonus:()=>0,desc:'100% guaranteed capture, even Fabled',lore:"A star-forged prism seals an ancient oath. Not even the Fabled can break its celestial covenant."}
];
function activeTier(rule,count){return rule.tiers.filter(n=>count>=n).length}
function synergyCounts(list,field){const counts={};for(const u of list){const d=D[u.i];if(d)for(const k of field==='origin'?originsOf(d):[d[field]])counts[k]=(counts[k]||0)+1}return counts}
function applySynergies(list){for(const team of [0,1]){const side=list.filter(u=>u.team===team);for(const [field,rules] of [['origin',originRules],['role',roleRules]]){const counts=synergyCounts(side,field);for(const u of side){for(const key of field==='origin'?originsOf(D[u.i]):[D[u.i][field]]){const rule=rules[key],tier=rule&&activeTier(rule,counts[key]);if(tier)rule.apply(u,tier)}}}for(const u of side){u.hp=u.max;u.energy=Math.min(100,u.energy)}}}
function synergyPanel(){const list=P.team;const parts=[];for(const [field,rules,label] of [['origin',originRules,'Origins'],['role',roleRules,'Roles']]){const counts=synergyCounts(list,field);const rows=Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([name,n])=>{const rule=rules[name],tier=activeTier(rule,n),next=rule.tiers[tier];return `<div class="synergy-chip ${tier?'active':''}"><b>${name} ${n}${next?`/${next}`:''}</b><small>${tier?rule.texts[tier-1]:'Next: '+rule.texts[0]}${tier&&next?` · Next at ${next}`:''}</small></div>`});parts.push(`<div class="synergy-group"><h4>${label}</h4>${rows.join('')||'<small>No creatures deployed.</small>'}</div>`)}return `<details class="panel synergy-panel" open><summary>Formation synergies <span>${Object.entries(synergyCounts(list,'origin')).filter(([n,v])=>activeTier(originRules[n],v)).length+Object.entries(synergyCounts(list,'role')).filter(([n,v])=>activeTier(roleRules[n],v)).length} active</span></summary><p class="hint">Bonuses affect members of that origin or role and persist for the battle. Stats shown in the Bestiary exclude formation and weather bonuses.</p><div class="synergy-grid">${parts.join('')}</div></details>`}

// Small battlefield glyphs are a read-only view of the actual formation bonuses.
const SYNERGY_GLYPHS={
 Cryptid:['🐾','#a8d5a5'],Infernal:['♨','#ffad83'],Spectral:['☾','#c6b4ea'],Fae:['✿','#b6e8b5'],Abyssal:['≈','#8bdbec'],Yokai:['✧','#e8a6b8'],Anomalous:['◈','#91e6df'],Mythic:['♜','#e0c393'],Celestial:['☀','#f3de9c'],
 Guardian:['⬟','#b9d4e9'],Harbinger:['✷','#c4acef'],Stalker:['⌁','#bbdea7'],Hunter:['◎','#c0da9d'],Ravager:['⚔','#edab8e'],Hexer:['✦','#e0b8e6'],Mystic:['✚','#a6e0ce']
};
let fieldSynergyOpen=null;
function activeTeamSynergies(){
 const list=[];
 for(const [field,rules] of [['origin',originRules],['role',roleRules]]){
  const counts=synergyCounts(P.team,field);
  for(const [name,rule] of Object.entries(rules)){
   const count=counts[name]||0,tier=activeTier(rule,count);if(!tier)continue;
   list.push({key:field+'-'+name,field,name,count,tier,threshold:rule.tiers[tier-1],bonus:rule.texts[tier-1],next:rule.tiers[tier]||null});
  }
 }
 return list;
}
function fieldSynergyMarkup(){
 const list=activeTeamSynergies(),open=list.find(v=>v.key===fieldSynergyOpen);
 if(!open)fieldSynergyOpen=null;
 if(!list.length)return '';
 return `<div class="field-synergy-icons" role="group" aria-label="Active team synergies">${list.map(v=>{const [glyph,color]=SYNERGY_GLYPHS[v.name];return `<button type="button" id="synergy-btn-${v.key}" class="field-synergy-btn ${open?.key===v.key?'is-open':''}" style="--synergy-color:${color}" aria-label="${v.name} synergy, tier ${v.tier}, ${v.count} members" aria-expanded="${open?.key===v.key}" aria-controls="field-synergy-detail" onclick="toggleFieldSynergy('${v.key}')"><span class="synergy-glyph" aria-hidden="true">${glyph}</span><span class="synergy-tier" aria-hidden="true">${v.tier}</span></button>`}).join('')}</div><div id="field-synergy-detail" ${open?'':'hidden'}>${open?`<div class="field-synergy-card" role="region" aria-label="${open.name} synergy bonus" style="--synergy-color:${SYNERGY_GLYPHS[open.name][1]}"><div class="field-synergy-title"><b><span aria-hidden="true">${SYNERGY_GLYPHS[open.name][0]}</span> ${open.name}</b><button type="button" aria-label="Close synergy details" onclick="closeFieldSynergy()">×</button></div><small>${open.field==='origin'?'Origin':'Role'} · Tier ${open.tier} · ${open.count} members</small><p>${open.bonus}</p><small>Applies to ${open.name} members for the battle.${open.next?' Next tier at '+open.next+' members.':''}</small></div>`:''}</div>`
}
function refreshFieldSynergies(){if(tab!=='Hunt')return;const el=$('field-synergies');if(el)el.innerHTML=fieldSynergyMarkup()}
function toggleFieldSynergy(key){
 if(tab!=='Hunt'||P.pending||!activeTeamSynergies().some(v=>v.key===key))return;
 fieldSynergyOpen=fieldSynergyOpen===key?null:key;refreshFieldSynergies();$('synergy-btn-'+key)?.focus?.({preventScroll:true});
}
function closeFieldSynergy(){const key=fieldSynergyOpen;fieldSynergyOpen=null;refreshFieldSynergies();if(key)$('synergy-btn-'+key)?.focus?.({preventScroll:true})}

const regions=[['Hollow Woods',[3,4,5,17,21,0,1,2],4],['Drowned Highlands',[6,7,8,19,25],13],['Veiled Frontier',[10,15,17,24,21],10],['Spirit Isles',[9,20,23,25,19],23],['Forgotten Pantheon',[11,12,14,18,22,27],12],['The Endless Deep',[13,26,8,16,14],26]];
// Uncharted Realms — optional three-leg expeditions. Campaign stage and creature IDs are unchanged.
const BIOMES=[
 {mood:'Moonlit forest',intro:'Follow hoofprints between ancient trees and abandoned shrines.',weather:[0,2,5,1],trail:'Mossbound Path',elite:'Witchlight Crossing',shrine:'The Hollow Lantern',deep:'Bracken Ravine',hard:'Bloodmoon Trail',secret:'The Lantern Grove',hidden:[25,21,1],lore:'A pale flame marks the doorway of a grove untouched by daylight.',bossTitle:'The Thornbound Devil',affix:'Thornfire — every fourth round burns its nearest enemy.',relic:0},
 {mood:'Mist and drowned stone',intro:'Explore flooded causeways, silent lochs and ruins lost beneath the water.',weather:[0,4,4,2],trail:'Reedbank Crossing',elite:'Flooded Causeway',shrine:'The Sunken Bell',deep:'Lochside Ruins',hard:'Blackwater Channel',secret:'The Sealkeeper’s Grotto',hidden:[19,26,6],lore:'The submerged bell reveals a passage through a wall of falling water.',bossTitle:'The Drowned Kraken',affix:'Undertow — every fourth round slows its nearest enemies.',relic:1},
 {mood:'Unnatural twilight',intro:'Trace impossible lights and distorted silhouettes beyond the standing stones.',weather:[0,2,3,1],trail:'Broken Signal Road',elite:'Redstone Barrens',shrine:'The Listening Stone',deep:'Hushed Observatory',hard:'The Red Threshold',secret:'The Silent Frequency',hidden:[15,10,1],lore:'A strange pulse resolves into a pattern only visible between flashes.',bossTitle:'The Red Signal',affix:'Signal Jam — every fourth round drains mana from nearby enemies.',relic:2},
 {mood:'Moonlit shrines',intro:'Travel across mist-shrouded islands and spirit-haunted mountain trails.',weather:[0,2,3,5],trail:'Cedar Pilgrimage',elite:'Stormgate Bridge',shrine:'The Spirit Offering',deep:'Moonstone Shrine',hard:'Torii of Trials',secret:'The Nine Lanterns',hidden:[9,20,14],lore:'Nine flames reveal the shrine hidden in the mist.',bossTitle:'The Crimson Oni',affix:'Wrath — below half health, it gains an enduring attack bonus.',relic:3},
 {mood:'Ruins of forgotten gods',intro:'Cross crumbling temples and buried chambers where mythic creatures still dwell.',weather:[0,1,3,5],trail:'Twilight Colonnade',elite:'Ashen Procession',shrine:'The Broken Oracle',deep:'Hall of Kings',hard:'The Serpent’s Stair',secret:'The Oracle Vault',hidden:[27,11,22],lore:'An answered riddle opens a sealed stair beneath the temple.',bossTitle:'The Eternal Hydra',affix:'Regrowth — every fourth round restores a portion of its health.',relic:4},
 {mood:'The abyssal frontier',intro:'Descend into impossible waters and explore the remains of a drowned civilization.',weather:[4,4,3,2],trail:'Luminous Reef',elite:'The Pressure Gate',shrine:'The Abyssal Beacon',deep:'Trench of Echoes',hard:'The Crushing Dark',secret:'The Forgotten Trench',hidden:[26,13,12],lore:'A blue beacon flickers in a trench where ancient leviathans sleep.',bossTitle:'Heart of the Abyss',affix:'Abyssal Pressure — every fourth round summons a protective shield.',relic:4}
];
// v0.29 — persistent field journals. Reading the atlas never creates save fields.
const FIELD_RANKS=[
 {xp:0,name:'Uncharted',essence:0,shards:0},
 {xp:40,name:'Trailfinder',essence:50,shards:0},
 {xp:120,name:'Pathwarden',essence:90,shards:0},
 {xp:260,name:'Wayfarer',essence:150,shards:1},
 {xp:460,name:'Veil Sentinel',essence:220,shards:0},
 {xp:720,name:'Realm Sage',essence:350,shards:2}
];
const FIELD_CLUE_COST=3,FIELD_CLUE_CAP=9;
const FIELD_PHENOMENA=[
 {name:'Crimson Canopy',weather:1,glyph:'☾',lore:'A blood-red moon hangs over the treetops. Strange eyes shine between the trunks.',relic:5},
 {name:'The Drowned Surge',weather:4,glyph:'≈',lore:'Floodwater recedes to reveal ancient stones and the creatures that hid beneath them.',relic:6},
 {name:'The Red Signal',weather:3,glyph:'✷',lore:'An impossible pulse echoes through the sky, drawing visitors out of the twilight.',relic:2},
 {name:'Lantern Bloom',weather:5,glyph:'✿',lore:'Spirit lanterns drift along the island paths, inviting elusive spirits into the open.',relic:3},
 {name:'Oracle’s Eclipse',weather:2,glyph:'♜',lore:'The abandoned temples fill with silvery mist, and their ancient guardians awaken.',relic:4},
 {name:'Abyssal Tempest',weather:4,glyph:'✦',lore:'A vast disturbance below the waves brings strange lights and immense shadows to the surface.',relic:8}
];
const FIELD_LORE=[
 'The woodland giant leaves deep impressions beneath moss-covered roots; its protective nature is fierce.',
 'The silent wings of this nocturnal herald carry it between distant lights and abandoned crossings.',
 'Jagged spines and a hungry silhouette mark this patient hunter of the forest edge.',
 'Branching antlers flash between brambles as this quick woodland trickster bounds away.',
 'Featherless wings and curling horns announce an infernal creature drawn to dark woodland paths.',
 'A shadow hound with burning eyes is said to guard the lonely roads between worlds.',
 'The water horse drapes itself in dripping reeds, luring the unwary toward still water.',
 'A sorrowful cry drifts through the mist before the pale apparition reveals herself.',
 'Long-necked shapes break the loch’s glassy surface when the water falls perfectly still.',
 'The fox spirit leaves ghostly lights in its wake; its many tails weave illusions.',
 'A red glow beneath an angular hood is often the only sign of this strange visitor.',
 'Three vigilant heads watch the threshold; none accepts the same offering twice.',
 'The many-headed serpent recovers with astonishing vigor even from a grievous wound.',
 'Towering tentacles rise from black water long before the immense creature surfaces.',
 'A fiery plume announces the reborn bird, whose ashes seem never to cool.',
 'Unnaturally long legs carry this quiet stranger across the frontier under cover of darkness.',
 'Golden wings flash at the heart of storms; its call echoes with distant thunder.',
 'Large eyes watch the paths below from a silhouette that blends into the canopy.',
 'A crowned reptile stalks the forgotten ruins; its warning hiss is unmistakable.',
 'A silvery seal slips between the coastal rocks, leaving delicate traces of magic behind.',
 'A masked winged spirit rides the winds near mountain shrines.',
 'A small spectral flame wanders where old trails fade into the dark.',
 'Eagle feathers gleam above the powerful lion body of this temple guardian.',
 'The crimson guardian’s horns and immense strength make its approach impossible to mistake.',
 'Stone feathers and weathered claws conceal a living guardian among ruined masonry.',
 'This golden-eyed trickster changes its shape to lead travelers away from familiar paths.',
 'An immense serpent glides beneath the lightless sea, its fins stirring ancient currents.',
 'A regal lion-like guardian watches old sanctuaries, waiting for a worthy riddle.'
];
const FIELD_OBJECTIVES=[
 {key:'sightings',goal:3,name:'Observe in 3 victorious hunts',essence:25,shards:0},
 {key:'captures',goal:2,name:'Successfully bind 2 specimens',essence:40,shards:0},
 {key:'rare',goal:1,name:'Capture a variant or anomaly',essence:65,shards:1}
];
let fieldRegion=null,fieldStudyOpen=null;
const validFieldRegion=i=>Number.isInteger(i)&&i>=0&&i<regions.length;
const unlockedFieldRegion=i=>validFieldRegion(i)&&P.stage>=i*4+1;
const fieldState=()=>P.fieldNotes??={serial:0,regions:{},research:{},active:null};
const fieldRecord=i=>P.fieldNotes?.regions?.[i]||{xp:0,clues:0,claimed:[]};
const fieldStudy=i=>P.fieldNotes?.research?.[i]||{sightings:0,captures:0,rare:0,claimed:[]};
function writeFieldRegion(i){const s=fieldState();s.regions??={};return s.regions[i]??={xp:0,clues:0,claimed:[]}}
function writeFieldStudy(i){const s=fieldState();s.research??={};return s.research[i]??={sightings:0,captures:0,rare:0,claimed:[]}}
const fieldRank=i=>FIELD_RANKS.reduce((n,r,k)=>fieldRecord(i).xp>=r.xp?k:n,0);
const fieldEncounter=()=>P.fieldNotes?.active||null;
const fieldBusy=()=>phase==='fight'||!!P.pending||!!realmActive()||!!fabledEvent()||!!fieldEncounter();
const fieldRankBonus=i=>fieldRank(i);
function fieldCaptureBonus(i,p=P.pending){
 if(!p||p.fabled||p.report?.endless||isFabled(i)||!validFieldRegion(p.area)||!regions[p.area][1].includes(i))return 0;
 return fieldRankBonus(p.area);
}
function fieldStudyCount(i){const rec=fieldStudy(i);return FIELD_OBJECTIVES.filter(v=>(rec[v.key]||0)>=v.goal).length}
function fieldResearchDone(){return Array.from({length:BASE_COUNT},(_,i)=>fieldStudyCount(i)).filter(v=>v===FIELD_OBJECTIVES.length).length}
function fieldResearchClaims(){return Array.from({length:BASE_COUNT},(_,i)=>fieldStudy(i).claimed?.length||0).reduce((a,b)=>a+b,0)}
function featuredFieldRegion(now=new Date()){
 if(WORLD_PREVIEW)return 0;
 const open=regions.map((_,i)=>i).filter(unlockedFieldRegion);
 return open[realmHash('field-phenomenon-v029',shopDay(now))%open.length]??0;
}
function fieldPhenomenon(i,now=new Date()){
 const day=shopDay(now),active=featuredFieldRegion(now)===i,spent=!!P.fieldNotes?.lastEventDay&&P.fieldNotes.lastEventDay>=day;
 return {...FIELD_PHENOMENA[i],day,active,spent,available:active&&!spent&&unlockedFieldRegion(i)};
}
function openFieldRegion(i){if(!unlockedFieldRegion(i)||fabledEvent()||realmActive()||fieldEncounter())return false;fieldRegion=i;fieldStudyOpen=null;go('World');window.scrollTo?.({top:0,behavior:'instant'});return true}
function closeFieldRegion(){fieldRegion=null;render();window.scrollTo?.({top:0,behavior:'instant'})}
function startFieldEncounter(i,kind,target){
 if(!unlockedFieldRegion(i)||fieldBusy()||!['track','phenomenon'].includes(kind))return false;
 const native=regions[i][1],rec=fieldRecord(i),event=fieldPhenomenon(i);
 if(kind==='track'&&(!Number.isInteger(target)||!native.includes(target)||rec.clues<FIELD_CLUE_COST))return false;
 if(kind==='phenomenon'&&!event.available)return false;
 const s=fieldState(),serial=(Number(s.serial)||0)+1,seed=realmHash('living-world',i,kind,serial,kind==='phenomenon'?event.day:target,P.stage);
 s.serial=serial;
 const pool=realmShuffle(native,seed),count=Math.min(cap(),pool.length);
 if(kind==='phenomenon')target=[...pool].sort((a,b)=>D[b].rarity-D[a].rarity)[0];
 const ids=[target,...pool.filter(v=>v!==target)].slice(0,count);
 const weatherId=kind==='phenomenon'?event.weather:BIOMES[i].weather[seed%BIOMES[i].weather.length];
 if(kind==='track')writeFieldRegion(i).clues-=FIELD_CLUE_COST;else s.lastEventDay=event.day;
 s.active={id:serial,region:i,kind,target,seed,ids,weather:weatherId,day:kind==='phenomenon'?event.day:null};
 endless=false;replay=true;area=i;phase='prep';delete P.defeatReport;round=0;logs=[];save();setup();go('Hunt');return true;
}
function resumeFieldEncounter(){if(!fieldEncounter())return false;go('Hunt');return true}
function abandonFieldEncounter(){
 if(!fieldEncounter()||fabledEvent()||P.pending||phase==='fight')return false;
 if(typeof window.confirm==='function'&&!window.confirm('Abandon this field hunt? Spent clues or today’s phenomenon entry will not be refunded.'))return false;
 fieldState().active=null;endless=false;replay=false;area=current();phase='prep';delete P.defeatReport;round=0;logs=[];fieldRegion=null;save();setup();go('World');return true;
}
function fieldWildVariant(i,r,c){
 const e=fieldEncounter();if(!e||fabledEvent()||realmActive())return null;
 let h=realmHash('field-variant',e.seed,i,r,c);h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);const n=((h^(h>>>16))>>>0)/4294967296;
 // Existing roll thresholds: events raise the combined 5% variant probability to 12.5%.
 return rollVariant(e.kind==='phenomenon'?n*.4:n);
}
function fieldVictoryRecord(report,enemies){
 if(report.fabled||report.endless||!validFieldRegion(report.area))return null;
 const i=report.area,record=writeFieldRegion(i),before=fieldRank(i),e=fieldEncounter(),enc=realmEncounter();
 const gained=e?.kind==='phenomenon'?12:e?.kind==='track'?10:enc?.kind==='boss'||report.boss?14:enc?.kind==='elite'||enc?.kind==='secret'?10:8;
 const oldXp=record.xp||0;record.xp=Math.min(FIELD_RANKS.at(-1).xp,oldXp+gained);
 // Tracking and special phenomena never generate their own entry currency.
 const oldClues=record.clues||0;if(!e)record.clues=Math.min(FIELD_CLUE_CAP,oldClues+1);
 const seen=[...new Set(enemies.map(u=>u.i))].filter(j=>Number.isInteger(j)&&j>=0&&j<BASE_COUNT);let studies=0;
 for(const j of seen){const rec=writeFieldStudy(j);if((rec.sightings||0)<FIELD_OBJECTIVES[0].goal){rec.sightings=(rec.sightings||0)+1;studies++}}
 return {xp:record.xp-oldXp,clues:(record.clues||0)-oldClues,clueText:['Fresh tracks in the moss','A waterlogged trail','A strange signal','Spirit lantern traces','Ancient markings','A wake in the deep'][i],studies,rank:fieldRank(i),rankUp:fieldRank(i)>before,kind:e?.kind||'normal'};
}
function fieldCaptureRecord(p,specimen){
 if(!p||p.fabled||p.report?.endless||!validFieldRegion(p.area)||!Number.isInteger(p.chosen)||p.chosen<0||p.chosen>=BASE_COUNT)return null;
 const record=writeFieldRegion(p.area),before=fieldRank(p.area),prior=record.xp||0;record.xp=Math.min(FIELD_RANKS.at(-1).xp,prior+4);
 const rec=writeFieldStudy(p.chosen);rec.captures=Math.min(FIELD_OBJECTIVES[1].goal,(rec.captures||0)+1);
 if(isRareVariant(specimen))rec.rare=1;
 return {xp:record.xp-prior,rank:fieldRank(p.area),rankUp:fieldRank(p.area)>before,studies:fieldStudyCount(p.chosen)};
}
function claimFieldRank(i,k){
 if(phase==='fight'||!unlockedFieldRegion(i)||!Number.isInteger(k)||k<1||k>fieldRank(i))return false;
 const old=fieldRecord(i);if(old.claimed?.includes(k))return false;
 const rec=writeFieldRegion(i),rank=FIELD_RANKS[k];(rec.claimed??=[]).push(k);P.money+=rank.essence;if(rank.shards)awardShards(rank.shards);
 if(k===FIELD_RANKS.length-1){const gift=FIELD_PHENOMENA[i].relic;if(!(P.relics??=[]).includes(gift))P.relics.push(gift);else P.money+=120}
 save();render();return true;
}
function claimFieldResearch(i,key){
 if(phase==='fight'||!Number.isInteger(i)||i<0||i>=BASE_COUNT)return false;
 const objective=FIELD_OBJECTIVES.find(v=>v.key===key),old=fieldStudy(i);
 if(!objective||(old[key]||0)<objective.goal||old.claimed?.includes(key))return false;
 const rec=writeFieldStudy(i);(rec.claimed??=[]).push(key);fieldStudyOpen=i;P.money+=objective.essence;if(objective.shards)awardShards(objective.shards);save();render();return true;
}
function fieldRankMeter(i,compact=false){
 const k=fieldRank(i),rank=FIELD_RANKS[k],next=FIELD_RANKS[k+1],xp=fieldRecord(i).xp||0,progress=next?Math.max(0,Math.min(100,100*(xp-rank.xp)/(next.xp-rank.xp))):100;
 return `<div class="field-rank-meter ${compact?'compact':''}"><div><b>${rank.name}${k?' · '+['','I','II','III','IV','V'][k]:''}</b><small>${next?xp+' / '+next.xp+' XP':'Mastered'}</small></div><div class="meter" role="progressbar" aria-label="Regional mastery" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress)}"><i style="width:${progress}%"></i></div></div>`;
}
function fieldRegionMini(i,unlocked){
 if(!unlocked)return '';
 const e=fieldPhenomenon(i),r=fieldRecord(i);
 return `${fieldRankMeter(i,true)}<div class="field-mini-info"><small>${r.clues||0}/${FIELD_CLUE_CAP} tracking clues</small>${e.active?'<span class="field-event-badge">'+(e.spent?'Phenomenon investigated':e.glyph+' '+e.name)+'</span>':''}</div><button class="field-journal-link" onclick="openFieldRegion(${i})">Field journal <span aria-hidden="true">›</span></button>`;
}
function fieldResearchCard(i){
 const rec=fieldStudy(i),done=fieldStudyCount(i),d=D[i];
 return `<details class="field-research-card" ${fieldStudyOpen===i?'open':''}><summary><span class="field-species-art">${hasDiscovered(i)?portrait(i,P.owned[i]):'<span aria-hidden="true">?</span>'}</span><span><b>${d.name}</b><small>${done}/3 research milestones</small></span><span class="field-research-complete">${done===3?'✓':'›'}</span></summary><div class="field-research-body"><p class="field-note">${(rec.sightings||0)>=3?FIELD_LORE[i]:'Observe this creature in three victorious hunts to reveal its field note.'}</p>${FIELD_OBJECTIVES.map(o=>{const n=Math.min(o.goal,rec[o.key]||0),claimed=rec.claimed?.includes(o.key),ready=n>=o.goal&&!claimed;return `<div class="field-objective"><div><b>${o.name}</b><small>${n}/${o.goal} · ◈${o.essence}${o.shards?' + ✦'+o.shards:''}</small><div class="meter"><i style="width:${100*n/o.goal}%"></i></div></div><button type="button" class="${ready?'primary':''}" ${ready&&phase!=='fight'?'':'disabled'} onclick="claimFieldResearch(${i},'${o.key}')">${claimed?'Claimed':ready?'Claim':'Locked'}</button></div>`}).join('')}</div></details>`;
}
function fieldRegionPanel(i){
 const r=fieldRecord(i),k=fieldRank(i),event=fieldPhenomenon(i),locked=fieldBusy(),native=regions[i][1];
 return `<div class="field-region"><div class="section-heading"><h2>Field journal</h2><button type="button" onclick="closeFieldRegion()">‹ Atlas</button></div>${biomeBanner(i,'<small>Regional exploration</small>')}<section class="panel field-mastery"><div class="section-heading"><h3>Regional mastery</h3><span class="field-rank-sigil" aria-hidden="true">♜</span></div>${fieldRankMeter(i)}<p class="field-perk">${k?'+ '+k+' percentage points to binding native creatures here':'Gain mastery through victories and captures to improve regional binding odds.'}</p><div class="field-rank-list">${FIELD_RANKS.slice(1).map((rank,j)=>{const t=j+1,claimed=r.claimed?.includes(t),ready=k>=t&&!claimed;return `<div class="field-rank-row"><span class="field-rank-number">${['I','II','III','IV','V'][j]}</span><div><b>${rank.name}</b><small>${rank.xp} XP · +${t}% binding · ◈${rank.essence}${rank.shards?' + ✦'+rank.shards:''}</small>${t===5?'<small>Relic gift: '+relicDef(FIELD_PHENOMENA[i].relic).name+' (or 120 Essence if owned)</small>':''}</div><button ${ready&&phase!=='fight'?'':'disabled'} class="${ready?'primary':''}" onclick="claimFieldRank(${i},${t})">${claimed?'Claimed':ready?'Claim':'Locked'}</button></div>`}).join('')}</div></section><section class="panel field-phenomenon ${event.active&&!event.spent?'event-awake':''}"><div class="section-heading"><h3>Rare phenomenon</h3><span class="field-phenomenon-glyph" aria-hidden="true">${event.glyph}</span></div><h4>${event.name}</h4><p>${event.lore}</p><small>${event.active?event.spent?'Today’s phenomenon has been investigated.':'Active today · '+climates[event.weather][0]+' · 12.5% variant chance per wild creature': 'Dormant today · active in '+regions[featuredFieldRegion()][0]}</small><button class="primary" onclick="startFieldEncounter(${i},'phenomenon')" ${event.available&&!locked?'':'disabled'}>${event.spent?'Investigated today':event.available?'Investigate phenomenon':'Not active today'}</button><small>One phenomenon hunt per day. Other rare encounter rates are unchanged.</small></section><section class="panel field-tracking"><div class="section-heading"><h3>Creature tracking</h3><b>${r.clues||0}/${FIELD_CLUE_CAP} clues</b></div><p class="hint">Earn 1 clue per regular regional victory. Spend 3 clues to locate a native species in its own hunt; binding still requires a successful capture.</p><div class="field-track-list">${native.map(j=>`<div class="field-track-row"><span class="field-species-art">${hasDiscovered(j)?portrait(j,P.owned[j]):'<span aria-hidden="true">?</span>'}</span><div><b>${D[j].name}</b><small>${R[D[j].rarity]} · ${hasDiscovered(j)?'Discovered':'Unrecorded'}</small></div><button aria-label="Track ${D[j].name} for 3 clues" onclick="startFieldEncounter(${i},'track',${j})" ${(r.clues||0)>=FIELD_CLUE_COST&&!locked?'':'disabled'}>Track · 3</button></div>`).join('')}</div></section><section class="panel field-research"><div class="section-heading"><h3>Species research</h3><small>${native.filter(j=>fieldStudyCount(j)===3).length}/${native.length} complete</small></div><p class="hint">Study native creatures, bind specimens and discover rare bloodlines. A species’ research follows it across regions.</p>${native.map(fieldResearchCard).join('')}</section></div>`;
}
function fieldAtlasNotice(){
 const i=featuredFieldRegion(),event=fieldPhenomenon(i);return `<section class="field-atlas-event" style="--field-art:url('${biomePath(i)}')"><div><small>${event.spent?'Phenomenon investigated today':'Today’s rare phenomenon'}</small><h3>${event.name}</h3><p>${regions[i][0]} · ${event.spent?'Returns with the next daily rotation':'Unusual variants may emerge'}</p></div><button onclick="openFieldRegion(${i})">Field journal ›</button></section>`;
}
function fieldActivePanel(){
 const e=fieldEncounter();if(!e)return '';
 return `${biomeBanner(e.region,'<small>'+ (e.kind==='track'?'Tracked hunt':'Rare phenomenon')+'</small>')}<section class="panel field-active"><h2>${e.kind==='track'?'Tracking '+D[e.target].name:FIELD_PHENOMENA[e.region].name}</h2><p>${e.kind==='track'?'The trail is marked. Your target awaits in this native encounter.':'The phenomenon has opened a rare hunting opportunity.'}</p><button class="primary" onclick="resumeFieldEncounter()">${P.pending?'Resolve capture':phase==='fight'?'Return to battle':'Resume hunt'}</button><button onclick="abandonFieldEncounter()" ${phase==='fight'||P.pending?'disabled':''}>Abandon hunt</button></section>`;
}
function fieldEncounterHeader(){
 const e=fieldEncounter();if(!e||fabledEvent())return '';
 return `<div class="realm-encounter-banner field-encounter-banner" style="background-image:linear-gradient(90deg,#101820ee,#10182077),url('${biomePath(e.region)}')"><div><small>${e.kind==='track'?'TRACKED HUNT':'RARE PHENOMENON'} · ${regions[e.region][0]}</small><h2>${e.kind==='track'?D[e.target].name:FIELD_PHENOMENA[e.region].name}</h2><p>${climates[e.weather][0]}${e.kind==='phenomenon'?' · 12.5% variant chance per wild creature':' · Target located'}</p></div></div>`;
}
function fieldVictoryReceipt(report){
 const f=report?.fieldProgress;if(!f)return '';
 return `<div class="field-receipt"><strong>Field journal updated</strong><div><span>${f.xp?'+'+f.xp+' mastery XP':'Mastery complete'}</span>${f.clues?'<span>+'+f.clues+' clue · '+safe(f.clueText||'A fresh trail')+'</span>':''}${f.studies?'<span>'+f.studies+' species observed</span>':''}${f.rankUp?'<span>New rank: '+FIELD_RANKS[f.rank].name+'</span>':''}</div></div>`;
}
function fieldCaptureReceipt(p){
 const f=p.fieldCapture;if(!f)return '';
 return `<div class="field-receipt"><strong>Research recorded</strong><div><span>${f.xp?'+'+f.xp+' mastery XP':'Mastery complete'}</span><span>${f.studies}/3 milestones</span>${f.rankUp?'<span>New rank: '+FIELD_RANKS[f.rank].name+'</span>':''}</div></div>`;
}

const STAGE_NAMES=['Trailhead','Inner realm','World boss'];
const realmActive=()=>P.realms?.active||null;
const realmEncounter=()=>realmActive()?.encounter||null;
const realmRecord=i=>P.realms?.records?.[i]||{clears:0,bosses:0,secrets:0,crest:false};
function getRealms(){if(!P.realms)P.realms={serial:0,records:{},active:null,last:null};return P.realms}
function writeRecord(i){const s=getRealms();if(!s.records[i])s.records[i]={...realmRecord(i)};return s.records[i]}
const biomePath=i=>`assets/biomes/${i}.webp`;
function biomeBanner(i,extra=''){return `<div class="biome-banner" style="background-image:linear-gradient(0deg,#101820dc 0%,#10182035 55%,transparent),url('${biomePath(i)}')"><div><span class="biome-mood">${BIOMES[i].mood}</span><h3>${regions[i][0]}</h3>${extra}</div></div>`}
function realmHash(...a){let n=2166136261;for(const c of a.join('|')){n^=c.charCodeAt(0);n=Math.imul(n,16777619)}return n>>>0}
function realmShuffle(pool,seed){const copy=[...new Set(pool)];for(let j=copy.length-1;j>0;j--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const k=seed%(j+1);[copy[k],copy[j]]=[copy[j],copy[k]]}return copy}
function realmOptions(r){const b=BIOMES[r.region];if(r.step===0)return [{key:'trail',title:b.trail,kind:'normal',desc:'Native creatures · steady rewards'},{key:'risk',title:b.elite,kind:'elite',desc:'Stronger enemies · bonus Essence'},{key:'shrine',title:b.shrine,kind:'discovery',desc:'Investigate a hidden clue; gain 12 starting mana for this expedition.'}];if(r.step===1)return [{key:'deep',title:b.deep,kind:'normal',desc:'Native creatures · steady rewards'},{key:'hard',title:b.hard,kind:'elite',desc:'Stronger enemies · bonus Essence'},{key:'secret',title:r.clue?b.secret:'Hidden passage',kind:'secret',locked:!r.clue,desc:r.clue?'Unusual creatures · secret discovery':'Find a clue on the trailhead to unlock.'}];return [{key:'boss',title:b.bossTitle,kind:'boss',desc:b.affix}]}
function realmSeed(r,key){return realmHash(r.id,r.region,r.step,key,r.seed)}
function newEncounter(r,o){const b=BIOMES[r.region],native=regions[r.region][1],seed=realmSeed(r,o.key),count=Math.min(6,3+r.region),level=Math.max(1,Math.ceil((r.region*4+1)/3))+(o.kind==='elite'||o.kind==='boss'?1:0),pool=realmShuffle(native,seed);let ids=pool.slice(0,count);if(o.kind==='elite'){const rare=[...pool].sort((a,b)=>D[b].rarity-D[a].rarity);ids=[...new Set([...rare,...pool])].slice(0,count)}if(o.kind==='secret'){const special=realmShuffle(b.hidden,seed);ids=[...new Set([...special,...pool])].slice(0,count)}if(o.kind==='boss'){const bossId=regions[r.region][2];ids=[bossId,...pool.filter(i=>i!==bossId)].slice(0,count)}const weather=b.weather[seed%b.weather.length];return {key:o.key,title:o.title,kind:o.kind,ids,level,scale:o.kind==='elite'?1.10:o.kind==='secret'?1.07:o.kind==='boss'?1.03:.94,weather,reward:70+r.region*20+(o.kind==='elite'?35:o.kind==='secret'?40:o.kind==='boss'?90:0)}}
function startRealm(i){if(phase==='fight'||P.pending||fabledEvent()||realmActive()||fieldEncounter()||!Number.isInteger(i)||i<0||i>=regions.length||P.stage<i*4+1)return;const s=getRealms();const id=++s.serial;s.active={id,region:i,step:0,seed:realmHash(i,id,P.stage),clue:false,boon:false,history:[],encounter:null};endless=false;replay=true;area=i;phase='prep';delete P.defeatReport;round=0;logs=[];save();go('World')}
function resumeRealm(){const r=realmActive();if(!r)return;go(P.pending||r.encounter?'Hunt':'World')}
function chooseWaypoint(key){const r=realmActive();if(fabledEvent()||!r||r.encounter||P.pending||phase==='fight')return;const o=realmOptions(r).find(v=>v.key===key&&!v.locked);if(!o)return;if(o.kind==='discovery'){r.clue=true;r.boon=true;r.history.push({step:r.step,title:o.title,kind:o.kind});r.step++;save();go('World');return}r.encounter=newEncounter(r,o);endless=false;replay=true;area=r.region;phase='prep';delete P.defeatReport;round=0;logs=[];save();setup();go('Hunt')}
function abandonRealm(){if(fabledEvent()||!realmActive()||phase==='fight'||P.pending)return;if(typeof window.confirm==='function'&&!window.confirm('Abandon this expedition? Captured creatures and previously earned Essence will be kept, but the route and temporary boon will be lost.'))return;getRealms().active=null;endless=false;replay=false;area=current();phase='prep';delete P.defeatReport;round=0;logs=[];save();setup();go('World')}
function applyRealmRewards(p){const r=realmActive(),e=r?.encounter;if(!r||!e||p.realmRun!==r.id||p.realmStep!==r.step)return false;const s=getRealms(),record=writeRecord(r.region);r.history.push({step:r.step,title:e.title,kind:e.kind});if(e.kind==='secret'){record.secrets++;record.secretSeen=true}if(r.step===0&&realmSeed(r,e.key)%3===0)r.clue=true;if(e.kind==='boss'){record.bosses++;record.clears++;const first=!record.crest;record.crest=true;const bonus=p.report?.realmBonus||(p.legacyRealmBonus?110+r.region*25+(first?75:0):realmCompletionBonus(r.region,first)),shards=first?2:0;P.money+=bonus;awardShards(shards);const relic=BIOMES[r.region].relic;let relicGift=null;if(first&&!P.relics.includes(relic)){P.relics.push(relic);relicGift=relicDef(relic).name}s.last={region:r.region,bonus,shards,first,relic:relicGift,history:r.history.map(h=>({...h})),secret:r.history.some(h=>h.kind==='secret')};s.active=null}else{r.step++;r.encounter=null}return true}
function realmBossPulse(u){
 if(fabledEvent())return;const e=realmEncounter(),r=realmActive();if(!e||e.kind!=='boss'||!u.boss||!u.hp||!r)return;
 const foes=units.filter(v=>v.hp>0&&v.team!==u.team).sort((a,b)=>dist(u,a)-dist(u,b));
 if(r.region===3){
  if(u.hp/u.max<.5&&!u.realmRage){u.realmRage=true;u.atk*=1.20;realmAffixVisual(u,23,[u],'Wrath');log('World boss · Wrath awakens')}
  return
 }
 if(round%4||!foes.length)return;const target=foes[0],label=BIOMES[r.region].affix.split(' — ')[0];
 const profiles=[11,13,10,23,12,24],recipients=r.region>=4?[u]:r.region===0?[target]:foes.slice(0,2);
 realmAffixVisual(u,profiles[r.region],recipients,label);
 switch(r.region){case 0:condition(target,'burn',2,u.atk*.22,u);break;case 1:foes.slice(0,2).forEach(v=>condition(v,'slow',2,.22,u));break;case 2:foes.slice(0,2).forEach(v=>mana(v,-14));break;case 4:heal(u,u.max*.055,u);break;case 5:shield(u,u.max*.10,u,2);break}
 log('World boss · '+label)
}
function realmAffixVisual(u,id,recipients,label){const action=actVisual(u,recipients[0]||u,'cast',id);queueSpell(id,u,recipients,action,label);battleSound(SPELL_VFX[id][3])}
function realmRoutePanel(){const r=realmActive();if(!r)return '';const b=BIOMES[r.region],e=r.encounter,opts=realmOptions(r);return `<div class="realm-route">${biomeBanner(r.region,`<small>Expedition · Leg ${r.step+1}/3</small>`)}<div class="panel route-panel"><div class="route-steps">${STAGE_NAMES.map((v,k)=>`<div class="route-step ${k<r.step?'visited':k===r.step?'current':''}"><span class="route-dot">${k<r.step?'✓':k+1}</span><b>${v}</b><small>${k<r.step?`Completed`:k===r.step?'Current':'Ahead'}</small></div>`).join('')}</div>${r.history.length?`<div class="route-history">${r.history.map(h=>`<span>✓ ${h.title}</span>`).join('')}</div>`:''}<div class="realm-buffs">${r.clue?'<span>Secret clue found</span>':''}${r.boon?'<span>Lantern blessing · +12 starting mana</span>':''}${!r.clue&&!r.boon?'<small>Seek hidden signs and choose your route.</small>':''}</div>${e?`<div class="active-encounter"><h3>${e.title}</h3><p>${e.kind==='boss'?b.affix:`${e.kind==='secret'?'Secret':e.kind==='elite'?'Elite':'Wild'} encounter · Enemy Lv.${e.level}`}</p><small>${climates[e.weather][0]} · ◈${realmHuntReward(e)} victory reward</small><button class="gold" onclick="go('Hunt')">${P.pending?'Resolve capture':phase==='fight'?'Return to battle':'Prepare encounter'}</button></div>`:`<h3>${r.step===2?'Face the world boss':'Choose your path'}</h3><div class="route-options">${opts.map(o=>`<button class="route-option ${o.kind}" onclick="chooseWaypoint('${o.key}')" ${o.locked?'disabled':''}><span class="route-symbol">${o.kind==='boss'?'♛':o.kind==='secret'?'✦':o.kind==='elite'?'⚔':o.kind==='discovery'?'◈':'➜'}</span><span><b>${o.title}</b><small>${o.desc}</small></span><span class="route-arrow">${o.locked?'Locked':'›'}</span></button>`).join('')}</div>`}${btn('Abandon expedition','abandonRealm()',phase==='fight'||!!P.pending)}</div></div>`}
function realmJournal(){const found=BIOMES.map((b,i)=>({b,i,record:realmRecord(i)})).filter(x=>x.record.crest||x.record.secretSeen);if(!found.length)return '';return `<details class="panel realm-journal"><summary>Discovery journal · ${found.length} realms</summary>${found.map(({b,i,record})=>`<div class="journal-entry"><b>${regions[i][0]}</b>${record.crest?`<p>♛ ${b.bossTitle} · ${record.bosses} defeated</p>`:''}${record.secretSeen?`<p>✦ ${b.secret} · ${b.lore}</p>`:''}</div>`).join('')}</details>`}
function realmCompletion(){const last=P.realms?.last;if(!last)return '';return `<div class="panel realm-complete"><h2>${last.first?'Realm crest earned':'Expedition completed'}</h2><p>${regions[last.region][0]} · ◈${last.bonus} completion bonus${last.shards?' · ✦'+last.shards+' Soulshards':''}${last.relic?' · Relic: '+safe(last.relic):''}</p>${last.first&&crestStations[last.region]?`<button type="button" onclick="openStationMenu()">Battle Station unlocked · ${crestStations[last.region].name} ›</button>`:''}${last.secret?'<small>Secret discovery added to your journal.</small>':''}<div class="route-history">${last.history.map(h=>`<span>✓ ${h.title}</span>`).join('')}</div></div>`}
function worldPanel(){if(fabledEvent())return '<section class="panel fabled-encounter-banner"><small>FABLED ENCOUNTER</small><h2>The Eternal Hunger</h2><p>Your original hunt is waiting. Resolve the rare encounter to return.</p><button class="primary" onclick="go(\'Hunt\')">Resume encounter</button></section>';const r=realmActive();if(!r&&fieldEncounter())return fieldActivePanel();if(!r&&unlockedFieldRegion(fieldRegion))return fieldRegionPanel(fieldRegion);const lock=phase==='fight'||!!P.pending||!!r;return `<div class="world-heading"><h2>Atlas of the Unseen</h2><small>${BIOMES.filter((b,i)=>realmRecord(i).crest).length}/6 realm crests</small></div>${r?realmRoutePanel():realmCompletion()}${!r?fieldAtlasNotice():''}<div class="world-regions">${regions.map((reg,i)=>{const b=BIOMES[i],rec=realmRecord(i),unlocked=P.stage>=i*4+1;return `<section class="realm-card ${!unlocked?'locked':''}">${biomeBanner(i,rec.crest?'<small class="crest">♛ Crest earned</small>':'')}<div class="realm-card-body"><p>${b.intro}</p><div class="realm-progress"><span>${reg[1].filter(j=>P.owned[j]).length}/${reg[1].length} natives collected</span><span>${rec.clears} expedition${rec.clears===1?'':'s'} cleared</span></div><small>World boss: ${b.bossTitle} · ${D[reg[2]].name} · Lv.${Math.max(1,Math.ceil((i*4+1)/3))+1}</small><div class="row">${btn(unlocked?'Start expedition':`Unlock at stage ${i*4+1}`,`startRealm(${i})`,!unlocked||lock)}${btn('Classic hunt',`explore(${i})`,!unlocked||lock)}</div>${!r?fieldRegionMini(i,unlocked):''}</div></section>`}).join('')}</div>${realmJournal()}`}
function realmEncounterHeader(){const r=realmActive(),e=r?.encounter;if(!e)return '';return `<div class="realm-encounter-banner" style="background-image:linear-gradient(90deg,#101820ee,#10182077),url('${biomePath(r.region)}')"><div><small>LEG ${r.step+1}/3 · ${e.kind.toUpperCase()}</small><h2>${e.title}</h2><p>${climates[e.weather][0]} · Enemy Lv.${e.level} · ◈${realmHuntReward(e)}</p>${e.kind==='boss'?`<b>${BIOMES[r.region].affix}</b><div id="realm-boss-hp" class="world-boss-meter"></div>`:''}${r.boon?'<small>Lantern blessing · +12 starting mana</small>':''}</div></div>`}

// Relic Arsenal: indices 0–4 are immutable legacy save/realm reward IDs.
const RELIC_RARITIES=[
 {name:'Common',color:'#bfc9c2'},{name:'Uncommon',color:'#92d9a0'},{name:'Rare',color:'#7ebcff'},{name:'Epic',color:'#c99aff'},{name:'Legendary',color:'#ffd17b'}
];
const relics=[
 {name:'Cursed Fang',cost:100,rarity:0,stage:1,stats:{atkPct:.20},lore:'A tooth stolen from a creature that stalks the forest after moonrise.'},
 {name:'Silver Talisman',cost:120,rarity:1,stage:1,stats:{hpPct:.25,armor:6},lore:'An old protective charm, engraved with silver wards.'},
 {name:'Witch’s Lantern',cost:140,rarity:2,stage:1,stats:{abilityPct:.08},effect:{key:'attackMana',name:'Witchlight',amount:12,text:'Each basic attack grants 12 extra mana.'},lore:'Its violet flame remembers the magic of the witches who carried it.'},
 {name:'Moonstone',cost:130,rarity:2,stage:1,stats:{crit:5},effect:{key:'basicPower',name:'Lunar Strike',amount:.25,text:'Basic attacks deal 25% more damage.'},lore:'A pale fragment of moonlight crystallized in an ancient shrine.'},
 {name:'Philosopher’s Stone',cost:180,rarity:3,stage:1,stats:{resist:10},effect:{key:'regen',name:'Eternal Alchemy',amount:.03,text:'Restores 3% of maximum HP each combat round (affected by healing modifiers).'},lore:'The old alchemists sought life without end. A trace of that power remains.'},
 {name:'Ironroot Bark',cost:110,rarity:0,stage:1,stats:{hpPct:.12,armor:10},lore:'The petrified heartwood of a guardian tree.'},
 {name:'Wispglass',cost:240,rarity:2,stage:5,stats:{speedPct:.08,dodge:5},effect:{key:'dodgeMana',name:'Ghoststep',amount:20,text:'The first successful dodge each battle grants 20 mana.'},lore:'A restless spirit flickers inside a teardrop of blue glass.'},
 {name:'Thorn Crown',cost:420,rarity:3,stage:9,stats:{hpPct:.10,armor:10},effect:{key:'lowShield',name:'Briar Ward',amount:.18,threshold:.40,duration:3,text:'Once per battle, surviving damage at 40% HP or less grants a shield worth 18% of maximum HP for 3 rounds.'},lore:'Woven from the branches of a cursed grove that will not let its keeper fall.'},
 {name:'Starfall Prism',cost:700,rarity:4,stage:13,stats:{abilityPct:.12,resist:8},effect:{key:'castRefund',name:'Astral Echo',amount:30,text:'After the first successful signature ability each battle, immediately regain 30 mana.'},lore:'A fallen star held in a gilded astrolabe; the light echoes through ancient magic.'}
];
const relicDef=id=>Number.isInteger(id)&&id>=0&&id<relics.length?relics[id]:null;
const relicRarity=id=>RELIC_RARITIES[relicDef(id)?.rarity??0];
const relicPath=id=>'assets/relics/'+String(id).padStart(2,'0')+'.webp';
const relicEffect=(u,key)=>relicDef(u?.e)?.effect?.key===key?relicDef(u.e).effect:null;
const RELIC_STATS={atkPct:'ATK',hpPct:'HP',armor:'Armor',resist:'Resist',speedPct:'Speed',crit:'Crit chance',dodge:'Dodge chance',abilityPct:'Ability power'};
function relicBonusLabels(id){const item=relicDef(id);return Object.entries(item?.stats||{}).map(([key,value])=>({name:RELIC_STATS[key],value:'+'+Math.round(key.endsWith('Pct')?value*100:value)+(key.endsWith('Pct')||['crit','dodge'].includes(key)?'%':'')}))}
const habitats=[['Woodland Grove',['Cryptid','Fae']],['Spirit Hollow',['Spectral','Yokai','Anomalous']],['Moonlit Lagoon',['Abyssal']],['Sunfall Canyon',['Mythic','Celestial','Infernal']]];
// Local identity is a display label only. A future account service must supply
// its own account ID, roles and inventory independently of these browser keys.
const PLAYER_SAVE='cryptarium-beta-standalone',TEST_SAVE='cryptarium-beta-developer-save';
const MODE_KEY='cryptarium-beta-developer-mode',ID_KEY='cryptarium-beta-player-id';
function localValue(key){try{return localStorage.getItem(key)}catch{return null}}
const developerMode=!GAME_PREVIEW&&localValue(MODE_KEY)==='test';
const saveSlot=developerMode?TEST_SAVE:PLAYER_SAVE;
function localPlayerId(){
 if(GAME_PREVIEW)return 'Preview';
 if(developerMode)return 'CRY-000001';
 const previous=localValue(ID_KEY);
 if(/^CRY-\d{4}-\d{4}-\d{4}$/.test(previous))return previous;
 try{
  const numbers=window.crypto.getRandomValues(new Uint32Array(3));
  const id='CRY-'+Array.from(numbers,n=>String(n%10000).padStart(4,'0')).join('-');
  localStorage.setItem(ID_KEY,id);
  return id;
 }catch{return null}
}
const playerId=localPlayerId();
async function copyPlayerId(){
 if(!playerId||GAME_PREVIEW)return;
 const note=$('id-status');
 try{await navigator.clipboard.writeText(playerId);note.textContent='ID copied'}
 catch{note.textContent='Select the ID to copy it manually.'}
}
function identityRow(){
 if(GAME_PREVIEW)return '';
 return `<div style="margin:10px 0;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
 <div style="flex:1"><small>${developerMode?'Developer · Test save':'Player ID · This device'}</small>
 <b style="display:block;user-select:text;color:#ffda91;white-space:nowrap">${playerId||'Storage unavailable'}</b></div>
 ${playerId?'<button type="button" onclick="copyPlayerId()">Copy ID</button>':''}</div><small role="status" id="id-status"></small>`;
}
// Local sandbox only. Keep the save destination fixed for the lifetime of
// this page so a second tab or a late autosave cannot cross the two slots.
async function enterDeveloperMode(code){
 if(GAME_PREVIEW||developerMode)return false;
 const note=$('dev-status');
 const token=code.toUpperCase().replace(/[\s-]/g,'');
 if(!window.crypto?.subtle){note.textContent='Open the game over HTTPS to use developer access.';return false}
 try{
  const digest=await window.crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
  const hex=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  if(hex!=='febb108845da46e25f7ba4d187ba878b81adae4c0a7e3430a6b5eedbd2bde050'){note.textContent='Invalid developer code.';return false}
  if(!save())throw Error();
  if(!localStorage.getItem(TEST_SAVE)){
   const test=JSON.parse(JSON.stringify(P));
   test.profile={...test.profile,title:'developer'};
   localStorage.setItem(TEST_SAVE,JSON.stringify(test));
  }
  localStorage.setItem(MODE_KEY,'test');
 }catch{note.textContent='Could not open the test save. Check device storage.';return false}
 window.location.reload();return true;
}
function exitDeveloperMode(){
 if(!developerMode)return;
 try{localStorage.setItem(MODE_KEY,'player')}
 catch{$('dev-status').textContent='Could not switch saves. Check device storage.';return}
 window.location.reload();
}
function testWardrobe(){return developerMode&&P.testOutfits!==false}
function toggleTestWardrobe(){
 if(!developerMode)return;
 const before=P.testOutfits;
 P.testOutfits=!testWardrobe();
 if(!save()){
  P.testOutfits=before;
  $('dev-status').textContent='Could not save this change.';return;
 }
 stationKeeper=null;
 const button=$('dev-outfits');
 button.setAttribute('aria-checked',String(testWardrobe()));
 $('dev-outfits-state').textContent=testWardrobe()?'On':'Off';
}
function developerSettings(){
 if(GAME_PREVIEW)return '';
 const status='<small id="dev-status" role="status"></small>';
 if(!developerMode)return `<details class="panel settings-panel"><summary>Developer access</summary>
  <p>Test changes in a separate local save. The first visit copies your current game.</p>
  <form class="keeper-name-form" onsubmit="event.preventDefault();enterDeveloperMode(this.elements.access.value);this.reset()">
  <label for="dev-code">Developer code</label><div><input id="dev-code" name="access" type="password" autocomplete="off" maxlength="48" required>
  <button class="primary" type="submit">Open test save</button></div></form>${status}</details>`;
 return `<section class="panel settings-panel"><h3>Developer Mode</h3>
  <p>Progress stays in your test save. Audio and motion settings are shared.</p>
  <div class="setting-heading"><div><h4>Unlock all outfits</h4><p>Try all outfits and Battle Stations without spending shards or earning crests.</p></div>
  <button type="button" id="dev-outfits" class="settings-switch" role="switch" aria-label="Unlock all outfits" aria-checked="${testWardrobe()}" onclick="toggleTestWardrobe()">
  <span class="settings-switch-knob" aria-hidden="true"></span><span id="dev-outfits-state">${testWardrobe()?'On':'Off'}</span></button></div>
  <button type="button" onclick="exitDeveloperMode()">Return to player save</button>${status}</section>`;
}
const today=()=>new Date().toDateString(), fresh=()=>({date:today(),wins:0,captures:0,training:0,claimed:[]});let P={money:150,stage:1,wins:0,owned:{0:{l:1,x:0,m:0,e:-1},1:{l:1,x:0,m:0,e:-1},2:{l:1,x:0,m:0,e:-1}},team:[{i:0,r:4,c:3},{i:1,r:6,c:2},{i:2,r:5,c:4}],pending:null,relics:[],habitats:{},daily:fresh()};try{let p=JSON.parse(localStorage.getItem(saveSlot));if(p?.owned&&p.team){delete p.profile?.look;P=p}}catch{}let storage=true;function save(){if(GAME_PREVIEW)return false;try{localStorage.setItem(saveSlot,JSON.stringify(P));storage=true;return true}catch{storage=false;return false}}function daily(){if(P.daily.date!==today())P.daily=fresh()}
const personalities=[['Bold',1,1.12],['Stalwart',1.15,1],['Swift',.95,1.08],['Calm',1.08,1.04],['Wild',.95,1.18]];
const rollTrait=()=>Math.floor(Math.random()*personalities.length);
function blood(o){if(!Number.isInteger(o.trait))o.trait=rollTrait();if(typeof o.anomaly!=='boolean')o.anomaly=false;return o}
// Ancient Bloodlines: optional fields preserve old saves exactly.
const GENES=['Vitality','Strength','Defense','Agility','Mysticism','Luck'];
const FORMS=['Emergent','Awakened','Ascendant'];
const FORM_ROMANS=['I','II','III'],FORM_SCALES=[1,1.10,1.21];
const formIndex=o=>Math.max(0,Math.min(2,Math.floor(Number(o?.m)||0)));
const evolutionRoman=o=>FORM_ROMANS[formIndex(o)];
const evolutionScale=o=>FORM_SCALES[formIndex(o)];
const VARIANTS={natural:['Natural','none'],albino:['Albino','grayscale(1) brightness(1.5) contrast(.85)'],gilded:['Gilded','sepia(.9) saturate(1.8) brightness(1.18) drop-shadow(0 0 3px #e9bd61)'],spectral:['Spectral','grayscale(.7) hue-rotate(165deg) brightness(1.28) drop-shadow(0 0 4px #a5c9ef)'],voidborn:['Voidborn','hue-rotate(245deg) saturate(1.45) brightness(.83) drop-shadow(0 0 4px #c6a2ff)'],bloodmoon:['Bloodmoon','sepia(.65) hue-rotate(310deg) saturate(2.2) drop-shadow(0 0 4px #e97474)']};
const PASSIVES={ironhide:['Ironhide','+5 armor'],quickstep:['Quickstep','+5% speed'],focus:['Deep Focus','+8 starting mana'],keen:['Keen Instinct','+4 crit'],vital:['Heartroot','+4% HP'],ward:['Spirit Ward','+5 resistance']};
const variantOf=o=>Object.prototype.hasOwnProperty.call(VARIANTS,o?.variant)?o.variant:'natural';
const passiveOf=o=>Object.prototype.hasOwnProperty.call(PASSIVES,o?.passive)?o.passive:null;
const genomeOf=o=>[...(o?.genes||[100,100]).slice(0,2),...Array.from({length:4},(_,i)=>o?.extraGenes?.[i]??100)];
const geneRoll=()=>Array.from({length:4},()=>95+Math.floor(Math.random()*11));
const BOND_TIERS=[
 {at:0,name:'New bond',hp:0,atk:0,mana:0,armor:0,resist:0,speed:0,crit:0,dodge:0},
 {at:25,name:'Trusted',hp:.02,atk:.01,mana:2,armor:0,resist:0,speed:0,crit:0,dodge:0},
 {at:60,name:'Devoted',hp:.04,atk:.02,mana:4,armor:3,resist:3,speed:0,crit:0,dodge:0},
 {at:100,name:'Soulbound',hp:.06,atk:.03,mana:6,armor:5,resist:5,speed:.02,crit:0,dodge:0},
 {at:150,name:'Kindred',hp:.09,atk:.05,mana:8,armor:7,resist:7,speed:.04,crit:0,dodge:0},
 {at:220,name:'Eternal',hp:.12,atk:.07,mana:10,armor:10,resist:10,speed:.06,crit:2,dodge:2}
];
const BOND_MAX=BOND_TIERS.at(-1).at;
const bondOf=o=>Math.max(0,Math.min(BOND_MAX,Math.floor(Number(o?.bond)||0)));
const bondTier=o=>BOND_TIERS.reduce((tier,t,i)=>bondOf(o)>=t.at?i:tier,0);
const bondName=o=>BOND_TIERS[bondTier(o)].name;
function gainBond(o,n){if(o)o.bond=Math.min(BOND_MAX,bondOf(o)+n)}
function bondBonuses(t){return [t.hp&&'+'+Math.round(t.hp*100)+'% HP',t.atk&&'+'+Math.round(t.atk*100)+'% ATK',t.mana&&'+'+t.mana+' starting mana',t.armor&&'+'+t.armor+' armor',t.resist&&'+'+t.resist+' resist',t.speed&&'+'+Math.round(t.speed*100)+'% speed',t.crit&&'+'+t.crit+'% crit',t.dodge&&'+'+t.dodge+'% dodge'].filter(Boolean).join(' · ')||'No bonus yet'}
function bondTierGuide(){return '<details class="bond-tier-guide"><summary>Bond tiers &amp; combat bonuses</summary>'+BOND_TIERS.map(t=>'<div><b>'+t.name+' · '+t.at+'</b><small>'+bondBonuses(t)+'</small></div>').join('')+'</details>'}
function rollVariant(n=Math.random()){return n<.002?'bloodmoon':n<.007?'voidborn':n<.016?'spectral':n<.03?'gilded':n<.05?'albino':'natural'}
function randomPassive(){const a=Object.keys(PASSIVES);return a[Math.floor(Math.random()*a.length)]}
function wildVariant(i,r,c){const field=fieldWildVariant(i,r,c);if(field!==null)return field;let run=realmActive(),h=realmHash('bloodlines',P.stage,P.wins,area,endless?P.depth:0,run?.id||0,run?.step||0,i,r,c);h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);return rollVariant(((h^(h>>>16))>>>0)/4294967296)}
function variantLabel(o){return VARIANTS[variantOf(o)][0]+(o?.anomaly?' · Anomaly':'')}
function geneHtml(o){return '<div class="gene-grid">'+genomeOf(o).map((g,k)=>`<div class="gene"><span>${GENES[k]}</span><b class="${g>=110?'gene-strong':g<95?'gene-low':''}">${g}%</b><div class="gene-track"><i style="width:${Math.max(0,Math.min(100,g/125*100))}%"></i></div></div>`).join('')+'</div>'}
function bondHtml(o){const points=bondOf(o),t=BOND_TIERS[bondTier(o)],next=BOND_TIERS[bondTier(o)+1];return `<div class="bond"><span>${t.name} · ${points}/${BOND_MAX}</span><div class="meter"><i style="width:${next?(points-t.at)/(next.at-t.at)*100:100}%"></i></div><small>${bondBonuses(t)}${next?' · Next: '+next.name+' at '+next.at:' · Maximum bond'}</small></div>`}
function passiveHtml(o){const p=PASSIVES[passiveOf(o)];return p?`<small class="passive-tag">${p[0]} · ${p[1]}</small>`:'<small>No inherited passive</small>'}
function ancestorIds(o){return [...new Set([...(o.parents||[]),...(o.ancestors||[])].filter(Number.isInteger))]}
function familyHtml(o){const parents=o.parents||[],known=roster();if(!parents.length)return '<small>Wild-born or ancestry unrecorded</small>';const person=id=>{const a=known.find(v=>v.o.uid===id);return a?`${safe(a.o.nick||D[a.i].name)} #${id}`:P.releasedLineage?.[id]&&D[P.releasedLineage[id].i]?`${safe(P.releasedLineage[id].nick||D[P.releasedLineage[id].i].name)} #${id} (released)`:`Ancestor #${id}`};const older=ancestorIds(o).filter(id=>!parents.includes(id));return `<div class="family-tree"><div class="family-parents">${parents.map(id=>`<span>${person(id)}</span>`).join('')}</div><b>↓ ${safe(o.nick||'Offspring')} #${o.uid}</b>${older.length?`<small>Earlier ancestors: ${older.map(person).join(' · ')}</small>`:''}</div>`}
function individualDetails(o,i){return `<div class="lineage-meta"><span class="variant-tag variant-${variantOf(o)}">${variantLabel(o)}</span><small>${isFabled(i)?'Fabled':FORMS[o.m]||FORMS[0]}${o.mutation?' · Mutated':''}</small></div>${bondHtml(o)}${passiveHtml(o)}<details class="gene-details"><summary>Genes &amp; family tree</summary>${geneHtml(o)}${familyHtml(o)}</details>`}

P.reserve=P.reserve||{};P.relics=P.relics||[];P.serial=P.serial||0;
function individual(o){blood(o);if(!o.uid)o.uid=++P.serial;if(!o.nick)o.nick='';if(!o.genes)o.genes=[95+Math.floor(Math.random()*11),95+Math.floor(Math.random()*11)];return o}
Object.values(P.owned).forEach(individual);Object.values(P.reserve).flat().forEach(individual);
function addIndividual(i,o){settleHabitatIncome();if(isFabled(i))o.m=0;individual(o);if(!o.extraGenes)o.extraGenes=geneRoll();if(habitatMembers(habitatHome(i)).length>=HABITAT_LIMIT)o.lodging=P.owned[i]?'reserve':'bench';if(!P.owned[i])P.owned[i]=o;else (P.reserve[i]||(P.reserve[i]=[])).push(o);return o}
function roster(){return Object.entries(P.owned).flatMap(([i,o])=>[{i:+i,o},...(P.reserve[i]||[]).map(o=>({i:+i,o}))])}
function swapActiveIndividual(i,uid){const a=P.reserve[i]||[],k=a.findIndex(o=>o.uid===uid),old=P.owned[i];if(k<0||!old||a[k].duty)return false;if(a[k].lodging) a[k].lodging="bench";if(old.lodging==="bench")old.lodging="reserve";P.owned[i]=a[k];a[k]=old;return true}
function activate(i,uid){if(phase==='fight'||P.pending||P.reserve[i]?.find(o=>o.uid===uid)?.lodging==='reserve')return;if(swapActiveIndividual(i,uid)){playCreatureCry(i);changed()}}
function renameCreature(uid){let r=roster().find(r=>r.o.uid===uid);if(!r)return;let n=prompt('Creature nickname',r.o.nick||D[r.i].name);if(n!==null){r.o.nick=n.slice(0,24);render()}}
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Release is performed per UID, with a two-step review and a single save mutation.
const RELEASE_BASE=[10,20,35,55,100];
let releaseChoice=null,releaseNotice='';
function releaseValue(i,o){return (RELEASE_BASE[D[i].rarity]||10)+Math.min(15,Math.max(0,Math.floor(Number(o.l)||1)-1)*3)+(isFabled(i)?0:formIndex(o)*8)}
function releasePlan(uid){
 const all=roster(),entry=all.find(v=>v.o.uid===uid);if(!entry)return null;
 const {i,o}=entry,active=P.owned[i]===o,backup=active?[...(P.reserve[i]||[])].sort((a,b)=>b.l-a.l||b.m-a.m||a.uid-b.uid)[0]:null;
 return {i,o,active,backup,deployed:active&&P.team.some(f=>f.i===i),value:releaseValue(i,o),blocked:phase==='fight'||P.pending?'Wait until the battle and capture are resolved.':all.length<=1?'Keep at least one creature in your collection.':''};
}
function releaseButton(i,o){
 const plan=releasePlan(o.uid),name=safe(o.nick||D[i].name);
 return `<button type="button" class="release-creature" aria-label="Review release of ${name} #${o.uid} for ${releaseValue(i,o)} Essence" onclick="requestRelease(${o.uid})" ${plan?.blocked?'disabled title="'+safe(plan.blocked)+'"':''}>Release · ◈${releaseValue(i,o)}</button>`
}
function releaseDialog(){return '<dialog id="release-dialog" class="release-dialog" aria-labelledby="release-dialog-title" oncancel="event.preventDefault();cancelRelease()"><div id="release-review"></div></dialog>'}
function requestRelease(uid){
 if(tab!=='Collection')return;const plan=releasePlan(uid);if(!plan||plan.blocked)return;
 releaseChoice=uid;const {i,o,backup,deployed,value}=plan,d=D[i],name=safe(o.nick||d.name),special=o.anomaly||variantOf(o)!=='natural'||d.rarity>=2||o.m>0||bondOf(o)>=60||isHybrid(i);
 const change=deployed?(backup?'Your deployed slot will be filled by '+safe(backup.nick||d.name)+' #'+backup.uid+'.':'This creature will be removed from your formation.'):backup?'Another '+safe(d.name)+' #'+backup.uid+' will become your active individual.':'';
 $('release-review').innerHTML=`<h2 id="release-dialog-title">Release creature?</h2><div class="release-preview">${portrait(i,o)}<div><b>${name}</b><small>${d.name} #${o.uid} · Lv.${o.l} · ${R[d.rarity]}</small><small>${isFabled(i)?'Fabled':FORMS[o.m]} · ${variantLabel(o)}</small></div></div><div class="release-payout"><small>You receive</small><strong>◈ ${value} Essence</strong></div><p>This permanently releases this individual and its training, bond and genes. You keep the species discovery, its portrait unlock and any owned relic.</p>${P.profile?.favoriteUid===uid?'<p class="release-warning">This will also clear your favorite creature slot.</p>':''}${special?'<p class="release-warning">This is a rare, special, hybrid or invested-in creature. Double-check before releasing.</p>':''}${change?'<p class="release-formation-note">'+change+'</p>':''}<div class="release-actions"><button type="button" autofocus onclick="cancelRelease()">Keep creature</button><button type="button" class="release-confirm" onclick="confirmRelease(${uid})">Release for ◈${value}</button></div>`;
 const modal=$('release-dialog');if(modal&&!modal.open){if(typeof modal.showModal==='function')modal.showModal();else modal.open=true}
}
function cancelRelease(){
 releaseChoice=null;const modal=$('release-dialog');if(modal?.open){if(typeof modal.close==='function')modal.close();else modal.open=false}
}
function confirmRelease(uid){
 if(tab!=='Collection'||releaseChoice!==uid)return false;
 const plan=releasePlan(uid);if(!plan||plan.blocked){cancelRelease();return false}
 const {i,o,active,backup,value}=plan;
 settleHabitatIncome();recordAchievementPeaks(o);
 // Preserve names in existing family trees without keeping the released specimen playable.
 if(roster().some(v=>v.o.uid!==uid&&ancestorIds(v.o).includes(uid))||P.eggs.some(e=>ancestorIds(e).includes(uid))){(P.releasedLineage??={})[uid]={i,nick:o.nick||''}}
 if(active){
  if(backup){if(!deployable(backup))P.team=P.team.filter(f=>f.i!==i);P.owned[i]=backup;P.reserve[i]=P.reserve[i].filter(v=>v.uid!==backup.uid)}
  else{delete P.owned[i];P.team=P.team.filter(f=>f.i!==i);if(!(P.releasedSpecies||[]).includes(i))(P.releasedSpecies??=[]).push(i)}
 }else P.reserve[i]=P.reserve[i].filter(v=>v.uid!==uid);
 if(P.reserve[i]&&!P.reserve[i].length)delete P.reserve[i];
 P.money+=value;releaseNotice=(o.nick||D[i].name)+' released · +'+value+' Essence';
 if(parentAChoice===uid)parentAChoice=null;if(parentBChoice===uid)parentBChoice=null;if(careChoice===uid)careChoice=null;
 if(hatchReveal?.o?.uid===uid)hatchReveal=null;
 if(P.profile?.favoriteUid===uid)P.profile.favoriteUid=null;
 cancelRelease();changed();return true;
}

P.depth=P.depth||1;P.bestDepth=P.bestDepth||0;P.eggs=P.eggs||[];let endless=false,weather=0;
const climates=[['Clear',null],['Blood Moon','Infernal'],['Spirit Fog','Spectral'],['Storm','Celestial'],['Deep Rain','Abyssal'],['Wild Bloom','Fae']];
const TRAIN_COST=60,TRAIN_XP=35,EVOLUTION_COST=[175,400],CARE_COOLDOWN=43200000,CARE_GAIN=5,CARE_RESET_COST=1;
const DAILY_QUESTS=[['wins','Win hunts',3,45],['captures','Capture creatures',2,55],['training','Train creatures',2,35]];
const breedPrice=c=>({essence:c.same?150:200,shards:c.same?1:2});
function shardWallet(){return Math.max(0,Math.floor(Number(P.soulshards)||0))}
function awardShards(n){P.soulshards=shardWallet()+n}
function timeRemaining(ms){const sec=Math.ceil(Math.max(0,ms)/1000),h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return h?h+'h '+m+'m':m?m+'m '+s+'s':s+'s'}
function shardInfo(){return 'Earn 1 Soulshard at 5, 10 and 15 hunt wins each day; 1 for each new campaign boss and new endless record at multiples of 5; 2 for each first realm crest, plus one-time field research and mastery rewards. No passive Soulshards.'}
let parentAChoice=null,parentBChoice=null,careChoice=null,hatchReveal=null;
// v0.32 — shell appearance and incubation are independent of creature IDs.
// The egg's tier is locked when laid; existing eggs keep their already-saved deadlines.
const EGG_INCUBATIONS=[30*60000,2*3600000,6*3600000,12*3600000];
const EGG_KINDS=[
 {id:'wildheart',name:'Wildheart Egg',origin:'Cryptid',color:'#a7ce76',desc:'Earthy shell threaded with living roots.',sample:0},
 {id:'moonbloom',name:'Moonbloom Egg',origin:'Fae',color:'#e5b6ee',desc:'Moonlit petals shelter a fae heart.',sample:6},
 {id:'veilbound',name:'Veilbound Egg',origin:'Spectral',color:'#ba9af4',desc:'A mist-bound shell from beyond the veil.',sample:5},
 {id:'shrinebound',name:'Shrinebound Egg',origin:'Yokai',color:'#efac92',desc:'A lacquered shell sealed beneath ancient charms.',sample:9},
 {id:'tideglass',name:'Tideglass Egg',origin:'Abyssal',color:'#7ae3ea',desc:'Pearlescent scales cradle deepwater life.',sample:8},
 {id:'riftglass',name:'Riftglass Egg',origin:'Anomalous',color:'#a3e4ad',desc:'A crystalline shell shaped by impossible energies.',sample:10},
 {id:'runestone',name:'Runestone Egg',origin:'Mythic',color:'#f0c282',desc:'Ancient runes mark the blood of legends.',sample:22},
 {id:'starforged',name:'Starforged Egg',origin:'Celestial',color:'#b6def8',desc:'Constellations glimmer beneath its shell.',sample:14},
 {id:'cinder',name:'Cinder Egg',origin:'Infernal',color:'#ff9a7c',desc:'Embers burn beneath an obsidian crust.',sample:4},
 {id:'confluence',name:'Confluence Egg',color:'#d6b0f6',desc:'Two bloodlines interlace in a single shell.',sample:hybridId(0,1)},
 {id:'resonant',name:'Resonant Egg',color:'#e7c7fa',desc:'Iridescent magic hints at a rare variant.',sample:0,variant:'bloodmoon'},
 {id:'aberrant',name:'Aberrant Egg',color:'#bcf389',desc:'An unstable shell conceals an anomalous presence.',sample:10,anomaly:true}
];
const eggKindDef=id=>EGG_KINDS.find(e=>e.id===id);
const EGG_VARIANT_FLOOR={natural:0,albino:1,gilded:1,spectral:2,voidborn:3,bloodmoon:3};
const eggBaseTier=i=>Math.max(0,Math.min(3,D[i]?.rarity??0));
function deriveEggTier(e){return Math.max(eggBaseTier(e.i),EGG_VARIANT_FLOOR[variantOf(e)]??0,e.anomaly?2:0)}
function eggTier(e){return Number.isInteger(e.eggTier)&&e.eggTier>=0&&e.eggTier<=3?e.eggTier:deriveEggTier(e)}
function eggKind(e){
 return eggKindDef(e.eggKind)||(e.anomaly?eggKindDef('aberrant'):isRareVariant(e)?eggKindDef('resonant'):isHybrid(e.i)?eggKindDef('confluence'):EGG_KINDS.find(f=>f.origin===D[e.i]?.origin))||eggKindDef('wildheart');
}
function sealEgg(e,now=Date.now()){
 // Called only when a NEW egg is laid. Never rewrite an existing incubation.
 e.eggTier=deriveEggTier(e);e.eggKind=eggKind(e).id;e.incubationMs=EGG_INCUBATIONS[e.eggTier];e.created=now;e.ready=now+e.incubationMs;return e;
}
const eggArtPath=kind=>`assets/nursery/eggs/${kind.id}.webp`;
const eggDurationLabel=ms=>{const m=Math.max(1,Math.round(ms/60000));return m>=60?(Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'')):m+'m'};
function eggIcon(kind,cls=''){return `<img class="nursery-egg-icon ${cls}" src="${pixelArtUrl(eggArtPath(kind))}" width="640" height="640" alt="" decoding="async">`}
function eggStyle(e){const k=eggKind(e);return `--egg-tint:${k.color};--egg-rarity:${colors[eggTier(e)]}`}
function eggTierName(tier){return R[tier]}
function eggPreviewPanel(i){
 const kind=eggKind({i}),tier=eggBaseTier(i);
 return `<div class="nursery-egg-preview" style="${eggStyle({i})}">${eggIcon(kind)}<div><small>Expected shell</small><b>${kind.name}</b><small>${eggTierName(tier)} · ${eggDurationLabel(EGG_INCUBATIONS[tier])} minimum incubation</small><small>Inherited variants or anomalies may increase the egg’s rarity and incubation time.</small></div></div>`;
}
const HATCH_REVEAL_DURATION=4600;
let hatchSequence=0,nurseryPreviewKind='wildheart';
function hatchPlaying(v){return !!v?.playing&&Date.now()<v.started+HATCH_REVEAL_DURATION&&!habitatMotionReduced()}
function finishHatchReveal(token){
 if(hatchReveal?.token!==token)return false;
 hatchReveal.playing=false;
 const panel=$('nursery-hatch-reveal');
 panel?.classList?.remove('hatch-playing');panel?.classList?.add('hatch-complete');
 const result=$('nursery-hatch-details'),skip=$('nursery-hatch-skip'),status=$('nursery-hatch-status');
 if(result)result.hidden=false;if(skip)skip.hidden=true;if(status)status.textContent='Hatching complete';
 return true;
}
function hatchRevealPanel(){
 const v=hatchReveal;if(!v)return '';
 const kind=eggKind(v.egg),tier=eggTier(v.egg),playing=hatchPlaying(v),elapsed=playing?Math.max(0,Math.min(HATCH_REVEAL_DURATION,Date.now()-v.started)):0;
 return `<section id="nursery-hatch-reveal" class="hatch-reveal nursery-hatch-reveal egg-tier-${tier} ${playing?'hatch-playing':'hatch-complete'}" style="${eggStyle(v.egg)};--hatch-offset:-${elapsed}ms;--hatch-duration:${HATCH_REVEAL_DURATION}ms" aria-label="Hatching reveal"><div class="hatch-heading"><small>${eggTierName(tier)} · ${kind.name}</small><h3 id="nursery-hatch-status">${playing?'The shell is stirring…':'Hatching complete'}</h3></div><div class="nursery-hatch-stage" onanimationend="if(event.animationName==='nurseryHatchCreature')finishHatchReveal(${v.token})"><div class="hatch-altar-aura"></div><div class="nursery-hatch-shell" aria-hidden="true"><div class="hatch-egg-whole">${eggIcon(kind)}</div><div class="hatch-egg-half hatch-shell-left">${eggIcon(kind)}</div><div class="hatch-egg-half hatch-shell-right">${eggIcon(kind)}</div><div class="hatch-crack"></div></div><div class="nursery-hatch-creature">${portrait(v.i,v.o).replace(/loading="lazy"/g,'loading="eager"')}</div><div class="hatch-motes" aria-hidden="true">${Array.from({length:6},(_,i)=>`<i style="--mote-x:${[-35,-22,-10,11,24,34][i]}%;--mote-y:${[-65,-100,-78,-95,-66,-82][i]}%;--mote-size:${3+i%3}px"></i>`).join('')}</div></div><button id="nursery-hatch-skip" type="button" class="hatch-skip" onclick="finishHatchReveal(${v.token})" ${playing?'':'hidden'}>Skip animation</button><div id="nursery-hatch-details" aria-live="polite" ${playing?'hidden':''}><h3>Welcome, ${D[v.i].name}!</h3><small>${originLabel(D[v.i])} · ${variantLabel(v.o)}</small>${individualDetails(v.o,v.i)}${btn('Close','hatchReveal=null;render()')}</div></section>`;
}
function previewNurseryEgg(kindId){
 if(!NURSERY_PREVIEW||!eggKindDef(kindId)||P.eggs.length>=3)return false;
 nurseryPreviewKind=kindId;
 const kind=eggKindDef(kindId),i=kind.sample,d=D[i],now=Date.now(),parentIds=(d.parents||[i]).map(p=>P.owned[p]?.uid).filter(Number.isInteger);
 const e=sealEgg({i,trait:0,genes:[100,100],extraGenes:[100,100,100,100],parents:parentIds,ancestors:[],mutation:false,mutatedGene:-1,anomaly:!!kind.anomaly,variant:kind.variant||'natural',passive:null},now);
 e.created=now-e.incubationMs;e.ready=now;discoverHybridName(i);P.eggs.push(e);return true;
}
function addNurseryPreviewEgg(){if(!NURSERY_PREVIEW)return false;const kind=$('nursery-preview-kind')?.value||nurseryPreviewKind;if(!previewNurseryEgg(kind))return false;hatchReveal=null;render();return true}
function nurseryPreviewControls(){
 return NURSERY_PREVIEW?`<div class="nursery-preview-controls"><label>Sample egg<select id="nursery-preview-kind" aria-label="Preview egg type" onchange="nurseryPreviewKind=this.value">${EGG_KINDS.map(k=>`<option value="${k.id}" ${k.id===nurseryPreviewKind?'selected':''}>${k.name}</option>`).join('')}</select></label><button type="button" onclick="addNurseryPreviewEgg()" ${P.eggs.length>=3?'disabled':''}>Add ready sample egg</button><small>Preview only · hatch sample eggs without waiting.</small></div>`:'';
}

function compatibility(x,y){
 if(!x||!y)return {ok:false,reason:'Choose two collected creatures.'};
 if(isFabled(x.i)||isFabled(y.i))return {ok:false,reason:'Fabled creatures can only be obtained through their rare encounters; they cannot breed.'};
 if(x.o.uid===y.o.uid)return {ok:false,reason:'Choose two different individuals.'};
 if(isHybrid(x.i)||isHybrid(y.i)){if(x.i!==y.i)return {ok:false,reason:'Only two original species can create a new hybrid. Identical hybrids can reproduce.'};}
 const offspring=hybridId(x.i,y.i);
 if(inDevelopment(offspring))return {ok:false,offspring,reason:'In development · Breeding opens when this hybrid is illustrated.'};
 const a=ancestorIds(x.o),b=ancestorIds(y.o);
 if(a.includes(y.o.uid)||b.includes(x.o.uid)||a.some(id=>b.includes(id)))return {ok:false,reason:'These creatures share close ancestry.'};
 const same=x.i===y.i,score=same?100:D[x.i].origin===D[y.i].origin?80:65;return {ok:true,same,score,reason:same?'Same species · pure bloodline':score===80?'Shared origin · hybrid pairing':'Cross-origin · hybrid pairing',mutation:same?8:12,offspring:hybridId(x.i,y.i)};
}
function breed(a,b){
 const r=roster(),x=r.find(v=>v.o.uid===a),y=r.find(v=>v.o.uid===b),c=compatibility(x,y);
 const price=breedPrice(c);if(phase==='fight'||P.pending||!c.ok||P.money<price.essence||shardWallet()<price.shards||P.eggs.length>=3)return false;
 const [g1,g2]=[genomeOf(x.o),genomeOf(y.o)],mutation=Math.random()<c.mutation/100,mutatedGene=mutation?Math.floor(Math.random()*6):-1;
 const g=g1.map((v,k)=>Math.min(125,Math.max(85,Math.round((v+g2[k])/2)+Math.floor(Math.random()*5)-2+(k===mutatedGene?8:0))));
 const inherited=[passiveOf(x.o),passiveOf(y.o)].filter(Boolean),variants=[variantOf(x.o),variantOf(y.o)].filter(v=>v!=='natural');
 const passive=inherited.length&&Math.random()<.7?inherited[Math.floor(Math.random()*inherited.length)]:(Math.random()<.15?randomPassive():null);
 const variant=variants.length&&Math.random()<(variants.length===2?.30:.15)?variants[Math.floor(Math.random()*variants.length)]:rollVariant();
 const now=Date.now();discoverHybridName(c.offspring);P.money-=price.essence;awardShards(-price.shards);
 P.eggs.push(sealEgg({i:c.offspring,trait:Math.random()<.5?x.o.trait:y.o.trait,genes:g.slice(0,2),extraGenes:g.slice(2),mutation,mutatedGene,parents:[a,b],ancestors:[...new Set([...ancestorIds(x.o),...ancestorIds(y.o)])].slice(0,30),anomaly:Math.random()<((x.o.anomaly||y.o.anomaly)? .1 : .02),variant,passive},now));hatchReveal=null;render();return true
}
function hatch(k){const e=P.eggs[k];if(!Number.isInteger(k)||!e||Date.now()<e.ready||phase==='fight'||P.pending)return false;
 const o={l:1,x:0,m:0,e:-1,trait:e.trait,anomaly:e.anomaly,genes:e.genes,extraGenes:e.extraGenes||[100,100,100,100],parents:e.parents,ancestors:e.ancestors||[],mutation:e.mutation,mutatedGene:e.mutatedGene,variant:variantOf(e),passive:passiveOf(e),bond:0};
 addIndividual(e.i,o);P.eggs.splice(k,1);
 // The creature is granted and saved before the reveal, so skipping/reloading
 // never loses or duplicates a hatch. The display itself is deliberately transient.
 const inNursery=tab==='Sanctuary'&&habitatOpen===null,token=++hatchSequence;
 hatchReveal={i:e.i,o,egg:{i:e.i,eggKind:eggKind(e).id,eggTier:eggTier(e)},token,started:Date.now(),playing:inNursery&&!habitatMotionReduced()};
 save();changed();
 if(inNursery)$('nursery-hatch-reveal')?.scrollIntoView?.({block:'center',behavior:'instant'});
 if(hatchReveal?.playing&&typeof setTimeout==='function')setTimeout(()=>finishHatchReveal(token),HATCH_REVEAL_DURATION+350);
 return true;
}
function careRemaining(o,now=Date.now()){return o?.lastCare?Math.max(0,o.lastCare+CARE_COOLDOWN-now):0}
function care(uid){const v=roster().find(r=>r.o.uid===uid);if(!v||phase==='fight'||P.pending||bondOf(v.o)>=BOND_MAX||careRemaining(v.o))return false;v.o.lastCare=Date.now();gainBond(v.o,CARE_GAIN);changed();return true}
function resetCare(uid){const v=roster().find(r=>r.o.uid===uid);if(!v||phase==='fight'||P.pending||bondOf(v.o)>=BOND_MAX||!careRemaining(v.o)||shardWallet()<CARE_RESET_COST)return false;
 if(typeof window.confirm==='function'&&!window.confirm('Spend 1 Soulshard to make care available now?'))return false;
 awardShards(-CARE_RESET_COST);delete v.o.lastCare;changed();return true}
function careLabel(o,now=Date.now()){const left=careRemaining(o,now);return bondOf(o)>=BOND_MAX?'Eternal bond':left?'Care in '+timeRemaining(left):'Care · +'+CARE_GAIN+' bond'}
function careActions(o){const locked=phase==='fight'||!!P.pending||bondOf(o)>=BOND_MAX,left=careRemaining(o);return `<div class="care-actions"><button data-care-uid="${o.uid}" onclick="care(${o.uid})" ${locked||left?'disabled':''}>${careLabel(o)}</button><button class="shard-button" data-care-reset="${o.uid}" onclick="resetCare(${o.uid})" ${locked||!left||shardWallet()<CARE_RESET_COST?'disabled':''}>Reset timer · ✦${CARE_RESET_COST}</button><small>✦ ${shardWallet()} available · Reset allows care immediately.</small></div>` }
function chooseParent(which,uid){const v=roster().find(v=>v.o.uid===uid);if(v)playCreatureCry(v.i);if(which===0)parentAChoice=uid;else parentBChoice=uid;hatchReveal=null;previewSelectedPair();render()}
function chooseCare(uid){const v=roster().find(v=>v.o.uid===uid);if(!v)return false;playCreatureCry(v.i);careChoice=uid;careFeedFx=null;careFeedNotice=null;render();return true}
// v0.31 — provisions. Compatibility follows a specimen's actual origins, never its variant.
const FOOD_DAILY_LIMIT=2;
const FOODS=[
 {id:'wildberry',name:'Wildwood Forage',types:['Cryptid'],rarity:1,bond:4,desc:'Bramble berries and earthy roots gathered where the woods grow wild.'},
 {id:'veil-essence',name:'Veil Essence',types:['Spectral'],rarity:1,bond:4,desc:'A cold, luminous morsel harvested from the boundary between worlds.'},
 {id:'tidal-roe',name:'Tidal Roe',types:['Abyssal'],rarity:1,bond:4,desc:'Pearlescent deepwater roe nestled in luminous kelp.'},
 {id:'moonblossom',name:'Moondew Blossom',types:['Fae'],rarity:1,bond:4,desc:'Petals soaked in moonlight, sweeter than any mortal honey.'},
 {id:'spirit-rice',name:'Shrine Offering',types:['Yokai'],rarity:1,bond:4,desc:'A sacred persimmon and rice cake left at a forgotten shrine.'},
 {id:'riftfruit',name:'Riftfruit',types:['Anomalous'],rarity:1,bond:4,desc:'Strange crystal fruit that ripens where reality thins.'},
 {id:'ambrosia',name:'Golden Ambrosia',types:['Mythic'],rarity:1,bond:4,desc:'The golden fruit of an orchard lost to legend.'},
 {id:'starfruit',name:'Astral Starfruit',types:['Celestial'],rarity:1,bond:4,desc:'A fruit touched by starlight, said to fall from the heavens.'},
 {id:'cinderpod',name:'Cinderpod',types:['Infernal'],rarity:1,bond:4,desc:'A volcanic pod with a warm, ember-filled heart.'},
 {id:'heartroot-honey',name:'Heartroot Honey',types:['Cryptid','Fae','Yokai'],rarity:2,bond:7,desc:'Rare honey drawn from the roots of a thousand-year-old spirit tree.'},
 {id:'veil-crescent',name:'Veilmilk Crescent',types:['Spectral','Anomalous','Abyssal'],rarity:2,bond:7,desc:'A moon-shaped delicacy infused with mist from hidden realms.'},
 {id:'sunforge-fruit',name:'Sunforge Fruit',types:['Celestial','Mythic','Infernal'],rarity:2,bond:7,desc:'A radiant fruit nourished by ancient ritual fires.'},
 {id:'moss-cap',name:'Moss Cap',types:['Cryptid','Fae','Yokai'],rarity:0,bond:2,desc:'A tender mushroom that sprouts in the tracks of forest giants.'},
 {id:'brinepear',name:'Brinepear',types:['Spectral','Anomalous','Abyssal'],rarity:0,bond:2,desc:'Salty blue fruit that drifts ashore at low tide.'},
 {id:'ash-plum',name:'Ash Plum',types:['Celestial','Mythic','Infernal'],rarity:0,bond:2,desc:'A smoky plum that ripens in the ashes of fallen stars.'},
 {id:'elder-heart',name:'Elderheart Truffle',types:['Cryptid','Fae','Yokai'],rarity:3,bond:12,desc:'Gold veins trace a hidden map of the oldest roots in the grove.'},
 {id:'leviathan-pearl',name:'Leviathan Pearl',types:['Spectral','Anomalous','Abyssal'],rarity:3,bond:12,desc:'A soft pearl of sea jelly with a tiny storm trapped inside.'},
 {id:'phoenix-fig',name:'Phoenix Fig',types:['Celestial','Mythic','Infernal'],rarity:3,bond:12,desc:'Beneath its fiery skin, each golden seed holds a spark of rebirth.'}
];
const nutrition=o=>({
 hp:Math.min(50,Math.max(0,Number(o?.mealHP)||0)),
 atk:Math.min(5,Math.max(0,Number(o?.mealATK)||0))
});
function mealBonus(food,o){
 const {hp,atk}=nutrition(o);
 return {hp:Math.min(50-hp,[0,0,5,10][food.rarity]),atk:food.rarity===3?Math.min(1,5-atk):0};
}
function mealText({gain,hp,atk}){
 return [gain&&'+'+gain+' bond',hp&&'+'+hp+' HP',atk&&'+'+atk+' ATK'].filter(Boolean).join(' · ');
}
// Pixel silhouettes and palettes for the unframed objects in the grove.
const mealShapes={
 fruit:'......oo.../.ggg.o...../..gGo.ooo../...oooo22o./..o344332o./.o34443332o/.o34333332o/.o33333322o/.o23333222o/..o222222o./...oo.ooo..',
 pear:'.....oo..../....ogggg../....o.Gg.../...o33o..../...o432o.../..o44332o../.o4433332o./o343333322o/o333333222o/o233332222o/.o2222222o./..ooooooo..',
 berry:'..gg..gggg./...GggGG.../..oooGooo../.o443o443o./.o332o332o./..ooo2ooo../.o443o443o./.o332o332o./..ooo2ooo../....o43o.../....o32o.../.....oo....',
 gem:'.....o...../....o4o..../...o443o.../..o44332o../.o4433322o./o444333222o/.o3433322o./..o34322o../...o332o.../....o2o..../.....o.....',
 star:'.....o...../....o4o..../....o43o.../oooo433oooo/o444433332o/.o3333332o./..o33332o../..o33332o../..o33232o../.o32oo232o./.ooo..ooo..',
 cap:'...ooooo.../..o34432o../.o4433322o./o343344332o/o333333222o/ooooooooooo/...o443o.../...o443o.../..o44432o../...ooooo...',
 orb:'...ooooo.../..o34432o../.o4433332o./o443333332o/o433334332o/o333343332o/o333433322o/.o3333322o./..o22222o../...ooooo...',
 moon:'....ooooo../..oo443o.../.o4432o..../o4432o...../o4332o...../o3332o...../o33332o...o/.o33332ooo3/.o23333332o/..oo2222oo./....oooo...',
 bloom:'....ooo..../.oo.o4o.oo./o44o343o44o/o343343343o/.o3344433o./..o34343o../.o3344433o./o343343343o/o33o343o33o/.oo.o3o.oo./....ooo....',
 comb:'..ooo.ooo../.o434o434o./o432343234o/.o434o434o./..ooo.ooo../...o434o.../..o43234o../...o434o.../....ooo....'
};
const mealArt={
 wildberry:['berry','86203c','e4314c','ffbf93'],'veil-essence':['pear','57429f','b990ff','fffaff'],
 'tidal-roe':['berry','a03921','ff8841','fff6bf'],moonblossom:['bloom','ad397b','fa8dc4','fffacc'],
 'spirit-rice':['cap','993615','ff722a','fff6de'],riftfruit:['gem','6415a5','ea50ff','ffcffa'],
 ambrosia:['fruit','bc5813','ffb927','fffca6'],starfruit:['star','7b60bb','ffdf62','ffffff'],
 cinderpod:['pear','721a26','fa481a','ffcd52'],'heartroot-honey':['comb','ab4b12','ffa51d','fff695'],
 'veil-crescent':['moon','504ba5','97bcff','fff9ef'],'sunforge-fruit':['fruit','ae210e','ff6314','fffc82'],
 'moss-cap':['cap','315327','8fbe39','ffe5a0'],brinepear:['pear','165581','32c9cb','ddffec'],
 'ash-plum':['fruit','37234f','9756bc','ffc4ef'],'elder-heart':['orb','532237','a75326','ffdf61'],
 'leviathan-pearl':['orb','2350b1','72e7ef','fffafa'],'phoenix-fig':['pear','9b1439','ff5635','fff091']
};
function mealSprite(food,cls=''){
 const [shape,dark,mid,light]=mealArt[food.id],colors={o:'241529',g:'377025',G:'a2d644',2:dark,3:mid,4:light};
 const rows=mealShapes[shape].split('/'),paths={};
 rows.forEach((row,y)=>[...row].forEach((c,x)=>{
  if(colors[c])paths[c]=(paths[c]||'')+'M'+(x+2)+' '+(y+13-rows.length)+'h1v1h-1z';
 }));
 return `<svg aria-hidden="true" class="meal-sprite ${cls}" viewBox="0 0 15 15" shape-rendering="crispEdges">${Object.entries(paths).map(([c,d])=>`<path fill="#${colors[c]}" d="${d}"/>`).join('')}</svg>`;
}

const foodDef=id=>FOODS.find(f=>f.id===id);
const foodPath=id=>`assets/care/food/${id}.webp`;
const foodQuantity=id=>foodDef(id)?Math.max(0,Math.min(999,Math.floor(Number(P.foods?.[id])||0))):0;
const foodFits=(i,food)=>!!D[i]&&!!food&&originsOf(D[i]).some(type=>food.types.includes(type));
function awardFood(id,amount=1){
 if(!foodDef(id)||!Number.isInteger(amount)||amount<=0)return 0;
 const before=foodQuantity(id),after=Math.min(999,before+amount);
 if(after>before)(P.foods??={})[id]=after;
 return after-before;
}
function fedToday(o,day=today()){return o?.fedOn===day?Math.max(0,Math.min(FOOD_DAILY_LIMIT,Math.floor(Number(o.fedCount)||0))):0}
function feedEligibility(v,food){
 if(!v||!food)return 'Choose a creature and food.';
 if(!foodFits(v.i,food))return 'Incompatible with this creature’s origin.';
 if(phase==='fight'||P.pending)return 'Finish the current encounter first.';
 const {hp,atk}=mealBonus(food,v.o);
 if(bondOf(v.o)>=BOND_MAX&&!hp&&!atk)return 'Maximum bond reached.';
 if(fedToday(v.o)>=FOOD_DAILY_LIMIT)return 'Daily feeding limit reached.';
 if(!foodQuantity(food.id))return 'Find this food in hunts or expeditions.';
 return '';
}
let careFeedFx=null,careFeedToken=0,careFeedNotice=null;
const CARE_FEED_DURATION=4800;
function careFeedStart(box,body){
 // Convert the visible sprite center to the enclosure's coordinate space so
 // feeding starts where the current stroll left it, regardless of screen width.
 if(!box||!body||![box.left,box.top,box.width,box.height,body.left,body.top,body.width,body.height].every(Number.isFinite)||box.width<=0||box.height<=0||body.width<=0||body.height<=0)return {x:66,y:64};
 const x=(body.left+body.width/2-box.left)/box.width*100,y=(body.top+body.height/2-box.top)/box.height*100;
 return {x:Math.round(Math.max(18,Math.min(78,x))*100)/100,y:Math.round(Math.max(46,Math.min(76,y))*100)/100};
}
function feedCreature(uid,id){
 const v=roster().find(v=>v.o.uid===uid),food=foodDef(id);
 if(feedEligibility(v,food))return false;
 const count=fedToday(v.o),before=bondOf(v.o),quantity=foodQuantity(id);
 const enclosure=$('care-enclosure'),body=careChoice===uid?enclosure?.querySelector?.('.care-creature-body'):null;
 const start=careFeedStart(enclosure?.getBoundingClientRect?.(),body?.getBoundingClientRect?.());
 P.foods[id]=quantity-1;if(!P.foods[id])delete P.foods[id];if(!Object.keys(P.foods).length)delete P.foods;
 v.o.fedOn=today();v.o.fedCount=count+1;gainBond(v.o,food.bond);
 const gain=bondOf(v.o)-before,{hp,atk}=mealBonus(food,v.o),old=nutrition(v.o);
 if(hp)v.o.mealHP=old.hp+hp;
 if(atk)v.o.mealATK=old.atk+atk;
 careChoice=uid;careFeedNotice={uid,id,gain,hp,atk};
 careFeedFx={uid,id,gain,hp,atk,start,token:++careFeedToken,until:Date.now()+CARE_FEED_DURATION};
 // Persist the meal and bond together before any transient visuals.
 save();changed();
 const token=careFeedFx?.token;
 if(typeof setTimeout==='function'&&token)setTimeout(()=>completeCareFeed(token),CARE_FEED_DURATION+150);
 return true;
}
function completeCareFeed(token){
 if(careFeedFx?.token!==token)return;
 careFeedFx=null;const enclosure=$('care-enclosure');
 enclosure?.classList?.remove('care-feeding');
 $('care-feed-animation')?.remove?.();
}
// Rare finds are selected from encountered origins; all rewards are credited exactly once
// at victory, with the receipt saved on P.pending.report.
function foodDropChance(report,enc){
 if(report?.fabled)return .30;
 if(enc)return enc.kind==='boss'?.30:['elite','secret'].includes(enc.kind)?.24:.20;
 if(report?.endless)return .17;
 return .12;
}
function rollFoodDrop(ids,report,enc,roll,rarityRoll,choiceRoll){
 if(!report?.win||!Array.isArray(ids)||!ids.length||roll>=foodDropChance(report,enc))return null;
 const available=FOODS.filter(f=>ids.some(i=>foodFits(i,f))&&foodQuantity(f.id)<999);
 const preferred=available.filter(f=>f.rarity===(rarityRoll<.01?3:rarityRoll<.15?2:rarityRoll<.55?0:1));
 const pool=preferred.length?preferred:available;
 if(!pool.length)return null;
 const food=pool[Math.min(pool.length-1,Math.max(0,Math.floor(choiceRoll*pool.length)))];
 return {id:food.id,quantity:1};
}
function grantBattleFood(ids,report,enc){
 // Independent deterministic rolls avoid perturbing capture, traits or encounter RNG on reload.
 const key=['provisions',P.wins,P.stage,report.area,report.depth??0,report.mode,realmActive()?.id??0,realmActive()?.step??0];
 const roll=n=>(realmHash(...key,n)>>>0)/4294967296;
 const drop=rollFoodDrop(ids,report,enc,roll('drop'),roll('rarity'),roll('choice'));
 if(!drop)return null;
 const quantity=awardFood(drop.id,drop.quantity);return quantity?{id:drop.id,quantity}:null;
}
function foodIcon(food,cls=''){
 if(food.rarity===0||food.rarity===3)return mealSprite(food,'food-icon '+cls);
 return `<img class="food-icon ${cls}" src="${pixelArtUrl(foodPath(food.id))}" width="80" height="80" alt="" loading="lazy" decoding="async">`;
}
function foodRewardReceipt(report){
 const drop=report?.foodDrop,food=foodDef(drop?.id);
 if(!food||!drop.quantity)return '';
 return `<section class="food-reward" aria-label="Food found">${foodIcon(food)}<div><small>${R[food.rarity]} food discovered</small><strong>+${drop.quantity} ${food.name}</strong><small>${food.types.join(' / ')} · +${food.bond} bond when fed ${mealText(mealBonus(food))}</small></div><span class="food-reward-sigil" aria-hidden="true">✧</span></section>`;
}
const careEnclosureKey=i=>HABITAT_SCENES[Math.max(0,habitatHome(i))].key;
// The enclosure's CSS timeline owns position and facing. Sample that same
// clock for the legs so a pause, a meal or a tab change cannot cause drift.
function carePose(u,ms,meal,approaching=true){
 const cycle=meal?ms/CARE_FEED_DURATION:ms%34000/34000;
 const walk=meal?approaching&&cycle<.58:(cycle>.12&&cycle<.44)||(cycle>.57&&cycle<.89);
 const state=walk?'walk':'idle',profile=ACTOR_PROFILES[u.i];
 const span=walk?profile.walkSpan||960:profile.idleSpan||1600;
 return {direction:'right',frame:actorFrameFor(state,(ms%span)/span,u),state};
}
function careResident(i,o,fx){
 const fallback=portrait(i,o);
 if(!ACTOR_PROFILES[i])return fallback;
 const u={i,m:formIndex(o)};
 const moving=fx?Math.hypot(fx.start.x-66,fx.start.y-64)>2:true;
 return `<care-actor data-i="${i}" data-m="${u.m}" data-variant="${variantOf(o)}" data-anomaly="${+!!o.anomaly}" data-approach="${+moving}" data-cry-id="${i}">${fallback}<img hidden src="${actorAtlas(u,'right').src}" alt=""><canvas width="192" height="192" aria-hidden="true"></canvas></care-actor>`;
}
if(typeof window.customElements!=='undefined')customElements.define('care-actor',class extends HTMLElement{
 connectedCallback(){
  const u={i:+this.dataset.i,m:+this.dataset.m,variant:this.dataset.variant,anomaly:this.dataset.anomaly==='1'};
  const walker=this.closest('.care-creature-walker'),sheet=actorAtlas(u,'right');
  let previous=-1,last=-100,visible=true;
  if(window.IntersectionObserver){
   this.observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting});
   this.observer.observe(this);
  }
  const tick=now=>{
   if(!this.isConnected||sheet.actorFailed)return;
   this.frame=requestAnimationFrame(tick);
   if(!visible||document.hidden||now-last<75||!actorAtlasReady(u,sheet))return;
   last=now;
   const motion=walker.getAnimations?.().find(a=>a.animationName==='careWander'||a.animationName==='careFeedApproach');
   const pose=carePose(u,motion?.currentTime||0,motion?.animationName==='careFeedApproach',this.dataset.approach==='1');
   if(previous===pose.frame)return;
   const c=this.querySelector('canvas')?.getContext('2d');
   if(!c)return;
   c.setTransform(1,0,0,1,96,192);c.clearRect(-96,-192,192,192);
   if(actorFrameImage(c,u,pose,192,0)){
    previous=pose.frame;
    this.classList.add('care-ready');
   }
  };
  this.frame=requestAnimationFrame(tick);
 }
 disconnectedCallback(){this.observer?.disconnect();cancelAnimationFrame(this.frame)}
});
function careEnclosure(v){
 const {i,o}=v,key=careEnclosureKey(i),fx=careFeedFx?.uid===o.uid&&careFeedFx.until>Date.now()?careFeedFx:null,food=foodDef(fx?.id),playing=!!food&&!habitatMotionReduced();
 return `<div id="care-enclosure" class="care-enclosure care-${key} ${habitatMotionClass()} ${playing?'care-feeding':''}" style="--care-bg:url('${pixelArtUrl('assets/care/enclosures/'+key+'.webp')}');--care-size:${isFabled(i)?17:Math.min(17,15*evolutionScale(o))}%;${playing?`--care-feed-start-x:${fx.start.x}%;--care-feed-start-y:${fx.start.y}%`:''}" aria-label="${safe(o.nick||D[i].name)} roaming in the care enclosure"><div class="care-scene-vignette"></div><div class="care-air" aria-hidden="true">${[13,27,39,56,74,88].map((x,k)=>`<i style="left:${x}%;top:${38+k*17%47}%;animation-delay:-${k*1.33}s"></i>`).join('')}</div><div class="care-creature-walker ${spriteMotion(i)}" ${playing?`onanimationend="if(event.animationName==='careFeedApproach')completeCareFeed(${fx.token})"`:''}><div class="care-creature-body"><span class="care-ground-shadow"></span><div class="care-creature-avatar">${careResident(i,o,fx)}</div></div></div>${playing?`<div id="care-feed-animation" aria-hidden="true"><div class="care-meal">${mealSprite(food)}</div><span class="care-heart care-heart-one">♥</span><span class="care-heart care-heart-two">♥</span><span class="care-heart care-heart-three">♥</span><span class="care-feed-gain">${mealText(fx)}</span></div>`:''}<span class="care-enclosure-tag">${{woodland:'Woodland Grove',spirit:'Spirit Hollow',lagoon:'Moonlit Lagoon',temple:'Sunfall Canyon'}[key]}</span></div>`;
}
function foodCard(v,food){
 const qty=foodQuantity(food.id),reason=feedEligibility(v,food),label=!foodFits(v.i,food)?'Wrong type':!qty?'Not found':fedToday(v.o)>=FOOD_DAILY_LIMIT?'Full today':reason==='Maximum bond reached.'?'Max bond':reason?'Unavailable':'Feed';
 return `<article class="care-food-card food-rarity-${food.rarity} ${qty?'food-stocked':'food-empty'}">${foodIcon(food)}<div class="care-food-title"><small>${R[food.rarity]} · +${food.bond} bond</small><b>${food.name}</b><span class="care-food-quantity">Owned: ${qty}</span></div><small class="care-food-types">${food.types.join(' / ')}</small><p>${food.desc} ${food.rarity>=2?'<strong>'+(mealText(mealBonus(food,v.o))||'Stat cap reached')+(mealText(mealBonus(food,v.o))?' permanent':'')+'</strong>':''}</p><button type="button" class="${!reason?'primary':''}" onclick="feedCreature(${v.o.uid},'${food.id}')" ${reason?'disabled':''} title="${safe(reason||'Feed '+food.name)}">${label}</button></article>`;
}
function creatureCarePanel(v,r){
 const total=FOODS.reduce((n,f)=>n+foodQuantity(f.id),0),other=FOODS.filter(f=>!v||!foodFits(v.i,f)),matches=v?FOODS.filter(f=>foodFits(v.i,f)):[];
 if(!v)return '<section id="care-section" class="panel sanctuary-care"><h2>Creature care</h2><p>Capture your first creature to begin caring for it.</p></section>';
 const {i,o}=v,fed=fedToday(o),notice=careFeedNotice?.uid===o.uid?careFeedNotice:null,locked=phase==='fight'||!!P.pending;
 return `<section id="care-section" class="panel sanctuary-care creature-care"><div class="section-heading"><div><h2>Creature care</h2><small>Food pouch · ${total} item${total===1?'':'s'}</small></div></div><label class="care-choose">Choose a creature<select aria-label="Choose creature to care for" onchange="chooseCare(+this.value)">${rosterOptions(r,careChoice)}</select></label>${careEnclosure(v)}<div class="care-specimen-info"><div><h3>${safe(o.nick||D[i].name)}</h3><small>${originLabel(D[i])} · ${variantLabel(o)}${isFabled(i)?'':' · '+evolutionRoman(o)}</small></div>${bondHtml(o)}</div><div class="care-feeding-summary"><div><h3>Feeding</h3><small>${fed}/${FOOD_DAILY_LIMIT} servings today · resets at local midnight</small></div><div class="care-fullness" role="img" aria-label="${fed} of ${FOOD_DAILY_LIMIT} meals used">${Array.from({length:FOOD_DAILY_LIMIT},(_,n)=>`<span class="${n<fed?'meal-used':''}">✧</span>`).join('')}</div></div>${notice?`<p class="care-feed-notice" role="status">${safe(o.nick||D[i].name)} enjoyed ${foodDef(notice.id).name}. ${mealText(notice)}!</p>`:''}<p class="care-feeding-hint">${locked?'Finish your current encounter to feed.':bondOf(o)>=BOND_MAX?'Max bond. Meals can still raise stats.':fed>=FOOD_DAILY_LIMIT?'This creature is full for today.':'Only foods matching this creature’s origin can be fed.'} Find food in hunts and expeditions.</p><p class="care-feeding-hint">Permanent meal bonuses · +${nutrition(o).hp}/50 HP · +${nutrition(o).atk}/5 ATK</p><div class="care-food-grid">${matches.map(f=>foodCard(v,f)).join('')}</div><details class="care-other-foods"><summary>Other foods · ${other.reduce((n,f)=>n+foodQuantity(f.id),0)} owned</summary><div class="care-food-grid">${other.map(f=>foodCard(v,f)).join('')}</div></details><div class="care-ritual"><h3>Bonding ritual</h3><small>Care every 12 hours (+5 bond). Soulshards reset the ritual timer, not today’s feeding limit.</small>${careActions(o)}</div></section>`;
}

function rosterOptions(r,id){return r.map(({i,o})=>`<option value="${o.uid}" ${o.uid===id?'selected':''}>${safe(o.nick||D[i].name)} #${o.uid} · ${originLabel(D[i])}</option>`).join('')}
function parentCard(v){return v?`<div class="parent-card">${portrait(v.i,v.o)}<b>${safe(v.o.nick||D[v.i].name)}</b><small>${variantLabel(v.o)} · ${personalities[v.o.trait][0]}</small>${passiveHtml(v.o)}<details class="parent-genes"><summary>Six genes</summary>${geneHtml(v.o)}</details></div>`:'<div class="parent-card">No parent selected</div>'}
function eggDuration(e){return Number.isFinite(e.incubationMs)&&e.incubationMs>0?e.incubationMs:Math.max(1,e.ready-(Number.isFinite(e.created)?e.created:e.ready-60000))}
function eggPanel(){
 return P.eggs.length?P.eggs.map((e,k)=>{
  const now=Date.now(),left=Math.max(0,e.ready-now),progress=Math.min(100,Math.max(0,100-left/eggDuration(e)*100)),kind=eggKind(e),tier=eggTier(e),locked=!!left||phase==='fight'||!!P.pending;
  return `<article class="egg-card nursery-egg-card egg-tier-${tier} ${left?'':'nursery-egg-ready'}" data-egg-card-ready="${e.ready}" style="${eggStyle(e)}"><div class="nursery-egg-portrait"><div class="nursery-egg-halo"></div>${eggIcon(kind)}<span class="egg-slot">Slot ${k+1}</span></div><div class="nursery-egg-info"><span class="egg-rarity-label">${eggTierName(tier)} egg</span><h4>${kind.name}</h4><small>${originLabel(D[e.i])} · ${eggDurationLabel(eggDuration(e))} incubation</small><p>${kind.desc}</p><div class="meter"><i data-egg-progress="${e.ready}" data-egg-duration="${eggDuration(e)}" style="width:${progress}%"></i></div><small class="egg-clock" data-egg-clock="${e.ready}">${left?timeRemaining(left)+' remaining':'Ready to hatch'}</small><button type="button" class="primary nursery-hatch-button" data-egg-ready="${e.ready}" onclick="hatch(${k})" ${locked?'disabled':''}>Hatch egg</button></div></article>`;
 }).join(''):'<div class="nursery-empty"><span aria-hidden="true">◈</span><p>No eggs incubating.</p><small>Choose compatible parents to create a bloodline.</small></div>';
}
function bloodPanel(){
 const r=roster(),x=r.find(v=>v.o.uid===parentAChoice)||r[0],y=r.find(v=>v.o.uid===parentBChoice)||r.find(v=>compatibility(x,v).ok)||r.find(v=>v!==x)||r[0];
 parentAChoice=x?.o.uid??null;parentBChoice=y?.o.uid??null;const c=compatibility(x,y),price=breedPrice(c),blocked=phase==='fight'||!!P.pending||P.money<price.essence||shardWallet()<price.shards||P.eggs.length>=3;
 return `<section id="nursery-section" class="panel nursery bloodline-nursery ${habitatMotionReduced()?'nursery-motion-paused':'nursery-motion-full'}"><div class="nursery-hero"><div><h2>Bloodlines nursery</h2><small>${P.eggs.length}/3 eggs incubating</small></div></div><p class="hint">Pair two original species to discover a hybrid, or two of the same species to preserve its bloodline. Genes, passives and variants can be inherited.</p><div class="parent-select"><label>Parent A<select id="parentA" onchange="chooseParent(0,+this.value)">${rosterOptions(r,parentAChoice)}</select></label><label>Parent B<select id="parentB" onchange="chooseParent(1,+this.value)">${rosterOptions(r,parentBChoice)}</select></label></div><div class="parent-grid">${parentCard(x)}${parentCard(y)}</div><div class="compatibility ${c.ok?'compatible':'incompatible'}"><b>${c.ok?c.score+'% compatibility':'Incompatible'}</b><small>${c.reason}${c.ok?' · '+c.mutation+'% mutation chance':''}</small></div>${c.ok?offspringPreview(c.offspring)+eggPreviewPanel(c.offspring):c.offspring!=null?offspringPreview(c.offspring):''}${c.ok&&isHybrid(c.offspring)&&!hybridNameKnown(c.offspring)?btn('Mix pair · Reveal name','mixParents()'):''}<div class="nursery-price"><details class="egg-incubation-guide"><summary>Egg incubation by rarity</summary><div>${EGG_INCUBATIONS.map((time,tier)=>`<span style="--egg-rarity:${colors[tier]}"><b>${eggTierName(tier)}</b><small>${eggDurationLabel(time)}</small></span>`).join('')}</div><small>Rare variants and anomalies can raise egg rarity. Previously laid eggs keep their original timers.</small></details><small>Balance: ✦ ${shardWallet()}${P.eggs.length>=3?' · Incubator full':''}</small>${c.ok&&(P.money<price.essence||shardWallet()<price.shards)?'<small class="currency-warning">Not enough '+(P.money<price.essence?'Essence':'Soulshards')+'.</small>':''}<small>${shardInfo()}</small></div>${btn('Breed · ◈'+price.essence+' + ✦'+price.shards,`breed(${parentAChoice},${parentBChoice})`,!c.ok||blocked).replace('<button ','<button class="primary nursery-breed-button" ')}<div class="nursery-incubator-heading"><h3>Incubator</h3><span>${P.eggs.length}/3</span></div>${nurseryPreviewControls()}${eggPanel()}${hatchRevealPanel()}</section>`
}
// Unique illustrated six-stage habitat maps. Levels, residents and bank data are unchanged.
const HABITAT_MAX=5,HABITAT_COST=[0,100,180,320,520,800],HABITAT_LIMIT=6;
const HABITAT_SCENES=[
 {key:'woodland',color:'#b8e98b',stages:['Acorn carving','Sapling sentinel','Antler guardian','Verdant crown','Heartwood Stag Totem'],wild:'Oakwood crossing',effect:'fireflies',pools:[[34,66],[75,14]]},
 {key:'spirit',color:'#c4a8ff',stages:['Feather carving','Moonwatch perch','Veil keeper','Starlit wings','Moonveil Owl Totem'],wild:'Violet marsh',effect:'wisps',pools:[[13,24],[83,86]]},
 {key:'lagoon',color:'#8cecf1',stages:['Shell carving','Tide keeper','Pearl crest','Crown of currents','Tideheart Dragon Totem'],wild:'Pearlstrand',effect:'bubbles',pools:[[45,65],[58,76],[52,90]]},
 {key:'temple',color:'#f1ca81',stages:['Amber carving','Dawn keeper','Ember mane','Solar crown','Sunfire Lion Totem'],wild:'Amber bluffs',effect:'embers',pools:[]}
];
let habitatOpen=null,habitatSelected=null,habitatMotionMode='auto';
try{const value=localStorage.getItem('cryptarium-beta-habitat-motion');if(['auto','full','paused'].includes(value))habitatMotionMode=value}catch{}
const habitatMotionReduced=()=>habitatMotionMode==='paused'||(habitatMotionMode==='auto'&&reducedMotion.matches);
function habitatMotionClass(){return habitatMotionReduced()?'habitat-static':'habitat-full'}
function syncHabitatMotion(){if(tab!=='Sanctuary')return;const map=$(habitatOpen===null?'care-enclosure':'habitat-map');if(!map?.classList){render();return}const paused=habitatMotionReduced();map.classList.toggle('habitat-static',paused);map.classList.toggle('habitat-full',!paused);if(paused&&habitatOpen===null&&careFeedFx)completeCareFeed(careFeedFx.token);if(habitatOpen===null){const nursery=$('nursery-section');nursery?.classList?.toggle('nursery-motion-paused',paused);nursery?.classList?.toggle('nursery-motion-full',!paused);if(paused&&hatchReveal?.playing)finishHatchReveal(hatchReveal.token)}}
function setHabitatMotion(mode){if(!['auto','full','paused'].includes(mode))return false;habitatMotionMode=mode;storeSetting('cryptarium-beta-habitat-motion',mode);syncHabitatMotion();return true}
function toggleHabitatMotion(){return setHabitatMotion(habitatMotionReduced()?'full':'paused')}
const validHabitat=j=>Number.isInteger(j)&&j>=0&&j<habitats.length;
const habitatBuilt=j=>validHabitat(j)&&Number.isFinite(P.habitats?.[j]);
function habitatLevel(j){return habitatBuilt(j)?Math.max(1,Math.min(HABITAT_MAX,Math.floor(P.habitatMeta?.[j]?.level||1))):0}
// The primary origin determines which habitat can host an individual.
function habitatHome(i){const d=D[i];return habitats.findIndex(h=>h[1].includes(d?.origin))}
// Housing belongs to the individual. A roaming resident may still fight.
const TRAINING_GROUNDS=['Antler Sparring Ring','Moonveil Rune Court','Trident Wharf','Sunfire Arena'];
const STATIONS={train:{name:'Training yard',cost:220,gain:12,unit:'XP'},rest:{name:'Dream bower',cost:160,gain:1,unit:'bond'}};
const HOUR_MS=3600000;
function habitatMembers(j){return roster().filter(({i,o})=>habitatHome(i)===j&&!o.lodging).slice(0,HABITAT_LIMIT)}
function deployable(o){return !!o&&!o.duty&&o.lodging!=='reserve'}
function migrateHomes(){
 if(P.homesVersion)return;
 const counts=habitats.map(()=>0);
 for(const {i,o} of roster().sort((a,b)=>a.o.uid-b.o.uid)){
  const j=habitatHome(i);
  if(++counts[j]>HABITAT_LIMIT)o.lodging=P.owned[i]===o?'bench':'reserve';
 }
 // Bank elapsed time at the previous productivity limits before enforcing six beds.
 const now=Date.now();
 counts.forEach((n,j)=>{
  const level=habitatLevel(j);
  if(n<=HABITAT_LIMIT||!level)return;
  const earned=Math.max(0,now-P.habitats[j])/HOUR_MS*Math.min(n,[0,3,5,8,12,16][level])*HABITAT_HOURLY[level];
  const bank=Math.min(habitatCapacity(j),(P.habitatMeta?.[j]?.bank||0)+earned);
  (P.habitatMeta??={})[j]={level,bank};P.habitats[j]=Math.max(now,P.habitats[j]);
 });
 P.homesVersion=1;
}
function settleDuties(now=Date.now()){
 let earned=false;
 for(const {o} of roster()){
  const duty=o.duty,station=STATIONS[duty?.kind];
  if(!station||!Number.isFinite(duty.since))continue;
  const hours=Math.floor((now-duty.since)/HOUR_MS);
  if(hours<=0)continue;
  if(duty.kind==='train')gainIndividualXP(o,hours*station.gain);
  else gainBond(o,hours*station.gain);
  duty.since+=hours*HOUR_MS;earned=true;
 }
 return earned;
}
function buildStation(j,kind){
 if(!formationEditable()||!habitatBuilt(j)||!Object.hasOwn(STATIONS,kind)||P.facilities?.[j]?.[kind]||P.money<STATIONS[kind].cost)return false;
 P.money-=STATIONS[kind].cost;
 ((P.facilities??={})[j]??={})[kind]=true;
 render();return true;
}
function sendResident(uid,to){
 if(!formationEditable())return false;
 const v=roster().find(v=>v.o.uid===uid);
 if(!v||!['home','bench','reserve','train','rest'].includes(to))return false;
 const {i,o}=v,j=habitatHome(i),members=habitatMembers(j);
 const station=STATIONS[to],home=to==='home'||!!station;
 if(home&&o.lodging&&members.length>=HABITAT_LIMIT)return false;
 if(station&&(!P.facilities?.[j]?.[to]||members.some(r=>r.o.duty?.kind===to)))return false;
 const now=Date.now();
 settleDuties(now);settleHabitat(j,now);
 if(P.owned[i]===o||to==='bench')P.team=P.team.filter(f=>f.i!==i);
 delete o.duty;
 if(home)delete o.lodging;else o.lodging=to;
 if(station)o.duty={kind:to,since:now};
 if(to==='bench'&&P.owned[i]!==o){
  swapActiveIndividual(i,uid);
 }
 habitatSelected=home?uid:null;formationPicked=false;
 changed();return true;
}
function housingControls(i,o){
 const j=habitatHome(i),full=habitatMembers(j).length>=HABITAT_LIMIT;
 const active=P.owned[i]===o,field=active&&P.team.some(f=>f.i===i);
 const label=o.duty?STATIONS[o.duty.kind].name:o.lodging==='reserve'?'Reserve':o.lodging?(field?'Formation':'Bench'):habitats[j][0];
 return `<div class="home-transfer"><small>${label}${field&&!o.lodging?' · Deployed':''}</small>
 <select aria-label="Move ${safe(o.nick||D[i].name)}" onchange="sendResident(${o.uid},this.value)" ${formationEditable()?'':'disabled'}>
 <option value="" disabled selected>Move to…</option>
 <option value="home" ${o.lodging&&full||!o.lodging&&!o.duty&&!field?'disabled':''}>Habitat${o.lodging&&full?' · Full':''}</option>
 <option value="bench" ${active&&o.lodging==='bench'&&!field?'disabled':''}>Bench${!active&&P.team.some(f=>f.i===i)?' · Recall active':''}</option>
 <option value="reserve" ${o.lodging==='reserve'?'disabled':''}>Reserve</option></select></div>`;
}
function habitatFacilities(j,members){
 const vacant=HABITAT_LIMIT-members.length;
 const available=roster().filter(v=>habitatHome(v.i)===j&&v.o.lodging);
 const locked=!formationEditable();
 return `<section class="panel homestead"><h3>Residents · ${members.length} / 6</h3>
 ${vacant&&available.length?`<select aria-label="Move into habitat" onchange="sendResident(+this.value,'home')" ${locked?'disabled':''}><option disabled selected>Move in a creature…</option>${rosterOptions(available,null)}</select>`:''}
 <div class="home-slots">${!members.length?`<small>Move a ${habitats[j][1].join(', ')} creature here.</small>`:''}${members.map(({i,o})=>`<div><button onclick="selectHabitatCreature(${o.uid})">${safe(o.nick||D[i].name)} #${o.uid}</button>${housingControls(i,o)}</div>`).join('')}</div>
 <h3>Habitat upgrades</h3><small>One resident per station. Training and sleeping creatures leave formation. Only full hours earn rewards, including offline.</small>
 <div class="home-stations">${Object.entries(STATIONS).map(([kind,s])=>{
  const occupant=members.find(v=>v.o.duty?.kind===kind),free=members.filter(v=>!v.o.duty);
  const ready=P.facilities?.[j]?.[kind],title=kind==='train'?TRAINING_GROUNDS[j]:s.name;
  return `<div><b>${title}</b><small>+${s.gain} ${s.unit} / hour</small>${!ready?btn(habitatBuilt(j)?'Build · ◈'+s.cost:'Build habitat first',"buildStation("+j+",'"+kind+"')",locked||!habitatBuilt(j)||P.money<s.cost):occupant?`<strong>${safe(occupant.o.nick||D[occupant.i].name)} #${occupant.o.uid}</strong><small data-duty="${occupant.o.uid}">${dutyStatus(occupant.o)}</small>${btn('Return to roam',"sendResident("+occupant.o.uid+",'home')",locked)}`:`<select aria-label="${title}" onchange="sendResident(+this.value,'${kind}')" ${locked||!free.length?'disabled':''}><option disabled selected>${free.length?'Assign resident…':'No free resident'}</option>${rosterOptions(free,null)}</select>`}</div>`;
 }).join('')}</div></section>`;
}
function dutyStatus(o){
 if(o.duty.kind==='rest'&&bondOf(o)>=BOND_MAX)return 'Maximum bond';
 const next=Math.max(1,Math.ceil((o.duty.since+HOUR_MS-Date.now())/60000));
 return (o.duty.kind==='train'?'Lv.'+o.l+' · '+o.x+'/'+o.l*100+' XP':'Bond '+bondOf(o)+'/'+BOND_MAX)+' · Next in '+next+'m';
}

const HABITAT_CAPACITY=[0,30,80,160,280,450],HABITAT_RESIDENTS=[0,3,5,6,6,6],HABITAT_HOURLY=[0,4,5,6,7,8];
function habitatRateAt(j,l){return Math.min(HABITAT_RESIDENTS[l],habitatMembers(j).length)*HABITAT_HOURLY[l]}
function habitatRate(j){return habitatRateAt(j,habitatLevel(j))}
function habitatCapacity(j){return HABITAT_CAPACITY[habitatLevel(j)]}
function habitatAccrued(j,now=Date.now()){
 if(!habitatBuilt(j))return 0;
 const elapsed=Math.max(0,now-P.habitats[j]),meta=P.habitatMeta?.[j];
 return Math.min(habitatCapacity(j),Math.max(0,Number(meta?.bank)||0)+elapsed/3600000*habitatRate(j));
}
// Credit legacy uncollected income exactly once before switching to hourly storage.
function migrateEconomy(now=Date.now()){
 if(P.economyVersion>=20)return false;
 P.habitats??={};let credit=0;
 habitats.forEach((_,j)=>{if(!habitatBuilt(j))return;
  const level=habitatLevel(j),meta=P.habitatMeta?.[j],elapsed=Math.max(0,now-P.habitats[j]);
  const earned=meta?Math.min(level*240,Math.max(0,Number(meta.bank)||0)+elapsed/60000*level*2*habitatMembers(j).length):Math.min(240,Math.floor(elapsed/60000)*2*Object.keys(P.owned).filter(i=>originsOf(D[i]).some(v=>habitats[j][1].includes(v))).length);
  const whole=Math.floor(earned+1e-8);credit+=whole;
  (P.habitatMeta??={})[j]={level,bank:Math.max(0,earned-whole)};P.habitats[j]=Math.max(now,P.habitats[j]);
 });
 P.money+=credit;
 for(const {o} of roster())if(o.lastCare){o.lastCare-=CARE_COOLDOWN-21600000;if(o.lastCare+CARE_COOLDOWN<=now)delete o.lastCare}
 if(!Number.isFinite(P.soulshards))P.soulshards=3;
 P.economyVersion=20;
 if(P.pending&&P.pending.realmRun&&!P.pending.report)P.pending.legacyRealmBonus=true;
 return true;
}
function income(j){return Math.floor(habitatAccrued(j)+1e-8)}
function settleHabitat(j,now=Date.now()){
 if(!habitatBuilt(j))return;
 const bank=habitatAccrued(j,now),level=habitatLevel(j);
 (P.habitatMeta??={})[j]={level,bank};P.habitats[j]=Math.max(now,P.habitats[j]);
}
function settleHabitatIncome(){const now=Date.now();habitats.forEach((_,j)=>{if(habitatBuilt(j))settleHabitat(j,now)})}
function habitat(j){
 if(!validHabitat(j))return false;
 if(!habitatBuilt(j)){
  if(P.money<HABITAT_COST[1])return false;
  P.money-=HABITAT_COST[1];(P.habitats??={})[j]=Date.now();(P.habitatMeta??={})[j]={level:1,bank:0};
 }else{
  settleHabitat(j);const amount=Math.floor(P.habitatMeta[j].bank+1e-8);P.habitatMeta[j].bank=Math.max(0,P.habitatMeta[j].bank-amount);P.money+=amount;
 }
 render();return true;
}
function upgradeHabitat(j){
 const level=habitatLevel(j),cost=HABITAT_COST[level+1];
 if(!level||level>=HABITAT_MAX||P.money<cost)return false;
 settleHabitat(j);P.money-=cost;P.habitatMeta[j].level=level+1;render();return true;
}
function habitatStage(j){return habitatLevel(j)?HABITAT_SCENES[j].stages[habitatLevel(j)-1]:HABITAT_SCENES[j].wild}
function habitatMapPath(j,level=habitatLevel(j)){return `assets/habitats/${HABITAT_SCENES[j].key}-${level}.webp`}
function habitatArtUrl(j,level=habitatLevel(j)){return pixelArtUrl(habitatMapPath(j,level))}
function habitatPreviewArtUrl(j,level=habitatLevel(j)){return pixelArtUrl(habitatMapPath(j,level).replace('assets/habitats/','assets/habitats/previews/'))}
function habitatStyle(j,preview=false){const s=HABITAT_SCENES[j];return `--habitat-tint:${s.color};--habitat-bg:url('${preview?habitatPreviewArtUrl(j):habitatArtUrl(j)}')`}
function habitatStageSteps(level){return `<div class="habitat-stage-steps" role="img" aria-label="Habitat upgrade level ${level} of ${HABITAT_MAX}">${Array.from({length:HABITAT_MAX},(_,i)=>`<i class="${i<level?'stage-built':''}"></i>`).join('')}</div>`}
function habitatNextStage(j,level){
 if(level===HABITAT_MAX)return `<div class="habitat-completed">${habitatStageSteps(level)}<strong>${habitatStage(j)}</strong><small>Fully restored · maximum habitat income and storage</small></div>`;
 const next=level+1;
 return `<div class="habitat-next-stage"><img src="${habitatPreviewArtUrl(j,next)}" loading="lazy" decoding="async" width="112" height="112" alt="${HABITAT_SCENES[j].stages[level]} habitat artwork"><div>${habitatStageSteps(level)}<small>Next totem · Lv.${next}</small><strong>${HABITAT_SCENES[j].stages[level]}</strong><small>◈${habitatRateAt(j,next)}/hr · ${HABITAT_CAPACITY[next]} storage · ${HABITAT_RESIDENTS[next]} productive residents max</small></div></div>`;
}
function habitatPreviewControls(j,level){return HABITAT_PREVIEW?`<label class="habitat-preview-control"><span>Preview totem</span><select aria-label="Preview habitat restoration level" onchange="setHabitatPreviewLevel(${j},+this.value)">${[HABITAT_SCENES[j].wild,...HABITAT_SCENES[j].stages].map((name,l)=>`<option value="${l}" ${l===level?'selected':''}>${l?'Lv. '+l:'Wild'} · ${name}</option>`).join('')}</select></label>`:''}
function setHabitatPreviewLevel(j,level){
 if(!HABITAT_PREVIEW||!validHabitat(j)||!Number.isInteger(level)||level<0||level>HABITAT_MAX)return false;
 if(level){(P.habitats??={})[j]=Date.now();(P.habitatMeta??={})[j]={level,bank:0}}
 else{delete P.habitats[j];if(P.habitatMeta)delete P.habitatMeta[j]}
 render();return true;
}
function habitatAction(j){return habitatBuilt(j)?`<button class="primary habitat-collect" data-habitat-collect="${j}" onclick="habitat(${j})" ${income(j)?'':'disabled'}>Collect ◈${income(j)}</button>`:`<button class="primary" onclick="habitat(${j})" ${P.money<HABITAT_COST[1]?'disabled':''}>Build · ◈${HABITAT_COST[1]}</button>`}
function habitatOverview(){return `<div class="section-heading"><div><h2 id="habitat-section">Living habitats</h2><small>Six residents per habitat · Tap to manage</small></div></div><div class="habitat-grid living-habitats">${habitats.map((h,j)=>{const members=habitatMembers(j),level=habitatLevel(j);return `<section class="habitat-card living-habitat" style="${habitatStyle(j,true)}"><button type="button" class="habitat-enter" onclick="openHabitat(${j})" aria-label="Enter ${h[0]}"><div class="habitat-cover"><span class="habitat-level">${level?'LEVEL '+level:'UNBUILT'}</span><div><small>${habitatStage(j)}</small><h3>${h[0]}</h3></div><span class="habitat-enter-label">Explore ›</span></div></button><div class="habitat-body"><div class="habitat-summary-line"><span>${members.length} / 6 residents</span><strong>◈${habitatRate(j)}/hr</strong></div><small>${h[1].join(' · ')} · Storage ◈${habitatCapacity(j)}</small><div class="habitat-residents">${members.slice(0,5).map(({i,o})=>portrait(i,o)).join('')}${members.length>5?`<small>+${members.length-5}</small>`:''}${!members.length?'<small>No residents yet</small>':''}</div>${habitatAction(j)}</div></section>`}).join('')}</div>`}
function openHabitat(j){if(!validHabitat(j))return;habitatOpen=j;habitatSelected=null;render();window.scrollTo?.({top:0,behavior:'instant'})}
function closeHabitat(){habitatOpen=null;habitatSelected=null;render();jumpSection('habitat-section')}
function selectHabitatCreature(uid){if(habitatOpen===null)return;const members=habitatMembers(habitatOpen),index=members.findIndex(v=>v.o.uid===uid);if(index<0)return;playCreatureCry(members[index].i);habitatSelected=uid;const el=$('habitat-creature-detail');if(el)el.innerHTML=habitatCreatureDetail(members[index]);document.querySelectorAll?.('.habitat-walker').forEach(el=>el.setAttribute?.('aria-pressed',String(+el.dataset.uid===uid)));if(el?.getBoundingClientRect&&el.getBoundingClientRect().bottom>window.innerHeight)el.scrollIntoView({block:'nearest',behavior:habitatMotionReduced()?'instant':'smooth'})}
function habitatCreatureDetail(v){if(!v)return '<p class="hint">Tap a creature to inspect it.</p>';const {i,o}=v,d=D[i];return `<div class="habitat-specimen">${portrait(i,o)}<div><h3>${safe(o.nick||d.name)}</h3><small>${d.name} · Lv.${o.l}${isFabled(i)?'':' · Evolution '+evolutionRoman(o)} · ${variantLabel(o)}</small>${codexSymbols(d,o)}${bondHtml(o)}</div></div>`}
// Decorative motion is themed and independent of the battle animation setting. All motion is transform/opacity only.
function habitatDecor(j){
 const scene=HABITAT_SCENES[j],level=habitatLevel(j),count=scene.effect==='wisps'?8:scene.effect==='bubbles'?12:10;
 const particles=Array.from({length:count},(_,k)=>{const x=scene.effect==='bubbles'?40+(k*23)%22:9+(k*31+17*j)%83,y=scene.effect==='bubbles'?63+(k*17)%28:scene.effect==='embers'?14+(k*19)%57:11+(k*19+13*j)%79,size=2.5+(k%4)*.65,duration=7+(k%5)*1.7;return `<i class="habitat-particle" style="--px:${x}%;--py:${y}%;--size:${size}px;--flight:${duration}s;--drift:${k%2?4:-4}cqw;--lag:${-k*1.37}s"></i>`}).join('');
 // Static illumination is separate from moving atmosphere: never animate an entire scene's brightness.
 const illumination={
  woodland:'<i class="habitat-sunshaft"></i><i class="habitat-sunshaft shaft-second"></i><i class="habitat-canopy-light"></i>',
  spirit:'<i class="habitat-spirit-glow"></i>',
  lagoon:'<i class="habitat-waterlight"></i>',
  temple:'<i class="habitat-temple-ray"></i><i class="habitat-amber-glow"></i>'
 }[scene.key];
 const atmosphere={
  woodland:'<i class="habitat-leaf leaf-one"></i><i class="habitat-leaf leaf-two"></i><i class="habitat-leaf leaf-three"></i>',
  spirit:'<i class="habitat-veil"></i><i class="habitat-veil veil-second"></i>',
  lagoon:'<i class="habitat-caustics"></i><i class="habitat-lagoon-shimmer"></i><i class="habitat-lagoon-shimmer shimmer-second"></i>',
  temple:'<i class="habitat-dust"></i><i class="habitat-dust dust-second"></i>'
 }[scene.key];
 const ripples=scene.pools.map(([x,y],k)=>`<i class="habitat-ripple" style="--px:${x}%;--py:${y}%;--lag:${-k*2.1}s"></i>`).join('');
 return `<div class="habitat-illumination" aria-hidden="true">${illumination}${level>=1?`<i class="habitat-building-light ${level===5?'habitat-ritual-light':''}"></i>`:''}${level===5?'<i class="habitat-ritual-shimmer"></i>':''}</div><div class="habitat-weather habitat-weather-${scene.effect}" aria-hidden="true">${atmosphere}${particles}${ripples}</div>`;
}
// Percent coordinates are shared with the terrain compiler. Trees and rocks
// stay separate from the ground so actors can pass on either side of them.
const VALLEYS=[
 {totem:[58,31],train:[19,73],rest:[79,81],trail:[[13,43],[20,47],[23,54],[30,54],[37,54],[43,54],[51,49],[58,45],[66,48],[75,51],[81,57],[74,63],[64,64],[57,69],[51,75]],props:[[16,55,0,12],[49,55,1,8],[67,54,0,13],[84,64,0,13],[66,70,1,8],[45,72,0,12],[10,62,1,8]]},
 {totem:[43,33],train:[73,68],rest:[25,83],trail:[[15,49],[23,46],[31,48],[38,53],[45,48],[51,43],[60,41],[69,46],[79,43],[69,46],[60,51],[54,58],[49,65],[40,69],[32,64],[24,61]],props:[[18,55,0,14],[35,57,1,7],[53,48,0,12],[72,52,0,12],[55,66,1,8],[40,76,0,14],[82,56,1,7]]},
 {totem:[52,29],train:[20,75],rest:[81,71],trail:[[12,65],[18,58],[21,51],[28,45],[35,41],[43,40],[51,39],[60,39],[68,43],[76,46],[82,52],[86,59]],props:[[12,54,0,14],[28,51,1,8],[40,46,0,13],[64,46,1,7],[75,53,0,14],[91,61,1,7]]},
 {totem:[62,32],train:[29,74],rest:[80,53],trail:[[14,55],[21,49],[29,45],[37,43],[43,47],[50,52],[57,49],[64,45],[57,49],[52,56],[50,63],[56,70],[65,73],[73,70],[81,66]],props:[[21,56,1,10],[36,49,0,13],[54,43,1,9],[44,61,1,9],[56,76,0,13],[74,76,1,10],[87,69,0,12]]}
];
const TIDE_TRAIL=[[35,65],[40,58],[47,54],[54,55],[61,59],[66,65],[61,72],[54,78],[47,82]];
const VALLEY_RECTS=[
 [[0,0,307,307],[320,76,295,232],[672,0,229,310],[946,25,298,282]],
 [[0,313,310,300],[331,346,279,266],[654,312,259,300],[944,313,310,301]],
 [[0,621,306,309],[325,679,288,246],[670,622,235,310],[934,620,320,311]],
 [[0,936,320,313],[332,944,277,303],[675,936,220,312],[940,936,314,310]]
];
function wildPose(j,i,k,seconds){
 const motion=spriteMotion(i),flying=motion==='winged'||motion==='floating';
 const route=j===2&&(motion==='swimming'||flying)?TIDE_TRAIL:VALLEYS[j].trail;
 const length=route.length-1,period=length+1.5;
 const phase=(seconds*(.43+.018*k)+k*period/6)%(2*period);
 const back=phase>=period,t=phase%period;
 const at=Math.min(t,length),from=Math.min(Math.floor(at),length-1);
 const a=route[back?length-from:from],b=route[back?length-from-1:from+1];
 return {x:a[0]+(b[0]-a[0])*(at-from),y:a[1]+(b[1]-a[1])*(at-from)+(k%3-1)*1.1,
  lift:flying?5+1.3*Math.sin(seconds*2+k):0,left:b[0]<a[0],state:t>=length?'idle':'walk'};
}
function habitatWalker({i,o}){
 return `<button type="button" class="habitat-walker" data-uid="${o.uid}" aria-label="Inspect ${safe(o.nick||D[i].name)} #${o.uid}" aria-pressed="${habitatSelected===o.uid}" onclick="selectHabitatCreature(${o.uid})"><span class="habitat-avatar" aria-hidden="true"></span><span class="habitat-walker-name">${safe(o.nick||D[i].name)} <b>${evolutionRoman(o)}</b></span></button>`;
}
function wildScene(j,members){
 // Let the shared section book wait for the same assets the stage uses.
 const sources=new Set(members.map(({i,o})=>ACTOR_PROFILES[i]?actorAtlas({...o,i},'right').src:sprite(i,o.m).src));
 sources.add(valleyArt().src);
 if(P.facilities?.[j]?.train)sources.add(trainingArt().src);
 return `<wild-stage data-region="${j}">${[...sources].map(src=>`<img hidden alt="" src="${src}">`).join('')}<canvas aria-hidden="true" width="1200" height="1200"></canvas></wild-stage>`+members.map(habitatWalker).join('');
}
// The foreground uses the same sprite rectangles and foot anchors as the
// baked outskirts. Keep the interactive art out of the static level maps.
let valleySheet,trainingSheet;
function trainingArt(){
 if(!trainingSheet){trainingSheet=new Image();trainingSheet.src=pixelArtUrl('assets/habitats/training-grounds.webp')}
 return trainingSheet;
}
// Logical scene coordinates stay at 600; artwork is sampled on the device grid.
function valleyResolution(width,dpr=1){
 return Math.min(1920,Math.max(1200,Math.ceil(width*dpr/2)*2));
}
function valleyArt(){
 if(!valleySheet){valleySheet=new Image();valleySheet.src=pixelArtUrl('assets/habitats/valley-atlas.webp')}
 return valleySheet;
}
function valleyObject(c,j,type,x,y,height){
 const sheet=valleyArt();
 if(!sheet.complete||!sheet.naturalWidth)return;
 const [sx,sy,w,h]=VALLEY_RECTS[j][type],scale=sheet.naturalWidth/1254;
 const H=Math.round(height*6),W=Math.round(H*w/h);
 c.save();c.translate(Math.round(x*6),Math.round(y*6));
 c.fillStyle='#110c2866';c.beginPath();c.ellipse(1,0,W*.4,H*.067,0,0,Math.PI*2);c.fill();
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
 c.drawImage(sheet,sx*scale,sy*scale,w*scale,h*scale,-Math.round(W/2),-H,W,H);c.restore();
}
function wildScenery(c,j,x,y,kind,t,occupied=false){
 c.save();c.translate(Math.round(x*6),Math.round(y*6));
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const oval=(x,y,w,h,color)=>{
  for(let dy=-h;dy<=h;dy++){const r=Math.round(w*Math.sqrt(1-dy*dy/(h*h)));rect(x-r,y+dy,2*r+1,1,color)}
 };
 const [dark,mid,light,gem]=[
 ['#183826','#497435','#a5d44d','#ffc65c'],['#211937','#69439d','#d788fa','#84f5ff'],
 ['#11253d','#107781','#63e8cf','#ff9578'],['#35213b','#9d512e','#ffad3a','#ffe585']][j];
 const wood='#663b29',gold='#efbc65',ink='#211629';
 if(kind==='yard'){
  const sheet=trainingArt();
  if(sheet.complete&&sheet.naturalWidth){
   const half=sheet.naturalWidth/2;
   // The floor center is below the art midpoint. Align feet to its front third.
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(sheet,(j%2)*half+2,Math.floor(j/2)*half+2,half-4,half-4,-60,-71,120,100);
   if(j===3){
    for(const side of [-1,1]){
     const h=Math.round(2*Math.sin(t*8+side));
     rect(side*42-1,-37+h,3,5-h,'#ffeb88');rect(side*42,-40+h,1,4,'#ff973b');
    }
   }
   if(j===1)for(const side of [-1,1]){
    const b=Math.round(2*Math.sin(t*3+side));
    rect(side*37,-29+b,1,5,gem);rect(side*37-2,-27+b,5,1,gem);
   }
  }else{
   oval(0,0,50,23,dark);oval(0,0,47,21,mid);oval(0,0,45,19,light);
  }
 }else if(kind==='dummy'){
  const q=t%2.4,hit=occupied&&q>=.44&&q<.79,impact=hit?(1-(q-.44)/.35):0;
  // Half-unit pixels keep fittings legible at the new canvas resolution.
  c.scale(.5,.5);
  const steel=['#bd7436','#8e77c6','#2e9c9c','#cb5430'][j],shine=['#ffe69f','#c7fafa','#fff2ce','#ffcf59'][j];
  oval(0,1,21,5,'#160d2980');
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   for(let k=0;k<10;k++){rect(k,-12+k,7,5,ink);rect(k,-11+k,5,2,wood)}
   rect(7,-4,9,3,ink);rect(7,-5,8,2,steel);c.restore();
  }
  c.rotate(impact*.33);
  rect(-5,-58,10,57,ink);rect(-3,-57,6,54,wood);rect(-3,-49,2,44,steel);
  for(const y of [-14,-10,-6])rect(-4,y,8,2,gold);
  rect(-28,-41,56,7,ink);rect(-27,-40,54,3,wood);rect(-25,-40,50,1,gold);
  for(const x of [-25,-22,21,24])rect(x,-41,2,6,shine);
  // Bound straw, a floating crystal, a shell helmet and a sun crest.
  oval(0,-55,12,11,ink);oval(0,-56,10,9,steel);oval(-1,-57,9,7,mid);
  if(j===0){
   for(let x=-9;x<=9;x+=3)rect(x,-61,2,13,(x<3?'#dca357':'#996334'));
   rect(-14,-62,28,4,ink);rect(-13,-61,26,2,gold);
   for(const side of [-1,1]){
    for(let n=0;n<7;n++)rect(side*(7+n)-1,-65-n,3,4,gold);
    rect(side*9-1,-72,2,7,shine);
   }
  }else if(j===1){
   for(let n=-10;n<=10;n++){const w=11-Math.abs(n);rect(-w,-58+n,w*2,1,light);rect(-w,-58+n,w,1,mid)}
   oval(0,-70,6,6,gem);oval(2,-72,5,5,dark);
  }else if(j===2){
   for(let n=-2;n<=2;n++){oval(n*4,-63+Math.abs(n)*2,4,7,'#964d54');oval(n*4,-64+Math.abs(n)*2,3,6,n%2?gem:shine)}
   rect(-11,-60,22,3,steel);
  }else{
   for(let n=-2;n<=2;n++)for(let k=0;k<6;k++)rect(n*5-2,-62-k,5,1,k<3?gold:shine);
   rect(-2,-71,4,10,gold);rect(-2,-65,4,4,'#f03722');
  }
  rect(-9,-57,18,6,ink);rect(-6,-56,3,3,shine);rect(3,-56,3,3,shine);
  oval(0,-32,19,18,ink);oval(0,-33,17,16,wood);oval(0,-34,17,15,steel);
  oval(0,-34,15,13,shine);oval(0,-34,13,11,hit?'#fff8c0':dark);
  oval(0,-34,10,9,hit?gem:steel);oval(0,-34,7,6,ink);oval(0,-34,5,4,hit?'#fff':shine);
  for(const a of [-1,1])for(const b of [-1,1])rect(a*11-1,b*9-35,2,2,gold);
  if(hit)for(let n=0;n<8;n++){
   const a=n*2.4,x=-16+Math.cos(a)*(36-28*impact),y=-33+Math.sin(a)*(36-28*impact);
   rect(x-3,y,7,2,gem);rect(x,y-3,2,7,shine);
  }
 }else if(kind==='sleep'){
  for(let n=0;n<3;n++){
   const q=(t+n*.56)%4;if(q>1.9)continue;
   const a=Math.round(q*5),b=-Math.round(q*10);
   rect(a,b,6,1,'#fff7de');rect(a,b+5,6,1,'#fff7de');
   for(let k=1;k<5;k++)rect(a+5-k,b+k,1,1,'#fff7de');
  }
 }
 c.restore();
}
function wildActor(c,v,p,t){
 const {u}=v,train=p.state==='attack',rest=p.state==='death';
 const q=rest?Math.min(.99,t/1.1):train?Math.min(.99,(t%2.4)/.96):(t/(p.state==='walk'?.88:1.85))%1;
 const size=Math.round((29+p.y*.115)*Math.min(1.13,evolutionScale(u))*(isFabled(u.i)?1.22:1));
 c.save();c.translate(p.x*6,p.y*6);
 c.fillStyle='#130d2580';c.beginPath();c.ellipse(0,-1,size*.31,size*.068,0,0,Math.PI*2);c.fill();
 c.translate(0,-p.lift*6);
 if(p.left)c.scale(-1,1);
 if(train)c.translate(Math.sin(q*Math.PI)*7,0);
 const frame=actorFrameFor(p.state,q,u);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(!ACTOR_PROFILES[u.i]||!actorFrameImage(c,u,{direction:'right',frame,downsample:true},size,0)){
  const im=sprite(u.i,u.m);
  if(im.complete&&im.naturalWidth){
   const art=variantCanvas(im,u,spritePath(u.i,u.m));
   if(rest){c.scale(1,1-q*.52);c.rotate(q*.18)}
   if(train)c.rotate(.33*Math.sin(q*Math.PI));
   if(p.state==='walk'){c.rotate(Math.sin(q*6.28)*.06);c.translate(0,-Math.abs(Math.sin(q*6.28))*3)}
   if(p.state==='idle')c.scale(1,1+.025*Math.sin(q*6.28));
   c.drawImage(art,-size/2,-size,size,size);
  }
 }
 c.restore();
}
function drawWild(c,j,actors,t,still){
 const scale=(c.canvas?.width||600)/600;
 c.setTransform(scale,0,0,scale,0,0);
 c.clearRect(0,0,600,600);c.imageSmoothingEnabled=false;
 const layers=[];
 const prop=(x,y,kind,z=y,occupied=false)=>layers.push({z,paint:()=>wildScenery(c,j,x,y,kind,t,occupied)});
 const {props,train:[ax,ay],rest:[bx,by]}=VALLEYS[j];
 for(const [x,y,type,height] of props)layers.push({z:y,paint:()=>valleyObject(c,j,type,x,y,height)});
 const sites=P.facilities?.[j]||{};
 if(sites.train){
  prop(ax,ay,'yard',ay-2);
  prop(ax+3.1,ay,'dummy',ay+1,!still&&actors.some(v=>v.u.duty?.kind==='train'));
 }
 if(sites.rest)layers.push({z:by-2,paint:()=>valleyObject(c,j,3,bx,by+2,14)});
 for(const [k,v] of actors.entries()){
  const kind=v.u.duty?.kind;
  const p=kind?{x:kind==='train'?ax-3:bx,y:kind==='train'?ay:by-(j===2?2:0),lift:0,state:kind==='train'?'attack':'death'}:wildPose(j,v.u.i,k,t);
  if(still&&kind!=='rest')p.state='idle';
  if(kind==='rest'&&!still)prop(bx+2,by-5,'sleep',95);
  layers.push({z:p.y+(p.lift?10:0),paint:()=>wildActor(c,v,p,still?2:t)});
  if(v.button){
   v.button.style.transform='translate(-50%,-70%) translate('+p.x+'cqw,'+(p.y-p.lift)+'cqw)';
   v.button.style.zIndex=String(Math.round(p.y));
  }
 }
 layers.sort((a,b)=>a.z-b.z).forEach(layer=>layer.paint());
}
if(typeof window.customElements!=="undefined")customElements.define('wild-stage',class extends HTMLElement{
 connectedCallback(){
  const j=+this.dataset.region;
  let last=-100,t=0,paused=false,ready=false,dirty=true,dpr=0;
  if(window.ResizeObserver){
   this.resize=new ResizeObserver(()=>{dirty=true});
   this.resize.observe(this);
  }
  const tick=now=>{
   if(!this.isConnected)return;
   this.frame=requestAnimationFrame(tick);
   const still=habitatMotionReduced();
   if(dpr!==window.devicePixelRatio){dpr=window.devicePixelRatio;dirty=true}
   if(document.hidden||now-last<32||still&&paused&&ready&&!dirty)return;
   const canvas=this.querySelector('canvas');if(!canvas)return;
   if(dirty||!this.resize){
    const side=valleyResolution(this.clientWidth,dpr||1);
    if(canvas.width!==side)canvas.width=canvas.height=side;
    dirty=false;
   }
   if(!this.actors)this.actors=habitatMembers(j).map(({i,o})=>({u:{...o,i},button:this.parentElement.querySelector('[data-uid="'+o.uid+'"]')}));
   if(!still&&!paused)t+=Math.min(80,now-last)/1000;
   last=now;paused=still;
   drawWild(canvas.getContext('2d'),j,this.actors,still?0:t,still);
   ready=valleyArt().complete&&(!P.facilities?.[j]?.train||trainingArt().complete)&&this.actors.every(({u})=>ACTOR_PROFILES[u.i]?actorAtlas(u,'right').complete:sprite(u.i,u.m).complete);
  };
  this.frame=requestAnimationFrame(tick);
 }
 disconnectedCallback(){this.resize?.disconnect();cancelAnimationFrame(this.frame)}
});
function habitatMapPanel(j){
 const h=habitats[j],level=habitatLevel(j),members=habitatMembers(j),selected=members.find(v=>v.o.uid===habitatSelected),cost=HABITAT_COST[level+1];
 return `<section class="habitat-detail" style="${habitatStyle(j)}"><div class="section-heading"><div><button class="habitat-back" onclick="closeHabitat()">‹ All habitats</button><h2>${h[0]}</h2><small>${habitatStage(j)} · ${level?'Level '+level+' / '+HABITAT_MAX:'Unbuilt'} · ${members.length} / 6 residents</small></div></div><div class="habitat-toolbar"><small>Tap a creature to inspect it</small></div>${habitatPreviewControls(j,level)}<div id="habitat-map" class="habitat-map habitat-map-v16 habitat-map-v030 habitat-${HABITAT_SCENES[j].key} ${habitatMotionClass()}" data-habitat-level="${level}" aria-label="${h[0]} living habitat">${habitatDecor(j)}${wildScene(j,members)}${!members.length?'<div class="habitat-map-empty">No residents yet</div>':''}<div class="habitat-map-tag">${level?'Level '+level:'Wild territory'} · ${members.length} / 6 residents</div></div><div id="habitat-creature-detail">${selected?habitatCreatureDetail(selected):''}</div>${habitatFacilities(j,members)}<div class="panel habitat-management"><div class="habitat-metrics"><div><small>Essence ready</small><b data-habitat-amount="${j}">◈${income(j)}</b></div><div><small>Per hour</small><b>◈${habitatRate(j)}</b></div><div><small>Offline storage cap</small><b>◈${habitatCapacity(j)}</b></div></div><div class="meter"><i data-habitat-meter="${j}" style="width:${habitatCapacity(j)?income(j)/habitatCapacity(j)*100:0}%"></i></div><p class="habitat-storage-note">${level?Math.min(members.length,HABITAT_RESIDENTS[level])+'/'+HABITAT_RESIDENTS[level]+' productive residents.':''} Storage fills online and offline; collect to free it up. Upgrade the totem for more essence per hour and storage.</p><div class="habitat-controls">${habitatAction(j)}${level&&level<HABITAT_MAX?`<button onclick="upgradeHabitat(${j})" ${P.money<cost?'disabled':''}>Totem Lv.${level+1} · ◈${cost}</button>`:level===HABITAT_MAX?'<span class="habitat-max">Maximum level</span>':''}</div>${habitatNextStage(j,level)}</div></section>`;
}
function habitatClock(){
 if(P.facilities&&settleDuties()){
  save();
  if(tab==='Sanctuary'&&habitatOpen!==null&&habitatSelected){
   const v=habitatMembers(habitatOpen).find(v=>v.o.uid===habitatSelected);
   if(v)$('habitat-creature-detail').innerHTML=habitatCreatureDetail(v);
  }
 }
 if(tab==='Sanctuary'&&habitatOpen!==null&&document.querySelectorAll){
  const members=habitatMembers(habitatOpen);
  for(const el of document.querySelectorAll('[data-duty]')){
   const o=members.find(v=>v.o.uid===+el.dataset.duty)?.o;
   if(o?.duty&&el.textContent!==dutyStatus(o))el.textContent=dutyStatus(o);
  }
 }
 if(tab!=='Sanctuary'||!document.querySelectorAll)return;
 // A second-by-second no-op textContent/style assignment dirties the DOM, including the
 // adjacent animated scene on some mobile browsers. Only write when a displayed value changes.
 const snapshots=new Map(),snapshot=j=>{
  if(!snapshots.has(j)){const amount=income(j),cap=habitatCapacity(j);snapshots.set(j,{amount,width:cap?Math.round(amount/cap*1000)/10:0})}
  return snapshots.get(j);
 };
 document.querySelectorAll('[data-habitat-amount]').forEach(el=>{
  const label='◈'+snapshot(+el.dataset.habitatAmount).amount;if(el.textContent!==label)el.textContent=label;
 });
 document.querySelectorAll('[data-habitat-collect]').forEach(el=>{
  const {amount}=snapshot(+el.dataset.habitatCollect),label='Collect ◈'+amount,disabled=!amount;
  if(el.textContent!==label)el.textContent=label;if(el.disabled!==disabled)el.disabled=disabled;
 });
 document.querySelectorAll('[data-habitat-meter]').forEach(el=>{
  const {width}=snapshot(+el.dataset.habitatMeter);const current=parseFloat(el.style.width);if(!Number.isFinite(current)||Math.abs(current-width)>.049)el.style.width=width+'%';
 });
}

function sanctuaryPanel(){if(habitatOpen!==null)return habitatMapPanel(habitatOpen);const r=roster(),v=r.find(v=>v.o.uid===careChoice)||r[0];careChoice=v?.o.uid??null;
 
 return `<div class="section-heading codex-heading"><div><h2>Sanctuary</h2><small>${P.eggs.length}/3 eggs incubating</small></div></div><div class="sanctuary-tabs"><button onclick="jumpSection('habitat-section')">${uiIcon('sanctuary','☾','sanctuary-tab-icon')}Habitats</button><button onclick="jumpSection('care-section')">${uiIcon('care','♥','sanctuary-tab-icon')}Care</button><button onclick="jumpSection('nursery-section')">${uiIcon('nursery','◈','sanctuary-tab-icon')}Nursery</button><button onclick="jumpSection('relic-section')">${uiIcon('relic','✦','sanctuary-tab-icon')}Relics</button></div>${habitatOverview()}${creatureCarePanel(v,r)}${bondTierGuide()}${bloodPanel()}${relicCatalog('Relic forge',true)}`
}
let displayedCareDay=today();
function nurseryClock(){
 if(tab!=='Sanctuary'||!document.querySelectorAll)return;
 if(habitatOpen===null&&displayedCareDay!==today()){displayedCareDay=today();careFeedFx=null;careFeedNotice=null;render();return}
 const now=Date.now(),locked=phase==='fight'||!!P.pending;
 const setText=(el,value)=>{if(el.textContent!==value)el.textContent=value};
 const setDisabled=(el,value)=>{if(el.disabled!==value)el.disabled=value};
 document.querySelectorAll('[data-egg-clock]').forEach(el=>{const left=Math.max(0,+el.dataset.eggClock-now);setText(el,left?timeRemaining(left)+' remaining':'Ready to hatch')});
 document.querySelectorAll('[data-egg-progress]').forEach(el=>{const width=Math.round(Math.min(100,Math.max(0,100-(+el.dataset.eggProgress-now)/Math.max(1,+el.dataset.eggDuration||60000)*100))*10)/10;if(!Number.isFinite(parseFloat(el.style.width))||Math.abs(parseFloat(el.style.width)-width)>.049)el.style.width=width+'%'});
 document.querySelectorAll('[data-egg-ready]').forEach(el=>setDisabled(el,now<+el.dataset.eggReady||locked));
 document.querySelectorAll('[data-egg-card-ready]').forEach(el=>{const ready=now>=+el.dataset.eggCardReady;if(el.classList&&el.classList.contains('nursery-egg-ready')!==ready)el.classList.toggle('nursery-egg-ready',ready)});
 document.querySelectorAll('[data-care-uid]').forEach(el=>{const o=roster().find(v=>v.o.uid===+el.dataset.careUid)?.o;if(!o)return;setText(el,careLabel(o,now));setDisabled(el,locked||bondOf(o)>=BOND_MAX||!!careRemaining(o,now))});
 document.querySelectorAll('[data-care-reset]').forEach(el=>{const o=roster().find(v=>v.o.uid===+el.dataset.careReset)?.o;setDisabled(el,!o||locked||bondOf(o)>=BOND_MAX||!careRemaining(o,now)||shardWallet()<CARE_RESET_COST)});
}

const fabledEvent=()=>P.fabledEvent?.id===WENDIGO_ID?P.fabledEvent:null;
const FABLED_INTRO='The forest falls silent. Something ancient is hungry.';
function eventRandom(){try{const a=new Uint32Array(1);window.crypto.getRandomValues(a);return a[0]/4294967296}catch{return Math.random()}}
function maybeStartFabled(roll){
 if(fabledEvent()||area!==0||phase!=='prep'||P.pending||tab!=='Hunt'||realmActive()&&!realmEncounter())return false;
 const n=roll===undefined?eventRandom():roll;if(!(n>=0&&n<FABLED_RATE))return false;
 P.fabledEvent={id:WENDIGO_ID,intro:true,returnArea:area,returnReplay:replay,returnEndless:endless,returnWeather:weather,level:Math.max(1,Math.ceil(P.stage/6))};
 phase='prep';round=0;logs=[];delete P.defeatReport;save();setup(false);render();return true;
}
let introTimer=null;
function stopFabledIntro(){if(introTimer!==null){clearInterval(introTimer);introTimer=null}}
function fabledIntroPanel(){return '<section class="fabled-intro" role="dialog" aria-modal="true" aria-label="Fabled encounter"><div class="fabled-intro-content"><span class="intro-sigil" aria-hidden="true">✦</span><p class="fabled-intro-text" aria-hidden="true" id="fabled-intro-text">'+FABLED_INTRO+'</p><span class="fabled-sr">'+FABLED_INTRO+'</span><button id="fabled-enter" class="fabled-enter" autofocus onclick="acceptFabledIntro()">Enter the fog</button></div></section>'}
function typeFabledIntro(){stopFabledIntro();const el=$('fabled-intro-text');if(!el||motionReduced()||!document.querySelector)return;let n=0;el.textContent='';introTimer=setInterval(()=>{if(tab!=='Hunt'||!fabledEvent()?.intro){stopFabledIntro();return}el.textContent=FABLED_INTRO.slice(0,++n);if(n>=FABLED_INTRO.length)stopFabledIntro()},55)}
function acceptFabledIntro(){if(!fabledEvent()?.intro||P.pending)return false;stopFabledIntro();P.fabledEvent.intro=false;save();render();return true}
function concludeFabledEvent(){
 const event=fabledEvent();if(!event||phase==='fight'||P.pending&&!P.pending.result)return false;
 stopFabledIntro();P.pending=null;delete P.fabledEvent;delete P.defeatReport;area=event.returnArea;replay=!!event.returnReplay;endless=!!event.returnEndless;weather=event.returnWeather;phase='prep';round=0;logs=[];choice=null;seal=0;save();setup(false);go('Hunt');return true
}
function leaveFabledEncounter(){if(!fabledEvent()||phase==='fight'||P.pending)return false;if(typeof window.confirm==='function'&&!window.confirm('Leave this extremely rare Fabled encounter? It will not be available again until another event spawns.'))return false;return concludeFabledEvent()}
function fabledEncounterHeader(){return '<section class="fabled-encounter-banner"><small>FABLED ENCOUNTER · HOLLOW WOODS</small><h2>The Wendigo</h2><strong class="fabled-title">THE ETERNAL HUNGER</strong><p>STALKING DREAD · '+fabledPassive+'</p><div id="fabled-boss-hp" class="fabled-boss-meter"><span>Health</span><div><i></i></div></div>'+(phase==='prep'?'<button class="fabled-leave" onclick="leaveFabledEncounter()">Leave encounter</button>':'')+'</section>'}
function expedition(){if(phase==='fight'||P.pending||realmActive()||fabledEvent()||fieldEncounter())return;endless=true;replay=true;area=(P.depth-1)%regions.length;phase='prep';delete P.defeatReport;setup();go('Hunt')}
const $=id=>document.getElementById(id), view=$('view');let tab='Home',phase=P.pending?'win':P.defeatReport?'loss':'prep',selected=0,area=Math.min(5,Math.floor((P.stage-1)/4)),replay=false,units=[],speed=1,timer=null,round=0,logs=[],choice=null,seal=0;const current=()=>Math.min(5,Math.floor((P.stage-1)/4)),cap=()=>Math.min(6,3+Math.floor((P.stage-1)/4)),boss=()=>!!fabledEvent()||realmEncounter()?.kind==='boss'||(!replay&&P.stage%4===0);const power=(o,i)=>1+(o.l-1)*.12+(isFabled(i)?0:o.m*.25);function xp(i,n){gainIndividualXP(P.owned[i],n)}function gainIndividualXP(o,n){o.x+=n;while(o.x>=o.l*100){o.x-=o.l*100;o.l++}}function log(s){logs.unshift(s);logs=logs.slice(0,5);if(phase!=='fight'&&$('log'))$('log').textContent=logs.join(' · ')}
let hybridFilter='all',hybridParent=-1,hybridPage=0;
const HYBRID_PAGE_SIZE=24;
const inDevelopment=i=>isHybrid(i)&&!hybridArtReady(i);
const developmentLabel=i=>inDevelopment(i)?'<span class="development-ribbon">In development</span>':'';
function hybridAvailable(d){return hybridArtReady(d.id)&&d.parents.every(i=>!!P.owned[i])}
// V0.17 Living Cards: artwork and variant effects are independent from battle motion.
const CODEX_VARIANT_COLORS={natural:'transparent',albino:'#e8edf0',gilded:'#ffd36a',spectral:'#92d9ff',voidborn:'#cc9dff',bloodmoon:'#ff778d',anomaly:'#78eee7'};
const variantEffect=o=>variantOf(o)!=='natural'?variantOf(o):o?.anomaly?'anomaly':'natural';
const isRareVariant=o=>variantEffect(o)!=='natural';
const variantAccent=o=>CODEX_VARIANT_COLORS[variantEffect(o)];
let cardMotionMode='auto';
try{const value=localStorage.getItem('cryptarium-beta-card-motion');if(['auto','full','paused'].includes(value))cardMotionMode=value}catch{}
const cardMotionReduced=()=>cardMotionMode==='paused'||(cardMotionMode==='auto'&&reducedMotion.matches);
function setCardMotion(mode){if(!['auto','full','paused'].includes(mode))return false;cardMotionMode=mode;storeSetting('cryptarium-beta-card-motion',mode);if(tab!=='Profile'||!profileSettingsOpen)render();return true}
function toggleCardMotion(){return setCardMotion(cardMotionReduced()?'full':'paused')}
const cardScenePath=i=>`assets/card-scenes/${String(i).padStart(2,'0')}.webp`;
function cardBackdrop(d){
 if(isFabled(d.id))return '<span class="card-scene fabled-scene" aria-hidden="true"><img class="card-scene-img" src="assets/fabled/wendigo-arena.webp?v=035hd" alt="" loading="lazy" decoding="async"><span class="card-scene-vignette"></span></span>';
 const locked=d.parents&&!hasDiscovered(d.id),base=locked?`assets/card-scenes/lineage-${Math.max(0,habitatHome(d.id))}.webp`:cardScenePath(d.parents?.[0]??d.id),other=d.parents&&!locked?cardScenePath(d.parents[1]):null;
 return `<span class="card-scene" aria-hidden="true"><img class="card-scene-img" src="${pixelArtUrl(base)}" alt="" loading="lazy" decoding="async">${other?`<img class="card-scene-img card-scene-second" src="${pixelArtUrl(other)}" alt="" loading="lazy" decoding="async">`:''}<span class="card-scene-vignette"></span></span>`;
}
function cardVariantFX(o){
 if(!isRareVariant(o))return '';
 const kind=variantEffect(o);return `<span class="variant-vfx variant-vfx-${kind}" aria-hidden="true"><i class="variant-aura"></i>${Array.from({length:6},(_,k)=>`<i class="variant-mote" style="--vx:${12+(k*29)%77}%;--vy:${15+(k*23)%72}%;--vd:${-(k*1.01)}s;--vt:${3.5+(k%3)*.9}s;--vsize:${3+k%3}px"></i>`).join('')}${o?.anomaly&&kind!=='anomaly'?'<i class="variant-anomaly-ring"></i>':''}</span>`;
}
function codexFrame(d,o,extra=''){
 const origins=originsOf(d),a=SYNERGY_GLYPHS[origins[0]]?.[1]||'#b8c9b6',b=SYNERGY_GLYPHS[origins[1]||origins[0]]?.[1]||a,rare=isRareVariant(o),v=variantAccent(o);
 return `class="card codex-card ${extra}${d.parents?' codex-hybrid':''}${isFabled(d.id)?' codex-fabled '+(cardMotionReduced()?'codex-still':'codex-live'):''}${rare?' codex-variant card-variant-'+variantEffect(o)+' '+(cardMotionReduced()?'codex-still':'codex-live'):''}" style="--rarity:${colors[d.rarity]};--origin-a:${a};--origin-b:${b};--variant-color:${v}"${cryCardKnown(d,o)?` data-cry-id="${d.id}" tabindex="0" aria-label="${safe(d.name)}"`:''}`;
}
function codexSymbols(d,o){return `<div class="codex-symbols" aria-label="Creature types and rarity">${[...originsOf(d),d.role].map((type,k)=>{const [glyph,color]=SYNERGY_GLYPHS[type]||['◇','#b8c9b6'];return `<span class="codex-type ${k===originsOf(d).length?'codex-role':''}" title="${type}" aria-label="${type}" style="--type-color:${color}">${glyph}<span>${type}</span></span>`}).join('')}</div>`}
function codexArt(d,o,content,label=''){
 return `<div class="art codex-art">${cardBackdrop(d)}${idleCardArt(d,o,content)}${cardVariantFX(o)}${developmentLabel(d.id)}${isFabled(d.id)?fabledCardAura():''}<div class="codex-art-top"><span class="codex-rarity">${R[d.rarity]}</span>${o&&!isFabled(d.id)?`<span class="codex-evolution" title="${FORMS[formIndex(o)]}" aria-label="Evolution tier ${evolutionRoman(o)}">${evolutionRoman(o)}</span>`:''}</div><div class="codex-art-bottom">${d.parents?'<span class="codex-hybrid-tag">✧ Hybrid</span>':isFabled(d.id)?'<span class="fabled-tag">2 team slots</span>':''}${o&&(variantOf(o)!=='natural'||o.anomaly)?`<span class="codex-variant-tag">✦ ${variantLabel(o)}</span>`:''}${label?`<span class="codex-state">${label}</span>`:''}</div></div>`;
}
function hybridNameKnown(i){return hasDiscovered(i)||(P.hybridPreviews||[]).includes(i)||P.eggs.some(e=>e.i===i)}
function discoverHybridName(i){if(!isHybrid(i)||hybridNameKnown(i))return false;(P.hybridPreviews??=[]).push(i);return true}
function previewSelectedPair(){const r=roster(),c=compatibility(r.find(v=>v.o.uid===parentAChoice),r.find(v=>v.o.uid===parentBChoice));if(!c.ok)return false;const changed=discoverHybridName(c.offspring);return changed}
function mixParents(){previewSelectedPair();render()}
function hybridSilhouette(i){const d=D[i],art=hybridArtReady(i)?[i]:d.parents;return `<span class="hybrid-silhouette ${art.length>1?'silhouette-pair':''}" role="img" aria-label="Locked hybrid silhouette">${art.map(id=>`<img src="${pixelArtUrl(spritePath(id))}" alt="" width="128" height="128" loading="lazy" decoding="async">`).join('')}<b aria-hidden="true">?</b></span>`}
function hybridSearchMatches(d,q){if(hybridNameKnown(d.id))return matchesSearch(d,q,P.owned[d.id]);return [lineageLabel(d),originLabel(d),d.role,R[d.rarity],'Undiscovered hybrid'].join(' ').toLocaleLowerCase().includes(q.toLocaleLowerCase().trim())}
function offspringPreview(i){const d=D[i];if(!d)return '';const known=!isHybrid(i)||hybridNameKnown(i),revealed=!isHybrid(i)||hasDiscovered(i);return `<div class="offspring-preview"><div class="offspring-art">${developmentLabel(i)}${revealed?portrait(i):hybridSilhouette(i)}</div><div><small>Expected offspring</small><h3>${known?d.name:'Undiscovered hybrid'}</h3><small>${R[d.rarity]} · ${originLabel(d)}</small>${d.parents?`<p>${lineageLabel(d)}</p><small>${inDevelopment(i)?'Breeding locked':revealed?(hybridArtReady(i)?'Original hybrid artwork':'Lineage preview · unique artwork pending'):known?'Name discovered · hatch to reveal artwork':'Mix parents to discover the name'}</small>`:''}</div></div>`}
function setHybridFilter(f){if(!['all','owned','available','illustrated','latest'].includes(f))return;hybridFilter=f;hybridPage=0;render()}
function setHybridParent(i){hybridParent=D[i]&&i<BASE_COUNT?i:-1;hybridPage=0;render()}
function setHybridPage(p){hybridPage=Math.max(0,p);render()}
function prepareHybrid(i){const d=D[i];if(!d?.parents||!hybridAvailable(d))return;parentAChoice=P.owned[d.parents[0]].uid;parentBChoice=P.owned[d.parents[1]].uid;hatchReveal=null;previewSelectedPair();go('Sanctuary');jumpSection('nursery-section')}

function hybridResults(){
 const filtered=hybridSpecies.filter(d=>hybridSearchMatches(d,hybridSearch)&&(hybridParent<0||d.parents.includes(hybridParent))&&(hybridFilter==='all'||hybridFilter==='owned'&&P.owned[d.id]||hybridFilter==='available'&&hybridAvailable(d)||hybridFilter==='illustrated'&&hybridArtReady(d.id)||hybridFilter==='latest'&&latestHybridArt(d)));
 const maxPage=Math.max(0,Math.ceil(filtered.length/HYBRID_PAGE_SIZE)-1);hybridPage=Math.min(hybridPage,maxPage);
 const list=filtered.slice(hybridPage*HYBRID_PAGE_SIZE,(hybridPage+1)*HYBRID_PAGE_SIZE);
 return `<div class="hybrid-journal-count"><span>${filtered.length} recipes</span><span>Page ${hybridPage+1} of ${maxPage+1}</span></div><div class="cards hybrid-cards">${list.map(d=>P.owned[d.id]?ownedSpeciesCard(d):`<article ${codexFrame(d,null,'hybrid-recipe')} >${codexArt(d,null,hasDiscovered(d.id)?portrait(d.id):hybridSilhouette(d.id))}<b>${hybridNameKnown(d.id)?d.name:'Undiscovered hybrid'}</b>${codexSymbols(d)}<small class="lineage-caption">${lineageLabel(d)}</small>${inDevelopment(d.id)?'<small>Artwork pending</small>':hasDiscovered(d.id)?'<small class="released-discovery">Discovered · not owned</small>':hybridNameKnown(d.id)?'<small class="hybrid-known">Name discovered · hatch to reveal</small>':'<small class="hybrid-unknown">Mix parents to discover name</small>'}<div class="recipe-parents">${d.parents.map(i=>`<span class="${P.owned[i]?'collected':''}">${P.owned[i]?'✓':'○'} ${D[i].name}</span>`).join('')}</div>${btn(inDevelopment(d.id)?'Breeding locked':hybridAvailable(d)?'Mix this pair':'Collect both parents','prepareHybrid('+d.id+')',!hybridAvailable(d)||phase==='fight'||!!P.pending)}</article>`).join('')||'<p>No hybrids match this filter.</p>'}</div><div class="hybrid-pager">${btn('Previous','setHybridPage('+(hybridPage-1)+')',hybridPage===0)}${btn('Next','setHybridPage('+(hybridPage+1)+')',hybridPage>=maxPage)}</div>`
}
function hybridPanel(){
 return `<div class="panel hybrid-summary"><h2>Infinite Bloodlines</h2><p class="hint">Mix an illustrated pairing to discover its name. Hatch the egg to reveal its artwork.</p><div class="hybrid-counts"><div><b>${hybridCount()} / ${HYBRID_COUNT}</b><small>Discovered</small></div><div><b>${hybridSpecies.filter(hybridAvailable).length}</b><small>Recipes available</small></div><div><b>${hybridSpecies.filter(d=>hybridArtReady(d.id)).length}</b><small>Fully illustrated</small></div></div><div class="meter"><i style="width:${hybridCount()/HYBRID_COUNT*100}%"></i></div><p class="hint">Illustrated hybrids have three original forms. Cards marked In development cannot be bred yet.</p></div><label class="hybrid-search">Search hybrids<input type="search" autocomplete="off" placeholder="Known name or parent species…" value="${safe(hybridSearch)}" oninput="setHybridSearch(this.value)"></label><div class="hybrid-filters"><label>Show<select aria-label="Hybrid filter" onchange="setHybridFilter(this.value)">${[['all','All recipes'],['owned','Currently owned'],['available','Ready to breed'],['illustrated','Illustrated'],['latest','Latest illustrated']].map(([v,n])=>`<option value="${v}" ${v===hybridFilter?'selected':''}>${n}</option>`).join('')}</select></label><label>Parent species<select aria-label="Filter by parent species" onchange="setHybridParent(+this.value)"><option value="-1">All original species</option>${D.slice(0,BASE_COUNT).map(d=>`<option value="${d.id}" ${d.id===hybridParent?'selected':''}>${d.name}</option>`).join('')}</select></label></div><div id="hybrid-results">${hybridResults()}</div>`
}
function setHybridSearch(q){hybridSearch=String(q).slice(0,80);hybridPage=0;if(tab==='Hybrids')$('hybrid-results').innerHTML=hybridResults()}

// Keeper's Codex: presentation state only. No changes to persistent saves.
const PRIMARY_NAV=[['Home','⌂','Home'],['World','✥','World'],['Hunt','⚔︎','Hunt'],['Bestiary','▤','Codex'],['Sanctuary','☾','Sanctuary'],['Shop','⚖','Shop']];
const CODEX_TABS=['Bestiary','Fabled','Hybrids','Collection','Relics'];
const visibleCodexTabs=()=>CODEX_TABS.filter(t=>t!=='Fabled'||fabledCount()>0);
let bestiaryQuery='',bestiaryOwned=false,rosterQuery='',rosterFilter='all',rosterPage=0,hybridSearch='';
const ROSTER_PAGE_SIZE=24;

// Triumph journal — lifetime claims, not daily resets. Existing progress unlocks eligible achievements.
const ACHIEVEMENTS=[
 ['first-hunt','First Hunt','Combat','wins',1,25,'Win 1 hunt.'],
 ['seasoned-keeper','Seasoned Keeper','Combat','wins',10,80,'Win 10 hunts.'],
 ['hunter-veteran','Hunter Veteran','Combat','wins',25,150,'Win 25 hunts.'],
 ['legend-keeper','Legend of the Veil','Combat','wins',100,400,'Win 100 hunts.'],
 ['woodland-breakthrough','Woodland Breakthrough','Combat','stage',5,60,'Reach campaign stage 5.'],
 ['spirit-walker','Spirit Walker','Combat','stage',13,150,'Reach campaign stage 13.'],
 ['atlas-master','Atlas Master','Combat','stage',25,300,'Reach campaign stage 25.'],
 ['first-five','Curious Collector','Discovery','originals',5,45,'Discover 5 original species.'],
 ['bestiary-scholar','Bestiary Scholar','Discovery','originals',15,120,'Discover 15 original species.'],
 ['complete-bestiary','Cryptid Archivist','Discovery','originals',28,250,'Discover all 28 original species.'],
 ['legendary-bond','Living Legend','Discovery','legendary',1,75,'Discover a Legendary creature.'],
 ['first-anomaly','Beyond the Ordinary','Discovery','anomaly',1,100,'Collect an anomaly.'],
 ['first-hybrid','Bloodline Pioneer','Bloodlines','hybrids',1,60,'Discover a hybrid.'],
 ['hybrid-breeder','Hybrid Breeder','Bloodlines','hybrids',12,130,'Discover 12 hybrids.'],
 ['lineage-architect','Lineage Architect','Bloodlines','hybrids',50,250,'Discover 50 hybrids.'],
 ['bloodline-complete','Infinite Bloodlines','Bloodlines','hybrids',378,800,'Discover all 378 hybrids.'],
 ['first-awakening','Awakening','Bloodlines','form',1,50,'Evolve a creature to tier II (Awakened).'],
 ['first-ascension','Ascension','Bloodlines','form',2,125,'Evolve a creature to tier III (Ascendant).'],
 ['trained-five','A Worthy Companion','Bloodlines','level',5,60,'Raise a creature to level 5.'],
 ['trained-ten','Master Trainer','Bloodlines','level',10,125,'Raise a creature to level 10.'],
 ['soulbound','Soulbound','Bloodlines','bond',100,75,'Reach a 100-point bond with a creature.'],
 ['kindred','Kindred Spirits','Bloodlines','bond',150,90,'Reach a 150-point bond with a creature.'],
 ['eternal-bond','Eternal Bond','Bloodlines','bond',220,140,'Reach a 220-point bond with a creature.'],
 ['realm-crest','Realm Conqueror','Exploration','crests',1,100,'Earn 1 realm crest.'],
 ['realm-three','Beyond the Horizon','Exploration','crests',3,200,'Earn 3 realm crests.'],
 ['realm-all','Keeper of the Six Realms','Exploration','crests',6,400,'Earn all 6 realm crests.'],
 ['secret-seeker','Secret Seeker','Exploration','secrets',1,80,'Discover a secret realm encounter.'],
 ['veil-five','Into the Veil','Exploration','depth',5,80,'Complete endless depth 5.'],
 ['veil-fifteen','Far Beyond the Veil','Exploration','depth',15,200,'Complete endless depth 15.'],
 ['field-scribe','Field Scribe','Exploration','fieldClaims',5,70,'Claim 5 species research milestones.'],
 ['regional-sage','Regional Sage','Exploration','fieldMastered',1,150,'Reach maximum mastery in one region.'],
 ['cryptid-naturalist','Cryptid Naturalist','Discovery','fieldComplete',10,160,'Complete all research objectives for 10 original species.']
].map(([id,name,category,metric,target,reward,description])=>({id,name,category,metric,target,reward,description}));
// Campaign boss wins are saved as pending until the capture screen advances
// the stage. Use both states so existing saves and fresh victories agree.
const campaignOutfits=['thorn','tide','dust','fox','sun','abyss'];
function campaignBossOutfit(p){
 if(!p||p.replay||p.fabled||p.realmRun!=null||p.fieldId!=null||p.report?.endless||P.stage%4!==0)return null;
 return campaignOutfits[P.stage/4-1]||null;
}
function campaignOutfitEarned(id){
 const region=campaignOutfits.indexOf(id);
 return region>=0&&(P.stage>(region+1)*4||campaignBossOutfit(P.pending)===id);
}
function campaignOutfitEntries(){
 return campaignOutfits.map((outfit,i)=>{
  const claimed=campaignOutfitEarned(outfit);
  return {id:'campaign-'+outfit,outfit,category:'Campaign outfits',name:biomeSets[outfit].name,
   description:'Defeat the stage '+(i+1)*4+' boss in '+regions[i][0]+'.',
   target:4,progress:claimed?4:Math.max(0,P.stage-1-i*4),claimed,ready:false,reward:0};
 });
}
function campaignOutfitCard(a){
 return `<article class="achievement-card ${a.claimed?'is-claimed':''}">
  <span class="achievement-emblem" aria-hidden="true">${a.claimed?'✓':'♜'}</span>
  <div class="achievement-content"><h4>${a.name}</h4><p>${a.description}</p>
   <biome-preview data-set="${a.outfit}" role="img" aria-label="${a.name} on both models" style="display:flex;max-width:180px"></biome-preview>
   <p>Top, bottoms and boots for both models. ${a.claimed?'Available in Character Creator.':'Unlocks automatically.'}</p>
  </div>
  <div class="achievement-reward"><strong>${a.claimed?'Unlocked':a.progress+'/4 stages'}</strong></div>
 </article>`;
}
function campaignOutfitReceipt(p){
 const id=campaignBossOutfit(p);
 return id?`<div class="result-levelups"><span>✓ ${biomeSets[id].name} outfit unlocked for both models</span></div>`:'';
}
const ACHIEVEMENT_GLYPHS={'Campaign outfits':'♜',Combat:'⚔',Discovery:'◈',Bloodlines:'✧',Exploration:'♜'};
let achievementFilter='all';
function achievementMetrics(){
 const owned=roster().map(v=>v.o),discovered=discoveredIds(),peaks=P.achievements?.peaks||{},records=regions.map((_,i)=>realmRecord(i));
 return {wins:P.wins||0,stage:P.stage||1,originals:discovered.filter(i=>i<BASE_COUNT).length,hybrids:discovered.filter(isHybrid).length,legendary:discovered.some(i=>D[i].rarity===3)?1:0,anomaly:Math.max(Number(peaks.anomaly)||0,owned.some(o=>o.anomaly)?1:0),form:owned.reduce((v,o)=>Math.max(v,formIndex(o)),Number(peaks.form)||0),level:owned.reduce((v,o)=>Math.max(v,o.l||1),Number(peaks.level)||0),bond:owned.reduce((v,o)=>Math.max(v,bondOf(o)),Number(peaks.bond)||0),crests:records.filter(r=>r.crest).length,secrets:records.filter(r=>r.secretSeen).length,depth:P.bestDepth||0,fieldClaims:fieldResearchClaims(),fieldMastered:regions.filter((_,i)=>fieldRank(i)===FIELD_RANKS.length-1).length,fieldComplete:fieldResearchDone()}
}
function achievementState(){return P.achievements??={claimed:[],peaks:{}}}
function recordAchievementPeaks(o){
 // Releasing a specimen must not relock an already attained evolution, level or bond milestone.
 const peaks=(achievementState().peaks??={});
 for(const [key,value] of Object.entries({form:formIndex(o),level:o.l||1,bond:bondOf(o),anomaly:o.anomaly?1:0}))peaks[key]=Math.max(Number(peaks[key])||0,value);
}
function achievementEntries(){const metrics=achievementMetrics(),claimed=new Set(P.achievements?.claimed||[]);return ACHIEVEMENTS.map(a=>({...a,progress:Math.min(a.target,Math.max(0,metrics[a.metric]||0)),claimed:claimed.has(a.id),ready:!claimed.has(a.id)&&(metrics[a.metric]||0)>=a.target})).concat(campaignOutfitEntries())}
function readyAchievements(){return achievementEntries().filter(a=>a.ready)}
function claimAchievements(id=null){
 const ready=readyAchievements().filter(a=>id===null||a.id===id);if(!ready.length)return false;
 const state=achievementState();state.claimed??=[];for(const a of ready){state.claimed.push(a.id);P.money+=a.reward}save();render();return true;
}
function achievementResults(){
 const rows=achievementEntries().filter(a=>achievementFilter==='all'||achievementFilter==='ready'&&a.ready||achievementFilter==='progress'&&!a.ready&&!a.claimed||achievementFilter==='claimed'&&a.claimed);
 if(!rows.length)return '<p class="panel achievement-empty">No achievements in this view yet.</p>';
 return Object.keys(ACHIEVEMENT_GLYPHS).map(group=>{
  const list=rows.filter(a=>a.category===group);if(!list.length)return '';
  return `<section class="achievement-group"><h3>${group}</h3>${list.map(a=>{if(a.outfit)return campaignOutfitCard(a);const progress=a.claimed?a.target:a.progress;return `<article class="achievement-card ${a.ready?'is-ready':a.claimed?'is-claimed':''}"><span class="achievement-emblem" aria-hidden="true">${a.claimed?'✓':ACHIEVEMENT_GLYPHS[group]}</span><div class="achievement-content"><h4>${a.name}</h4><p>${a.description}</p>${a.claimed||a.ready?'<button type="button" class="achievement-title-link" onclick="openProfileSection(\'titles\')">✦ Title unlocked · '+safe(PROFILE_TITLE_NAMES[a.id]||a.name)+'</button>':''}<div class="achievement-progress"><div class="meter" role="progressbar" aria-label="${a.name} progress" aria-valuemin="0" aria-valuemax="${a.target}" aria-valuenow="${progress}"><i style="width:${100*progress/a.target}%"></i></div><small>${progress}/${a.target}</small></div></div><div class="achievement-reward"><strong>◈ ${a.reward}</strong><button type="button" class="${a.ready?'primary':''}" aria-label="${a.claimed?'Claimed':a.ready?'Claim':'Locked'} ${a.name}" ${a.ready?'':'disabled'} onclick="claimAchievements('${a.id}')">${a.claimed?'Claimed':a.ready?'Claim':'Locked'}</button></div></article>`}).join('')}</section>`
 }).join('');
}
function achievementPanel(){
 const entries=achievementEntries(),ready=entries.filter(a=>a.ready),claimed=entries.filter(a=>a.claimed).length,total=ready.reduce((n,a)=>n+a.reward,0);
 return `<div class="section-heading codex-heading"><div><h2>Achievements</h2><small>${claimed}/${entries.length} rewards claimed</small></div><button onclick="go('Home')">Home</button></div><section class="panel achievement-summary"><div><small>Keeper's triumphs</small><h3>${ready.length?ready.length+' reward'+(ready.length===1?'':'s')+' ready':'Build your legend'}</h3><p>${claimed} claimed · ${entries.length-claimed-ready.length} in progress</p></div><button class="primary" onclick="claimAchievements()" ${ready.length?'':'disabled'}>${ready.length?'Claim all · ◈'+total:'No rewards ready'}</button></section><div class="achievement-filters" role="group" aria-label="Achievement filter">${[['all','All'],['ready','Ready'],['progress','In progress'],['claimed','Claimed']].map(([id,title])=>`<button type="button" aria-pressed="${achievementFilter===id}" class="${achievementFilter===id?'tab-current':''}" onclick="selectAchievementFilter('${id}')">${title}</button>`).join('')}</div><div id="achievement-results">${achievementResults()}</div>`
}
function selectAchievementFilter(f){if(!['all','ready','progress','claimed'].includes(f))return;achievementFilter=f;if(tab==='Achievements')render()}
// Equipment management — the inventory is still a list of unique numeric relic IDs.
// The UID-based path supports both active and reserve creatures without changing their identity.
let relicFilter='all',relicDialogState=null;
const relicUnlocked=j=>!!relicDef(j)&&P.stage>=relicDef(j).stage;
const canAlterRelics=()=>phase!=='fight'&&!P.pending;
const ownsRelic=j=>!!relicDef(j)&&P.relics.includes(j);
const relicOwner=j=>relicDef(j)?roster().find(v=>v.o.e===j)||null:null;
const specimenName=v=>v?safe(v.o.nick||D[v.i].name)+' #'+v.o.uid:'';
function relicIcon(j,extra=''){
 const item=relicDef(j);return item?'<img class="relic-icon '+extra+'" src="'+pixelArtUrl(relicPath(j))+'" width="112" height="112" alt="" decoding="async" draggable="false">':'<span class="relic-empty-icon '+extra+'" aria-hidden="true">＋</span>';
}
function relicBonuses(j){return '<div class="relic-bonuses">'+relicBonusLabels(j).map(b=>'<span><b>'+b.value+'</b> '+b.name+'</span>').join('')+'</div>'}
function relicAbility(j){const item=relicDef(j);return item?.effect?'<div class="relic-ability"><b>✦ '+item.effect.name+'</b><p>'+item.effect.text+'</p></div>':''}
function relicBody(j,includeLore=false){const item=relicDef(j);if(!item)return '';const rarity=relicRarity(j);return '<div class="relic-description" style="--relic-rarity:'+rarity.color+'">'+relicBonuses(j)+relicAbility(j)+(includeLore?'<p class="relic-lore">'+item.lore+'</p>':'')+'</div>'}
function relicSlot(i,o,compact=false){
 const item=relicDef(o.e),title=item?item.name:'Equip relic',action=item?'Change relic':'Equip relic';
 return '<button type="button" class="relic-slot '+(compact?'relic-slot-compact':'')+'" style="--relic-rarity:'+(item?relicRarity(o.e).color:'#b897d3')+'" aria-label="'+action+' for '+safe(o.nick||D[i]?.name||'creature')+'" onclick="openRelicEquip('+o.uid+')" '+(!canAlterRelics()?'disabled':'')+'>'+relicIcon(o.e)+'<span><b>'+title+'</b>'+(!compact?'<small>'+(item?'Change equipped relic':'Choose an owned relic')+'</small>':'')+'</span><span class="relic-slot-arrow" aria-hidden="true">›</span></button>';
}
function relicCard(j){
 const item=relicDef(j),rarity=relicRarity(j),owner=relicOwner(j),owned=ownsRelic(j),unlocked=relicUnlocked(j);
 const action=owned?'<button type="button" onclick="openRelicAssign('+j+')" '+(!canAlterRelics()?'disabled':'')+'>'+(owner?'Move relic':'Equip relic')+'</button>':'<button type="button" class="primary" onclick="buy('+j+')" '+(!unlocked||P.money<item.cost||!canAlterRelics()?'disabled':'')+'>'+(unlocked?'Buy · ◈'+item.cost:'Unlock at stage '+item.stage)+'</button>';
 return '<article class="relic-card" style="--relic-rarity:'+rarity.color+'"><div class="relic-card-top">'+relicIcon(j)+'<div><small class="relic-rarity">'+rarity.name+'</small><h3>'+item.name+'</h3><small>'+(owned?(owner?'Equipped: '+specimenName(owner):'Owned · Available'):unlocked?'Not owned':'◈ '+item.cost+' Essence')+'</small></div></div>'+relicBody(j,true)+action+'</article>';
}
function relicCatalog(heading='Relics',forge=false){
 const ids=relics.map((_,j)=>j).filter(j=>forge||relicFilter==='all'||ownsRelic(j));
 return '<section class="relic-catalog" '+(forge?'id="relic-section"':'')+'><div class="section-heading codex-heading"><div><h2>'+heading+'</h2><small>'+P.relics.filter(j=>!!relicDef(j)).length+'/'+relics.length+' relics owned</small></div></div><p class="hint">Each creature can equip one relic. Each owned relic can be assigned to one individual, including reserves.'+(!canAlterRelics()?' Equipment is locked during combat and capture.':'')+'</p>'+(!forge?'<div class="relic-filters" role="group" aria-label="Relic filter">'+[['all','All relics'],['owned','Owned']].map(([k,n])=>'<button aria-pressed="'+(relicFilter===k)+'" class="'+(relicFilter===k?'tab-current':'')+'" onclick="setRelicFilter(\''+k+'\')">'+n+'</button>').join('')+'</div>':'')+'<div class="relic-grid">'+(ids.map(relicCard).join('')||'<p class="panel empty-state">No relics owned yet. Choose All relics to browse the forge.</p>')+'</div></section>';
}
function setRelicFilter(filter){if(!['all','owned'].includes(filter))return;relicFilter=filter;if(tab==='Relics')render()}
function buy(j){
 const item=relicDef(j);if(!item||!canAlterRelics()||!relicUnlocked(j)||ownsRelic(j)||P.money<item.cost)return false;
 P.money-=item.cost;P.relics.push(j);render();return true;
}
function equipIndividual(uid,j){
 const entry=roster().find(v=>v.o.uid===uid);
 if(!entry||!canAlterRelics()||j!==-1&&!ownsRelic(j))return false;
 if(j>=0)roster().forEach(({o})=>{if(o.e===j)o.e=-1});
 entry.o.e=j;changed();return true;
}
function equip(i,j){return P.owned[i]?equipIndividual(P.owned[i].uid,j):false}
function relicDialogOpen(state,html){
 const modal=$('relic-dialog'),body=$('relic-dialog-content');
 if(!modal||!body)return;
 relicDialogState=state;body.innerHTML=html;
 if(!modal.open){if(typeof modal.showModal==='function')modal.showModal();else modal.open=true}
 body.querySelector?.('#relic-dialog-title')?.focus?.({preventScroll:true});
}
function closeRelicDialog(){
 relicDialogState=null;const modal=$('relic-dialog');if(modal?.open){if(typeof modal.close==='function')modal.close();else modal.open=false}
}
function relicDialogTitle(title,subtitle=''){
 return '<div class="relic-dialog-heading"><div><h2 id="relic-dialog-title" tabindex="-1">'+title+'</h2>'+(subtitle?'<small>'+subtitle+'</small>':'')+'</div><button type="button" aria-label="Close relic details" onclick="closeRelicDialog()">×</button></div>';
}
function relicMini(j,showEffect=true){
 const item=relicDef(j),rarity=relicRarity(j);
 return '<div class="relic-mini" style="--relic-rarity:'+rarity.color+'">'+relicIcon(j)+'<div><small class="relic-rarity">'+rarity.name+'</small><b>'+item.name+'</b>'+relicBonuses(j)+(showEffect&&item.effect?'<small>✦ '+item.effect.name+'</small>':'')+'</div></div>';
}
function openRelicEquip(uid){
 const entry=roster().find(v=>v.o.uid===uid);if(!entry||!canAlterRelics())return;
 const {i,o}=entry,owned=P.relics.filter(j=>!!relicDef(j)).sort((a,b)=>relicDef(b).rarity-relicDef(a).rarity||a-b);
 relicDialogOpen({mode:'creature',uid},relicDialogTitle('Equip relic',specimenName(entry))+'<div class="relic-equip-current">'+portrait(i,o)+'<div><small>Currently equipped</small><b>'+ (relicDef(o.e)?.name||'No relic')+'</b></div>'+(relicDef(o.e)?'<button onclick="prepareRelicEquip('+uid+',-1)">Unequip</button>':'')+'</div><h3>Owned relics</h3><div class="relic-choices">'+(owned.map(j=>{const owner=relicOwner(j),current=o.e===j;return '<div class="relic-choice">'+relicMini(j)+'<small>'+(current?'Equipped to this creature':owner?'Equipped to '+specimenName(owner):'Available')+'</small><button '+(current?'disabled':'')+' onclick="prepareRelicEquip('+uid+','+j+')">'+(current?'Equipped':owner?'Move relic':'Equip')+'</button></div>'}).join('')||'<p class="hint">You do not own a relic yet.</p><button class="primary" onclick="closeRelicDialog();go(\'Relics\')">Browse relics</button>')+'</div>');
}
function openRelicAssign(j){
 if(!ownsRelic(j)||!canAlterRelics())return;
 const entries=roster(),owner=relicOwner(j);
 relicDialogOpen({mode:'item',id:j},relicDialogTitle('Assign relic')+relicMini(j,false)+relicAbility(j)+'<label>Choose a creature<select id="relic-recipient">'+entries.map(v=>'<option value="'+v.o.uid+'" '+(owner?.o.uid===v.o.uid?'selected':'')+'>'+specimenName(v)+(P.owned[v.i]===v.o?' · Active':' · Reserve')+(relicDef(v.o.e)?' · '+relicDef(v.o.e).name:'')+'</option>').join('')+'</select></label><div class="relic-dialog-actions"><button onclick="closeRelicDialog()">Cancel</button><button class="primary" onclick="prepareRelicEquip(+$(\'relic-recipient\').value,'+j+')">Review equip</button></div>'+(owner?'<button class="relic-unequip" onclick="prepareRelicEquip('+owner.o.uid+',-1)">Unequip from '+specimenName(owner)+'</button>':''));
}
function relicStatPreview(i,o,j){
 const before=combatStats(i,{...o}),after=combatStats(i,{...o,e:j});
 const labels={max:'HP',atk:'ATK',armor:'Armor',resist:'Resist',as:'Speed',crit:'Crit',dodge:'Dodge',abilityPower:'Ability power'};
 const format=(key,n)=>key==='as'?n.toFixed(2):key==='abilityPower'?Math.round(n*100)+'%':Math.round(n)+(key==='crit'||key==='dodge'?'%':'');
 const rows=Object.keys(labels).filter(k=>Math.abs(before[k]-after[k])>.0001).map(k=>'<div><small>'+labels[k]+'</small><span>'+format(k,before[k])+' → <b class="'+(after[k]>before[k]?'relic-gain':'relic-loss')+'">'+format(k,after[k])+'</b></span></div>');
 return rows.length?'<div class="relic-compare">'+rows.join('')+'</div>':'<p class="hint">Base stats unchanged; passive effects may change.</p>';
}
function prepareRelicEquip(uid,j){
 const entry=roster().find(v=>v.o.uid===uid);if(!entry||!canAlterRelics()||j!==-1&&!ownsRelic(j))return;
 const {i,o}=entry,owner=relicOwner(j),previous=relicDef(o.e),item=relicDef(j);
 if(o.e===j){closeRelicDialog();return;}
 const transfer=owner&&owner.o.uid!==uid?'This moves the relic from '+specimenName(owner)+'. ':'';
 const replacement=previous?' '+previous.name+' returns to your inventory.':'';
 relicDialogOpen({mode:'confirm',uid,id:j},relicDialogTitle(item?'Confirm equipment':'Unequip relic',specimenName(entry))+(item?relicMini(j,false)+relicAbility(j):'<p>Remove '+previous?.name+'?</p>')+relicStatPreview(i,o,j)+(transfer||replacement?'<p class="relic-transfer">'+transfer+replacement+'</p>':'')+'<div class="relic-dialog-actions"><button onclick="openRelicEquip('+uid+')">Back</button><button class="primary" onclick="confirmRelicEquip('+uid+','+j+')">'+(item?'Confirm equip':'Confirm unequip')+'</button></div>');
}
function confirmRelicEquip(uid,j){
 if(relicDialogState?.mode!=='confirm'||relicDialogState.uid!==uid||relicDialogState.id!==j)return false;
 if(!canAlterRelics()){closeRelicDialog();return false;}
 closeRelicDialog();return equipIndividual(uid,j);
}
function inspectRelic(j,creature=''){
 const item=relicDef(j);if(!item)return;
 relicDialogOpen({mode:'inspect',id:j},relicDialogTitle('Relic details',creature?safe(creature):'Relic codex')+relicMini(j,false)+relicAbility(j)+'<p class="relic-lore">'+item.lore+'</p><button class="relic-done" onclick="closeRelicDialog()">Done</button>');
}
function inspectBattleRelic(index){
 if(tab!=='Hunt')return;
 const u=units[index];if(!u||!relicDef(u.e))return;
 inspectRelic(u.e,D[u.i].name);
}

// Keeper identity is optional cosmetic save data. Unlocks use existing lifetime discovery
// and achievement records, so opening the profile never migrates or changes a legacy save.
const PROFILE_DEFAULT_TITLE='wanderer',PROFILE_PAGE_SIZE=16,PROFILE_NAME_LIMIT=24;
const PROFILE_TITLE_NAMES={
 'first-hunt':'First Light','seasoned-keeper':'Seasoned Keeper','hunter-veteran':'Hunter of the Veil','legend-keeper':'Legend of the Veil',
 'woodland-breakthrough':'Warden of the Woods','spirit-walker':'Spirit Walker','atlas-master':'Atlas Master',
 'first-five':'Curious Collector','bestiary-scholar':'Bestiary Scholar','complete-bestiary':'Cryptid Archivist','legendary-bond':'Bearer of Legends','first-anomaly':'Beyond the Ordinary',
 'first-hybrid':'Bloodline Pioneer','hybrid-breeder':'Hybrid Breeder','lineage-architect':'Lineage Architect','bloodline-complete':'Architect of Infinity',
 'first-awakening':'The Awakened','first-ascension':'Ascendant Keeper','trained-five':'Creature Mentor','trained-ten':'Master Trainer','soulbound':'Soulbound','kindred':'Kindred Spirit','eternal-bond':'Eternal Companion',
 'realm-crest':'Realm Conqueror','realm-three':'Beyond the Horizon','realm-all':'Keeper of the Six Realms','secret-seeker':'Secret Seeker','veil-five':'Veilwalker','veil-fifteen':'Beyond the Veil'
};
let profileSettingsOpen=false,profileSection='portraits',profilePortraitFilter='unlocked',profilePortraitQuery='',profilePortraitPage=0,profileFavoriteQuery='',profileFavoritePage=0,profileTitleFilter='all',profileNotice='';
function cleanKeeperName(value){return Array.from(String(value??'').replace(/[\u0000-\u001f\u007f-\u009f]/g,' ').trim().replace(/\s+/g,' ')).slice(0,PROFILE_NAME_LIMIT).join('').trim()}
function profileTitles(){
 return [...(developerMode?[{id:'developer',title:'Developer',category:'Testing',description:'Local test save only.',target:1,progress:1,unlocked:true}]:[]),{id:PROFILE_DEFAULT_TITLE,title:'Wanderer of the Veil',category:'Starter',description:'Available from the beginning.',target:1,progress:1,unlocked:true},...achievementEntries().filter(a=>!a.outfit).map(a=>({...a,title:PROFILE_TITLE_NAMES[a.id]||a.name,unlocked:a.claimed||a.ready,progress:a.claimed?a.target:a.progress}))];
}
function keeperProfile(){
 const raw=P.profile||{},avatar=Number.isInteger(raw.avatar)&&hasDiscovered(raw.avatar)&&D[raw.avatar]?raw.avatar:null;
 const title=raw.title&&raw.title!==PROFILE_DEFAULT_TITLE?profileTitles().find(t=>t.id===raw.title&&t.unlocked):null;
 const favorite=Number.isInteger(raw.favoriteUid)?roster().find(v=>v.o.uid===raw.favoriteUid)||null:null;
 return {name:typeof raw.name==='string'?cleanKeeperName(raw.name)||'Keeper':'Keeper',avatar,titleId:title?.id||PROFILE_DEFAULT_TITLE,title:title?.title||'Wanderer of the Veil',favorite};
}
function setProfileValue(key,value,notice){
 P.profile={...(P.profile&&typeof P.profile==='object'?P.profile:{}),[key]:value};profileNotice=notice;render();return true
}
function saveKeeperName(value){
 const name=cleanKeeperName(value);if(!name){const note=$('profile-notice');if(note)note.textContent='Enter a keeper name first.';return false}
 return setProfileValue('name',name,'Keeper name saved.');
}
function equipProfilePortrait(i){
 if(i!==null&&(!Number.isInteger(i)||!D[i]||!hasDiscovered(i)))return false;
 if(i!==null)playCreatureCry(i);return setProfileValue('avatar',i,i===null?'Tome portrait equipped.':D[i].name+' portrait equipped.');
}
function equipProfileTitle(id){
 const title=profileTitles().find(t=>t.id===id&&t.unlocked);if(!title)return false;
 return setProfileValue('title',id,'Title equipped: '+title.title+'.');
}
function setFavoriteCreature(uid){
 if(uid===null)return setProfileValue('favoriteUid',null,'Favorite slot cleared.');
 const favorite=Number.isInteger(uid)?roster().find(v=>v.o.uid===uid):null;if(!favorite)return false;
 playCreatureCry(favorite.i);return setProfileValue('favoriteUid',uid,(favorite.o.nick||D[favorite.i].name)+' is your favorite.');
}
function profileIcon(i){
 if(i===null)return '<span class="keeper-portrait tome-portrait"><img src="assets/brand/rune-tome.png" alt="" width="80" height="80" decoding="async"></span>';
 if(!D[i]||!hasDiscovered(i))return '<span class="keeper-portrait locked-portrait" aria-hidden="true"><span class="profile-lock"></span></span>';
 return '<span class="keeper-portrait creature-portrait" style="--portrait-rarity:'+colors[D[i].rarity]+'">'+portrait(i)+'</span>';
}
function profileHeaderButton(){
 const p=keeperProfile();return '<button type="button" class="profile-header-button" aria-label="Player profile" '+(tab==='Profile'?'aria-current="page"':'')+' onclick="openKeeperProfile()">'+profileIcon(p.avatar)+'</button>';
}
function profileHomeBanner(){
 const p=keeperProfile();return '<button class="profile-home-banner" aria-label="Open keeper profile" onclick="openKeeperProfile()">'+profileIcon(p.avatar)+'<span class="profile-home-copy"><strong>'+safe(p.name)+'</strong><small>'+safe(p.title)+'</small></span><span class="profile-home-level">Lv. '+(1+Math.floor(P.wins/3))+'<small>'+uiIcon('profile','♜','profile-shortcut-icon')+' Profile ›</small></span></button>';
}
function profileFavoriteShowcase(p){
 if(!p.favorite)return '<section class="panel keeper-favorite empty-favorite"><div class="favorite-empty-emblem" aria-hidden="true">☆</div><div><h3>Favorite creature</h3><p>Showcase a creature from your collection.</p><button onclick="openProfileSection(\'favorite\')">Choose favorite</button></div></section>';
 const {i,o}=p.favorite,d=D[i];return '<section class="keeper-favorite panel"><div class="favorite-heading"><h3>Favorite creature</h3><button onclick="openProfileSection(\'favorite\')">Change</button></div><article '+codexFrame(d,o,'keeper-favorite-card')+'>'+codexArt(d,o,portrait(i,o))+'<div class="favorite-info"><h3>'+safe(o.nick||d.name)+'</h3>'+(isFabled(i)?'<strong class="fabled-title">'+d.title+'</strong>':'')+'<small>'+safe(d.name)+' · #'+o.uid+' · Lv. '+o.l+'</small>'+codexSymbols(d,o)+'<div class="favorite-bond"><b>'+bondName(o)+'</b><small>'+bondOf(o)+'/'+BOND_MAX+' bond</small></div>'+(d.parents&&!hybridArtReady(i)?'<small>Lineage preview</small>':'')+'</div></article></section>';
}
function profilePager(section,page,max){
 if(max===0)return '';
 return '<div class="profile-pager"><button onclick="setProfilePage(\''+section+'\','+(page-1)+')" '+(page===0?'disabled':'')+'>Previous</button><small>'+ (page+1)+' / '+(max+1)+'</small><button onclick="setProfilePage(\''+section+'\','+(page+1)+')" '+(page===max?'disabled':'')+'>Next</button></div>';
}
function profilePortraitResults(){
 const p=keeperProfile(),discovered=new Set(discoveredIds()),q=profilePortraitQuery.toLocaleLowerCase().trim();
 const rows=[null,...D.map(d=>d.id)].filter(i=>{
  if(i===null)return (profilePortraitFilter==='unlocked'||profilePortraitFilter==='all')&&'cryptarium tome default'.includes(q);
  if(isFabled(i)&&!discovered.has(i))return false;
  if(profilePortraitFilter==='unlocked'&&!discovered.has(i)||profilePortraitFilter==='originals'&&i>=BASE_COUNT||profilePortraitFilter==='hybrids'&&!isHybrid(i)||profilePortraitFilter==='fabled'&&!isFabled(i))return false;
  const d=D[i],known=discovered.has(i)||isFabled(i)||isHybrid(i)&&hybridNameKnown(i);
  return (known?d.name+' '+originLabel(d):'undiscovered '+(isHybrid(i)?'hybrid':'creature')).toLocaleLowerCase().includes(q);
 });
 const max=Math.max(0,Math.ceil(rows.length/PROFILE_PAGE_SIZE)-1);profilePortraitPage=Math.min(profilePortraitPage,max);
 return '<small class="profile-results-count">'+rows.length+' portraits · '+ (discovered.size+1)+'/'+(D.filter(d=>!isFabled(d.id)||discovered.has(d.id)).length+1)+' unlocked</small><div class="profile-portrait-grid">'+rows.slice(profilePortraitPage*PROFILE_PAGE_SIZE,(profilePortraitPage+1)*PROFILE_PAGE_SIZE).map(i=>{
  const unlocked=i===null||discovered.has(i),selected=p.avatar===i,name=i===null?'Cryptarium tome':unlocked||isFabled(i)||isHybrid(i)&&hybridNameKnown(i)?D[i].name:'Undiscovered '+(isHybrid(i)?'hybrid':'creature');
  return '<button type="button" class="profile-portrait-option '+(selected?'is-equipped':'')+(unlocked?'':' is-locked')+'" aria-label="'+(unlocked?'Equip ':'Locked ')+safe(name)+' portrait" aria-pressed="'+selected+'" '+(unlocked?'onclick="equipProfilePortrait('+i+')"':'disabled')+'>'+profileIcon(i)+'<b>'+safe(name)+'</b><small>'+(selected?'Equipped':unlocked?'Available':isHybrid(i)?'Hatch to unlock':isFabled(i)?'Rare encounter':'Capture to unlock')+'</small></button>';
 }).join('')+'</div>'+(rows.length?'':'<p class="hint">No portraits match your search.</p>')+profilePager('portraits',profilePortraitPage,max);
}
function profileTitleResults(){
 const p=keeperProfile(),titles=profileTitles(),rows=titles.filter(t=>profileTitleFilter==='all'||(profileTitleFilter==='unlocked'?t.unlocked:!t.unlocked));
 return '<small class="profile-results-count">'+titles.filter(t=>t.unlocked).length+'/'+titles.length+' titles unlocked</small><div class="profile-title-list">'+rows.map(t=>{
  const selected=p.titleId===t.id;
  return '<article class="profile-title-row '+(selected?'is-equipped':'')+(t.unlocked?'':' is-locked')+'"><span class="title-sigil" aria-hidden="true">'+(ACHIEVEMENT_GLYPHS[t.category]||'✦')+'</span><div class="title-copy"><b>'+safe(t.title)+'</b><small>'+safe(t.description)+'</small>'+(!t.unlocked?'<div class="title-progress"><div class="meter" role="progressbar" aria-label="'+safe(t.title)+' progress" aria-valuemin="0" aria-valuemax="'+t.target+'" aria-valuenow="'+t.progress+'"><i style="width:'+100*t.progress/t.target+'%"></i></div><small>'+t.progress+'/'+t.target+'</small></div>':'')+'</div><button aria-label="'+(selected?'Equipped ':t.unlocked?'Equip ':'Locked ')+safe(t.title)+'" aria-pressed="'+selected+'" '+(selected||!t.unlocked?'disabled':'onclick="equipProfileTitle(\''+t.id+'\')"')+'>'+(selected?'Equipped':t.unlocked?'Equip':'Locked')+'</button></article>';
 }).join('')+'</div>'+(rows.length?'':'<p class="hint">No titles in this view.</p>');
}
function profileFavoriteResults(){
 const p=keeperProfile(),rows=roster().filter(({i,o})=>matchesSearch(D[i],profileFavoriteQuery,o));
 const max=Math.max(0,Math.ceil(rows.length/PROFILE_PAGE_SIZE)-1);profileFavoritePage=Math.min(profileFavoritePage,max);
 return '<small class="profile-results-count">'+rows.length+' individuals</small><div class="profile-favorite-list">'+rows.slice(profileFavoritePage*PROFILE_PAGE_SIZE,(profileFavoritePage+1)*PROFILE_PAGE_SIZE).map(({i,o})=>{
  const d=D[i],selected=p.favorite?.o.uid===o.uid;
  return '<button class="profile-favorite-option '+(selected?'is-equipped':'')+'" aria-label="Favorite '+safe(o.nick||d.name)+' #'+o.uid+'" aria-pressed="'+selected+'" onclick="setFavoriteCreature('+o.uid+')" style="--portrait-rarity:'+colors[d.rarity]+'"><span class="keeper-portrait creature-portrait">'+portrait(i,o)+'</span><span class="favorite-option-copy"><b>'+safe(o.nick||d.name)+'</b><small>#'+o.uid+' · Lv. '+o.l+(isFabled(i)?'':' · '+evolutionRoman(o))+' · '+(P.owned[i]===o?'Active':'Reserve')+'</small><small>'+variantLabel(o)+'</small></span><span class="favorite-star" aria-hidden="true">'+(selected?'★':'☆')+'</span></button>';
 }).join('')+'</div>'+(rows.length?'':'<p class="hint">No creatures match this search.</p>')+profilePager('favorite',profileFavoritePage,max)+(p.favorite?'<button class="profile-clear-favorite" onclick="setFavoriteCreature(null)">Clear favorite</button>':'');
}
function profilePicker(){
 if(profileSection==='titles')return '<section class="panel profile-picker"><div class="profile-picker-heading"><div><h3>Achievement titles</h3><p>Earn titles by completing milestones. Claim Essence separately in Achievements.</p></div><button onclick="go(\'Achievements\')">Achievements</button></div><label class="profile-filter">Show<select onchange="filterProfileTitles(this.value)">'+[['all','All titles'],['unlocked','Unlocked'],['locked','Locked']].map(([v,n])=>'<option value="'+v+'" '+(profileTitleFilter===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label><div id="profile-results">'+profileTitleResults()+'</div></section>';
 if(profileSection==='favorite')return '<section class="panel profile-picker"><h3>Choose your companion</h3><p>Choose any owned individual, including reserves. Its appearance follows its evolution and variant.</p><label class="profile-filter">Search creatures<input type="search" autocomplete="off" placeholder="Name, nickname or variant…" value="'+safe(profileFavoriteQuery)+'" oninput="searchProfileFavorite(this.value)"></label><div id="profile-results">'+profileFavoriteResults()+'</div></section>';
 return '<section class="panel profile-picker"><h3>Creature portraits</h3><p>Collect a species to unlock its portrait permanently. Hatch hybrids to reveal their portraits.</p><div class="profile-portrait-controls"><label class="profile-filter">Search<input type="search" autocomplete="off" placeholder="Creature name…" value="'+safe(profilePortraitQuery)+'" oninput="searchProfilePortraits(this.value)"></label><label class="profile-filter">Show<select onchange="filterProfilePortraits(this.value)">'+[['unlocked','Unlocked'],['originals','Originals'],['hybrids','Hybrids'],['fabled','Fabled'],['all','All portraits']].filter(([v])=>v!=='fabled'||fabledCount()>0).map(([v,n])=>'<option value="'+v+'" '+(profilePortraitFilter===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div><div id="profile-results">'+profilePortraitResults()+'</div></section>';
}
// Profile motion is transient. Only the selected body and scene belong in the save.
const modelDirections={idle:'Idle',down:'Front',left:'Left',right:'Right',up:'Back'};
function modelPreview(dir,control){
 if(!Object.hasOwn(modelDirections,dir))return;
 const panel=control.closest('#character-creator');
 panel.dataset.pose=dir;
 panel.querySelector('profile-motion')?.setAttribute('pose',dir);
 for(const button of panel.querySelectorAll('[data-pose-button]'))button.setAttribute('aria-pressed',String(button===control));
}
const shirtStyles={base:'Original',tank:'Tank',tee:'Tee',stripe:'Ringer',field:'Field shirt',camp:'Camp ’84 tee',thorn:'Briar mantle',tide:'Storm mantle',dust:'Ranger vest',fox:'Foxfire robe',sun:'Solar cuirass',abyss:'Abyss scales'};
const biomeSets={
 camp:{place:'Summer Camp Horror',name:'Camp Hollow ’84',lore:'Last night of camp. The lake is still, the cabins are empty, and the whistle just blew.',metal:'#ffce87',gem:'#ffe2bd',strap:'#ce3547',
  shirt:['Cabin','#2b1521','#502338','#bd283b','#ff7270'],
  shoe:['Canvas','#241a29','#938687','#f4e6ce','#fff7df']},
 thorn:{place:'Hollow Woods',name:'Briarwarden',lore:'Oak-leaf mantle, thorn embroidery and hammered brass.',metal:'#faca65',gem:'#cafa80',strap:'#754131',
  shirt:['Moss','#101e1b','#18392b','#367044','#87ad54'],
  bottom:['Bark','#1d151a','#332523','#5b3a2e','#996439'],
  shoe:['Root','#17141b','#32241e','#62432c','#ad783f']},
 tide:{place:'Drowned Highlands',name:'Stormtide',lore:'Sea-glass clasps, woven tartan and silver wave trim.',metal:'#c8eafa',gem:'#52ffef',strap:'#42315b',
  shirt:['Storm','#11182e','#202c52','#305787','#529aba'],
  bottom:['Slate','#121827','#252842','#404569','#717fa2'],
  shoe:['Reef','#101628','#252641','#374574','#688bb5']},
 dust:{place:'Veiled Frontier',name:'Dusk Ranger',lore:'A rust-red neckerchief, tooled leather and turquoise compass studs.',metal:'#ffcd77',gem:'#62f7df',strap:'#842f23',
  shirt:['Sienna','#24111b','#542524','#a75029','#ef9953'],
  bottom:['Saddle','#20111d','#3f2732','#684138','#bc7651'],
  shoe:['Rawhide','#1b101a','#502326','#8f4224','#e59453']},
 fox:{place:'Spirit Isles',name:'Foxfire',lore:'Vermilion silk, ivory fox masks and braided cords tied over a violet sash.',metal:'#ffdfab',gem:'#ff6153',strap:'#492354',
  shirt:['Vermilion','#300e25','#81152e','#df3040','#ff9a71'],
  bottom:['Wisteria','#211127','#411e48','#683864','#be6f96'],
  shoe:['Lacquer','#230e24','#61152a','#aa2333','#ff8363']},
 sun:{place:'Forgotten Pantheon',name:'Dawnforged',lore:'Ivory plates edged in gold, winged sun seals and lapis inlays.',metal:'#ffda61',gem:'#60ceff',strap:'#233880',
  shirt:['Alabaster','#372031','#a66a31','#eacb8b','#fffbe2'],
  bottom:['Lapis','#161629','#202e65','#3b539d','#99bcff'],
  shoe:['Electrum','#321c26','#8b4e22','#d59b3a','#fff5a6']},
 abyss:{place:'The Endless Deep',name:'Abysscaller',lore:'Overlapping violet scales, luminous tendrils and the watchful eye of the deep.',metal:'#52ecd9',gem:'#ff8be8',strap:'#391f63',
  shirt:['Abyss','#100e24','#221843','#5b3594','#aa74df'],
  bottom:['Ink','#0c0c22','#151635','#30285b','#8155b3'],
  shoe:['Trench','#0b0c22','#211843','#4e3183','#ac65de']}
};
function biomeTrim(ctx,poly,set,x,y,size){
 ctx.save();ctx.translate(x,y);ctx.scale(size/20,size/20);
 const {metal,gem,strap}=set;
 if(set===biomeSets.dust){
  poly(metal,[0,-21,5,-7,15,-13,9,-5,21,0,6,5,0,21,-5,6,-15,13,-9,4,-21,0,-6,-5],3);
  poly(strap,[0,-11,10,0,0,11,-10,0]);
  poly(gem,[0,-7,5,0,0,7,-5,0]);
 }else if(set===biomeSets.fox){
  poly('#fff4d6',[-19,-20,-6,-12,6,-12,19,-20,15,4,0,20,-15,4],3);
  for(const d of [-1,1]){
   ctx.save();ctx.scale(d,1);
   poly('#c01c36',[9,-9,16,-16,13,-4]);
   poly(strap,[3,4,14,-3,10,5]);
   poly('#f84536',[4,9,12,6,7,11]);
   ctx.restore();
  }
  poly(strap,[-4,10,4,10,0,15]);
 }else if(set===biomeSets.sun){
  for(let r=0;r<8;r++){
   poly(metal,[-4,-10,0,-22,4,-10],1);
   ctx.rotate(Math.PI/4);
  }
  poly(metal,[-11,-6,0,-12,11,-6,11,6,0,12,-11,6],2);
  poly(strap,[-7,0,0,-9,7,0,0,9]);
  poly(gem,[-4,-1,0,-6,3,-1,0,4]);
 }else if(set===biomeSets.abyss){
  poly(metal,[-21,0,-10,-11,0,-13,11,-10,21,0,10,10,0,13,-10,10],3);
  poly(strap,[-16,0,-5,-7,6,-7,16,0,6,8,-6,8]);
  poly(gem,[0,-10,6,-2,4,7,0,11,-6,1]);
  poly('#180e28',[0,-7,2,1,0,8,-2,0]);
 }else if(set===biomeSets.thorn){
  poly(metal,[-1,18,-16,5,-10,3,-17,-10,-5,-6,0,-20,7,-6,17,-10,11,4,16,5],3);
  poly('#285239',[0,13,-10,5,-4,4,-10,-4,-2,0,0,-12,3,0,10,-4,5,6]);
  poly(gem,[-2,14,0,-7,2,10,0,20]);
 }else{
  poly(metal,[0,-20,17,1,11,14,0,19,-11,14,-17,1],3);
  poly(strap,[0,-14,11,2,7,10,0,14,-8,9,-11,2]);
  poly(gem,[0,-9,6,2,0,10,-6,2]);
 }
 ctx.restore();
}
function biomeMantle(ctx,poly,set,female,front,bust,waist){
 const {metal,gem,strap,shirt:[,ink,shade,cloth,lit]}=set;
 const forest=set===biomeSets.thorn;
 // Layered shoulder pieces follow the fitted shirt's existing silhouette clip.
 poly(ink,[-160,0,160,0,160,71,84,88,0,front?123:145,-84,88,-160,71]);
 for(const d of [-1,1]){
  ctx.save();ctx.scale(d,1);
  if(set===biomeSets.dust){
   poly(cloth,[0,0,147,0,146,66,99,80,86,69,42,105,0,125],4);
   poly(shade,[55,34,145,12,141,56,94,68,83,54,58,69]);
   for(let x=86;x<144;x+=11){
    const y=59-(x-86)*.2;
    poly(lit,[x,y,x+7,y,x+2,y+30,x-3,y+15],2);
   }
   poly(strap,[0,0,63,3,80,35,51,60,0,front?138:95],4);
   poly('#ee6641',[2,86,64,29,38,65,0,front?117:83]);
   poly(metal,[0,front?124:87,40,72,0,front?136:94]);
  }else if(set===biomeSets.fox){
   poly(cloth,[0,0,144,0,146,86,116,95,82,73,0,126],4);
   for(let j=0;j<3;j++){
    const x=83+j*20,y=57-j*8;
    poly(metal,[x-6,y,x,y-8,x+7,y,x,y+8]);
   }
   poly(strap,[0,51,63,0,92,9,0,front?128:92]);
   poly('#fff4d6',[0,54,58,4,72,7,0,front?106:77]);
   poly(lit,[83,78,107,93,145,75,145,82,107,101]);
  }else if(set===biomeSets.sun){
   for(let j=2;j>=0;j--){
    const y=18+j*24;
    poly(j===1?cloth:lit,[0,y,142,y-23,127,y+10,62,y+46,0,y+61],4);
    poly(shade,[0,y+48,75,y+27,127,y+5,116,y+17,0,y+61]);
    poly(metal,[0,y+47,76,y+23,131,y+3,120,y+11,0,y+55]);
   }
   poly(strap,[0,36,57,8,100,19,48,44,0,78],3);
  }else if(set===biomeSets.abyss){
   for(let row=2;row>=0;row--)for(let i=0;i<5;i++){
    const x=31*i,y=18+row*33-i*5;
    poly((row+i)%2?cloth:shade,[x-17,y,x+16,y,x+15,y+27,x,y+48,x-15,y+27],3);
    poly(lit,[x-12,y+19,x,y+35,x+12,y+19,x,y+41]);
    if((row+i)%2)poly(metal,[x-3,y+15,x,y+8,x+3,y+15,x,y+24]);
   }
   poly(metal,[28,98,52,127,42,158,55,181,39,169,35,157,44,128,22,106]);
   poly(gem,[46,143,52,152,45,160,42,151]);
  }else if(forest){
   for(let j=3;j>=0;j--){
    const x=j*33,y=(front?95:119)-j*14;
    poly(j%2?cloth:shade,[x-18,17,x+25,3,x+42,y-24,x+29,y+6,x+4,y-16],4);
    poly(lit,[x+6,22,x+28,y-6,x+14,y-24]);
    poly(metal,[x+2,y-23,x+29,y,x+41,y-26,x+29,y+5]);
   }
  }else{
   poly(strap,[0,0,150,0,150,67,0,front?112:136]);
   for(let x=12;x<146;x+=34){
    const y=(front?105:128)-x*.4;
    poly(cloth,[x,0,x+13,0,x+13,y,x,y+4]);
    poly(lit,[x+4,0,x+7,0,x+7,y,x+4,y]);
   }
   for(let y=37;y<105;y+=25)poly(shade,[0,y,140,y-35,140,y-28,0,y+7]);
   poly(metal,[0,front?105:128,150,60,150,67,0,front?113:136]);
  }
  poly(shade,[0,front?36:25,51,-6,109,9,60,37,0,front?78:56],4);
  poly(metal,[0,front?64:43,60,27,104,10,59,33,0,front?70:49]);
  const edge=waist-11;
  poly(strap,[bust-22,95,bust-6,94,edge+3,172,edge,220,edge-15,219,edge-9,156],3);
  for(const y of [165,185,205])poly(metal,[edge-7,y,edge-2,y,edge-2,y+5,edge-7,y+5]);
  ctx.restore();
 }
 if(female){
  // Princess seams converge at the fitted waist, then flare at the belt.
  for(const d of [-1,1]){
   ctx.save();ctx.scale(d,1);
   poly(shade,[23,115,54,100,41,171,52,215,26,214,32,169]);
   poly(metal,[28,112,37,171,30,213,42,171]);
   poly(lit,[43,181,50,194,43,205,41,195]);
   ctx.restore();
  }
 }else{
  // A broad cross-body baldric fastens beneath the shoulder plate.
  poly(strap,[-83,85,-62,93,73,207,54,222],4);
  poly(metal,[-74,94,65,210,60,212,-71,102]);
  biomeTrim(ctx,poly,set,-39,126,14);
 }
 if(front){
  for(let y=125;y<206;y+=20){
   poly(strap,[-16,y,16,y+10,16,y+15,-16,y+5]);
   poly(metal,[16,y,-16,y+10,-16,y+14,16,y+4]);
  }
 }else biomeTrim(ctx,poly,set,0,78,35);
 biomeTrim(ctx,poly,set,0,front?71:27,front?24:12);
 poly(strap,[-100,208,0,219,100,208,100,235,0,246,-100,235],4);
 poly(metal,[-90,212,0,223,90,212,90,216,0,227,-90,216]);
 const x=female?0:18;
 poly(metal,[x-20,215,x+20,215,x+20,243,x-20,243],3);
 poly(ink,[x-13,220,x+13,220,x+13,238,x-13,238]);
 poly(gem,[x,221,x+8,230,x,237,x-8,230]);
}

const shirtColors={
 pine:['Pine','#112128','#1a4240','#287266','#55a48a'],
 wine:['Wine','#271326','#56203a','#97364b','#d36060'],
 lake:['Blue','#111b34','#233963','#34669c','#65a4d0'],
 ochre:['Gold','#38202a','#944324','#d68031','#ffbc55'],
 stone:['Ivory','#292337','#866958','#d4b890','#fff0c9'],
 coal:['Coal','#0e0d1c','#212036','#39394e','#626379']
};
// Draw clothing in the same local coordinates as the torso or rotating arm.
// Screen-printed camp badge and varsity numerals in torso coordinates.
function campPrint(ctx,poly,female,front){
 const red='#c12b3c',navy='#19213e',cream='#fff1cf',print=female?red:cream;
 ctx.save();
 ctx.translate(0,front?70:40);
 const glyphs={C:[7,4,4,4,7],A:[2,5,7,5,5],M:[17,27,21,17,17],P:[6,5,6,4,4],
  8:[7,5,7,5,7],4:[5,5,7,1,1]};
 function letters(word,size,y){
  const width=[...word].reduce((sum,ch)=>sum+(ch==='M'?6:4),-1);
  let x=-width*size/2;
  ctx.fillStyle=print;
  for(const ch of word){
   const cols=ch==='M'?5:3;
   glyphs[ch].forEach((bits,r)=>{
    for(let k=0;k<cols;k++)if(bits&(1<<(cols-1-k)))ctx.fillRect(x+k*size,y+r*size,size+.4,size+.4);
   });
   x+=(cols+1)*size;
  }
 }
 if(front){
  letters('CAMP',female?6:7,0);
  ctx.beginPath();ctx.arc(0,76,33,0,2*Math.PI);ctx.fillStyle=female?'#ef633a':'#fd9547';ctx.fill();
  poly('#ffd37d',[-30,65,29,65,32,72,-32,72]);
  poly(navy,[-60,96,-22,85,-7,92,20,83,59,96,38,100,-44,100]);
  for(const [x,y,h] of [[-34,51,45],[-15,41,54],[24,57,38],[40,45,52]]){
   poly(navy,[x,y,x+9,y+h*.55,x+5,y+h*.54,x+14,y+h,x-14,y+h,x-5,y+h*.54,x-9,y+h*.55]);
  }
  // A small figure on the opposite bank.
  poly(navy,[0,88,2,72,5,70,4,63,11,63,11,70,15,72,18,93,0,94]);
  poly(cream,[5,64,10,64,10,69,5,69]);
  poly(print,[-43,107,43,107,20,111,-30,111]);
  poly(print,[-16,116,27,116,12,120,-18,120]);
 }else{
  letters('84',female?13:15,24);
  // Three distressed claw marks cut across the varsity print.
  for(let j=0;j<3;j++){
   const x=13+13*j;
   poly(female?'#721834':'#c83233',[x+16,19,x+13,41,x+4,48,x-5,75,x,49,x+10,37]);
  }
  for(const d of [-1,1]){
   ctx.save();ctx.scale(d,1);
   for(let y=0;y<3;y++)poly(y===1?'#ec5047':print,[3,105+y*10,65,105+y*10,56,111+y*10,3,111+y*10]);
   ctx.restore();
  }
 }
 ctx.restore();
}
// The Pulse leotard uses the fitted tank outline and the same pose transform.
// Draw its open panels with the active skin ramp, independent of the base top.
function pulseBodice(ctx,p,front,skin){
 const pink='#ff358b',berry='#a41056',ice='#63fff1',teal='#0ea2bc',indigo='#301849';
 const flesh=skinPaint('#f8a86b',skin),tone=skinPaint('#ce7848',skin);
 p(pink,[-110,-6,110,-6,110,264,-110,264]);
 p(flesh,[-47,-6,47,-6,63,57,0,front?104:143,-63,57]);
 for(const d of [-1,1]){
  ctx.save();ctx.scale(d,1);
  if(front){
   p(tone,[4,49,23,38,44,35,25,43]);
   p(tone,[0,93,5,74,18,62,10,77,7,93]);
   p(indigo,[42,-6,66,-6,76,77,52,71],3);
   p(ice,[47,-4,58,-4,68,70,59,70]);
   p(berry,[0,90,26,59,51,52,78,60,99,88,100,118,77,145,31,149,0,129],4);
   p(pink,[2,94,24,68,48,61,73,65,91,91,89,111,72,129,41,137,16,128,3,112]);
   p('#d31971',[2,104,16,124,44,131,76,119,90,98,87,119,65,136,31,140,8,126]);
   p('#ff639e',[12,95,32,72,65,73,75,86,50,78,29,85]);
   p('#ff92bb',[15,89,30,69,52,65,71,72,48,70,32,77]);
   p(ice,[0,89,22,60,50,50,77,58,91,78,70,65,49,60,27,68,3,99],2);
   p(indigo,[0,120,27,137,58,138,97,115,94,134,52,155,19,148,0,135]);
   p(ice,[0,129,31,145,63,140,93,125,86,136,54,148,27,151,0,138]);
  }else{
   p(tone,[0,124,45,58,13,81]);
   p(indigo,[39,-4,68,0,88,100,43,147,0,169,0,131,49,60],3);
   p(ice,[0,131,47,58,58,5,66,18,59,61,0,147]);
   p(pink,[38,-3,56,3,-48,119,-61,111],3);
   p('#ff92bb',[44,2,49,3,-45,111]);
  }
  p('#ff73aa',[12,166,17,173,13,206,9,211]);
  p(berry,[28,154,86,133,78,221,37,246,23,217,39,186]);
  p(indigo,[42,152,88,138,69,198,90,236,52,222,34,190]);
  p(tone,[47,165,82,150,69,195,78,211,44,185]);
  p(flesh,[53,165,71,158,65,193,50,181]);
  p(ice,[38,185,77,208,83,222,35,196]);
  p(teal,[0,220,74,205,84,221,0,243]);
  p(ice,[0,219,74,204,76,211,0,228]);
  p(berry,[0,246,81,224,91,236,0,259]);
  ctx.restore();
 }
 nightMark(ctx,p,'aerobic',0,front?146:96,front?16:21);
}
function pulseSide(p,skin){
 const pink='#ff358b',ice='#63fff1',berry='#a41056',ink='#301849';
 p(berry,[140,193,299,193,299,430,140,430]);
 p(pink,[193,203,239,208,264,252,292,273,290,299,267,315,221,317,203,291]);
 p(ink,[214,199,239,199,261,255,236,249]);
 p(ice,[221,200,232,205,250,246,237,246]);
 p(ice,[228,246,249,243,283,262,292,277,255,254,233,257],2);
 p('#ff9bbc',[248,262,267,265,281,282,267,273]);
 p(ink,[169,300,235,316,266,313,287,301,257,335,237,346,221,370,172,392]);
 p(ice,[178,305,237,320,275,314,262,324,230,330]);
 p(skinPaint('#ce7848',skin),[170,329,234,340,215,369,165,380]);
 p(skinPaint('#f8a86b',skin),[191,331,228,341,209,362,176,371]);
 p(pink,[163,370,215,344,243,377,267,378,266,426,147,426]);
 p(ink,[177,378,217,350,250,385,213,367]);
 p(ice,[155,390,213,375,263,395,257,405,213,386,155,402]);
}
function profileShirt(ctx,id,dye,mid,female,front,part,reach=0,skin="warm"){
 if(id==='base'||!Object.hasOwn(shirtStyles,id))return;
 const camp=id==='camp',costume=outfitCollection[id],set=camp||costume?null:biomeSets[id];
 const [,ink,shade,cloth,lit]=camp?(female?['Cream','#361e2a','#c9a993','#f8e7c7','#fff8e1']:['Navy','#110f20','#1b2041','#30396a','#596498']):costume?outfitPalette(id,female,0):set?.shirt||shirtColors[Object.hasOwn(shirtColors,dye)?dye:'pine'];
 const tank=(female&&['vixen','goth','nocturne','aerobic'].includes(id))||id==='tank'||id==='metal'||(id==='alive'&&female)||id==='survivor'||(camp&&!female),field=id==='field',ring=id==='stripe',trim=camp?'#c42b41':ring?'#ffe2ac':shade;
 const poly=(c,p,line=0)=>{
  ctx.beginPath();
  for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
  ctx.closePath();ctx.fillStyle=c;ctx.fill();
  if(line){ctx.lineJoin='round';ctx.lineWidth=line;ctx.strokeStyle=ink;ctx.stroke()}
 };
 ctx.save();
 const gold='#efbe68',seam=ring?'#fff1c8':lit;
 if(part==='sleeve'||part==='far'){
  if(!tank){
   ctx.translate(201,female?229:206);
   const w=female?39:46,h=female?85:98;
   ctx.scale(w/44,h/96);
   poly(part==='far'?shade:cloth,[-46,87,-50,47,-46,24,-36,8,-19,-3,4,-6,23,1,38,15,44,36,41,65,38,87,13,94,-16,96],6);
   poly(shade,[-45,84,-47,43,-39,21,-34,45,-23,65,4,70,-13,75,31,71,37,57,35,84,-11,93]);
   if(part!=='far'){
    poly(lit,[-36,25,-27,10,-12,3,7,1,26,12,6,9,-16,14,-25,25,-27,38]);
    poly(lit,[-31,54,3,64,-20,62]);
    poly(shade,[33,22,39,43,30,68,22,58,30,46]);
   }
   poly(trim,[-45,77,-16,82,37,74,36,86,-14,93,-44,88],3);
   poly(seam,[-38,81,-14,85,18,81,-14,88,-38,85]);
   if(camp){
    poly('#242644',[-23,22,14,20,17,43,-1,58,-23,46],3);
    poly('#ffad59',[-15,37,-12,27,1,25,10,35,5,43,-12,43]);
    poly('#272338',[-11,43,-3,29,4,43,10,47,-16,47]);
   }
   if(nightlife[id]){
    const [,,,,,,,a,b]=nightlife[id];
    poly(a,[-43,64,38,57,39,64,-42,72]);
    poly(b,[-41,75,36,68,36,82,-40,89]);
    nightMark(ctx,poly,id,0,34,23);
   }else if(carnivalOutfits[id]){
    const [,,dark,,highlight]=outfitPalette(id,female,0);
    poly(dark,[-43,72,35,64,36,82,-42,89]);
    for(let k=-36;k<36;k+=12)poly(id==='ringmaster'?'#ebbd57':highlight,[k,70,k+7,69,k+8,87,k+2,91],2);
    poly(highlight,[-32,24,-20,9,7,6,-15,13]);
   }
   if(id==='varsity'){
    poly('#f7e1b9',[-44,81,-47,43,-39,19,-26,6,0,-4,22,3,38,20,42,50,37,84,0,90],4);
    for(const y of [62,76])poly(cloth,[-43,y,37,y-6,37,y+2,-43,y+8]);
   }
   if(costume&&!nightlife[id]){
    poly(costume[7],[-41,75,36,67,36,72,-41,81]);
    outfitMark(ctx,poly,id,-2,40,22);
   }
   if(set){
    poly(set.strap,[-40,35,-24,7,2,-1,24,10,39,34,32,63,-4,76,-36,63],4);
    poly(set.metal,[-34,50,0,65,34,49,32,57,0,71,-34,58]);
    if(set===biomeSets.dust){
     for(let x=-27;x<=27;x+=9)poly(set.metal,[x,54,x+6,56,x+2,73]);
    }else if(set===biomeSets.fox){
     poly('#fff4d6',[-33,19,0,51,32,20,19,42,0,60,-21,43]);
    }else if(set===biomeSets.sun){
     for(const y of [14,28,42])poly('#fff3cb',[-32,y,0,y+16,32,y,28,y+10,0,y+25,-28,y+10],2);
    }else if(set===biomeSets.abyss){
     for(const x of [-24,24])poly(set.gem,[x,17,x+4,29,x,47,x-4,29]);
    }
    biomeTrim(ctx,poly,set,0,35,23);
   }
   if(field){
    poly(shade,[-22,31,13,27,16,54,0,68,-19,57],3);
    poly(gold,[-12,51,0,34,10,49,0,43,-5,53,3,57,-3,59]);
   }
  }
 }else if(part==='side'){
  const y=female?211:189,b=female?424:415;
  const edge=female?[256,238,277,258,291,279,292,297,282,316,255,331,247,346,244,361,247,380,253,399]:
   [258,222,274,251,284,281,280,303,267,317,258,354,257,380];
  const backEdge=female?[160,b-11,165,391,176,372,180,354,175,332]:[156,b-11,160,388,169,364,164,336];
  poly(cloth,[151,269,153,y+34,170,y+7,187,y-7,218,y-9,239,y+3,...edge,260,b-6,238,b,190,b-4,...backEdge],6);
  if(female)ctx.clip();
  if(female&&id==='aerobic'){pulseSide(poly,skin);ctx.restore();return}
  poly(shade,[155,267,182,239,209,251,225,300,244,316,273,315,256,328,238,332,220,325,231,342,219,366,239,382,211,376,234,398,166,399,174,365,168,334]);
  poly(lit,[226,y+9,245,y+25,267,259,249,248,235,246]);
  poly(lit,[234,388,252,370,248,388,255,403,247,401]);
  poly(shade,[162,b-23,191,b-17,226,b-12,256,b-17,257,b-8,234,b-3,164,b-13]);
  poly(trim,[174,y+5,183,y-9,220,y-12,243,y+2,240,y+13,215,y+2,187,y+4],3);
  if(costume){
   const accent=costume[7];
   poly(ink,[170,b-36,253,b-27,253,b-10,165,b-17],3);
   poly(accent,[231,b-29,244,b-27,244,b-14,231,b-15]);
   poly(shade,[236,y+12,278,275,251,333,239,327,263,273]);
   poly(accent,[247,y+30,269,272,258,303,264,271]);
   if(nightlife[id]){
    const bottomLine=b-32,accentInk=nightlife[id][8],a=nightlife[id][7];
    if(id==='beach'||id==='mall'||id==='racer')nightMark(ctx,poly,id,242,282,23);
    if(female){
     poly(shade,[236,319,264,323,245,344,235,390,173,378,184,331]);
     poly(a,[204,312,252,326,277,311,255,333,216,325]);
     for(let x=189;x<=230;x+=18)poly(lit,[x,335,x+5,335,x+4,380,x-1,380]);
    }
    poly(accentInk,[171,bottomLine,253,bottomLine+6,253,bottomLine+13,168,bottomLine+9]);
   }else if(carnivalOutfits[id])carnivalTrim(ctx,poly,id,female,front,true);
   else if(id==='varsity'){
    poly('#ffedc9',[158,235,178,212,192,221,202,304,169,320]);
    for(const z of [268,284])poly(cloth,[158,z,208,z-5,208,z+4,160,z+9]);
    poly(lit,[175,b-62,210,b-76,205,b-68,176,b-54]);
   }else if(id==='metal'){
    for(let z=0;z<5;z++)poly(accent,[176+z*10,y,182+z*10,y-5,185+z*10,y+4,180+z*10,y+8]);
    poly('#b4233d',[175,320,194,306,187,335,199,331,182,362]);
   }else if(id==='alive'){
    poly('#831c29',[241,245,264,263,255,293,250,280,244,308]);
    for(let j=0;j<3;j++)poly(ink,[187,327+j*12,227,319+j*12,203,330+j*12]);
   }else if(id==='hallow'){
    poly('#352026',[166,319,202,323,202,377,169,374],4);
    poly(accent,[179,328,189,328,189,337,179,337]);
   }else if(id==='survivor'){
    poly('#4b2b25',[169,y+13,185,y,212,324,200,356],4);
    for(const z of [333,346,359]){
     poly(ink,[222,z,245,z-10,235,z+2,212,z+9]);
     poly(lit,[220,z+8,239,z,231,z+6]);
    }
    if(!female)for(let i=0;i<5;i++){
     const x=250+i*4,z=227+i*14;
     poly('#d19a52',[x-10,z,x+8,z-6,x+10,z+3,x-7,z+9],2);
    }
   }
   if(id==='watch'||id==='hunter'||id==='explorer')poly(ink,[166,337,195,341,199,387,166,383],3);
  }
  if(set){
   poly(set.strap,[169,y+12,209,y-5,241,y+8,278,270,230,309,161,281],4);
   poly(set.metal,[230,y+9,271,266,261,272,224,y+15]);
   poly(set.strap,[171,b-34,252,b-26,257,b-9,165,b-15],3);
   biomeTrim(ctx,poly,set,251,269,14);
  }
  if(camp){
   poly(female?'#c5a187':'#535e98',[186,335,182,367,187,393,183,398,176,367]);
  }
  if(ring){
   poly(trim,[209,268,281,268,288,282,218,282]);
   poly(trim,[218,288,288,288,288,294,219,294]);
  }
  if(field){
   poly(shade,[215,y-12,240,y-5,251,y+26,232,y+16],4);
   poly(shade,[252,267,278,265,281,302,268,310,253,302],3);
   poly(lit,[252,268,278,266,279,275,265,281,252,277]);
  }
 }else{
  // Sheet-space measurements for shoulder, chest, waist and hem.
  const [neck,hem,shoulder,bust,waist,hip]=front?
   (female?[316,580,126,98,65,89]:[293,566,158,113,91,99]):
   (female?[208,425,105,78,54,79]:[194,418,133,92,77,86]);
  ctx.translate(mid,neck);ctx.scale(1,(hem-neck)/260);
  const cut=front?(tank?47:field?43:24):10;
  const half=d=>{
   const end=(front?133:146)+reach*d*6,w=shoulder;
   return [...(tank?[female?66:77,5,female?68:79,38,bust-10,85,bust-2,103,bust,118]:
    [w-31,10,w-14,20,w-4,36,w,58,w+3,end-12,bust+6,end,bust,115]),
    ...(female
     ? [bust-5,130,waist+10,151,waist+2,169,waist,184,waist+4,201,hip-7,226,hip,250]
     : [bust-2,132,waist+3,169,waist,201,hip-2,229,hip,250]),
    hip-24,257];
  };
  const path=[-44,-4,-28,cut*.66,0,cut,28,cut*.66,44,-4,...half(1),0,260];
  const left=half(-1);
  for(let i=left.length-2;i>=0;i-=2)path.push(-left[i],left[i+1]);
  poly(cloth,path,female&&id==='aerobic'?0:6);
  ctx.clip();
  if(female&&id==='aerobic'){pulseBodice(ctx,poly,front,skin);ctx.restore();return}
  for(const d of [-1,1]){
   ctx.save();ctx.scale(d,1);
   const w=shoulder,end=(front?133:146)+reach*d*6;
   poly(shade,[bust,76,bust+6,132,hip+5,260,hip-29,250,hip-19,230,waist-29,219,waist-13,216,waist-22,188,waist-10,159,43,145,bust-33,144,bust-11,123]);
   poly(lit,[46,2,w-28,16,w-13,32,w-31,24,68,19,56,31]);
   poly(lit,[waist-26,180,waist-11,161,waist-16,182,waist-13,193]);
   poly(shade,[waist-6,201,waist-42,188,waist-26,199,waist-12,206]);
   if(!tank){
    poly(shade,[bust-4,113,w-30,49,w-29,76,w-19,100,w-2,87,w+5,end,bust+5,end]);
    poly(lit,[w-19,34,w-9,45,w-6,73,w-14,55]);
    poly(trim,[bust+3,end-14,w+4,end-26,w+5,end-11,bust+6,end],3);
    poly(seam,[bust+10,end-10,w-1,end-20,w-1,end-17,bust+10,end-7]);
   }else poly(trim,[60,0,71,0,bust+8,109,bust-3,120,bust-17,101,66,51],3);
   ctx.restore();
  }
  poly(shade,[-hip,234,-44,246,12,244,hip-20,227,hip,239,hip,261,-hip,262]);
  poly(cloth,[-hip,243,-37,251,23,248,hip,240,hip,250,12,256,-hip,251]);
  poly(lit,[-hip+12,245,-42,251,-28,254,-hip+12,249]);
  if(front){
   const y=female?130:111;
   poly(shade,[-bust+9,y-11,-58,y,-24,y+3,0,y-3,32,y+4,60,y,bust-9,y-12,67,y+8,24,y+13,-1,y+8,-46,y+13,-73,y+8]);
   poly(lit,[-74,67,-38,54,-50,63,-31,66,-64,70]);
  }else poly(shade,[-79,66,-30,84,0,81,53,74,31,86,0,91,-42,88]);
  // Broken highlights along the gathered fabric above the hem.
  poly(lit,[-waist+14,225,-32,229,-14,226,-30,233,-52,232]);
  poly(shade,[waist-6,212,30,225,54,214,44,210]);
  poly(lit,[waist-12,206,47,209,62,202]);
  if(ring)for(const y of [78,101])poly(trim,[-bust,y-4,0,y,bust,y-4,bust,y+1,0,y+6,-bust,y+1]);
  poly(trim,[-49,-6,-26,cut*.62,0,cut,26,cut*.62,49,-6,55,1,36,cut*.76,0,cut+12,-36,cut*.76,-55,1],3);
  if(field&&front){
   poly(shade,[-7,43,7,43,7,256,-7,256]);
   poly(lit,[-7,45,-4,45,-4,253,-7,253]);
   for(let y=62;y<245;y+=36)poly(gold,[-3,y,3,y,3,y+6,-3,y+6]);
   for(const d of [-1,1]){
    ctx.save();ctx.scale(d,1);
    poly(shade,[4,48,43,-8,66,5,51,58,30,39],4);
    poly(lit,[43,0,58,7,50,42,47,15]);
    poly(shade,[22,88,74,88,74,128,48,141,22,128],3);
    poly(cloth,[23,89,73,89,73,101,47,111,23,101],3);
    poly(gold,[45,99,51,99,51,105,45,105]);
    ctx.restore();
   }
  }else if(field)poly(shade,[-90,53,0,68,90,53,90,65,0,80,-90,65]);
  if(camp){
   campPrint(ctx,poly,female,front);
   for(const d of [-1,1]){
    ctx.save();ctx.scale(d,1);
    poly(female?'#fff1d2':'#c3c4d7',[5,cut+4,29,cut*.62+5,46,0,47,3,30,cut*.62+8,5,cut+7]);
    if(female){
     const end=(front?133:146)+reach*d*6;
     poly('#fff0d4',[bust+8,end-10,shoulder,end-20,shoulder,end-17,bust+8,end-7]);
    }else poly('#f0dfbc',[69,11,75,38,bust-10,103,bust-17,93,68,40]);
    ctx.restore();
   }
   poly('#9b213a',[hip-33,228,hip-11,228,hip-11,243,hip-33,243]);
   poly('#fff2d1',[hip-28,232,hip-17,232,hip-17,236,hip-28,236]);
  }
  if(costume)costumeTop(ctx,poly,id,female,front,bust,waist);
  if(set)biomeMantle(ctx,poly,set,female,front,bust,waist);
 }
 ctx.restore();
 if(id==='ringmaster'&&part==='body'&&!front){
  ctx.save();ctx.translate(mid,female?412:406);
  for(const d of [-1,1]){
   ctx.save();ctx.scale(d,1);
   const tip=61+d*reach*9;
   poly(shade,[0,-4,71,-4,tip+17,94,tip-7,118,11,70],4);
   poly(cloth,[4,-2,60,-2,tip+6,90,tip-8,106,17,66]);
   poly(gold,[9,19,tip-8,96,tip+6,85,tip-8,107,16,62]);
   poly(gold,[30,6,38,6,38,15,30,15],2);
   ctx.restore();
  }
  ctx.restore();
 }
 if(id==='ringmaster'&&part==='side'){
  const x=145+reach*11;
  poly(shade,[162,399,193,407,x+30,493,x,523],4);
  poly(gold,[164,410,x+5,506,x+25,486,x+4,516]);
 }
}
const hairStyles={none:'Bald',crop:'Crop',wild:'Tousled',bob:'Bob',tail:'Ponytail',curls:'Curls'};
const modelHair={
 female:{...hairStyles,waves:'Long waves',braids:'Twin braids',buns:'Double buns'},
 male:{...hairStyles,quiff:'Quiff',hawk:'Faux hawk',curtain:'Curtains'}
};
const hairColors={
 ebony:['Black','#15111f','#292534','#454058','#68637a'],
 chestnut:['Brown','#24121b','#50262a','#844337','#b96b46'],
 copper:['Copper','#38151c','#923322','#d86029','#ffa54b'],
 honey:['Blond','#482826','#a16634','#e2a448','#ffdf88'],
 silver:['Silver','#252239','#635f80','#aaaac4','#edeaff']
};
// Head-local drawing units. The caller supplies the same breathing, lean,
// vertical travel and facing transform as the source head.
function drawProfileHair(ctx,style,color,mid,female,side,front,motion,fitted=false){
 if(!Object.hasOwn(modelHair[female?'female':'male'],style)||style==='none')return;
 const [,ink,dark,base,light]=hairColors[Object.hasOwn(hairColors,color)?color:'ebony'];
 const top=front?(female?145:122):(female?60:45);
 ctx.save();ctx.translate(mid,top);ctx.scale(4,4);
 function shape(fill,points,outline=false){
  ctx.beginPath();
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  if(outline){ctx.lineJoin='round';ctx.lineWidth=1.3;ctx.strokeStyle=ink;ctx.stroke()}
 }
 // Tapered strands use the same local transform as the lock they belong to.
 const sheen={ebony:'#9994ae',chestnut:'#e09560',copper:'#ffd187',honey:'#fff1ba',silver:'#ffffff'}[color]||light;
 const rearView=!front&&!side;
 function strand(c,x,y,u,v,a,b,width=1){
  const n=Math.hypot(b-y,a-x)||1;
  shape(c,[x,y,u,v,a,b,u+(b-y)*width/n,v-(a-x)*width/n]);
 }
 function fringe(){
  strand(dark,-13,10,-9,5,-1,3,1.6);
  strand(light,-12,8,-7,3,-3,3,1.5);
  strand(sheen,-10,6,-7,4,-5,4);
  strand(light,1,4,5,2,11,6,1.6);
  strand(base,-3,9,1,6,4,6);
  strand(dark,9,5,12,7,14,10);
 }
 const bob=style==='bob',wild=style==='wild',tail=style==='tail';
 function pony(){
  ctx.save();ctx.translate(side?-12:0,10);
  ctx.rotate(motion*.085);
  if(!side)ctx.scale(1.18,1.22);
  if(side)ctx.transform(1,0,-.33,1,0,0);
  shape(dark,[-3,0,-8,4,-9,12,-6,23,-8,29,-3,27,1,23,3,16,2,8,4,3],true);
  shape(base,[-4,3,-7,8,-6,15,-3,21,-4,25,-1,21,0,14,-1,6]);
  shape(light,[-5,6,-6,10,-4,14,-3,9]);
  strand(base,-5,5,-8,12,-5,23,2);
  strand(light,-1,6,1,14,-2,22,1.5);
  strand(ink,-7,26,-3,22,-3,14);
  strand(sheen,-5,8,-5,11,-4,12);
  strand(base,-6,26,-3,25,0,21);
  shape(light,[-3,6,-1,10,-1,17,-3,23,-3,16,-5,13]);
  strand(dark,-6,12,-3,17,-5,22,1.6);
  ctx.restore();
 }
 if(tail&&side)pony();
 const edge=tail&&front?[-15,22,-13,23,-12,12,-7,7,0,9,7,7,12,12,13,23,15,20]:side?[-15,20,-12,24,-9,26,-6,17,-3,16,0,20,2,12,6,10,9,6,15,11]:
  front?[-15,22,-13,24,-12,15,-10,10,-5,12,4,8,10,10,13,18,13,24,15,20]:
  [-14,21,-12,25,-8,28,-8,26,-4,29,1,27,5,29,10,25,13,24,15,20];
 const cap=[-16,14,-14,7,-9,1,-3,-2,6,-2,12,2,16,8,16,14];
 for(let i=edge.length-2;i>=0;i-=2)cap.push(edge[i],edge[i+1]);
 shape(dark,cap,true);
 shape(base,[-14,11,-11,5,-5,1,3,-1,10,2,14,7,9,5,5,6,0,9,-6,10,-3,7,-11,10,-14,16]);
 // Shade the nape and temples beneath the outer locks.
 ctx.save();ctx.beginPath();
 for(let k=0;k<cap.length;k+=2)ctx.lineTo(cap[k],cap[k+1]);
 ctx.closePath();ctx.clip();

 if(rearView){
  for(const d of [-1,1]){
   ctx.save();ctx.scale(d,1);
   strand(base,1,5,5,12,3,21,3);
   strand(base,6,6,11,14,7,24,3);
   strand(base,10,7,15,13,12,21,2);
   strand(light,6,9,9,13,8,16);
   strand(ink,12,14,11,21,6,27,1.5);
   strand(ink,1,17,3,21,1,28);
   ctx.restore();
  }
 }else{
  strand(base,-14,11,-13,16,-10,21,1.6);
  strand(ink,-12,10,-10,15,-11,18);
 }
 ctx.restore();
 if(bob){
  if(!front){
   shape(dark,[-15,10,-17,23,-19+motion,32,-11,34,-5,32,0,34,...(side?[0,15,-4,10]:[12,33,18,32,15,10])],true);
   shape(base,[-14,8,-15,23,-17+motion,30,-12,29,-10,22,-10,31,-6,30,-4,16,-6,8]);
   if(!side)shape(base,[-6,7,-3,27,0,30,0,22,4,29,11,31,10,23,15,29,13,10,6,4]);
  }else for(const d of [-1,1]){
   ctx.save();ctx.scale(d,1);
   shape(dark,[12,6,16,10,17,24,19+d*motion,33,10,34,13,28,13,17],true);
   shape(base,[13,10,15,14,16,27,14,30,14,21]);
   ctx.restore();
  }
  if(front||side)shape(base,[-14,12,-10,3,5,0,11,6,7,12,2,16,3,11,-7,15,-4,11,-11,15,-14,20],true);
 }else if(wild){
  shape(base,[-15,16,-19,13,-15,9,-18,6,-12,5,-14,0,-7,1,-4,-5,0,-2,7,-6,6,-2,15,-3,12,1,19,4,15,6,17,12,10,9,5,15,5,10,-3,14,-2,10,-10,14,-8,10],true);
  shape(dark,[-14,10,-9,5,-12,5,-5,3,-7,7,1,4,-3,9,-8,9]);
 }else if(tail&&front){
  shape(dark,[-13,9,-9,2,-6,1,-10,7,-4,4,0,0,-2,6,7,1,11,5,6,4,0,8,-7,6]);
 }else if(tail&&!front){
  if(!side){
   for(const d of [-1,1]){
    ctx.save();ctx.scale(d,1);
    strand(light,2,9,9,5,13,9,1.5);
    strand(base,3,12,11,17,12,22,2);
    ctx.restore();
   }
   pony();
  }
  shape(dark,[-6,9,-4,16,0,20,3,16,4,9]);
  ctx.translate(side?-12:0,10);
  shape('#ba7839',[-4,-1,3,-1,4,2,-4,3],true);
  shape('#ffe18b',[-3,0,1,0,1,1,-3,1]);
  ctx.translate(side?12:0,-10);
 }
 // Additional styles share the scalp underpainting and hairline anchors.
 if(style==='waves'||style==='braids'||style==='buns'){
  const long=style==='waves';
  if(long&&!front){
   ctx.save();
   if(side)ctx.transform(1,0,-.15,1,0,0);
   shape(dark,[-15,9,-18,19,-16,26,-20,36,-17,46,-19,51,-12,49,-8,53,-1,49,...(side?[0,38,-3,27,-1,12]:[6,53,13,49,18,51,16,44,19,36,16,24,15,9])],true);
   for(const x of side?[-14,-8]:[-14,-7,0,7,13]){
    ctx.save();ctx.translate(x,11);ctx.transform(1,0,motion*.048,1,0,0);
    shape(base,[-2,0,2,3,3,12,0,19,3,27,0,37,0,29,-3,20,0,12]);
    shape(light,[-1,16,1,14,0,20,2,25,-1,23]);
    strand(light,-1,1,2,9,0,14,1.5);
    strand(ink,-1,17,-3,22,0,28);
    strand(light,1,25,2,29,0,34);
    strand(sheen,-1,17,-1,20,0,21);
    ctx.restore();
   }
   ctx.restore();
  }
  for(const sign of side?[1]:[-1,1]){
   if(fitted&&style==='buns')break;
   ctx.save();
   if(!side)ctx.scale(sign,1);
   if(style==='buns'){
    ctx.translate(side?-14:14,side?4:1);
    shape(dark,[-7,0,-5,-6,0,-8,6,-6,9,-1,8,5,3,8,-4,7,-7,4],true);
    shape(base,[-5,0,-2,-5,3,-6,7,-2,6,3,3,5,1,3,4,1,2,-2,-1,-2,-4,4]);
    shape(light,[-4,-2,0,-6,4,-4,0,-4]);
    strand(ink,-3,4,1,6,6,2,1.5);
    strand(light,6,-2,7,2,3,4,1.5);
    strand(base,-3,3,-2,-1,2,0,1.4);
    strand(sheen,-2,-4,0,-5,2,-5);
    shape(light,[-4,1,-2,-3,2,-4,1,-2,-2,-1]);
    shape('#e5af56',[-7,2,-2,7,-4,8,-8,4]);
   }else if(style==='braids'){
    ctx.translate(side?-11:16,side?21:23);
    if(side)ctx.transform(1,0,-.26,1,0,0);
    ctx.rotate(.07*motion*sign-.045);
    for(let j=0;j<6;j++){
     ctx.save();ctx.translate(j%2?1:-1,4*j);ctx.scale((j%2?-1:1)*(1-j*.065),1);
     shape(dark,[-4,-3,2,-2,4,2,1,6,-3,4,-5,1],true);
     shape(base,[-3,-2,2,0,3,3,-1,2,-3,0]);
     shape(light,[-3,-1,1,0,0,1,-3,0]);
     strand(ink,-3,1,0,3,3,3);
     strand(base,2,-1,4,1,3,3);
     strand(sheen,-3,-1,-1,0,0,1);
     ctx.restore();
    }
    shape(base,[-2,25,2,25,4,32,0,30,-3,32],true);
    shape('#f7c567',[-4,23,3,23,3,26,-3,26],true);
   }else if(front){
    ctx.rotate(-.027*motion*sign);
    shape(dark,[12,7,17,12,17,22,20,31,16,39,19,47,14,44,11,49,9,39,13,30,12,23],true);
    shape(base,[14,13,15,21,18,31,13,38,14,44,11,38,15,30]);
    shape(light,[14,23,17,29,16,32]);
    strand(base,15,16,18,22,17,28);
    strand(light,16,31,11,38,13,44,1.3);
    strand(ink,17,34,15,40,17,45);
   }
   ctx.restore();
  }
  if(front||side){
  shape(base,[-14,14,-14,7,-7,1,0,3,6,0,13,5,15,12,9,11,1,6,-5,12,-9,11,-13,18],true);
  shape(dark,[-11,10,-1,4,-4,9,-8,10,-12,14]);
  }else if(long){
   shape(base,[-14,12,-10,5,0,2,10,5,14,14,9,10,6,18,1,8,-3,16,-7,9,-12,17]);
   shape(light,[-10,7,-4,3,3,4,-4,5]);
  }else{
   for(const d of [-1,1]){
    ctx.save();ctx.scale(d,1);
    shape(base,[1,0,9,2,14,8,15,19,10,14,8,7,9,16,3,11]);
    shape(light,[3,3,8,5,11,10,6,6]);
    ctx.restore();
   }
  }
 }else if(style==='quiff'){
  shape(dark,[-15,13,-17,4,-12,-2,-3,-4,8,-7,16,-5,19,0,15,7,8,10,-2,7,-9,12,-11,18],true);
  shape(base,[-15,7,-10,0,0,-2,10,-5,16,-3,17,1,10,6,13,1,4,4,-4,4,-11,8]);
  shape(light,[-6,1,9,-5,14,-3,5,-2,1,1]);
 }else if(style==='hawk'){
  shape(dark,[-14,10,-8,4,side?-13:-7,-4,-3,-2,1,-9,6,-4,13,-7,10,-1,side?19:12,1,11,7,4,10,0,15,-6,9],true);
  shape(base,[-7,6,-5,0,-2,2,1,-6,4,2,10,-3,7,4,1,11]);
  shape(light,[-2,5,2,-3,2,3,5,2,0,8]);
  if(!front&&!side)shape(base,[-6,9,0,12,6,9,4,21,0,28,-5,20]);
 }else if(style==='curtain'){
  for(const d of [-1,1]){
   ctx.save();ctx.scale(d,1);
   if(side&&d===1)ctx.scale(.94,.64);
   if(!side&&!front)ctx.scale(1,1.22);
   shape(dark,[0,1,6,-3,13,0,17,7,15,20,11,13,12,18,5,13,0,6],true);
   shape(base,[1,3,5,-1,12,2,15,7,13,13,11,7,8,6,10,13,4,9]);
   shape(light,[3,3,6,1,10,3,7,3,5,6]);
   strand(dark,2,3,6,6,9,11,1.7);
   strand(light,9,3,13,6,14,12,1.6);
   strand(sheen,3,4,5,2,7,2);
   strand(base,12,8,15,11,15,16);
   ctx.restore();
  }
 }else if(style==='curls'){
  // Overlapping clumps form the silhouette. Open arcs alternate direction
  // and share shadow edges so the highlights read at phone scale.
  const rear=!front&&!side;
  const locks=[[-15,10,4],[-13,5,5],[-10,1,5],[-5,0,6],[1,-2,5],[7,0,6],[12,2,5],[15,7,4]];
  if(rear)locks.push([-14,16,4],[-10,21,5],[-4,23,4],[2,24,5],[8,21,5],[14,17,4],
   [-8,14,6],[-2,17,5],[5,14,6],[11,12,5]);
  if(side)locks.push([-15,15,4],[-12,20,4],[-9,13,5],[-3,12,4],[2,14,3]);
  if(front)locks.push([-14,15,3],[14,14,3],[-10,10,4],[10,10,4]);
  locks.push([-9,5,5],[-2,4,6],[5,5,5],[11,6,4],[-5,9,4],[2,10,5],[7,10,3]);
  for(const [i,[x,y,r]] of locks.entries()){
   ctx.save();ctx.translate(x,y);
   ctx.scale((i%2?-1:1)*r/6,r/6);
   ctx.rotate((i%5-2)*.26);
   shape(dark,[-6,0,-5,-4,-1,-6,4,-5,6,-1,5,3,1,6,-4,5,-6,2],i<8||y>17);
   shape(base,[-6,0,-4,-4,0,-5,4,-3,5,0,3,3,0,3,-2,1,1,1,2,-1,0,-2,-3,-1,-4,3]);
   shape(ink,[-3,1,-1,-1,1,-1,-1,0,0,3,4,3,2,5,-2,4]);
   if(i%3!==1)shape(light,[-5,-1,-3,-4,1,-5,3,-3,0,-3,-2,-2,-3,0]);
   if(i%3===1)shape(light,[1,0,3,-1,4,0,2,2]);
   strand(base,-5,0,-4,4,0,5,1.3);
   strand(light,1,-2,3,0,1,2,1.3);
   if(i%4===0)strand(sheen,-4,-2,-2,-4,1,-4,1.5);
   ctx.restore();
  }
  if(front||side){
   shape(dark,[4,10,7,12,6,16,3,17,5,14,3,12]);
   shape(base,[4,11,6,12,5,15]);
  }

 }
 if(style==='crop'){
  fringe();
  strand(base,-13,16,-12,11,-7,9,2);
  strand(dark,-8,8,-3,4,4,2);
  strand(light,-2,7,1,4,6,4);
  strand(base,5,7,9,6,12,10);
 }else if(wild){
  strand(dark,-14,4,-7,2,-6,-2,1.5);
  strand(light,-13,6,-7,3,-5,0,2);
  strand(sheen,-10,5,-8,3,-6,3);
  strand(dark,-6,10,1,5,4,-2,2);
  strand(light,0,8,5,3,11,0,2);
  strand(sheen,4,4,6,2,8,2);
  strand(dark,6,10,12,6,16,5,2);
  strand(base,0,10,4,8,6,5,1.6);
 }else if(bob){
  if(front||side){
   fringe();
   shape(light,[-10,9,-6,5,2,3,-1,6,-5,6]);
   strand(dark,0,5,4,6,5,11,1.6);
  }
  if(side){
   shape(dark,[-10,14,-9,21,-12,30,-8,26,-6,13]);
   shape(light,[-12,13,-10,18,-13,26,-12,20,-14,18]);
   strand(base,-6,14,-3,22,-6,30,2);
  }
  for(const d of side?[1]:[-1,1]){
   ctx.save();ctx.scale(d,1);
   const x=side?-13:14;
   strand(base,x,9,x+2,23,x,31,1.6);
   strand(light,x,13,x+1,17,x,21,1.3);
   if(rearView){
    strand(dark,2,2,7,14,6,30,2);
    strand(light,5,5,10,11,10,23,1.8);
    strand(sheen,8,11,9,14,9,17);
    strand(dark,11,17,12,25,15,31,1.6);
   }
   ctx.restore();
  }
 }else if(tail){
  if(!rearView){
   shape(light,[-13,8,-7,3,1,1,-2,3,-6,5]);
   strand(base,-14,14,-10,7,1,2,1.8);
   strand(light,-11,9,-7,4,2,1,1.5);
   strand(sheen,-8,6,-5,4,-3,4);
   strand(light,1,2,9,3,13,9,1.6);
   strand(dark,0,1,7,4,9,8);
  }
 }else if(style==='quiff'){
  strand(dark,-12,8,-5,1,9,-2,2);
  strand(light,-10,8,-3,3,9,0,1.7);
  strand(sheen,1,-2,7,-4,11,-4);
  strand(base,4,6,13,3,16,-1,2);
  strand(ink,-11,12,-5,7,2,7);
 }else if(style==='hawk'){
  strand(dark,-5,6,0,4,1,-4,1.6);
  strand(light,2,9,6,3,10,1,2);
  strand(sheen,1,3,2,0,2,-3);
  strand(base,-9,6,-6,5,-5,0,1.8);
  if(rearView){
   strand(light,-3,11,0,16,0,23,2);
   strand(dark,5,11,2,17,1,25,2);
  }
 }else if(style==='waves'||style==='braids'||style==='buns'){
  if(!rearView)fringe();
  strand(ink,-1,1,0,4,-1,6);
  strand(light,1,3,5,1,10,5,1.5);
  if(rearView&&style!=='waves'){
   for(const d of [-1,1]){
    ctx.save();ctx.scale(d,1);
    strand(base,1,6,3,15,12,20,2);
    strand(light,5,7,8,12,12,14);
    strand(ink,1,8,0,16,0,24);
    ctx.restore();
   }
  }
 }
 ctx.restore();
}
const bottomStyles={original:'Original',jeans:'Jeans',cargo:'Cargo pants',sport:'Sport shorts',cuffed:'Cuffed shorts',camp:'Camp shorts',thorn:'Briar trousers',tide:'Storm trousers',dust:'Ranger chaps',fox:'Foxfire leggings',sun:'Solar greaves',abyss:'Abyss leggings'};
const bottomColors={denim:['Denim','#10192d','#203659','#345886','#668fb7'],...shirtColors};
function lowerOutfit(ctx,mid,female,front,side,id,color,sway=0){
 const camp=id==='camp',costume=outfitCollection[id],set=camp||costume?null:biomeSets[id];
 const [,ink,shade,fabric,lit]=camp?(female?['Cherry','#391324','#971c32','#db3342','#ff7364']:['Washed denim','#151929','#35506c','#6187a1','#aac3c7']):costume?outfitPalette(id,female,1):set?.bottom||bottomColors[Object.hasOwn(bottomColors,color)?color:'denim'];
 const cargo=id==='cargo'||id==='hunter'||id==='explorer',sport=id==='sport'||(camp&&female),short=id==='beach'||(id==='aerobic'&&!female)||(female&&['miami','vixen'].includes(id))||(female&&['metal','varsity','survivor'].includes(id))||camp||sport||id==='cuffed'||(id==='explorer'&&female);
 const top=side?467:front?(female?604:632):(female?465:487);
 const knee=front?782:side?610:618;
 const hem=short?top+Math.round((knee-top)*(nightlife[id]?(female ? .43:.55):id==='varsity' ? .47:id==='metal' ? .42:id==='survivor' ? .5:camp?(female ? .41:.54):sport?(female ? .39:.53):.77)):front?945:765;
 const width=side?(female?111:115):front?(female?101:110):(female?90:94);
 const belt=front?(female?556:539):(female?394:382);
 const poly=(fill,p,line=0)=>{
  ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
  ctx.closePath();ctx.fillStyle=fill;
  ctx.fill();if(line){ctx.strokeStyle=ink;ctx.lineJoin='round';ctx.lineWidth=line;ctx.stroke()}
 };
 const trim=camp?(female?'#fff1d4':'#e4d7b1'):sport?'#f6daa0':lit;
 function waist(){
  ctx.save();ctx.translate(side?151:mid,belt);
  const h=top-belt;
  for(const d of side?[1]:[-1,1]){
   ctx.save();ctx.scale(d,1);
   const w=width,a=side?(female?21:15):-3,b=side?w-9:w-(female?19:20);
   const seat=side?(female?-2:1):a;
   const outline=[a,0,b,0,b+5,14,w-2,h*.58,w+2,h-10,w,h+8,
    seat+7,h+8,seat,h-10,seat+3,h*.52,a,12];
   if(female&&id==='aerobic'){
    poly('#512480',outline);
    ctx.save();ctx.clip();
    const center=side?52:-3;
    // Carry the hip piping across the waist and moving leg seam.
    poly('#ff358b',[-4,0,w,0,w,21,center,h+18,-4,side?26:h+18]);
    poly('#a41056',[-4,5,w,4,w,18,center,h,-4,side?22:h]);
    poly('#ff358b',[-4,0,w,0,w,13,center,h-12,-4,side?15:h-12]);
    poly('#63fff1',[center,h+1,w,17,w,25,center,h+10,0,side?30:h+10,0,side?22:h+1]);
    poly('#311954',[w,27,w,h+10,w-15,h+10,w-19,39]);
    poly(ink,[b,0,b+5,14,w-2,h*.58,w+2,h-10,w,h+8,w-4,h+8,w-3,h-11,w-6,h*.58,b-5,0]);
    ctx.restore();
    poly('#512480',[side?10:6,h+4,w-7,h+4,w-9,h+18,side?10:6,h+14]);
    ctx.restore();continue;
   }
   poly(fabric,outline,5);
   // Blend into the thigh without a rigid horizontal band across the hips.
   poly(fabric,[seat+1,h-4,w-1,h-4,w-2,h+11,seat+8,h+11]);
   if(!side){
    poly(shade,[w-4,h-18,w-1,h-9,w-2,h+13,w-10,h+18,w-6,h]);
    if(female)poly(lit,[w-15,31,w-7,42,w-8,h-7,w-13,h-13]);
   }
   poly(shade,[a+2,4,b-2,4,b,16,a+1,16]);
   poly(trim,[b-22,4,b-14,4,b-12,18,b-19,18]);
   if(!sport){
    poly(shade,[b-5,21,w-3,h-15,w-2,h+2,w-19,h-3,w-30,38]);
    if(front||side)poly(lit,[b-5,21,b-20,35,b-38,39,b-20,41,b-4,26]);
    else {
     // A shallow rear yoke and angled patch pockets follow the seat.
     poly(shade,[0,16,b,15,b+3,22,0,34]);
     poly(lit,[0,29,b,18,b,21,0,32]);
     const x=female?17:20,y=female?35:40;
     poly(shade,[x,y,w-16,y-7,w-13,h-9,x+26,h+2,x+2,h-5],3);
     poly(fabric,[x+3,y+4,w-19,y-3,w-17,h-13,x+26,h-3,x+6,h-9]);
     poly(lit,[x+4,y+6,w-18,y-1,w-18,y+2,x+4,y+9]);
     poly(lit,[x+6,h-18,x+25,h-12,w-19,h-22,x+25,h-8]);
    }
   }
   if(side){
    poly(shade,[seat+4,h-12,seat+13,34,seat+26,25,seat+18,44,seat+19,h-12,38,h+4,seat+10,h+3]);
    poly(lit,[seat+12,37,seat+24,23,seat+41,21,seat+25,29]);
    poly(shade,[55,18,61,18,54,h+5,49,h+5]);
    poly(lit,[60,18,63,18,57,h+5,54,h+5]);
   }else if(!sport){
    poly('#dfae65',[b-12,21,b-7,21,b-7,26,b-12,26]);
   }
   if(sport){
    const x=w-16;
    poly(trim,[b-11,17,b-5,17,x+5,h+12,x-2,h+12]);
    poly(shade,[a+4,19,b-12,19,b-11,23,a+4,23]);
   }
   ctx.restore();
  }
  if(female&&id==='aerobic'){
   if(!side){
    poly('#ff358b',[-34,h-28,0,h-38,34,h-28,0,h+5]);
    poly('#a41056',[-38,h-19,0,h-1,38,h-19,0,h+12]);
    poly('#63fff1',[-39,h-16,0,h+3,39,h-16,0,h+14]);
   }
   ctx.restore();return;
  }
  if(!side&&!front)poly(shade,[-3,14,3,14,3,h+2,0,h+6,-3,h+2]);
  if(front){
   poly(shade,[-4,15,5,15,5,h-4,0,h+4,-4,h-4]);
   poly('#eac17c',[-5,6,5,6,5,14,-5,14]);
   if(sport)poly(trim,[-2,14,-15,34,-8,35,0,19,9,40,14,37,3,14]);
  }
  if(female&&(id==='goth'||id==='nocturne'))nightSkirt(ctx,poly,id,width,side,h,sway);
  if(female&&['oracle','fool'].includes(id))carnivalSkirt(ctx,poly,id,width,side,h,sway);
  if(female&&id==='varsity'){
   // The pleated shell follows the hips above a pair of fitted shorts.
   const a=side?-18:-width-17,b=side?130:width+17,end=hem-belt+8;
   poly(shade,[a+20,6,b-20,6,b,end,a,end],5);
   const step=(b-a)/(side?5:8);
   for(let j=0;j<(side?5:8);j++){
    const x=a+j*step,u=(a+b)/2+(x-(a+b)/2)*.78;
    poly(fabric,[u,8,u+step*.63,8,x+step-5,end,x,end]);
    poly(lit,[u,16,x+6,end-8,x+2,end-8]);
   }
   for(const [y,c] of [[end-23,'#fff1bf'],[end-13,'#dc3654']])poly(c,[a+4,y,b-4,y,b-3,y+6,a+3,y+6]);
   poly(ink,[a+21,5,b-21,5,b-18,24,a+18,24]);
   if(front)poly('#f4c965',[-15,6,15,6,15,22,-15,22],3);
  }
  ctx.restore();
 }
 // Draw the same garment through the thigh and shin transforms, with a
 // narrow overlap at their shared knee. Keep the source foot below the cuff.
 function leg(sign,lower=false){
  if(female&&(id==='metal'||id==='vixen')){
   // Use the same thigh and shin transforms as the base sprite. Draw the
   // mesh only over existing pixels, before the shorts and boots.
   ctx.save();ctx.translate(side?151:mid,0);ctx.scale(sign,1);
   ctx.globalCompositeOperation='source-atop';
   const y=lower?knee:hem-2,stop=lower?(front?955:773):knee;
   ctx.beginPath();ctx.rect(0,y,side?120:width+6,stop-y);ctx.clip();
   ctx.fillStyle='#1b0c2955';ctx.fillRect(0,y,125,stop-y);
   ctx.strokeStyle='#190e28be';ctx.lineWidth=2.8;ctx.beginPath();
   for(let i=-7;i<=12;i++){
    const v=knee+i*22;
    ctx.moveTo(0,v);ctx.lineTo(125,v+146);
    ctx.moveTo(0,v);ctx.lineTo(125,v-146);
   }
   ctx.stroke();
   if(lower)poly(ink,[0,stop-11,123,stop-11,123,stop,0,stop]);
   ctx.restore();
  }
  if(short&&lower)return;
  ctx.save();ctx.translate(side?151:mid,0);ctx.scale(sign,1);
  ctx.beginPath();ctx.rect(-45,lower?knee-2:top-8,215,lower?hem-knee+9:knee-top+10);ctx.clip();
  const w=width;
  const [ki,ko,ci,co,ai,ao]=side?
   (female?[25,92,6,77,17,69]:[20,102,1,85,14,74]):
   front?(female?[28,87,34,105,54,101]:[34,103,35,118,58,112]):
   (female?[10,69,15,83,26,72]:[17,86,22,99,38,90]);
  const room=cargo?(female?3:5):0;
  const l=short?(side?(sport?11:17):sport?6:13):ai-room;
  const r=short?w-(side?7:female?(sport?1:7):(sport?0:4)):ao+room;
  const start=side?1:-1;
  const outside=short?[w+1,top+17,r,hem]:[w+room,top+22,w-3+room,top+55,ko+room+2,knee-33,ko+room,knee-13,ko+room+3,knee+12,co+room,knee+54,co+room-2,knee+79,r-3,hem-23,r,hem];
  const inside=short?[start+2,top+30]:[l+2,hem-24,ci-room,knee+57,ki-room,knee+6,ki-room-4,knee-22,side?13:7,top+59];
  poly(fabric,[start,top-13,w,top-13,...outside,l,hem,...inside,start,top+26],5);
  ctx.clip();
  poly(shade,[start-4,top,13,top+31,10,top+48,...(short?[21,hem]:[ki+9,knee-23,ki+33,knee-16,ki+11,knee+7,ci+17,knee+51,l+11,hem]),-42,hem,-42,top]);
  poly(lit,[w-21,top+5,w-9,top+18,w-14,top+42,w-26,top+58,w-20,top+24]);
  // Keep the highlight on the outside of the thigh, away from the inseam.
  if(!front&&!side){
   poly(shade,[0,top+4,18,top+15,w*.52,top+19,w-7,top+10,w-22,top+21,w*.43,top+25,10,top+20]);
   poly(lit,[w-18,top+23,w-9,top+18,w-16,top+48,w-26,top+58]);
  }
  if(side){
   poly(shade,[2,top+2,26,top+14,52,top+12,39,top+21,9,top+20]);
   poly(lit,[54,top,58,top,53,top+52,50,top+49]);
  }
  if(sport){
   poly(shade,[w-8,top+15,w-7,top+38,r-2,hem,r-32,hem,w-25,top+34]);
   poly(trim,[w-20,top-6,w-12,top-6,r-10,hem,r-19,hem]);
  }else{
   poly(shade,[w-1,top+17,w-23,top+35,w-5,top+32,w-10,top+43,w+5,top+56]);
   const sx=side?52:w-9,ex=side?51:short?r-9:ko+room-7;
   const ey=short?hem-15:knee;
   poly(shade,[sx-3,top,sx+3,top,ex+3,ey,ex-3,ey]);
   for(let y=top+3;y<ey-6;y+=13){
    const x=sx+(ex-sx)*(y-top)/(ey-top);
    poly(lit,[x,y,x+2,y,x+2,y+7,x,y+7]);
   }
   if(cargo){
    const x=side?21:w-55,y=top+46;
    poly(shade,[x,y,x+54,y,x+54,y+57,x+6,y+61],4);
    poly(fabric,[x,y,x+54,y,x+54,y+16,x+25,y+24,x,y+17],3);
    poly(lit,[x+8,y+26,x+12,y+29,x+15,y+52,x+10,y+54]);
    poly(fabric,[x+17,y+29,x+42,y+23,x+45,y+51,x+20,y+55]);
    poly('#dbb576',[x+22,y+11,x+29,y+11,x+29,y+17,x+22,y+17]);
   }
  }
  if(!short){
   poly(shade,[ko-11,knee,co-9,knee+51,r-11,hem-10,r-6,hem-10,co-4,knee+51,ko-6,knee]);
   poly(lit,[ki+15,knee+18,ko-18,knee+8,ki+24,knee+22]);
   poly(shade,[ko+room,knee-32,ko-32,knee-11,ko,knee-16,ko-17,knee+8,co+room,knee+55,co+room+10,knee-14]);
   poly(lit,[ki+11,knee-8,ko-19,knee-16,ki+24,knee-2]);
   poly(lit,[co-13,knee+31,co-6,knee+51,r-13,hem-20,r-20,hem-24]);
   poly(shade,[l,hem-39,r-10,hem-25,l+17,hem-24,l+26,hem-16,l,hem-14]);
  }
  if(set){
   const x=side?53:w-(female?29:35),y=top+(female?52:48);
   const [,,deep,mid,bright]=set.shirt;
   poly(deep,[0,y-16,w,y-26,w,y-9,0,y+2],3);
   poly(set.metal,[0,y-12,w,y-22,w,y-18,0,y-8]);
   poly(mid,[x-20,y-21,x+21,y-26,x+20,y+29,x,y+43,x-19,y+29],3);
   poly(bright,[x-16,y+19,x,y+32,x+16,y+18,x,y+38]);
   biomeTrim(ctx,poly,set,x,y,15);
   const k=(ki+ko)/2;
   if(set===biomeSets.dust){
    for(let i=0;i<3;i++){
     const dx=k-21+i*16;
     poly(set.metal,[dx,knee-45,dx+7,knee-51,dx+12,knee-45,dx+6,knee-38]);
    }
   }else if(set===biomeSets.fox){
    for(const y of [knee-51,knee-35]){
     poly(set.metal,[ki,y-5,k,y+5,ko,y-6,ko,y+1,k,y+13,ki,y+2]);
     poly(mid,[ki,y,k,y+8,ko,y,k,y+11]);
    }
   }else if(set===biomeSets.sun){
    poly(set.strap,[ki,knee-66,k,knee-48,ko,knee-66,ko,knee-34,k,knee-20,ki,knee-34],3);
    for(let j=-1;j<2;j++){
     const u=k+j*17;
     poly(set.metal,[u-6,knee-53,u+6,knee-53,u+5,knee-35,u,knee-28,u-5,knee-35]);
    }
   }else if(set===biomeSets.abyss){
    for(let j=0;j<3;j++){
     const u=k-22+j*22;
     poly(mid,[u-11,knee-56,u+11,knee-56,u+10,knee-37,u,knee-24,u-10,knee-37],3);
     poly(set.metal,[u-7,knee-44,u,knee-36,u+7,knee-44,u,knee-30]);
    }
   }else if(set===biomeSets.tide){
    for(const y of [knee-58,knee-44]){
     poly(mid,[ki,y,k,y+7,ko,y-6,ko,y+1,k,y+15,ki,y+7]);
     poly(bright,[ki,y,k,y+7,ko,y-6,k,y+10]);
    }
   }else{
    for(const d of [-1,1])poly(bright,[k,knee-28,k+d*21,knee-54,k+d*18,knee-39,k,knee-22]);
   }
   poly(deep,[ki+2,knee-26,ko-1,knee-25,ko-6,knee+18,k,knee+31,ki+7,knee+17],4);
   poly(mid,[ki+6,knee-19,ko-6,knee-20,k,knee+22]);
   poly(set.metal,[ki+6,knee-17,k,knee-8,ko-5,knee-17,k,knee-2]);
   for(const dy of [42,65])poly(set.strap,[ci,knee+dy,co,knee+dy-10,co,knee+dy,ci,knee+dy+10],2);
  }
  if(camp){
   if(female){
    poly('#fff0d6',[w-18,top,w-10,top,r-7,hem-19,r-16,hem-4,r-37,hem-2,r-20,hem-15]);
    poly('#ff8172',[l+12,hem-21,l+22,hem-28,r-28,hem-22,l+18,hem-18]);
   }else{
    poly(shade,[w-20,top+3,w-11,top+2,r-10,hem-14,r-20,hem-14]);
    for(let z=0;z<4;z++)poly('#e1d9bc',[r-17,top+10+z*12,r-14,top+10+z*12,r-14,top+16+z*12,r-17,top+16+z*12]);
    poly(lit,[l+20,top+26,r-18,top+14,r-33,top+27,r-20,top+29,l+17,top+41]);
    for(let u=l+8;u<r-9;u+=12)poly(trim,[u,hem-20,u+7,hem-20,u+7,hem-17,u,hem-17]);
    poly('#b02d39',[r-24,top+6,r-10,top+6,r-10,top+19,r-24,top+19]);
   }
  }
  if(costume)costumeLeg(ctx,poly,id,female,side,w,top,knee,hem,ki,ko,l,r,front?sign:-sign);
  if(short&&!sport)poly(shade,[l+8,hem-35,r-26,hem-23,r-6,hem-32,r,hem-13,l,hem-14]);
  poly(camp?(female?'#fcdfbb':lit):id==='cuffed'?lit:shade,[l-4,hem-15,r+5,hem-15,r+5,hem,l-4,hem],3);
  poly(trim,[l+2,hem-12,r-2,hem-12,r-2,hem-8,l+2,hem-8]);
  if(id==='survivor'&&female&&(side||sign===(front?-1:1))){
   poly(ink,[l+8,hem-4,l+25,hem-28,l+24,hem-17,l+43,hem-36,l+32,hem-12,l+37,hem-16,l+33,hem]);
   for(let j=0;j<3;j++){
    const x=l+12+j*8;
    poly('#e3bd83',[x,hem-12,x+6,hem-15,x+4,hem-3,x+2,hem-8]);
   }
  }
  ctx.restore();
 }
 return {top,knee,hem,waist,leg};
}
const faceShapes={classic:'Original',round:'Round',square:'Square',heart:'Heart',long:'Long'};
// Cache only the current cut of each source sheet. Reuse the existing pose
// transforms for the face, so the hairline and eyes never drift mid-stride.
const faceSheets=new WeakMap();
function faceOffsets(face,female){
 return {
  round:female?[6,8,6,-6]:[5,7,5,-6],
  square:female?[1,7,12,1]:[1,6,11,0],
  heart:female?[2,-4,-7,2]:[2,-4,-8,2],
  long:female?[-3,-3,1,9]:[-4,-4,0,10]
 }[face]||[0,0,0,0];
}
const makeupStyles={none:'No makeup',catEye:'Cat eyes',smoky:'Smoky eye',roseGold:'Rose gold',siren:'Siren',violet:'Violet stars',gothic:'Gothic'};
const lipColors={
 match:['Match look',null,'#54214c','#dc375f','#ffbd7a'],
 nude:['Soft nude','#733e38','#994e48','#c57665','#ffb290'],
 rose:['Dusty rose','#611d39','#a73355','#dd547b','#ffb1ae'],
 ruby:['Ruby red','#540e27','#95152b','#de223b','#ff8b77'],
 berry:['Blackberry','#2d0d27','#5a173e','#922555','#ee789b'],
 noir:['Midnight','#100d1e','#21142f','#412142','#a56a96']
};
// Shadow, pigment, reflected light, cheek tint and default lip shade.
const makeupTones={
 catEye:['#632936','#bc6a4d','#ffda93','#cf4052','ruby'],
 smoky:['#221631','#55466f','#b3b2df','#943350','nude'],
 roseGold:['#a93c49','#f27e73','#ffe089','#fc5b6a','rose'],
 siren:['#123349','#159b9a','#86ffe2','#a74d52','berry'],
 violet:['#442067','#9d56cc','#ffd1ff','#d95d9e','rose'],
 gothic:['#34132e','#a3153d','#ff5566','#782944','noir']
};
function drawMakeup(ctx,mid,side,face,style,lip){
 if(!Object.hasOwn(makeupTones,style))return;
 const [deep,pigment,glint,blush,shade]=makeupTones[style];
 const [,line,rim,paint,shine]=lipColors[lip!=='match'&&Object.hasOwn(lipColors,lip)?lip:shade];
 const cat=style==='catEye',soft=style==='roseGold',smoke=style==='smoky',goth=style==='gothic';
 const ink=soft?'#4b1927':'#110e22';
 function shape(c,pts){
  ctx.beginPath();
  for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
  ctx.closePath();ctx.fillStyle=c;ctx.fill();
 }
 function star(x,y,r){
  shape(glint,[x,y-r,x+2,y-2,x+r,y,x+2,y+2,x,y+r,x-2,y+2,x-r,y,x-2,y-2]);
 }
 ctx.save();ctx.translate(mid,0);
 // Keep pigments inside the sprite, even at antialiased profile edges.
 ctx.globalCompositeOperation='source-atop';
 // Paint from the inner corner out, reversing the axis for the profile.
 for(const d of side?[1]:[-1,1]){
  ctx.save();
  ctx.translate(side?41:24*d,side?133:231);
  ctx.scale(side?-.8:d,side ? .84:1);
  shape(blush+(soft?'57':'2d'),[-6,18,4,14,14,11,21,13,20,18,13,22,2,24,-5,22]);
  shape(blush+'3d',[0,18,13,14,18,15,12,19,4,21]);
  shape(deep+(smoke?'cb':'85'),[-15,-3,-11,-12,1,-15,14,-13,22,-8,14,5,5,1]);
  shape(pigment,[-12,-6,-6,-11,9,-12,18,-8,11,-2,4,-6]);
  shape(glint,[-9,-7,-3,-10,6,-10,1,-7]);
  if(smoke||goth){
   shape(deep+'aa',[-9,8,6,8,18,-1,14,9,8,13,-6,11]);
   shape(ink,[2,8,11,5,15,0,12,7,6,10]);
  }
  const wing=cat?26:soft?16:22;
  shape(ink,[-15,2,-12,-5,-4,-7,8,-7,13,-5,wing,cat?-17:-10,15,1,8,3,6,-1,-7,-2]);
  shape(ink,[6,-3,11,-11,11,-4,17,-10,14,-1]);
  shape(glint,[-15,2,-11,1,-12,5,-16,5]);
  if(cat){
   shape(ink,[6,8,22,0,13,8]);
   shape(glint,[12,-5,23,-13,19,-8]);
  }
  if(style==='siren'){
   shape(pigment,[-8,8,5,8,24,0,12,10,-3,12]);
   shape(glint,[0,9,12,6,6,10]);
  }
  if(style==='violet'){star(14,15,6);star(6,21,3)}
  if(soft)for(const [x,y] of [[1,17],[9,19],[15,15]])shape(deep,[x,y,x+3,y,x+3,y+3,x,y+3]);
  if(goth)shape(ink,[4,10,12,8,8,23]);
  ctx.restore();
 }
 // The lip line lies just below the first jaw landmark in front and
 // just above the jaw in profile. Apply its share of the face morph.
 const [upper,lower,,length]=faceOffsets(face,true);
 if(side){
  ctx.translate(51+(upper+lower)*.18,166+Math.round(length*.75)*.2);
  shape(rim,[-15,0,-7,-4,0,-6,3,-2,1,0,2,4,-5,6]);
  shape(paint,[-11,1,1,1,-2,5,-6,5]);
  shape(line,[-15,-1,2,-1,1,1,-10,1]);
  shape(shine,[-7,2,-1,2,-3,4,-7,4]);
 }else{
  ctx.translate(1,271+length*.07);
  shape(rim,[-17,0,-7,-6,0,-4,6,-6,17,0,9,6,0,8,-10,5]);
  shape(paint,[-13,1,13,1,6,6,-6,6]);
  shape(line,[-17,-1,-4,-1,0,0,6,-1,17,-1,9,2,-10,2]);
  shape(shine,[-7,3,3,3,0,5,-6,5]);
 }
 ctx.restore();
}
const beardStyles={none:'Clean-shaven',stubble:'Stubble',mustache:'Mustache',handlebar:'Handlebar',goatee:'Goatee',boxed:'Short boxed',full:'Full beard'};
const fullFaceMasks=new Set(['hallow','harlequin','fool']);

// Sheet-space jaw coordinates follow the same landmarks as profileFace.
// The rear view exposes only the nape, with no hair projected onto it.
function drawFacialHair(ctx,mid,side,face,style,color){
 if(style==='none'||!Object.hasOwn(beardStyles,style))return;
 const [,ink,shadow,base,light]=hairColors[Object.hasOwn(hairColors,color)?color:'ebony'];
 const full=style==='full',boxed=style==='boxed',stubble=style==='stubble';
 const [upper,lower,tip,length]=faceOffsets(face,false);
 const jaw=side?156:263,chin=side?180:288,cheek=side?132:217;
 const extension=side?Math.round(length*.75):length;
 const knots=[[cheek,0,0],[jaw-11,upper,0],[jaw,lower,extension*.24],[chin-6,tip,extension]];
 function path(points){
  ctx.beginPath();
  for(let i=0;i<points.length;i+=2){
   let x=points[i],y=points[i+1];
   for(let j=1;j<knots.length;j++){
    const [a,u,v]=knots[j-1],[b,w,h]=knots[j];
    if(y>b&&j<knots.length-1)continue;
    const t=Math.min(1,Math.max(0,(y-a)/(b-a)));
    const spread=u+(w-u)*t;
    if(side)x+=Math.max(0,x-2)/82*spread*(face==='square' ? .6 : .65);
    else x+=Math.sign(x)*Math.max(0,Math.abs(x)-16)/68*spread*1.64;
    y+=v+(h-v)*t;
    break;
   }
   ctx.lineTo(x,y);
  }
 }
 function fill(c,points,width=0){
  path(points);ctx.closePath();ctx.fillStyle=c;ctx.fill();
  if(width){ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke()}
 }
 function strand(c,width,...points){path(points);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()}
 ctx.save();ctx.translate(mid,0);ctx.lineJoin='round';
 if(side){
  if(stubble||boxed||full){
   ctx.save();
   if(stubble)ctx.globalAlpha=.44;
   fill(shadow,[5,123,12,124,15,139,24,150,37,158,51,159,58,157,58,168,54,176,
    ...(full?[55,187,48,199,45,195,40,201,27,188,25,192,12,172,7,164]:[49,180,34,180,14,169,5,158]),1,142],stubble?0:3);
   ctx.clip();
   fill(base,[9,128,22,152,50,165,59,160,52,179,48,171,42,187,33,171,35,179,18,163]);
   for(let i=0;i<8;i++){
    const x=8+i*6,y=143+Math.min(19,i*5);
    strand(i%2?ink:light,stubble?2:3,x,y,x+3,y+(stubble?4:9));
    if(full)strand(i%2?base:ink,3,x+1,y+12,x+6,y+25);
   }
   ctx.restore();
  }
  if(style==='goatee'){
   fill(shadow,[39,153,46,151,47,160,56,160,59,168,54,184,47,192,36,182,29,175,39,170],3);
   fill(base,[41,162,52,166,49,182,45,176,42,181]);
   strand(light,3,48,165,49,173);
  }
  if(!stubble){
   if(full)fill(shadow,[62,145,50,143,29,153,25,165,47,153,64,155],3);
   fill(shadow,[59,144,64,148,65,153,55,152,46,151,35,158,39,150,50,145],2.5);
   fill(base,[59,145,62,150,53,148,41,153,49,146]);
   strand(light,2,54,146,60,148);
   if(style==='handlebar'){
    fill(shadow,[47,148,36,154,29,153,27,146,24,150,25,158,33,163,42,160,50,151],2);
    strand(base,3,29,155,34,158,44,153);
   }
  }else strand(shadow,3,43,150,53,147,59,148);
 }else{
  for(const d of [-1,1]){
   ctx.save();ctx.scale(d,1);
   if(full||boxed||stubble){
    ctx.save();if(stubble)ctx.globalAlpha=.42;
    fill(shadow,[0,270,12,268,24,260,36,244,46,218,51,210,48,246,42,262,
     ...(full?[39,283,33,279,28,296,24,291,14,304,10,301,0,308]:[31,275,17,287,0,290])],stubble?0:3);
    ctx.clip();
    fill(base,[0,273,19,267,35,251,43,231,40,257,34,264,33,259,25,278,23,274,9,289,0,284]);
    for(let i=0;i<8;i++){
     const x=4+i*6,y=273-Math.round(x*x*.019);
     strand(i%2?ink:light,stubble?2:3,x,y,x-3,y+(stubble?4:8));
     if(full)strand(i%2?base:ink,3,x,y+12,x-5,y+24);
    }
    ctx.restore();
   }
   if(style==='goatee'){
    fill(shadow,[0,269,12,268,17,256,23,253,21,277,12,290,0,298],3);
    fill(base,[0,275,15,266,11,282,5,280,0,291]);
    strand(light,3,11,272,7,280);
   }
   if(stubble){
    ctx.globalAlpha=.55;
    fill(shadow,[0,246,10,245,19,248,25,256,9,252,0,252]);
    for(let x=3;x<22;x+=5)strand(ink,2,x,247+x*.18,x+2,251+x*.18);
   }else{
    if(full){
     fill(shadow,[0,246,16,242,33,251,39,259,32,271,21,258,0,253],3);
     fill(base,[6,246,13,244,28,250,34,264,23,253]);
    }
    fill(shadow,[0,248,6,244,16,245,24,251,29,260,16,255,6,253,0,251],2.5);
    fill(base,[2,249,7,245,15,247,23,254,13,250,8,251]);
    strand(light,2,6,247,13,248,17,251);
    if(style==='handlebar'){
     fill(shadow,[17,249,26,253,32,252,36,244,39,249,37,257,30,263,21,260,13,253],2);
     strand(base,3,19,254,27,258,34,254);
    }
   }
   ctx.restore();
  }
  if(full||boxed||style==='goatee'){
   fill(base,[-9,263,9,263,6,275,0,full?296:281,-6,275]);
   strand(light,2,-4,267,0,275);
  }
 }
 ctx.restore();
}
function profileFace(img,face,female,front,side){
 if(face==='classic'||!Object.hasOwn(faceShapes,face))return img;
 const key=face+':'+female+':'+front+':'+side;
 const cached=faceSheets.get(img);
 if(cached?.key===key)return cached.sheet;
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
 if(!w||!h)return img;
 const sheet=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
 sheet.width=w;sheet.height=h;
 const pen=sheet.getContext('2d');
 pen.drawImage(img,0,0);
 const mid=front?(female?956:374):side?(female?1108:221):(female?1550:665);
 const cheek=front?(female?239:217):side?(female?145:132):(female?114:97);
 const jaw=front?(female?279:263):side?(female?168:156):(female?151:135);
 const chin=front?(female?302:288):side?(female?192:180):(female?172:152);
 const end=chin+(front?16:14);
 // Width changes at the cheek, jaw and chin, followed by chin length.
 const [upper,lower,tip,length]=faceOffsets(face,female);
 const extension=side?Math.round(length*.75):front?length:0;
 const mix=(a,b,t)=>a+(b-a)*t;
 const rows=[[cheek,0,0],[jaw-11,upper,0],[jaw,lower,extension*.24],
  [chin-6,tip,extension],[end,0,0]];
 const x=mid-84;
 pen.clearRect(x,cheek,168,end-cheek);
 for(let i=1;i<rows.length;i++){
  const [a,wa,da]=rows[i-1],[b,wb,db]=rows[i];
  for(let y=Math.round(a+da);y<Math.round(b+db);y++){
   const t=(y-a-da)/(b+db-a-da);
   const src=Math.min(end-1,Math.round(mix(a,b,t)));
   const delta=mix(wa,wb,t);
   if(side){
    // Preserve the ear and the back of the neck in profile.
    const offset=delta*(face==='square' ? .6 : .65);
    pen.drawImage(img,x,src,86,1,x,y,86,1);
    pen.drawImage(img,mid+2,src,82,1,mid+2,y,82+offset,1);
   }else{
    const spread=delta*(front ? .82:.5);
    // Keep the center of the face intact, including the nose and lips.
    pen.drawImage(img,mid-16,src,32,1,mid-16,y,32,1);
    pen.drawImage(img,x,src,68,1,x-spread*2,y,68+spread*2,1);
    pen.drawImage(img,mid+16,src,68,1,mid+16,y,68+spread*2,1);
   }
  }
 }
 faceSheets.set(img,{key,sheet});
 return sheet;
}
const shoeStyles={bare:'Barefoot',sneaker:'Low-tops',high:'High-tops',hiker:'Hiking boots',tall:'Tall boots',camp:'Tube socks & sneakers',thorn:'Briar boots',tide:'Storm boots',dust:'Ranger boots',fox:'Foxfire boots',sun:'Solar boots',abyss:'Abyss boots'};
const shoeColors={leather:['Leather','#231720','#512e2a','#945337','#d48b52'],...bottomColors};
// Shop pieces use the existing shirt, bottom and shoe slots. Each palette
// lists outline, shadow, fabric and highlight for the two cuts.
const costumePalettes={
 peony:['Bubblegum','#35142f','#a74e79','#f38caa','#ffd1c5'],
 pearl:['Pearl','#30253c','#968fa5','#efe8da','#fffcee'],
 pool:['Lagoon blue','#10223e','#126585','#26b8c4','#75f3d7'],
 sunset:['Papaya','#391528','#ae343b','#fa7950','#ffd275'],
 faded:['Stonewash','#18203c','#41557b','#6895bb','#b8e4e9'],
 rose:['Rose','#301528','#923b52','#dd7587','#ffb7a4'],
 lagoon:['Lagoon','#102027','#145055','#258b88','#75cdb9'],
 earth:['Earth','#26171a','#5b382c','#96653f','#d9a468'],
 coal:['Coal','#100e18','#1c1d23','#34343a','#66605a'],
 fatigue:['Fatigue','#14191a','#293427','#53603a','#999657'],
 black:['Onyx','#090c19','#151626','#292c40','#5d6378'],
 smoke:['Smoke','#101222','#28293a','#44495a','#83899c'],
 red:['Flannel','#250f1b','#621c28','#ae3440','#e36655'],
 rust:['Rust','#2c0f1a','#53202b','#952b26','#dc6642'],
 wine:['Garnet','#210a20','#440e2b','#8c1238','#df3862'],
 lilac:['Violet','#130f28','#251737','#502e68','#a771ba'],
 night:['Midnight','#090d22','#161436','#292151','#675696'],
 blue:['Uniform','#121731','#283258','#475f87','#95bde3'],
 denim:['Denim','#11172a','#253557','#415d78','#8aa5aa'],
 leather:['Hide','#21141c','#472624','#7a4732','#c58a54'],
 moss:['Moss','#121c20','#24362f','#44644b','#839958'],
 sage:['Sage','#1c251c','#41472c','#777944','#c5b76a'],
 sand:['Sand','#311c23','#815337','#bd884e','#f7d18a'],
 flax:['Linen','#352327','#ab8057','#edce95','#fff4ce'],
 teal:['Petrol','#081825','#143443','#245968','#48a6a4'],
 cream:['Canvas','#292333','#907f76','#e6d3ae','#fff3db']
};
const summerOutfits={
 varsity:['Varsity Victim','The last game of the season. Chenille letters, striped ribbing and a torn number 13.','Hallow letterman','Pleated skirt / jeans','Court high-tops','wine night cream','red denim red','#ffe7ac','#de3348'],
 metal:['Heavy Metal','A midnight show by the lake. Skull prints, silver studs and torn denim.','Skull tank / tour vest','Studded shorts / ripped jeans','Rivet boots','coal black black','denim coal black','#dfdae4','#ed3356'],
 alive:['Last One Alive','A desperate run through the pines. Torn camp gear, bloodstains and improvised wraps.','Escape tank / camp tee','Ripped jeans / cargos','Muddy hikers','cream denim leather','sage moss earth','#f8deb6','#9f1929'],
 hallow:['Hallow Woods Killer','A cracked porcelain face or a hand-carved cedar mask. The lights in the last cabin go out.','Caretaker coveralls','Work trousers','Iron toe boots','night night black','moss moss leather','#e9bb79','#ba342a']
};
const carnivalOutfits={
 ringmaster:['The Ringmaster','Gold braid, a velvet collar and a lion’s share of the applause.','Gilded tailcoat','Parade breeches','Spurred boots','red black leather','wine night black','#ffd276','#c42b42'],
 harlequin:['The Harlequin','Split silk, diamond checks and bells that keep ringing after the music stops.','Diamond motley','Split tights','Bell shoes','wine night red','teal black teal','#ffe6aa','#f14858'],
 oracle:['The Fortune Teller','A moonstone pendant and a belt of old coins. Every reading ends at midnight.','Moonstone bodice / vest','Oracle silks','Star slippers','lilac wine night','night lilac leather','#ffca69','#4ce8db'],
 fool:['The Grinning Fool','Faded candy stripes, crooked buttons and one last laugh.','Ruffled big top','Carnival stripes','Clown shoes','rose teal red','sage wine earth','#fff1b3','#f73552']
};
const carnivalHats={ringmaster:'Ringmaster hat',harlequin:'Bell cap',oracle:'Jeweled scarf',fool:'Party hat'};
const carnivalMasks={ringmaster:'Gilt domino',harlequin:'Split mask',fool:'Painted grin'};
const nightlife={
 miami:['Miami Vice','Pastel tailoring, sea-glass silk and sunset lenses for a stakeout on the strip.','Ocean Drive blazer','Marina shorts / slacks','Gold-bit loafers','peony pearl pearl','pearl pearl earth','#ffcd74','#39dacf'],
 vixen:['Video Vixen','Silver rivets catch the stage lights. The encore starts at midnight.','Studded bustier / biker jacket','Fishnets / torn jeans','Studded boots','black faded black','coal denim coal','#d4def9','#fa3765'],
 aerobic:['Neon Fitness','A pulse of electric lime and hot pink from the all-night aerobics studio.','Flash leotard / cutoff','Leggings / running shorts','Pulse trainers','pool lilac pearl','lilac night pool','#eaff63','#ff4096'],
 racer:['Midnight Racer','Team 89. Checkered leather, split stripes and a patch for every lost race.','Pit lane jacket','Race leathers / jeans','Grid boots','red black red','blue faded night','#ffda54','#fff2d7'],
 goth:['Underground Goth','Black lace, pewter chains and a silver cross from the club below the cathedral.','Lace corset / poet shirt','Tiered lace / leather','Buckle platforms','night coal black','black night black','#d2c6ef','#ad60ce'],
 nocturne:['The Vampire Next Door','Velvet, oxblood satin and a ruby that never shows up in mirrors.','Velvet bodice / night jacket','Velvet skirt / trousers','Oxblood boots','wine wine wine','black coal wine','#ffce84','#ff2749'],
 beach:['Beach After Dark','Hibiscus flowers and a tangerine sunset on the wrong side of the lifeguard rope.','Hibiscus shirt','Cutoffs / swim trunks','Boardwalk slip-ons','pool faded pearl','sunset teal cream','#fff8bb','#ff657c'],
 mall:['Mall Rat','Acid wash, pastel knits and a last handful of tokens for the arcade.','Slouch knit / windbreaker','Acid-wash jeans','Arcade high-tops','peony faded lilac','pool denim pearl','#ffdc70','#ff4996']
};
const nightHats={aerobic:'Pulse sweatband',mall:'Arcade bow / cap'};
const nightFrames={miami:'Sunset aviators',nocturne:'Ruby rounds',beach:'Boardwalk shades'};
const outfitCollection={
 ...nightlife,
 ...carnivalOutfits,
 ...summerOutfits,
 survivor:['Final Survivor','A torn trail tank and leather rig or a charcoal singlet and bandolier. One last trek out.','Survivor tank','Trail shorts / fatigues','Scuffed combat boots','lagoon earth leather','coal fatigue black','#f6d3a2','#dc4a39'],
 agent:['Government Agent','Dark glasses, a lapel pin and a clearance badge. Case files sealed.','Agency suit','Suit trousers','Dress shoes','black smoke black','smoke black black','#dce6f0','#63bbef'],
 blood:['Blood Moon','Garnet velvet, antique silver chains and a bat-wing collar.','Velvet regalia','Gothic leggings','Vesper boots','wine black wine','black wine black','#f6d4ae','#ff315c'],
 hunter:['Cryptid Hunter','Field glasses, specimen pouches and reinforced camo gear.','Tracker vest','Tracker cargos','Tracker boots','moss sage leather','sage moss black','#ffb646','#c9f97c'],
 veil:['Cult of the Veil','A hood of midnight cloth, ritual embroidery and an unblinking eye.','Veil robe','Ritual trousers','Veil boots','lilac night night','night lilac black','#efba54','#e5a0ff'],
 explorer:['Lost Expedition','Sun-bleached canvas, a compass and well-traveled leather.','Safari shirt','Trail bottoms','Trail boots','flax sand leather','sand leather leather','#ffe198','#c84930'],
 watch:['Graveyard Shift','Night patrol uniform with a shield badge, radio and duty belt.','Patrol uniform','Patrol trousers','Duty boots','blue night black','night smoke black','#ffcf61','#a5e4ff'],
 signal:['Conspiracy Theorist','A saucer sighting, a battered jacket and a trail of neon patches.','Signal jacket','Signal jeans','Signal sneakers','teal black cream','lilac denim black','#b6ff7b','#ff74af']
};
function outfitPalette(id,female,slot){
 return costumePalettes[outfitCollection[id][female?5:6].split(' ')[slot]];
}
for(const [id,[name,lore,shirt,bottom,shoe,,,metal,gem]] of Object.entries(outfitCollection)){
 shirtStyles[id]=shirt;bottomStyles[id]=bottom;shoeStyles[id]=shoe;
 biomeSets[id]={name,lore,place:nightlife[id]?'Nightlife ’89':carnivalOutfits[id]?'Midnight Carnival':summerOutfits[id]?'Summer Camp Horror':'After dark collection',shirt:outfitPalette(id,true,0),metal,gem};
}
// Shapes are clipped by the torso pattern. Keep the light on the satin
// separate from the darker fitted panels and the waist boning.
function nightMark(ctx,p,id,x,y,size){
 const [,,,,,,,a,b]=nightlife[id],ink='#191228';
 ctx.save();ctx.translate(x,y);ctx.scale(size/20,size/20);
 if(id==='beach'){
  for(let j=0;j<5;j++){
   p(j%2?'#ff8780':'#ff375b',[0,0,-12,-13,-8,-21,5,-23,10,-13],1.4);
   ctx.rotate(Math.PI*.4);
  }
  p(a,[-7,-3,2,-8,7,3,-2,8]);
 }else if(id==='racer'){
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const u=i*10-20,v=j*10-15;
   p((i+j)%2?ink:b,[u,v,u+10,v,u+10,v+10,u,v+10]);
  }
 }else if(id==='goth'){
  p(a,[-4,-21,4,-21,4,-8,14,-8,14,-1,4,-1,4,13,0,22,-4,13,-4,-1,-14,-1,-14,-8,-4,-8],2);
  p(b,[0,-9,5,-4,0,2,-5,-4]);
 }else if(id==='nocturne'){
  p('#170d22',[-23,-13,-10,-9,0,1,11,-9,23,-13,18,5,12,1,0,18,-12,1,-19,5],2);
  p(a,[0,-13,9,0,0,15,-9,0]);p(b,[0,-7,4,0,0,8,-4,0]);
 }else if(id==='miami'){
  p(a,[-18,5,-20,-6,-12,-16,1,-19,13,-15,20,-6,19,5]);
  for(const k of [3,10,17])p(b,[-21,k,21,k,17,k+4,-17,k+4]);
 }else{
  p(b,[-5,-20,14,-20,1,-3,17,-5,-11,21,-4,4,-17,7],2);
  p(a,[-2,-18,10,-18,-4,-1,-10,1]);
 }
 ctx.restore();
}
function nightTop(ctx,p,id,female,front,mirror,rect,belt){
 const [,ink,shade,c,lit]=outfitPalette(id,female,0);
 const [,,,,,,,a,b]=nightlife[id],black='#170f21',white='#fff5db';
 const mark=(x,y,r)=>nightMark(ctx,p,id,x,y,r);
 const stud=(x,y,r,col=a)=>p(col,[x-r,y,x,y-r,x+r,y,x,y+r],2);
 const jacket=(lining,lapel,trim)=>{
  if(front)p(lining,[-51,-3,0,34,51,-3,36,126,65,235,-65,235,-36,126],3);
  mirror(()=>{
   if(front){
    p(lapel,[44,-3,87,22,59,46,79,55,13,180,44,63],4);
    p(trim,[73,56,78,57,16,175,38,109]);
    p(lit,[50,2,81,21,62,20]);
    p(trim,[36,183,81,157,81,166,39,190]);
   }else p(shade,[18,23,93,8,121,65,77,39,2,57]);
  });
 };
 const panel=(main,edge)=>{
  rect(shade,-95,117,190,123);
  mirror(()=>{
   p(main,[0,86,22,58,61,53,84,67,96,103,82,132,43,145,15,139,0,126],4);
   p(lit,[8,91,25,66,58,60,73,72,41,68,25,77]);
   p(edge,[0,84,25,54,60,50,85,64,91,77,63,59,30,61,0,95]);
   p(edge,[0,125,25,138,56,139,87,122,74,139,42,149,16,142]);
   for(const u of [20,47])p(main,[u,149,u+9,146,u,187,u+7,230,u,230,u-6,191]);
  });
 };
 if(id==='miami'){
  jacket(female?white:b,female?'#ffb5bb':white,'#9d7596');
  if(front){
   rect(b,39,80,45,7,2);p(white,[44,78,50,67,58,75,69,66,77,78]);
   p(a,[-30,22,0,62,27,24,0,71],2);stud(0,71,8);
   for(const y of [162,193])stud(20,y,6);
   if(female)rect(b,-47,199,94,17,2);
  }else{
   p(lit,[-72,38,0,56,72,38,0,64]);rect(shade,-3,59,6,149);
   if(female)mark(0,101,39);
  }
  rect(shade,-112,228,224,9);
 }else if(id==='vixen'){
  if(female&&front)panel('#34233e',a);
  else if(!female)jacket('#2a1425',black,a);
  mirror(()=>{
   for(let j=0;j<6;j++)stud(46+j*10,11+j*5,5);
   if(female)for(let j=0;j<4;j++)stud(22+j*13,137-(j-1)**2*2,4);
  });
  if(front&&female){
   for(let i=0;i<5;i++)p(b,[-17,147+i*14,17,159+i*14,17,165+i*14,-17,153+i*14]);
   stud(0,96,9,b);
  }else{
   mark(0,97,front?30:50);
   for(let j=0;j<9;j++)stud(-48+j*12,148+25*Math.sin(j*.39),4);
  }
  belt(218,black);
 }else if(id==='aerobic'){
  mirror(d=>{
   p(d===1?b:'#6339a6',[0,123,151,23,161,97,0,177]);
   p(a,[0,116,154,15,155,27,0,131]);
   p('#28e0cb',[0,181,98,125,113,150,0,203]);
  });
  mark(0,front?90:80,40);
  rect(shade,-105,208,210,48);rect(a,-110,214,220,6);
 }else if(id==='racer'){
  mirror(d=>{
   p(black,[47,0,91,10,61,119,88,235,57,244,35,106]);
   p(d===1?a:b,[85,8,112,13,69,114,87,213,59,118]);
   rect(white,95,40,70,23,3);rect(black,94,72,75,11);
   if(front){
    rect(d===1?b:black,17,58,52,27,3);
    rect(d===1?ink:a,23,64,35,6);rect(d===1?ink:a,23,74,21,4);
    if(d===1)mark(43,114,21);
    else{rect(a,22,100,37,17,3);rect(ink,28,105,23,6)}
   }
  });
  if(front){
   rect(ink,-7,23,14,200);rect(b,-3,24,4,192);rect(a,-6,37,12,20,2);
  }else{
   for(const x of [-45,5]){
    rect(b,x,60,40,84,4);rect(ink,x+11,72,18,20);
   }
   rect(ink,-34,106,18,24);rect(c,3,106,26,39);mark(0,177,27);
  }
  rect(black,-126,female?200:222,252,42);rect(a,-126,female?208:229,252,6);
 }else if(id==='goth'||id==='nocturne'){
  const lace=id==='goth';
  if(female&&front){
   panel(lace?'#332844':'#922043',lace?'#b7a2ca':'#d14456');
   rect(black,-62,25,124,13);stud(0,39,10,b);
   for(let i=0;i<5;i++)p(lace?a:b,[-15,151+i*13,15,161+i*13,15,166+i*13,-15,156+i*13]);
  }else if(!female)jacket(lace?'#504260':'#b3263c',black,lace?lit:'#8c2645');
  mirror(()=>{
   if(lace){
    for(let i=0;i<5;i++)p('#77698b',[59+i*12,28,80+i*12,35,72+i*12,67,64+i*12,45],2);
    for(let i=0;i<7;i++)stud(7+i*9,183+21*Math.sin(i*.54),4);
   }else p('#490f26',[26,6,94,-2,83,49,49,23,16,69],3);
  });
  if(front)p(a,[-45,7,0,74,45,7,0,86],2);
  mark(0,front?91:98,front?19:54);
  belt(224,black);
 }else if(id==='beach'){
  if(front){
   p(female?'#fa607a':'#103749',[-42,4,0,32,42,4,55,128,26,233,-26,233,-55,128]);
   if(female)mirror(()=>p(white,[0,119,57,89,55,106,0,137]));
   else p(a,[-37,21,0,81,38,18,0,92]);
  }
  mirror(d=>{
   p(shade,[42,0,87,25,50,62,66,77,28,138,37,62],3);
   for(const [x,y,r] of [[103,47,25],[71,112,17],[49,179,19],[119,104,13]]){
    const v=y+(d<0?15:0);
    p('#136354',[x-20,v+12,x-23,v-25,x-9,v-14,x,v]);
    mark(x,v,r);
   }
  });
  if(!front)mark(0,93,43);
  if(female)mirror(()=>p(b,[0,209,34,200,63,235,15,225,31,259,0,242],3));
  else for(let j=0;j<4;j++)stud(0,128+j*26,4);
 }else{
  if(female){
   p(shade,[-123,68,84,-9,121,21,-126,103]);
   for(let j=0;j<3;j++)p([a,'#7edbcc',b][j],[-137,88+j*15,126,5+j*15,126,18+j*15,-137,101+j*15]);
   for(let x=-96;x<100;x+=13)rect(lit,x,203,4,50);
   mark(36,133,24);
  }else{
   p('#633896',[-155,16,100,102,138,35,168,128,-165,194]);
   p(b,[-140,74,47,127,-141,159]);p(a,[77,45,146,87,46,97]);
   if(front){rect(ink,-6,0,12,249);rect(white,-3,10,4,218);rect(a,32,92,44,13,2)}
   else mark(0,113,43);
  }
  rect(shade,-112,221,224,12);rect(lit,-112,238,224,6);
 }
}
function nightLeg(ctx,p,id,female,side,w,top,knee,hem,ki,ko,l,r,legSide){
 const [,ink,dark,cloth,lit]=outfitPalette(id,female,1);
 const [,,,,,,,a,b]=nightlife[id],k=(ki+ko)/2,x=side?53:w-20;
 const band=(y,c)=>p(c,[0,y,w,y-6,w,y+2,0,y+9]);
 if(id==='miami'){
  if(female){band(hem-25,'#efa1b8');band(hem-33,lit)}
  else p(lit,[k-8,top,k+2,top,k,knee,(l+r)/2,hem,k-6,knee]);
  p(dark,[x-37,top+21,x+8,top+8,x+6,top+15,x-29,top+26]);
  p(a,[x-3,top+10,x+4,top+10,x+4,top+17,x-3,top+17]);
 }else if(id==='vixen'||id==='mall'){
  const faded=id==='mall';
  if(faded){
   for(let i=0;i<7;i++){
    const u=k-18+((i*13+legSide*6)%32),y=top+21+i*33;
    p(i%2?lit:dark,[u-13,y,u+7,y-5,u+19,y+5,u+2,y+3,u+14,y+13,u-9,y+6]);
   }
   p(lit,[l-7,hem-47,r+5,hem-50,r,hem-15,l,hem-12],4);
   band(hem-26,dark);
   if(legSide===1)nightMark(ctx,p,id,x-7,top+31,16);
  }else{
   band(top+6,ink);
   for(let i=8;i<w-6;i+=15)p(a,[i,top+5,i+5,top+10,i,top+15,i-5,top+10],1);
   for(let j=0;j<3;j++){
    const y=(female?top+27:knee-22)+j*(female?10:18);
    p(ink,[k-31,y,k+24,y-6,k+4,y+3,k+11,y+6,k-23,y+7]);
    p(lit,[k-26,y,k+21,y-6,k-12,y+2]);
   }
  }
 }else if(id==='beach'){
  if(female){
   band(hem-23,lit);
   for(let u=12;u<w-8;u+=11)p('#efe5bc',[u,hem-22,u+6,hem-24,u+3,hem-14]);
   nightMark(ctx,p,id,x-9,top+22,14);
  }else{
   p(b,[0,hem-33,w,top+10,w,top+28,0,hem-18]);
   nightMark(ctx,p,id,k,top+36,24);
  }
 }else if(id==='aerobic'){
  if(female){
   p('#512480',[-4,top-12,w,top-12,w,top+52,ko,knee,ki,knee,0,top+57]);
   p('#8138aa',[14,top+18,w-20,top+6,ko-18,knee-15,ki+19,knee-34]);
   p('#a65bc5',[w-39,top+24,w-26,top+11,ko-26,knee-46]);
   p('#28decf',[w-17,top-6,w-5,top-6,ko,knee+4,ko-10,knee+10]);
   p(b,[w-4,top+48,w,top+68,ki,knee-19,ki,knee-37]);
   p(a,[ki,knee-14,ko,knee-69,ko,knee-62,ki,knee-7]);
  }else{
   p(b,[x-14,top,w,top,w,hem,x-8,hem]);band(hem-22,a);
  }
 }else if(id==='racer'){
  p(female?a:dark,[x-8,top,x+5,top,ko-2,knee,r-6,hem,r-13,hem,ko-16,knee]);
  if(female){
   p(ink,[ki,knee-35,ko,knee-30,ko,knee+24,k,knee+41,ki,knee+28],3);
   for(let y=knee-17;y<=knee+20;y+=12)p(lit,[ki+6,y,ko-7,y+3,ko-7,y+9,ki+6,y+6]);
  }else p(lit,[ki,knee-21,ko,knee-8,k,knee,ki,knee+19,k-11,knee-4]);
  nightMark(ctx,p,id,x-8,top+37,18);
 }else{
  p(lit,[x-11,top,x-3,top,ko-10,knee-45,ko-17,knee-28]);
  for(let j=0;j<9;j++){
   const u=x-j*7,y=top+6+Math.sin(j*.35)*29;
   p(a,[u-4,y,u,y-5,u+5,y,u,y+5],2);
  }
  if(female&&id==='goth')for(let j=0;j<4;j++)band(knee+11*j,j%2?dark:'#716580');
 }
}
function nightSkirt(ctx,p,id,width,side,h,sway){
 const goth=id==='goth',w=side?74:width+(goth?28:8),end=h+(goth?108:142);
 const [,ink,dark,c,lit]=outfitPalette(id,true,1);
 ctx.save();if(side)ctx.translate(55,0);
 ctx.transform(1,0,goth?sway*.04:sway*.018,1,0,0);
 p(dark,[-w+18,9,w-18,9,w,end,-w,end],4);
 if(goth){
  for(const y of [end,end-40,end-80]){
   for(let i=0;i<8;i++){
    const x=-w+i*w/4,u=x*.86;
    p(i%2?'#47315b':c,[u,y-55,u+w*.22,y-55,x+w*.25,y,x+w*.13,y+10,x,y],2);
    p(ink,[x,y-3,x+w*.25,y-3,x+w*.21,y+9,x+w*.12,y+15,x+2,y+9]);
    p('#947089',[x+4,y+1,x+w*.2,y+1,x+w*.12,y+7]);
    p('#ad8bb8',[x,y-12,x+w*.13,y-5,x+w*.25,y-11,x+w*.13,y+1]);
   }
  }
 }else{
  p(c,[-w+18,12,w-18,12,w-5,end,-w+7,end]);
  p(lit,[-w+27,20,-w+39,30,-w+16,end-8]);
  p(ink,[w-47,end,w-33,end-82,w-20,end]);
  p('#63152e',[-w+53,30,-w+29,end-17,-w+59,end-22,-w+48,end-35]);
  p('#b52b4a',[w-26,30,w-10,end-39,w-33,end-75]);
  for(let j=0;j<5;j++){
   const x=w-42+j*6,v=29+j*14;
   p('#f2c885',[x-4,v,x,v-4,x+4,v,x,v+4],2);
  }
  p('#bd3755',[-w+8,end-16,w-6,end-16,w-5,end-9,-w+8,end-9]);
 }
 ctx.restore();
}
function nightShoes(ctx,p,id,female,side,top,w){
 const [,,,,,,,a,b]=nightlife[id];
 if(id==='aerobic'){
  const h=female?-164:-121;
  for(let y=h;y<-62;y+=16){
   p(y===h?a:y===h+16?b:'#7842ab',[-w-6,y,w+6,y-5,w+8,y+13,-w-5,y+18],3);
   p('#fa8cce',[-w,y+2,w-13,y,0,y+5]);
  }
 }else if(['vixen','goth','racer','nocturne'].includes(id)){
  for(let y=top+12;y<-47;y+=30){
   p('#191328',[-w,y,w,y-5,w,y+11,-w,y+14],2);
   if(id==='vixen')for(let x=-20;x<=20;x+=13)p(a,[x,y,x+5,y+5,x,y+10,x-5,y+5]);
   else {p(a,[1,y-3,21,y-3,21,y+12,1,y+12],2);p('#31222a',[5,y,16,y,16,y+7,5,y+7])}
  }
  if(id==='goth')p('#140f20',[-31,-16,side?95:30,-15,side?94:30,-3,-31,-3]);
  if(id==='racer')nightMark(ctx,p,id,0,-62,13);
 }else if(id==='miami'){
  p('#57342b',[-23,-43,24,-45,27,-29,-26,-29]);
  p(a,[-19,-39,17,-40,17,-34,-19,-33],2);
 }else{
  nightMark(ctx,p,id,side?-3:0,id==='mall'?-65:-40,13);
 }
 if(side)p(b,[8,-32,23,-27,63,-37,29,-21,14,-23]);
}
function nightAccessory(ctx,p,seam,mirror,id,female,front,side,sway){
 const dark='#191328',gold='#ffce68',pink='#fa3999',aqua='#49f5db';
 if(id==='aerobic'){
  p(pink,[-17,7,0,5,17,7,17,14,0,12,-17,14],1.3);
  seam(aqua,1.6,-16,11,0,9,16,11);
  if(front||side){
   const u=side?11:-8;
   p('#edff68',[u,6,u+4,6,u+1,9,u+4,9,u-2,14,u,10,u-3,10],.5);
  }
 }else if(id==='mall'&&!female){
  p('#432573',[-17,11,-17,1,-10,-6,-1,-8,11,-6,17,0,17,11],1.4);
  p('#7f47ad',[-16,4,-11,-4,0,-7,8,-4,3,1]);
  seam(aqua,1,-13,1,-7,-4,0,-5);
  p(pink,[-16,6,16,5,17,10,-17,11],1);
  if(front){
   p(dark,[-7,9,-4,4,3,4,7,9]);
   seam(aqua,2,-9,10,9,10);
   for(let x=-5;x<=5;x+=3)seam(dark,.9,x,9,x,11);
  }else{
   p('#2b215c',side?[-4,8,-17,7,-27,10,-25,13,-15,11,-5,12]:[-17,9,-10,7,10,7,17,9,13,13,0,11,-13,13],1);
   if(side)seam(aqua,1,-6,9,-17,8,-25,11);
   else seam(aqua,1,-13,10,0,9,13,10);
   p(gold,[-6,-5,1,-5,-2,-1,3,-2,-6,5,-4,1,-8,2],.6);
  }
 }else if(id==='mall'){
  seam('#611f56',3,-16,11,-8,4,6,2,16,9);
  ctx.translate(side?-10:7,2);
  mirror(()=>{
   p('#a82a74',[1,0,9,7,12,15+sway,6,12,3,16+sway],1);
   p(pink,[1,-2,12,-10,14,-4,11,5,2,3],1.2);
   p('#ffb3c6',[2,-1,11,-8,8,-3]);
   p('#852355',[2,1,10,-1,9,3]);
  });
  p(gold,[-3,-2,3,-4,4,2,0,4,-3,3],1);
 }else if(front||side){
  const round=id==='nocturne',beach=id==='beach';
  const metal=round?'#c18352':beach?'#fff6db':gold;
  ctx.translate(0,side?17:22);
  seam(dark,2.4,side?-4:-15,-2,15,-2);
  seam(metal,1,side?-4:-15,-2,15,-2);
  if(!side&&!round)seam(metal,1,-6,-4,6,-4);
  for(const d of side?[1]:[-1,1]){
   ctx.save();ctx.scale(d,1);if(side){ctx.translate(6,0);ctx.scale(.78,1)}
   const edge=round?[1,-2,4,-5,10,-5,13,-2,13,2,10,5,4,5,1,2]:beach?[1,-4,14,-5,12,4,4,4,2,2]:[1,-2,4,-4,12,-5,14,-2,13,3,9,6,4,4];
   p(round?'#58102c':beach?'#12334d':'#832c73',edge,2.6);
   ctx.strokeStyle=metal;ctx.lineWidth=beach?1.8:1;ctx.stroke();
   p(round?'#c72644':beach?'#2a8eaa':'#ff6977',[3,0,12,-2,11,2,7,4,4,2]);
   seam(round?'#ff847b':beach?aqua:'#ffd395',1.2,4,1,8,-3);
   seam('#fff5df',.7,7,1,10,-2);
   ctx.restore();
  }
 }
}
function carnivalTop(ctx,p,id,female,front,mirror,rect,belt){
 const [,ink,shade,cloth,light]=outfitPalette(id,female,0);
 const [,,,,,,,gold,gem]=carnivalOutfits[id],white='#fff2d7',black='#21152e';
 const ring=id==='ringmaster',jester=id==='harlequin',seer=id==='oracle';
 const half=jester?'#f0d7ac':ring?'#441631':seer?'#244961':'#45888a';
 const stud=(x,y,r,c)=>p(c,[x,y-r,x+r,y,x,y+r,x-r,y],2);
 if(jester||id==='fool')rect(half,0,0,180,260);
 mirror(d=>{
  const x=female?86:104;
  if(ring){
   p(black,[40,0,74,7,52,66,74,65,23,183,39,73],4);
   p(gold,[46,2,61,10,46,62,56,66,30,136,41,67]);
   p('#a56128',[58,14,159,22,159,57,61,40],3);
   for(let i=0;i<8;i++)rect(i%2?gold:'#c2823d',69+i*10,32+i*2,6,24+i%3*6);
   p(gold,[61,13,151,23,153,35,60,24],3);
   for(const y of [94,112])rect(gold,x,y,65,7);
  }else if(jester){
   for(let i=0;i<4;i++)stud(x+14,36+i*26,13,d===1?cloth:gold);
  }else if(seer){
   p(half,[41,0,84,12,109,101,70,64,55,80],3);
   for(let j=0;j<4;j++)stud(58+j*9,26+j*14,6,j%2?gem:gold);
   p(gold,[87,83,158,110,159,118,89,96]);
  }else{
   for(let i=0;i<5;i++){
    const u=74+i*15;
    p(i%2?gem:white,[u,22,u+9,25,u+13,107,u+2,119],2);
   }
   rect(half,x-2,97,69,24,3);rect(gold,x,101,66,5);
  }
 });
 if(female){
  const corset=ring?black:seer?'#462054':jester?'#301334':'#59314a';
  rect(corset,-101,121,202,139);
  mirror(d=>{
   for(const u of [19,45,65]){
    p(ring?gold:light,[u,134,u+5,134,u-6,185,u+7,232,u+3,233,u-12,185]);
   }
   const satin=d===1&&(jester||id==='fool')?half:cloth;
   const glint=satin===half?'#fff0cb':light;
   // Curved sweetheart yoke and two shaped panels.
   p(shade,[0,83,22,59,51,53,76,61,97,90,97,119,79,141,38,148,10,137,0,123],4);
   p(satin,[3,85,24,63,53,58,75,66,89,87,83,116,62,131,31,133,10,119]);
   p(glint,[12,91,28,68,58,65,74,76,46,72,24,80]);
   p(gold,[0,83,23,57,55,51,80,61,91,77,71,66,49,60,27,66,2,91],2);
   p(gold,[0,118,21,134,48,141,78,133,96,115,86,135,55,149,22,145,0,127],2);
   if(jester){stud(45,89,12,d===1?cloth:gold);stud(68,103,9,d===1?cloth:gold)}
   else if(seer)for(let j=0;j<3;j++)stud(27+j*19,131+(j===1?7:1),5,gem);
   else if(ring)for(let j=0;j<3;j++)stud(66-j*6,88+j*13,4,gold);
   else for(const u of [25,42,59])stud(u,118+u*.15,5,white);
   for(let i=0;i<4;i++){
    const y=152+i*16;
    p(gold,[0,y+6,15,y,15,y+5,0,y+11,-15,y+5,-15,y]);
   }
  });
  stud(0,113,13,gold);stud(0,113,8,gem);
 }else{
  if(ring||seer){
   p(half,[-43,0,0,41,43,0,36,201,0,227,-36,201],3);
   mirror(()=>{
    p(shade,[46,0,64,8,49,210,28,210],4);
    rect(gold,35,front?115:167,22,20,3);
    rect(black,40,front?120:172,12,9);
   });
  }
  if(ring&&front)for(let j=0;j<5;j++){
   const y=75+j*27;
   p(gold,[-49,y,0,y+8,49,y,49,y+5,0,y+14,-49,y+5]);
   for(const x of [-49,49])stud(x,y,7,gold);
  }
  if(jester)for(let i=0;i<3;i++)for(const d of [-1,1])stud(d*43,79+47*i,23,d===1?cloth:gold);
  if(id==='fool')mirror(d=>p(d===1?gem:half,[45,0,71,9,39,235,17,235],4));
  if(!ring)for(const y of [92,134,179])stud(0,y,13,y===134?gem:gold);
 }
 if(!front){
  p(shade,[-90,40,0,22,90,40,95,114,61,147,0,157,-61,147,-95,114]);
  if(seer){
   p(gold,[-17,60,-42,80,-45,115,-24,137,12,137,28,122,-1,118,-17,97,-20,80]);
   stud(13,91,12,gem);stud(26,69,6,gold);
  }
  mirror(()=>p(half,[34,2,64,3,11,146,0,146],4));
  if(ring)for(let i=0;i<4;i++)mirror(()=>p(gold,[0,109,27,58+i*14,73,47+i*15,52,78+i*12],2));
  if(jester)for(let d=-1;d<=1;d++)stud(43*d,92,22,d?gold:gem);
  if(id==='fool')mirror(()=>p(gem,[0,91,57,56,67,107,47,125,7,106,41,149,12,145],4));
  stud(0,101,15,gold);stud(0,101,9,gem);
 }
 if(seer){
  const y=front?58:17;
  p(gold,[-39,y-30,0,y+8,39,y-30,6,y+15,-4,y+15]);
  stud(0,y+10,17,gold);stud(0,y+10,11,gem);
  for(let j=0;j<5;j++)stud(j*21-42,181+Math.abs(j-2)*9,6,gold);
 }
 if(jester||id==='fool'){
  mirror(()=>{for(let i=0;i<5;i++){
   const u=i*17,y=(front?43:25)-i*6;
   p(i%2?'#c29688':white,[u,y-11,u+20,y-13,u+18,y+9,u+7,y+18,u-3,y+8],2);
  }});
  stud(0,57,9,gem);
 }
 belt(220,ring?black:seer?'#9e2857':half);
 if(seer)for(let x=-66;x<=66;x+=16)stud(x,243-Math.abs(x)*.22,8,gold);
}

function carnivalAccessory(ctx,p,seam,mirror,id,front,side,sway,mask){
 const [,,,,,,,gold,gem]=carnivalOutfits[id],ink='#181025',ivory='#fff0ce';
 const ring=id==='ringmaster',jester=id==='harlequin',seer=id==='oracle';
 const base=ring?'#341934':jester?'#ae2147':seer?'#672d81':'#cf4f69';
 const jewel=(x,y,r,c)=>p(c,[x,y-r,x+r,y,x,y+r,x-r,y],.7);
 if(mask){
  if(!front){
   seam(ink,3,-17,16,17,15);seam(gold,1,-16,16,15,15);
   jewel(-8,16,2,gold);
  }
  if(!front&&!side)return;
  const porcelain=ivory,shadow='#b58b88';
  if(side){
   p(ring?gold:porcelain,ring?[0,14,17,11,19,18,13,22,7,20]:[0,13,12,8,17,11,17,18,20,22,16,23,13,31,8,32,2,25],1);
   p(ink,[5,15,17,13,16,18,11,20]);
   jewel(13,16,1.6,gem);
   if(ring)return;
   seam(shadow,1,4,15,6,23,9,29);
   seam(ink,1.2,9,24,13,26,16,25);
   if(jester)jewel(9,22,3,base);
   if(id==='fool'){jewel(17,21,3,base);seam(base,2,8,22,11,27,15,26)}
   return;
  }
  if(!ring){
   p(shadow,[-14,12,-7,8,7,8,14,12,14,26,8,36,3,39,-5,39,-13,31],1.3);
   p(porcelain,[-13,13,-6,9,8,10,12,14,11,27,5,37,-5,36,-11,27]);
   if(jester)p(ink,[0,9,9,10,14,14,13,27,8,35,0,38]);
  }
  mirror(d=>{
   if(ring){
    p(gold,[0,18,8,15,18,11,15,23,9,28,4,27,0,24],1);
    seam('#b65f26',1,3,19,9,17,16,14);
   }else if(jester||id==='fool')p(d===1&&jester?ivory:base,[8,13,13,21,8,29,3,21]);
   else{
    seam(shadow,.9,3,12,8,14,12,13);
    jewel(10,27,2.4,gem);
    seam(ink,.8,5,32,5,37);
   }
   p(ink,[2,21,7,19,13,20,10,24,5,24],.6);
   jewel(7,22,1.6,ring?gold:gem);
   seam(gold,.7,4,18,9,17,12,18);
  });
  if(ring){jewel(0,19,3,gem);return}
  if(id==='fool'){
   p('#991d40',[-12,26,0,30,12,26,8,34,0,37,-8,34],.9);
   p(ink,[-9,29,0,31,9,29,4,34,-4,34]);
   for(let x=-6;x<7;x+=3)seam(ivory,1.7,x,31,x,33);
   jewel(0,25,4,base);seam(ivory,1,-2,24,0,23);
  }else{
   seam('#9d1c36',1.7,-7,31,0,33,7,30);
   seam(ink,.7,-6,10,-3,14,-6,16,-4,19);
  }
  return;
 }
 if(ring){
  p(ink,[-15,8,-17,-13,-10,-16,13,-16,17,-13,14,9],1.4);
  p('#573256',[-13,5,-15,-12,-9,-14,10,-14,2,-11,-2,6]);
  seam('#996178',1,-10,-12,-9,-3);
  p('#a72242',[-15,0,15,0,15,7,-15,7],1);
  p(base,[-23,6,20,5,24,7,16,11,-14,11,-23,9],1.3);
  seam(gold,.9,-20,8,0,9,20,7);
  if(front||side){
   const x=side?6:-10;
   p(gem,[x,5,x-8,-6,x-8,-14,x-2,-10,x+2,-4],1);
   seam(gold,.8,x,4,x-6,-10);jewel(x,4,4,gold);jewel(x,4,2,base);
  }
 }else if(jester){
  mirror(d=>{
   const y=6+d*sway*2;
   p(d===1?'#1d4358':base,[0,9,-1,-5,10,-11,20,-9,26,y,18,0,14,10],1.2);
   seam(gold,.8,3,3,9,-7,18,-6,23,y-3);
   jewel(25,y,3,gold);
  });
  p(base,[-8,2,-6,-11,1,-15,8,-11,9,0,0,9],1);jewel(1,-14,2.5,gold);
  p(ink,[-17,6,16,6,17,11,-16,12],1);
  for(let x=-13;x<=13;x+=6)jewel(x,9,2.5,gold);
 }else if(seer){
  p(base,[-18,11,-17,-2,-9,-9,2,-11,13,-6,18,1,17,12],1.3);
  p('#b564b1',[-16,1,-9,-6,9,-7,1,-4,-12,5]);
  seam(gold,1.4,-16,7,0,10,17,5);
  seam('#311a50',2,-13,-2,2,4,15,0);
  for(let i=-14;i<16;i+=5)jewel(i,11-Math.abs(i)*.24,2,gold);
  if(front||side){jewel(side?12:0,8,5,gold);jewel(side?12:0,8,3,gem)}
  if(!front){
   const x=side?-14:1;
   p(base,[x-4,8,x+4,9,x+3,22,x-4+sway*3,33,x-8,24],1);
   seam(gold,1,x-3,12,x-4,24);jewel(x,9,4,gem);
  }
 }else{
  ctx.translate(side?0:-4,0);
  p(base,[-12,6,1,-15,13,6],1.2);
  p('#53a5a4',[-9,1,6,-6,9,-1,-3,5]);
  seam(gold,1,-5,-4,4,-8);
  for(let i=-11;i<=13;i+=5)jewel(i,6,3,ivory);
  jewel(1,-14,3.2,gold);jewel(2,1,2,gem);
 }
}

function carnivalLeg(ctx,p,id,female,side,w,top,knee,hem,ki,ko,l,r,d){
 const [,,,,,,,gold,gem]=carnivalOutfits[id];
 const [,ink,shade,cloth,lit]=outfitPalette(id,female,1);
 const k=(ki+ko)/2;
 const diamond=(x,y,r,c)=>p(c,[x,y-r,x+r*.72,y,x,y+r,x-r*.72,y],3);
 if(id==='harlequin'){
  const dark=d<0;
  if(dark)p(female?'#aa2048':'#d9c598',[-4,top-14,w,top-14,w+20,hem,-4,hem]);
  for(let i=0;i<7;i++){
   const y=top+14+i*(hem-top-26)/6;
   const x=y<knee?w/2+(k-w/2)*(y-top)/(knee-top):k+((l+r)/2-k)*(y-knee)/(hem-knee);
   diamond(x,y,22,dark?cloth:gold);diamond(x,y,9,dark?gold:gem);
  }
 }else if(id==='fool'){
  for(let i=-2;i<=2;i++){
   const x=k+i*23,a=w*.5+i*28,b=(l+r)*.5+i*18;
   p(i%2?gold:d<0?gem:'#438b95',[a-8,top-12,a+8,top-12,x+7,knee,b+6,hem,b-6,hem,x-7,knee]);
  }
  if(d<0){p('#7d4a53',[k-21,knee-34,k+24,knee-21,k+12,knee+18,k-25,knee+6],3);diamond(k,knee-7,10,gold)}
 }else{
  const u=side?56:w-21;
  p(gold,[u-8,top-14,u,top-14,ko-8,knee,r-4,hem,r-9,hem,ko-14,knee]);
  if(id==='ringmaster'){
   p(shade,[ki,knee-42,ko,knee-24,k,knee+15]);
   for(let j=0;j<4;j++)diamond(u-8,top+10+j*22,7,gold);
   for(let y=top+28;y<knee-20;y+=20)p(gem,[18,y,u-15,y-18,u-15,y-10,25,y+5]);
  }else{
   for(let j=0;j<4;j++){diamond(k,top+28+j*53,17,gold);diamond(k,top+28+j*53,10,gem)}
  }
 }
}
function carnivalSkirt(ctx,p,id,width,side,h,sway){
 const [,,,,,,,gold,gem]=carnivalOutfits[id];
 const [,ink,dark,cloth,lit]=outfitPalette(id,true,1);
 const oracle=id==='oracle';
 const w=side?80:width+(oracle?18:26),y=h+(oracle?146:72);
 ctx.save();if(side)ctx.translate(54,0);
 ctx.transform(1,0,.038*sway,1,0,0);
 p(dark,[-w+21,5,w-21,5,w,y,0,y+9,-w,y],5);
 for(let i=0;i<8;i++){
  const a=-w+i*w/4,x=a*.76,b=y+(i%2?3:-2);
  p(i%2?cloth:lit,[x,18,x+w*.19,18,a+w*.24,b,a,b+3],2);
  p(dark,[x,23,a+10,b,a,b]);
  if(oracle){
   p('#572157',[x,22,x+w*.19,22,a+w*.25,b-65,a,b-44],2);
   p(gold,[a,b-49,a+w*.25,b-68,a+w*.25,b-60,a,b-42]);
  }
  p(gold,[a,b-18,a+w*.25,b-18,a+w*.25,b-6,a+w*.14,b+2,a,b-6],2);
  p(gem,[a+6,b-14,a+11,b-14,a+10,b-7,a+5,b-8]);
 }
 p(ink,[-w+19,6,w-19,6,w-14,26,-w+14,26]);
 ctx.restore();
}

function carnivalTrim(ctx,p,id,female,front,bust){
 const [,,,,,,,gold,gem]=carnivalOutfits[id];
 const [,ink,shade,cloth,lit]=outfitPalette(id,female,0);
 if(bust){
  const y=female?316:298;
  p(shade,[245,238,275,268,281,294,267,y,229,y+12,259,y-9,265,282]);
  p(gold,[239,239,266,254,282,278,258,257,237,251]);
  p(gold,[223,y+7,257,y-1,277,y-12,262,y+3,235,y+13]);
  if(female){
   p(ink,[179,331,238,335,241,393,170,390]);
   for(const x of [184,203,227])p(lit,[x,337,x+6,337,x+3,380,x-3,380]);
  }else{
   p(shade,[177,314,209,329,247,317,235,335,191,344]);
   p(gold,[238,322,246,319,245,387,238,388]);
   for(let y=332;y<380;y+=18)p(gem,[226,y,232,y+6,226,y+12,220,y+6],2);
  }
 }else{
  const y=id==='ringmaster'?-144:-73;
  p(ink,[-28,y,28,y-3,27,y+15,-28,y+17]);
  for(const x of [-17,0,17])p(gold,[x,y,x+6,y+7,x,y+15,x-6,y+7],2);
  p(gem,[-16,-41,0,-35,17,-42,10,-30,0,-24,-14,-30],2);
  if(id==='fool'){
   p('#b02f43',[-25,-14,-18,-29,3,-35,25,-26,30,-13],3);
   p('#ffd79f',[-15,-23,-5,-30,14,-25,2,-25]);
  }
  if(id==='oracle'||id==='harlequin'){
   p(gold,[-13,-47,0,-65,13,-47,0,-31],2);
   p(gem,[-7,-47,0,-59,7,-47,0,-36]);
  }
  if(id==='ringmaster')for(const v of [-117,-96])p(gold,[-27,v,27,v-10,27,v-5,-27,v+6]);
 }
}
function outfitMark(ctx,p,id,x,y,size){
 const [,,,,,,,gold,gem]=outfitCollection[id],ink='#120f22';
 ctx.save();ctx.translate(x,y);ctx.scale(size/20,size/20);
 if(id==='varsity'){
  p(gold,[-19,-18,-4,-18,-4,-12,-7,-12,-7,-4,7,-4,7,-12,4,-12,4,-18,19,-18,19,-12,16,-12,16,12,19,12,19,18,4,18,4,12,7,12,7,4,-7,4,-7,12,-4,12,-4,18,-19,18,-19,12,-16,12,-16,-12,-19,-12],2);
 }else if(id==='metal'){
  p(gem,[-25,-17,-11,-9,-16,-20,0,-11,17,-21,12,-8,26,-16,14,5,0,24,-16,6],2);
  p(gold,[-16,-8,-8,-15,9,-15,16,-8,15,4,9,8,8,17,-8,17,-9,8,-16,4],2);
  for(const d of [-1,1]){
   p(ink,[d*2,0,d*12,-6,d*10,3,d*4,4]);
   p(ink,[d*3,10,d*5,10,d*5,17,d*3,17]);
  }
  p(ink,[0,3,3,9,-3,9]);
 }else if(id==='alive'){
  p(gold,[-19,-6,0,-19,19,-6,15,12,0,20,-15,12],2);
  p('#164037',[0,-15,10,0,5,0,13,9,3,9,3,15,-3,15,-3,9,-13,9,-5,0,-10,0]);
 }else if(id==='hallow'){
  p(ink,[-16,-15,0,-20,16,-15,13,7,0,20,-13,7],2);
  p(gem,[-13,-4,0,-10,13,-4,0,4]);
  p(gold,[-3,-6,0,-15,3,-6,0,13]);
 }else if(carnivalOutfits[id]){
  p(gold,[0,-19,15,0,0,19,-15,0],3);p(gem,[0,-10,7,0,0,10,-7,0]);
 }else if(id==='veil'){
  p(gold,[0,-21,20,16,-20,16],3);
  p(ink,[0,-13,13,12,-13,12]);
  p(gem,[-16,3,0,-6,16,3,0,11],2);
  p(ink,[0,-5,4,4,0,10,-4,3]);
 }else if(id==='blood'){
  p(ink,[-21,-12,-6,-5,0,0,6,-5,21,-12,16,5,9,2,0,17,-9,2,-16,5],3);
  p(gold,[0,-16,10,-3,0,17,-10,-3]);
  p(gem,[0,-10,6,-3,0,11,-6,-3]);
 }else if(id==='signal'){
  p(gem,[-11,-5,-7,-15,7,-15,12,-4],3);
  p(gold,[-22,3,0,-6,22,3,9,9,-9,9],3);
  for(const k of [-9,0,9])p(ink,[k-2,1,k+2,1,k+2,5,k-2,5]);
 }else if(id==='watch'||id==='agent'){
  p(gold,[-17,-15,0,-19,17,-15,13,7,0,19,-13,7],3);
  p('#243451',[0,-13,4,-4,12,-3,6,3,8,10,0,6,-8,10,-6,3,-12,-3,-4,-4]);
 }else if(id==='explorer'){
  p(gold,[-18,-8,-8,-18,8,-18,18,-8,18,8,8,18,-8,18,-18,8],3);
  p(ink,[0,-15,14,0,0,15,-14,0]);
  p(gem,[-9,10,0,-5,9,-11,4,2]);
 }else if(id==='hunter'){
  p(gold,[-18,-7,-7,-17,8,-17,18,-7,18,8,8,17,-8,17,-18,8],3);
  p(ink,[-12,9,-4,-5,2,4,8,-9,14,9]);
 }else{
  p('#ead8ac',[-15,-16,17,-12,14,15,-17,11],3);
  p('#ae2236',[-4,-11,4,-10,4,-4,11,-4,11,3,4,3,4,10,-4,10,-4,3,-11,3,-11,-4,-4,-4]);
 }
 ctx.restore();
}
function costumeTop(ctx,p,id,female,front,bust,waist){
 const [,ink,dark,cloth,light]=outfitPalette(id,female,0);
 const [,,,,,,,gold,gem]=outfitCollection[id],black='#141222',ivory='#f9e8c3';
 const rect=(c,x,y,w,h,l=0)=>p(c,[x,y,x+w,y,x+w,y+h,x,y+h],l);
 function mirror(fn){for(const d of [-1,1]){ctx.save();ctx.scale(d,1);fn(d);ctx.restore()}}
 function belt(y,c){
  rect(c,-106,y,212,25,4);rect(gold,-16,y+1,32,22,3);rect(black,-10,y+6,20,11);
  for(const x of [-54,48])rect(light,x,y-3,7,30,2);
 }
 function pocket(x,y,c){
  p(c,[x,y,x+43,y,x+43,y+36,x+21,y+46,x,y+36],3);
  p(light,[x,y,x+43,y,x+43,y+10,x+21,y+18,x,y+10],3);
  rect(gold,x+18,y+7,6,6);
 }
 function strap(c,reverse=false){
  ctx.save();if(reverse)ctx.scale(-1,1);
  p(c,[-88,17,-65,10,85,206,71,227],4);
  p(light,[-81,18,78,212,73,212]);
  p(gold,[-38,67,-17,51,-7,65,-28,81],2);
  p(black,[-32,68,-18,58,-14,64,-28,75]);
  ctx.restore();
 }
 if(nightlife[id])return nightTop(ctx,p,id,female,front,mirror,rect,belt);
 if(carnivalOutfits[id])return carnivalTop(ctx,p,id,female,front,mirror,rect,belt);
 if(id==='varsity'){
  const y=female?192:231;
  if(female)rect('#eee1c2',-100,y,200,68);
  mirror(()=>{
   p(ivory,[69,2,138,17,172,129,bust-7,134,bust-4,77,82,46],3);
   p('#c79d85',[92,26,112,65,124,109,109,98,105,65]);
   for(const k of [83,99])p(cloth,[bust-4,k,154,k-10,156,k,bust-2,k+10]);
   p(dark,[42,-3,65,5,44,38,0,64,0,45],3);
   p(ivory,[47,2,56,4,39,32,12,48,35,28]);
   p(ivory,[33,y-24,69,y-54,72,y-46,38,y-16],3);
  });
  rect(dark,-110,y,220,26,3);
  for(const k of [5,16])rect(ivory,-110,y+k,220,4);
  if(front){
   rect(dark,-7,52,14,y-52);
   for(let k=62;k<y;k+=28)rect(gold,-4,k,8,8,2);
   outfitMark(ctx,p,id,48,89,26);
   rect(gold,-71,82,42,6);rect(ivory,-65,93,29,4);
  }else{
   p(gold,[-56,88,-37,68,-19,68,-19,156,-42,156,-42,99,-56,109],4);
   p(gold,[-3,69,43,69,55,81,55,104,45,112,56,121,56,146,45,156,-4,156,-4,136,31,136,31,122,10,122,10,102,31,102,31,88,-3,88],4);
  }
  p('#79192a',[-68,120,-35,133,-56,129,-46,157,-63,137]);
  p(ink,[-56,125,-22,149,-46,138]);
 }else if(id==='metal'){
  if(!female&&front){
   p(black,[-44,0,0,32,44,0,41,105,64,235,-61,235,-41,100],4);
   mirror(()=>{
    p(light,[43,0,65,10,43,73,57,82,34,148,36,49],3);
    for(let j=0;j<4;j++)rect(gold,49+j*5,19+j*9,6,5,1);
    rect(dark,58,97,27,31,3);rect(gem,58,97,27,8);
   });
  }else{
   mirror(()=>{
    for(let i=0;i<4;i++)rect(gold,42+i*6,17+i*7,6,6,1);
    p(gem,[28,155,68,103,52,143,64,137,29,190,41,152]);
   });
  }
  outfitMark(ctx,p,id,0,front?111:93,!female&&front?34:48);
  for(let i=0;i<3;i++)p(ivory,[-58,167+i*14,-10,158+i*14,-45,170+i*14]);
  if(!front)for(let i=0;i<5;i++)rect(gold,-16,164+i*8,48-i*4,3);
  belt(223,black);
  for(let x=-78;x<85;x+=13)if(Math.abs(x)>18)rect(gold,x,231,6,6);
 }else if(id==='alive'){
  if(!female){
   rect(ink,-94,65,188,8);rect(gold,-94,76,188,4);
   outfitMark(ctx,p,id,0,front?104:89,42);
  }else{
   p('#aca08d',[-48,33,0,69,46,23,1,78]);
   p('#825332',[-9,75,0,65,9,75,0,91],3);
   p('#4c9279',[-4,75,1,71,5,76,0,85]);
  }
  const x=front?-47:29;
  p('#792228',[x-21,75,x-2,91,x+21,83,x+10,105,x+22,120,x+2,116,x-7,173,x-12,119,x-31,136,x-16,103]);
  p(gem,[x-8,65,x-2,92,x+8,95,x+1,151,x-3,113,x-15,102]);
  for(const [a,b] of [[-21,54],[15,70],[23,130],[-23,147],[7,169]])rect(gem,x+a,b,6,8);
  for(let i=0;i<3;i++){
   const y=151+i*17;
   p(ink,[15,y,64,y-19,39,y,50,y-3,19,y+10]);
   p('#ad7851',[19,y+10,57,y-4,31,y+12]);
  }
  belt(228,'#492f24');
  p('#703633',[-79,184,-37,208,-22,193,-33,220,-72,226]);
 }else if(id==='hallow'){
  if(front){
   rect(ink,-9,32,18,188);
   for(let y=48;y<220;y+=14)rect(gold,-4,y,8,4);
  }else p(dark,[-18,4,18,4,3,41,6,194,-5,207,-4,46]);
  mirror(()=>{
   p(dark,[4,34,46,-6,72,14,44,57,29,47,9,90],4);
   p(light,[40,1,67,14,44,40,55,15]);
   if(front)pocket(25,78,dark);
   else p(dark,[4,45,95,60,104,78,9,63]);
   p('#52232a',[58,120,74,103,67,139,52,151,57,167,39,180]);
  });
  if(front){
   rect(ivory,-72,68,48,13,3);rect(ink,-66,73,27,4);
   outfitMark(ctx,p,id,47,105,15);
  }else outfitMark(ctx,p,id,0,105,46);
  if(female)strap('#582d2b',true);
  else for(let i=0;i<3;i++)p(ink,[-64+i*14,134,-46+i*14,128,-60+i*14,192]);
  belt(214,'#2c2020');pocket(female?-63:31,201,'#553932');
 }else if(id==='survivor'){
  const hide='#522f28',edge='#ba7650',brass='#e4ac59';
  if(female){
   // Narrow leather shoulder straps meet the belt at the small of the back.
   mirror(()=>{
    p(hide,front?[43,0,63,0,80,76,72,127,65,112,62,75]:[43,0,62,0,60,49,13,150,3,129,41,41],4);
    p(edge,front?[47,3,52,4,68,78,65,78]:[47,3,51,6,48,46,17,105,44,40]);
    rect(brass,front?54:39,39,21,17,3);
    rect(hide,front?58:43,44,13,7);
   });
   if(front){
    p(ink,[-36,26,1,77,34,29,3,86,-3,84]);
    p(brass,[-10,84,0,74,10,84,0,98],3);
    p('#78d9ce',[-4,84,0,79,5,84,0,91]);
    p(light,[-47,88,-25,78,9,79,-20,85]);
   }else{
    p(hide,[-16,123,16,123,48,223,29,225,0,156,-31,222,-49,220],4);
    rect(brass,-16,118,32,27,4);rect(ink,-9,125,18,12);
   }
  }else{
   if(front){
    p('#a9a696',[-37,27,-3,85,39,24,0,96]);
    p('#b3bfba',[-9,82,3,79,9,105,-4,109],3);
    p('#757f7d',[4,88,15,81,24,101,14,107],3);
   }
   p('#33231e',[-81,1,-46,4,96,191,73,219],5);
   p('#92633d',[-71,5,-65,6,82,202,78,206]);
   ctx.save();ctx.translate(-44,44);ctx.rotate(-.65);
   for(let i=0;i<9;i++){
    const y=i*20;
    rect('#573e2d',-18,y,35,15,2);
    rect(i===5||i===6?'#64513c':'#cd9347',-15,y+2,30,10,2);
    rect('#ffe096',-12,y+3,17,3);
    rect('#47382a',-5,y,10,15);
   }
   ctx.restore();
  }
  // Slashed folds and frayed threads stay within the shirt silhouette.
  const x=front?(female?20:-53):34,y=front?(female?110:135):58;
  for(let i=0;i<3;i++){
   const u=x+i*12,v=y+i*6;
   p(dark,[u,v,u+11,v-6,u-1,v+29,u-22,v+51]);
   p(ink,[u+5,v,u-1,v+23,u-19,v+45,u-5,v+18]);
   p(light,[u-5,v+26,u+4,v+13,u-2,v+28,u-17,v+44]);
   rect(ivory,u-8,v+20,9,3);
  }
  p('#633936',[-55,185,-41,172,-36,186,-13,169,-26,196,-50,205]);
  p('#903e31',[-52,180,-28,178,-42,193,-44,211]);
  p(dark,[18,189,57,163,30,198,44,194,17,217]);
  p(light,[0,200,41,182,29,193]);
  belt(219,female?hide:'#343325');
  rect(brass,-18,219,36,25,3);rect(hide,-11,225,22,12);
  for(const a of female?[36]:[-79,38]){
   rect(hide,a,212,39,40,4);
   rect(edge,a,212,39,13,3);rect(brass,a+16,223,7,7);
  }
 }else if(id==='agent'){
  if(front){
   p('#e4edf6',[-55,7,0,26,55,7,0,164],3);
   p(female?'#923552':'#172642',[0,28,15,40,7,55,14,117,0,139,-13,117,-6,55,-15,40],3);
   mirror(()=>{p(dark,[47,0,84,29,57,46,75,57,0,178],4);p(light,[55,53,65,58,5,164])});
   if(female)p(ink,[-63,119,53,189,66,242,56,244,46,198]);
   for(let y=170;y<235;y+=28)for(const x of female?[-20,21]:[0])rect(gold,x-4,y,8,8,2);
   rect(ink,41,94,42,9);rect(gold,47,90,28,5);
   outfitMark(ctx,p,id,-51,66,12);
   rect(ivory,-65,172,34,44,3);rect(gem,-61,179,26,13);rect(black,-60,197,21,4);
  }else{
   rect(ink,-2,17,4,230);
   mirror(()=>p(dark,[104,33,83,98,46,169,68,251,42,221,33,171]));
  }
 }else if(id==='blood'){
  mirror(()=>{
   p('#380e22',[0,54,44,0,132,20,106,45,129,78,86,66,61,98,0,64],4);
   p('#b52141',[0,54,66,10,91,12,33,58,65,57,24,74]);
   p(gold,[0,74,57,91,97,49,66,96]);
  });
  if(!front){
   p('#660f30',[-85,78,0,103,85,78,53,221,0,251,-53,221],4);
   mirror(()=>{p(ink,[0,127,70,99,55,137,65,153,43,146,20,176,13,148]);p(gold,[0,126,70,96,43,116])});
   p(gem,[0,123,12,146,0,166,-12,146],3);
   belt(219,black);
  }else if(female){
   p(black,[-90,125,0,146,90,125,68,238,0,260,-68,238],5);
   mirror(()=>{p(cloth,[23,152,69,139,46,193,60,234,22,240]);rect(gold,16,154,4,79)});
   for(let y=151;y<232;y+=18){
    p(gold,[-16,y,16,y+12,16,y+16,-16,y+4]);p(gold,[16,y,-16,y+12,-16,y+16,16,y+4]);
   }
  }else{
   p('#781131',[-65,63,0,94,65,63,36,201,0,243,-36,201],4);
   for(let y=91;y<198;y+=23)p(ivory,[-23,y,0,y+8,23,y,0,y+21],2);
   belt(219,black);
  }
  outfitMark(ctx,p,id,0,front?61:95,front?30:47);
 }else if(id==='hunter'){
  for(let y=11;y<248;y+=38)for(let x=-150;x<150;x+=59){
   const a=x+y%29;p(y%4===1?dark:light,[a,y,a+30,y-6,a+39,y+11,a+12,y+16,a+8,y+27,a-9,y+18]);
  }
  mirror(()=>{
   p('#292c25',[40,4,80,9,75,82,60,212,0,226,0,76,28,55],4);
   rect(cloth,6,91,58,102,3);
   for(let y=100;y<195;y+=19)rect(dark,10,y,49,8);
   rect('#c38335',47,30,15,36,3);
  });
  if(front){
   if(female)strap('#402b23',true);
   for(const x of female?[-6,24]:[-28,3]){
    rect(black,x,77,25,61,4);rect('#485361',x+4,84,17,31);
    rect('#85c5c2',x-2,129,28,9,3);
   }
   pocket(-59,156,cloth);pocket(12,156,cloth);
  }else{
   rect(dark,-55,65,110,141,5);pocket(-48,130,cloth);pocket(4,130,cloth);
   outfitMark(ctx,p,id,0,92,21);
  }
  belt(213,black);
 }else if(id==='veil'){
  mirror(()=>{
   p(dark,[2,32,71,4,167,37,109,123,70,84,0,150],4);
   p(gold,[2,113,112,20,127,22,0,132]);
   p(light,[12,136,80,70,51,134,27,189]);
   for(let i=0;i<3;i++){const x=45+i*25,y=52-i*13;p(gold,[x,y,x+6,y+9,x,y+18,x-6,y+9])}
  });
  if(!front){
   p(ink,[-66,61,0,95,66,61,45,194,0,247,-45,194],4);
   for(let i=0;i<6;i++){
    ctx.save();ctx.translate(0,150);ctx.rotate(i*Math.PI/3);
    p(gold,[-3,42,0,62,3,42]);ctx.restore();
   }
   outfitMark(ctx,p,id,0,150,38);
   return;
  }
  p(ink,[-35,99,0,74,35,99,26,245,0,258,-26,245],4);
  outfitMark(ctx,p,id,0,front?112:101,female?39:48);
  for(let y=165;y<217;y+=19)p(gem,[-10,y,0,y+8,10,y,0,y+14]);
  belt(220,female?'#982864':dark);
 }else if(id==='explorer'){
  mirror(()=>{p(dark,[114,18,43,4,65,34,112,39],3);rect(gold,75,17,8,8);p(light,[16,70,50,2,74,20,59,72,42,50],3)});
  if(front){pocket(-72,88,cloth);pocket(29,88,cloth);for(let y=90;y<202;y+=23)rect(dark,-3,y,6,6)}
  else rect(dark,-86,62,172,9);
  strap('#6b3825',female);
  if(female){
   p(gem,[-63,5,0,32,65,6,30,59,50,119,16,85,6,59,-40,48],4);
   p('#ffb95d',[-42,19,15,42,51,23,18,50]);
  }else{rect('#6a3726',12,146,62,66,4);pocket(20,150,'#814626')}
  outfitMark(ctx,p,id,female?-37:50,147,18);belt(217,'#643324');
 }else if(id==='watch'){
  mirror(()=>{rect(black,51,19,79,23,3);rect(gold,63,24,9,9);p(dark,[45,2,67,14,39,69,0,35],3)});
  if(front){
   if(!female)p(black,[-13,35,13,35,7,54,15,143,0,166,-15,143,-7,54]);
   else rect(ink,-4,42,8,169);
   pocket(-73,107,dark);pocket(30,107,dark);
   outfitMark(ctx,p,id,48,76,24);
   rect(black,-69,66,41,10);rect(gold,-66,69,35,4);
   rect(black,-86,38,27,54,3);rect(ink,-81,9,6,40);
   for(let y=53;y<82;y+=9)rect(gem,-81,y,17,3);
  }else{
   rect(black,-81,62,162,55,3);
   for(let x=-70;x<71;x+=23)p(gold,[x,73,x+10,88,x,104,x+7,104,x+17,88,x+7,73]);
  }
  belt(206,black);rect(black,29,192,30,55,3);rect(gem,32,199,24,8);
 }else{
  p(black,[-62,8,0,39,62,8,45,238,-40,238],3);
  mirror(()=>{p(light,[58,1,98,18,56,78,42,223,30,243,37,73],4);rect(gem,109,72,43,10)});
  if(!front){
   rect(ink,-36,69,72,88,4);
   p(gold,[-31,92,-17,76,17,76,31,92,23,129,0,149,-23,129]);
   mirror(()=>p(black,[6,122,10,102,25,98,21,118]));
   rect(gem,-27,167,54,7);rect(gold,-16,181,32,5);
   return;
  }
  outfitMark(ctx,p,id,0,96,42);
  p(gold,[-8,118,-30,187,26,187,8,118]);
  p('#172536',[-10,147,0,139,10,143,7,157,17,164,5,162,0,178,-5,162,-16,154,-5,155]);
  for(const [x,y] of [[-30,59],[25,147],[-29,132],[23,57]]){rect(ivory,x,y,4,12);rect(ivory,x-4,y+4,12,4)}
  rect(female?gem:gold,-83,86,28,25,3);rect(ink,-78,92,17,5);
  if(female)belt(208,dark);else pocket(49,152,dark);
 }
}
const sharedHats={none:'None',...carnivalHats,...nightHats,cap:'Camp cap',knit:'Beanie',rain:'Rain hood',survivor:'Survivor headband'};
const sharedFrames={none:'None',...carnivalMasks,...nightFrames,round:'Round',square:'Square',pilot:'Aviators',hallow:'Hallow mask'};
const modelAccessories={
 headwear:{
  female:{...sharedHats,beret:'Beret',bow:'Ribbon band',veil:'Veil hood'},
  male:{...sharedHats,fedora:'Fedora',patrol:'Patrol cap',veil:'Veil hood'}
 },
 facewear:{
  female:{...sharedFrames,cat:'Cat-eye',heart:'Heart shades',agent:'Agency shades'},
  male:{...sharedFrames,brow:'Browline',wrap:'Wraparound',agent:'Agency shades'}
 }
};
function drawAccessory(ctx,id,mid,female,front,side,sway=0,mask=false){
 if(id==='none')return;
 const top=front?(female?145:122):(female?60:45);
 ctx.save();ctx.translate(mid,top);ctx.scale(4,4);
 const ink='#181328',gold='#ffcf73',cream='#ffebc7';
 function p(fill,points,line=0){
  ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  if(line){ctx.lineWidth=line;ctx.lineJoin='round';ctx.strokeStyle=ink;ctx.stroke()}
 }
 function seam(color,width,...points){
  ctx.beginPath();
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.stroke();
 }
 function mirror(draw){
  for(const sign of [-1,1]){ctx.save();ctx.scale(sign,1);draw(sign);ctx.restore()}
 }
 if(nightHats[id]||nightFrames[id])nightAccessory(ctx,p,seam,mirror,id,female,front,side,sway);
 else if(carnivalOutfits[id])carnivalAccessory(ctx,p,seam,mirror,id,front,side,sway,mask);
 else if(id==='hallow'){
  const base=female?'#f6e9cb':'#9e5431',shade=female?'#afa0a2':'#572b24';
  const shine=female?'#fffbee':'#eaa461',blood='#952133';
  if(!front){
   p('#392331',[-17,13,17,12,17,16,-17,17],.9);
   p('#ce924a',[-8,13,-2,13,-2,17,-8,17],.7);
   p(ink,[-7,14,-4,14,-4,16,-7,16]);
  }
  if(front){
   ctx.translate(0,female?0:-1);
   p(shade,[-14,13,-8,8,6,8,14,13,15,24,10,34,5,39,-5,39,-12,32,-15,23],1.35);
   p(base,[-13,14,-6,9,6,9,12,14,12,24,8,31,3,38,-4,37,-11,30]);
   p(shine,[-11,15,-5,10,4,10,-4,12,-8,17]);
   mirror(()=>{
    if(!female){
     seam(shade,1,3,10,6,16,12,19);
     seam(shade,1,13,23,8,27,7,34);
     seam(shine,.8,10,13,9,15,13,18);
     p('#43202a',[1,18,14,15,11,21,4,22]);
    }
    p(ink,[2,21,8,18,13,19,10,24,5,25],.65);
    p('#d3382f',[6,21,9,20,8,23,6,23]);
    p(shade,[1,22,3,28,0,29]);
    p('#e0ae5b',[12,15,14,15,14,17,12,17],.5);
   });
   if(female){
    seam('#402634',.8,-6,9,-2,14,-5,16,-3,20);
    seam('#584458',.65,-3,14,2,12,6,14);
    p(blood,[5,24,9,23,8,32,6,27,5,34]);
    p('#54172d',[-8,29,-2,32,7,31,1,35,-4,34]);
    seam('#b84b57',.8,-4,33,1,33,5,32);
   }else{
    p('#361c23',[-2,11,0,9,3,12,0,18]);
    seam(shade,.7,-6,10,-7,14,-13,16);
    seam(shine,.8,5,10,6,14,11,16);
    seam(shine,.7,12,24,9,27,9,30);
    for(let x=-6;x<7;x+=3)seam(ink,1.6,x,30,x*.7,37-Math.abs(x)*.55);
    seam(shine,1,-12,24,-8,28,-8,31);
   }
  }else if(side){
   p(shade,[-1,15,8,6,16,9,18,17,20,23,16,24,14,31,7,33,1,25],1.2);
   p(base,[2,14,9,7,15,10,16,18,19,22,14,24,13,30,8,30,5,24]);
   p(ink,[6,16,17,13,17,18,10,20]);
   p('#be382b',[12,16,15,15,14,18,12,18]);
   seam(female?blood:shade,1.3,9,19,10,23,8,28);
   seam(ink,1,10,26,15,25);
   seam(shine,1,5,13,10,8,14,10);
   if(female)seam(ink,.7,12,9,9,12,11,15);
   else for(let x=9;x<=14;x+=2)seam(ink,.8,x,26,x-1,30);
  }
 }else if(id==='survivor'){
  const y=front?9:side?5:7,h=female?5:7;
  const red='#c32430',fold='#681525',lit='#fe6045';
  p(fold,[-17,y+1,-7,y-1,9,y,17,y+1,16,y+h+2,4,y+h,-6,y+h+1,-17,y+h],1);
  p(red,[-16,y+1,-6,y,13,y+1,16,y+2,16,y+h,-1,y+h-2,-12,y+h,-16,y+h-1]);
  p(lit,[-15,y+2,-8,y,5,y+1,-4,y+2,-10,y+4]);
  p(fold,[4,y+h-1,14,y+2,11,y+h-1]);
  if(!front){
   ctx.translate(side?-16:-4,y+4);
   const t=sway*3;
   p(fold,[-2,0,-9,7,-11+t,15,-16+t,20,-10+t,18,-10+t,21,-4,12,1,5],.9);
   p(red,[-2,1,-7,9,-11+t,17,-5,11,2,3]);
   p(red,[-1,2,4,2,2,11,4+t,21,1+t,18,-2+t,24,-4,12],1);
   p(lit,[1,3,2,6,0,14,1+t,19,-2,13]);
   p(red,[-4,-2,1,-4,5,0,2,5,-4,4],1);
   p(lit,[-3,-1,1,-3,3,0,-2,1]);
  }
 }else if(id==='cap'||id==='patrol'||id==='fedora'){
  const fed=id==='fedora',uniform=id==='patrol';
  const [dark,shade,fabric,light,rim]=fed?['#351f29','#61383a','#986043','#c58b58','#f7c480']:
    uniform?['#10172e','#243352','#41567e','#738ab0','#becde5']:
    ['#47152c','#831931','#bf3039','#ef5444','#ffa16d'];
  p(shade,fed?[-16,9,-14,-5,-10,-8,-4,-7,0,-5,9,-8,14,-6,17,9]:
    uniform?[-16,10,-17,4,-21,0,-11,-5,1,-7,13,-5,20,-1,16,5,16,10]:
    [-17,10,-16,3,-12,-2,-6,-5,5,-6,12,-3,16,2,17,10],1.45);
  if(fed){
   p(fabric,[-13,4,-12,-4,-10,-6,0,-3,10,-6,13,-5,15,3]);
   p(light,[-12,2,-11,-4,-8,-5,-1,-2,9,-4,4,0,2,2]);
   p(shade,[3,2,9,-3,12,-4,11,0,14,3]);
   seam(rim,.85,-11,-4,-8,-5,-2,-3);
   p(ink,[-15,3,15,2,16,8,-16,9]);
   seam('#a35441',1,-15,4,1,4,15,3);
   p('#743439',[6,4,14,3,14,7,6,7],.6);
   p('#39a499',[8,5,10,3,12,5,10,7],.6);
   if(side){
    p('#287379',[5,5,1,-1,-6,-5,-9,-5,-6,0,0,3],.8);
    seam('#9fdbbb',.8,-8,-4,-3,0,0,0,5,6);
   }
   p(dark,[-23,6,-12,8,12,7,side?26:23,5,20,10,10,12,-9,12,-20,10],1.4);
   p(fabric,[-21,7,-10,8,11,8,21,6,13,10,-9,10]);
   seam(rim,.8,-19,8,-12,9,5,9);
  }else{
   p(fabric,uniform?[-19,0,-8,-4,2,-6,17,-2,10,2,-11,3]:
    [-15,4,-10,-2,-3,-5,6,-5,13,0,15,5,-13,7]);
   p(light,[-13,1,-6,-3,3,-5,8,-3,-3,-2,-8,1]);
   seam(rim,.8,-10,-1,-5,-3,1,-4);
   if(uniform){
    p(dark,[-16,3,16,2,16,10,-16,10],.6);
    seam(gold,1,-15,5,-6,6,6,6,15,4);
    seam('#ab693b',.8,-15,6,-5,7,5,7,15,5);
   }else{
    for(const x of side?[-10,7]:[-9,9]){
     seam(shade,.85,0,-5,x*.8,-1,x,7);
     p(dark,[x-4,1,x-2,1,x-2,2.5,x-4,2.5]);
    }
    p(shade,[-2,-5,-1,-7,2,-7,3,-5],.6);
   }
   if(front||side){
    p(dark,side?[2,8,17,7,26,11,25,13,14,11,4,12]:[-16,10,-10,7,10,7,16,10,11,13,0,11,-11,13],1.2);
    p(uniform?'#374460':fabric,side?[4,9,16,8,24,11,15,10,5,11]:[-14,10,-9,8,9,8,14,10,10,11,0,10,-10,11]);
    if(side)seam(rim,.75,6,9,16,8,23,11);
    else seam(rim,.75,-13,10,-8,9,5,9);
    ctx.save();
    if(side){ctx.translate(12,1);ctx.scale(.48,.84)}
    p(uniform?gold:cream,[-5,-1,0,-3,5,-1,4,4,0,6,-4,4],.8);
    if(uniform){
     p('#985732',[-3,0,3,0,2,3,0,5,-2,3]);
     p(cream,[0,-2,1,0,3,1,1,2,0,4,-1,2,-3,1,-1,0]);
    }else p('#235349',[0,-2,2,1,1,1,3,3,1,3,1,5,-1,5,-1,3,-3,3,-1,1,-2,1]);
    ctx.restore();
   }else{
    p(ink,[-7,10,-5,6,0,4,5,6,7,10]);
    p(shade,[-7,8,7,8,7,11,-7,11],.65);
    for(let x=-4;x<4;x+=3)seam(gold,1,x,9,x+1,9);
   }
  }
 }else if(id==='knit'){
  p('#29505a',[-17,13,-18,2,-14,-5,-4,-8,8,-7,15,-2,18,5,17,13],1.6);
  for(let x=-12;x<=12;x+=6)p('#558583',[x,6,x*.73,-5,x*.73+2,-5,x+2,5]);
  p('#407570',[-19,5,0,3,18,5,18,13,1,11,-18,14],1.5);
  for(let x=-16;x<=16;x+=4)p('#254151',[x,6,x+1,6,x+1,11,x,11]);
  if(front||side)p(cream,[6,5,13,6,13,11,6,10],.8);
  p('#13293b',[-17,12,-8,11,2,10,17,11,17,13,0,12,-17,14]);
  for(let x=-15;x<=13;x+=4){
   seam('#80b7a0',.8,x,7,x+1,9,x,11);
   seam('#93c6ad',.75,x*.7,-3,x*.8,-1,x*.74,1);
  }
  if(front||side){
   p('#cb8955',[5,5,13,6,13,12,5,11],.8);
   p(ink,[6,10,8,7,9,9,11,8,12,11]);
   seam(cream,.8,6,6,12,7);
  }
 }else if(id==='beret'){
  p('#732142',[-18,9,-20,1,-13,-6,4,-8,16,-5,21,1,17,10],1.5);
  p('#be3e62',[-17,3,-11,-4,6,-6,16,-3,9,1,-3,4]);
  p('#ff967d',[-13,0,-6,-4,4,-4,-5,-2]);
  p('#421934',[-16,6,15,4,17,9,-16,11],1);
  p(gold,[8,2,11,-2,14,1,12,6,8,5],.8);
  seam('#db6375',1,-17,2,-10,-3,-4,-5,6,-6);
  seam('#942347',1,-15,4,-7,1,4,-1,11,-4);
  seam('#c45460',.85,-14,8,-4,7,12,6);
  p('#b84b54',[-3,-7,-2,-9,1,-9,2,-7],.7);
  if(front||side){
   p('#38203b',[4,4,11,-4,16,-1,13,6,7,8],.7);
   p(gold,[5,4,11,-3,15,-1,12,5,8,7]);
   p('#17727a',[8,3,11,-1,13,0,11,4,9,5]);
   seam(cream,.9,8,2,11,-1);
  }
 }else if(id==='bow'){
  p('#d03c4f',[-17,10,-11,4,0,1,13,3,17,9,4,6,-8,8,-16,14],1);
  ctx.translate(side?-6:10,2);
  p('#ae233d',[-1,-1,-10,-8,-11,1,-7,5,0,2,9,5,11,-5,7,-7],1.4);
  p('#fa8292',[-9,-5,-2,0,-8,-1]);
  p('#ff8894',[2,0,9,-5,8,0]);
  p(gold,[-2,-2,2,-2,3,2,-2,3],.8);
  mirror(()=>{
   p('#761938',[2,0,8,-3,7,2,3,2]);
   seam('#ffad8b',1,3,0,8,-5,9,-4);
   seam('#e83e61',1,3,1,7,3);
  });
  p('#fff4be',[-1,0,0,-2,1,0,0,2]);
 }else if(id==='rain'||id==='veil'){
  const [,hoodInk,dark,cloth,lit]=id==='veil'?outfitPalette(id,female,0):['Rain',ink,'#904419','#eb9828','#ffe481'];
  const gold=id==='rain'?'#ffe7a3':'#e7ae54';
  const opening=front?[15,42,13,18,0,6,-13,18,-15,42]:side?[18,9,10,9,0,17,3,30,7,41]:[];
  p(cloth,[-21,44,-18,25,-19,11,-13,0,-3,-6,9,-4,18,6,...(side?[]:[19,16,21,44]),...opening],1.6);
  if(front){
   for(const d of [-1,1]){
    ctx.save();ctx.scale(d,1);
    p(dark,[1,5,13,13,17,37,20,42,14,42,11,19]);
    p(gold,[0,4,15,15,17,34,13,17,0,7]);
    p(lit,[4,-3,14,4,17,12,11,5]);ctx.restore();
   }
  }else if(side){
   p(dark,[-16,11,-10,32,4,39,-18,41]);
   p(gold,[17,7,3,18,7,39,0,17]);
  }else{
   p(dark,[-17,11,0,33,17,11,8,40,-10,40]);
   if(id==='rain')p(gold,[-14,19,0,29,14,19,0,34]);
   else{p(gold,[-10,24,0,6,10,24],1);p(hoodInk,[-7,22,0,10,7,22]);
   p('#e499ff',[-6,18,0,15,6,18,0,21]);}
  }
  const rain=id==='rain',trim=rain?'#fff1ad':'#cd95ff';
  p(dark,[-18,12,-13,2,-6,-3,-12,5,-16,15,-18,26]);
  p(lit,[-12,2,-4,-5,8,-3,3,-2,-4,-2]);
  seam(gold,.85,-15,6,-10,0,-4,-4,6,-3);
  if(front){
   mirror(()=>{
    p(dark,[15,23,19,34,16,31,20,42,15,41]);
    seam(trim,1,2,6,12,15,15,26);
    seam(ink,1.4,16,34,17,41);
    seam(gold,.85,16,34,17,40);
    p(gold,[14,33,16,31,18,33,16,35],.65);
   });
  }else if(side){
   p(dark,[-18,40,-12,30,-16,34,-13,19,-9,31,3,39]);
   seam(gold,.85,-18,41,-10,39,4,40);
   seam(dark,1,-5,-4,-10,7,-9,15);
   p(gold,[-13,18,-8,12,-3,18,-8,24],.7);
   p(dark,[-11,18,-8,14,-5,18,-8,22]);
   seam(trim,1,-10,18,-8,17,-6,18);
  }else{
   seam(dark,1,0,-3,1,4,0,8);
   seam(gold,1,-18,41,0,42,18,41);
   mirror(()=>{
    p(dark,[19,40,13,34,16,35,16,24]);
    seam(trim,.85,6,2,13,8,15,14);
    seam(gold,.85,10,31,10,34);
   });
   if(rain)seam(dark,1.2,-13,16,0,25,13,16);
   else seam(trim,1,0,24,0,33);
  }
 }else if(front||side){
  const clear=['round','square','brow'].includes(id);
  const [metal,rim,lens,shade,glint]={
   round:['#c08348','#fff0b6','#c5efff26','#82bcc444','#fffddf'],
   square:['#263546','#91a7b4','#bddfff24','#628ba544','#f0ffff'],
   brow:['#a57449','#ffe0a0','#b2f7ff20','#5092a83b','#fffdda'],
   pilot:['#d79950','#fff5bd','#202439','#496884','#b7eeff'],
   agent:['#171e2b','#66798a','#0e1021','#294160','#a1d7ee'],
   wrap:['#15243c','#6bd6e4','#092b4c','#05748b','#affff3'],
   heart:['#e8456a','#ffafa1','#561936','#b33462','#ffe1bd'],
   cat:['#9e234f','#ff8d81','#311a39','#6c3c70','#ffd8bc']
  }[id];
  ctx.translate(0,side?17:22);
  if(side){
   seam(ink,2.5,-4,-1,1,-2,12,-2);
   seam(metal,1.35,-4,-1,1,-2,12,-2);
   seam(rim,.65,1,-2.5,8,-2.5);
  }else{
   seam(ink,2.4,-3,0,0,-1,3,0);
   seam(metal,1.25,-3,0,0,-1,3,0);
   if(id==='pilot'||id==='wrap')seam(rim,.85,-5,-3,5,-3);
  }
  const edge={
   round:[1,-2,4,-5,9,-5,12,-2,12,2,9,5,4,5,1,2],
   square:[1,-3,3,-4,12,-4,13,-3,12,3,10,4,3,4,2,3],
   pilot:[1,-2,4,-4,11,-5,14,-2,13,3,10,5,7,6,3,4,1,1],
   heart:[1,-1,2,-4,5,-5,8,-3,11,-6,14,-5,15,-2,14,0,8,6],
   cat:[1,-2,5,-4,10,-4,15,-7,13,0,10,4,4,4,2,2],
   brow:[1,-3,5,-5,13,-4,12,2,9,5,5,5,2,3],
   wrap:[0,-4,14,-4,13,1,10,4,3,4,1,2],
   agent:[1,-3,5,-4,14,-4,12,2,10,4,4,4,2,2]
  }[id];
  for(const d of side?[1]:[-1,1]){
   ctx.save();ctx.scale(d,1);
   if(side){ctx.translate(6,0);ctx.scale(.76,1)}
   p(lens,edge,clear?1.85:2.1);
   ctx.strokeStyle=metal;ctx.lineWidth=clear ? .95:1.25;ctx.stroke();
   ctx.save();ctx.clip();
   p(shade,[0,-6,16,-7,16,-1,10,0,6,-1,1,1]);
   if(!clear){
    p(shade,[4,5,13,1,12,4,8,5]);
    p(glint,[3,-2,7,-3,4,0,2,0]);
    seam(rim,.8,8,-2,6,0);
   }else{
    seam(glint,.9,3,0,5,-3);
    seam('#ffffff99',.7,9,3,11,1);
   }
   ctx.restore();
   if(id==='brow'||id==='wrap'||id==='agent'){
    p(ink,[0,-1,1,-4,6,-5,14,-5,14,-2,6,-3,2,-2]);
    seam(id==='brow'?'#98472d':rim,.75,2,-3,6,-4,12,-4);
   }else if(id==='heart'||id==='cat'){
    seam(rim,.9,9,-4,13,-5,12,-3);
   }else seam(rim,.85,2,-2,4,-4,10,-4);
   seam(rim,.75,5,4,9,4);
   p(id==='cat'||id==='brow'?gold:rim,[11,-2,12,-3,13,-2,12,-1],.45);
   ctx.restore();
  }
 }
 ctx.restore();
}
function costumeLeg(ctx,p,id,female,side,w,top,knee,hem,ki,ko,l,r,legSide){
 const [,,,,,,,metal,gem]=outfitCollection[id],k=(ki+ko)/2;
 const [,ink,shade,cloth,lit]=outfitPalette(id,female,1);
 const x=side?54:w-(female?27:33);
 if(nightlife[id])return nightLeg(ctx,p,id,female,side,w,top,knee,hem,ki,ko,l,r,legSide);
 if(carnivalOutfits[id])return carnivalLeg(ctx,p,id,female,side,w,top,knee,hem,ki,ko,l,r,legSide);
 if(id==='varsity'&&!female){
  p(lit,[x-16,top+12,x-10,top+50,x+2,top+62,x-12,top+56]);
  p(shade,[ki,knee-18,ko,knee-38,k,knee-13,ko,knee+12,k+2,knee+4,ki,knee+24]);
  for(let i=0;i<3;i++)p(lit,[ki+9,knee+i*9,k+21,knee-8+i*9,k,knee+i*9]);
  if(legSide<0)for(let j=0;j<3;j++)p(gem,[k+j*6,knee+14,k+12+j*6,knee+22,k+j*6,knee+46]);
 }else if(id==='metal'&&female){
  p(ink,[0,top+8,w,top+2,w,top+21,0,top+28],2);
  for(let u=11;u<w-4;u+=15)p(metal,[u,top+12,u+5,top+17,u,top+22,u-5,top+17],1);
  for(let j=0;j<3;j++)p(lit,[15,top+32+j*8,w-20,top+25+j*8,w-31,top+31+j*8]);
 }else if(id==='metal'||id==='alive'){
  const torn=id==='metal'||legSide<0||side;
  if(id==='alive'&&!female){
   p(shade,[x-33,top+9,x+18,top+9,x+18,top+72,x-32,top+81],4);
   p(lit,[x-34,top+9,x+18,top+9,x+18,top+23,x,top+32,x-34,top+25],3);
   p(ink,[x-11,top+22,x-3,top+22,x-3,top+30,x-11,top+30]);
  }
  if(torn)for(const y of [knee-35,knee-9,knee+10]){
   p(ink,[k-34,y,k+25,y-8,k+16,y,k+32,y+4,k-13,y+10]);
   p(lit,[k-32,y,k+23,y-9,k+1,y-1]);
   for(let j=0;j<3;j++)p(metal,[k-13+j*9,y-3,k-10+j*9,y-3,k-7+j*9,y+9,k-10+j*9,y+8]);
  }
  if(id==='alive'){
   const y=torn?knee+38:top+45;
   for(let i=0;i<3;i++){
    const v=y+i*14;
    p(i===1?'#b9a186':metal,[-4,v+8,w,v-9,w,v+7,0,v+25],2);
   }
   p(gem,[k-21,y+5,k+4,y+23,k-8,y+32,k-2,y+51,k-24,y+29]);
  }else{
   for(let i=0;i<7;i++){
    const u=x-i*5,v=top+4+i*(11-i);
    p(metal,[u-4,v,u,v-6,u+6,v,u,v+6],2);
   }
  }
 }else if(id==='hallow'){
  const a=side?48:w-29;
  p(shade,[a-22,top+15,a+22,top+10,a+20,top+80,a-21,top+84],3);
  p(lit,[a-19,top+18,a+21,top+12,a+22,top+22,a-19,top+30]);
  p(metal,[a-3,top+21,a+3,top+21,a+3,top+27,a-3,top+27]);
  p(ink,[ki,knee-28,ko,knee-24,ko,knee+21,k,knee+34,ki,knee+23],3);
  p(shade,[ki+6,knee-21,ko-5,knee-17,k+12,knee+21,k-15,knee+16]);
  for(let i=0;i<3;i++)p(lit,[k-19,knee-14+i*10,k+17,knee-11+i*10,k+15,knee-7+i*10,k-19,knee-10+i*10]);
  p('#612529',[k-27,knee-44,k-4,knee-16,k-17,knee+31,k-20,knee+3,k-31,knee+10]);
 }else if(id==='survivor'){
  if(female){
   const u=side?51:w-28;
   p('#432622',[0,top+23,w,top+15,w,top+33,0,top+41],3);
   p('#c58c55',[4,top+25,w,top+18,w,top+22,5,top+29]);
   p('#58312a',[u-15,top,u+16,top,u+19,hem-22,u+4,hem-10,u-13,hem-21],4);
   p('#90563b',[u-12,top+4,u+14,top+3,u+12,top+19,u,top+26,u-13,top+19],3);
   p(metal,[u-4,top+14,u+4,top+14,u+3,top+22,u-4,top+22]);
   p(ink,[14,top+10,47,top+6,28,top+15,36,top+15,16,top+21]);
   p(lit,[17,top+21,41,top+14,24,top+23]);
  }else{
   for(let i=0;i<4;i++){
    const y=top+18+i*52,u=i%2?k-28:k+14;
    p('#30352a',[u-20,y,u+4,y-4,u+23,y+7,u+10,y+11,u+32,y+28,u,y+18,u-8,y+8]);
    p('#8b834f',[u+2,y+17,u+12,y+23,u-15,y+39,u-8,y+22]);
   }
   const u=side?50:w-30;
   p(shade,[u-25,top+15,u+20,top+11,u+20,top+72,u-20,top+80],4);
   p(lit,[u-23,top+16,u+18,top+12,u+18,top+28,u-1,top+37,u-24,top+31],3);
   p(ink,[u-5,top+28,u+3,top+28,u+3,top+36,u-5,top+36]);
   if(!side&&legSide===1){
    p('#352d28',[k-25,knee-27,k+24,knee-23,k+22,knee+22,k-18,knee+28],4);
    p('#625346',[k-19,knee-21,k+19,knee-18,k+13,knee+12,k-14,knee+19]);
    p(lit,[k-16,knee-6,k+12,knee-15,k-5,knee-5,k+8,knee-6,k-18,knee+7]);
    for(let z=-17;z<22;z+=11)p(metal,[k-24,knee+z,k-15,knee+z,k-14,knee+z+3,k-23,knee+z+3]);
   }else for(const y of [knee-11,knee+8]){
    p(ink,[k-28,y,k+14,y-7,k+26,y,k-7,y+9]);
    p(lit,[k-25,y,k+11,y-7,k+6,y-2,k-7,y]);
    p(metal,[k-10,y-4,k-6,y-4,k-3,y+7,k-7,y+5]);
   }
   for(let j=0;j<3;j++){
    const y=knee+42+j*13;
    p(j===1?'#846752':'#b6a077',[ki,y,ko,y-7,ko,y+6,ki,y+15],2);
   }
  }
 }else if(id==='signal'){
  for(const y of [top+54,knee-19,knee+6]){
   p(ink,[k-31,y,k+18,y-6,k+29,y,k+4,y+8,k-17,y+6]);
   p(lit,[k-28,y,k+21,y-7,k+11,y-1,k-10,y+3]);
  }
  outfitMark(ctx,p,id,x,top+39,17);
 }else if(id==='agent'||id==='watch'){
  const seam=side?50:w-14;
  p(id==='watch'?metal:ink,[seam,top,seam+6,top,side?54:ko-6,knee,side?42:r-7,hem,side?37:r-12,hem,side?48:ko-12,knee]);
  if(id==='watch'){
   p(ink,[x-24,top+11,x+20,top+11,x+20,top+78,x-24,top+78],3);
   p(lit,[x-19,top+19,x+16,top+19,x+16,top+29,x-19,top+29]);
   outfitMark(ctx,p,id,x,top+52,13);
  }else p(lit,[k-13,top+23,k-6,top+44,k-9,knee-11]);
 }else if(id==='blood'||id==='veil'){
  p(shade,[k-25,top,k+22,top,k+11,knee,k,knee+13,k-10,knee]);
  for(let i=0;i<4;i++){
   const y=top+13+i*26;
   p(metal,[k-22,y,k,y+15,k+22,y,k,y+20]);
  }
  outfitMark(ctx,p,id,k,knee-31,female?18:23);
 }else{
  if(id==='hunter')for(const y of [top+29,top+87,knee+24])p(shade,[4,y,k,y+12,ko,y-7,ko,y+21,k,y+30,7,y+19]);
  if(hem>knee){
   p(ink,[ki,knee-26,ko,knee-26,ko-3,knee+21,k,knee+34,ki+4,knee+22],3);
   p(lit,[ki+9,knee-15,ko-9,knee-15,k,knee+18]);
  }
  outfitMark(ctx,p,id,x,top+45,15);
 }
}
function profileShoe(ctx,id,color,mid,base,front,side,female,sign,section=0,covered=false){
 const camp=id==='camp',costume=outfitCollection[id],set=camp||costume?null:biomeSets[id];
 const [,ink,shadow,cloth,light]=camp?biomeSets.camp.shoe:costume?outfitPalette(id,female,2):set?.shoe||shoeColors[Object.hasOwn(shoeColors,color)?color:'leather'];
 const low=id==='beach'||id==='miami'||camp||id==='sneaker'||id==='agent',tall=(female&&['goth','vixen','nocturne'].includes(id))||id==='ringmaster'||id==='tall'||id==='hallow'||(female&&id==='metal')||!!set||id==='blood'||id==='veil'||(female&&['watch','survivor'].includes(id)),hike=['racer','goth','vixen','nocturne'].includes(id)||id==='hiker'||id==='metal'||id==='alive'||['explorer','hunter','watch','survivor'].includes(id),boot=tall||hike;
 const sole=id==='agent'?'#191722':boot?'#332735':'#eee4c9',lace=id==='agent'?'#4a5062':boot?'#efba65':'#fff3d5';
 const top=low?-66:tall?-166:hike?-109:-94;
 const poly=(c,p,line=0)=>{
  ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
  ctx.closePath();ctx.fillStyle=c;ctx.fill();
  if(line){ctx.lineJoin='round';ctx.lineWidth=line;ctx.strokeStyle=ink;ctx.stroke()}
 };
 ctx.save();
 if(section){
  // The boot shaft follows the shin, while the sole follows the foot.
  const joint=front?944:768;
  ctx.beginPath();ctx.rect(mid-190,section===2?joint-200:joint-1,380,section===2?201:130);ctx.clip();
 }
 const ankle=side?191:mid+sign*(front?(female?78:85):(female?49:64));
 ctx.translate(ankle,base);
 ctx.scale(sign*(side?(female ? .92:1):front?(female ? .91:1):(female ? .78:.89)),front?1:.84);
 const w=female?28:32,cuff=w+(tall?(female?14:17):hike?6:2);
 if((camp||id==='varsity')&&!covered){
  // The ribbed cuff follows the calf. Its two halves meet at the ankle joint.
  const h=front?188:side?190:183,wide=female?42:47;
  const offset=side?1:front?-9:female?-1:-4;
  const points=[offset-wide,-h,offset+wide,-h,offset+wide+2,-h+34,w,-94,w,-50,-w,-50,-w,-93,offset-wide-2,-h+38];
  poly('#fff3da',points,5);
  ctx.save();ctx.clip();
  poly('#bcaeaa',[offset-wide,-h,offset-wide+13,-h,-w+12,-80,-w+15,-48,-55,-45]);
  for(const [dy,c] of [[9,'#c41e36'],[25,'#203566'],[41,'#c41e36']]){
   const y=-h+dy;
   poly(c,[-70,y,0,y+4,70,y,70,y+9,0,y+13,-70,y+9]);
  }
  poly('#bcaeaa',[-w,-79,10,-69,-w,-73]);
  ctx.restore();
 }
 const toe=front?(female?49:53):w+4,inner=front?w+5:w+3;
 const rim=boot?shadow:cloth;
 const metal=boot?'#ffcf77':'#e9e3d6';
 const piping=boot?'#c58b54':'#faf2d9';
 function stud(x,y){
  poly(ink,[x-4,y-3,x+4,y-3,x+4,y+4,x-4,y+4]);
  poly(metal,[x-2,y-2,x+2,y-2,x+2,y+1,x-2,y+1]);
 }
 if(!low){
  poly(cloth,[-cuff,top,cuff,top,cuff-1,top+21,w,-62,w+3,-36,-w-2,-36,-w,-66,-cuff,top+21],5);
  poly(shadow,[-cuff+3,top+10,-cuff+14,top+14,-w+12,-75,1,-52,-w,-48]);
  poly(light,[cuff-11,top+16,cuff-5,top+15,w-5,-66,w-12,-77]);
  poly(rim,[-cuff-2,top,cuff+2,top,cuff+2,top+14,-cuff-2,top+14],4);
  poly(light,[-cuff+1,top+3,cuff-3,top+3,cuff-3,top+6,-cuff+1,top+6]);
  // Padded collar, facing seam and heel tab.
  poly(ink,[-cuff+1,top+13,cuff-1,top+13,cuff-2,top+17,-cuff+1,top+17]);
  if(side||!front){
   const x=side?-cuff+3:-6;
   poly(shadow,[x,top+22,x-3,top-9,x+9,top-9,x+11,top+21],3);
   poly(light,[x+1,top-6,x+6,top-6,x+7,top+8,x+3,top+8]);
  }
  if(tall){
   poly(shadow,[-w+8,top+20,-w+16,top+21,-w+10,-66,-w+4,-64]);
   poly(light,[w-19,top+21,w-14,top+21,w-20,-92,w-24,-98]);
   for(let y=top+48;y<-85;y+=10)poly(piping,[-w+7,y,-w+10,y,-w+10,y+5,-w+7,y+5]);
   for(const y of [top+27,-78]){
    const b=y<-100?cuff:w+3;
    poly(shadow,[-b,y,b,y-4,b,y+7,-b,y+11],3);
    poly(lace,[b-22,y-4,b-6,y-5,b-6,y+9,b-22,y+10],2);
    poly(ink,[b-18,y,b-10,y-1,b-10,y+5,b-18,y+5]);
   }
  }else if(side){
   poly(shadow,[-w+4,top+21,1,top+18,12,-58,-12,-49,-w+1,-58],3);
   poly(light,[-w+5,top+24,-7,top+22,-2,top+28,-w+4,top+30]);
   if(hike){stud(20,-83);stud(23,-69)}
   else poly(piping,[-14,-69,-5,-77,4,-69,-5,-61]);
  }
 }
 if(set){
  const [,,deep,mid,bright]=set.shirt;
  poly(deep,[-cuff,top+4,cuff,top+4,w-1,-81,0,-66,-w+2,-81],4);
  poly(mid,[-cuff+4,top+10,0,top+20,cuff-5,top+10,w-7,-100,0,-78,-w+8,-100]);
  for(const y of [top+6,-107])poly(set.metal,[-w-4,y,0,y+11,w+4,y,w+3,y+6,0,y+18,-w-3,y+6]);
  if(set===biomeSets.fox){
   for(const y of [-148,-126,-104]){
    poly('#fff4d6',[-w,y,w,y+13,w,y+19,-w,y+6]);
    poly(set.gem,[w,y,-w,y+13,-w,y+19,w,y+6]);
   }
  }else if(set===biomeSets.sun){
   for(const d of [-1,1]){
    ctx.save();ctx.scale(d,1);
    poly('#fff2cf',[0,-127,w,-151,w-5,-112,3,-86],3);
    poly(set.metal,[4,-121,w,-137,w-3,-128,4,-111]);
    ctx.restore();
   }
  }else if(set===biomeSets.abyss){
   for(const d of [-1,1]){
    ctx.save();ctx.scale(d,1);
    poly(set.metal,[8,-136,24,-144,32,-132,18,-106,24,-95,11,-102,23,-132,16,-134]);
    poly(set.gem,[20,-148,24,-154,28,-148,24,-143]);
    ctx.restore();
   }
  }else if(set===biomeSets.dust){
   poly(set.strap,[-w,-151,0,-131,w,-151,w,-120,0,-97,-w,-120],3);
   poly(set.metal,[-w,-121,0,-109,w,-121,0,-103]);
  }
  biomeTrim(ctx,poly,set,0,-125,19);
  poly(bright,[-w,-92,0,-75,w,-92,0,-68]);
 }
 if(side){
  poly(cloth,[-34,-59,18,-56,30,-63,47,-46,73,-34,98,-30,108,-20,109,-7,99,-2,-32,-2,-36,-21],5);
  poly(shadow,[-33,-51,-16,-49,-10,-30,17,-24,50,-29,65,-15,-32,-10]);
  poly(light,[55,-34,78,-32,98,-26,102,-19,81,-23,61,-21]);
  poly(sole,[-36,-17,63,-14,106,-21,110,-9,99,-2,46,0,-34,0],4);
  if(boot){
   for(const x of [-30,-12,31,51,71,89])poly(ink,[x,-8,x+12,-8,x+12,0,x,0]);
   poly(shadow,[70,-16,79,-32,96,-29,105,-22,101,-18]);
  }else poly(lace,[-13,-40,6,-30,31,-47,38,-41,7,-22,-12,-32]);
  poly(shadow,[-33,-53,-20,-48,-8,-23,-32,-21],2);
  poly(light,[-30,-46,-23,-42,-20,-30,-29,-32]);
  poly(ink,[-32,-21,22,-18,59,-19,99,-24,100,-20,60,-15,21,-14,-32,-17]);
  if(boot){
   poly(light,[1,-47,18,-54,39,-33,19,-27,12,-34]);
   poly(shadow,[5,-43,17,-48,30,-34,20,-31]);
   poly(piping,[-28,-16,65,-13,101,-19,99,-16,64,-10,-27,-13]);
   if(tall){
    poly(shadow,[-24,-52,24,-60,31,-47,-22,-39],3);
    poly(metal,[0,-56,17,-58,19,-43,2,-41],2);
    poly(ink,[5,-52,13,-53,14,-47,6,-46]);
   }
  }else{
   poly(sole,[66,-23,77,-32,96,-29,104,-22,87,-24]);
   poly(light,[-31,-10,18,-9,18,-6,-31,-7]);
   for(const x of [32,44,56])poly(shadow,[x,-8,x+4,-8,x+6,-3,x+2,-3]);
   if(low)poly(light,[-30,-53,5,-50,15,-55,10,-44,-14,-43]);
  }
  if(!tall)for(let i=0;i<3;i++){
   const x=24+i*10,y=-58+i*7;
   stud(x-5,y+9);
   poly(lace,[x,y,x+7,y+2,x-2,y+13,x-8,y+10],2);
  }
 }else{

  poly(cloth,[-w-2,-60,w+2,-60,w+3,-42,toe,-26,toe,-8,toe-6,-2,-inner+4,-2,-inner,-13,-inner,-30,-w,-42],5);
  poly(shadow,[-w,-57,-w+12,-53,-w+11,-32,2,-20,toe-4,-22,toe-5,-10,-inner+2,-11,-inner+2,-30]);
  if(front){
   poly(light,[-inner+7,-24,-12,-30,22,-31,toe-7,-23,14,-25,-12,-22]);
   if(!tall){
    poly(shadow,[-16,top+7,16,top+7,22,-34,-18,-34]);
    for(let y=top+13;y<-34;y+=14){
     stud(-17,y);stud(17,y);
     poly(lace,[-17,y-2,16,y+6,16,y+10,-17,y+2]);
     poly(lace,[16,y-2,-16,y+6,-16,y+10,16,y+2]);
    }
   }
  }else{
   poly(rim,[-10,-59,10,-59,10,-24,-10,-24],3);
   poly(light,[-5,-53,5,-53,5,-31,-5,-31]);
  }
  if(front){
   poly(boot?shadow:sole,[-inner+4,-19,-13,-26,17,-27,toe-5,-20,toe-3,-13,-inner+4,-11]);
   poly(boot?light:cloth,[-19,-21,4,-25,24,-22,12,-21,-7,-20]);
   if(tall)poly(shadow,[-w,-58,w,-49,w,-40,-w,-50],3);
  }else{
   poly(shadow,[-w,-39,-13,-30,14,-30,w,-39,w,-28,9,-20,-12,-20,-w,-27]);
   poly(piping,[-w,-34,-10,-26,9,-26,w,-34,w,-30,9,-22,-10,-22,-w,-30]);
  }
  poly(sole,[-inner,-15,0,-12,toe,-16,toe,-6,toe-7,0,-inner+6,0,-inner,-5],4);
  if(boot)for(let x=-inner+7;x<toe-8;x+=17)poly(ink,[x,-7,x+9,-7,x+9,0,x,0]);
 }
 if(set){
  const [,,deep,mid,bright]=set.shirt;
  if(side){
   poly(deep,[42,-38,68,-29,85,-32,98,-28,77,-19,41,-18],2);
   poly(set.metal,[45,-27,71,-23,94,-29,75,-19,42,-23]);
   poly(mid,[-30,-49,-12,-41,-7,-25,-29,-31]);
  }else{
   poly(mid,[-w,-37,0,-28,w,-37,w,-23,0,-17,-w,-23],3);
   poly(set.metal,[-w,-35,0,-23,w,-35,0,-18]);
  }
 }
 if(costume){
  const accent=costume[7],detail=costume[8];
  if(nightlife[id])nightShoes(ctx,poly,id,female,side,top,w);
  else if(carnivalOutfits[id])carnivalTrim(ctx,poly,id,female,front,false);
  else if(id==='metal'){
   for(const y of tall?[-141,-98,-65]:[-87,-61]){
    poly(ink,[-w,y,w,y-6,w,y+7,-w,y+14]);
    for(let x=-20;x<=20;x+=13)poly(accent,[x,y+4,x+4,y,x+8,y+4,x+4,y+9],1);
   }
  }else if(id==='varsity'){
   poly('#a2223d',[-27,-83,27,-83,27,-72,-27,-72],2);
   poly('#ffedc9',[-27,-72,27,-72,27,-65,-27,-65]);
   if(side)outfitMark(ctx,poly,id,-7,-53,12);
  }else if(id==='hallow'||id==='alive'){
   const y=top+14;
   poly('#43242a',[-w,y,w,y-6,w,y+8,-w,y+17],3);
   poly(accent,[-12,y,9,y-2,9,y+12,-12,y+13],2);
   poly(ink,[-7,y+3,5,y+2,5,y+8,-7,y+9]);
   for(let i=0;i<3;i++){
    const x=(side?44:-20)+i*11;
    poly(id==='alive'?'#936037':'#887b6d',[x,-12,x+6,-25,x+8,-18,x+15,-20,x+8,-12]);
   }
  }else if(id==='survivor'){
   const y=top+16;
   poly('#4a2b28',[-w,y,w,y-6,w,y+10,-w,y+17],3);
   poly(accent,[-13,y-2,10,y-4,10,y+11,-13,y+14],2);
   poly(ink,[-8,y+2,5,y,5,y+7,-8,y+8]);
   for(let i=0;i<3;i++){
    const u=(side?38:-16)+i*10;
    poly('#ab8156',[u,-16,u+13,-24,u+8,-16,u+2,-14]);
   }
  }else if(tall){
   poly(accent,[-cuff,top+6,0,top+16,cuff,top+6,cuff,top+11,0,top+24,-cuff,top+11]);
   outfitMark(ctx,poly,id,0,-116,19);
  }else if(id!=='agent'){
   poly(accent,[-w,top+8,w,top+8,w,top+12,-w,top+12]);
   if(side)outfitMark(ctx,poly,id,-7,-66,13);
  }
  if(side){
   poly(id==='agent'?light:id==='survivor'?'#765138':detail,[-24,-31,0,-21,43,-31,15,-20,-11,-19]);
   poly(light,[68,-28,84,-29,98,-22,84,-25]);
  }else{
   poly(id==='agent'?light:accent,[-w,-21,0,-27,w,-21,0,-23]);
   if(id==='agent')poly(accent,[-16,-43,16,-43,16,-38,-16,-38]);
  }
 }
 if(camp){
  if(side){
   poly('#213662',[-25,-43,-3,-40,17,-30,52,-34,34,-23,5,-19,-12,-29]);
   poly('#d3293e',[-27,-53,-8,-50,-10,-42,-29,-45]);
   poly('#bd2038',[-31,-9,56,-7,103,-13,99,-9,52,-4,-30,-6]);
  }else{
   poly('#213662',[-inner,-12,0,-9,toe,-13,toe,-9,0,-5,-inner,-9]);
   poly('#ca273e',[-13,-60,12,-60,12,-53,-13,-53]);
  }
 }
 ctx.restore();
}
// Palette anchors follow the original sheet's deep shadow, shade, midtone and highlight.
const skinTones={
 porcelain:['Porcelain','#754548','#cf9082','#ffdac2','#fff2dd'],
 fair:['Fair','#713b35','#c97e60','#f7c29a','#ffe6ba'],
 warm:['Original','#6e3429','#c87548','#f8a86b','#ffcf95'],
 olive:['Olive','#53342a','#a96b42','#d69b64','#f4c28b'],
 bronze:['Bronze','#482523','#955035','#c77d4b','#efa974'],
 amber:['Amber','#381c20','#793c29','#a85f39','#d78b56'],
 umber:['Umber','#301920','#582d29','#82442f','#b06a4c'],
 deep:['Deep','#21131c','#40232a','#60332b','#945640']
};
const toneSheets=new WeakMap();
const toneRamps=new Map();
function toneRamp(tone){
 if(toneRamps.has(tone))return toneRamps.get(tone);
 const palette=['#170f18',...skinTones[tone].slice(1)].map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
 const levels=[16,66,134,185,217],ramp=new Uint8ClampedArray(768);
 for(let y=0;y<256;y++){
  let hi=1;
  while(hi<4&&levels[hi]<y)hi++;
  const t=Math.max(0,(y-levels[hi-1])/(levels[hi]-levels[hi-1]));
  for(let c=0;c<3;c++)ramp[y*3+c]=palette[hi-1][c]*(1-t)+palette[hi][c]*t;
 }
 toneRamps.set(tone,ramp);return ramp;
}
function skinSheet(img,tone){
 if(tone==='warm')return img;
 const last=toneSheets.get(img);
 if(last?.tone===tone)return last.sheet;
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
 if(!w||!h)return img;
 const sheet=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
 sheet.width=w;sheet.height=h;
 const ctx=sheet.getContext('2d');
 ctx.drawImage(img,0,0);
 const pixels=ctx.getImageData(0,0,w,h),p=pixels.data,ramp=toneRamp(tone);
 // Warm skin pixels only. Preserve eyes, outlines, transparency and the navy base outfit.
 for(let i=0;i<p.length;i+=4){
  const r=p[i],g=p[i+1],b=p[i+2];
  if(!p[i+3]||r<43||r-g<9||r-b<17||g+16<b)continue;
  const j=((r*3+g*6+b+5)/10|0)*3;
  p[i]=ramp[j];p[i+1]=ramp[j+1];p[i+2]=ramp[j+2];
 }
 ctx.putImageData(pixels,0,0);
 toneSheets.set(img,{tone,sheet});return sheet;
}
function skinPaint(hex,tone){
 if(tone==='warm')return hex;
 const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5),16);
 if(r<43||r-g<9||r-b<17||g+16<b)return hex;
 const j=Math.round((r*3+g*6+b)/10)*3,p=toneRamp(tone);
 return 'rgb('+p[j]+','+p[j+1]+','+p[j+2]+')';
}
const KEEPER_IDLE_MS=3400;
function keeperFit(style,headwear){return (['ringmaster','harlequin','fool'].includes(headwear) ? .915 : headwear!=='none'||['hawk','quiff','buns','curls'].includes(style) ? .952 : style==='wild' ? .974 : style==='none' ? 1 : .99)}
function modelFrame(ctx,img,female,dir,phase,still=false,style="none",color="ebony",shirt="base",dye="pine",bottom="original",bottomColor="denim",face="classic",shoe="bare",shoeColor="leather",skin="warm",headwear="none",facewear="none",beard="none",makeup="none",lip="match"){
 const side=dir==='left'||dir==='right',front=!side&&dir!=='up'&&dir!=='idleBack';
 if(!Object.hasOwn(skinTones,skin))skin="warm";
 img=profileFace(skinSheet(img,skin),face,female,front,side);
 const mid=front?(female?956:374):side?(female?1108:221):(female?1550:665);
 const base=front?1026:830,scale=(front ? .25 : .287)*keeperFit(style,headwear);
 const t=phase*2*Math.PI,walk=!still&&dir!=='idle'&&dir!=='idleBack';
 const bob=still?0:walk?6*Math.sin(t*2):0,breath=still||walk?0:Math.sin(t)*.009;
 const dress=part=>profileShirt(ctx,shirt,dye,mid,female,front,part,walk?Math.cos(t-.24):0,skin);
 const hair=()=>{
  if(female&&(front||side)&&!fullFaceMasks.has(facewear))drawMakeup(ctx,mid,side,face,makeup,lip);
  if(headwear!=='veil'&&headwear!=='rain'){
   ctx.save();
   const fitted=!(headwear==="aerobic"||(headwear==="mall"&&female))&&headwear!=='none'&&headwear!=='bow'&&headwear!=='fool'&&headwear!=='survivor';
   if(fitted){
    const crown=front?(female?145:122):(female?60:45);
    // Tuck the crown under the brim, leaving room for curls and braids below.
    ctx.beginPath();
    ctx.moveTo(mid-59,crown+25);ctx.lineTo(mid+59,crown+25);
    ctx.lineTo(mid+88,crown+65);ctx.lineTo(mid+160,crown+80);
    ctx.lineTo(mid+160,crown+325);ctx.lineTo(mid-160,crown+325);
    ctx.lineTo(mid-160,crown+80);ctx.lineTo(mid-88,crown+65);
    ctx.closePath();ctx.clip();
   }
   drawProfileHair(ctx,style,color,mid,female,side,front,walk?Math.sin(t-.5):0,fitted);
   ctx.restore();
  }
  if(!female&&(front||side)&&!fullFaceMasks.has(facewear))drawFacialHair(ctx,mid,side,face,beard,color);
  drawAccessory(ctx,facewear,mid,female,front,side,0,true);
  drawAccessory(ctx,headwear,mid,female,front,side,walk?Math.sin(t-.4):0);
 };
 const hip=front?600:458;
 ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
 ctx.save();
 ctx.scale(ctx.canvas.width/160,ctx.canvas.height/240);
 ctx.translate(80,234);
 ctx.scale(dir==='left'?-scale:scale,scale);
 ctx.translate(-mid,-base);
 // Crop in sheet coordinates. No resampling of the underlying assets on disk.
 const piece=(x,y,w,h)=>ctx.drawImage(img,x,y,w,h,x,y,w,h);
 const shod=shoe!=='bare'&&Object.hasOwn(shoeStyles,shoe);
 const footEnd=shod?base-(front?48:40):base+5;
 const footwear=(sign,section)=>profileShoe(ctx,shoe,shoeColor,mid,base,front,side,female,sign,section,!!outfit&&outfit.hem>outfit.knee);
 const outfit=bottom!=='original'&&Object.hasOwn(bottomStyles,bottom)?lowerOutfit(ctx,mid,female,front,side,bottom,bottomColor,walk?Math.sin(t):0):null;
 const clothed=shirt!=='base'&&Object.hasOwn(shirtStyles,shirt);
 function armDetails(sign){
  const jacket=['miami','racer','mall'].includes(shirt)||(!female&&['vixen','nocturne','goth'].includes(shirt));
  if(!jacket&&shirt!=='alive'&&shirt!=='hallow'&&shirt!=='varsity'&&shirt!=='metal')return;
  const wrap=shirt==='alive',sleeve=jacket||shirt==='hallow'||shirt==='varsity';
  const y=side?356:front?486:346;
  const x=side?151:front?(female?94:106):(female?75:84);
  ctx.save();
  if(!side){ctx.translate(mid,0);ctx.scale(sign,1)}
  ctx.translate(x,y);ctx.globalCompositeOperation='source-atop';
  const w=side?95:90;
  if(sleeve){
   const c=shirt==='varsity'?'#f0d9b8':outfitPalette(shirt,female,0)[3];
   const dark=shirt==='varsity'?'#b69185':outfitPalette(shirt,female,0)[2];
   const h=side?80:front?83:63;
   // Retain the sprite's dark contour and muscle shading under the fabric.
   ctx.globalAlpha=.91;
   ctx.fillStyle=c;ctx.fillRect(0,-65,w,65+h);
   ctx.globalAlpha=.9;
   ctx.fillStyle=dark;ctx.fillRect(0,-65,side?21:14,h+65);
   for(const j of [0,19,43]){
    ctx.fillStyle=dark;ctx.beginPath();ctx.moveTo(0,j-4);ctx.lineTo(60,j+4);ctx.lineTo(0,j+9);ctx.fill();
   }
   ctx.fillStyle=shirt==='varsity'?'#fff4d4':outfitPalette(shirt,female,0)[4];
   ctx.beginPath();ctx.moveTo(18,12);ctx.lineTo(50,18);ctx.lineTo(30,19);ctx.lineTo(24,34);ctx.fill();
   ctx.fillStyle=outfitPalette(shirt,female,0)[3];ctx.fillRect(0,h-17,w,19);
   ctx.fillStyle=jacket?nightlife[shirt][7]:shirt==='varsity'?'#ffe9bc':'#28202b';ctx.fillRect(0,h-11,w,5);
   ctx.fillStyle='#191523';ctx.fillRect(0,h,w,4);
  }else{
   if(wrap)ctx.globalAlpha=.94;
   const h=wrap?15:11;
   ctx.translate(0,side?28:front?45:22);
   for(let i=0;i<(wrap?4:2);i++){
    ctx.fillStyle=wrap?(i%2?'#c1a58a':'#f5dfb5'):'#241b2a';
    ctx.fillRect(0,i*h,w,h+1);
    ctx.fillStyle=wrap?'#6b3f38':'#c9c1c4';
    if(wrap){
     ctx.beginPath();ctx.moveTo(0,i*h);ctx.lineTo(w,i*h+8);ctx.lineTo(0,i*h+4);ctx.fill();
    }else for(let u=8;u<w;u+=14)ctx.fillRect(u,i*h+3,6,5);
   }
   if(wrap&&sign>0){ctx.fillStyle='#8b2731';ctx.fillRect(side?47:32,12,10,21);ctx.fillRect(side?41:25,19,21,7)}
  }
  ctx.restore();
 }
 function upper(limit){
  ctx.save();
  if(clothed){
   const neck=front?(female?316:293):(female?208:194);
   const hem=front?(female?580:566):(female?425:418);
   const width=front?(female?96:104):(female?80:86);
   // Keep the face, neckline, lower arms and waistband. Omit the base top.
   ctx.beginPath();
   if((female&&['vixen','goth','nocturne','aerobic'].includes(shirt))||shirt==='metal'||(shirt==='alive'&&female)||shirt==='survivor'||shirt==='tank'||(shirt==='camp'&&!female)){
    ctx.rect(mid-210,0,420,neck+68);
    ctx.rect(mid-210,neck+68,210-width+10,limit-neck-68);
    ctx.rect(mid+width-10,neck+68,210-width+10,limit-neck-68);
   }else{
   for(const [x,y] of [[-210,0],[210,0],[210,neck-3],[45,neck-3],[45,neck+15],[0,neck+55],[-45,neck+15],[-45,neck-3],[-210,neck-3]])ctx.lineTo(mid+x,y);
   ctx.closePath();
   ctx.rect(mid-210,neck+96,210-width,limit-neck-96);
   ctx.rect(mid+width,neck+96,210-width,limit-neck-96);
   }
   ctx.rect(mid-width,hem-17,width*2,limit-hem+17);
   ctx.clip();
  }
  piece(mid-210,0,420,limit);
  ctx.restore();
 }
 if(!walk&&!side){
  ctx.translate(mid,hip);ctx.scale(1+breath*.6,1+breath);ctx.translate(-mid,-hip);
  upper(hip);armDetails(-1);armDetails(1);if(!outfit)dress('body');hair();
  ctx.restore();ctx.save();
  ctx.scale(ctx.canvas.width/160,ctx.canvas.height/240);ctx.translate(80,234);ctx.scale(scale,scale);ctx.translate(-mid,-base);
  const overlap=clothed?3:0;
  if(outfit){
   const edge=front?(female?111:125):99;
   ctx.save();ctx.beginPath();
   ctx.rect(mid-210,hip-3,210-edge,100);
   ctx.rect(mid+edge,hip-3,210-edge,100);
   ctx.rect(mid-210,outfit.hem-6,420,base-outfit.hem+12);ctx.clip();
   piece(mid-210,hip-3,420,footEnd-hip+3);ctx.restore();
   for(const sign of [-1,1]){outfit.leg(sign);outfit.leg(sign,true);if(shod)footwear(sign)}
   ctx.translate(mid,hip);ctx.scale(1+breath*.6,1+breath);ctx.translate(-mid,-hip);
   outfit.waist();dress('body');
  }else{
   piece(mid-210,hip-overlap,420,footEnd-hip+overlap);
   if(shod)for(const sign of [-1,1])footwear(sign);
  }
 }else if(!side){
  // Both views share the same gait. Reverse projected depth when walking away.
  const view=front?1:-1,unit=front?1:.83;
  const split=front?(female?604:632):(female?465:487);
  const knee=front?782:618,heel=front?944:768;
  const shoulder=front?393:269,end=front?683:532;
  const width=front?(female?108:122):96;
  const sway=unit*11*Math.sin(t-.12);
  const drop=unit*3.4*Math.cos(2*t-.82);
  const lean=.012*Math.sin(t-.3);
  const clip=points=>{
   ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);
   ctx.closePath();ctx.clip();
  };
  const outline=front?[
   [female?78:94,393],[female?82:94,437],[female?98:110,481],
   [female?115:131,543],[female?100:110,588],[female?111:126,683]
  ]:[
   [female?60:79,269],[female?61:77,310],[female?64:78,348],
   [female?78:84,399],[female?91:103,441],[96,477],[96,532]
  ];
  const contour=sign=>outline.map(([x,y])=>[mid+sign*x,y]);
  function torso(){
   ctx.translate(mid+sway,split+drop);
   ctx.transform(1,lean,sway*.00085,1,0,0);
   ctx.translate(-mid,-split);
  }
  function arm(sign){
   // Let the hand trail the opposite leg and move inward on the forward swing.
   const reach=-view*sign*Math.cos(t-.24);
   const pivot=mid+sign*(outline[0][0]+25);
   ctx.save();torso();
   ctx.translate(pivot,shoulder);
   ctx.transform(1+.045*reach,0,-sign*(.01+.041*reach),1+.033*reach-.012*reach*reach,0,0);
   ctx.translate(-pivot,-shoulder);
   clip([[pivot-sign*24,shoulder-3],...contour(sign),[mid+sign*210,end],[mid+sign*210,shoulder-3]]);
   piece(mid-210,shoulder-3,420,end-shoulder+5);armDetails(sign);
   ctx.restore();
  }
  for(const sign of [-1,1]){
   // 58% stance leaves a brief interval with both feet on the ground.
   // Zero endpoint velocity on the swing arc avoids a snap at touchdown.
   const u=(phase+(sign<0 ? .5 : 0))%1;
   const swing=Math.max(0,(u-.58)/.42);
   const depth=u<.58?Math.cos(Math.PI*u/.58):-Math.cos(Math.PI*swing);
   const lift=Math.sin(Math.PI*swing)**2;
   const roll=lift*(1+.35*Math.cos(Math.PI*swing));
   const sole=base-unit*(13*(1-view*depth)+21*roll);
   const bend=knee+drop*.55-unit*(5*(1-view*depth)+17*lift);
   const inside=-sign*(front?(female?29:36):24);
   const track=inside-sign*unit*5*lift+(shod?sign*(front?6:female?15:8):0);
   const joint=inside*.57+sway*.34-sign*unit*5*lift+(shod&&!front?sign*(female?8:4):0);
   const hipY=split+drop+lean*sign*width*.5;
   // Match positions at each joint, allowing a small heel roll.
   const anchors=[[split,sway,hipY],[knee,joint,bend],
    [heel,track,sole-(base-heel)+unit*5*roll],[base+5,track,sole+5]];
   for(let j=1;j<anchors.length;j++){
    const [y0,x0,h0]=anchors[j-1],[y1,x1,h1]=anchors[j];
    const shear=(x1-x0)/(y1-y0),stretch=(h1-h0)/(y1-y0);
    ctx.save();
    ctx.transform(1,0,shear,stretch,x0-y0*shear,h0-y0*stretch);
    const w=j===1?width:150;
    const from=outfit?Math.max(y0-2,outfit.hem-6):y0-2;
    const to=shod?Math.min(footEnd,y1+1):y1+1;
    if(from<to)piece(sign<0?mid-w:mid,from,w,to-from);
    if(outfit&&j<3)outfit.leg(sign,j===2);
    if(shod&&j>=2)footwear(sign,j);
    ctx.restore();
   }
  }
  arm(-1);arm(1);
  ctx.save();torso();ctx.save();
  clip([[mid-210,0],[mid+210,0],[mid+210,shoulder+6],...contour(1),
   ...contour(-1).reverse(),[mid-210,shoulder+6]]);
  upper(split+2);ctx.restore();
  outfit?.waist();dress('body');hair();
  ctx.restore();
 }else{
  const ox=female?887:0,sy=female?16:0;
  ctx.translate(ox,0);
  const sprite=(x,y,w,h)=>ctx.drawImage(img,x+ox,y,w,h,x,y,w,h);
  const poly=points=>{ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath()};
  const paint=(color,points)=>{poly(points);ctx.fillStyle=skinPaint(color,skin);ctx.fill()};
  function leg(far){
   const u=(phase+(far ? 0.5:0))%1;
   const stride=walk?(u<.5?1-4*u:Math.cos(2*Math.PI*u)):0;
   const lift=walk&&u>.5?-Math.sin(2*Math.PI*u):0;
   const foot=base-62*lift,ankle=114*stride;
   const knee=ankle*.5+lift*59+12,ky=610-34*lift+bob;
   ctx.save();
   if(far)ctx.filter='brightness(.68)';
   // Two connected transforms with an identical knee anchor.
   for(const [a,b,xa,xb,ya,yb] of [[467,610,0,knee,467+bob,ky],[610,830,knee,ankle,ky,foot]]){
    ctx.save();const shear=(xb-xa)/(b-a),height=(yb-ya)/(b-a);
    ctx.transform(1,0,shear,height,xa-a*shear,ya-a*height);
    if(outfit&&outfit.hem>610){
     if(a===610)sprite(130,outfit.hem-7,165,shod?footEnd-outfit.hem+7:836-outfit.hem);
    }else if(a===467){
     // The source hand overlaps both the shorts and thigh. Reconstruct
     // that whole band with a continuous outline and tapered shadows.
     sprite(135,538,155,73);
     const hem=female?474:495;
     paint('#1b1017',[[158,466],[276,466],[272,510],[265,539],[161,539],[165,493]]);
     paint('#c87548',[[171,hem],[268,hem],[265,513],[257,540],[170,540]]);
     paint('#f8a86b',[[177,hem],[265,hem],[260,514],[251,540],[176,540]]);
     paint('#de8e56',[[187,hem],[197,hem],[204,540],[196,540]]);
     paint('#101329',[[158,465],[276,465],[274,hem+4],[211,hem+2],[166,hem+5]]);
     paint('#222849',[[164,465],[269,465],[268,hem-2],[215,hem-4],[170,hem]]);
    }else sprite(130,609,165,shod?footEnd-609:227);
    if(outfit)outfit.leg(1,a===610);
    if(shod&&a===610)footwear(1);
    ctx.restore();
   }
   ctx.restore();
  }
  function arm(far){
   const angle=walk?(far?-1:1)*Math.cos(t)*.43:0;
   ctx.save();ctx.translate(201,241+sy+bob);ctx.rotate(angle);ctx.translate(-201,-241-sy);
   ctx.save();
   if(far){
    // A shaded, outlined arm stays matte even where canvas filters are unavailable.
    const edge=female?[[169,249],[218,248],[221,334],[217,354],[232,408],[232,454],[251,481],[251,519],[238,531],[211,530],[198,517],[198,468],[180,395],[170,343]]:
     [[158,237],[225,232],[228,323],[216,348],[229,393],[229,454],[248,475],[248,512],[234,523],[202,523],[187,510],[187,456],[163,368]];
    paint('#221016',edge);
    poly(edge);ctx.clip();
    paint('#a95c39',[[168,258],[214,259],[209,352],[222,398],[222,455],[241,478],[241,507],[232,517],[206,517],[195,505],[194,457],[169,360]]);
    paint('#d38450',[[183,354],[208,357],[220,404],[220,460],[239,481],[237,502],[225,502],[222,491],[206,490],[207,455],[188,391]]);
    for(const x of [207,219,231])paint('#6e3429',[[x,498],[x+4,498],[x+6,519],[x,519]]);
    poly(edge);ctx.lineWidth=10;ctx.strokeStyle="#221016";ctx.stroke();
    armDetails(-1);ctx.restore();dress('far');ctx.restore();return;
   }

   const contour=female?[[166,254],[182,233],[211,230],[231,253],[222,322],[216,351],[233,413],[233,453],[254,482],[251,521],[216,531],[199,504],[202,448],[178,373],[171,325]]:[[157,244],[174,214],[206,207],[231,229],[234,264],[229,320],[218,350],[230,451],[248,475],[248,514],[220,525],[188,515],[190,452],[165,370]];
   poly(contour);ctx.fillStyle=skinPaint("#eda16b",skin);ctx.fill();ctx.clip();sprite(148,200,112,335);poly(contour);ctx.lineWidth=9;ctx.strokeStyle="#241018";ctx.stroke();armDetails(1);ctx.restore();dress("sleeve");ctx.restore();
  }
  arm(true);leg(true);leg(false);
  ctx.save();ctx.translate(0,bob);
  ctx.save();
  if(clothed){ctx.beginPath();ctx.rect(120,0,190,female?221:200);ctx.rect(120,403,190,70);ctx.clip()}
  // Replace the baked-in arm with a continuous back contour. Leave the
  // chest, abdomen and hip silhouette from the turnaround visible.
  ctx.save();
  poly([[132,25],[297,25],[297,470],[236,470],[236,378],[229,356],[237,289],[226,225+sy],[132,225+sy]]);
  ctx.clip();sprite(132,25,165,445);ctx.restore();
  const top=225+sy;
  paint('#170e16',[[156,top-1],[236,top-1],[240,283],[232,352],[243,421],[242,470],[163,470],[155,450],[155,422],[170,391],[170,355],[148,277],[148,top+12]]);
  paint('#c87848',[[161,top-2],[230,top-2],[240,285],[233,355],[243,419],[170,409],[177,384],[177,351],[155,272],[155,top+12]]);
  paint(female?'#f3a56e':'#ee9c62',[[174,top],[231,top],[239,286],[231,355],[242,419],[201,411],[190,386],[192,349],[174,301]]);
  paint('#ad5938',[[158,267],[187,277],[207,271],[189,296],[175,292],[178,321]]);
  paint('#ffb77b',[[202,345],[226,331],[233,334],[229,360],[236,396],[219,389],[218,366]]);
  if(female){
   paint('#11142c',[[154,top-1],[236,top-1],[244,324],[169,324],[154,277]]);
   paint('#242949',[[160,top],[233,top],[239,310],[174,309],[160,275]]);
  }
  const belt=female?392:382;
  paint('#11142c',[[172,belt],[242,belt+15],[242,470],[166,470],[160,449],[160,425]]);
  paint('#222849',[[174,belt+9],[241,belt+23],[241,470],[170,470],[163,449],[163,427]]);
  paint('#191e3c',[[169,belt+18],[179,belt+36],[181,452],[194,470],[167,470],[161,444],[161,429]]);
  if(female)paint('#242949',[[200,251],[225,252],[237,277],[226,306],[202,287]]);
  if(female)paint('#242949',[[229,254],[237,260],[240,285],[229,285]]);
  ctx.restore();outfit?.waist();dress('side');ctx.restore();arm(false);

  ctx.save();ctx.translate(221-mid,bob);hair();ctx.restore();
 }
 ctx.restore();
}
if(typeof window.customElements!=='undefined')customElements.define('profile-motion',class extends HTMLElement{
 static get observedAttributes(){return ['pose']}
 attributeChangedCallback(){if(this.isConnected&&this.ctx)this.start()}
 connectedCallback(){
  const canvas=document.createElement('canvas');
  canvas.width=320;canvas.height=480;
  this.replaceChildren(canvas);this.ctx=canvas.getContext('2d');
  this.observer=new IntersectionObserver(entries=>{this.visible=entries[0].isIntersecting;this.start()});
  this.observer.observe(this);
 }
 disconnectedCallback(){this.visible=false;this.observer?.disconnect();cancelAnimationFrame(this.tick)}
 start(){
  cancelAnimationFrame(this.tick);
  if(!this.visible||!this.isConnected)return;
  const dir=this.getAttribute('pose'),female=this.dataset.model==='female';
  const img=dir==='idle'||dir==='down'?this.parentElement.querySelector('img'):this.turn;
  if(!img){
   this.turn=new Image();this.turn.onload=()=>this.start();
   this.turn.src='assets/profile/turnaround.png';return;
  }
  if(!img.complete||!img.naturalWidth){
   if(img!==this.turn&&!img.complete)img.addEventListener('load',()=>this.start(),{once:true});
   return;
  }
  const stopped=habitatMotionReduced(),period=dir==='idle'?KEEPER_IDLE_MS:(dir==='down'||dir==='up')?1120:960,begin=performance.now();
  let last=-100;
  const run=now=>{
   if(!this.visible||!this.isConnected)return;
   if(now-last>=32){
    modelFrame(this.ctx,img,female,dir,Math.max(0,now-begin)%period/period,stopped,this.dataset.hair,this.dataset.color,this.dataset.shirt,this.dataset.dye,this.dataset.bottom,this.dataset.bottomColor,this.dataset.face,this.dataset.shoe,this.dataset.shoeColor,this.dataset.skin,this.dataset.headwear,this.dataset.facewear,this.dataset.beard,this.dataset.makeup,this.dataset.lip);
    this.classList.add('ready');last=now;
   }
   if(!stopped)this.tick=requestAnimationFrame(run);
  };
  run(begin);
 }
});

const characterScenes=[
 ['woodland','Woodland Grove',0],['spirit','Spirit Hollow',3],
 ['lagoon','Moonlit Lagoon',10],['temple','Sunfall Canyon',25]
];
function characterSelection(){
 const choice=P.profile?.character;
 const model=choice?.model==='female'?'female':'male';
 const look=choice?.looks?.[model];
 function accessory(slot,legacy){
  const value=look?.[slot];
  if(value===undefined&&look?.shirt===legacy&&bundledAccessory(legacy,slot))return legacy;
  return Object.hasOwn(modelAccessories[slot][model],value)&&availableLook(slot,value)?value:'none';
 }
 return {model,headwear:accessory('headwear','veil'),facewear:accessory('facewear','agent'),face:Object.hasOwn(faceShapes,look?.face)?look.face:'classic',
  skin:Object.hasOwn(skinTones,look?.skin)?look.skin:"warm",
  makeup:model==='female'&&Object.hasOwn(makeupStyles,look?.makeup)?look.makeup:'none',
  lip:model==='female'&&Object.hasOwn(lipColors,look?.lip)?look.lip:'match',
  beard:model==="male"&&Object.hasOwn(beardStyles,look?.beard)?look.beard:"none",
  hair:Object.hasOwn(modelHair[model],look?.hair)?look.hair:'none',
  shoe:Object.hasOwn(shoeStyles,look?.shoe)&&availableLook("shoe",look.shoe)?look.shoe:'bare',
  shoeColor:Object.hasOwn(shoeColors,look?.shoeColor)?look.shoeColor:'leather',
  bottom:Object.hasOwn(bottomStyles,look?.bottom)&&availableLook("bottom",look.bottom)?look.bottom:'original',
  bottomColor:Object.hasOwn(bottomColors,look?.bottomColor)?look.bottomColor:'denim',
  shirt:Object.hasOwn(shirtStyles,look?.shirt)&&availableLook("shirt",look.shirt)?look.shirt:'base',
  dye:Object.hasOwn(shirtColors,look?.dye)?look.dye:'pine',
  color:Object.hasOwn(hairColors,look?.color)?look.color:'ebony',
  scene:characterScenes.find(([key,,wins])=>key===choice?.scene&&P.wins>=wins)||characterScenes[0]};
}
function saveCharacter(automatic=false){
 if(!P.profile?.character&&!GAME_PREVIEW)P.profile={...P.profile,character:{model:'male',looks:{}}};
 const saved=save();
 const status=$('character-save-status');
 if(status)status.textContent=GAME_PREVIEW?'Saving is off in preview mode.':!saved?
  'Save failed. Check browser storage and try again.':
  automatic?'Autosaved':'Character saved on this device.';
 return saved;
}
function chooseCharacter(key,value,control){
 const {model,scene,hair,color,shirt,dye,bottom,bottomColor,face,shoe,shoeColor,skin,headwear,facewear,beard,makeup,lip}=characterSelection();
 if(key==='model'&&!['male','female'].includes(value))return false;
 if(key==='scene'&&!characterScenes.some(([id,,wins])=>value===id&&P.wins>=wins))return false;
 const character={model,scene:scene[0],looks:{...P.profile?.character?.looks}};
 const options={...(model==='male'?{beard:beardStyles}:{makeup:makeupStyles,lip:lipColors}),headwear:modelAccessories.headwear[model],facewear:modelAccessories.facewear[model],skin:skinTones,shoe:shoeStyles,shoeColor:shoeColors,face:faceShapes,hair:modelHair[model],color:hairColors,shirt:shirtStyles,dye:shirtColors,bottom:bottomStyles,bottomColor:bottomColors};
 if(Object.hasOwn(options,key)){
  if(typeof value!=='string'||!Object.hasOwn(options[key],value)||!availableLook(key,value))return false;
  character.looks[model]={hair,color,shirt,dye,bottom,bottomColor,face,shoe,shoeColor,skin,headwear,facewear,...(model==='male'?{beard}:{makeup,lip}),[key]:value};
 }else if(key==='model'||key==='scene')character[key]=value;
 else return false;
 P.profile={...P.profile,character};
 const panel=$('character-creator');
 if(panel){
  const group=visibleCreatorGroup(panel.dataset?.group,character.model)?panel.dataset.group:'face';
  if(panel.dataset)panel.dataset.group=group;
  const motion=panel.querySelector?.('profile-motion');
  if(motion&&key!=='model'&&key!=='scene'){
   motion.dataset[key]=value;
   if(habitatMotionReduced())motion.start?.();
   panel.querySelector('.creator-options').innerHTML=creatorOptions(group);
  }else panel.innerHTML=characterControls(panel.dataset?.pose,group);
  if(control)panel.querySelector?.('[data-option="'+value+'"]')?.focus({preventScroll:true});
 }
 saveCharacter(true);
 return true;
}
const creatorGroups={
 face:['Face &amp; Skin',faceShapes,'skin',skinTones],hair:['Hair',hairStyles,'color',hairColors,'none'],
 makeup:['Makeup',makeupStyles,'lip',lipColors,'none'],
 beard:['Facial Hair',beardStyles,'color',hairColors,'none'],
 headwear:['Headwear',sharedHats],facewear:['Facewear',sharedFrames],
 shirt:['Tops',shirtStyles,'dye',shirtColors,'base'],
 bottom:['Bottoms',bottomStyles,'bottomColor',bottomColors,'original'],
 shoe:['Shoes',shoeStyles,'shoeColor',shoeColors,'bare'],scene:['Scenes']
};
function visibleCreatorGroup(group,model){
 return Object.hasOwn(creatorGroups,group)&&(group!=='beard'||model==='male')&&(group!=='makeup'||model==='female');
}
function creatorOptions(group){
 const look=characterSelection();
 if(!visibleCreatorGroup(group,look.model))return '';
 const [title,shared,key,palette,plain]=creatorGroups[group];
 const styles=group==='hair'?modelHair[look.model]:modelAccessories[group]?.[look.model]||shared;
 if(group==='scene'){
  return `<div class="character-scenes">${characterScenes.map(([id,label,wins])=>`<button type="button" data-option="${id}" aria-pressed="${id===look.scene[0]}" ${P.wins<wins?'disabled':''} onclick="chooseCharacter('scene','${id}',this)"><img alt="" src="${pixelArtUrl('assets/care/enclosures/'+id+'.webp')}"><span>${label}</span><small>${P.wins<wins?P.wins+' / '+wins+' hunt wins':id===look.scene[0]?'Selected':'Unlocked'}</small></button>`).join('')}</div>`;
 }
 const colors=key&&look[group]!==plain&&!Object.hasOwn(biomeSets,look[group]);
 const paletteTitle=group==='makeup'?'Lip color':group==='beard'?'Hair and beard color':group==='face'?'Skin tone':title+' color';
 return `<div class="creator-selection" aria-live="polite"><strong>${styles[look[group]]}</strong>${colors?'<span>'+(group==='face'?'Skin · ':group==='makeup'?'Lips · ':'')+palette[look[key]][0]+'</span>':''}</div>
 ${group==='makeup'&&fullFaceMasks.has(look.facewear)?'<small>Remove the mask to see your makeup.</small>':''}
 ${group==='beard'&&fullFaceMasks.has(look.facewear)?'<small>Remove your face mask to see facial hair.</small>':''}
 <div class="creator-cards" role="group" aria-label="${title} options">${Object.entries(styles).filter(([id])=>availableLook(group,id)).map(([id,label])=>`<button type="button" data-option="${id}" aria-pressed="${look[group]===id}" onclick="chooseCharacter('${group}','${id}',this)"><look-sample aria-hidden="true" data-group="${group}" data-id="${id}"></look-sample>${label}</button>`).join('')}</div>
 ${colors?`<div class="creator-colors" role="group" aria-label="${paletteTitle}">${Object.entries(palette).map(([id,[label,,dark,shade,light]])=>`<button type="button" data-option="${key==='skin'?'skin-':''}${id}" title="${label}" aria-label="${label}" aria-pressed="${look[key]===id}" onclick="chooseCharacter('${key}','${id}',this)"><i style="background:linear-gradient(135deg,${light} 25%,${shade} 25% 72%,${dark} 72%)"></i></button>`).join('')}</div>`:''}`;
}
function creatorGroup(group,button){
 if(!visibleCreatorGroup(group,characterSelection().model))return;
 const panel=button.closest('#character-creator');
 panel.dataset.group=group;
 for(const b of panel.querySelectorAll('[data-group-button]'))b.setAttribute('aria-pressed',String(b===button));
 panel.querySelector('.creator-options').innerHTML=creatorOptions(group);
}
// Share the two sprite sheets. Draw each sample once when its category opens.
const sampleSheets={};
if(typeof window.customElements!=='undefined')customElements.define('look-sample',class extends HTMLElement{
 connectedCallback(){
  const {group,id}=this.dataset,side=group==='shoe'||(group==='hair'&&id==='tail');
  const file=side?'turnaround.png':'character-models.webp';
  if(!sampleSheets[file]){
   const image=new Image();
   image.src='assets/profile/'+file;
   sampleSheets[file]=image;
  }
  const img=sampleSheets[file];
  const paint=()=>{
   if(!this.isConnected||!img.naturalWidth)return;
   const look={...characterSelection(),[group]:id};
   const frame=document.createElement('canvas'),tile=document.createElement('canvas');
   frame.width=320;frame.height=480;tile.width=tile.height=112;
   modelFrame(frame.getContext('2d'),img,look.model==='female',side?'right':'idle',0,true,
    ['hair','headwear','facewear'].includes(group)?look.hair:'none',look.color,group==='shirt'?look.shirt:'base',look.dye,
    group==='bottom'?look.bottom:'original',look.bottomColor,['face','beard','makeup'].includes(group)?look.face:'classic',group==='shoe'?id:'bare',look.shoeColor,look.skin,group==='headwear'?id:'none',group==='facewear'?id:'none',look.beard,look.makeup,look.lip);
   const [x,y,size]={makeup:[111,34,98],beard:[108,24,104],headwear:[91,0,138],facewear:[104,8,112],face:[101,3,118],hair:side?[77,0,148]:['waves','braids'].includes(id)?[87,0,146]:[91,0,138],shirt:[69,88,182],bottom:[44,212,232],shoe:[93,345,130]}[group];
   const ctx=tile.getContext('2d');ctx.imageSmoothingEnabled=false;
   ctx.drawImage(frame,x,y,size,size,0,0,112,112);this.replaceChildren(tile);
  };
  if(img.complete)paint();else img.addEventListener('load',paint,{once:true});
 }
});
function characterControls(pose='idle',group='face'){
 if(!visibleCreatorGroup(group,characterSelection().model))group='face';
 if(!Object.hasOwn(modelDirections,pose))pose='idle';
 const {model,scene,hair,color,shirt,dye,bottom,bottomColor,face,shoe,shoeColor,skin,headwear,facewear,beard,makeup,lip}=characterSelection();
 const image=key=>pixelArtUrl('assets/care/enclosures/'+key+'.webp');
 return `<div class="creator-preview"><div class="character-stage" style="background-image:url('${image(scene[0])}')">
 <span class="character-crop ${model}"><img src="assets/profile/character-models.webp" alt="${model==='male'?'Male':'Female'} character" width="1330" height="1182"></span>
 <profile-motion data-makeup="${makeup}" data-lip="${lip}" data-beard="${beard}" data-headwear="${headwear}" data-facewear="${facewear}" data-skin="${skin}" data-shoe="${shoe}" data-shoe-color="${shoeColor}" data-face="${face}" data-bottom="${bottom}" data-bottom-color="${bottomColor}" data-shirt="${shirt}" data-dye="${dye}" data-hair="${hair}" data-color="${color}" data-model="${model}" pose="${pose}" aria-hidden="true"></profile-motion>
 <span class="character-caption">${scene[1]}</span></div>
 <div class="model-directions" role="group" aria-label="Movement preview">${Object.entries(modelDirections).map(([id,label])=>`<button type="button" data-pose-button aria-pressed="${pose===id}" onclick="modelPreview('${id}',this)">${label}</button>`).join('')}</div>
 <div style="display:flex;align-items:center;gap:10px;margin-top:8px">
  <button type="button" style="flex:0 0 50%;padding:5px;color:#ffda91;border-color:#c99b57" onclick="saveCharacter()" ${GAME_PREVIEW?'disabled':''}>Save Character</button>
  <small id="character-save-status" role="status" aria-live="polite">${GAME_PREVIEW?'Saving is off in preview mode.':storage?'Autosave on':'Storage unavailable'}</small>
 </div>
 </div><div class="creator-tools"><div class="character-pair" role="group" aria-label="Character model">${['male','female'].map(id=>`<button type="button" data-option="${id}" aria-pressed="${model===id}" onclick="chooseCharacter('model','${id}',this)">${id==='male'?'Male':'Female'}</button>`).join('')}</div>
 <div class="creator-groups" role="group" aria-label="Customize">${Object.entries(creatorGroups).filter(([id])=>visibleCreatorGroup(id,model)).map(([id,[label]])=>`<button type="button" data-group-button="${id}" aria-pressed="${id===group}" onclick="creatorGroup('${id}',this)">${label}</button>`).join('')}</div>
 <div class="creator-options">${creatorOptions(group)}</div></div>`;
}
function characterMenu(){
 return '<details class="panel character-menu"><summary>Character Creator</summary><div id="character-creator">'+characterControls()+'</div></details>';
}
// Atlas rows match the expedition record indices. Saves use stable cosmetic IDs.
const crestStations=[
 {id:'heartwood',name:'Heartwood Throne',tint:'#c4e880'},
 {id:'bell',name:'Sunken Bell',tint:'#73eee4'},
 {id:'signal',name:'Violet Signal',tint:'#ec9dff'},
 {id:'lantern',name:'Lantern Court',tint:'#ffb3c5'},
 {id:'oracle',name:'Oracle’s Flame',tint:'#ffd179'},
 {id:'leviathan',name:'Leviathan’s Gaze',tint:'#69f5ff'}
];
const originalStation={id:'classic',name:'Moonstone',tint:'#cbc0ff'};
const originalStationArt=pixelArtUrl('assets/arena-props/battle-station.webp');
const crestStationArt=pixelArtUrl('assets/arena-props/crest-stations.webp');
const STATION_COST=30,STATION_FRAMES=36;
const shopStations=[
 {id:'neon',name:'Neon Overdrive',collection:'Nightlife ’89',tint:'#7cf5ff',story:'Twin speakers shake the chrome deck as the city lights chase the beat.'},
 {id:'campfire',name:'Last Call at Camp',collection:'Summer Camp Horror',tint:'#ffc177',story:'Embers drift over the old dock. Two eyes glow beneath the crossed axes.'},
 {id:'carnival',name:'Wheel of Misfortune',collection:'Midnight Carnival',tint:'#ffe287',story:'The marquee lights race the wheel. Confetti falls for every unlucky winner.'},
 {id:'eclipse',name:'Crimson Eclipse',collection:'After Dark',tint:'#ff859f',story:'Bats circle the crypt as the blood moon slips into shadow.'}
];
const stations=[...crestStations,...shopStations];
const stationSheet=id=>pixelArtUrl('assets/arena-props/station-'+id+'.webp');
function stationOwned(i){
 if(i===-1)return true;
 const item=stations[i];
 return !!item&&(item.collection?P.profile?.stations?.[item.id]===true:!!realmRecord(i).crest);
}
function stationAvailable(i){
 return i===-1||(Number.isInteger(i)&&!!stations[i]&&(stationOwned(i)||testWardrobe()));
}
function selectedStation(){
 const i=stations.findIndex(s=>s.id===P.profile?.station);
 return stationAvailable(i)?i:-1;
}
// Crop before scaling. Moving a full-height strip with CSS can expose parts
// of adjacent frames when layout or zoom lands on fractional pixels.
function stationFrameAt(now){
 return motionReduced()?0:Math.floor(now*STATION_FRAMES/3000)%STATION_FRAMES;
}
function paintStationFrame(ctx,image,frame,x,y,w,h){
 ctx.drawImage(image,0,frame*78,188,78,x,y,w,h);
}
function installStationPreviews(){
 const visibleStations=new Set();
 let tick=0,lastStep=-1;
 function animateStations(now){
  tick=0;
  const step=stationFrameAt(now);
  if(step!==lastStep){
   lastStep=step;
   for(const preview of visibleStations)preview.paint(step);
  }
  if(visibleStations.size&&!motionReduced())tick=requestAnimationFrame(animateStations);
 }
 function syncStations(){
  if(tick)cancelAnimationFrame(tick);
  tick=0;lastStep=-1;
  if(!document.hidden&&visibleStations.size)animateStations(performance.now());
 }
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting&&target.isConnected)visibleStations.add(target);
   else visibleStations.delete(target);
  }
  syncStations();
 });
 customElements.define('station-preview',class extends HTMLElement{
  connectedCallback(){
   const canvas=document.createElement('canvas');
   canvas.width=188;canvas.height=78;
   this.replaceChildren(canvas);this.ctx=canvas.getContext('2d');
   this.sheet=new Image();
   this.sheet.onload=()=>{if(this.isConnected)observer.observe(this)};
   this.sheet.src=stationSheet(this.dataset.stationId);
  }
  paint(frame){
   this.ctx.clearRect(0,0,188,78);
   paintStationFrame(this.ctx,this.sheet,frame,0,0,188,78);
  }
  disconnectedCallback(){
   this.sheet.onload=null;observer.unobserve(this);visibleStations.delete(this);
   if(!visibleStations.size)syncStations();
  }
 });
 document.addEventListener('visibilitychange',syncStations);
 return syncStations;
}
function stationPreview(i){
 const item=stations[i];
 if(item?.collection)return `<station-preview class="station-art" data-station-id="${item.id}" aria-hidden="true"></station-preview>`;
 const src=i===-1?originalStationArt:crestStationArt;
 return `<span class="station-art" aria-hidden="true" style="background-image:url('${src}');background-size:100% ${i===-1?100:600}%;background-position:center ${i===-1?0:i*20}%"></span>`;
}
function stationChoices(){
 const active=selectedStation();
 return [originalStation,...stations].map(({id,name,tint},n)=>{
  const i=n-1,chosen=active===i,open=stationAvailable(i);
  const status=!open?(stations[i].collection?'In shop':'Earn crest'):chosen?'Equipped':!stationOwned(i)?'Test equip':'Equip';
  return `<button type="button" style="--station-tint:${tint}" data-station="${id}" aria-pressed="${chosen}" ${open&&!GAME_PREVIEW?'':'disabled'} onclick="equipStation('${id}')">
   ${stationPreview(i)}<strong>${name}</strong><small>${i===-1?'Original':stations[i].collection||regions[i][0]}</small><span>${status}</span></button>`;
 }).join('');
}
function stationMenu(){
 const active=stations[selectedStation()]||originalStation;
 return `<details class="panel character-menu" id="station-picker"><summary>Battle Stations · <span id="station-active">${active.name}</span></summary>
 <p class="hint">Defeat expedition bosses for crest stations or visit the shop for animated designs. Your chosen station travels with you on every hunt.</p>
 <div id="station-options">${stationChoices()}</div><small role="status" id="station-message"></small></details>`;
}
function equipStation(id){
 const i=stations.findIndex(s=>s.id===id);
 if(GAME_PREVIEW||(i===-1&&id!==originalStation.id)||!stationAvailable(i))return false;
 const previous=P.profile,notice=$('station-message');
 P.profile={...previous,station:id};
 if(!save()){
  if(previous===undefined)delete P.profile;else P.profile=previous;
  if(notice)notice.textContent='Storage unavailable. Station unchanged.';
  return false;
 }
 terrainStamp='';
 const name=(stations[i]||originalStation).name;
 if(notice){
  $('station-active').textContent=name;
  const grid=$('station-options');grid.innerHTML=stationChoices();
  grid.querySelector?.('[aria-pressed="true"]')?.focus({preventScroll:true});
  notice.textContent=name+' equipped for all hunts.';
 }
 return true;
}
function openStationMenu(){
 openKeeperProfile();
 const picker=$('station-picker');
 if(picker){picker.open=true;picker.scrollIntoView?.({block:'start'})}
}
function profilePanel(){
 if(profileSettingsOpen)return keeperSettingsPanel();
 const p=keeperProfile(),titleCount=profileTitles().filter(t=>t.unlocked).length;
 return '<div class="section-heading keeper-profile-heading"><h2>Keeper profile</h2><button onclick="go(\'Home\')">Home</button></div><button type="button" class="profile-settings-entry" onclick="openProfileSettings()">'+uiIcon('settings','⚙','settings-gear')+'<span class="settings-entry-copy"><b>Settings</b><small>Audio, animations and developer access</small></span><span aria-hidden="true">›</span></button><div class="profile-overview"><section class="panel keeper-identity"><div class="identity-banner">'+profileIcon(p.avatar)+'<div class="identity-name"><h2>'+safe(p.name)+'</h2><p>'+safe(p.title)+'</p><small>Keeper level '+(1+Math.floor(P.wins/3))+'</small></div></div>'+identityRow()+'<form class="keeper-name-form" onsubmit="event.preventDefault();saveKeeperName(this.elements.keeperName.value)"><label for="keeper-name">Keeper name</label><div><input id="keeper-name" name="keeperName" type="text" autocomplete="off" maxlength="24" required value="'+safe(p.name)+'"><button class="primary" type="submit">Save name</button></div></form><div class="profile-metrics"><span><b>'+P.wins+'</b><small>Hunt wins</small></span><span><b>'+discoveredIds().length+'</b><small>Species</small></span><span><b>'+titleCount+'</b><small>Titles</small></span></div></section>'+profileFavoriteShowcase(p)+'</div>'+characterMenu()+stationMenu()+'<p id="profile-notice" role="status" class="profile-notice">'+safe(profileNotice)+'</p><div class="profile-tabs" role="group" aria-label="Profile customization">'+[['portraits','Portraits'],['titles','Titles'],['favorite','Favorite']].map(([id,n])=>'<button aria-pressed="'+(profileSection===id)+'" class="'+(profileSection===id?'tab-current':'')+'" onclick="openProfileSection(\''+id+'\')">'+n+'</button>').join('')+'</div><div id="profile-picker">'+profilePicker()+'</div><p class="save-note">Your profile is saved on this device with your collection.</p>';
}
function openProfileSection(section){if(!['portraits','titles','favorite'].includes(section))return;profileSettingsOpen=false;profileSection=section;profileNotice='';if(tab!=='Profile'){go('Profile');return}render();jumpSection('profile-picker')}
function refreshProfileResults(){if(tab==='Profile'&&!profileSettingsOpen)$('profile-results').innerHTML=profileSection==='titles'?profileTitleResults():profileSection==='favorite'?profileFavoriteResults():profilePortraitResults()}
function searchProfilePortraits(q){profilePortraitQuery=String(q).slice(0,80);profilePortraitPage=0;refreshProfileResults()}
function filterProfilePortraits(f){if(!['unlocked','originals','hybrids','fabled','all'].includes(f)||f==='fabled'&&!fabledCount())return;profilePortraitFilter=f;profilePortraitPage=0;refreshProfileResults()}
function searchProfileFavorite(q){profileFavoriteQuery=String(q).slice(0,80);profileFavoritePage=0;refreshProfileResults()}
function filterProfileTitles(f){if(!['all','unlocked','locked'].includes(f))return;profileTitleFilter=f;refreshProfileResults()}
function setProfilePage(section,page){if(!Number.isInteger(page)||profileSection!==section)return;if(section==='portraits')profilePortraitPage=Math.max(0,page);else if(section==='favorite')profileFavoritePage=Math.max(0,page);else return;refreshProfileResults();jumpSection('profile-picker')}

// Keeper settings are device preferences, not collection/progression fields.
function readAudioVolume(key){
 try{const value=localStorage.getItem(key);if(value!==null&&String(value).trim()!==''&&Number.isFinite(Number(value)))return Math.max(0,Math.min(100,Math.round(Number(value))))}catch{}
 return 100;
}
function storeSetting(key,value){try{if(!GAME_PREVIEW)localStorage.setItem(key,String(value))}catch{}}
function audioSettingsRow(id,name,description,on,volume,toggle){
 return `<div class="audio-setting"><div class="setting-heading"><div><h4>${name}</h4><p>${description}</p></div><button type="button" id="settings-${id}-switch" class="settings-switch" role="switch" aria-label="${name}" aria-checked="${on}" onclick="${toggle}()"><span class="settings-switch-knob" aria-hidden="true"></span><span id="settings-${id}-state">${on?'On':'Off'}</span></button></div><div class="volume-heading"><label for="settings-${id}-volume">${name} volume</label><output id="settings-${id}-value" for="settings-${id}-volume">${volume}%</output></div><input type="range" id="settings-${id}-volume" class="volume-slider" min="0" max="100" step="1" value="${volume}" aria-valuetext="${volume}%" oninput="setAudioVolume('${id}',this.value)"><div class="volume-endpoints" aria-hidden="true"><span>0%</span><span>100%</span></div></div>`;
}
function animationSetting(id,name,description,value,options,fn){
 return `<div class="animation-setting"><label for="${id}"><b>${name}</b><small>${description}</small></label><select id="${id}" onchange="${fn}(this.value)">${options.map(([v,n])=>`<option value="${v}" ${value===v?'selected':''}>${n}</option>`).join('')}</select></div>`;
}
function keeperSettingsPanel(){
 const auto=['auto','Automatic (system)'],full=['full','Full motion'],paused=['paused','Paused'];
 return `<div class="section-heading keeper-profile-heading"><h2>Settings</h2><button type="button" class="settings-back" onclick="closeProfileSettings()">‹ Profile</button></div><div class="keeper-settings">${developerMode?developerSettings():''}<section class="panel settings-panel" aria-labelledby="audio-settings-heading"><h3 id="audio-settings-heading">Audio</h3>${audioSettingsRow('creature','Creature voices','Roars, hisses and calls when selecting creatures.',creatureVoiceOn,creatureVoiceVolume,'toggleCreatureVoices')}${audioSettingsRow('battle','Battle sound effects','Attacks, abilities and status effects.',battleSoundOn,battleSoundVolume,'setBattleSound')}</section><section class="panel settings-panel" aria-labelledby="animation-settings-heading"><h3 id="animation-settings-heading">Animations</h3>${animationSetting('settings-battle-motion','Battle animations','Combat, arena effects and transitions.',motionMode,[auto,full,['reduced','Reduced motion']],'setMotionMode')}${animationSetting('settings-card-motion','Card animations','Variant auras and Fabled mist.',cardMotionMode,[auto,full,paused],'setCardMotion')}${animationSetting('settings-habitat-motion','Habitat animations','Roaming creatures and scenery.',habitatMotionMode,[auto,full,paused],'setHabitatMotion')}</section>${developerMode?'':developerSettings()}</div><p class="save-note">Settings are saved automatically on this device.</p>`;
}
function openProfileSettings(){
 profileSettingsOpen=true;if(tab!=='Profile')go('Profile');else render();window.scrollTo?.({top:0,behavior:'instant'});
}
function closeProfileSettings(){profileSettingsOpen=false;render();window.scrollTo?.({top:0,behavior:'instant'})}
function openKeeperProfile(){profileSettingsOpen=false;go('Profile');window.scrollTo?.({top:0,behavior:'instant'})}
function syncAudioSettings(id){
 if(tab!=='Profile'||!profileSettingsOpen)return;
 const on=id==='creature'?creatureVoiceOn:battleSoundOn,volume=id==='creature'?creatureVoiceVolume:battleSoundVolume;
 const button=$('settings-'+id+'-switch'),state=$('settings-'+id+'-state'),slider=$('settings-'+id+'-volume'),output=$('settings-'+id+'-value');
 if(button)button.setAttribute?.('aria-checked',String(on));if(state)state.textContent=on?'On':'Off';
 if(slider){slider.value=String(volume);slider.setAttribute?.('aria-valuetext',volume+'%')}if(output)output.textContent=volume+'%';
}
function setAudioVolume(id,value){
 if(!['creature','battle'].includes(id)||value===null||String(value).trim()===''||!Number.isFinite(Number(value)))return false;
 const volume=Math.max(0,Math.min(100,Math.round(Number(value))));
 if(id==='creature'){
  creatureVoiceVolume=volume;storeSetting('cryptarium-beta-creature-volume',volume);
  if(volume===0)stopCreatureCry();else if(creatureVoicePlaying)setSoundGain(creatureVoicePlaying.gain,creatureVoiceAudio,.48*volume/100);
 }else{
  battleSoundVolume=volume;storeSetting('cryptarium-beta-battle-volume',volume);
  if(volume===0)stopBattleSounds();if(battleAudioMaster)setSoundGain(battleAudioMaster,battleAudio,volume/100);
 }
 syncAudioSettings(id);return volume;
}
function setSoundGain(node,context,value){
 try{const now=context.currentTime,param=node.gain;if(param.setTargetAtTime){param.cancelScheduledValues?.(now);param.setTargetAtTime(value,now,.025)}else param.value=value}catch{}
}

// v0.25 — caravan stock is independent of encounters; shop purchases are not captures.
const DAILY_VARIANT_PRICE=25;
const aidById=id=>TRAPS.find(t=>t.id===id);
const aidQuantity=id=>id===0?Infinity:Math.max(0,Math.floor(Number(P.captureAids?.[id])||0));
const aidIcon=t=>`<img class="aid-icon" src="assets/shop/${t.icon}.webp?v=${PIXEL_ART_VERSION}" alt="" width="96" height="96" loading="lazy" decoding="async">`;
const aidPrice=t=>t.id===0?'Free':t.shards?'✦ '+t.shards:'◈ '+t.cost;
const aidStock=t=>t.id===0?'Unlimited':aidQuantity(t.id)+' owned';
const canBuyAid=t=>!!t&&t.id!==0&&phase!=='fight'&&(t.shards?shardWallet()>=t.shards:P.money>=t.cost);
let shopNotice='';
function buyAid(id){
 const t=aidById(id);
 if(tab!=='Shop'||!canBuyAid(t))return false;
 if(t.shards)P.soulshards=shardWallet()-t.shards;else P.money-=t.cost;
 (P.captureAids??={})[id]=aidQuantity(id)+1;
 shopNotice=t.name+' added to your capture bag.';save();render();return true;
}
function shopDay(now=new Date()){
 return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}
function generateShopOffers(day){
 // Date-seeded Fisher-Yates: stable across reloads and isolated from battle RNG.
 let seed=realmHash('caravan-variants-v025',day);
 const rand=()=>{seed=(seed+0x6D2B79F5)>>>0;let t=seed;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};
 const pick=(pool,n)=>{pool=[...pool];for(let j=pool.length-1;j>0;j--){const k=Math.floor(rand()*(j+1));[pool[j],pool[k]]=[pool[k],pool[j]]}return pool.slice(0,n)};
 const species=pick(Array.from({length:BASE_COUNT},(_,i)=>i),4),variants=pick(Object.keys(VARIANTS).filter(v=>v!=='natural'),4);
 return species.map((i,k)=>({i,variant:variants[k],sold:false}));
}
function marketForDay(now=new Date()){
 const day=shopDay(now),m=P.caravanMarket;
 // An earlier device date must not restock sold items.
 if(m?.day>=day&&Array.isArray(m.offers)&&m.offers.length===4)return m;
 return P.caravanMarket={day,offers:generateShopOffers(day)};
}
function marketResetText(now=new Date()){
 const tomorrow=new Date(now);if(P.caravanMarket?.day>shopDay(now)){const [y,m,d]=P.caravanMarket.day.split('-').map(Number);tomorrow.setFullYear(y,m-1,d)}tomorrow.setHours(24,0,0,0);
 return timeRemaining(tomorrow-now);
}
function buyMarketVariant(index,day){
 if(tab!=='Shop'||phase==='fight'||P.pending||!Number.isInteger(index)||shardWallet()<DAILY_VARIANT_PRICE)return false;
 const market=marketForDay(),offer=market.offers[index];
 if(day!==market.day||!offer||offer.sold||!Number.isInteger(offer.i)||offer.i<0||offer.i>=BASE_COUNT||!Object.hasOwn(VARIANTS,offer.variant)||offer.variant==='natural')return false;
 const existing=!!P.owned[offer.i];
 P.soulshards=shardWallet()-DAILY_VARIANT_PRICE;offer.sold=true;
 const specimen=addIndividual(offer.i,{l:1,x:0,m:0,e:-1,variant:offer.variant,anomaly:false,bond:0,passive:randomPassive()});
 shopNotice=variantLabel(specimen)+' '+D[offer.i].name+' joined your '+(existing?'reserves.':'collection.');save();render();return true;
}
function shopAidCard(t){
 const canBuy=canBuyAid(t),currency=t.shards?'Soulshards':'Essence';
 return `<article class="shop-aid aid-${t.icon}" style="--aid-color:${t.color}" aria-label="${t.name}"><div class="shop-aid-art"><img class="aid-card-illustration" src="assets/shop/cards/${t.icon}.webp?v=${PIXEL_ART_VERSION}" alt="" width="512" height="512" loading="lazy" decoding="async"><span class="aid-rarity">${t.tier}</span></div><div class="shop-aid-copy"><h4>${t.name}</h4><p class="aid-lore">${t.lore}</p><div class="aid-effect"><span class="aid-effect-label">Capture effect</span><strong>${t.desc}</strong></div></div><div class="shop-aid-footer"><span class="aid-owned">${aidStock(t)}</span>${t.id===0?'<div class="shop-free">Always free</div>':`<button type="button" class="shop-buy" onclick="buyAid(${t.id})" ${canBuy?'':'disabled'} aria-label="Buy ${t.name} for ${t.shards?t.shards+' Soulshards':t.cost+' Essence'}"><span class="aid-price">${aidPrice(t)} <small>${currency}</small></span><span>Buy</span></button>`}</div></article>`;
}
const biomePrice=15;
const biomeSlots={shirt:shirtStyles,bottom:bottomStyles,shoe:shoeStyles,headwear:{...carnivalHats,...nightHats,veil:'Veil hood',survivor:'Survivor headband'},facewear:{...carnivalMasks,...nightFrames,agent:'Agency sunglasses',hallow:'Hallow mask'}};
function validOutfitPiece(id,slot){
 return Object.hasOwn(biomeSets,id)&&Object.hasOwn(biomeSlots,slot)&&Object.hasOwn(biomeSlots[slot],id);
}
function soldPiece(id,slot){
 return !campaignOutfits.includes(id)&&validOutfitPiece(id,slot);
}
// Honor bundled accessories and grant the headband to existing Survivor shirt owners.
function bundledAccessory(id,slot){
 const w=P.profile?.wardrobe;
 return ['agent','veil','survivor'].includes(id)&&soldPiece(id,slot)&&(slot==='headwear'||slot==='facewear')&&w?.[id+'-shirt']===true&&w[id+'-'+slot]===undefined;
}
function ownsBiomePiece(id,slot){
 return validOutfitPiece(id,slot)&&(campaignOutfitEarned(id)||P.profile?.wardrobe?.[id+'-'+slot]===true||bundledAccessory(id,slot));
}
function availableLook(slot,id){
 return !Object.hasOwn(biomeSets,id)||ownsBiomePiece(id,slot)||(testWardrobe()&&validOutfitPiece(id,slot));
}
function buyBiomePiece(id,slot){
 if(tab!=='Shop'||GAME_PREVIEW||phase==='fight'||P.pending||!Object.hasOwn(biomeSets,id)||
    !soldPiece(id,slot)||availableLook(slot,id)||shardWallet()<biomePrice)return false;
 const previous=P.profile,balance=P.soulshards;
 P.profile={...previous,wardrobe:{...previous?.wardrobe,[id+'-'+slot]:true}};
 if(slot==='shirt'){
  for(const part of ['headwear','facewear']){
   if(soldPiece(id,part))P.profile.wardrobe[id+'-'+part]??=false;
  }
 }
 P.soulshards=shardWallet()-biomePrice;
 if(!save()){
  if(previous===undefined)delete P.profile;else P.profile=previous;
  P.soulshards=balance;
  shopNotice='Storage unavailable. No Soul Shards spent.';
  render();return false;
 }
 shopNotice=biomeSlots[slot][id]+' unlocked for both models.';
 render();return true;
}
function wearBiomePiece(id,slot){
 if(tab!=='Shop'||GAME_PREVIEW||phase==='fight'||P.pending||!validOutfitPiece(id,slot)||!availableLook(slot,id))return false;
 const before=P.profile;
 if(!chooseCharacter(slot,id))return false;
 if(!storage){P.profile=before;shopNotice='Storage unavailable. Outfit unchanged.'}
 else shopNotice=biomeSlots[slot][id]+' equipped.';
 render();return storage;
}
function biomeShop(){
 const look=characterSelection(),locked=GAME_PREVIEW||phase==='fight'||P.pending;
 return `<section class="panel caravan-section" id="biome-wardrobe"><h3>Outfits</h3>
 <p class="shop-market-note">${testWardrobe()?'Developer Mode · All outfits available for testing.':`Permanent cosmetics for both models. Mix pieces in Character Creator. Each costs ${biomePrice} Soul Shards.`}</p>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:12px">
 ${Object.entries(biomeSets).filter(([id])=>!campaignOutfits.includes(id)).sort(([a],[b])=>Number(!!nightlife[b])-Number(!!nightlife[a])||Number(!!carnivalOutfits[b])-Number(!!carnivalOutfits[a])).map(([id,set])=>`<article style="padding:10px;border:1px solid ${set.metal}77;border-radius:10px;background:linear-gradient(160deg,${set.shirt[2]},#161226 65%)">
 <small style="color:${set.metal}">${set.place}</small><h3 style="margin:4px 0">${set.name}</h3>
 <biome-preview data-set="${id}" aria-label="${set.name} on both models" role="img" style="display:flex;justify-content:center"></biome-preview>
 <p style="font-size:14px;line-height:1.3">${set.lore}</p>
 ${Object.entries(biomeSlots).filter(([slot])=>soldPiece(id,slot)).map(([slot,styles])=>{
  const owned=availableLook(slot,id),equipped=owned&&look[slot]===id;
  const action=owned?'wearBiomePiece':'buyBiomePiece';
  return `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;border-top:1px solid #ffffff22;padding:6px 0">
   <div>${styles[id]}<br><small style="color:${set.metal}">${owned?(ownsBiomePiece(id,slot)?'Owned':'Test access'):biomePrice+' Soul Shards'}</small></div>
   <button type="button" style="min-height:44px;min-width:82px" aria-label="${owned?'Equip':'Buy'} ${styles[id]}${owned?'':' for '+biomePrice+' Soul Shards'}" onclick="${action}('${id}','${slot}')" ${locked||equipped||(!owned&&shardWallet()<biomePrice)?'disabled':''}>${equipped?'Equipped':owned?'Equip':'Buy'}</button></div>`;
 }).join('')}</article>`).join('')}</div>
 <p class="hint" role="status">${shardWallet()} Soul Shards available · Equipping on the ${look.model} model</p></section>`;
}
if(typeof window.customElements!=='undefined')customElements.define('biome-preview',class extends HTMLElement{
 connectedCallback(){
  const id=this.dataset.set;
  if(!Object.hasOwn(biomeSets,id))return;
  const file='character-models.webp';
  if(!sampleSheets[file]){
   sampleSheets[file]=new Image();
   sampleSheets[file].src='assets/profile/'+file;
  }
  const img=sampleSheets[file];
  const draw=()=>{
   if(!this.isConnected||!img.naturalWidth)return;
   this.replaceChildren();
   for(const female of [true,false]){
    const canvas=document.createElement('canvas');
    canvas.width=320;canvas.height=480;
    canvas.style.cssText='display:block;width:50%;max-width:146px;height:auto;aspect-ratio:2/3;image-rendering:pixelated;background:transparent;border:0;box-shadow:none';
    const look=P.profile?.character?.looks?.[female?'female':'male'];
    modelFrame(canvas.getContext('2d'),img,female,'idle',0,true,look?.hair??(female?'braids':'quiff'),look?.color,id,'pine',id,'denim',look?.face,id,'leather',look?.skin,nightHats[id]||carnivalHats[id]||id==='veil'||(id==='survivor'&&!female)?id:'none',nightFrames[id]||carnivalMasks[id]||id==='agent'||id==='hallow'?id:'none',look?.beard,look?.makeup,look?.lip);
    this.append(canvas);
   }
  };
  if(img.complete)draw();else img.addEventListener('load',draw,{once:true});
 }
});
function stationShop(){
 const balance=shardWallet(),selected=selectedStation(),locked=GAME_PREVIEW||phase==='fight'||P.pending;
 return `<section class="panel caravan-section" id="station-shop">
 <div class="section-heading"><h3>Battle Stations</h3><small>${balance} Soul Shards</small></div>
 <p class="shop-market-note">Permanent animated platforms · ${STATION_COST} Soul Shards each. Equip here or in Profile.</p>
 <div class="station-stock">${shopStations.map(({id,collection,name,story,tint},n)=>{
  const i=n+crestStations.length,available=stationAvailable(i),equipped=i===selected;
  const label=equipped?'Equipped':available?(stationOwned(i)?'Equip':'Test equip'):'Buy · '+STATION_COST+' Soul Shards';
  return `<article style="--station-tint:${tint}">
   <small>${collection}</small><h4>${name}</h4>${stationPreview(i)}<p>${story}</p>
   <button type="button" class="shop-buy" aria-label="${name} · ${label}" onclick="stationShopAction('${id}')" ${locked||equipped||(!available&&balance<STATION_COST)?'disabled':''}>${label}</button>
  </article>`;
 }).join('')}</div><small role="status" id="station-sale"></small></section>`;
}
function stationShopAction(id){
 const item=shopStations.find(s=>s.id===id);
 if(!item||tab!=='Shop'||GAME_PREVIEW||phase==='fight'||P.pending)return false;
 const i=stations.indexOf(item),available=stationAvailable(i);
 if(selectedStation()===i||(!available&&shardWallet()<STATION_COST))return false;
 let ok;
 if(available)ok=equipStation(id);
 else{
  const previous=P.profile,balance=P.soulshards;
  P.profile={...previous,stations:{...previous?.stations,[id]:true}};
  P.soulshards=shardWallet()-STATION_COST;
  ok=save();
  if(!ok){if(previous===undefined)delete P.profile;else P.profile=previous;P.soulshards=balance}
 }
 shopNotice=ok?item.name+(available?' equipped.':' unlocked. Select Equip to use it.'):'Storage unavailable. No changes made.';
 if(ok)render();
 const status=$('station-sale');if(status)status.textContent=shopNotice;
 return ok;
}
function shopPanel(){
 const market=marketForDay();
 return `<section class="caravan-hero"><img class="caravan-scene" src="assets/shop/caravan.webp?v=${PIXEL_ART_VERSION}" alt="An ornate traveling magical caravan illuminated by golden lanterns in a violet forest" width="1280" height="640" fetchpriority="high" decoding="async"><span class="caravan-lantern lantern-one"></span><span class="caravan-lantern lantern-two"></span><div class="caravan-copy"><span class="caravan-kicker">✧ Traveling merchant</span><h2>The Wandering Caravan</h2><p>Capture supplies, outfits &amp; rare creatures</p></div></section><div class="shop-notice" role="status">${shopNotice?safe(shopNotice):''}</div>${P.pending?'<button class="shop-return" onclick="go(\'Hunt\')">↶ Return to capture</button>':SHOP_PREVIEW?'<button class="shop-return" onclick="testShopCapture()">Try capture animation · test encounter</button>':''}<section class="panel caravan-section"><div class="section-heading"><div><h3>Capture aids</h3><small>Always in stock · single-use except basic binding</small></div></div><div class="shop-aid-grid">${TRAPS.map(shopAidCard).join('')}</div></section>${stationShop()}${biomeShop()}<section class="panel caravan-section variant-market"><div class="section-heading"><div><h3>Daily variant market</h3><small>Four specimens · one of each per day</small></div><span class="market-countdown">Restocks in <b id="market-clock">${marketResetText()}</b></span></div><p class="shop-market-note">Each costs 25 Soulshards. Purchased duplicates join your reserves; Fabled and hybrids remain encounter- and breeding-exclusive.</p><div class="cards market-offers">${market.offers.map((offer,index)=>{const d=D[offer.i],o={variant:offer.variant,m:0};return `<article ${codexFrame(d,o,'market-offer'+(offer.sold?' sold-offer':''))}>${codexArt(d,o,portrait(d.id,o),offer.sold?'Sold':'') }<b class="creature-name">${d.name}</b>${codexSymbols(d,o)}<small class="market-price">✦ 25 Soulshards</small><button class="shop-buy market-buy" onclick="buyMarketVariant(${index},'${market.day}')" ${offer.sold||phase==='fight'||P.pending||shardWallet()<DAILY_VARIANT_PRICE?'disabled':''}>${offer.sold?'Sold out':'Purchase'}</button></article>`}).join('')}</div>${P.pending?'<p class="hint">Finish your capture before buying a creature.</p>':''}</section>`;
}
function testShopCapture(){
 if(!SHOP_PREVIEW||tab!=='Shop'||P.pending||phase==='fight')return false;
 P.pending={ids:[4,7,14],area:0,replay:true,result:null,variants:{4:'gilded',7:'spectral',14:'bloodmoon'},capture:{4:{weakness:10},7:{condition:5},14:{weakness:15,condition:5}}};
 phase='win';area=0;replay=true;choice=4;seal=0;go('Hunt');return true;
}
function shopClock(){
 if(tab!=='Shop')return;
 const current=P.caravanMarket?.day;
 if(!current||shopDay()>current){shopNotice='New specimens have arrived.';render();return}
 const el=$('market-clock');if(el)el.textContent=marketResetText();
}

// Decorative icon sprites share the same pixel palette as inventory art; text remains the accessible name.
function uiIcon(name,fallback,cls='ui-icon'){
 return `<span class="${cls} ui-icon" aria-hidden="true"><img src="${pixelArtUrl('assets/ui/'+name+'.webp')}" width="64" height="64" alt="" decoding="async" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden>${fallback}</span></span>`;
}
function navHtml(){return PRIMARY_NAV.map(([t,glyph,label])=>{const on=tab===t||t==='Home'&&['Achievements','Profile'].includes(tab)||t==='Bestiary'&&CODEX_TABS.includes(tab);return `<button type="button" class="nav-item ${on?'nav-active':''}" data-destination="${t.toLowerCase()}" aria-label="${t}" ${on?'aria-current="page"':''} onclick="go('${t}')">${uiIcon(t.toLowerCase(),glyph,'nav-glyph')}<span>${label}</span></button>`}).join('')}
function codexTabs(){return `<div class="codex-tabs" style="--codex-columns:${visibleCodexTabs().length}" role="group" aria-label="Codex sections">${visibleCodexTabs().map(t=>`<button class="${tab===t?'tab-current':''}" ${tab===t?'aria-current="page"':''} onclick="go('${t}')">${t}</button>`).join('')}</div>`}
function jumpSection(id){$(id)?.scrollIntoView?.({block:'start',behavior:reducedMotion.matches?'instant':'smooth'})}
function keeperStats(){return `<div class="resource essence">${uiIcon('essence','◈','resource-icon')}<div><small>Essence</small><b>${P.money.toLocaleString('en-US')}</b></div></div><div class="resource soulshards" title="Rare currency for breeding, resetting care and caravan purchases">${uiIcon('soulshards','✦','resource-icon')}<div><small>Soulshards</small><b>${shardWallet().toLocaleString('en-US')}</b></div></div><div class="resource"><small>Keeper level</small><b>${1+Math.floor(P.wins/3)}</b></div><div class="resource"><small>Originals</small><b>${speciesCount()}<span>/28</span></b></div><div class="resource"><small>Hybrids</small><b>${hybridCount()}<span>/${HYBRID_COUNT}</span></b></div>`}
// Legacy saves can prove campaign progress without the new optional start flag.
function campaignHasStarted(p=P){return p.campaignStarted===true||p.stage>1||!!(p.pending&&!p.pending.replay&&!p.pending.fabled)||!!(p.defeatReport&&!p.defeatReport.replay&&!p.defeatReport.endless&&!p.defeatReport.fabled)}
function markCampaignStarted(){if(!campaignHasStarted()){P.campaignStarted=true;save()}}
function startCampaign(){if(phase==='fight'||P.pending||fabledEvent()||realmActive()||fieldEncounter())return;markCampaignStarted();explore(current())}
function homePanel(){
 const run=realmActive(),field=fieldEncounter(),region=fabledEvent()?0:run?.region??field?.region??current(),questLabels=DAILY_QUESTS,ready=P.eggs.filter(e=>Date.now()>=e.ready).length;
 const objective=P.pending?'Resolve capture':phase==='loss'?'Review defeat':fabledEvent()?'Resume Fabled encounter':run?'Resume realm expedition':field?'Resume field hunt':campaignHasStarted()?'Continue Campaign':'Start Campaign';const newCampaign=objective==='Start Campaign';const readyCount=readyAchievements().length;
 return `<div class="keeper-hub"><div class="emblem-hero"><img class="game-emblem" src="assets/brand/pixel-emblem.webp" alt="Cryptarium emblem: a gilded tome, violet magic, moon phases and a bloodline crest" width="768" height="512" fetchpriority="high" decoding="async"></div><section class="keeper-hero" style="--hero-bg:url('${biomePath(region)}')"><div class="hero-copy"><span class="hero-context">${fabledEvent()?'Rare encounter':run?'Expedition · Leg '+(run.step+1)+'/3':field?'Field hunt':newCampaign?'Campaign · Not started':'Campaign · Stage '+P.stage}</span><h2>${regions[region][0]}</h2><p>${P.pending?'A creature awaits your binding ritual.':run?'Your expedition is still in progress.':field?'Your field encounter is still waiting.':newCampaign?'Your journey beyond the veil begins here. '+BIOMES[region].intro:BIOMES[region].intro}</p><button class="primary hero-cta" onclick="${run&&!fabledEvent()?'resumeRealm()':newCampaign&&phase!=='fight'?'startCampaign()':"go('Hunt')"}">${objective} <span aria-hidden="true">›</span></button></div></section></div>${profileHomeBanner()}<div class="home-links"><button class="home-link menu-collection" aria-label="Collection" aria-describedby="home-collection-count" onclick="go('Collection')">${uiIcon('collection','▤','home-link-glyph')}<span class="home-link-copy"><b>Collection</b><small id="home-collection-count">${roster().length} individuals</small></span><span class="home-link-arrow" aria-hidden="true">›</span></button><button class="home-link menu-hybrids" aria-label="Hybrids" aria-describedby="home-hybrid-count" onclick="go('Hybrids')">${uiIcon('hybrids','✧','home-link-glyph')}<span class="home-link-copy"><b>Hybrids</b><small id="home-hybrid-count">${hybridCount()}/${HYBRID_COUNT} discovered</small></span><span class="home-link-arrow" aria-hidden="true">›</span></button><button class="home-link menu-nursery" aria-label="Nursery" aria-describedby="home-nursery-count" onclick="go('Sanctuary');jumpSection('nursery-section')">${uiIcon('nursery','◈','home-link-glyph')}<span class="home-link-copy"><b>Nursery</b><small id="home-nursery-count">${ready?ready+' ready to hatch':P.eggs.length+'/3 eggs'}</small></span><span class="home-link-arrow" aria-hidden="true">›</span></button><button class="home-link achievement-home-link menu-achievements" aria-label="Achievements" aria-describedby="home-achievement-count" onclick="go('Achievements')">${uiIcon('achievements','♜','home-link-glyph')}<span class="home-link-copy"><b>Achievements</b><small id="home-achievement-count">${readyCount?readyCount+' rewards ready':(P.achievements?.claimed||[]).length+'/'+ACHIEVEMENTS.length+' claimed'}</small></span><span class="home-link-arrow" aria-hidden="true">›</span></button></div><section class="panel daily-panel"><div class="section-heading"><h2>Daily quests</h2><small>${P.daily.claimed.length}/3 claimed</small></div>${questLabels.map(([k,name,n,v])=>{const progress=Math.min(n,P.daily[k]),claimed=P.daily.claimed.includes(k);return `<div class="quest-row"><div><b>${name}</b><small>${progress}/${n} · ◈ ${v}</small><div class="meter"><i style="width:${progress/n*100}%"></i></div></div>${btn(claimed?'Claimed':'Claim',`quest('${k}',${n},${v})`,progress<n||claimed)}</div>`}).join('')}</section><section class="panel shard-panel"><div class="section-heading"><h2>✦ Earn Soulshards</h2><small>${Math.min(15,P.daily.wins)}/15 daily wins</small></div><div class="shard-milestones">${[5,10,15].map(n=>'<span class="'+(P.daily.wins>=n?'reached':'')+'">'+(P.daily.wins>=n?'✓':'✦')+' '+n+' wins</span>').join('')}</div><p>${shardInfo()}</p></section><section class="panel endless-card"><div><h2>Endless expeditions</h2><p>Depth ${P.depth} · Record ${P.bestDepth}</p></div>${btn('Enter the endless veil','expedition()',phase==='fight'||!!P.pending||!!run||!!fabledEvent())}</section>${run?`<section class="panel active-expedition"><h2>Active expedition</h2><p>${regions[run.region][0]} · Leg ${run.step+1}/3</p>${btn('View route','resumeRealm()')}</section>`:''}<p class="save-note">${GAME_PREVIEW?'Preview only · game progress is not saved':storage?'Local save enabled':'Session only: storage unavailable'}</p>`
}
function matchesSearch(d,q,o){return [d.name,originLabel(d),d.role,R[d.rarity],o?.nick||'',o?variantLabel(o):'',d.parents?lineageLabel(d):''].join(' ').toLocaleLowerCase().includes(q.toLocaleLowerCase().trim())}
function bestiaryResults(){const list=D.slice(0,BASE_COUNT).filter(d=>(!bestiaryOwned||P.owned[d.id])&&matchesSearch(d,bestiaryQuery,P.owned[d.id]));return `<div class="results-count">${list.length} of ${BASE_COUNT} species</div><div class="cards bestiary-cards">${list.map(d=>P.owned[d.id]?ownedSpeciesCard(d):hasDiscovered(d.id)?`<article ${codexFrame(d,null,'released-discovery-card')}>${codexArt(d,null,portrait(d.id))}<b>${d.name}</b>${codexSymbols(d)}<small class="released-discovery">Discovered · not owned</small></article>`:`<article ${codexFrame(d,null,'undiscovered')}>${codexArt(d,null,'<span aria-hidden="true">?</span>')}<b>Undiscovered</b>${codexSymbols(d)}</article>`).join('')||'<p class="empty-state">No matching species.</p>'}</div>`}
function setBestiaryQuery(q){bestiaryQuery=String(q).slice(0,80);if(tab==='Bestiary')$('bestiary-results').innerHTML=bestiaryResults()}
function setBestiaryOwned(v){bestiaryOwned=v==='owned';if(tab==='Bestiary')$('bestiary-results').innerHTML=bestiaryResults()}
function fabledCardAura(){return '<span class="fabled-aura" aria-hidden="true"><i class="fabled-halo"></i><i class="fabled-veil fabled-veil-back"></i><i class="fabled-veil fabled-veil-front"></i>'+Array.from({length:7},(_,i)=>'<i class="fabled-ember" style="--fx:'+((i*31+9)%91)+'%;--fd:'+(-i*.73)+'s;--ft:'+(4.4+i%4*.7)+'s"></i>').join('')+'</span><span class="fabled-fog-spill" aria-hidden="true"><i class="fabled-spill-wisp spill-left"></i><i class="fabled-spill-wisp spill-right"></i></span><span class="fabled-art-frame" aria-hidden="true"></span>'}
function fabledPanel(){
 const d=D[WENDIGO_ID],o=P.owned[d.id],known=hasDiscovered(d.id);
 if(!known)return bestiaryPanel();
 return '<div class="section-heading codex-heading"><div><h2>Fabled</h2><small>'+fabledCount()+'/1 discovered</small></div></div><section class="panel fabled-codex-intro"><h3>The Fabled</h3><p>Beyond Legendary. Fabled creatures occupy two adjacent hexes and two formation slots. They cannot evolve or breed.</p></section><div class="fabled-codex-grid">'+(o?ownedSpeciesCard(d)+'<section class="panel"><p class="fabled-lore">'+d.lore+'</p><div class="fabled-passive"><b>STALKING DREAD</b><small>'+fabledPassive+'</small></div><small>Event appearance: 0.05% per Hollow Woods hunt (1 in 2,000).</small></section>':'<article '+codexFrame(d,null,'fabled-legend-card')+'>'+codexArt(d,null,portrait(d.id))+'<h2>'+d.name+'</h2><strong class="fabled-title">'+d.title+'</strong>'+codexSymbols(d)+'<p class="fabled-lore">'+d.lore+'</p><small>'+ (known?'Discovered · not currently owned':'Undiscovered · rare Hollow Woods encounter')+'</small><div class="fabled-passive"><b>STALKING DREAD</b><small>'+fabledPassive+'</small></div><small>Event appearance: 0.05% per Hollow Woods hunt (1 in 2,000).</small></article>')+'</div>';
}
function bestiaryPanel(){return `<div class="section-heading codex-heading"><div><h2>Bestiary</h2><small>${speciesCount()}/${BASE_COUNT} original species discovered</small></div></div><div class="codex-controls"><label>Search<input type="search" autocomplete="off" placeholder="Name, origin, role…" value="${safe(bestiaryQuery)}" oninput="setBestiaryQuery(this.value)"></label><label>Collection<select onchange="setBestiaryOwned(this.value)"><option value="all" ${!bestiaryOwned?'selected':''}>All species</option><option value="owned" ${bestiaryOwned?'selected':''}>Currently owned</option></select></label></div><div id="bestiary-results">${bestiaryResults()}</div>`}
function rosterResults(){
 const list=roster().filter(({i,o})=>matchesSearch(D[i],rosterQuery,o)&&(rosterFilter==='all'||rosterFilter==='active'&&P.owned[i]===o&&deployable(o)||rosterFilter==='reserve'&&(P.owned[i]!==o||o.lodging==='reserve')||rosterFilter==='hybrids'&&isHybrid(i)||rosterFilter==='variants'&&isRareVariant(o)));
 const max=Math.max(0,Math.ceil(list.length/ROSTER_PAGE_SIZE)-1);rosterPage=Math.min(rosterPage,max);const page=list.slice(rosterPage*ROSTER_PAGE_SIZE,(rosterPage+1)*ROSTER_PAGE_SIZE);
 return `<div class="results-count">${list.length} individuals · Page ${rosterPage+1} of ${max+1}</div><div class="cards blood-roster">${page.map(({i,o})=>`<article ${codexFrame(D[i],o,'individual-card')}>${codexArt(D[i],o,portrait(i,o),o.duty?STATIONS[o.duty.kind].name:P.owned[i]===o&&deployable(o)?'Active':'Reserve')}<b class="creature-name">${safe(o.nick||D[i].name)}</b>${isFabled(i)?'<strong class="fabled-title">'+D[i].title+'</strong>':''}<small>${D[i].name} #${o.uid} · Lv.${o.l}</small>${codexSymbols(D[i],o)}<p class="creature-subline">${personalities[o.trait][0]}</p><details class="creature-details"><summary>Bloodline &amp; bond</summary>${individualDetails(o,i)}${unitStatsHtml(D[i],o)}</details>${relicSlot(i,o)}${housingControls(i,o)}<div class="card-actions">${btn('Nickname','renameCreature('+o.uid+')')}${deployable(o)?btn(P.owned[i]===o?'Active':'Activate','activate('+i+','+o.uid+')',P.owned[i]===o||phase==='fight'||!!P.pending):''}${releaseButton(i,o)}</div></article>`).join('')||'<p class="empty-state">No matching individuals.</p>'}</div><div class="hybrid-pager">${btn('Previous','setRosterPage('+(rosterPage-1)+')',rosterPage===0)}${btn('Next','setRosterPage('+(rosterPage+1)+')',rosterPage>=max)}</div>`
}
function setRosterQuery(q){rosterQuery=String(q).slice(0,80);rosterPage=0;if(tab==='Collection')$('roster-results').innerHTML=rosterResults()}
function setRosterFilter(f){if(!['all','active','reserve','hybrids','variants'].includes(f))return;rosterFilter=f;rosterPage=0;if(tab==='Collection')$('roster-results').innerHTML=rosterResults()}
function setRosterPage(p){rosterPage=Math.max(0,p);if(tab==='Collection')$('roster-results').innerHTML=rosterResults();jumpSection('roster-results')}
function rosterPanel(){return `<div class="section-heading codex-heading"><div><h2>Collection</h2><small>${roster().length} individuals · ${Object.values(P.owned).filter(deployable).length} active species</small></div></div><p class="hint">Choose one active individual per species. Roaming residents can fight. Training, resting and reserve creatures must return to the bench first.${roster().length<=1?' At least one creature must stay in your collection.':phase==='fight'||P.pending?' Release is locked until combat and capture are resolved.':''}</p><div class="codex-controls"><label>Search<input type="search" autocomplete="off" placeholder="Name, nickname or variant…" value="${safe(rosterQuery)}" oninput="setRosterQuery(this.value)"></label><label>Filter<select onchange="setRosterFilter(this.value)">${[['all','All individuals'],['active','Active'],['reserve','Reserves'],['hybrids','Hybrids'],['variants','Variants']].map(([v,n])=>`<option value="${v}" ${v===rosterFilter?'selected':''}>${n}</option>`).join('')}</select></label></div><p class="release-notice" role="status" ${releaseNotice?'':'hidden'}>${safe(releaseNotice)}</p><div id="roster-results">${rosterResults()}</div>${releaseDialog()}`}
function showSpeciesVariants(i){rosterFilter='variants';rosterQuery=D[i].name;rosterPage=0;go('Collection')}
function ownedSpeciesCard(d){
 const o=P.owned[d.id],stats=combatStats(d.id,o),reserveVariants=(P.reserve[d.id]||[]).filter(isRareVariant).length;
 return `<article ${codexFrame(d,o,'species-card')}>${codexArt(d,o,portrait(d.id,o))}<b class="creature-name">${d.name}${o.anomaly?' ✦':''}</b>${isFabled(d.id)?'<strong class="fabled-title">'+d.title+'</strong>':''}${codexSymbols(d,o)}${reserveVariants?`<button class="reserve-variant-link" onclick="showSpeciesVariants(${d.id})">✦ ${reserveVariants} variant${reserveVariants===1?'':'s'} in reserve</button>`:''}<div class="level-line"><b>Lv.${o.l}</b>${isFabled(d.id)?'':`<small>${FORMS[o.m]}</small>`}</div><div class="meter xp-meter"><i style="width:${o.x/(o.l*100)*100}%"></i></div><div class="stat-pair"><span>HP <b>${Math.round(stats.max)}</b></span><span>ATK <b>${Math.round(stats.atk)}</b></span></div>${d.parents?`<small class="lineage-caption">${lineageLabel(d)}${hybridArtReady(d.id)?'':' · Artwork pending'}</small>`:''}<div class="card-actions">${btn('Train · ◈'+TRAIN_COST,'train('+d.id+')',P.money<TRAIN_COST||phase==='fight'||!!P.pending)}${isFabled(d.id)?'':o.m<2?btn((o.m?'Ascend':'Awaken')+' · ◈'+EVOLUTION_COST[o.m],'manifest('+d.id+')',o.l<(o.m?6:3)||P.money<EVOLUTION_COST[o.m]||phase==='fight'||!!P.pending):'<span class="max-form">Ascendant</span>'}</div><details class="creature-details"><summary>Stats &amp; bloodline</summary>${d.parents||isFabled(d.id)?`<p class="hybrid-lore">${d.lore}</p>`:''}${individualDetails(o,d.id)}${unitStatsHtml(d,o)}</details>${relicSlot(d.id,o)}</article>`
}
// Formation editor: selected species and bench search are UI-only, never stored in the save.
let formationPicked=false,formationMessage='',benchQuery='',benchPage=0;
const BENCH_PAGE_SIZE=18;
const formationEditable=()=>phase==='prep'&&!P.pending;
const formationMember=i=>P.team.find(f=>f.i===i);
const footprint=(u)=>isFabled(u.i)?[{r:u.r,c:u.c},{r:u.r,c:u.c+1}]:[{r:u.r,c:u.c}];
const occupies=(u,r,c)=>u.r===r&&(u.c===c||isFabled(u.i)&&u.c+1===c);
const formationAt=(r,c)=>P.team.find(f=>occupies(f,r,c));
function stationCell(p){return p.r===7&&p.c===0}
function fitsFootprint(u,r,c,others,minRow=0){
 const pair=footprint({i:u.i,r,c});
 return pair.every(p=>Number.isInteger(p.r)&&Number.isInteger(p.c)&&p.r>=minRow&&p.r<8&&p.c>=0&&p.c<7&&!stationCell(p)&&!others.some(v=>occupies(v,p.r,p.c)));
}
function validFormation(list=P.team){
 return teamSlots(list)<=cap()&&new Set(list.map(f=>f.i)).size===list.length&&list.every((f,i)=>deployable(P.owned[f.i])&&fitsFootprint(f,f.r,f.c,list.filter((_,j)=>j!==i),4));
}
function formationReject(message){formationNotice(message);return false}
function formationNotice(message){formationMessage=message;const el=$('formation-instruction');if(el)el.textContent=message}
const formationName=i=>P.owned[i]?.nick||D[i]?.name||'Creature';
function formationInstruction(){
 if(!formationPicked)return formationMessage||'Tap to inspect. Drag a portrait or select a card to place.'+(P.profile?.character&&!motionReduced()?' Tap your keeper to cheer.':'');
 const name=formationName(selected),deployed=formationMember(selected);
 return deployed?name+' selected. Tap an empty marker to move, or another creature to swap.'+(isFabled(selected)?' Needs two adjacent hexes.':'')
  :teamSlots()+slotCost(selected)>cap()?name+' selected. Tap a deployed creature to replace it, or bench another creature to free slots.'
  :name+' selected. Tap a marker to deploy, or a creature to replace it.'+(isFabled(selected)?' Needs two adjacent hexes.':'');
}
const formationQuickLabel=()=>formationMember(selected)?'Bench':'Deploy';
const formationQuickVisible=()=>formationPicked&&(!!formationMember(selected)||teamSlots()+slotCost(selected)<=cap());
function formationQuickAction(){if(!formationEditable()||!formationPicked)return;if(formationMember(selected))removeDeployed(selected);else if(teamSlots()+slotCost(selected)<=cap())quickDeploy(selected)}
function formationStatus(){return `<div class="formation-instructions"><span id="formation-instruction" role="status" aria-live="polite">${safe(formationInstruction())}</span><div class="formation-status-actions"><button id="formation-quick" type="button" ${formationQuickVisible()?'':'hidden'} onclick="formationQuickAction()">${formationQuickLabel()}</button><button id="formation-clear" type="button" ${formationPicked?'':'hidden'} onclick="clearFormationPick()">Cancel</button></div></div>`}
function formationCard(i,onField){
 const o=P.owned[i],d=D[i],picked=formationPicked&&selected===i,full=teamSlots()+slotCost(i)>cap(),name=safe(formationName(i));
 return `<article class="formation-card ${isFabled(i)?'fabled-formation-card ':''}${picked?'is-picked':''}" style="--unit-rarity:${colors[d.rarity]}"><button type="button" class="formation-pick" onpointerdown="beginPick(event,${i})" ondragstart="return false" id="formation-pick-${i}" aria-label="Select ${name}" aria-pressed="${picked}" onclick="selectUnit(${i},true)"><span class="formation-portrait">${cardBackdrop(d)}${portrait(i,o)}</span><span class="formation-name">${name}</span><small>Lv.${o.l} · ${d.role}</small>${isFabled(i)?'<span class="fabled-slot-label">Fabled · 2 slots</span>':''}${isRareVariant(o)?`<span class="formation-variant" style="--variant-color:${variantAccent(o)}">✦ ${variantLabel(o)}</span>`:''}</button>${relicSlot(i,o,true)}<button type="button" id="formation-action-${i}" class="formation-action ${onField?'send-bench':'send-field'}" aria-label="${onField?'Bench':full?'Choose replacement for':'Deploy'} ${name}" onclick="${onField?'removeDeployed':'quickDeploy'}(${i})">${onField?'↙ Bench':full?'Choose slot':'＋ Deploy'}</button>${housingControls(i,o)}</article>`
}
function deployedCards(){
 return P.team.map(f=>formationCard(f.i,true)).join('')+Array.from({length:Math.max(0,cap()-teamSlots())},()=>'<div class="formation-empty"><span aria-hidden="true">＋</span><small>Empty slot</small></div>').join('')
}
function benchResults(){
 const bench=Object.keys(P.owned).map(Number).filter(i=>deployable(P.owned[i])&&!formationMember(i)&&matchesSearch(D[i],benchQuery,P.owned[i])).sort((a,b)=>P.owned[b].l-P.owned[a].l||D[b].rarity-D[a].rarity||a-b);
 const max=Math.max(0,Math.ceil(bench.length/BENCH_PAGE_SIZE)-1);benchPage=Math.min(benchPage,max);
 const page=bench.slice(benchPage*BENCH_PAGE_SIZE,(benchPage+1)*BENCH_PAGE_SIZE);
 return `<div class="bench-grid">${page.map(i=>formationCard(i,false)).join('')||'<p class="bench-empty">'+(benchQuery?'No matching creatures.':'All available creatures are deployed.')+'</p>'}</div>${max?'<div class="bench-pager">'+btn('Previous','setBenchPage('+(benchPage-1)+')',benchPage===0)+'<span>'+(benchPage+1)+' / '+(max+1)+'</span>'+btn('Next','setBenchPage('+(benchPage+1)+')',benchPage>=max)+'</div>':''}`
}
function setBenchQuery(q){benchQuery=String(q).slice(0,80);benchPage=0;if(tab==='Hunt'&&formationEditable())$('bench-results').innerHTML=benchResults()}
function setBenchPage(n){if(!formationEditable())return;benchPage=Math.max(0,n);$('bench-results').innerHTML=benchResults()}
function formationStats(){
 if(!P.owned[selected])return '';
 const d=D[selected];return `<details class="selected-species"><summary>${safe(formationName(selected))} · Combat stats</summary>${unitStatsHtml(d,P.owned[selected])}</details>`
}
let inspected=null,dragPick=null,placementHints=null;
const combatTargets=new WeakMap();
function presetRows(){
 return [0,1,2].map(n=>{
  const list=P.formations?.[n];
  return '<div><span>Slot '+(n+1)+' · '+(list?.length?list.map(f=>safe(formationName(f.i))).join(', '):'Empty')+'</span><button onclick="saveLineup('+n+')">Save</button><button onclick="loadLineup('+n+')" '+(list?.length?'':'disabled')+'>Load</button></div>';
 }).join('');
}
function saveLineup(n){
 if(!formationEditable()||!P.team.length||!validFormation())return formationReject('Deploy a valid team before saving.');
 const old=P.formations;
 if(old?.[n]?.length&&!window.confirm('Replace formation '+(n+1)+'?'))return;
 P.formations=Array.from({length:3},(_,k)=>k===n?P.team.map(({i,r,c})=>({i,r,c})):old?.[k]||null);
 if(!save()){P.formations=old;return formationReject('Could not save formation on this device.')}
 $('preset-rows').innerHTML=presetRows();formationNotice('Formation '+(n+1)+' saved.');
}
function loadLineup(n){
 if(!formationEditable())return;
 const list=P.formations?.[n];
 if(!list?.length||!validFormation(list))return formationReject('Check team capacity and return saved creatures from duties or reserve first.');
 P.team=list.map(({i,r,c})=>({i,r,c}));formationCommit('Formation '+(n+1)+' loaded.');
}
function autoArrange(){
 if(!formationEditable())return;
 const list=[],order=[...P.team].sort((a,b)=>D[a.i].range-D[b.i].range);
 if(!order.length)return formationReject('Deploy creatures to arrange them.');
 for(const {i} of order){
  const rows=D[i].range<=1?[4,5,6,7]:D[i].range===2?[5,6,4,7]:[6,7,5,4];
  // Keep the front/back roles. Within a row prefer a useful site, avoiding HP costs.
  const rank=p=>{
   const id=groundAt(p);
   if(id==='blight')return 1;
   if(!id||id==='ridge'&&D[i].range<2)return 0;
   return -1;
  };
  const p=rows.flatMap(r=>[3,2,4,1,5,0,6].map(c=>({i,r,c})).sort((a,b)=>rank(a)-rank(b)))
   .find(p=>fitsFootprint(p,p.r,p.c,list,4));
  if(!p)return formationReject('No room to arrange this team.');
  list.push(p);
 }
 if(!validFormation(list))return formationReject('Check capacity and available creatures.');
 P.team=P.team.map(f=>list.find(p=>p.i===f.i));formationCommit('Arranged by range and terrain. Melee in front, longer reach behind.');
}
function beginPick(e,i){
 if(!formationEditable()||e.button!==0||!e.isPrimary||dragPick)return;
 if(e.pointerType==='touch'&&!e.target.closest('.formation-portrait'))return;
 dragPick={i,id:e.pointerId,x:e.clientX,y:e.clientY,source:e.currentTarget,previous:[selected,formationPicked,inspected]};
}
function dragCell(e){
 const b=$('board')?.getBoundingClientRect();
 return b&&cellAt((e.clientX-b.left)*BOARD_W/b.width,(e.clientY-b.top)*BOARD_H/b.height);
}
function movePick(e){
 const d=dragPick;if(!d||e.pointerId!==d.id||!formationEditable()||tab!=='Hunt')return;
 if(!d.active){
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<7)return;
  d.active=true;d.source.setPointerCapture?.(d.id);d.source.classList.add('dragging');
  selected=d.i;formationPicked=true;inspected=null;placementHints=null;
  const b=$('board').getBoundingClientRect();
  if(b.bottom<100||b.top>window.innerHeight-100||b.bottom<0.6*b.height)$('board').scrollIntoView({block:'center',behavior:'instant'});
 }
 const cell=dragCell(e);if(cell!==d.cell){
  d.cell=cell;d.preview=null;
  const proposal=cell&&formationProposal(cell.r,cell.c);
  if(proposal?.list&&validFormation(proposal.list)){
   const allies=proposal.list.map(f=>({...f,hp:1,team:0,conditions:{}}));
   d.preview=allies.find(v=>v.i===selected);
   d.roster=[...allies,...units.filter(v=>v.team)];
  }
  showSiteTip(groundAt(d.preview)||highlightGround);
 }
 requestBattleDraw();
}
document.addEventListener('pointermove',movePick);
function endPick(e){
 const d=dragPick;if(!d||e.pointerId!==d.id)return;
 if(e.type==='lostpointercapture'&&e.target!==d.source)return;
 dragPick=null;if(!d.active)return;
 d.source.classList.remove('dragging');showSiteTip(highlightGround);
 if(!formationEditable()||tab!=='Hunt')return;
 const p=e.type==='pointerup'&&dragCell(e);
 if(p&&p.r>=4&&formationAt(p.r,p.c)?.i!==selected&&moveFormationTo(p.r,p.c))return;
 [selected,formationPicked,inspected]=d.previous;refreshFormation();
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,endPick);
// One paired site on each of three rows. The odd-row grid rotates about its center.
const groundTypes={
 ridge:{name:'High Ground',color:'#ffd378',base:'#795431',info:'+10% basic attack damage for creatures with range 2 or higher.',icon:['0001000','0011100','0110110','1100011','0001000','0011100','0110110']},
 grass:{name:'Tall Grass',color:'#aeec70',base:'#386032',info:'Enemies count this target as 2 hexes farther away for basic targeting. Taunts and Focus Fire take priority.',icon:['0000100','1001001','0101010','0111010','0011110','0011100','0011100']},
 ruins:{name:'Ancient Ruins',color:'#ffcb95',base:'#705762',info:'+10% armor and magic resistance.',icon:['1111111','0111110','0101010','0101010','0101010','0111110','1111111']},
 pool:{name:'Spirit Pool',color:'#95d5ff',base:'#294d91',info:'+8 mana at the start of each round.',icon:['0001000','0011100','0101010','1001001','0101010','0011100','0001000']},
 blight:{name:'Corrupted Ground',color:'#ff8098',base:'#791e49',info:'+15% direct damage. Lose 3% of max HP each round, down to 1 HP.',icon:['0000110','0001100','0011000','0111110','0001100','0011000','0110000']},
 spring:{name:'Healing Spring',color:'#77ffdb',base:'#136663',info:'Recover 4% of max HP each round. Healing penalties apply.',icon:['0011100','0011100','1111111','1111111','1111111','0011100','0011100']}
};
const biomeGround=[
 ['grass','spring','ridge'],['ruins','spring','pool'],['blight','grass','ridge'],
 ['spring','grass','pool'],['ruins','blight','ridge'],['blight','ruins','pool']
];
let groundSites=[],groundByCell=[],highlightGround=null,groundLayoutKey='';
function layoutGround(){
 groundByCell=[];groundSites=[];
 // One win advances the layout even on replay. Retries and formation edits stay stable.
 const shift=(area*2+(P.wins||0)*3+(P.stage||1)-1)%7;
 const key=area+'-'+shift;
 if(groundLayoutKey!==key)highlightGround=null;
 groundLayoutKey=key;
 biomeGround[area].forEach((id,n)=>{
  const r=n+4,c=(shift+[3,0,5][n])%7;
  for(const index of [7*r+c,7*(7-r)+6-c]){
   groundByCell[index]=id;groundSites.push({p:cells[index],id});
  }
 });
 resetHuntEvent(shift);
}

// Events follow simulation rounds. Painting, opening the forecast and changing speed
// never roll targets or apply an effect.
const huntEvents=[
 {name:'Creeping Roots',color:'#b9e582',start:1,duration:2,action:'Entry blocked',info:'Roots block entry to marked hexes. Creatures already there can leave.'},
 {name:'Rising Water',color:'#7fdbff',start:1,duration:3,action:'Flood spreading',info:'Water spreads each round. Creatures prefer dry routes but can still cross flooded hexes.'},
 {name:'Unstable Rift',color:'#ff9aca',start:4,duration:2,action:'Mana drain',info:'Creatures starting a round on a marked hex lose 12 mana.'},
 {name:'Wandering Spirits',color:'#8ef6e1',start:3,duration:3,action:'Spirit blessing',info:'Spirits move each round. Within 1 hex, gain 20% attack speed for 2 rounds. Visits refresh the blessing.'},
 {name:'Awakened Statues',color:'#ffda82',start:3,duration:3,action:'Statues awake',info:'Within 2 hexes of an awakened statue, gain 15% attack. The two auras do not stack.'},
 {name:'Abyssal Grasp',color:'#ff9593',start:6,duration:1,action:'Tentacles strike',info:'Three rounds before impact, the leading creature on each side marks its hex. Tentacles hit anyone there for 12% max HP before shields. Protect can absorb the blow.'}
];
const EVENT_PERIOD=8;
let encounterEvent;
function resetHuntEvent(shift){
 const config=huntEvents[area];
 // Reserve the two central lanes. Keep sites and the Battle Station unobstructed.
 const anchors=[];
 for(const r of [3,2]){
  for(const c of [2,3,4,1,5]){
   const index=r*7+c,mirror=55-index;
   if(groundByCell[index]||groundByCell[mirror]||anchors.some(i=>i===index||i===mirror))continue;
   anchors.push(index);
  }
 }
 const lane=shift%2;
 let pattern=anchors.slice(lane,lane+3);
 if(area===4)pattern=[anchors[1]];
 if(area===2)pattern=anchors.slice(0,3);
 if(area===3){
  // Walk along adjacent cells, returning to the first if the lane is short.
  const a=anchors[lane],b=anchors.find(i=>hexDist(cells[a],cells[i])===1)??a;
  const next=anchors.find(i=>i!==a&&hexDist(cells[b],cells[i])===1);
  pattern=[a,b,next??a];
 }
 encounterEvent={config,pattern,marks:[],tiles:[],active:false,warning:false,start:config.start,offset:0,at:0};
 updateEventTiles(0);
}
function updateEventTiles(turn){
 const e=encounterEvent,{config,pattern}=e;
 const cycle=Math.max(0,Math.floor((turn-1)/EVENT_PERIOD));
 e.start=config.start+cycle*EVENT_PERIOD;
 e.offset=turn-e.start;
 e.active=e.offset>=0&&e.offset<config.duration;
 e.warning=!e.active&&e.offset<0&&(area!==5||e.offset>=-3);
 if(area===5){e.tiles=e.active||e.warning?e.marks:[];return}
 const n=Math.max(0,e.offset);
 const indices=area===1?pattern.slice(0,n+1):area===3?[pattern[n%pattern.length]]:area===0?[pattern[0]]:pattern;
 e.tiles=indices.flatMap(i=>[cells[i],cells[55-i]]);
}
function eventTouches(u,radius=0){
 return encounterEvent.tiles.some(p=>radius?dist(u,p)<=radius:occupies(u,p.r,p.c));
}
function eventRouteCost(u,p){
 if(area>1||!encounterEvent||!(phase==='prep'||encounterEvent.active))return 1;
 if(!eventTouches({i:u.i,r:p.r,c:p.c}))return 1;
 return area===0?Infinity:3;
}
function statueBlessing(u){
 return area===4&&phase==='fight'&&encounterEvent.active&&eventTouches(u,2);
}
function spiritBlessing(u){
 return area===3&&phase==='fight'&&u.spiritUntil>=round;
}
function eventEffect(u){
 if(phase!=='fight'||!u.hp)return '';
 if(spiritBlessing(u))return 'Spirit · +20% speed';
 if(statueBlessing(u))return 'Statue · +15% ATK';
 if(area===5&&encounterEvent.warning&&eventTouches(u))return 'Tentacle warning';
 if(encounterEvent.active&&eventTouches(u))return encounterEvent.config.name;
 return '';
}
function beginHuntEvent(at){
 updateEventTiles(round);
 const e=encounterEvent;e.at=at;
 if(!e.active)return;
 if(!e.offset)log(e.config.name+' · '+e.config.action);
 for(const u of units){
  if(!u.hp)continue;
  if(area===2&&eventTouches(u)){
   const lost=Math.min(12,u.energy);mana(u,-lost);
   if(lost)floater(u,'−'+Math.ceil(lost)+' MP',e.config.color);
  }else if(area===3&&eventTouches(u,1)){
   if(!spiritBlessing(u))floater(u,'HASTE',e.config.color);
   u.spiritUntil=round+1;
  }else if(area===5&&eventTouches(u)){
   hurt(u,u.max*.12,false,null,'true',{environment:true});
  }
 }
}
function markAbyss(){
 const e=encounterEvent;
 if(area!==5||e.offset!==-3)return;
 // Select after movement, then keep the actual cells even if the creatures leave.
 e.marks=[];
 for(const side of [0,1]){
  const front=units.filter(u=>u.team===side&&u.hp>0).sort((a,b)=>side?b.r-a.r:a.r-b.r)[0];
  if(front)e.marks.push(cells[front.r*7+front.c]);
 }
 e.tiles=e.marks;
 log('Abyssal Grasp · strike on round '+e.start);
}
function eventLabel(){
 const e=encounterEvent,t=phase==='prep'?0:round;
 if(e.active)return e.config.action+(e.config.duration>1?' · '+(e.config.duration-e.offset)+' left':'');
 const next=e.start+(e.offset>=e.config.duration?EVENT_PERIOD:0);
 if(area===5&&e.warning)return 'Strike in '+(next-t);
 return 'Round '+next+(e.config.duration>1?'–'+(next+e.config.duration-1):'');
}
function forecastPanel(){
 const {config}=encounterEvent;
 return `<details id="event-forecast" style="--event:${config.color}"><summary><span class="event-sigil" style="background-position:-480px -${40*area}px" aria-hidden="true"></span><strong>${config.name}</strong><span id="event-time" role="status">${eventLabel()}</span></summary><div>${config.info} Both teams are affected. Repeats every ${EVENT_PERIOD} rounds.</div></details>`;
}
function updateForecast(){
 const box=$('event-forecast'),label=$('event-time');if(!box||!label)return;
 box.hidden=phase!=='fight'&&phase!=='prep';
 const text=eventLabel();if(label.textContent!==text)label.textContent=text;
 box.setAttribute?.('data-state',encounterEvent.active?'active':encounterEvent.warning?'warning':'idle');
}
// Six active rows, followed by six matching warnings. Every 80px cell has
// transparent gutters and a ground contact at (40,56).
let eventAtlas;
function huntEventArt(){
 if(!eventAtlas){
  eventAtlas=new Image();eventAtlas.decoding='async';
  eventAtlas.onload=()=>requestBattleDraw();
  eventAtlas.src=pixelArtUrl('assets/arena-props/hunt-events.png');
 }
 return eventAtlas;
}
function eventFrame(e,index,now,moving){
 if(!moving)return 12;
 if(e.warning)return Math.floor(now/95)%24;
 // A turn may be re-timed mid-animation. Use the combat clock for strikes
 // and emergence, leaving ambient water, spirits and sparks free to loop.
 const phaseInRound=clamp((now-e.at)*speed/650,0,1);
 if(area===1)return (Math.floor(now/62)+index*7)%24;
 if(area===3)return (Math.floor(now/72)+index*12)%24;
 const progress=(e.offset+phaseInRound)/e.config.duration;
 // Keep the opening and collapse aligned, stagger the rotating shards in between.
 const drift=area===2?Math.sin(Math.PI*progress)*((index*5)%7-3):0;
 return Math.min(23,Math.max(0,Math.floor(24*progress+drift)));
}
function drawHuntEvent(c,now){
 const e=encounterEvent;
 if(!e||(!e.active&&!e.warning)||!['prep','fight'].includes(phase))return;
 const moving=!motionReduced(),color=e.config.color,art=huntEventArt();
 const loaded=art.complete&&art.naturalWidth===1920&&art.naturalHeight===960;
 const beat=moving?Math.floor(now/105):0;
 const frac=moving?clamp((now-e.at)*speed/650,0,1):.5;
 c.save();c.imageSmoothingEnabled=false;
 // Broken inlays mark the aura boundary without masking permanent terrain.
 if(area===3||area===4){
  const radius=area===3?1:2;
  for(const p of playableCells){
   if(!eventTouches(p,radius)||e.tiles.includes(p))continue;
   const k=depthScale(p.y);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=Math.round(p.x+26*k*Math.cos(a)),y=Math.round(p.y+13*k*Math.sin(a));
    c.fillStyle='#100e24aa';c.fillRect(x-1,y-1,4,4);
    c.fillStyle=(i+beat+p.r)%6===0?'#fff9cd':color+'bd';c.fillRect(x,y,2,2);
   }
  }
 }
 for(let index=0;index<e.tiles.length;index++){
  const p=e.tiles[index],k=depthScale(p.y),frame=eventFrame(e,index,now,moving);
  c.save();c.translate(Math.round(p.x),Math.round(p.y));c.scale(k,k);
  if(loaded){
   const row=area+(e.warning?6:0);
   if(index%2&&area!==2)c.scale(-1,1);
   if(moving&&e.active&&area===1&&Math.floor(index/2)===e.offset){
    // Only the newly submerged pair swells. Existing waves keep their phase.
    const rise=1-(1-Math.min(1,frac*3))**3;
    c.scale(.78+.22*rise,.35+.65*rise);
   }
   let dx=0,dy=0;
   if(moving&&e.active&&area===3&&e.offset>0&&frac<.65){
    // Leave a trail between successive spirit stops. The aura always marks
    // the current tile, even during the arrival animation.
    const prev=e.pattern[e.offset-1],from=cells[index?55-prev:prev];
    const travel=Math.min(1,frac/.4),rest=(1-travel)**2;
    dx=Math.round((from.x-p.x)*(index?-1:1)*rest/k);
    dy=Math.round((from.y-p.y)*rest/k-8*Math.sin(Math.PI*travel));
    for(let j=1;j<=8;j++){
     const u=rest+(1-rest)*j/9,x=(from.x-p.x)*u*(index?-1:1)/k,y=(from.y-p.y)*u/k-12-Math.sin(u*Math.PI)*7;
     c.globalAlpha=(1-frac/.65)*(1-u);c.fillStyle=j%2?color:'#f4ffff';
     c.fillRect(Math.round(x),Math.round(y),3,3);
    }
   }
   c.globalAlpha=1;
   c.drawImage(art,80*frame,80*row,80,80,dx-40,dy-56,80,80);
  }else{
   // Warnings remain readable during a slow download or a failed decode.
   c.fillStyle='#110d21';c.fillRect(-9,-11,18,20);c.fillStyle=color;
   c.fillRect(-2,-8,4,9);c.fillRect(-2,4,4,3);
  }
  c.restore();
 }
 c.restore();
}
// Keep the side brackets visible even when a large creature fills its tile.
function drawEventCues(c,now){
 const e=encounterEvent;
 if(!e||phase!=='fight'||!(e.warning||e.active))return;
 const blink=motionReduced()?0:Math.round(1.5*Math.sin(now/155));
 c.save();
 for(const p of e.tiles){
  const x=Math.round(p.x),y=Math.round(p.y),size=Math.round(26*depthScale(p.y));
  for(const side of [-1,1]){
   const dx=x+side*(size+(e.warning?blink:0));
   c.fillStyle='#120f22';c.fillRect(dx-2,y-4,5,9);
   c.fillStyle=e.config.color;c.fillRect(dx-1,y-3,3,7);
   c.fillStyle='#fff3c5';c.fillRect(dx-1,y-1,3,3);
  }
  if(area===5&&e.warning){
   const bx=x+(x>BOARD_W-40?-24:24),by=y-13;
   c.fillStyle='#210e23';c.fillRect(bx-10,by-7,20,14);c.fillRect(bx-7,by-10,14,20);
   c.fillStyle='#f76573';c.fillRect(bx-8,by-6,16,12);c.fillRect(bx-6,by-8,12,16);
   c.fillStyle='#531631';c.fillRect(bx-6,by-6,12,12);
   const digit=['','010110010010111','111001111100111','111001111001111'][e.start-round];
   c.fillStyle='#fff5da';
   for(let j=0;j<digit.length;j++)if(digit[j]==='1')c.fillRect(bx-3+2*(j%3),by-5+2*Math.floor(j/3),2,2);
  }
 }
 c.restore();
}

function groundAt(u){
 if(!u)return;
 const i=u.r*7+u.c;
 return groundByCell[i]||(isFabled(u.i)?groundByCell[i+1]:undefined);
}
function terrainDefense(u,stat){
 const base=groundAt(u)==='ruins'?stat*1.1:stat;
 return Math.max(0,base+value(u,'guard')-value(u,'shred')-value(u,'dread'));
}
function terrainDamage(u,basic){
 const id=groundAt(u);
 if(id==='blight')return 1.15;
 return id==='ridge'&&basic&&D[u.i].range>=2?1.10:1;
}
function terrainRound(u){
 if(!u.hp)return;
 switch(groundAt(u)){
  case 'pool':mana(u,8);break;
  case 'spring':heal(u,u.max*.04,{healPower:1,healingDone:0});break;
  case 'blight':{
   const loss=Math.min(u.hp-1,u.max*.03);if(loss<=0)break;
   const before=u.hp;u.hp-=loss;u.minLiving=Math.min(u.minLiving,u.hp/u.max);
   visualHealthChange(u,before,u.hp);floater(u,'−'+Math.ceil(loss),groundTypes.blight.color);break;
  }
 }
}
function groundLegend(){
 return '<div id="ground-legend" role="group" aria-label="Tactical terrain">'+biomeGround[area].map(id=>{
  const g=groundTypes[id];
  const glyph=g.icon.map((row,y)=>[...row].map((bit,x)=>bit==='1'?'M'+x+' '+y+'h1v1h-1z':'').join('')).join('');
  return `<button id="site-${id}" aria-pressed="${highlightGround===id}" style="--site:${g.color}" onclick="highlightSite('${id}')" aria-controls="site-tip"><svg viewBox="0 0 7 7" aria-hidden="true"><path fill="currentColor" d="${glyph}"/></svg>${g.name}</button>`;
 }).join('')+'</div><div id="site-tip" role="status" hidden></div>';
}
function showSiteTip(id){
 const el=$('site-tip');if(!el)return;
 const g=groundTypes[id];el.hidden=!g;el.textContent=g?g.name+' · '+g.info:'';
}
function highlightSite(id){
 highlightGround=id===highlightGround?null:id;
 for(const key of biomeGround[area])$('site-'+key)?.setAttribute?.('aria-pressed',String(key===highlightGround));
 showSiteTip(highlightGround);requestBattleDraw();
}
// Bake the terrain textures into the full-resolution arena. Only glints and selection move.
function drawGroundSites(c){
 for(const {p,id} of groundSites){
  const g=groundTypes[id],scale=depthScale(p.y);
  c.save();c.translate(p.x,p.y);c.scale(scale,scale);
  function oval(x,y,w,h,color){
   c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  function shape(color,...xy){
   c.beginPath();c.moveTo(xy[0],xy[1]);for(let j=2;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1]);
   c.closePath();c.fillStyle=color;c.fill();
  }
  oval(0,3,31,16,'#0b091c99');oval(0,1,29,15,'#171323');
  oval(0,0,28,14,g.color);oval(0,0,27,13,g.base);
  const water=id==='spring'||id==='pool';
  if(water){
   for(let j=0;j<4;j++)oval(-2,0,25-j*5,12-j*2,j%2?g.base:g.color+'66');
   for(let j=0;j<11;j++){c.fillStyle=j%3?g.color:'#ecfdff';c.fillRect((j*17)%37-20,(j*7)%15-7,2+j%5,1)}
  }
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8,x=Math.cos(a)*24,y=Math.sin(a)*11;
   if(id==='grass'){
    for(let k=-1;k<=1;k++){
     const h=6+(j*3+k+2)%7;
     shape(k?j%2?'#6caa42':'#4e8e39':g.color,x-2,y,x+k*6-2,y-h,x+2,y);
    }
   }else if(id==='blight'){
    shape('#351231',x-3,y,x*.5-4,y*.55,0,0,x*.5+1,y*.52,x+2,y);
    shape(g.color,x,y,x*.5-1,y*.6,0,0,x*.5+1,y*.48);
   }else{
    const h=water?2:id==='ridge'?4+j%3:y<0&&j%2?11:3;
    const w=water?2+j%2:4;
    shape('#282032',x-w,y-h,x+w,y-h,x+w,y+2,x-w,y+2);
    shape(j%2?'#946f58':'#635667',x-w,y-h,x,y-h,x,y+1,x-w,y+1);
    if(id==='ridge')shape('#b38654',x-w,y-h,x+1,y-h-5,x+w,y-h);
    else oval(x,y-h,w,1.6,j%3?'#bda88b':g.color);
    c.fillStyle='#fff1c9';c.fillRect(x-w,y-h,2,1);
   }
  }
  oval(0,-2,11,10,'#110e20df');c.fillStyle=g.color;
  g.icon.forEach((row,y)=>{for(let x=0;x<7;x++)if(row[x]==='1')c.fillRect(x*2-7,y*2-9,2.1,2.1)});
  c.restore();
 }
}
function drawSiteLights(c,now){
 const time=motionReduced()?0:now/1000;
 const highlighted=groundAt(dragPick?.preview)||highlightGround;
 c.save();
 for(const {p,id} of groundSites){
  const selected=id===highlighted;
  const k=depthScale(p.y),color=groundTypes[id].color;
  if(selected){
   c.beginPath();c.ellipse(p.x,p.y,32*k,18*k,0,0,Math.PI*2);
   c.lineWidth=5;c.strokeStyle='#130f24';c.stroke();c.lineWidth=3;c.strokeStyle=color;c.stroke();
   for(const side of [-1,1]){
    const x=p.x+side*(34+2*Math.cos(time*4))*k;
    c.beginPath();c.moveTo(x,p.y);c.lineTo(x+side*7,p.y-5);c.lineTo(x+side*7,p.y+5);c.closePath();
    c.lineWidth=1.5;c.strokeStyle='#130f24';c.stroke();c.fillStyle=color;c.fill();
   }
  }
  for(let j=0;j<3;j++){
   const t=(time*.55+j/3+p.x*.02)%1;
   c.globalAlpha=Math.sin(t*Math.PI);c.fillStyle=color;
   c.fillRect(p.x+(j-1)*19*k,p.y-(5+t*14)*k,2.5,2.5);
  }
  c.globalAlpha=1;
 }
 c.restore();
}

function basicPriority(u,v){
 return dist(u,v)+(groundAt(v)==='grass'?2:0);
}
function openingTarget(u,foes){
 const priority=!u.team&&phase==='fight'&&command.until>=round&&foes.includes(command.focus)?command.focus:null;
 return foes.find(v=>status(v,'taunt')&&dist(u,v)<=2)||priority||foes.reduce((best,v)=>!best||basicPriority(u,v)<basicPriority(u,best)?v:best,null);
}
function chooseStatusUnit(index){
 if(phase==='fight'&&command.armed){castCommand(units[index]);$('keeper-controls')?.scrollIntoView?.({block:'nearest'});return}
 inspectUnit(index);$('unit-inspection')?.scrollIntoView?.({block:'nearest'});
}
function inspectUnit(index){
 inspected=units[index]||null;
 if(formationEditable()&&formationPicked)clearFormationPick();
 updateInspection();requestBattleDraw();
}
function focusUnit(){
 return formationEditable()&&formationPicked?units.find(u=>!u.team&&u.i===selected):inspected;
}
function updateInspection(){
 const panel=$('unit-inspection');if(!panel)return;
 const u=focusUnit();panel.hidden=!u||!units.includes(u);
 if(panel.hidden)return;
 const d=D[u.i],def=signatures[d.parents?d.parents[u.casts%2]:u.i];
 const effects=STATUS_ORDER.filter(k=>k==='shield'?u.shield>0:status(u,k)).map(k=>statusDisplay(k)+(k==='shield'?' '+Math.ceil(u.shield):''));
 if(keeperEffect(u))effects.push(keeperEffect(u));
 if(eventEffect(u))effects.push(eventEffect(u));
 const t=u.hp>0&&(phase==='prep'?previewFor(u).target:combatTargets.get(u));
 const site=u.hp>0&&groundTypes[groundAt(u)];
 const name=v=>safe(v.team?D[v.i].name:formationName(v.i));
 const html='<strong>'+(u.team?'Wild':'Ally')+' · '+name(u)+'</strong> · '+d.role+
  '<div>'+Math.ceil(u.hp)+'/'+Math.ceil(u.max)+' HP · '+Math.floor(u.energy)+'/100 Mana · '+Math.round(effectiveAttack(u))+' ATK · '+Math.round(terrainDefense(u,u.armor))+' DEF · '+Math.round(terrainDefense(u,u.resist))+' RES</div>'+
  '<div>Range '+d.range+' · '+(phase==='prep'?'Likely target':'Target')+' '+(t?.hp?name(t):'—')+' · Relic '+(relicDef(u.e)?.name||'None')+'</div>'+
  (site?'<div style="color:'+site.color+'">'+site.name+' · '+site.info+'</div>':'')+
  '<div><b>'+def[0]+'</b> '+def[1]+'</div>'+(effects.length?'<div>Effects · '+effects.join(' · ')+'</div>':'')+
  (phase==='prep'?'<small>Blue rings show reach · Gold dots show the opening route · Red marks the target</small>':'');
 const body=$('inspection-body');if(body._html!==html){body.innerHTML=html;body._html=html}
}
let projection=null;
function previewFor(u){
 if(projection?.u===u&&projection.units===units)return projection;
 const target=openingTarget(u,units.filter(v=>v.hp>0&&v.team!==u.team).sort((a,b)=>dist(u,a)-dist(u,b)));
 const path=target&&dist(u,target)>D[u.i].range?approachPath(u,target,dragPick?.preview===u?dragPick.roster:units):[];
 return projection={units,u,target,path};
}
function drawTactics(c,active){
 const u=dragPick?.preview||focusUnit();if(!u?.hp||(!dragPick?.preview&&!units.includes(u)))return;
 const prep=formationEditable(),plan=prep?previewFor(u):null,t=prep?plan.target:combatTargets.get(u);
 const pos=v=>active.find(a=>a.u===v)?.p||point(v);
 function ring(p,color,w,h,line){
  c.beginPath();c.ellipse(p.x,p.y,w,h,0,0,Math.PI*2);
  c.strokeStyle='#0b162399';c.lineWidth=line+2;c.stroke();
  c.strokeStyle=color;c.lineWidth=line;c.stroke();
 }
 c.save();
 if(prep){
  for(const p of playableCells)if(dist(u,p)<=D[u.i].range)ring(p,'#73dfffcc',29*depthScale(p.y),17*depthScale(p.y),2);
  let a=point(u);
  for(const cell of plan.path){
   const b=point({...cell,i:u.i});
   for(let k=1;k<=6;k++){c.beginPath();c.arc(a.x+(b.x-a.x)*k/6,a.y+(b.y-a.y)*k/6,2.6,0,Math.PI*2);c.fillStyle='#ffde81';c.fill();c.strokeStyle='#482919';c.lineWidth=1;c.stroke()}
   a=b;
  }
 }
 ring(pos(u),'#fff6bb',27,14,3);
 if(t?.hp&&t!==u)ring(pos(t),t.team===u.team?'#7cffbf':'#ff685d',28,15,3);
 c.restore();
}

function deploymentPanel(){return `<section class="panel deploy-panel formation-editor"><div class="section-heading"><h3>Formation</h3><small id="formation-count">${teamSlots()}/${cap()} deployed</small></div><div class="lineup-tools"><button onclick="autoArrange()">Auto arrange</button><details><summary>Presets</summary><div id="preset-rows">${presetRows()}</div></details></div><div id="formation-team" class="formation-strip">${deployedCards()}</div><details class="hunt-bench" open><summary>Bench <small id="bench-count">${Object.keys(P.owned).length-P.team.length}</small></summary><label class="bench-search">Find a creature<input id="bench-search" type="search" placeholder="Search name, role, rarity…" autocomplete="off" value="${safe(benchQuery)}" oninput="setBenchQuery(this.value)"></label><div id="bench-results">${benchResults()}</div></details><div id="formation-stats">${formationStats()}</div><details class="combat-help"><summary>How combat works</summary><p>Basic attacks grant 24 mana; taking damage grants 7. At 100 mana a creature uses its signature ability. Speed is actions per round, armor mitigates physical damage, resistance mitigates magic damage, and basic attacks can crit or be dodged. Freeze prevents actions; fear reduces damage; curse reduces healing.</p>${btn('Reset encounter preview','reset()')}</details></section>`}
function refreshFormation(updateTeam=false){
 if(tab!=='Hunt'||!formationEditable())return;
 placementHints=null;updateInspection();
 const instruction=$('formation-instruction'),clear=$('formation-clear');if(instruction)instruction.textContent=formationInstruction();if(clear)clear.hidden=!formationPicked;const quick=$('formation-quick');if(quick){quick.hidden=!formationQuickVisible();quick.textContent=formationQuickLabel()}
 const focused=document.activeElement?.id;const team=$('formation-team'),bench=$('bench-results');if(team){const left=team.scrollLeft;team.innerHTML=deployedCards();team.scrollLeft=left||0}if(bench){const top=bench.scrollTop;bench.innerHTML=benchResults();bench.scrollTop=top||0}
 if($('formation-stats'))$('formation-stats').innerHTML=formationStats();
 if(updateTeam){
  if($('hunt-conditions'))$('hunt-conditions').innerHTML=huntWeatherInfo();
  if($('formation-count'))$('formation-count').textContent=teamSlots()+'/'+cap()+' deployed';
  if($('bench-count'))$('bench-count').textContent=Object.keys(P.owned).length-P.team.length;
  if($('begin-hunt'))$('begin-hunt').disabled=!P.team.length;
  if($('formation-synergy'))$('formation-synergy').innerHTML=synergyPanel();refreshFieldSynergies();
  updateCombatHud();prepareHunt();
 }
 if(focused?.startsWith('formation-pick-')||focused?.startsWith('formation-action-')){const target=updateTeam?focused.replace('formation-action-','formation-pick-'):focused;$(target)?.focus?.({preventScroll:true})}
 requestBattleDraw();
}
function clearFormationPick(){formationPicked=false;formationMessage='';refreshFormation()}
function formationCommit(message){formationPicked=false;formationMessage=message;setup(false);save();refreshFormation(true)}
function removeDeployed(i){
 if(!formationEditable()||!formationMember(i))return;
 P.team=P.team.filter(f=>f.i!==i);formationCommit(formationName(i)+' sent to the bench.');
}
function quickDeploy(i){
 if(!formationEditable()||!deployable(P.owned[i])||formationMember(i))return;
 if(teamSlots()+slotCost(i)>cap()){selectUnit(i,true);return}
 const row=D[i].range>1?7:4;
 const choices=cells.filter(p=>p.r>=4&&fitsFootprint({i},p.r,p.c,P.team,4)).sort((a,b)=>Math.abs(a.r-row)-Math.abs(b.r-row)||Math.abs(a.c-3)-Math.abs(b.c-3)||a.c-b.c);
 if(!choices.length){selectUnit(i,true);formationReject('No two adjacent free hexes. Move or bench creatures first.');return;}
 const {r,c}=choices[0];P.team.push({i,r,c});playCreatureCry(i);formationCommit(formationName(i)+' deployed.');
}

function card(i,extra='',o=P.owned[i]){const d=D[i];if(isFabled(i)&&!hasDiscovered(i))return '<div class="fabled-capture-encounter">'+portrait(i,o)+'<b>'+d.name+'</b>'+extra+'</div>';return `<article ${codexFrame(d,o,'capture-species-card')}>${codexArt(d,o,portrait(i,o))}<b>${d.name}${o?.anomaly?' ✦':''}</b>${isFabled(i)?'<strong class="fabled-title">'+d.title+'</strong><small class="fabled-passive-name">STALKING DREAD · 2 slots</small>':''}${o&&Number.isInteger(o.trait)?`<small>${personalities[o.trait][0]}</small>`:''}${isRareVariant(o)?`<small class="variant-tag variant-${variantOf(o)}">${variantLabel(o)}</small>`:''}${codexSymbols(d,o)}${d.parents?`<small class="lineage-caption">${lineageLabel(d)}</small>`:''}${extra}</article>`}function btn(s,fn,disabled=false){return `<button onclick="${fn}" ${disabled?'disabled':''}>${s}</button>`}function go(t){if(t!=='World')fieldRegion=null;if(t!=='Profile')profileSettingsOpen=false;if(t==='Fabled'&&!fabledCount())t='Bestiary';const changedTab=tab!==t;if(t==='Sanctuary'||tab==='Sanctuary')habitatOpen=null;if(changedTab){closeRelicDialog();formationPicked=false;formationMessage='';fieldSynergyOpen=null;if(tab==='Collection'){cancelRelease();releaseNotice=''}if(t==='Shop')shopNotice='';}tab=t;if(t!=='Hunt'){stopFabledIntro();stopAnimation();stopBattleSounds();}render();if(changedTab)window.scrollTo?.({top:0,behavior:'instant'})}
function render(){if(tab!=='Hunt'&&huntWide)setHuntWide(false);daily();if(developerMode)$('preview-notice').innerHTML='<div class="fabled-preview-notice"><b style="color:#ffda91;border:1px solid currentColor;padding:2px 5px;border-radius:4px">DEV</b> · Test save · <button type="button" onclick="openProfileSettings()">Developer Mode</button></div>';if(GAME_PREVIEW)$('preview-notice').innerHTML='<p class="fabled-preview-notice">'+(ACTOR_PREVIEW?'Creature animation test preview':HYBRID_PREVIEW?'New hybrid art test preview':NURSERY_PREVIEW?'Bloodlines nursery test preview':CARE_PREVIEW?'Creature care test preview':HABITAT_PREVIEW?'Sanctuary art test preview':WORLD_PREVIEW?'Living World test preview':SHOP_PREVIEW?'Caravan test preview':'Fabled test preview')+' · no game progress is saved. <a href="./">Exit preview</a></p>';$('profile-header').innerHTML=profileHeaderButton();$('stats').innerHTML=keeperStats();$('nav').innerHTML=navHtml();if(tab==='Home')view.innerHTML=homePanel();else if(tab==='Profile')view.innerHTML=profilePanel();else if(tab==='Achievements')view.innerHTML=achievementPanel();else if(tab==='World')view.innerHTML=worldPanel();else if(tab==='Bestiary')view.innerHTML=codexTabs()+bestiaryPanel();else if(tab==='Fabled')view.innerHTML=codexTabs()+fabledPanel();else if(tab==='Hybrids')view.innerHTML=codexTabs()+hybridPanel();else if(tab==='Collection')view.innerHTML=codexTabs()+rosterPanel();else if(tab==='Relics')view.innerHTML=codexTabs()+relicCatalog();else if(tab==='Sanctuary')view.innerHTML=sanctuaryPanel();else if(tab==='Shop')view.innerHTML=shopPanel();else hunt();save()}
function quest(k){daily();const entry=DAILY_QUESTS.find(q=>q[0]===k);if(entry&&P.daily[k]>=entry[2]&&!P.daily.claimed.includes(k)){P.daily.claimed.push(k);P.money+=entry[3];render();return true}return false}
function train(i){if(!P.owned[i]||P.money<TRAIN_COST||phase==='fight'||P.pending)return false;daily();P.money-=TRAIN_COST;xp(i,TRAIN_XP);gainBond(P.owned[i],1);P.daily.training++;changed();return true}
function manifest(i){const o=P.owned[i],c=EVOLUTION_COST[o?.m];if(!o||isFabled(i)||phase==='fight'||P.pending||o.m>=2||o.l<(o.m?6:3)||P.money<c)return false;P.money-=c;o.m++;changed();return true}
function changed(){if(phase==='prep')setup(false);render()}
// Living Battlefields: projected ground coordinates are visual only. Logical cells and distance rules are unchanged.
const BOARD_W=550,BOARD_H=435;
const depthScale=y=>.80+.28*clamp((y-48)/330,0,1);
const cells=Array.from({length:56},(_,i)=>{
 const r=Math.floor(i/7),c=i%7,t=r/7,y=53+326*(.76*t+.24*t*t),scale=.83+.19*t;
 return {r,c,x:275+(42+c*67+(r%2)*33.5-275)*scale,y};
});
// Retain stable row-major indices for paths and saved formations.
const playableCells=cells.filter(p=>!stationCell(p));
const cellNeighbors=cells.map(p=>playableCells.filter(n=>dist(n,p)===1).map(n=>n.r*7+n.c));
function cellAt(x,y){const p=playableCells.reduce((a,b)=>Math.hypot(b.x-x,b.y-y)<Math.hypot(a.x-x,a.y-y)?b:a);return Math.hypot((p.x-x)/34,(p.y-y)/27)<=1.10?p:null}
function hexDist(a,b){let r=a.r-b.r,q=a.c-Math.floor(a.r/2)-b.c+Math.floor(b.r/2);return(Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2}
function dist(a,b){if(!isFabled(a.i)&&!isFabled(b.i))return hexDist(a,b);let min=Infinity;for(const p of footprint(a))for(const q of footprint(b))min=Math.min(min,hexDist(p,q));return min}function explore(i){if(phase==='fight'||P.pending||fabledEvent()||realmActive()||fieldEncounter()||P.stage<i*4+1)return;endless=false;area=i;replay=i!==current();phase='prep';delete P.defeatReport;setup();go('Hunt')}
function selectUnit(i,showBoard=false){
 if(!formationEditable()||!Number.isInteger(i)||!deployable(P.owned[i]))return;
 if($('hunt-panel-Formation')?.hidden)showHuntPanel('Formation');
 inspected=null;selected=i;formationPicked=true;formationMessage='';playCreatureCry(i);refreshFormation();
 if(showBoard){const el=$('board'),box=el?.getBoundingClientRect?.();if(box&&typeof window.innerHeight==='number'&&(box.bottom>window.innerHeight||box.top<0))el.scrollIntoView?.({block:'center',behavior:'instant'})}
}
function formationProposal(r,c){
 if(!formationEditable()||!formationPicked||!deployable(P.owned[selected])||!Number.isInteger(r)||!Number.isInteger(c)||r<4||r>7||c<0||c>6)return false;
 const old=formationMember(selected),occ=formationAt(r,c),name=formationName(selected);
 if(old&&occ===old)return {same:true}
 if(occ){r=occ.r;c=occ.c}
 const list=P.team.map(f=>({...f})),oldIndex=list.findIndex(f=>f.i===selected),occIndex=occ?list.findIndex(f=>f.i===occ.i):-1;
 let message;
 if(old){if(occ){list[occIndex].r=old.r;list[occIndex].c=old.c}list[oldIndex].r=r;list[oldIndex].c=c;message=occ?name+' swapped with '+formationName(occ.i)+'.':name+' moved.'}
 else if(occ){list[occIndex]={i:selected,r,c};message=name+' deployed; '+formationName(occ.i)+' benched.'}
 else{list.push({i:selected,r,c});message=name+' deployed.'}
 return {list,message};
}
function moveFormationTo(r,c){
 const plan=formationProposal(r,c);if(!plan)return false;
 if(plan.same){clearFormationPick();return false}
 const {list,message}=plan;
 if(teamSlots(list)>cap())return formationReject('Formation full. Bench a creature to free '+slotCost(selected)+' slot'+(slotCost(selected)>1?'s':'')+', or replace a deployed creature.');
 if(!validFormation(list))return formationReject('Not enough free adjacent hexes for that placement. Choose a clear space.');
 const site=groundTypes[groundAt(list.find(f=>f.i===selected))];
 P.team=list;formationCommit(message+(site?' '+site.name+' · '+site.info:''));return true
}
function formationTarget(x,y){
 const p=cellAt(x,y);
 const atTile=p&&p.r>=4&&Math.hypot(x-p.x,y-p.y)<15;
 // Exact ground markers win, otherwise allow taps on the visible creature body.
 if(atTile&&(formationPicked||formationAt(p.r,p.c)))return p;
 const hits=P.team.map(f=>({f,p:point(f)})).filter(({p,f})=>{const k=depthScale(p.y),scale=evolutionScale(P.owned[f.i])*(isFabled(f.i)?1.72:1);return Math.abs(x-p.x)<28*k*scale&&y>=p.y-52*k*scale&&y<=p.y+12*k}).sort((a,b)=>b.p.y-a.p.y);
 return hits[0]?cells[hits[0].f.r*7+hits[0].f.c]:p;
}
let hitUnits=[];
function place(e){
 if(tab!=='Hunt')return;
 const b=$('board').getBoundingClientRect(),x=(e.clientX-b.left)*BOARD_W/b.width,y=(e.clientY-b.top)*BOARD_H/b.height;
 const station=battleStation;
 if((P.profile?.character||phase==='fight')&&x>=station.x&&x<=station.x+station.w&&y>=station.y-34&&y<=station.y+station.h&&!cellAt(x,y)){
  if(phase==='fight'&&command.charge===100)activateCommand();else cheerKeeper();return;
 }
 if(phase==='prep'&&showHuntGrid&&Math.abs(y-boundaryY)<17&&(x<32||x>BOARD_W-32)&&!cellAt(x,y)){
  toggleHuntWeather();return;
 }

 const hit=hitUnits.find(({u,p,size})=>units.includes(u)&&u.hp>0&&Math.abs(p.x-x)<size*.44&&y>=p.y-size*.85&&y<=p.y+10);
 if(phase==='fight'&&command.armed){
  const ring=hitUnits.find(({u,p})=>eligibleCommand(u)&&Math.hypot((x-p.x)/31,(y-p.y)/17)<=1);
  castCommand(ring?.u||hit?.u);return;
 }
 const item=relicTargetAt(x,y,b.width,b.height);if(item){inspectBattleRelic(units.indexOf(item.u));return;}
 const siteCell=cellAt(x,y),site=groundAt(siteCell);
 if(site&&!formationPicked&&(!hit||Math.hypot(x-siteCell.x,y-siteCell.y)<13)&&!units.some(u=>u.hp>0&&occupies(u,siteCell.r,siteCell.c))){
  highlightSite(site);return;
 }
 const p=formationTarget(x,y);
 if(!formationEditable()||!p||p.r<4||hit?.u.team&&!formationPicked&&!formationAt(p.r,p.c)){
  if(hit)inspectUnit(units.indexOf(hit.u));
  return;
 }
 const occ=formationAt(p.r,p.c);
 if(!formationPicked){if(occ)selectUnit(occ.i);return}
 moveFormationTo(p.r,p.c);
}

// Living Legends: assets and visual-only animation. Creature IDs/save data stay unchanged.
const portraits=[];
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let motionMode='auto';
try{const value=localStorage.getItem('cryptarium-beta-motion');if(['auto','full','reduced'].includes(value))motionMode=value}catch{}
const syncStationPreviews=window.customElements?installStationPreviews():null;
const motionReduced=()=>motionMode==='reduced'||(motionMode==='auto'&&reducedMotion.matches);
const flying=new Set([1,4,14,16,17,20,22,24,27]);
const floating=new Set([7,10,21]);
const swimming=new Set([6,8,12,13,18,19,26]);
const spriteMotion=i=>{const ids=D[i].parents||[i];return ids.some(v=>flying.has(v))?'winged':ids.some(v=>floating.has(v))?'floating':ids.some(v=>swimming.has(v))?'swimming':'grounded'};
const spritePath=(i,m=0)=>{if(isFabled(i))return 'assets/fabled/wendigo.webp';if(isHybrid(i)){if(hybridArtReady(i))return `assets/hybrids/${String(D[i].artIndex).padStart(2,'0')}-${m}.webp`;i=D[i].parents[0]}return m>0?`assets/evolved/${String(i).padStart(2,'0')}-${m}.webp`:`assets/living/${String(i).padStart(2,'0')}.webp`};
function spriteFilter(o){return o?.anomaly?'hue-rotate(125deg) saturate(1.25) drop-shadow(0 0 3px #72e3ef)'+(variantOf(o)==='natural'?'':' '+VARIANTS[variantOf(o)][1]):VARIANTS[variantOf(o)][1]}
function portrait(i,specimen=false){
 const o=typeof specimen==='boolean'?{anomaly:specimen}:specimen||{},m=isFabled(i)?0:Math.max(0,Math.min(2,o.m||0));
 const gilt=i===21&&variantOf(o)==='gilded';
 if(isHybrid(i)&&!hybridArtReady(i)){const d=D[i];return `<span class="lineage-crest" data-cry-id="${i}" role="img" aria-label="${d.name} ancestry preview">${d.parents.map(p=>`<img src="${pixelArtUrl(spritePath(p,m))}" alt="${D[p].name}${isRareVariant(o)?' · '+variantLabel(o):''}" width="80" height="80" loading="lazy" decoding="async" style="filter:${spriteFilter(o)}"${portraitVariantAttrs(o)}>`).join('')}<span>Lineage preview</span></span>`}return `<span class="sprite-stage ${o.anomaly?'anomaly':''} variant-${variantOf(o)} form-${m}" data-cry-id="${i}"><img class="pixel-creature motion-${spriteMotion(i)}" src="${gilt?'assets/variants/wisp-gilded-'+m+'.png':pixelArtUrl(spritePath(i,m))}" alt="${D[i].name}${isFabled(i)?'':' · '+FORMS[m]}${isRareVariant(o)?' · '+variantLabel(o):''}" width="128" height="128" loading="${gilt?'eager':'lazy'}" decoding="async" style="--delay:${-(i%7)*.29}s;filter:${gilt?'none':spriteFilter(o)}"${gilt?' data-variant-render="gilded" data-variant-baked="1"':portraitVariantAttrs(o)} onerror="this.onerror=null;this.dataset.variantBaked='';this.style.filter='${spriteFilter(o)}';this.src='${spritePath(D[i].parents?.[0]??i)}'"></span>`;
}
function sprite(i,m=0){
 const key=i*3+m;
 if(!portraits[key]){let im=new Image();im.decoding="async";im.fetchPriority="high";im.onload=()=>requestBattleDraw();im.onerror=()=>{im.onerror=null;im.src=pixelArtUrl(spritePath(D[i].parents?.[0]??i))};im.src=pixelArtUrl(spritePath(i,m));portraits[key]=im}
 return portraits[key];
}
const ease=t=>t*t*(3-2*t),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const point=u=>{const p=cells[u.r*7+u.c];if(!isFabled(u.i)||u.c===6)return p;const q=cells[u.r*7+u.c+1];return {r:u.r,c:u.c,x:(p.x+q.x)/2,y:p.y}};
const fx=[],floaters=[];
// v0.21 — presentation only: one authored effect and cast pose per signature ID.
// Hybrid casts use the actual selected parental signature, not the hybrid art index.
const SPELL_VFX=[
 ['earthshaker','slam','#f2c487','impact'],['omen','channel','#d9a4ff','arcane'],['bloodfeast','pounce','#eb536b','slash'],['antlers','volley','#d4df98','arrow'],
 ['hellfire','dive','#ff753e','fire'],['howl','roar','#b4a0eb','roar'],['lure','channel','#69c9df','water'],['wail','roar','#b9eaff','spectral'],
 ['tide','rise','#65d7e9','water'],['mirage','channel','#f3a6d6','magic'],['signal','gaze','#ff5368','beam'],['hellgate','slam','#ff8a46','fire'],
 ['regrowth','coil','#8bdf73','heal'],['grasp','slam','#6a9bff','water'],['ember','rise','#ffc55c','fire'],['silent','fade','#c8c3ee','slash'],
 ['storm','channel','#ffe580','thunder'],['nightwatch','volley','#f3d9a0','arrow'],['petrify','gaze','#bbd58b','stone'],['song','channel','#a2f5df','heal'],
 ['gale','sweep','#c2f4ef','wind'],['guiding','rise','#91caff','magic'],['pounce','pounce','#e8b66e','slash'],['demon','roar','#e86780','roar'],
 ['stoneform','guard','#c5d2df','stone'],['trickster','fade','#d08fff','arcane'],['tidalcrush','slam','#65e1e5','water'],['riddle','gaze','#ffd18b','arcane']
];
SPELL_VFX[WENDIGO_ID]=['ravenous-maw','pounce','#e3b2c7','roar'];
const STATUS_GLYPHS={dread:'✦',poison:'●',burn:'♨',bleed:'♦',freeze:'↻',fear:'!',curse:'☾',slow:'⌛',mark:'⊙',shred:'⌁',healblock:'✚',dodge:'≋',fury:'↑',haste:'»',guard:'⬟',taunt:'!',shield:'◇'};
const STATUS_NAMES={freeze:'Frozen · stunned',shield:'Shield'};
const STATUS_COLOR=k=>k==='shield'?'#a9d8ff':STATUS[k]?.[1]||'#fff';
const statusDisplay=k=>STATUS_NAMES[k]||STATUS[k]?.[0]||k;
const STATUS_ORDER=['freeze','dread','fear','poison','burn','bleed','curse','slow','mark','shred','healblock','taunt','shield','dodge','fury','haste','guard'];
function visibleStatuses(u,now=performance.now()){return STATUS_ORDER.filter(k=>k==='shield'?u.shield>0:status(u,k)&&(motionReduced()||!u.conditions[k].visibleAt||now>=u.conditions[k].visibleAt))}
function statusGlyph(k){return STATUS_GLYPHS[k]||'·'}
function statusLegend(){return '<details class="battle-status-legend"><summary>Battle effect icons</summary><div>'+STATUS_ORDER.map(k=>'<span style="--status:'+STATUS_COLOR(k)+'"><b>'+statusGlyph(k)+'</b> '+statusDisplay(k)+'</span>').join('')+'</div></details>'}
function spellRecipients(id,u,targets,weak){
 const t=targets[0];let list;
 switch(id){
 case 0:case 23:list=targets;break;
 case 2:case 15:list=lowest(targets).slice(0,1);break;
 case 3:list=targets.slice(0,2);break;
 case 5:list=targets;break;
 case 6:list=targets.slice(-1);break;
 case 7:case 11:case 13:case 16:case 26:list=targets.slice(0,3);break;
 case 8:case 12:list=[t,u];break;
 case 9:list=weak.slice(0,1);break;
 case 14:list=[weak[0],t&&dist(u,t)<=4?t:null];break;
 case 19:case 21:list=weak.slice(0,2);break;
 case 20:case WENDIGO_ID:list=targets.slice(0,2);break;
 case 24:list=[u];break;
 case 27:list=[...targets].sort((a,b)=>b.energy-a.energy).slice(0,1);break;
 default:list=[t];
 }
 return [...new Set(list.filter(Boolean))];
}
function queueFX(f){fx.push(f);if(fx.length>80)fx.shift()}
function spellPoint(u){const p=point(u);return {x:p.x,y:p.y,team:u.team}}
function queueSpell(id,u,targets,action,label=signatures[id][0]){
 if(motionReduced()||tab!=='Hunt'||!action)return;
 const [name,pose,color,sound]=SPELL_VFX[id],p=spellPoint(u),spots=targets.map(spellPoint);
 const span=action.duration+260/speed;
 queueFX({kind:'signature',id,name,label,pose,color,at:action.at,duration:span,impact:(visualImpactAt-action.at)/span,x:p.x,y:p.y,team:u.team,targets:spots.length?spots:[p]});
}
function vfxLine(c,pts,width=1.8){c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
function vfxRing(c,x,y,r,flat=.42,width=1.7){c.lineWidth=width;c.beginPath();c.ellipse(x,y,Math.max(.2,r),Math.max(.2,r*flat),0,0,Math.PI*2);c.stroke()}
function vfxOrb(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(.2,r),0,Math.PI*2);c.fill()}
function vfxStar(c,x,y,r,angle=0){c.beginPath();for(let i=0;i<8;i++){const a=angle+i*Math.PI/4,q=i%2?r*.25:r;i?c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):c.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()}
function vfxSparks(c,x,y,r,q,n=7,kind='spark'){const count=frameQuality.scale<.82?Math.min(5,n):n;for(let i=0;i<count;i++){const a=i*Math.PI*2/count+.32,t=1+q*2,xx=x+Math.cos(a)*r*q,yy=y+Math.sin(a)*r*q*.64-q*8;c.save();c.translate(xx,yy);c.rotate(a+q);if(kind==='rock'){c.fillRect(-3*t/2,-2,3*t,4)}else if(kind==='bubble'){vfxRing(c,0,0,2.3+t*.5,1,1.2)}else vfxStar(c,0,0,3.8*(1-q)+.7,a);c.restore()}}
function vfxLightning(c,x,y,tx,ty,seed=0){const pts=[[x,y]],dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy)||1;for(let i=1;i<=6;i++){const q=i/7,offset=Math.sin(i*2.7+seed)*Math.min(12,len*.13);pts.push([x+dx*q-dy/len*offset,y+dy*q+dx/len*offset])}pts.push([tx,ty]);vfxLine(c,pts,3);c.strokeStyle='#fff2bf';vfxLine(c,pts,1)}
function vfxSlash(c,x,y,r,a,width=3){c.lineWidth=width;c.beginPath();c.ellipse(x,y,r,r*.47,a,-1.25,1.25);c.stroke()}
function vfxBolt(c,x,y,tx,ty,q,kind){const px=x+(tx-x)*q,py=y+(ty-y)*q-Math.sin(q*Math.PI)*(kind==='arrow'?17:5);c.save();c.translate(px,py);c.rotate(Math.atan2(ty-y,tx-x));if(kind==='arrow'){vfxLine(c,[[-18,0],[5,0]],2);vfxLine(c,[[0,-4],[6,0],[0,4]],2)}else{vfxLine(c,[[-14,0],[0,0]],3);vfxOrb(c,0,0,4);c.fillStyle='#fff3dc';vfxOrb(c,0,0,1.6)}c.restore()}
function vfxFlame(c,x,y,r,q){c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x-r*1.2,y-r*.8,x,y-r*(1.7+.3*Math.sin(q*8)));c.quadraticCurveTo(x+r*.3,y-r*.65,x+r*.65,y-r*1.2);c.quadraticCurveTo(x+r*1.4,y,x,y+r*.35);c.closePath();c.fill()}
function vfxWard(c,x,y,r,q){c.lineWidth=2;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.75,y-r*.58);c.lineTo(x+r*.63,y+r*.28);c.quadraticCurveTo(x,y+r*1.15,x-r*.63,y+r*.28);c.lineTo(x-r*.75,y-r*.58);c.closePath();c.stroke();vfxRing(c,x,y+r*.7,r*.95,.23,1)}
function vfxRune(c,x,y,r,q,diamond=false){vfxRing(c,x,y,r,1,1.6);vfxRing(c,x,y,r*.72,1,.9);const pts=Array.from({length:diamond?5:7},(_,i)=>{const a=q*Math.PI+(i%(diamond?4:6))*Math.PI*2/(diamond?4:6)-Math.PI/2;return [x+Math.cos(a)*r*.83,y+Math.sin(a)*r*.83]});vfxLine(c,pts,1.4)}
function vfxWave(c,x,y,r,q,amount=3){for(let i=0;i<amount;i++){const rad=r*(.35+q*.9)-i*7;if(rad>1)vfxRing(c,x,y,rad,.36,2.2)}}
function drawSignatureFX(c,f,now,ground=false){
 const k=(now-f.at)/f.duration;if(k<0||k>=1)return;
 const pre=k<f.impact,q=pre?clamp(k/f.impact,0,1):clamp((k-f.impact)/(1-f.impact),0,1),fade=pre?.65+.25*q:Math.pow(1-q,.68);
 const x=f.x,y=f.y-18,targets=f.targets,caster={x:f.x,y:f.y,team:f.team};
 c.save();c.strokeStyle=f.color;c.fillStyle=f.color;c.globalAlpha=fade;c.lineCap='round';c.lineJoin='round';
 if(ground){
  if([0,11,13,23,26].includes(f.id)){const r=pre?12+q*13:20+q*(f.id===0?56:46);c.globalAlpha=fade*.7;vfxRing(c,x,f.y+4,r,.38,pre?1.2:3);if(!pre)vfxRing(c,x,f.y+4,r*.73,.34,1.4);
   if(f.id===0&&!pre){c.strokeStyle='#f4d099';for(let i=0;i<7;i++){const a=i*Math.PI*2/7+.4,L=r*.9;vfxLine(c,[[x+Math.cos(a)*8,f.y+Math.sin(a)*3],[x+Math.cos(a+.12)*L*.47,f.y+Math.sin(a+.12)*L*.19],[x+Math.cos(a)*L,f.y+Math.sin(a)*L*.39]],2)}}
  }
  if([8,9,12,14,19,21,24].includes(f.id))for(const p of targets){c.globalAlpha=fade*.55;vfxWave(c,p.x,p.y+5,24,q,2)}
  c.restore();return
 }
 // Each signature has its own readable silhouette (not a generic recolored bolt).
 switch(f.id){
 case 0: // Earthshaker: rising dust, expanding cracks behind units, chunks of stone and shockwaves.
  if(!pre){vfxWave(c,x,f.y+4,56,q);vfxSparks(c,x,f.y+2,55,q,11,'rock');for(const p of targets)vfxSparks(c,p.x,p.y-9,24,q,6,'rock')}else{vfxRing(c,x,f.y+4,9+q*15,.38,2)}break;
 case 1:for(const p of targets){if(pre){vfxRune(c,x,y-6,10+q*6,q,true);vfxBolt(c,x,y,p.x,p.y-18,q,'orb')}else{vfxRune(c,p.x,p.y-18,17+q*9,q,true);vfxSparks(c,p.x,p.y-18,22,q,6)}}break;
 case 2:for(const p of targets){if(pre)vfxBolt(c,x,y,p.x,p.y-16,q,'orb');else{for(let i=0;i<3;i++)vfxSlash(c,p.x-4+i*4,p.y-20,17+q*9,-.75,3.2);vfxBolt(c,p.x,p.y-19,x,y,q,'orb')}}break;
 case 3:for(const [i,p] of targets.entries()){if(pre)vfxBolt(c,x,y,p.x,p.y-18,clamp(q*1.2-i*.12,0,1),'arrow');else vfxSparks(c,p.x,p.y-17,24,q,6)}if(targets.length===1&&pre)vfxBolt(c,x+3,y-4,targets[0].x,targets[0].y-21,clamp(q*1.2-.22,0,1),'arrow');break;
 case 4:for(const p of targets){if(pre){const cx=x+(p.x-x)*q,cy=y+(p.y-16-y)*q-Math.sin(q*Math.PI)*29;vfxFlame(c,cx,cy,6+q*6,q);vfxLine(c,[[x,y],[cx,cy]],2)}else{vfxFlame(c,p.x,p.y-10,12+q*9,q);vfxSparks(c,p.x,p.y-19,32,q,8)}}break;
 case 5:for(const p of targets){const a=Math.atan2(p.y-f.y,p.x-x);for(let i=0;i<3;i++){const t=clamp(q*1.2-i*.18,0,1),xx=x+(p.x-x)*t,yy=y+(p.y-18-y)*t;c.lineWidth=2;c.beginPath();c.arc(xx,yy,9+i*6,a-.85,a+.85);c.stroke()}if(!pre)vfxSparks(c,p.x,p.y-23,20,q,5)}break;
 case 6:for(const p of targets){const tx=p.x,ty=p.y-13;let pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push([x+(tx-x)*t,y+(ty-y)*t+Math.sin(t*15-q*9)*5])}vfxLine(c,pts,3.8);if(!pre){vfxWave(c,tx,p.y+3,25,q);vfxSparks(c,tx,ty,24,q,7,'bubble')}}break;
 case 7:for(const p of targets){const t=pre?q:1;vfxRing(c,x+(p.x-x)*t,y+(p.y-18-y)*t,12+14*q,1,2);if(!pre){vfxRing(c,p.x,p.y-20,14+q*12,1,1);vfxSparks(c,p.x,p.y-24,27,q,6)}}break;
 case 8:for(const p of targets){if(p.team===caster.team||p.x===x&&p.y===f.y){vfxWard(c,p.x,p.y-20,17,q);vfxWave(c,p.x,p.y+4,28,q)}else if(pre)vfxBolt(c,x,y,p.x,p.y-15,q,'orb');else vfxWave(c,p.x,p.y,45,q)}break;
 case 9:for(const p of targets){vfxRune(c,p.x,p.y-22,16+q*5,q);for(let i=0;i<3;i++){const a=q*3+i*Math.PI*2/3;vfxStar(c,p.x+Math.cos(a)*21,p.y-23+Math.sin(a)*12,4,a)}if(!pre)vfxWard(c,p.x,p.y-20,18,q)}break;
 case 10:for(const p of targets){vfxLine(c,[[x,y],[p.x,p.y-18]],pre?1+q*4:5*(1-q)+.7);c.strokeStyle='#ffd6c7';vfxLine(c,[[x,y],[p.x,p.y-18]],1);c.strokeStyle=f.color;vfxRing(c,p.x,p.y-18,10+q*16,1,2)}break;
 case 11:for(const p of targets){if(!pre){vfxFlame(c,p.x,p.y-6,15+q*10,q);vfxRing(c,p.x,p.y+1,19+q*12,.4,3);vfxSparks(c,p.x,p.y-14,30,q,8)}else vfxRune(c,p.x,p.y+1,12+q*8,q,true)}break;
 case 12:for(const p of targets){if(p.x===x&&p.y===f.y){vfxRune(c,x,y,15+q*10,q);for(let i=0;i<5;i++)vfxOrb(c,x+Math.cos(i*1.26+q*3)*19,y+Math.sin(i*1.26+q*3)*12,2.5)}else if(pre)vfxBolt(c,x,y,p.x,p.y-16,q,'orb');else vfxSparks(c,p.x,p.y-12,27,q,7,'bubble')}break;
 case 13:for(const p of targets){for(let i=0;i<3;i++){const off=(i-1)*10,h=pre?8+q*23:30*(1-q)+8;vfxLine(c,[[p.x+off,p.y+3],[p.x+off*1.3+Math.sin(q*5+i)*5,p.y-h*.54],[p.x+off*.6,p.y-h]],5);vfxOrb(c,p.x+off*.6,p.y-h,2.5)}if(!pre)vfxSparks(c,p.x,p.y,29,q,7,'bubble')}break;
 case 14:for(const p of targets){if(pre)vfxBolt(c,x,y-4,p.x,p.y-20,q,'orb');else{vfxFlame(c,p.x,p.y-14,10+q*9,q);for(let i=0;i<6;i++){const a=i*Math.PI/3;vfxStar(c,p.x+Math.cos(a)*(9+q*22),p.y-18+Math.sin(a)*(9+q*22),4,a)}}}break;
 case 15:for(const p of targets){if(pre){vfxRing(c,x,y,17*(1-q)+5,1,2);vfxLine(c,[[x,y],[p.x,p.y-19]],1.1)}else{vfxSlash(c,p.x,p.y-18,25+q*8,-.7,4);vfxSlash(c,p.x,p.y-18,19+q*9,.75,2)}}break;
 case 16:{let prev={x,y:y-34};for(const [i,p] of targets.entries()){if(pre){vfxLightning(c,prev.x,prev.y,p.x,p.y-17,i);prev={x:p.x,y:p.y-17}}else{vfxLightning(c,p.x-6,p.y-68,p.x,p.y-17,i);vfxSparks(c,p.x,p.y-16,25,q,6)}}break}
 case 17:for(const p of targets){if(pre){vfxRing(c,p.x,p.y-19,17,1,1.5);vfxLine(c,[[p.x-21,p.y-19],[p.x+21,p.y-19]],1);vfxLine(c,[[p.x,p.y-39],[p.x,p.y+1]],1);vfxBolt(c,x,y,p.x,p.y-19,q,'arrow')}else vfxStar(c,p.x,p.y-19,17*(1-q),.7)}break;
 case 18:for(const p of targets){if(pre){vfxLine(c,[[x,y],[p.x,p.y-19]],2+q*2);vfxRing(c,p.x,p.y-19,13,1,2)}else{for(let i=0;i<5;i++){const a=i*Math.PI*2/5;vfxLine(c,[[p.x+Math.cos(a)*8,p.y-16+Math.sin(a)*7],[p.x+Math.cos(a)*(19+q*12),p.y-16+Math.sin(a)*(19+q*12)]],4)}vfxSparks(c,p.x,p.y-18,25,q,6,'rock')}}break;
 case 19:for(const p of targets){vfxRune(c,p.x,p.y-17,16+q*8,q);for(let i=0;i<4;i++){const a=q*3+i*Math.PI/2;c.font='bold 13px "Cryptarium Rune", system-ui';c.fillText('♪',p.x+Math.cos(a)*20,p.y-17+Math.sin(a)*13-q*8)}if(!pre)vfxSparks(c,p.x,p.y-18,20,q,5)}break;
 case 20:for(const p of targets){if(pre)vfxBolt(c,x,y,p.x,p.y-16,q,'orb');else{for(let i=0;i<3;i++)vfxSlash(c,p.x,p.y-18,18+q*13+i*4,-.48+i*.23,2.5)}}break;
 case 21:for(const p of targets){if(pre)vfxBolt(c,x,y,p.x,p.y-19,q,'orb');else{vfxWard(c,p.x,p.y-20,16+q*4,q);vfxStar(c,p.x,p.y-34-q*7,9*(1-q)+3,q);vfxSparks(c,p.x,p.y-20,26,q,6)}}break;
 case 22:for(const p of targets){if(pre)vfxLine(c,[[x,y],[p.x,p.y-18]],2);else{for(let i=0;i<3;i++)vfxSlash(c,p.x+i*4-4,p.y-18,23+q*8,-.7,3.6);vfxSparks(c,p.x,p.y-20,25,q,7)}}break;
 case 23:if(!pre){vfxWave(c,x,f.y+3,55,q);vfxWard(c,x,y,23,q);for(const p of targets)vfxSparks(c,p.x,p.y-15,27,q,6)}else vfxRune(c,x,y,12+q*7,q,true);break;
 case 24:vfxWard(c,x,y,18+q*7,q);for(let i=0;i<6;i++){const a=i*Math.PI/3+q*.8;c.fillRect(x+Math.cos(a)*(17+q*5)-3,y+Math.sin(a)*(17+q*5)-3,6,6)}if(!pre)vfxSparks(c,x,y,30,q,8,'rock');break;
 case 25:for(const p of targets){if(pre){vfxRune(c,x,y,13,q,true);vfxBolt(c,x,y,p.x,p.y-18,q,'orb')}else{vfxRune(c,p.x,p.y-18,19+q*8,q,true);vfxSlash(c,p.x,p.y-18,26,q*2,2);vfxSparks(c,p.x,p.y-18,25,q,7)}}break;
 case 26:for(const p of targets){if(pre)vfxRing(c,p.x,p.y,11+q*12,.45,2);else{for(let i=0;i<3;i++)vfxSlash(c,p.x,p.y-7,25+q*19+i*5,-.2+i*.16,3);vfxSparks(c,p.x,p.y-10,37,q,9,'bubble')}}if(!pre)vfxWard(c,x,y,18,q);break;
 case WENDIGO_ID:
 if(pre){vfxRing(c,x,f.y+5,20+q*25,.36,3);vfxRune(c,x,y-25,19+q*12,q,true);for(const p of targets)vfxBolt(c,x,y-20,p.x,p.y-20,q,'orb')}
 else{for(const p of targets){c.strokeStyle='#e9cad9';for(let i=0;i<4;i++)vfxSlash(c,p.x+i*6-9,p.y-22,25+q*17,-.9,3.8);vfxSparks(c,p.x,p.y-20,42,q,10);vfxRing(c,p.x,p.y+2,20+q*22,.4,2)}vfxWard(c,x,y,24,q)}break;
 case 27:for(const p of targets){vfxRune(c,p.x,p.y-20,17+q*7,q,true);if(pre)vfxBolt(c,x,y,p.x,p.y-20,q,'orb');else{vfxBolt(c,p.x,p.y-20,x,y,q,'orb');c.font='bold 19px "Cryptarium Rune", system-ui';c.textAlign='center';c.fillText('?',p.x,p.y-18-q*7);vfxSparks(c,p.x,p.y-20,28,q,6)}}break;
 }
 // Tiny title on the caster's ground plane; not over health/relic icons.
 if(!pre&&q<.72){c.font='bold 10px "Cryptarium Rune", system-ui';c.textAlign='center';c.strokeStyle='#101025';c.lineWidth=3;const label=f.label||signatures[f.id][0],lx=clamp(x,55,BOARD_W-55),ly=clamp(f.y+26,12,BOARD_H-4);c.strokeText(label,lx,ly,108);c.fillStyle='#fff1d7';c.fillText(label,lx,ly,108)}
 c.restore();
}
function castPose(action,k){const pulse=Math.sin(k*Math.PI),hit=Math.sin(clamp((k-.2)/.8,0,1)*Math.PI),pose=action.pose;
 switch(pose){case 'slam': {const landing=k>=.62?Math.sin(Math.min(1,(k-.62)/.38)*Math.PI):0;return {lunge:4*hit,y:k<.42?-14*ease(k/.42):k<.62?-14*(1-ease((k-.42)/.20)):4*landing,sx:1+.15*landing,sy:1+.08*pulse-.24*landing,angle:.03*pulse}}
 case 'pounce':return {lunge:25*hit,y:-9*hit,sx:1+.1*hit,sy:1-.08*hit,angle:.15*hit};
 case 'dive':return {lunge:22*hit,y:-18*pulse,sx:1+.06*hit,sy:1-.06*hit,angle:.20*hit};
 case 'fade':return {lunge:16*hit,y:-4*pulse,sx:1-.12*pulse,sy:1+.08*pulse,angle:.12*hit,alpha:1-.40*pulse};
 case 'roar':return {lunge:3*hit,y:-3*pulse,sx:1+.12*pulse,sy:1+.07*pulse,angle:-.07*pulse};
 case 'rise':return {lunge:0,y:-11*pulse,sx:1+.05*pulse,sy:1+.08*pulse,angle:0};
 case 'volley':return {lunge:5*hit,y:-3*pulse,sx:1-.06*pulse,sy:1+.05*pulse,angle:-.12*hit};
 case 'sweep':return {lunge:15*hit,y:-5*pulse,sx:1+.07*pulse,sy:1-.04*pulse,angle:.27*pulse};
 case 'guard':return {lunge:0,y:2*pulse,sx:1+.11*pulse,sy:1-.10*pulse,angle:0};
 case 'coil':return {lunge:4*hit,y:-6*pulse,sx:1-.08*pulse,sy:1+.12*pulse,angle:.1*pulse};
 case 'gaze':return {lunge:2*hit,y:-2*pulse,sx:1,sy:1+.08*pulse,angle:-.05*pulse};
 default:return {lunge:3*hit,y:-7*pulse,sx:1+.04*pulse,sy:1+.07*pulse,angle:.035*pulse}
 }
}

// Health changes are presented on the hit timeline, without changing combat math.
function visualHealthChange(u,from,to,when=visualImpactAt??visualTime(),kind='damage'){
 if(tab!=='Hunt'||motionReduced()||from===to)return;
 const list=u.visualHealth??=[];while(list.length&&list[0].at+list[0].duration<performance.now())list.shift();
 const at=Math.max(when,list.at(-1)?.at??when);
 list.push({at,duration:450/speed,from,to,kind});if(list.length>24)list.shift()
}
function visualHealthAt(u,now){
 const list=u.visualHealth||[];
 if(motionReduced()||!list.length)return {hp:u.hp,trail:u.hp,flash:0,healing:false};
 let hp=list[0].from,flash=0,healing=false;
 for(const e of list){
  if(now<e.at)break;
  const age=now-e.at;
  hp=e.to;
  if(age<e.duration*.25){flash=1-age/(e.duration*.25);healing=e.to>e.from}
 }
 // The delayed chip is recomputed from active damage events, so rapid strikes never leave stale bars.
 let chip=hp;for(const e of list){if(e.at>now)break;if(e.to>e.from){chip=e.to;continue}const q=clamp((now-e.at-e.duration*.36)/(e.duration*.64),0,1);chip=Math.max(chip,e.to+(e.from-e.to)*(1-ease(q)))}
 while(list.length&&list[0].at+list[0].duration<now)list.shift();
 return {hp:clamp(hp,0,u.max),trail:clamp(Math.max(hp,chip),0,u.max),flash,healing}
}
function drawHealthGauge(c,u,gauge,layout){
 const {top,bar,barX}=layout,hp=clamp(gauge.hp/u.max,0,1),chip=clamp(gauge.trail/u.max,hp,1);
 c.save();c.fillStyle='#0d101a';c.fillRect(barX-1,top-1,bar+2,6);
 c.fillStyle='#431e2a';c.fillRect(barX,top,bar,4);
 if(chip>hp){c.fillStyle='#ffd06d';c.fillRect(barX+bar*hp,top,bar*(chip-hp),4)}
 c.fillStyle=u.team?'#ed806e':'#84e2a9';c.fillRect(barX,top,bar*hp,4);
 if(gauge.flash>0){c.globalAlpha=.65*gauge.flash;c.fillStyle=gauge.healing?'#bafcce':'#fff0bf';c.fillRect(barX,top,bar*(gauge.healing?hp:chip),1);c.globalAlpha=1}
 c.fillStyle='#8ec7ff';c.fillRect(barX,top+5,bar*clamp(gauge.energy/100,0,1),1.5);
 if(u.shield>0){c.fillStyle='#d5eaff';c.fillRect(barX,top-2,bar*clamp(u.shield/u.max,0,1),1)}
 c.restore()
}
// Canvas-native status pictograms: never rely on the platform emoji font.
function drawStatusGlyph(c,key,size){
 c.scale(size/12,size/12);c.lineWidth=1.25;c.lineJoin='round';c.lineCap='round';
 const line=pts=>vfxLine(c,pts,1.25),dot=(x,y,r)=>vfxOrb(c,x,y,r),ring=(x,y,r)=>vfxRing(c,x,y,r,1,1.2);
 switch(key){
 case 'dread':line([[-4,-1],[0,-4],[4,-1],[2,3],[-2,3],[-4,-1]]);dot(-1.5,-.4,1);dot(1.5,-.4,1);line([[-1,2],[1,2]]);break;
 case 'freeze':c.beginPath();c.arc(0,0,3.4,-Math.PI*.25,Math.PI*1.45);c.stroke();line([[-4,-3],[-.5,-4],[-1.5,-.7]]);break;
 case 'poison':dot(0,-1,3);dot(-2.7,3,1);dot(2.7,3,1);break;
 case 'burn':vfxFlame(c,0,3.2,3.4,.4);break;
 case 'bleed':c.beginPath();c.moveTo(0,-4.4);c.quadraticCurveTo(7,3,0,4.2);c.quadraticCurveTo(-7,3,0,-4.4);c.fill();break;
 case 'fear':line([[-.4,-4],[.4,1]]);dot(.4,3.6,1);break;
 case 'curse':c.beginPath();c.arc(-.5,0,3.8,-Math.PI*.48,Math.PI*.48,true);c.quadraticCurveTo(1.7,0,-.26,-3.8);c.fill();break;
 case 'slow':line([[-3.6,-4],[3.6,-4],[-3.6,4],[3.6,4],[-3.6,-4]]);break;
 case 'mark':ring(0,0,3.8);line([[-4.7,0],[-1.8,0]]);line([[1.8,0],[4.7,0]]);line([[0,-4.7],[0,-1.8]]);line([[0,1.8],[0,4.7]]);dot(0,0,1);break;
 case 'shred':line([[-4,3],[-1,-4],[-.5,.2],[1.5,-.7],[3.6,-4],[2.8,3.7]]);break;
 case 'healblock':line([[-3.5,0],[3.5,0]]);line([[0,-3.5],[0,3.5]]);line([[-4,4],[4,-4]]);break;
 case 'dodge':for(let i=-1;i<=1;i++)line([[-4,i*2.5],[0,i*2.5-1],[4,i*2.5+1]]);break;
 case 'fury':line([[0,4],[0,-4],[-3,-1]]);line([[0,-4],[3,-1]]);break;
 case 'haste':line([[-4,-3],[-.6,0],[-4,3]]);line([[.5,-3],[4,0],[.5,3]]);break;
 case 'guard':line([[-4,-3],[0,-4],[4,-3],[3,1],[0,4],[-3,1],[-4,-3]]);line([[-2,0],[0,2],[2,-1]]);break;
 case 'taunt':line([[-4,-1],[-1,-1],[3,-3],[3,3],[-1,1],[-4,1],[-4,-1]]);line([[-1,1],[0,4]]);break;
 case 'shield':line([[0,-4.4],[4.1,0],[0,4.4],[-4.1,0],[0,-4.4]]);dot(0,0,1.2);break;
 }
}
function drawStatusBadges(c,u,p,layout,now,moving){
 const all=visibleStatuses(u,now);if(!all.length)return;
 const shown=all.slice(0,5),rest=all.length-shown.length,count=shown.length+(rest?1:0),size=Math.max(11,13*layout.k),w=count*(size+2)-2;
 let x=clamp(p.x-w/2,2,BOARD_W-w-2),y=(relicDef(u.e)?layout.iconY:isRareVariant(u)?layout.variantY:layout.top)-size-3;
 // Never obscure gear/variant icons near the top edge of the arena.
 if(y<2){y=2;x=clamp(layout.barX-w-4,2,BOARD_W-w-2)}
 c.save();c.textBaseline='middle';c.textAlign='center';c.font='bold '+Math.max(10,size*.86)+'px "Cryptarium Rune", system-ui';
 shown.forEach((key,j)=>{const xx=x+j*(size+2),color=STATUS_COLOR(key);c.fillStyle='#140f20ed';c.fillRect(xx,y,size,size);c.strokeStyle=color;c.lineWidth=1;c.strokeRect(xx+.45,y+.45,size-.9,size-.9);c.fillStyle=color;
  c.save();c.translate(xx+size/2,y+size/2+.4);if(key==='freeze'&&moving)c.rotate(now/360);c.strokeStyle=color;drawStatusGlyph(c,key,size-1);c.restore()
 });
 if(rest){const xx=x+shown.length*(size+2);c.fillStyle='#1f1729';c.fillRect(xx,y,size,size);c.fillStyle='#f4e1c1';c.font='bold 8px "Cryptarium Rune", system-ui';c.fillText('+'+rest,xx+size/2,y+size/2,size-1)}
 c.restore()
}
function drawConditionAura(c,u,p,layout,now,moving){
 const keys=visibleStatuses(u,now),k=layout.k,x=p.x,y=p.y-18*k,t=moving?now/1000+u.i*.37:0;
 if(!keys.length)return;c.save();
 if(keys.includes('freeze')){c.strokeStyle='#b4f0ff';c.fillStyle='#e4faff';c.globalAlpha=.86;const r=14*k,y0=layout.top+12;vfxRing(c,x,y0,r,.37,1.4);for(let i=0;i<3;i++){const a=t*3+i*Math.PI*2/3;vfxStar(c,x+Math.cos(a)*r,y0+Math.sin(a)*r*.35,2.7*k,a)}}
 const dot=keys.find(v=>['burn','poison','bleed'].includes(v));if(dot){c.fillStyle=STATUS_COLOR(dot);c.strokeStyle=c.fillStyle;c.globalAlpha=.72;
  for(let i=0;i<3;i++){const q=(t*.8+i/3)%1,xx=x+(i-1)*8*k+Math.sin(q*4+i)*3,yy=y+13-q*19*k;if(dot==='burn')vfxFlame(c,xx,yy,3*k,q);else if(dot==='poison')vfxRing(c,xx,yy,2.4*k,1,1.3);else{vfxOrb(c,xx,yy+q*7,2.1*k)}}}
 if(keys.includes('dread')){c.globalAlpha=.56;c.strokeStyle='#dca0b6';vfxRing(c,x,p.y+5,22*k,.35,1.6);for(let i=0;i<4;i++){const a=t*.9+i*Math.PI/2;c.fillStyle='#e5a4b7';vfxStar(c,x+Math.cos(a)*20*k,p.y+3+Math.sin(a)*7*k,2*k,a)}}
 if(keys.includes('shield')||keys.includes('guard')){c.globalAlpha=.46;c.strokeStyle=keys.includes('guard')?'#d5dae3':'#adddff';vfxRing(c,x,p.y+6,19*k,.33,1.8)}
 c.restore()
}
// Opt-in, procedural Web Audio effects, no external media or RNG used in combat.
let battleSoundOn=false,battleSoundVolume=readAudioVolume('cryptarium-beta-battle-volume'),battleAudio=null,battleAudioMaster=null,battleSoundVoices=0,battleSoundLast=new Map(),battleSoundNodes=new Set();
try{battleSoundOn=localStorage.getItem('cryptarium-beta-battle-sound')==='on'}catch{}
const AUDIO_RECIPES={dread:[110,40,.23,'triangle'],impact:[115,43,.16,'triangle'],slash:[360,95,.12,'sawtooth'],arrow:[820,170,.10,'triangle'],fire:[185,55,.23,'sawtooth'],roar:[90,62,.24,'triangle'],water:[320,100,.20,'sine'],spectral:[660,315,.22,'sine'],magic:[480,930,.18,'sine'],arcane:[294,660,.20,'triangle'],beam:[630,240,.16,'sawtooth'],heal:[440,880,.20,'sine'],thunder:[75,35,.25,'sawtooth'],stone:[145,51,.16,'square'],wind:[560,145,.18,'triangle'],damage:[175,75,.095,'triangle'],critical:[480,140,.15,'triangle'],block:[900,380,.115,'triangle'],dodge:[760,480,.09,'sine'],poison:[240,130,.13,'sine'],burn:[165,65,.15,'sawtooth'],bleed:[240,95,.12,'triangle'],freeze:[880,440,.16,'sine'],fear:[112,64,.17,'triangle'],curse:[270,135,.18,'triangle'],slow:[380,160,.15,'sine'],mark:[570,720,.09,'triangle'],shred:[540,80,.12,'square'],healblock:[440,170,.14,'triangle'],fury:[130,290,.12,'triangle'],haste:[500,990,.13,'sine'],guard:[200,105,.12,'triangle'],taunt:[120,200,.14,'triangle'],rebirth:[330,990,.30,'sine']};
function unlockBattleSound(){
 if(!battleSoundOn)return;
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!battleAudio||battleAudio.state==='closed'){battleAudio=new A();battleAudioMaster=null}if(!battleAudioMaster){battleAudioMaster=battleAudio.createGain();battleAudioMaster.gain.value=battleSoundVolume/100;battleAudioMaster.connect(battleAudio.destination)}if(battleAudio.state==='suspended')battleAudio.resume()?.catch?.(()=>{})}catch{}
}
function stopBattleSounds(){for(const node of battleSoundNodes)try{node.stop()}catch{}battleSoundNodes.clear();battleSoundLast.clear();battleSoundVoices=0}
function setBattleSound(){battleSoundOn=!battleSoundOn;storeSetting('cryptarium-beta-battle-sound',battleSoundOn?'on':'off');if(battleSoundOn)unlockBattleSound();else stopBattleSounds();syncAudioSettings('battle');return battleSoundOn}
function battleSound(key,at=visualImpactAt??visualTime()){
 if(!battleSoundOn||battleSoundVolume===0||tab!=='Hunt'||document.hidden||!battleAudio||battleAudio.state!=='running'||battleSoundVoices>=10)return;
 const recipe=AUDIO_RECIPES[key]||AUDIO_RECIPES.magic,delay=Math.max(0,at-performance.now())/1000;if(delay>1.2)return;
 const when=battleAudio.currentTime+delay,last=battleSoundLast.get(key)??-10;if(Math.abs(when-last)<.065)return;
 battleSoundLast.set(key,when);
 try{const [a,b,d,type]=recipe,o=battleAudio.createOscillator(),g=battleAudio.createGain(),duration=d/Math.sqrt(speed);o.type=type;o.frequency.setValueAtTime(a,when);o.frequency.exponentialRampToValueAtTime(b,when+duration);g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(type==='square'||type==='sawtooth'?.018:.045,when+.012);g.gain.exponentialRampToValueAtTime(.0001,when+duration);o.connect(g);g.connect(battleAudioMaster||battleAudio.destination);battleSoundVoices++;battleSoundNodes.add(o);o.onended=()=>{if(battleSoundNodes.delete(o))battleSoundVoices=Math.max(0,battleSoundVoices-1);o.disconnect();g.disconnect()};o.start(when);o.stop(when+duration+.015)}catch{}
}

// Bestiary voices — original deterministic, multi-layer vocal sound synthesis.
// Each note: timbre, onset, length, start/end pitch (Hz), intensity, resonator size.
// The source is generated only when selected; no network requests or battle RNG.
const CRY_RATE=24000,CRY_TAU=Math.PI*2;
const CRY_TIMBRES={
 growl:[.84,.34,.68,17,[260,690,1450],.08,.13],
 howl:[.75,.15,.18,5.4,[410,1050,2040],.085,.16],
 hiss:[.045,1,.28,31,[1150,2750,5100],.045,.13],
 screech:[.62,.33,.28,8.3,[980,2350,4030],.035,.10],
 chirp:[.78,.25,.16,24,[1300,3000,4980],.022,.075],
 whinny:[.70,.34,.40,12,[680,1450,2880],.045,.15],
 wail:[.74,.22,.12,5.8,[470,1350,2550],.085,.23],
 water:[.55,.48,.45,7.5,[230,630,1380],.08,.22],
 hoot:[.91,.10,.07,4.8,[390,880,1900],.05,.11],
 bark:[.76,.46,.42,20,[550,1220,2350],.022,.10],
 caw:[.54,.65,.48,18,[900,1890,3500],.025,.10],
 chime:[.96,.09,.04,4,[700,1850,3900],.028,.27],
 click:[.13,.95,.40,38,[1500,3200,5500],.009,.07],
 stone:[.52,.80,.66,24,[220,580,1820],.04,.17],
 alien:[.74,.30,.33,20,[650,1780,3600],.045,.15]
};
const CRY_RECIPES=[
 ['Forest giant roar',[['growl',0,.44,85,137,.80,.84],['growl',.29,.78,124,62,1,.70],['bark',.06,.19,130,92,.30,.70]]], // Bigfoot
 ['Winged chitter',[['click',0,.19,850,1330,.52,1.20],['chirp',.09,.21,740,1540,.8,1.10],['screech',.23,.62,1330,620,.82,1.08],['hiss',.18,.48,280,420,.25,.91]]], // Mothman
 ['Predatory rattle',[['growl',0,.39,154,105,.64,1.00],['hiss',.15,.68,330,150,1,.91],['click',.24,.20,980,580,.35,.94]]], // Chupacabra
 ['Startled jackrabbit',[['chirp',0,.17,890,1600,.95,1.12],['chirp',.19,.24,1280,710,.72,1.16],['bark',.36,.16,360,230,.36,1.14]]], // Jackalope
 ['Infernal shriek',[['whinny',0,.28,240,540,.68,.88],['screech',.21,.79,620,1240,1,.85],['growl',.29,.62,102,65,.40,.68]]], // Jersey Devil
 ['Hound of the night',[['bark',0,.25,138,85,.85,.83],['bark',.25,.23,160,102,.70,.91],['howl',.46,.73,226,128,.88,.82]]], // Black Shuck
 ['Drowned whinny',[['whinny',0,.68,235,735,1,.96],['whinny',.54,.35,625,260,.65,.91],['water',.27,.65,89,58,.31,.78]]], // Kelpie
 ['Lament beyond the veil',[['wail',0,1.22,265,655,1,1.02],['wail',.31,1.17,368,213,.50,.95],['hiss',.48,.83,200,168,.19,.70]]], // Banshee
 ['Loch-born bellow',[['water',0,1.10,78,148,1,.70],['howl',.27,.72,126,86,.48,.76]]], // Nessie
 ['Foxfire yips',[['bark',0,.16,430,220,1,1.20],['chirp',.20,.26,710,1130,.78,1.20],['bark',.48,.17,340,240,.71,1.12]]], // Kitsune
 ['Extraterrestrial warble',[['alien',0,.88,267,780,1,.91],['alien',.14,.65,462,178,.60,1.26],['click',.8,.19,880,1100,.31,1.10]]], // Flatwoods Monster
 ['Three-headed snarl',[['growl',0,.81,95,49,1,.73],['bark',.09,.45,140,82,.88,.80],['howl',.31,.99,175,96,.76,.68]]], // Cerberus
 ['Many-serpent hiss',[['hiss',0,.66,210,160,1,.75],['hiss',.13,.91,450,210,.87,1.15],['growl',.29,.65,85,66,.43,.79],['click',.54,.28,1300,770,.25,1.14]]], // Hydra
 ['Abyssal gurgle',[['water',0,1.20,62,91,1,.64],['water',.29,.79,101,47,.72,.83],['stone',.55,.66,54,40,.30,.53]]], // Kraken
 ['Ember-wing cry',[['screech',0,.79,760,1470,1,1.17],['chirp',.65,.34,1480,880,.70,1.22],['hiss',.20,.71,260,510,.30,.95]]], // Phoenix
 ['Nocturnal clicks',[['click',0,.12,1100,820,.80,1.15],['click',.13,.13,860,1420,.64,1.00],['alien',.26,.38,385,165,.67,1.08],['click',.65,.19,1200,470,.43,1.11]]], // Nightcrawler
 ['Storm raptor',[['screech',0,.74,410,970,1,.98],['caw',.60,.36,720,305,.74,.91],['stone',.03,.90,64,38,.36,.65]]], // Thunderbird
 ['Shadow owl',[['hoot',0,.31,218,178,.9,.90],['hoot',.36,.25,192,245,.75,.93],['hoot',.65,.40,252,142,1,.85]]], // Owlman
 ['Venomous warning',[['hiss',0,.86,240,110,1,1.10],['click',.08,.25,1370,970,.40,1.22],['hiss',.68,.27,380,170,.70,1.25]]], // Basilisk
 ['Seal song',[['bark',0,.23,280,339,.90,1.09],['bark',.25,.24,320,185,1,1.05],['water',.49,.47,179,111,.64,1.05]]], // Selkie
 ['Mountain crow',[['caw',0,.28,440,890,1,1.0],['caw',.32,.26,740,355,.80,1.08],['chirp',.61,.20,970,610,.45,1.02]]], // Tengu
 ['Wisp whisper',[['chime',0,.69,620,990,.65,1.12],['wail',.13,.77,435,725,.40,1.21],['chime',.46,.67,867,1300,.58,1.30]]], // Will-o'-the-Wisp
 ['Lion-eagle cry',[['growl',0,.64,119,78,.81,.80],['screech',.33,.72,525,920,1,.94],['caw',.88,.25,780,420,.38,.93]]], // Griffin
 ['Ogre war bellow',[['growl',0,.32,135,188,.67,.91],['growl',.19,.97,175,79,1,.79],['bark',.36,.41,136,72,.48,.69]]], // Oni
 ['Gargoyle stone rasp',[['stone',0,.85,86,46,1,.76],['growl',.17,.64,113,72,.65,.82],['click',.52,.31,510,170,.39,.64]]], // Gargoyle
 ['Trickster chatter',[['chirp',0,.20,680,340,.83,1.15],['bark',.17,.14,430,210,.56,1.18],['whinny',.35,.53,360,720,.88,1.05]]], // Púca
 ['Deep ocean leviathan',[['water',0,1.45,51,104,1,.58],['howl',.22,1.17,91,47,.68,.61],['growl',.84,.59,70,42,.39,.60]]], // Leviathan
 ['Ancient lion rumble',[['growl',0,.64,111,86,.82,.80],['growl',.37,.87,143,63,1,.75],['howl',.48,.58,156,108,.33,.77]]] // Sphinx
];
const WENDIGO_CRY=['The eternal hunger',[['growl',0,.88,70,45,.76,.63],['wail',.22,1.37,186,690,1,.82],['screech',.56,.83,477,218,.57,.78],['hiss',.86,.66,180,95,.34,.66]]];
const cryPreset=i=>i===WENDIGO_ID?WENDIGO_CRY:CRY_RECIPES[i];
const cryClamped=(v,a,b)=>Math.max(a,Math.min(b,v));
function cryRandom(seed){return ()=>{seed=(seed+0x6D2B79F5)>>>0;let t=seed;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function cryBand(freq,q){
 const w=CRY_TAU*cryClamped(freq,60,CRY_RATE*.44)/CRY_RATE,alpha=Math.sin(w)/(2*q),inv=1/(1+alpha),a1=-2*Math.cos(w)*inv,a2=(1-alpha)*inv,b=alpha*inv;
 let x1=0,x2=0,y1=0,y2=0;
 return x=>{const y=b*(x-x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y};
}
function cryNormalize(data){
 let peak=0,ss=0;for(const v of data){peak=Math.max(peak,Math.abs(v));ss+=v*v}
 const rms=Math.sqrt(ss/Math.max(1,data.length)),scale=Math.min(.80/Math.max(.00001,peak),.18/Math.max(.00001,rms)),fade=Math.min(480,Math.floor(data.length/4));
 for(let n=0;n<data.length;n++)data[n]=data[n]*scale*Math.min(1,n/Math.max(1,fade), (data.length-1-n)/Math.max(1,fade));
 return data;
}
function cryLayer(out,note,seed){
 const [type,offset,duration,startPitch,endPitch,weight,size]=note,[harm,noise,rough,flutter,formants,attack,release]=CRY_TIMBRES[type];
 const rand=cryRandom(seed),f1=cryBand(formants[0]*size,3.2),f2=cryBand(formants[1]*size,4.4),f3=cryBand(formants[2]*size,3.5);
 const n0=Math.round(offset*CRY_RATE),length=Math.min(out.length-n0,Math.ceil(duration*CRY_RATE)),ratio=endPitch/startPitch;
 let phase=rand()*CRY_TAU,low=0,smooth=0,prev=0,jitter=0;
 for(let j=0;j<length;j++){
  const t=j/CRY_RATE,q=j/Math.max(1,length-1),white=rand()*2-1;
  low+=.10*(white-low);smooth+=.018*(white-smooth);jitter+=.045*(white-jitter);
  const wobble=Math.sin(t*CRY_TAU*flutter),bend=Math.sin(q*Math.PI);
  const freq=startPitch*Math.pow(ratio,q)*(1+.035*bend+.031*wobble+rough*(.07*Math.sin(t*CRY_TAU*(flutter*2.33))+.13*jitter));
  phase+=CRY_TAU*freq/CRY_RATE;
  // Voiced glottal harmonics, noisy breath/turbulence and nonlinear growl subharmonics.
  const p=phase+.38*rough*Math.sin(phase*.53)+.12*Math.sin(phase*2.07);
  let voiced=Math.sin(p)+.47*Math.sin(2*p)+.25*Math.sin(3*p)+.13*Math.sin(4*p)+.07*Math.sin(5*p);
  if(type==='growl'||type==='stone'||type==='water')voiced=.68*voiced+.36*Math.sin(phase*.50+.37)+.22*Math.sin(phase*.71);
  if(type==='hoot')voiced=Math.sin(p)+.16*Math.sin(2*p)+.058*Math.sin(3*p);
  if(type==='chime')voiced=Math.sin(p)+.35*Math.sin(p*2.013)+.12*Math.sin(p*3.52);
  if(type==='alien')voiced=Math.sin(p+1.9*Math.sin(phase*1.55))+.35*Math.sin(phase*.69);
  const air=type==='water'||type==='growl'||type==='stone'?.55*low+1.15*smooth+.4*white: .84*(white-low)+.40*low;
  let pulse=1-rough*.4+rough*.4*(.5+.5*wobble);
  if(type==='click')pulse=Math.pow(Math.max(0,Math.sin(t*CRY_TAU*flutter)),4)*.9+.06;
  if(type==='chirp')pulse=.53+.47*Math.pow(.5+.5*wobble,2);
  if(type==='hiss')pulse=.58+.42*(.5+.5*Math.sin(t*CRY_TAU*flutter*.32));
  if(type==='water')pulse=.42+.58*Math.pow(.5+.5*Math.sin(t*CRY_TAU*(flutter+.3*bend)),2);
  const src=(voiced*harm+air*noise)*pulse;
  const res=f1(src)*1.0+f2(src)*.74+f3(src)*.49;
  const raw=res*.72+src*.23;
  const clean=raw-.92*prev;prev=raw;
  const edge=Math.min(1,t/attack,Math.max(0,duration-t)/release),env=Math.pow(Math.max(0,edge),.65)*(.77+.23*bend);
  out[n0+j]+=Math.tanh((raw*.67+clean*.33)*1.6)*weight*env;
 }
}
const baseCryCache=new Map();
function baseCryPCM(i){
 if(baseCryCache.has(i))return baseCryCache.get(i);const recipe=cryPreset(i);if(!recipe)return null;
 const notes=recipe[1],duration=Math.max(...notes.map(n=>n[1]+n[2]))+.13;
 const out=new Float32Array(Math.ceil(duration*CRY_RATE));
 notes.forEach((note,k)=>cryLayer(out,note,realmHash('creature-cry-v027',i,k)));
 // Subdued short reflections lend air to distant calls without a second audio voice.
 const echo1=Math.round(CRY_RATE*.046),echo2=Math.round(CRY_RATE*.091),echoGain=i===WENDIGO_ID?.22:[7,8,13,21,26].includes(i)?.18:.09;
 for(let j=echo2;j<out.length;j++)out[j]+=out[j-echo1]*echoGain+out[j-echo2]*echoGain*.45;
 cryNormalize(out);baseCryCache.set(i,out);return out;
}
function creatureCryPCM(i){
 if(!Number.isInteger(i)||!D[i])return null;if(!isHybrid(i))return baseCryPCM(i);
 const [a,b]=D[i].parents,one=baseCryPCM(a),two=baseCryPCM(b),rand=cryRandom(realmHash('hybrid-voice-v027',i,a,b));
 if(!one||!two)return null;
 const rateA=.86+rand()*.26,rateB=.90+rand()*.25,offset=Math.round((.08+rand()*.21)*CRY_RATE),balance=.52+rand()*.16;
 const total=Math.ceil(Math.max(one.length/rateA,offset+two.length/rateB))+.06*CRY_RATE,out=new Float32Array(Math.floor(total));
 const mix=(src,rate,start,amp)=>{for(let j=0;j<Math.floor(src.length/rate)-1&&j+start<out.length;j++){const p=j*rate,k=Math.floor(p),f=p-k;out[j+start]+=(src[k]*(1-f)+(src[k+1]||0)*f)*amp}};
 mix(one,rateA,0,balance);mix(two,rateB,offset,1-balance+.12);
 return cryNormalize(out);
}
// Creature selection audio is a separate, user-controlled, monophonic channel.
let creatureVoiceOn=true,creatureVoiceVolume=readAudioVolume('cryptarium-beta-creature-volume'),creatureVoiceAudio=null,creatureVoicePlaying=null,creatureVoiceToken=0,creatureVoiceLast=-Infinity,creatureVoiceId=-1;
try{creatureVoiceOn=localStorage.getItem('cryptarium-beta-creature-voices')!=='off'}catch{}
const cryBufferCache=new Map();
function stopCreatureCry(){
 creatureVoiceToken++;
 const active=creatureVoicePlaying;creatureVoicePlaying=null;if(!active)return;
 try{const now=creatureVoiceAudio.currentTime;active.gain.gain.cancelScheduledValues?.(now);active.gain.gain.setTargetAtTime?.(.0001,now,.012);active.source.stop(now+.04)}catch{try{active.source.stop()}catch{}}
}
function toggleCreatureVoices(){
 creatureVoiceOn=!creatureVoiceOn;if(!creatureVoiceOn)stopCreatureCry();
 creatureVoiceLast=-Infinity;creatureVoiceId=-1;
 try{if(!GAME_PREVIEW)localStorage.setItem('cryptarium-beta-creature-voices',creatureVoiceOn?'on':'off')}catch{}
 syncAudioSettings('creature');return creatureVoiceOn;
}
function cryAudioBuffer(i){
 if(cryBufferCache.has(i)){const cached=cryBufferCache.get(i);cryBufferCache.delete(i);cryBufferCache.set(i,cached);return cached}
 const samples=creatureCryPCM(i);if(!samples)return null;
 const buf=creatureVoiceAudio.createBuffer(1,samples.length,CRY_RATE);buf.getChannelData(0).set(samples);
 cryBufferCache.set(i,buf);while(cryBufferCache.size>24)cryBufferCache.delete(cryBufferCache.keys().next().value);
 return buf;
}
function playCreatureCry(i){
 if(!creatureVoiceOn||creatureVoiceVolume===0||document.hidden||!Number.isInteger(i)||!D[i])return false;
 const now=performance.now();if(now-creatureVoiceLast<(i===creatureVoiceId?360:90))return false;
 try{
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;
  if(!creatureVoiceAudio||creatureVoiceAudio.state==='closed'){creatureVoiceAudio=new A();cryBufferCache.clear()}
  stopCreatureCry();const token=creatureVoiceToken;creatureVoiceLast=now;creatureVoiceId=i;
  const begin=()=>{
   if(token!==creatureVoiceToken||!creatureVoiceOn||creatureVoiceVolume===0||document.hidden||creatureVoiceAudio.state!=='running')return;
   try{
    const buf=cryAudioBuffer(i);if(!buf)return;const source=creatureVoiceAudio.createBufferSource(),gain=creatureVoiceAudio.createGain();
    source.buffer=buf;gain.gain.value=.48*creatureVoiceVolume/100;source.connect(gain);gain.connect(creatureVoiceAudio.destination);
    const active={source,gain};creatureVoicePlaying=active;
    source.onended=()=>{if(creatureVoicePlaying===active)creatureVoicePlaying=null;try{source.disconnect();gain.disconnect()}catch{}};
    source.start();
   }catch{}
  };
  if(creatureVoiceAudio.state==='running')begin();else{const resumed=creatureVoiceAudio.resume();if(resumed?.then)resumed.then(begin).catch(()=>{});else begin()}
  return true;
 }catch{return false}
}
// Delegation handles inspection taps even when cards are rebuilt. Native controls
// are excluded because their own selection handlers play the voice once.
function animateCardCreature(card){
 if(!card||cardMotionReduced())return;
 const actor=card.querySelector?.('card-idle');
 if(actor){actor.play?.();return}
 // Older creatures use their portrait's existing motion, once per activation.
 const portrait=card.querySelector?.('.codex-art .sprite-stage .pixel-creature');
 for(const clip of portrait?.getAnimations?.()||[]){
  if(!clip.animationName?.match(/^(idle-|fabled-breath)/))continue;
  clip.effect.updateTiming({iterations:1,delay:0});
  clip.currentTime=0;clip.play();
 }
}
function creatureVoiceTap(event){
 const el=event.target;if(!el?.closest||el.closest('button,a,input,select,textarea,summary,label,[role="button"],[contenteditable]'))return;
 animateCardCreature(el.closest('.codex-card'));
 const target=el.closest('[data-cry-id]');if(target)playCreatureCry(Number(target.dataset.cryId));
}
function cryCardKnown(d,o){return !!d&&(!!o||hasDiscovered(d.id))}
// Keyboard users can audition a focused, revealed card without an extra button.
function creatureVoiceKey(event){
 const el=event.target;if(!el?.matches?.('.codex-card[data-cry-id]')||!['Enter',' '].includes(event.key)||event.repeat)return;
 event.preventDefault();animateCardCreature(el);playCreatureCry(Number(el.dataset.cryId));
}
document.addEventListener('click',creatureVoiceTap,true);
document.addEventListener('keydown',creatureVoiceKey);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCreatureCry()});

let animFrame=0,lastFrame=0,frameDeadline=0,visualAt=null,visualDuration=0,visualImpactAt=null;
const frameQuality={scale:1,slow:0,fast:0,lastAt:0};
let motionFault=false,motionFrameStart=0,motionFrameCount=0,motionFPS=null;
function motionLabel(){
 if(motionFault)return 'Paused · retry';
 if(motionReduced())return motionMode==='auto'?'Reduced by system':'Reduced motion';
 return motionFPS==null?'Motion on':`Live · ${motionFPS} FPS`;
}
function updateMotionState(){
 if(tab!=='Hunt')return;const el=$('motion-state'),retry=$('motion-retry'),label=motionLabel();
 if(el&&el.textContent!==label)el.textContent=label;
 if(retry)retry.hidden=!motionFault;
}
function motionPanel(){return `<div class="motion-panel"><span>Battle motion</span><span id="motion-state" class="motion-state">${motionLabel()}</span><button type="button" id="motion-retry" ${motionFault?'':'hidden'} onclick="restartMotion()">Restart</button></div>`}
function resetMotionQueues(){keeperAction=null;for(const u of units){delete u.visualMoves;delete u.visualActions;delete u.visualHits;delete u.visualGauge;delete u.visualHealth;delete u.visualDeathAt;delete u.visualDeathDuration;delete u.visualTurns}fx.length=0;floaters.length=0;visualAt=visualImpactAt=null;visualDuration=0}
function setMotionMode(mode){
 if(!['auto','full','reduced'].includes(mode))return;motionMode=mode;
 try{if(!GAME_PREVIEW)localStorage.setItem('cryptarium-beta-motion',mode)}catch{}
 if(motionReduced())resetMotionQueues();
 restartMotion();
}
function paintBattle(now=performance.now()){
 try{draw(now);return true}catch(error){motionFault=true;stopAnimation();updateMotionState();console.warn('Battle animation paused:',error);return false}
}
function restartMotion(){
 syncStationPreviews?.();
 if($('board')?.huntLoad)return;
 stopAnimation();motionFault=false;
 if(tab==='Hunt'&&!document.hidden&&$('board')){paintBattle();ensureAnimation();updateMotionState()}
}

function measureFrame(cost,gap){
 // Adjust particle density with hysteresis. Keep both canvas layers at display resolution.
 const slow=cost>13||gap>29;
 if(slow){frameQuality.slow++;frameQuality.fast=0}
 else{frameQuality.slow=Math.max(0,frameQuality.slow-1);frameQuality.fast=cost<7&&gap<23?frameQuality.fast+1:0}
 if(frameQuality.slow>=18&&frameQuality.scale>.70){frameQuality.scale=frameQuality.scale===1?.82:.70;frameQuality.slow=0;frameQuality.fast=0}
 if(frameQuality.fast>=150&&frameQuality.scale<1){frameQuality.scale=frameQuality.scale===.70?.82:1;frameQuality.fast=0;frameQuality.slow=0}
}
function clearFrameClock(){lastFrame=0;frameDeadline=0;frameQuality.lastAt=0;motionFrameStart=0;motionFrameCount=0;motionFPS=null}
function stopAnimation(){cancelAnimationFrame(animFrame);animFrame=0;clearFrameClock()}
function visualTime(){return visualAt??performance.now()}
function trimVisual(list,now){while(list.length&&list[0].at+list[0].duration<now)list.shift()}
function motionPoint(u,now){
 const p=point(u),moves=u.visualMoves;if(motionReduced()||!moves?.length)return p;
 for(const m of moves){
   if(now<m.at)return {x:m.x,y:m.y,walk:0};
   if(now<=m.at+m.duration){const k=clamp((now-m.at)/m.duration,0,1),q=ease(k);return {x:m.x+(m.tx-m.x)*q,y:m.y+(m.ty-m.y)*q,walk:Math.sin(k*Math.PI),stride:k,dx:m.tx-m.x,dy:m.ty-m.y}}
 }
 return p;
}
// Directional animation v0.37. These transient animation tracks consume the
// existing visual timeline, never combat RNG, moves, stats or persistent saves.
const ACTOR_ANIMATION_VERSION='039engine',ACTOR_TILE=192,ACTOR_ATLAS=ACTOR_TILE*4;
const ACTOR_CLIPS={idle:[0,1],walk:[4,5,6,7],attack:[8,9,11],slam:[8,10,11],omen:[8,10,11],feast:[8,10,11],hurt:[2,3],death:[12,13,14,15]};
const ACTOR_DIRECTIONS=['front','back','right','left'];
// Two compatible atlas layouts: legacy 16 cels per form and compact 8 cels
// per form (three genuinely illustrated evolution bands per direction).
// A new species only needs a profile and three compact directional sheets.
const ACTOR_TEMPLATES={
 stalker:{idleSpan:1720,walkSpan:850,attackLunge:13,castLunge:18,walkLift:2,castLift:5,idleLift:0},
 longstride:{idleSpan:1250,walkSpan:690,attackLunge:11,castLunge:13,walkLift:3,castLift:7,idleLift:0},
 stormbird:{idleSpan:980,walkSpan:530,attackLunge:8,castLunge:3,walkLift:6,castLift:11,idleLift:2},
 nightbird:{idleSpan:1400,walkSpan:730,attackLunge:9,castLunge:3,walkLift:4,castLift:6,idleLift:1},
 coils:{idleSpan:1640,walkSpan:760,attackLunge:14,castLunge:3,walkLift:0,castLift:2,idleLift:0},
 seal:{idleSpan:1520,walkSpan:840,attackLunge:8,castLunge:0,walkLift:2,castLift:5,idleLift:0},
 windwalker:{idleSpan:1200,walkSpan:580,attackLunge:12,castLunge:8,walkLift:4,castLift:10,idleLift:0},
 lantern:{idleSpan:1140,walkSpan:680,attackLunge:6,castLunge:1,walkLift:5,castLift:9,idleLift:3},
 royal:{idleSpan:1340,walkSpan:600,attackLunge:10,castLunge:16,walkLift:3,castLift:12,idleLift:0},
 brute:{idleSpan:1490,walkSpan:810,attackLunge:12,castLunge:4,walkLift:2,castLift:2,idleLift:0},
 sentinel:{idleSpan:1850,walkSpan:880,attackLunge:9,castLunge:0,walkLift:2,castLift:0,idleLift:0},
 trickster:{idleSpan:1060,walkSpan:490,attackLunge:11,castLunge:2,walkLift:7,castLift:4,idleLift:0},
 seaDragon:{idleSpan:1540,walkSpan:860,attackLunge:13,castLunge:5,walkLift:1,castLift:6,idleLift:1},
 oracle:{idleSpan:1680,walkSpan:720,attackLunge:10,castLunge:1,walkLift:2,castLift:4,idleLift:0},
 serpent:{idleSpan:1460,walkSpan:730,attackLunge:10,castLunge:2,walkLift:1,castLift:4,idleLift:0},
 cephalopod:{idleSpan:1300,walkSpan:780,attackLunge:8,castLunge:5,walkLift:3,castLift:7,idleLift:1},
 firebird:{idleSpan:870,walkSpan:560,attackLunge:9,castLunge:1,walkLift:6,castLift:10,idleLift:3},
 fox:{idleSpan:1270,walkSpan:540,attackLunge:10,castLunge:3,walkLift:3,castLift:5,idleLift:0},
 hover:{idleSpan:1810,walkSpan:810,attackLunge:6,castLunge:1,walkLift:2,castLift:7,idleLift:2.5},
 hound:{idleSpan:1530,walkSpan:720,attackLunge:13,castLunge:6,walkLift:2,castLift:3,idleLift:0},
 hopper:{idleSpan:1060,walkSpan:520,attackLunge:10,castLunge:2,walkLift:6,castLift:3,idleLift:0},
 steed:{idleSpan:1290,walkSpan:710,attackLunge:9,castLunge:6,walkLift:3,castLift:7,idleLift:0},
 spirit:{idleSpan:1720,walkSpan:930,attackLunge:7,castLunge:1,walkLift:2,castLift:9,idleLift:3},
 winged:{idleSpan:900,walkSpan:570,attackLunge:7,castLunge:14,walkLift:3,castLift:12,idleLift:0},
 quadruped:{idleSpan:1180,walkSpan:650,attackLunge:11,castLunge:4,walkLift:1.6,castLift:0,idleLift:0},
 aquatic:{idleSpan:1420,walkSpan:810,attackLunge:8,castLunge:0,walkLift:2.5,castLift:3,idleLift:1.2}
};
function packedActor(folder,template,signature,special,walkLabel,attackLabel){
 return {...ACTOR_TEMPLATES[template],folder,template,signature,special,specialLabel:signatures[signature][0],walkLabel,attackLabel,packed:true,version:ACTOR_ANIMATION_VERSION};
}
// Creature-specific action labels, anatomy, timing and signature cels.
const ACTOR_PROFILES={
 // A single Fabled form uses its three atlas bands for views instead of evolutions.
 [WENDIGO_ID]:{...packedActor('wendigo','stalker',WENDIGO_ID,'maw','Stalk','Claw rake'),
  views:{front:0,back:1,right:2,left:2},version:'052maw'},
 0:{folder:'bigfoot',walkLabel:'Walk',attackLabel:'Strike',special:'slam',specialLabel:'Earthshaker',signature:0,idleSpan:1440,attackLunge:5,version:'059strike'},
 1:{folder:'mothman',walkLabel:'Fly',attackLabel:'Wing strike',special:'omen',specialLabel:'Omen of Ruin',signature:1,idleSpan:900,attackLunge:3,version:'040artqa'},
 2:{folder:'chupacabra',walkLabel:'Stalk',attackLabel:'Bite',special:'feast',specialLabel:'Blood Feast',signature:2,idleSpan:1120,attackLunge:10,version:'038cryptids'},
 3:{...packedActor('jackalope','hopper',3,'volley','Hop','Antler rush'),version:'043spirits'},
 4:packedActor('jersey-devil','winged',4,'hellfire','Wing-assisted trot','Horn thrust'),
 5:packedActor('black-shuck','quadruped',5,'howl','Stalk','Bite'),
 6:{...packedActor('kelpie','steed',6,'lure','Gallop','Hoof strike'),version:'043spirits'},
 7:{...packedActor('banshee','spirit',7,'wail','Glide','Claw swipe'),version:'043spirits'},
 9:{...packedActor('kitsune','fox',9,'mirage','Bound','Claw strike'),version:'044mirage'},
 10:{...packedActor('flatwoods-monster','hover',10,'signal','Hover','Claw swipe'),version:'044mirage'},
 11:{...packedActor('cerberus','hound',11,'gate','Charge','Triple bite'),version:'044mirage'},
 12:{...packedActor('hydra','serpent',12,'regrowth','Slither','Fang strike'),version:'045ember'},
 13:{...packedActor('kraken','cephalopod',13,'grasp','Swim','Tentacle lash'),version:'045ember'},
 14:{...packedActor('phoenix','firebird',14,'renewal','Fly','Talon strike'),version:'045ember'},
 15:{...packedActor('nightcrawler','longstride',15,'step','Stride','Kick'),version:'048night'},
 16:{...packedActor('thunderbird','stormbird',16,'storm','Fly','Talon dive'),version:'048night'},
 17:{...packedActor('owlman','nightbird',17,'watch','Glide','Talon strike'),version:'048night'},
 18:{...packedActor('basilisk','coils',18,'gaze','Slither','Fang strike'),version:'049moon'},
 19:{...packedActor('selkie','seal',19,'song','Scoot','Flipper slap'),version:'049moon'},
 20:{...packedActor('tengu','windwalker',20,'gale','Stride','Talon slash'),version:'049moon'},
 21:{...packedActor('will-o-the-wisp','lantern',21,'light','Drift','Flame bolt'),version:'050light'},
 22:{...packedActor('griffin','royal',22,'pounce','Bound','Claw strike'),version:'050light'},
 23:{...packedActor('oni','brute',23,'roar','Stomp','Punch'),version:'050light'},
 24:{...packedActor('gargoyle','sentinel',24,'stoneform','Trudge','Claw swipe'),version:'051fate'},
 25:{...packedActor('puca','trickster',25,'hex','Hop','Paw swipe'),version:'051fate'},
 26:{...packedActor('leviathan','seaDragon',26,'crush','Swim','Bite'),version:'051fate'},
 27:{...packedActor('sphinx','oracle',27,'riddle','Prowl','Paw slash'),version:'051fate'},
 8:{...packedActor('nessie','aquatic',8,'tide','Swim','Neck lunge'),version:'041nessie'}
};
const ACTOR_ANIMATED=new Set(Object.keys(ACTOR_PROFILES).map(Number)),ACTOR_ATLAS_CACHE_LIMIT=24;
const actorAtlases=new Map(),actorVariantAtlases=new Map();
const hasActorAnimation=u=>ACTOR_ANIMATED.has(u.i);
const actorPacked=u=>!!ACTOR_PROFILES[u.i]?.packed;
const actorAtlasHeight=u=>ACTOR_TILE*(actorPacked(u)?6:4);
const actorAtlasWeight=path=>path.includes('/packed-')?3:2;
const actorCacheWeight=cache=>Array.from(cache.keys()).reduce((n,key)=>n+actorAtlasWeight(key),0);
function trimActorCache(cache,limit,incoming=0){
 while(cache.size&&actorCacheWeight(cache)+incoming>limit)cache.delete(cache.keys().next().value);
}
function actorAtlasPath(u,direction){
 const profile=ACTOR_PROFILES[u.i];
 if(profile?.views)return 'assets/animations/'+profile.folder+'/packed-views.webp';
 return 'assets/animations/'+ACTOR_PROFILES[u.i]?.folder+'/'+(actorPacked(u)?'packed':formIndex(u))+'-'+(direction==='left'?'right':direction)+'.webp';
}
const actorAtlasReady=(u,im)=>!!(im?.complete&&!im.actorFailed&&im.naturalWidth===ACTOR_ATLAS&&im.naturalHeight===actorAtlasHeight(u));
function actorAtlas(u,direction){
 const path=actorAtlasPath(u,direction);
 if(!actorAtlases.has(path)){
  trimActorCache(actorAtlases,ACTOR_ATLAS_CACHE_LIMIT*2,actorAtlasWeight(path));
  const im=new Image();im.decoding="async";actorAtlases.set(path,im);
  im.onload=()=>requestBattleDraw();im.onerror=()=>{im.actorFailed=true;requestBattleDraw()};
  im.src=path+'?v='+ACTOR_PROFILES[u.i].version;
 }
 const im=actorAtlases.get(path);actorAtlases.delete(path);actorAtlases.set(path,im);
 return im;
}
const lastActorView=new WeakMap();
function preloadActor(u){if(hasActorAnimation(u))actorAtlas(u,u.visualFacing??(u.team?'front':'back'))}
function directionFromVector(dx,dy,prior='back'){
 if(Math.hypot(dx,dy)<.01)return prior;
 // Projected hexes are compressed vertically. Diagonal steps retain a
 // recognizable front/back silhouette; nearly horizontal moves use a profile.
 if(Math.abs(dx)>Math.abs(dy)*1.12)return dx<0?'left':'right';
 return dy<0?'back':'front';
}
function actorFacingAt(u,now){
 let dir=u.visualFacing??(u.team?'front':'back');
 const list=u.visualTurns;
 while(list?.length&&list[0].at<=now)dir=list.shift().direction;
 u.visualFacing=dir;
 return dir;
}
function recordActorTurn(u,dx,dy,at){
 if(!hasActorAnimation(u)||Math.hypot(dx,dy)<.01)return;
 const direction=directionFromVector(dx,dy,u.visualFacing??(u.team?'front':'back'));
 actorAtlas(u,direction);
 if(motionReduced()){u.visualFacing=direction;return}
 const list=u.visualTurns??=[];list.push({at,direction});list.sort((a,b)=>a.at-b.at);
 // Freeze the last already-started turn, without looking at queued future turns.
 actorFacingAt(u,performance.now());
 if(list.length>24)list.splice(24);
}
function actorDeathSpan(u){return u.visualDeathDuration??280}
function actorDeathOpacity(u,now){const q=(now-u.visualDeathAt)/actorDeathSpan(u);return hasActorAnimation(u)?clamp((1-q)/.22,0,1):clamp(1-q,0,1)}
function actorFrameFor(state,q,u={i:0}){
 q=clamp(q,0,.999999);
 if(actorPacked(u)){
  // Compact clips reuse the neutral/recovery and movement key poses rather
  // than require new artwork for every anticipation and recovery cel.
  const profile=ACTOR_PROFILES[u.i];
  if(state==='idle')return q<.50?0:1;
  if(state==='walk')return [2,0,3,0][Math.floor(q*4)];
  if(state==='attack')return q<.23?1:q<.70?4:0;
  if(state===profile.special)return q<.24?1:q<.79?5:0;
  if(state==='hurt')return q<.70?6:0;
  if(state==='death')return q<.16?6:7;
  return 0;
 }
 if(state==='attack')return D[u.i]?.range>1?(q<.38?8:q<.78?9:11):(q<.27?8:q<.62?9:11); // 45% melee / 62% ranged impact
 if(['slam','omen','feast'].includes(state))return q<.44?8:q<.78?10:11; // 62% signature impact in unique cel
 const clip=ACTOR_CLIPS[state]||ACTOR_CLIPS.idle;
 return clip[Math.floor(q*clip.length)];
}
const actorPreviewAlias=/(?:^|[?&])preview=([a-z-]+)(?:&|$)/.exec(window.location?.search||'')?.[1];
const demoActorIds=[...ACTOR_ANIMATED].filter(i=>!isFabled(i)||actorPreviewAlias===ACTOR_PROFILES[i].folder);
let actorPreviewSpecies=Number(Object.keys(ACTOR_PROFILES).find(i=>ACTOR_PROFILES[i].folder===actorPreviewAlias)??0);
let actorPreviewState={direction:'back',state:'idle',at:0},actorPreviewActive=false;
function actorPose(u,p,now,moving){
 if(!hasActorAnimation(u))return null;
 const profile=ACTOR_PROFILES[u.i],idleSpan=profile.idleSpan;
 let direction=actorFacingAt(u,!u.hp&&u.visualDeathAt!=null?Math.min(now,u.visualDeathAt):now),state='idle',q=moving?(Math.max(0,now+(u.team?177:0))%idleSpan)/idleSpan:0;
 const demo=ACTOR_PREVIEW&&actorPreviewActive&&phase==='prep'&&!u.team&&u.i===actorPreviewSpecies;
 if(demo){
  direction=actorPreviewState.direction;
  const t=Math.max(0,now-actorPreviewState.at),demoState=actorPreviewState.state,span={idle:idleSpan,walk:profile.walkSpan??(u.i===1?540:720),attack:650,[profile.special]:850,hurt:360,death:900}[demoState];
  if(moving){
   state=demoState;
   if(state==='idle'||state==='walk')q=(t%span)/span;
   else if(state==='death')q=Math.min(.999,t/span);
   else if(t<span)q=t/span;
   else{state='idle';q=(t%idleSpan)/idleSpan}
  }
 }else if(moving){
  const death=u.visualDeathAt;
  const action=currentVisual(u.visualActions,now),hit=currentImpact(u.visualHits,now);
  if(!u.hp&&death!=null&&now>=death){state='death';q=(now-death)/actorDeathSpan(u)}
  else if(hit?.kind==='damage'){state='hurt';q=(now-hit.at)/hit.duration}
  else if(hit?.kind==='rebirth'){state=profile.special;q=(now-hit.at)/hit.duration}
  else if(action){state=action.signatureId===profile.signature?profile.special:'attack';q=(now-action.at)/action.duration}
  else if(p.stride!=null){state='walk';q=p.stride}
 }
 const frame=actorFrameFor(state,q,u);
 return {direction,state,frame,q,mirror:direction==='left'};
}
// Mothman's wing cels provide the movement. A small visual-only hovering
// offset keeps his body above the contact shadow and settles on defeat.
function actorFlightLift(u,pose,now,moving){
 if(!moving||!pose)return 0;
 if(actorPacked(u)){
  const profile=ACTOR_PROFILES[u.i];
  if(pose.state==='death'||pose.state==='hurt')return 0;
  if(pose.state==='walk')return -profile.walkLift*Math.abs(Math.sin(pose.q*Math.PI*2));
  if(pose.state===profile.special)return -profile.castLift*Math.sin(pose.q*Math.PI);
  if(profile.idleLift&&pose.state==='idle')return -profile.idleLift*(1+Math.sin(now/260+u.team));
  return 0;
 }
 if(u.i!==1||!moving||!pose)return 0;
 if(pose.state==='death')return pose.q>=1/3?0:-6*(1-clamp(pose.q*3,0,1));
 return -5+Math.sin(now/185+u.team)*1.8;
}
function actorFrameImage(c,u,pose,size,kDepth){
 const im=actorAtlas(u,pose.direction);
 if(!actorAtlasReady(u,im))return false;
 const path=actorAtlasPath(u,pose.direction);
 const key=variantRenderKey(path,u);
 if(isRareVariant(u)&&!actorVariantAtlases.has(key))trimActorCache(actorVariantAtlases,24,actorAtlasWeight(path));
 const art=variantCanvas(im,u,path,actorVariantAtlases,12);
 if(actorVariantAtlases.has(key)){actorVariantAtlases.delete(key);actorVariantAtlases.set(key,art)}
 const band=ACTOR_PROFILES[u.i].views?.[pose.direction]??formIndex(u);
 const frame=pose.frame+(actorPacked(u)?band*8:0);
 c.save();c.imageSmoothingEnabled=!!pose.downsample;
 if(art===im)c.filter=spriteFilter(u);
 if(pose.mirror)c.scale(-1,1);
 c.drawImage(art,(frame%4)*ACTOR_TILE,Math.floor(frame/4)*ACTOR_TILE,ACTOR_TILE,ACTOR_TILE,-size/2,-size+3*kDepth,size,size);
 c.restore();return true;
}
function actorDemoControls(){
 if(!ACTOR_PREVIEW||phase!=='prep'||!P.owned[actorPreviewSpecies])return '';
 const i=actorPreviewSpecies,profile=ACTOR_PROFILES[i],name=D[i].name;
 const options=(values,active,handler)=>values.map(([id,label])=>'<button type="button" class="'+(id===active?'tab-current':'')+'" aria-pressed="'+(id===active)+'" onclick="'+handler+'(\''+id+'\')">'+label+'</button>').join('');
 return '<section class="panel actor-lab"><h3>'+name+' animation workshop</h3><p class="hint">Choose a creature, form, direction and action. Preview the same battle sprite at a larger scale, or begin a real test hunt.</p><div class="actor-lab-stage"><canvas id="actor-lab-preview" width="256" height="256" aria-label="'+name+' animation preview"></canvas></div>'+
 '<div class="actor-lab-row"><b>Creature</b><div>'+options(demoActorIds.map(id=>[String(id),D[id].name]),String(i),'setActorDemoSpecies')+'</div></div>'+
 (isFabled(i)?'':'<div class="actor-lab-row"><b>Evolution</b><div>'+options([['0','I · Emergent'],['1','II · Awakened'],['2','III · Ascendant']],String(formIndex(P.owned[i])),'setActorDemoForm')+'</div></div>')+
 '<div class="actor-lab-row"><b>Facing</b><div>'+options([['front','Front'],['back','Back'],['left','Left'],['right','Right']],actorPreviewState.direction,'setActorDemoDirection')+'</div></div>'+
 '<div class="actor-lab-row"><b>Action</b><div>'+options([['idle','Idle'],['walk',profile.walkLabel],['attack',profile.attackLabel],[profile.special,profile.specialLabel],['hurt','Hurt'],['death','Defeat']],actorPreviewState.state,'setActorDemoState')+'</div></div>'+
 '<div class="actor-lab-actions"><button onclick="replayActorDemo()">Replay animation</button><button onclick="resetActorDemo()">Battle stance</button></div><small id="actor-lab-status">'+(motionReduced()?'Reduced motion is on; enable full battle motion in Settings to play clips.':actorPreviewActive?'Showing '+actorPreviewState.state+' · '+actorPreviewState.direction:'Ready for combat')+'</small></section>';
}
// Keep the complete source tile inside the workshop canvas even at maximum lift.
function actorLabGeometry(w,h,lift=0){
 const margin=8,size=Math.floor(Math.min(w,h)*.81),baseline=clamp(h*.92+lift*1.6,size+margin,h-margin-3);
 return {x:w/2,baseline,size,margin};
}
function paintActorLab(now,moving){
 if(!ACTOR_PREVIEW||phase!=='prep')return;
 const cv=$('actor-lab-preview');if(!cv?.getContext)return;
 const i=actorPreviewSpecies,u=units.find(u=>u.i===i&&!u.team)||{i,team:0,m:P.owned[i]?.m??0,hp:1};
 const pose=actorPose(u,{},now,moving),c=cv.getContext('2d');if(!pose||!c)return;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
 const {x,baseline,size}=actorLabGeometry(cv.width,cv.height,actorFlightLift(u,pose,now,moving));
 c.save();c.translate(x,baseline);
 if(!actorFrameImage(c,u,pose,size,1)){const im=sprite(i,formIndex(u));if(im.complete&&im.naturalWidth){c.imageSmoothingEnabled=false;c.drawImage(im,-size/2,-size,size,size)}}
 c.restore();
}
function refreshActorDemo(){
 if(tab!=='Hunt'||!ACTOR_PREVIEW||phase!=='prep')return;
 const el=$('actor-lab-container');if(el)el.innerHTML=actorDemoControls();
 requestBattleDraw();
}
function setActorDemoSpecies(value){
 const i=Number(value);if(!ACTOR_PREVIEW||phase!=='prep'||!Number.isInteger(i)||!demoActorIds.includes(i)||!P.owned[i])return false;
 actorPreviewSpecies=i;selected=i;P.team=[{i,r:5,c:3}];actorPreviewActive=true;actorPreviewState={direction:'back',state:'idle',at:performance.now()};setup(false);render();return true;
}
function setActorDemoForm(m){
 const i=actorPreviewSpecies;
 if(isFabled(i)||!ACTOR_PREVIEW||phase!=='prep'||!['0','1','2'].includes(String(m))||!P.owned[i])return false;
 P.owned[i].m=Number(m);setup(false);actorPreviewActive=true;actorPreviewState.at=performance.now();render();return true;
}
function setActorDemoDirection(direction){
 if(!ACTOR_PREVIEW||phase!=='prep'||!ACTOR_DIRECTIONS.includes(direction))return false;
 actorPreviewActive=true;actorPreviewState.direction=direction;actorPreviewState.at=performance.now();refreshActorDemo();return true;
}
function setActorDemoState(state){
 const profile=ACTOR_PROFILES[actorPreviewSpecies];
 if(!ACTOR_PREVIEW||phase!=='prep'||!['idle','walk','attack',profile.special,'hurt','death'].includes(state))return false;
 actorPreviewActive=true;actorPreviewState.state=state;actorPreviewState.at=performance.now();refreshActorDemo();return true;
}
function replayActorDemo(){if(!ACTOR_PREVIEW||phase!=='prep')return;actorPreviewActive=true;actorPreviewState.at=performance.now();refreshActorDemo()}
function resetActorDemo(){if(!ACTOR_PREVIEW||phase!=='prep')return;actorPreviewActive=false;actorPreviewState={direction:'back',state:'idle',at:performance.now()};refreshActorDemo()}

function stepVisual(u,r,c){
 const at=visualTime(),dest=point({i:u.i,r,c}),p=motionPoint(u,at),moveDuration=visualDuration||650/speed*.78;
 if(!motionReduced()&&tab==='Hunt'){
  const moves=u.visualMoves??=[];trimVisual(moves,performance.now());
  // Queue rather than overwrite a second move in the same simulation round.
  const prev=moves[moves.length-1],start=prev?Math.max(at,prev.at+prev.duration):at;
  const from=prev?{x:prev.tx,y:prev.ty}:p;
  moves.push({x:from.x,y:from.y,tx:dest.x,ty:dest.y,at:start,duration:Math.max(95,moveDuration)});
  if(moves.length>5)moves.shift();
  recordActorTurn(u,dest.x-from.x,dest.y-from.y,start);
 }else recordActorTurn(u,dest.x-p.x,dest.y-p.y,at);
 u.r=r;u.c=c;
}
function actVisual(u,t,kind,signatureId=null){
 const at=visualTime(),a=point(u),b=point(t),duration=visualDuration||650/speed*.76;
 if(!motionReduced()&&tab==='Hunt'){
  const actions=u.visualActions??=[];trimVisual(actions,performance.now());
  const moveTail=u.visualMoves?.at(-1),actionTail=actions.at(-1);
  const start=Math.max(at,moveTail?moveTail.at+moveTail.duration:at,actionTail?actionTail.at+actionTail.duration:at);
  const dur=Math.max(95,duration);
  const action={at:start,duration:dur,dx:b.x-a.x,dy:b.y-a.y,kind,signatureId,pose:SPELL_VFX[signatureId]?.[1]};actions.push(action);if(actions.length>6)actions.shift();recordActorTurn(u,action.dx,action.dy,start);
  const ranged=kind==='cast'||D[u.i].range>1;
  visualImpactAt=start+dur*(ranged?.62:.45);
  if(ranged&&signatureId===null)queueFX({kind:kind==='cast'?'magic':'bolt',x:a.x,y:a.y-18,tx:b.x,ty:b.y-14,at:start+dur*.18,duration:dur*.48,color:kind==='cast'?'#cfadee':'#ffdc88'});return action
 }else recordActorTurn(u,b.x-a.x,b.y-a.y,at);
}
function currentVisual(list,now){if(!list)return null;trimVisual(list,now);return list.find(v=>now>=v.at&&now<=v.at+v.duration)||null}
// A recent damage reaction takes precedence over overlapping heal or older hit effects.
function currentImpact(list,now){if(!list)return null;trimVisual(list,now);const active=list.filter(v=>now>=v.at&&now<=v.at+v.duration);return active.slice().reverse().find(v=>v.kind==="damage")||active[active.length-1]||null}
function impactVisual(u,kind){
 if(motionReduced()||tab!=='Hunt')return;
 const at=visualImpactAt??visualTime(),hits=u.visualHits??=[];trimVisual(hits,performance.now());hits.push({at,duration:hasActorAnimation(u)?Math.max(110,260/speed):260,kind});if(hits.length>5)hits.shift()
}
function renderFrame(now){
 animFrame=0;if(tab!=='Hunt'||!$('board')||document.hidden||motionReduced())return;
 // Pace high-refresh displays at 60 FPS without the former fixed 30-ms throttle.
 if(!frameDeadline||now+1.25>=frameDeadline){
  const gap=lastFrame?now-lastFrame:16.7,begin=performance.now();
  if(!paintBattle(now))return;const cost=performance.now()-begin;
  if(!motionFrameStart)motionFrameStart=now;
  motionFrameCount++;if(now-motionFrameStart>=1000){motionFPS=Math.min(60,Math.round(motionFrameCount*1000/(now-motionFrameStart)));motionFrameCount=0;motionFrameStart=now;updateMotionState()}
  if(gap<150)measureFrame(cost,gap);
  frameDeadline=(!frameDeadline||now-frameDeadline>50)?now+1000/60:frameDeadline+1000/60;
  lastFrame=now;
 }
 animFrame=requestAnimationFrame(renderFrame);
}
function ensureAnimation(){if(!$('board')?.huntLoad&&!animFrame&&!motionFault&&tab==='Hunt'&&!document.hidden&&!motionReduced()&&$('board'))animFrame=requestAnimationFrame(renderFrame)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAnimation();stopBattleSounds()}else restartMotion()});
const motionChange=()=>{if(motionMode==='auto'){if(motionReduced())resetMotionQueues();restartMotion()}if(habitatMotionMode==='auto')syncHabitatMotion();if(cardMotionMode==='auto'&&(CODEX_TABS.includes(tab)||tab==='Profile'))render()};
if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',motionChange);else reducedMotion.addListener?.(motionChange);
function resizeHunt(){boardLayout.cv=null;if(tab==='Hunt'&&$('board'))restartMotion()}
window.addEventListener?.('resize',resizeHunt);
document.addEventListener('fullscreenchange',resizeHunt);
const huntSizeObserver=typeof ResizeObserver==='undefined'?null:new ResizeObserver(entries=>{
 for(const {target,contentRect} of entries)if(target===$('board')&&contentRect.width&&Math.abs(contentRect.width-boardLayout.width)>.25)resizeHunt();
});
window.addEventListener?.('pageshow',restartMotion);window.addEventListener?.('focus',()=>{if(!animFrame&&!motionReduced())restartMotion()});
function requestBattleDraw(){if($('board')?.huntLoad||tab!=='Hunt'||document.hidden||!$('board'))return;if(motionReduced())paintBattle();else ensureAnimation()}
// Environment art is lazily decoded and cached. No simulation RNG is used for scenery.
const ARENA_ART=['mosswood','drowned-stone','red-frontier','spirit-court','oracle-ruins','abyssal-reef'];
const ARENA_PALETTES=[['#1a332a','#53684b','#b8e99a'],['#183446','#577375','#a7e4e5'],['#3b2425','#65513e','#ff9770'],['#263842','#6c6371','#ffc3d7'],['#422d24','#86734e','#ffc778'],['#0a2633','#396477','#70f0e7']];
const arenaImages=new Map(),arenaPreviews=new Map();
let wendigoArenaImage=null;
function readyBattleArena(){if(!fabledEvent())return readyArena(area);if(!wendigoArenaImage){wendigoArenaImage=new Image();wendigoArenaImage.onload=()=>requestBattleDraw();wendigoArenaImage.src=pixelArtUrl('assets/fabled/wendigo-arena.webp')}return wendigoArenaImage}
const arenaPath=i=>`assets/arenas/hd-${ARENA_ART[i]||ARENA_ART[0]}.webp`;
function arenaImage(i){
 if(!arenaImages.has(i)){
  const changed=()=>{if(tab==='Hunt'&&area===i)requestBattleDraw()},im=new Image(),low=new Image();
  low.fetchPriority="high";im.decoding="async";low.decoding="async";
  arenaImages.set(i,im);arenaPreviews.set(i,low);low.onload=changed;low.src=pixelArtUrl(`assets/arenas/${ARENA_ART[i]||ARENA_ART[0]}.webp`);
  im.onload=changed;im.onerror=changed;im.src=pixelArtUrl(arenaPath(i));
  // Keep only the three most recently visited high-resolution arenas in JS memory.
  if(arenaImages.size>3){const oldest=arenaImages.keys().next().value;arenaImages.delete(oldest);arenaPreviews.delete(oldest)}
 }else{const im=arenaImages.get(i);arenaImages.delete(i);arenaImages.set(i,im)}
 return arenaImages.get(i);
}
function readyArena(i){const hi=arenaImage(i);return hi.complete&&hi.naturalWidth?hi:arenaPreviews.get(i)||hi}

function seededVisual(i){return ((Math.imul(i+173,2654435761)>>>0)%10007)/10007}
// Top disc center (52,399) leaves room for a keeper about 42 board units tall.
// Equipment persists. Charge, targets and effects belong to one encounter only.
const keeperSkills={
 rally:{name:'Rally',color:'#ffcd72',team:null,info:'All allies gain 25% attack speed for 3 rounds.'},
 protect:{name:'Protect',color:'#92d7ff',team:0,info:'Shield an ally for 30% of max HP for 3 rounds.'},
 restore:{name:'Restore',color:'#8df2ba',team:0,info:'Heal a wounded ally for 25% of max HP.'},
 focus:{name:'Focus Fire',color:'#ff927c',team:1,info:'Allies prioritize one enemy for 3 rounds with basic attacks.'},
 disrupt:{name:'Disrupt',color:'#deabff',team:1,info:'Cancel an enemy’s next special and drain its mana.'}
};
const equippedCommand=()=>Object.hasOwn(keeperSkills,P.profile?.keeperAbility)?P.profile.keeperAbility:'rally';
function freshCommand(){
 return {id:equippedCommand(),charge:0,armed:false,until:-1,focus:null,pulse:null,notice:''};
}
let command=freshCommand();
function equipCommand(id){
 if(!formationEditable()||!Object.hasOwn(keeperSkills,id))return false;
 const old=P.profile;
 P.profile={...old,keeperAbility:id};
 if(!save()){
  P.profile=old;$('keeper-choice').value=equippedCommand();
  $('command-help').textContent='Could not save this ability. Your previous choice is still equipped.';
  return false;
 }
 command=freshCommand();updateCommand();return true;
}
function commandPanel(prep){
 const skill=keeperSkills[command.id];
 if(prep)return `<div class="keeper-controls" id="keeper-controls" style="--command:${skill.color}">
 <label for="keeper-choice">Keeper ability</label>
 <select id="keeper-choice" onchange="equipCommand(this.value)">${Object.entries(keeperSkills).map(([id,s])=>`<option value="${id}" ${command.id===id?'selected':''}>${s.name}</option>`).join('')}</select>
 <small id="command-help">${skill.info} Ready every 5 rounds.</small></div>`;
 return `<div class="keeper-controls" id="keeper-controls" style="--command:${skill.color}">
 <div class="command-charge"><label for="keeper-meter">Station <span id="charge-label"></span></label><progress id="keeper-meter" max="100" value="${command.charge}"></progress></div>
 <button id="command-use" aria-describedby="command-help" onclick="activateCommand()">${skill.name}</button>
 <small id="command-help" role="status"></small></div>`;
}
function updateCommand(){
 const box=$('keeper-controls');if(!box)return;
 const skill=keeperSkills[command.id],help=$('command-help');
 box.style?.setProperty('--command',skill.color);
 if(phase==='prep'){help.textContent=skill.info+' Ready every 5 rounds.';return}
 box.hidden=phase!=='fight';if(box.hidden)return;
 const ready=command.charge===100,btn=$('command-use');
 $('keeper-meter').value=command.charge;
 $('charge-label').textContent=ready?'Ready':command.charge+'%';
 btn.disabled=!ready;
 btn.textContent=command.armed?'Cancel':(ready?'Use ':'')+skill.name;
 btn.setAttribute?.('aria-pressed',String(command.armed));
 const noTarget=command.armed&&!units.some(eligibleCommand);
 const msg=noTarget?'No valid target yet. Charge is held.':command.notice||(command.armed?'Choose a highlighted '+(skill.team?'enemy':'ally')+' on the field or in Status.':skill.info);
 if(help.textContent!==msg)help.textContent=msg;
}
function eligibleCommand(u){
 const skill=keeperSkills[command.id];
 if(!u||u.hp<=0||u.team!==skill.team||!units.includes(u))return false;
 if(command.id==='restore')return u.hp<u.max&&!status(u,'healblock')&&value(u,'curse')<1;
 if(command.id==='protect')return u.shield<u.max*.30;
 return !u.interruptPending;
}
function activateCommand(){
 if(tab!=='Hunt'||phase!=='fight'||command.charge<100)return;
 if(command.id==='rally')return castCommand(null);
 command.armed=!command.armed;command.notice='';
 updateCommand();requestBattleDraw();
}
function castCommand(u){
 if(tab!=='Hunt'||phase!=='fight'||command.charge!==100)return false;
 const {id}=command,skill=keeperSkills[id],allies=units.filter(v=>!v.team&&v.hp>0);
 if(!allies.length)return false;
 if(skill.team!==null&&(!command.armed||!eligibleCommand(u))){
  command.notice='Choose a highlighted '+(skill.team?'enemy':'ally')+'. Charge is held.';
  updateCommand();return false;
 }
 switch(id){
  case 'rally':command.until=round+3;battleSound('haste');break;
  case 'protect':shield(u,u.max*.30,{healPower:1},3);break;
  case 'restore':if(!heal(u,u.max*.25,{healPower:1,healingDone:0}))return false;break;
  case 'focus':command.focus=u;command.until=round+3;battleSound('mark');break;
  case 'disrupt':u.interruptPending=true;battleSound('curse');break;
 }
 command.charge=0;command.armed=false;
 const targets=id==='rally'?allies:[u];
 command.pulse={at:performance.now()+(P.profile?.character?230:0),targets};
 command.notice=skill.name+(u?' · '+D[u.i].name:' · All allies');
 log(command.notice);keeperReaction('cast');updateCombatHud();requestBattleDraw();return true;
}
function keeperEffect(u){
 if(phase!=='fight'||!u.hp)return '';
 if(u.interruptPending)return 'Disrupt';
 if(command.until<round)return '';
 if(command.focus===u)return 'Focus Fire';
 return command.id==='rally'&&!u.team?'Rally':'';
}
function drawCommand(c,active,now,moving){
 if(phase!=='fight')return;
 const {color}=keeperSkills[command.id],{x,y,w,h}=battleStation;
 const cx=x+w/2,cy=y+h-5,ready=command.charge===100;
 c.save();c.lineWidth=1.4;
 // Five gems double as a station-side charge meter.
 for(let i=-2;i<=2;i++){
  const a=cx+12*i,b=cy-i*i*.8,r=ready&&moving?4.3+.6*Math.sin(now/190):4;
  c.beginPath();c.moveTo(a,b-r);c.lineTo(a+r,b);c.lineTo(a,b+r);c.lineTo(a-r,b);c.closePath();
  c.fillStyle=command.charge>=(i+3)*20?color:'#161228';c.fill();
  c.strokeStyle=ready?'#fff9ce':'#a58f70';c.stroke();
 }
 const pulse=command.pulse,q=pulse&&moving?(now-pulse.at)/720:1;
 if(ready||q<1){
  c.save();c.translate(cx,y+11);
  c.strokeStyle=color;c.lineWidth=2;
  if(!ready)c.globalAlpha=1-q;
  for(let n=0;n<3;n++){
   const a=n*Math.PI*2/3+(moving?now/930:0),r=ready?37:24+q*24;
   c.beginPath();c.ellipse(0,0,r,r*.32,0,a,a+1.65);c.stroke();
   c.fillStyle='#fffad9';c.beginPath();c.arc(r*Math.cos(a),r*.32*Math.sin(a),2.1,0,Math.PI*2);c.fill();
  }
  c.restore();
 }
 for(const {u,p} of active){
  if(!u.hp)continue;
  const candidate=command.armed&&eligibleCommand(u),burst=q>=0&&q<1&&pulse.targets.includes(u);
  if(!candidate&&!burst&&!keeperEffect(u))continue;
  c.save();c.strokeStyle=color;c.fillStyle=color;
  if(burst){
   const t=Math.min(1,q*1.6);
   for(let j=0;j<6;j++){
    const f=Math.max(0,t-j*.032);
    c.globalAlpha=(1-q*q)*(1-j*.14);
    c.beginPath();c.arc(cx+(p.x-cx)*f,y+(p.y-y)*f-42*Math.sin(Math.PI*f),4.4-j*.55,0,Math.PI*2);c.fillStyle=j?color:'#fffbea';c.fill();
   }
   c.globalAlpha=1-q;c.beginPath();c.ellipse(p.x,p.y,15+28*q,7+15*q,0,0,Math.PI*2);c.stroke();
  }
  c.globalAlpha=candidate?1:.84;
  const r=candidate&&moving?29+2*Math.sin(now/145):27;
  for(let n=0;n<4;n++){
   const a=n*Math.PI/2+(moving?now/800:0);
   c.beginPath();c.ellipse(p.x,p.y,r,r*.52,0,a,a+1.13);
   c.lineWidth=5;c.strokeStyle='#130d23';c.stroke();c.lineWidth=2.7;c.strokeStyle=color;c.stroke();
  }
  c.restore();
 }
 c.restore();
}

const battleStation={x:5,y:388,w:94,h:39};
let stationImage,stationAtlas,animatedStation;
function drawStationAnimation(c,now){
 if(!animatedStation?.image.naturalWidth)return;
 const {x,y,w,h}=battleStation;
 c.save();c.imageSmoothingEnabled=true;
 paintStationFrame(c,animatedStation.image,stationFrameAt(now),x,y,w,h);
 c.restore();
}
function drawBattleStation(c){
 if(!stationImage){
  stationImage=new Image();
  stationImage.onload=()=>{terrainStamp='';requestBattleDraw()};
  stationImage.src=originalStationArt;
 }
 const row=selectedStation();
 const animated=stations[row]?.collection;
 if(!animated)animatedStation=null;
 else if(animatedStation?.row!==row){
  const image=new Image();
  animatedStation={row,image};
  image.onload=()=>{terrainStamp='';requestBattleDraw()};
  image.src=stationSheet(stations[row].id);
 }
 if(!animated&&row>=0&&!stationAtlas){
  stationAtlas=new Image();
  stationAtlas.onload=()=>{terrainStamp='';requestBattleDraw()};
  stationAtlas.src=crestStationArt;
 }
 const themed=!animated&&row>=0&&stationAtlas.complete&&stationAtlas.naturalWidth;
 if(!themed&&!animatedStation?.image.naturalWidth&&(!stationImage.complete||!stationImage.naturalWidth))return;
 const {x,y,w,h}=battleStation;
 c.save();c.fillStyle='#09061680';c.beginPath();c.ellipse(x+w/2,y+h-5,w*.48,7,0,0,Math.PI*2);c.fill();
 if(themed)c.drawImage(stationAtlas,0,row*78,188,78,x,y,w,h);
 else if(!animatedStation?.image.naturalWidth)c.drawImage(stationImage,x,y,w,h);
 c.restore();
}
// Share the creator's turnaround sheet and cache only the current keeper's
// breathing poses. The two halves of the idle cycle use the same silhouettes.
let stationKeeper,keeperAction=null,keeperAlarm=false;
const keeperDurations={command:930,cheer:1360,concern:1120,cast:990,victory:1580,defeat:1180};
function keeperReaction(kind){
 if(!P.profile?.character||motionReduced()||tab!=='Hunt')return;
 const at=performance.now();
 if(kind==='concern'&&keeperAction&&at-keeperAction.at<keeperAction.duration)return;
 keeperAction={kind,at,duration:keeperDurations[kind],color:keeperSkills[command.id].color};
 requestBattleDraw();
}
function cheerKeeper(){
 if(phase==='win'||phase==='loss'||(keeperAction?.kind==='cast'&&performance.now()-keeperAction.at<keeperAction.duration))return;
 keeperReaction('cheer');
}
function checkKeeperAlarm(){
 if(keeperAlarm||!P.profile?.character||phase!=='fight')return;
 const team=units.filter(u=>!u.team);
 const health=team.reduce((n,u)=>n+u.hp,0);
 if(!health||!units.some(u=>u.team&&u.hp))return;
 if(team.some(u=>!u.hp)||health<=team.reduce((n,u)=>n+u.max,0)*.4){
  keeperReaction('concern');
  keeperAlarm=keeperAction?.kind==='concern'||motionReduced();
 }
}
function keeperPose(kind,q){
 const ease=(a,b)=>{const t=clamp((q-a)/(b-a),0,1);return t*t*(3-2*t)};
 const hold=(a,b,c,d)=>ease(a,b)-ease(c,d);
 const arm=(curl,reach,spread=0,tilt=0)=>({curl,reach,spread,tilt});
 if(kind==='command'){
  const wind=hold(0,.18,.2,.42),point=hold(.17,.38,.66,.88),hand=hold(.04,.22,.68,.97);
  return {lean:9*point-4*wind,bow:3*wind,left:arm(.29*hand,.07*point,5*hand),
   right:arm(.9*hand,.18*wind+.59*point,10*point,-.96*point)};
 }
 if(kind==='cast'){
  const draw=hold(0,.16,.17,.36),release=hold(.12,.34,.52,.82),curl=hold(0,.15,.79,1);
  return {lean:5*release-3*draw,bow:6*draw-3*release,
   left:arm(curl,.17*draw+.68*release,4*draw,-.32*release),
   right:arm(curl,.22*draw+.92*release,4*draw,-.28*release),glow:hold(.04,.2,.4,.63)};
 }
 if(kind==='concern'){
  const brace=hold(.04,.29,.65,.94),hand=hold(0,.22,.74,1);
  return {lean:-5*brace,bow:9*brace+3*hold(0,.12,.12,.25),
   left:arm(hand,.22*brace,5*brace,.47*brace),right:arm(hold(.055,.27,.72,.95),.19*brace,4*brace,.44*brace)};
 }
 if(kind==='defeat'){
  const sag=ease(.12,.78),sigh=hold(0,.18,.21,.48);
  return {lean:-7*sag,bow:19*sag-2*sigh,left:arm(.15*sigh,.01*sigh,-2*sag),
   right:arm(.27*sigh,.05*sigh,3*sigh-3*sag)};
 }
 if(kind==='victory'){
  const first=ease(.12,.31)-.51*hold(.36,.5,.51,.67),both=ease(.49,.7),settle=ease(.83,1);
  return {lean:-6*hold(.1,.3,.39,.65),bow:5*hold(0,.12,.12,.23)-4*first+5*settle,
   left:arm(ease(.27,.47),both-.18*settle,0,-.2*both),right:arm(ease(0,.14),first-.1*settle)};
 }
 const {curl,reach,rise}=keeperCheerPose(q);
 return {left:arm(curl,reach),right:arm(curl,reach),rise};
}
// Fold the forearms first, punch up, hold, then lower the elbows before
// releasing the fists. All timing is relative to the same battle clock.
function keeperCheerPose(q){
 const ease=(a,b)=>{const t=clamp((q-a)/(b-a),0,1);return t*t*(3-2*t)};
 const curl=ease(0,.17)-ease(.82,1);
 const reach=ease(.15,.34)-ease(.65,.85);
 const rise=.023*reach-.035*(ease(0,.13)-ease(.13,.26))+.012*(ease(.24,.34)-ease(.34,.45));
 return {curl,reach,rise};
}
// Keep the creator's shirt, cuffs and wraps on the moving limbs.
// Coordinates are in the 160 × 240 back view before hat/hair scaling.
function drawKeeperAction(c,frame,look,q,action){
 const female=look.model==='female',fit=keeperFit(look.hair,look.headwear);
 const pose=keeperPose(action.kind,q),{rise=0,lean=0,bow=0}=pose;
 const shoulder=female?21:26,top=female?56:49,elbow=female?98:94;
 const edge=female?[[17,56],[17,84],[19,93],[23,103],[27,119],[27,145]]:
  [[21,49],[21,82],[24,91],[28,101],[31,117],[29,144]];
 const paint=()=>c.drawImage(frame,-80/fit,234-234/fit,160/fit,240/fit);
 // Clear the resting forearm outline independently of the sleeve cut.
 const bodyEdge=female?[[17,56],[17,83],[15,94],[19,104],[23,115],[27,125],[27,145]]:
  [[21,49],[21,82],[20,94],[22,106],[26,116],[29,124],[29,144]];
 function armPath(s,path=edge){
  c.moveTo(s*80,top);
  for(const [x,y] of path)c.lineTo(s*x,y);
  c.lineTo(s*80,edge.at(-1)[1]);c.closePath();
 }
 c.translate(0,234);c.scale(fit,fit*(1+rise));c.translate(0,-234);
 // Anchor the hips and boots. Only the upper body shifts toward the field.
 const torso=()=>c.transform(1,0,-lean/120,1-bow/120,lean,bow);
 function core(y,h){
  c.save();c.beginPath();c.rect(-80/fit,-32,160/fit,275);
  armPath(-1,bodyEdge);armPath(1,bodyEdge);c.clip('evenodd');
  c.beginPath();c.rect(-100,y,200,h);c.clip();paint();c.restore();
 }
 if(lean||bow){
  core(119,130);torso();core(-40,161);
 }else core(-40,290);
 // Project the forward swing into depth. The sleeve and fist have separate
 // pivots, so the wrist can rise without sweeping through a horizontal T.
 const joint=female?28:35,sy=top+15;
 const clearance=['ringmaster','harlequin','fool','fedora','patrol'].includes(look.headwear)?6:0;
 for(const s of [-1,1]){
  const {curl,reach,spread,tilt}=s<0?pose.left:pose.right;
  const ex=joint+spread+(5+clearance)*curl+7*Math.sin(Math.PI*reach)-(female?2:6)*reach;
  const ey=elbow-(2*(elbow-sy)+(female?5:1))*reach-3*curl;
  const rest=Math.atan2(joint-shoulder,elbow-sy),upper=Math.atan2(ex-shoulder,ey-sy);
  const bend=Math.PI*curl,forward=.33*Math.sin(bend),vertical=Math.cos(bend);
  const forearm=Math.atan2(forward,vertical),forearmLength=Math.hypot(forward,vertical);
  const length=Math.hypot(ex-shoulder,ey-sy)/Math.hypot(joint-shoulder,elbow-sy);
  const angle=forearm+.08*curl-.16*reach+tilt;
  for(const lower of [true,false]){
   c.save();
   if(lower){
    c.translate(s*ex,ey);
    c.rotate(-s*angle);
    c.scale(1,forearmLength);
    c.translate(-s*joint,-elbow);
   }else{
    c.translate(s*shoulder,sy);
    c.rotate(-s*upper);c.scale(1,length);c.rotate(s*rest);c.translate(-s*shoulder,-sy);
   }
   c.beginPath();armPath(s);c.clip();
   c.beginPath();c.rect(-80,lower?elbow:0,160,lower?80:elbow);
   c.moveTo(s*joint+7,elbow);c.arc(s*joint,elbow,7,0,Math.PI*2);c.clip();
   paint();c.restore();
  }
  if(pose.glow){
   const wrist=(female?39:41)*forearmLength;
   c.save();c.translate(s*(ex+Math.sin(angle)*wrist),ey+Math.cos(angle)*wrist);
   c.globalAlpha=pose.glow;c.rotate(s*q*8);c.fillStyle=action.color;c.strokeStyle=action.color;
   c.lineWidth=3;c.beginPath();c.arc(0,0,14,0,Math.PI*2);c.stroke();
   for(let j=0;j<4;j++){c.fillRect(18,-2,5,5);c.rotate(Math.PI/2)}
   c.fillStyle='#fffde0';c.fillRect(-5,-5,10,10);c.restore();
  }
 }
}
function drawStationKeeper(c,now,moving){
 const character=P.profile?.character;
 if(!character||(!stationImage?.naturalWidth&&!animatedStation?.image.naturalWidth&&!(stationAtlas?.naturalWidth&&crestStations[selectedStation()])))return;
 if(stationKeeper?.character!==character){
  const file='turnaround.png';
  let sheet=sampleSheets[file];
  if(!sheet){
   sheet=sampleSheets[file]=new Image();
   sheet.src='assets/profile/'+file;
  }
  if(!sheet.complete)sheet.addEventListener('load',requestBattleDraw,{once:true});
  stationKeeper={character,sheet,look:characterSelection(),frames:new Map()};
 }
 const {sheet,look,frames}=stationKeeper;
 if(!sheet.complete||!sheet.naturalWidth)return;
 const q=keeperAction?(now-keeperAction.at)/keeperAction.duration:-1;
 const acting=moving&&q>=0&&(q<1||phase==='win'||phase==='loss');
 const level=moving&&!acting?Math.round(8*Math.sin(now*2*Math.PI/KEEPER_IDLE_MS)):0;
 let frame=frames.get(level);
 if(!frame){
  frame=document.createElement('canvas');frame.width=160;frame.height=240;
  modelFrame(frame.getContext('2d'),sheet,look.model==='female','idleBack',Math.asin(level/8)/(2*Math.PI),!moving,
   look.hair,look.color,look.shirt,look.dye,look.bottom,look.bottomColor,look.face,look.shoe,look.shoeColor,look.skin,
   look.headwear,look.facewear,look.beard,look.makeup,look.lip);
  frames.set(level,frame);
 }
 const x=battleStation.x+battleStation.w/2,y=battleStation.y+11;
 c.save();c.fillStyle='#100c2377';c.beginPath();c.ellipse(x,y,10,2.5,0,0,Math.PI*2);c.fill();
 // The creator anchors the soles at (80,234) in its 160 × 240 frame.
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(acting){
  c.translate(x,y-47);c.scale(.2,.2);drawKeeperAction(c,frame,look,Math.min(1,q),keeperAction);
 }else c.drawImage(frame,x-16,y-47,32,48);
 c.restore();
}
function sceneGround(c,now){
 const palette=fabledEvent()?['#202b39','#53616c','#d6eaff']:ARENA_PALETTES[area]||ARENA_PALETTES[0],im=readyBattleArena();
 // Resample the high-resolution environment only when rebuilding the static canvas.
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.fillStyle=palette[0];c.fillRect(0,0,BOARD_W,BOARD_H);
 if(im.complete&&im.naturalWidth)c.drawImage(im,0,0,BOARD_W,BOARD_H);
 else {const g=c.createLinearGradient(0,0,0,BOARD_H);g.addColorStop(0,palette[0]);g.addColorStop(1,palette[1]);c.fillStyle=g;c.fillRect(0,0,BOARD_W,BOARD_H);
   for(let i=0;i<260;i++){c.globalAlpha=.10+seededVisual(i+900)*.15;c.fillStyle=i%2?palette[0]:palette[1];let x=seededVisual(i*3)*BOARD_W,y=seededVisual(i*3+1)*BOARD_H;c.fillRect(x,y,2+seededVisual(i*3+2)*9,1+seededVisual(i+33)*3)}c.globalAlpha=1;}
 // Subtle edge vignette, grounding the floor and making health bars readable.
 const shade=c.createRadialGradient(275,225,60,275,225,330);shade.addColorStop(0,'#07101708');shade.addColorStop(.68,'#0810170b');shade.addColorStop(1,'#0610188c');c.fillStyle=shade;c.fillRect(0,0,BOARD_W,BOARD_H);
 if(weather===1){c.fillStyle='#872c3924';c.fillRect(0,0,BOARD_W,BOARD_H)}
 if(weather===3||weather===4){c.fillStyle='#4285ab16';c.fillRect(0,0,BOARD_W,BOARD_H)}
 drawBattleStation(c);
 // Show only faint, open ground guides during formation. No platforms or solid hex fills.
 if(phase==='prep'&&showHuntGrid){
  for(const p of playableCells){const k=depthScale(p.y),r=28*k;
   const friendly=p.r>=4;
   c.fillStyle=friendly?'#093c392e':'#541d2320';
   c.beginPath();for(let j=0;j<6;j++){const a=(j*60-30)*Math.PI/180;c.lineTo(p.x+r*Math.cos(a),p.y+r*.60*Math.sin(a))}c.closePath();c.fill();
   c.lineWidth=friendly?1.4:1.15;
   c.beginPath();for(let j=0;j<6;j++){const a=(j*60-30)*Math.PI/180,b=(j*60+30)*Math.PI/180;const ax=p.x+r*Math.cos(a),ay=p.y+r*.60*Math.sin(a),bx=p.x+r*Math.cos(b),by=p.y+r*.60*Math.sin(b);c.moveTo(ax+(bx-ax)*.18,ay+(by-ay)*.18);c.lineTo(ax+(bx-ax)*.82,ay+(by-ay)*.82)}
   c.save();c.translate(0,1.5*k);c.strokeStyle='#0c0818aa';c.lineWidth=2.4;c.stroke();c.restore();
   c.strokeStyle=friendly?'#aeffdbd6':'#ffb699a6';c.stroke();
   if(p.r>=4){c.fillStyle='#d1fac0b0';c.fillRect(p.x-1.5,p.y-1.5,3,3)}
  }
 }
 c.imageSmoothingEnabled=false;
}
// Reusable glow/haze/soft shadow textures. The static terrain is a separate layer.
const effectTextures=new Map();
function effectTexture(key,stops,wide=false){
 if(effectTextures.has(key))return effectTextures.get(key);
 if(!document.createElement)return null;
 const cv=document.createElement('canvas');cv.width=96;cv.height=96;const c=cv.getContext('2d');
 const g=wide?c.createLinearGradient(0,0,0,96):c.createRadialGradient(48,48,1,48,48,48);
 for(const [at,color] of stops)g.addColorStop(at,color);c.fillStyle=g;c.fillRect(0,0,96,96);effectTextures.set(key,cv);return cv;
}
function glow(c,key,x,y,w,h,color,alpha){
 const tex=effectTexture(key,[[0,color],[.36,color],[1,'#00000000']]);
 c.save();c.globalAlpha=alpha;
 if(tex)c.drawImage(tex,x-w/2,y-h/2,w,h);
 else{c.fillStyle=color;c.beginPath();c.ellipse(x,y,w/2,h/2,0,0,Math.PI*2);c.fill()}
 c.restore();
}
// Each realm has an original translucent foreground prop, anchored in the floor
// or at a distant brazier, with unique wind/hover/flame motion.
const PROP_NAMES=['fern','reeds','shard','blossom','flame','kelp'],propImages=new Map();
const propPath=i=>`assets/arena-props/${PROP_NAMES[i]||PROP_NAMES[0]}.webp`;
const PROP_PLACEMENTS=[
 [{x:4,y:308,h:52,w:36,back:true},{x:532,y:402,h:49,w:52,flip:true},{x:8,y:175,h:26,w:31,back:true}],
 [{x:4,y:308,h:52,w:36,back:true},{x:533,y:395,h:62,w:42,flip:true},{x:14,y:136,h:28,w:19,back:true}],
 [{x:38,y:125,h:42,w:35,back:true},{x:520,y:131,h:38,w:31,back:true,flip:true}],
 [{x:3,y:0,h:72,w:90,back:true,hang:true},{x:548,y:5,h:74,w:88,back:true,hang:true,flip:true}],
 [{x:115,y:89,h:25,w:15,back:true},{x:482,y:89,h:25,w:15,back:true,flip:true}],
 [{x:4,y:308,h:52,w:36,back:true},{x:538,y:420,h:68,w:47,flip:true},{x:10,y:172,h:28,w:25,back:true}]
];
function propImage(i){
 if(!propImages.has(i)){const im=new Image();propImages.set(i,im);im.onload=()=>{if(tab==='Hunt'&&area===i)requestBattleDraw()};im.src=pixelArtUrl(propPath(i))}
 return propImages.get(i);
}
function drawProps(c,now,near){
 const im=propImage(area);if(!im.complete||!im.naturalWidth)return;
 const t=motionReduced()?0:now/1000;
 for(let i=0;i<PROP_PLACEMENTS[area].length;i++){const p=PROP_PLACEMENTS[area][i];if(near===!!p.back)continue;
  const offset=i*1.8,wind=motionReduced()?0:Math.sin(t*(area===5?1.7:1.1)+offset);
  const sway=area===4?wind*.12:area===2?wind*.17:wind*(area===5?.23:.14);
  const hover=area===2&&!motionReduced()?Math.sin(t*1.5+offset)*12:0,flame=area===4&&!motionReduced()?1+.23*Math.sin(t*7+offset)+.09*Math.sin(t*13+offset):1;
  c.save();c.translate(p.x,p.y+hover);c.rotate(sway);c.scale(p.flip?-1:1,flame);
  c.globalAlpha=area===4?.86:area===2?.92:.89;
  const yy=p.hang?0:-p.h;
  if(!motionReduced()&&[0,1,3,5].includes(area)&&im.naturalHeight){
   // A swaying tip bends farther than the rooted end. Bands overlap slightly
   // so the flexible sprite does not show horizontal seams.
   const bands=6,iw=im.naturalWidth,ih=im.naturalHeight;
   for(let n=0;n<bands;n++){const q=n/bands,anchor=p.hang?q:1-q,sy=Math.floor(ih*q),eh=Math.min(ih-sy,Math.ceil(ih/bands)+1),dx=Math.sin(t*2.0+offset+q*1.35)*p.w*.13*anchor*anchor;
    c.drawImage(im,0,sy,iw,eh,-p.w/2+dx,yy+q*p.h,p.w,eh/ih*p.h)}
  }else c.drawImage(im,-p.w/2,yy,p.w,p.h);
  c.restore();
 }
}
function arenaLife(c,now,near){
 if(motionReduced()||near)return;const t=now/1000;
 // Moving patches of light and expanding reflections are visible beyond the edges.
 if(area===0){glow(c,'forestlight',280+Math.sin(t*.52)*64,89,260,190,'#a4d8d090',.30+.12*Math.sin(t*.9));for(let i=0;i<8;i++){const x=35+i*68+Math.sin(t*1.36+i*1.8)*26,y=130+(i%3)*74+Math.sin(t*.92+i)*29;glow(c,'forestfly',x,y,18,18,'#d8ff80dc',.48+.23*Math.sin(t*2.2+i))}}
 if(area===1||area===5){
  c.save();c.strokeStyle=area===1?'#c5e1edb0':'#81f7ffc9';c.lineWidth=1.35;
  for(let i=0;i<8;i++){const age=(t*.42+i*.137)%1,x=i%2?497:51,y=76+i*43;c.globalAlpha=.58*Math.sin(age*Math.PI);c.beginPath();c.ellipse(x,y,9+age*44,4+age*15,0,0,Math.PI*2);c.stroke()}
  c.restore();
  if(area===5){for(let i=0;i<4;i++)glow(c,'caustic',82+i*130+Math.sin(t*.74+i)*52,62+i*57,140,230,'#60e5ff88',.23+.10*Math.sin(t*1.05+i))}
 }
 if(area===2){for(let i=0;i<2;i++){const x=i?510:40,y=98+Math.sin(t*1.5+i)*12;glow(c,'redbeacon',x,y,108,134,'#ff503eb0',.47+.23*Math.sin(t*1.45+i));c.save();c.strokeStyle='#ff8a60b0';c.lineWidth=1.4;c.globalAlpha=.44;const theta=t*1.6+i;c.beginPath();c.ellipse(x,y,20+5*Math.sin(theta),9,theta*.18,0,Math.PI*1.5);c.stroke();c.restore()}}
 if(area===3){glow(c,'shrineMoon',275+Math.sin(t*.34)*40,64,184,132,'#c7d9ff88',.30+.08*Math.sin(t*.5));for(let i=0;i<2;i++)glow(c,'lantern',i?520:28,111,65,91,'#ffc783a8',.52+.13*Math.sin(t*3+i))}
 if(area===4){for(let i=0;i<2;i++){const a=.56+.16*Math.sin(t*4.5+i)+.08*Math.sin(t*9+i*3);glow(c,'brazier',i?482:115,95,134,175,'#ffa644a5',a);glow(c,'flamecore',i?482:115,87+Math.sin(t*6+i)*4,22,48,'#ffdea8ce',a)}}
}
let ambientSeeds=[];
function fabledFog(c,now,near){
 const moving=!motionReduced(),t=moving?now/1000:0,count=Math.max(4,Math.round((near?9:15)*frameQuality.scale));
 const tex=effectTexture('wendigoFog',[[0,'#c9e3ef80'],[.32,'#a9c9e963'],[.68,'#7a9bb63a'],[1,'#526a8100']]);
 const veil=effectTexture('wendigoVeil',[[0,'#b8d2e200'],[.45,'#c4d9ef81'],[.65,'#a5bac956'],[1,'#b8d2e200']],true);
 c.save();c.imageSmoothingEnabled=true;
 if(veil){c.globalAlpha=near?.40:.61;c.drawImage(veil,-120+Math.sin(t*.26)*96,near?265+Math.sin(t*.31)*34:50+Math.sin(t*.22)*21,800,near?100:145);if(!near){c.globalAlpha=.32;c.drawImage(veil,-180+Math.cos(t*.39)*40,155,880,75)}}
 for(let i=0;i<count;i++){
  const seed=i+(near?100:0),a=seededVisual(seed*3),b=seededVisual(seed*3+1),rate=seededVisual(seed*3+2),w=140+rate*185,h=31+rate*47;
  const x=((a*(BOARD_W+340)+t*(near?24+rate*21:11+rate*17))%(BOARD_W+340))-170,y=(near?160:42)+b*(near?250:240)+Math.sin(t*.6+seed)*18;
  c.globalAlpha=(near?.28:.47)*(.65+.35*Math.sin(t*.68+seed)**2);if(tex)c.drawImage(tex,x-w/2,y-h/2,w,h);else{c.fillStyle='#9fb8cf40';c.beginPath();c.ellipse(x,y,w/2,h/2,0,0,Math.PI*2);c.fill()}
 }
 if(moving&&!near){c.globalAlpha=.4;c.fillStyle='#d8e8f5';for(let i=0;i<Math.round(25*frameQuality.scale);i++){const x=(seededVisual(i+330)*BOARD_W+now*.021)%BOARD_W,y=(seededVisual(i+640)*BOARD_H+now*.009)%BOARD_H;c.fillRect(x,y,1.5,1.5)}}
 c.restore();
}
function drawFabledUnitAura(c,u,x,y,k,now,moving){
 const t=moving?now/1000:0,pulse=.5+.5*Math.sin(t*2.1),r=42*k;
 c.save();c.globalAlpha=.6+.18*pulse;c.strokeStyle='#e6b1c4';vfxRing(c,x,y+7,r,.31,2);c.strokeStyle='#9dabc8';vfxRing(c,x,y+7,r+8*k,.37,1.2);
 if(phase==='prep'){for(const p of footprint(u)){const g=cells[p.r*7+p.c];c.strokeStyle='#f4c5d4';vfxRing(c,g.x,g.y+5,23*k,.45,1.6)}}
 for(let i=0;i<6;i++){const a=t*.75+i*Math.PI/3;c.fillStyle=i%2?'#b6cce2':'#f4a8b5';vfxStar(c,x+Math.cos(a)*r,y+Math.sin(a)*14*k-5,2.9*k,a)}
 c.restore();
}
function atmosphere(c,now,near=false){
 if(fabledEvent()){fabledFog(c,now,near);return}
 drawProps(c,now,near);if(motionReduced())return;
 const t=now/1000,palette=ARENA_PALETTES[area]||ARENA_PALETTES[0];
 arenaLife(c,now,near);c.save();
 const max=near?20:40,count=Math.round(max*frameQuality.scale);
 for(let i=0;i<count;i++){
   const n=i+(near?100:0)+area*73,v=ambientSeeds[n]??=([seededVisual(n*3),seededVisual(n*3+1),seededVisual(n*3+2)]);
   const [rx,ry,rate]=v,puff=area===3||area===0,water=area===1||area===5;
   const drift=puff?25+rate*24:area===4?9:water?9:24,wind=Math.sin(t*(water?.8:1.1)+n)*(water?14:24);
   const x=(rx*BOARD_W+wind+(t*drift)%BOARD_W+BOARD_W)%BOARD_W;
   const rise=area===3||area===0?12+rate*25:-(18+rate*31),y=(ry*BOARD_H+(t*rise)%BOARD_H+BOARD_H)%BOARD_H;
   const opacity=(near?.53:.67)*(.62+.38*Math.sin(t*1.6+n)**2),r=(near?2:1.5)+rate*(near?1.7:1.4);
   c.globalAlpha=opacity;c.fillStyle=palette[2];c.strokeStyle=palette[2];c.lineWidth=1;c.beginPath();
   if(water){c.ellipse(x,y,r+.6,r*.88,0,0,Math.PI*2);c.stroke();c.fillStyle='#e4f9ff99';c.fillRect(x-r*.35,y-r*.45,1,1)}
   else if(area===3){c.fillStyle='#ffc6de';c.ellipse(x,y,r*1.7,r*.74,Math.sin(t*1.6+n)*1.4,0,Math.PI*2);c.fill()}
   else if(area===4||area===2){c.fillStyle=area===4?'#ffd286':'#ffa27a';c.ellipse(x,y,r*.8,r*1.2,-.35,0,Math.PI*2);c.fill()}
   else{c.fillStyle=i%3===0?'#d6ff96':'#a9ce70';c.ellipse(x,y,r*1.25,r*.80,Math.sin(t*1.2+n)*1.4,0,Math.PI*2);c.fill()}
 }
 c.globalAlpha=1;
 if(near&&(weather===3||weather===4)){
  c.strokeStyle=weather===4?'#a0cde490':'#bfd5eb75';c.lineWidth=1;c.beginPath();
  for(let i=0;i<Math.round(58*frameQuality.scale);i++){const x=(seededVisual(i+200)*BOARD_W+t*68)%BOARD_W,y=(seededVisual(i+400)*BOARD_H+t*(220+(i%5)*21))%BOARD_H;c.moveTo(x,y);c.lineTo(x-8,y+19+(i%3)*5)}c.stroke();
 }
 if(near&&(weather===2||area===1||area===5)){
  const haze=effectTexture('haze',[[0,'#add4d900'],[.5,'#a8ccdc62'],[1,'#add4d900']],true);
  if(haze){c.globalAlpha=weather===2?.66:.42;c.drawImage(haze,-150+Math.sin(t*.45)*105,235+Math.sin(t*.38)*42,780,112);c.globalAlpha=.31;c.drawImage(haze,-130+Math.cos(t*.32)*80,101+Math.sin(t*.21)*26,740,70)}
 }
 c.restore();
}
// The two middle rows leave a narrow seam between their projected footprints.
// Keep markers on the outside edges, away from the first and last columns.
const boundaryY=(cells[21].y+cells[28].y)/2;
// Leaf, wave, signal stone, shrine gate, sun and abyssal eye.
function drawBoundaryMark(c,accent){
 c.strokeStyle=accent;c.fillStyle=accent;c.lineWidth=1.5;c.lineJoin='round';
 c.beginPath();
 switch(area){
  case 0:c.moveTo(-4,4);c.quadraticCurveTo(-5,-4,4,-5);c.quadraticCurveTo(6,4,-4,4);c.lineTo(1,-1);break;
  case 1:for(const y of [-2,2]){c.moveTo(-6,y);c.bezierCurveTo(-2,y-6,2,y+6,6,y)}break;
  case 2:c.moveTo(-3,5);c.lineTo(-2,-3);c.lineTo(0,-6);c.lineTo(2,-3);c.lineTo(3,5);c.closePath();break;
  case 3:c.moveTo(-6,-4);c.lineTo(6,-4);c.moveTo(-5,-1);c.lineTo(5,-1);for(const x of [-3,3]){c.moveTo(x,-4);c.lineTo(x,5)}break;
  case 4:c.arc(0,0,3,0,Math.PI*2);for(let i=0;i<8;i++){c.moveTo(5,0);c.lineTo(6,0);c.rotate(Math.PI/4)}break;
  default:c.ellipse(0,0,6,3,0,0,Math.PI*2);c.fillRect(-1,-2,2,4);
 }
 c.stroke();
}
function drawHuntBoundary(c,now){
 if(phase!=='prep'||!showHuntGrid)return;
 const y=boundaryY,t=motionReduced()?0:now/1000,accent=ARENA_PALETTES[area][2];
 c.save();c.translate(0,y);
 const shade=c.createLinearGradient(0,-18,0,18);
 shade.addColorStop(0,'#f7906100');shade.addColorStop(.43,'#d762482e');
 shade.addColorStop(.5,'#100d27a0');shade.addColorStop(.57,'#50efc12b');shade.addColorStop(1,'#50efc100');
 c.fillStyle=shade;c.fillRect(0,-18,BOARD_W,36);
 for(const side of [-1,1]){
  c.save();c.translate(side<0?BOARD_W:0,0);c.scale(side,1);
  const glow=c.createLinearGradient(0,0,260,0);
  glow.addColorStop(0,accent);glow.addColorStop(1,accent+'33');
  c.fillStyle=glow;
  for(let x=29;x<270;x+=12)c.fillRect(x,-.7,7,1.4);
  const pulse=(t*.26)%1;
  c.globalAlpha=.85*Math.sin(Math.PI*pulse);c.fillRect(30+pulse*230,-1.4,10,2.8);c.globalAlpha=1;
  c.translate(15,0);c.rotate(Math.PI/4);
  c.fillStyle='#140f24';c.fillRect(-9,-9,18,18);c.strokeStyle=accent;c.lineWidth=1.5;c.strokeRect(-8,-8,16,16);
  c.rotate(-Math.PI/4);c.globalAlpha=.88+.12*Math.cos(3*t);drawBoundaryMark(c,accent);
  c.restore();
 }
 c.restore();
}
function drawFormationTargets(c){
 if(!formationEditable()||!formationPicked)return;
 if(!placementHints)placementHints=playableCells.filter(p=>{
  const plan=formationProposal(p.r,p.c);return plan&&(plan.same||validFormation(plan.list));
 });
 c.save();for(const p of placementHints){
  const occ=formationAt(p.r,p.c),own=occ?.i===selected;
  if(dragPick?.cell===p){c.fillStyle='#fff9b4bb';c.beginPath();c.ellipse(p.x,p.y,27,16,0,0,Math.PI*2);c.fill()}
  const k=depthScale(p.y);c.beginPath();c.ellipse(p.x,p.y+2,22*k,12*k,0,0,Math.PI*2);
  c.fillStyle=own?'#d4b66d55':occ?'#e5b57633':'#70d6a22a';c.fill();
  c.strokeStyle=own?'#ffe29a':occ?'#f2c37e':'#a5f3c0';c.lineWidth=own?2.6:1.6;c.stroke();
  if(!occ&&!groundAt(p)){c.beginPath();c.moveTo(p.x-4,p.y+2);c.lineTo(p.x+4,p.y+2);c.moveTo(p.x,p.y-2);c.lineTo(p.x,p.y+6);c.stroke()}
 }c.restore()
}
function unitShadow(c,u,x,y,k){
 const shadow=effectTexture('contactShadow',[[0,'#02080dbb'],[.55,'#02080d70'],[1,'#02080d00']]);
 c.save();c.translate(x,y);
 if(shadow)c.drawImage(shadow,-25*k,-8*k,50*k,16*k);
 else{c.fillStyle='#02080d55';c.beginPath();c.ellipse(0,0,25*k,8*k,0,0,Math.PI*2);c.fill()}
 if((phase==='prep'&&formationPicked&&!u.team&&u.i===selected)||u.boss){c.strokeStyle=u.boss?'#f3b35b':'#bcecd0';c.lineWidth=1;c.beginPath();c.ellipse(0,0,22*k,6*k,0,0,Math.PI*2);c.stroke()}
 c.restore();
}
let terrainCanvas=null,terrainSource=null,terrainStamp='';const boardLayout={cv:null,width:BOARD_W};
function boardPixels(cv){
 if(boardLayout.cv!==cv){boardLayout.cv=cv;boardLayout.width=cv.getBoundingClientRect().width||BOARD_W}
 const css=boardLayout.width,dpr=Math.max(1,window.devicePixelRatio||1);
 const width=Math.max(320,Math.round(Math.min(4096,css*Math.max(1.5,dpr))));
 return [width,Math.round(width*BOARD_H/BOARD_W)];
}
function cachedGround(cv,now){
 const bg=$('terrain');if(!bg)return false;
 const [w,h]=boardPixels(cv),im=readyBattleArena(),stamp=[area,groundLayoutKey,selectedStation(),!!fabledEvent(),weather,phase==='prep',im.complete&&im.naturalWidth,w,h].join(':');
 // Track the actual source as well as its dimensions: a decoded HD image must
 // replace its lightweight preview even if the browser reports equal widths.
 if(bg===terrainCanvas&&im===terrainSource&&terrainStamp===stamp)return true;
 if(bg.width!==w||bg.height!==h){bg.width=w;bg.height=h}
 const c=bg.getContext('2d');c.setTransform(w/BOARD_W,0,0,h/BOARD_H,0,0);sceneGround(c,now);drawGroundSites(c);
 terrainCanvas=bg;terrainSource=im;terrainStamp=stamp;return true;
}
function smoothGauge(u,now){
 const v=u.visualGauge??={energy:u.energy,last:now};const dt=clamp(now-v.last,0,100),blend=motionReduced()?1:1-Math.exp(-dt/92);v.energy+=(u.energy-v.energy)*blend;v.last=now;return {...visualHealthAt(u,now),energy:v.energy}
}
// A single color-ramp renderer is shared by DOM portraits and battle canvas sprites.
// Recolor real pixels rather than relying on CanvasRenderingContext2D.filter (not reliable on every mobile browser).
const VARIANT_RAMPS={
 albino:[[20,25,32],[174,188,198],[255,250,234]],
 gilded:[[27,15,8],[182,117,23],[255,241,162]],
 spectral:[[13,22,40],[65,151,204],[219,255,255]],
 voidborn:[[14,9,26],[111,57,166],[229,187,255]],
 bloodmoon:[[30,7,14],[176,35,61],[255,185,171]],
 anomaly:[[10,25,28],[37,164,152],[216,255,237]]
};
function recolorVariantPixels(data,o){
 const ramp=VARIANT_RAMPS[variantEffect(o)];if(!ramp)return data;
 for(let i=0;i<data.length;i+=4){if(!data[i+3])continue;const lum=(data[i]*.299+data[i+1]*.587+data[i+2]*.114)/255,mid=lum<.48?0:1,t=mid===0?lum/.48:(lum-.48)/.52;
  for(let ch=0;ch<3;ch++)data[i+ch]=Math.round(ramp[mid][ch]+(ramp[mid+1][ch]-ramp[mid][ch])*t);
 }
 return data;
}
const styledSprites=new Map(),variantPortraitUrls=new Map();
const variantRenderKey=(source,o)=>source+'|'+variantEffect(o)+'|'+(o?.anomaly?'1':'0');
function rememberVariant(map,key,value){if(map.size>=100)map.delete(map.keys().next().value);map.set(key,value);return value}
function variantCanvas(im,o,assetKey,cache=styledSprites,limit=100){
 if(!isRareVariant(o)||!im.complete||!im.naturalWidth||!document.createElement)return im;
 const key=variantRenderKey(assetKey||im.getAttribute?.('src')||im.src,o);if(cache.has(key))return cache.get(key);
 try{
  const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight||im.naturalWidth;const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,cv.width,cv.height);
  const pixels=ctx.getImageData(0,0,cv.width,cv.height);recolorVariantPixels(pixels.data,o);ctx.putImageData(pixels,0,0);if(cache.size>=limit)cache.delete(cache.keys().next().value);cache.set(key,cv);return cv;
 }catch{if(cache.size>=limit)cache.delete(cache.keys().next().value);cache.set(key,im);return im}
}
function paintVariantPortrait(im,variant,anomaly){
 if(im.dataset.variantBaked==='1'||im.dataset.variantBaked==='loading')return;
 const o={variant,anomaly},source=im.getAttribute('src'),key=variantRenderKey(source,o);if(!isRareVariant(o))return;
 try{
  let url=variantPortraitUrls.get(key);if(!url){const cv=variantCanvas(im,o,source);if(cv===im)return;const png=cv.toDataURL('image/png');if(!png.startsWith('data:image/'))return;url=rememberVariant(variantPortraitUrls,key,png);}
  im.dataset.variantBaked='1';im.style.filter='none';im.src=url;
 }catch{im.dataset.variantBaked='fallback'}
}
function portraitVariantAttrs(o){return isRareVariant(o)?` data-variant-render="${variantEffect(o)}" onload="paintVariantPortrait(this,'${variantOf(o)}',${!!o.anomaly})"`:''}
function styledSprite(im,u,path=spritePath(u.i,u.m||0)){return variantCanvas(im,u,path)}
// The small colored ground halo and visible badge identify variants even if pixel readback fails.
function drawVariantAura(c,u,x,y,k,now,moving){
 if(!isRareVariant(u))return;const color=variantAccent(u),t=moving?now/1000+u.i*.47:0,pulse=.6+.4*Math.sin(t*2.3),rad=16*k;
 c.save();c.strokeStyle=color;c.fillStyle=color;c.lineWidth=1.35*k;c.globalAlpha=.60+.18*pulse;c.beginPath();c.ellipse(x,y-1,rad,rad*.37,0,0,Math.PI*2);c.stroke();
 c.globalAlpha=.12+.08*pulse;c.beginPath();c.ellipse(x,y-1,rad+2,rad*.48,0,0,Math.PI*2);c.fill();
 for(let n=0;n<4;n++){const q=t*(variantEffect(u)==='spectral'?.7:1.25)+n*Math.PI/2,xx=x+Math.cos(q)*rad,yy=y-3-Math.sin(q)*rad*.42-((n%2)*3*k);c.globalAlpha=.5+.25*Math.sin(q*2);c.beginPath();c.arc(xx,yy,Math.max(1,1.15*k),0,Math.PI*2);c.fill()}
 if(u.anomaly&&variantOf(u)!=='natural'){c.globalAlpha=.7;c.strokeStyle=CODEX_VARIANT_COLORS.anomaly;c.beginPath();c.ellipse(x,y-1,rad+3,rad*.50,0,0,Math.PI*2);c.stroke()}c.restore();
}
// Compact battle indicators: one coordinate model for paint and touch hit testing.
const relicImages=new Map(),fieldRelicTargets=[];
function relicImage(id){
 if(!relicDef(id))return null;if(!relicImages.has(id)){const im=new Image();im.onload=()=>requestBattleDraw();im.src=pixelArtUrl(relicPath(id));relicImages.set(id,im)}return relicImages.get(id);
}
function unitBarLayout(u,p,lift=0){
 const k=depthScale(p.y),foot=p.y+8*k,bar=(isFabled(u.i)?46:32)*k,badgeWidth=isFabled(u.i)?0:Math.max(12,13*k),badgeHeight=isFabled(u.i)?0:Math.max(9,10*k),gap=isFabled(u.i)?0:2;
 const hasItem=!!relicDef(u.e),variant=isRareVariant(u),iconSize=Math.max(16,18*k),variantLabelText=variant?(variantOf(u)!=='natural'?VARIANTS[variantOf(u)][0]:'Anomaly'):'',variantW=variant?Math.max(35,variantLabelText.length*4.5+7):0;
 const rowW=(hasItem?iconSize:0)+(variant&&hasItem?2:0)+variantW;
 const top=Math.max(hasItem?iconSize+4:variant?15:8,foot-63*k*evolutionScale(u)*(isFabled(u.i)?1.74:1)-7+Math.min(0,lift));
 const barX=clamp(p.x-bar/2,3,BOARD_W-bar-badgeWidth-gap-3),tierX=barX+bar+gap,tierY=top-2;
 const rowX=clamp(p.x-rowW/2,2,BOARD_W-rowW-2);
 return {k,foot,bar,badgeWidth,badgeHeight,top,barX,tierX,tierY,iconSize,iconX:rowX,iconY:top-iconSize-2,variantW,variantX:rowX+(hasItem?iconSize+2:0),variantY:top-(hasItem?(iconSize+9)/2:9)-2,variantLabelText};
}
// Shared drawing geometry: attach indicators to horizontal lunges and raise
// them with the sprite. At the upper board edge, gently limit upward travel
// so neither the HUD nor the canvas border can cut through the head.
function actorHudGeometry(u,p,size,k,bob,shiftX=0,shiftY=0){
 const marker={x:p.x+shiftX,y:p.y};
 const layout=unitBarLayout(u,marker,bob+shiftY);
 const spriteTop=layout.foot+bob+shiftY-size+3*k;
 const clearance=Math.max(8,layout.badgeHeight+1);
 const safeBob=bob+Math.max(0,layout.top+clearance-spriteTop);
 return {marker,layout,bob:safeBob};
}
function drawVariantBadge(c,u,layout){
 if(!isRareVariant(u))return;const {variantX:x,variantY:y,variantW:w,k,variantLabelText:label}=layout,color=variantAccent(u),h=9;
 c.save();c.fillStyle='#101820ee';c.fillRect(x,y,w,h);c.strokeStyle=color;c.lineWidth=.8;c.strokeRect(x,y,w,h);c.fillStyle=color;c.font='bold '+Math.max(7,8*k)+'px "Cryptarium Rune", system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('✦ '+label,x+w/2,y+h/2,w-3);c.restore();
}
function drawFormBadge(c,u,layout){
 if(isFabled(u.i))return;
 const {tierX,tierY,badgeWidth,badgeHeight,k}=layout,color=['#b9ceb9','#b0d9f4','#f9d18a'][formIndex(u)];
 c.save();c.fillStyle='#112025f4';c.fillRect(tierX,tierY,badgeWidth,badgeHeight);c.strokeStyle=color;c.lineWidth=.8;c.strokeRect(tierX,tierY,badgeWidth,badgeHeight);
 c.fillStyle=color;c.font='bold '+Math.max(8,9*k)+'px "Cryptarium Rune", system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(evolutionRoman(u),tierX+badgeWidth/2,tierY+badgeHeight/2+.3,badgeWidth-1);c.restore()
}
function drawRelicBadge(c,u,layout){
 if(!relicDef(u.e))return;const {iconX:x,iconY:y,iconSize:size}=layout,color=relicRarity(u.e).color,im=relicImage(u.e);
 c.save();c.fillStyle='#100916';c.fillRect(x,y,size,size);
 if(im?.complete&&im.naturalWidth)c.drawImage(im,x+1,y+1,size-2,size-2);else{c.fillStyle=color;c.font='bold 12px "Cryptarium Rune", system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('✦',x+size/2,y+size/2);}
 c.strokeStyle=color;c.lineWidth=1.2;c.strokeRect(x,y,size,size);c.restore();
 fieldRelicTargets.push({u,x,y,size});
}
function relicTargetAt(x,y,width,height){
 const scaleX=width/BOARD_W||1,scaleY=height/BOARD_H||1;
 // During combat a 44px touch area is safe. In preparation use the visible icon with modest padding
 // so the enlarged target cannot intercept the adjacent formation markers.
 return fieldRelicTargets.filter(t=>units.includes(t.u)&&t.u.hp>0&&relicDef(t.u.e)).map(t=>{
  const dx=(x-t.x-t.size/2)*scaleX,dy=(y-t.y-t.size/2)*scaleY,rx=phase==='fight'?Math.max(22,t.size*scaleX/2):t.size*scaleX/2+3,ry=phase==='fight'?Math.max(22,t.size*scaleY/2):t.size*scaleY/2+3;
  return {...t,dx,dy,hit:Math.abs(dx)<=rx&&Math.abs(dy)<=ry,distance:dx*dx+dy*dy};
 }).filter(t=>t.hit).sort((a,b)=>a.distance-b.distance)[0]||null;
}
function draw(now=performance.now()){
  let cv=$('board');if(!cv||tab!=='Hunt'||document.hidden)return;
  fieldRelicTargets.length=0;
  // Keep terrain and actors on the same pixel grid, even under load.
  const [w,h]=boardPixels(cv);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const c=cv.getContext('2d');c.setTransform(w/BOARD_W,0,0,h/BOARD_H,0,0);c.clearRect(0,0,BOARD_W,BOARD_H);
  if(!cachedGround(cv,now)){sceneGround(c,now);drawGroundSites(c)}
  drawStationAnimation(c,now);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';atmosphere(c,now);drawHuntBoundary(c,now);drawFormationTargets(c);drawSiteLights(c,now);drawHuntEvent(c,now);
  let moving=!motionReduced();
  if(moving)for(const f of fx)if(f.kind==='signature')drawSignatureFX(c,f,now,true);
  let active=units.filter(u=>u.hp>0||moving&&u.visualDeathAt!=null&&now<u.visualDeathAt+actorDeathSpan(u)).map(u=>({u,p:motionPoint(u,hasActorAnimation(u)&&!u.hp&&u.visualDeathAt!=null?Math.min(now,u.visualDeathAt):now),opacity:u.hp>0?1:actorDeathOpacity(u,now)})).sort((a,b)=>a.p.y-b.p.y);
  hitUnits=active.slice().reverse().map(({u,p})=>({u,p,size:63*depthScale(p.y)*evolutionScale(u)*(isFabled(u.i)?1.74:1)}));
  drawTactics(c,active);
  drawCommand(c,active,now,moving);
  for(const entry of active){
    const {u,p,opacity}=entry;
    c.save();c.globalAlpha=opacity;let x=p.x,y=p.y,kDepth=depthScale(y),formScale=evolutionScale(u)*(isFabled(u.i)?1.74:1),size=63*kDepth*formScale,footY=y+8*kDepth,t=now/1000+u.i*.71,kind=spriteMotion(u.i),bob=0,sx=1,sy=1,shiftX=0,shiftY=0,angle=0;
    let actor=actorPose(u,p,now,moving);
    let actorReady=false;
    if(actor){
     // Keep animating the last decoded view while a turn is in flight.
     if(actorAtlasReady(u,actorAtlas(u,actor.direction))){
      lastActorView.set(u,actor.direction);actorReady=true;
     }else{
      const prior=lastActorView.get(u);
      if(prior&&actorAtlasReady(u,actorAtlases.get(actorAtlasPath(u,prior)))){
       actor={...actor,direction:prior,mirror:prior==='left'};actorReady=true;
      }
     }
    }
    if(moving&&!actorReady){
      if(kind==='floating'){bob=Math.sin(t*2.7)*5.4-2;sy=1+Math.sin(t*2.7)*.035;}
      else if(kind==='winged'){bob=Math.sin(t*4.2)*4.2-1;sx=1+Math.sin(t*4.2)*.095;sy=1-Math.sin(t*4.2)*.046;angle=Math.sin(t*2.1)*.025;}
      else if(kind==='swimming'){bob=Math.sin(t*3)*2.4;shiftX=Math.sin(t*3)*2.6;angle=Math.sin(t*3)*.041;}
      else{sy=1+Math.sin(t*2.5)*.050;sx=1-Math.sin(t*2.5)*.026;}
      if(p.walk){const stride=Math.sin((p.stride||0)*Math.PI*4);bob-=p.walk*(kind==='grounded'?2.8+Math.abs(stride)*2.2:4.0);angle+=Math.sign(p.dx||0)*stride*.035*p.walk;sy+=stride*.015*p.walk}
      const action=currentVisual(u.visualActions,now);
      if(action){const k=clamp((now-action.at)/action.duration,0,1),len=Math.hypot(action.dx,action.dy)||1;
       if(action.signatureId!==null&&action.signatureId!==undefined){const pose=castPose(action,k);shiftX+=pose.lunge*action.dx/len;shiftY+=pose.lunge*action.dy/len+pose.y*kDepth;angle+=Math.sign(action.dx||1)*pose.angle;sx*=pose.sx;sy*=pose.sy;if(pose.alpha)c.globalAlpha*=pose.alpha}
       else{const lunge=k<.20?-2*Math.sin(k/.20*Math.PI):Math.sin((k-.20)/.80*Math.PI)*(action.kind==='cast'?8:D[u.i].range===1?19:9);shiftX+=lunge*action.dx/len;shiftY+=lunge*action.dy/len;angle+=action.dx/len*Math.sin(k*Math.PI)*.08;sy+=Math.sin(k*Math.PI)*.025}}
      const hit=currentImpact(u.visualHits,now);
      if(hit&&hit.kind==='damage'){const k=(now-hit.at)/hit.duration;shiftX+=Math.sin(k*Math.PI*3)*2.8*(1-k)}

    }
    if(actorReady&&moving){
     bob=actorFlightLift(u,actor,now,moving)*kDepth;
     const profile=ACTOR_PROFILES[u.i];
     if(actor.state==='attack'||actor.state==='feast'||(actorPacked(u)&&actor.state===profile.special)){
      const a=currentVisual(u.visualActions,now);if(a){const len=Math.hypot(a.dx,a.dy)||1,lunge=Math.sin(actor.q*Math.PI)*(actor.state==='feast'?12:actor.state===profile.special?profile.castLunge:profile.attackLunge);shiftX=lunge*a.dx/len;shiftY=lunge*a.dy/len}
     }
    }
    if(actorReady){
     const geometry=actorHudGeometry(u,p,size,kDepth,bob,shiftX,shiftY);
     bob=geometry.bob;entry.layout=geometry.layout;entry.marker=geometry.marker;entry.labelLift=Math.max(0,bob+shiftY);
    }else{entry.layout=unitBarLayout(u,p);entry.marker=p}
    unitShadow(c,u,x+shiftX,footY+shiftY,kDepth*formScale);if(isFabled(u.i))drawFabledUnitAura(c,u,x+shiftX,y+shiftY,kDepth,now,moving);drawVariantAura(c,u,x+shiftX,footY+shiftY,kDepth*formScale,now,moving);
    let im=sprite(u.i,u.m||0);
    if(isHybrid(u.i)&&!hybridArtReady(u.i)){const d=D[u.i],other=sprite(d.parents[1],u.m||0);c.save();c.translate(x,footY);c.scale(kDepth*formScale,kDepth*formScale);c.fillStyle='#182b3b';c.strokeStyle='#c7a879';c.lineWidth=1.5;c.beginPath();c.ellipse(0,-26,24,23,0,0,Math.PI*2);c.fill();c.stroke();if(im.complete&&im.naturalWidth){const art=styledSprite(im,u,spritePath(d.parents[0],u.m||0));c.filter=art===im?spriteFilter(u):'none';c.drawImage(art,-21,-48,31,31)}if(other.complete&&other.naturalWidth){const art=styledSprite(other,u,spritePath(d.parents[1],u.m||0));c.filter=art===other?spriteFilter(u):'none';c.drawImage(art,-2,-29,28,28)}c.restore()}
    else if(actorReady){c.save();c.translate(x+shiftX,footY+shiftY+bob);actorFrameImage(c,u,actor,size,kDepth);c.restore()}
    else if(im.complete&&im.naturalWidth){c.save();c.translate(x+shiftX,footY+bob+shiftY);c.rotate(angle);c.scale(sx,sy);const art=styledSprite(im,u);if(art===im)c.filter=spriteFilter(u);if(isFabled(u.i))c.imageSmoothingEnabled=true;c.drawImage(art,-size/2,-size+3*kDepth,size,size);c.restore();}

    const hit=currentImpact(u.visualHits,now);
    if(moving&&hit){const k=(now-hit.at)/hit.duration;c.save();c.globalAlpha=opacity*.65*(1-k);c.strokeStyle=hit.kind==='heal'?'#99f7bf':'#ffb080';c.lineWidth=1.5;c.beginPath();c.arc(x,y-7,9+k*15,0,Math.PI*2);c.stroke();c.restore()}
    drawConditionAura(c,u,entry.marker,entry.layout,now,moving);
    c.restore();
  }
  drawEventCues(c,now);
  drawStationKeeper(c,now,moving);
  paintActorLab(now,moving);
  atmosphere(c,now,true);
  // Effects sit above creatures but never cover their health indicators.
  for(let j=fx.length-1;j>=0;j--){const f=fx[j],k=(now-f.at)/f.duration;if(k>=1){fx.splice(j,1);continue}if(!moving||k<0)continue;if(f.kind==='signature'){drawSignatureFX(c,f,now);continue}
   c.save();c.strokeStyle=f.color;c.fillStyle=f.color;c.globalAlpha=1-k*.35;
   const travel=Math.min(1,k/.81),x=f.x+(f.tx-f.x)*travel,y=f.y+(f.ty-f.y)*travel-Math.sin(travel*Math.PI)*12;
   if(k<.81){c.lineWidth=f.kind==='magic'?2.5:1.7;c.beginPath();c.moveTo(x-(f.tx-f.x)*.12,y-(f.ty-f.y)*.12);c.lineTo(x,y);c.stroke();c.beginPath();c.arc(x,y,f.kind==='magic'?3.5:1.9,0,Math.PI*2);c.fill()}
   else{const q=(k-.81)/.19;c.globalAlpha=1-q;c.lineWidth=1.3;c.beginPath();c.arc(f.tx,f.ty,4+q*(f.kind==='magic'?18:8),0,Math.PI*2);c.stroke()}
   c.restore();
  }
  for(let j=floaters.length-1;j>=0;j--){let f=floaters[j],k=(now-f.at)/f.duration;if(k>=1){floaters.splice(j,1);continue}if(!moving||k<0)continue;c.save();c.globalAlpha=1-k*.85;c.font='13px "Cryptarium Rune", system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#10151c' ;c.strokeText(f.label,f.x,f.y-12*k);c.fillStyle=f.color;c.fillText(f.label,f.x,f.y-12*k);c.restore();}
  for(let {u,p,opacity,layout,marker,labelLift=0} of active){
   if(u.hp<=0&&(!moving||hasActorAnimation(u)&&now>=(u.visualDeathAt??Infinity)+actorDeathSpan(u)*.38))continue;const gauge=smoothGauge(u,now);const {k,foot,top,bar,barX}=layout,x=marker.x,y=p.y;
   drawHealthGauge(c,u,gauge,layout);
   drawFormBadge(c,u,layout);drawVariantBadge(c,u,layout);if(u.hp>0)drawRelicBadge(c,u,layout);drawStatusBadges(c,u,marker,layout,now,moving);
   c.font=Math.max(11,12*k)+'px "Cryptarium Rune", system-ui';c.textAlign='center';c.lineWidth=2.6;c.strokeStyle='#101820';const name=(isFabled(u.i)?'✧ ':isRareVariant(u)?'✦ ':'')+D[u.i].name;
   c.strokeText(name,x,foot+12+labelLift,65);c.fillStyle=isRareVariant(u)?variantAccent(u):'#eee8d8';c.fillText(name,x,foot+12+labelLift,65);

  }
}

// Combat state is ephemeral. All existing persistent creature records still use the same fields.
function combatStats(i,o,team=0,b=false,withWeather=false){
 const d=D[i],base=tacticalStats[i],p=team?[1,1]:personalities[blood(o).trait].slice(1),g=team?[100,100,100,100,100,100]:genomeOf(o),bond=BOND_TIERS[team?0:bondTier(o)],passive=team?null:passiveOf(o);
 const special=team&&isFabled(i)&&fabledEvent(),scale=power(o,i)*(team ? .82 : 1)*(b&&!special?1.65:1)*(team&&endless&&!special?1+P.depth*.12:1)*(team&&!special?(realmEncounter()?.scale||1):1);
 const bonus=relicDef(o.e)?.stats||{};
 const meal=team?{hp:0,atk:0}:nutrition(o);
 return {max:meal.hp+d.hp*scale*(1+(bonus.hpPct||0))*p[0]*g[0]/100*(1+bond.hp)*(passive==='vital'?1.04:1),atk:meal.atk+d.atk*scale*(1+(bonus.atkPct||0))*p[1]*g[1]/100*(withWeather&&originsOf(d).includes(climates[weather][1])?1.15:1)*(1+bond.atk),armor:Math.round(base[0]*g[2]/100)+(passive==='ironhide'?5:0)+(bonus.armor||0)+bond.armor,resist:Math.round(base[1]*g[2]/100)+(passive==='ward'?5:0)+(bonus.resist||0)+bond.resist,as:base[2]*(!team&&o.trait===2?1.08:1)*g[3]/100*(passive==='quickstep'?1.05:1)*(1+(bonus.speedPct||0))*(1+bond.speed),crit:Math.max(0,base[3]+(!team&&o.trait===4?4:0)+Math.round((g[5]-100)*.15)+(passive==='keen'?4:0)+(bonus.crit||0)+bond.crit),dodge:Math.max(0,base[4]+Math.round((g[5]-100)*.15)+(bonus.dodge||0)+bond.dodge),abilityPower:g[4]/100*(1+(bonus.abilityPct||0)),healPower:g[4]/100,lifesteal:0,hex:0,startMana:bond.mana+(passive==='focus'?8:0)};
}
function make(i,r,c,team,b){const o=team?{l:isFabled(i)&&fabledEvent()?fabledEvent().level:realmEncounter()?.level??Math.max(1,Math.ceil((replay?area*4+1:P.stage)/3)),m:0,e:-1,variant:isFabled(i)?'natural':wildVariant(i,r,c)}:P.owned[i];const stats=combatStats(i,o,team,b,true);return {i,r,c,team,...stats,hp:stats.max,energy:stats.startMana,e:o.e,m:isFabled(i)?0:o.m,variant:variantOf(o),anomaly:!!o.anomaly,revived:false,relicTriggered:false,conditions:{},shield:0,shieldUntil:0,tempo:0,minLiving:1,bound:false,boss:!!b,damageDone:0,healingDone:0,casts:0}}
function applyStalkingDread(){for(const u of units.filter(v=>v.hp>0&&isFabled(v.i)))for(const v of units.filter(v=>v.hp>0&&v.team!==u.team)){const old=value(v,'dread');if(old<40)condition(v,'dread',150,Math.min(40,old+4),u)}}
function unitStatsHtml(d,o){const v=combatStats(d.id,o);return `<div class="combat-stat-grid"><span>HP <b>${Math.round(v.max)}</b></span><span>ATK <b>${Math.round(v.atk)}</b></span><span>Armor <b>${v.armor}</b></span><span>Resist <b>${v.resist}</b></span><span title="Actions per combat round">Speed <b>${v.as.toFixed(2)}</b></span><span>Crit <b>${v.crit}%</b></span><span>Dodge <b>${v.dodge}%</b></span><span>Range <b>${d.range}</b></span><span>Ability power <b>${Math.round(v.abilityPower*100)}%</b></span></div><div class="signature"><b>${signatures[d.id][0]} · 100 mana</b><small>${signatures[d.id][1]}</small></div>${isFabled(d.id)?'<div class="fabled-passive"><b>STALKING DREAD</b><small>'+fabledPassive+'</small></div>':''}`}
function relocateStationOccupant(){
 const member=P.team.find(stationCell);
 if(!member)return;
 const others=P.team.filter(f=>f!==member);
 const dest=playableCells.filter(p=>fitsFootprint(member,p.r,p.c,others,4))
  .sort((a,b)=>hexDist(member,a)-hexDist(member,b)||b.r-a.r)[0];
 if(dest){member.r=dest.r;member.c=dest.c}
}
function setup(rollWeather=true){
 command=freshCommand();
 inspected=null;projection=null;placementHints=null;
 keeperAction=null;keeperAlarm=false;
 relocateStationOccupant();
 stopBattleSounds();fieldRelicTargets.length=0;fx.length=0;floaters.length=0;if(fabledEvent()){area=0;replay=true;endless=false;weather=2;units=[...P.team.map(f=>make(f.i,f.r,f.c,0,false)),make(WENDIGO_ID,2,2,1,true)];applySynergies(units);layoutGround();return;}const run=realmActive(),enc=realmEncounter(),field=fieldEncounter();if(run){area=run.region;replay=true;endless=false;}else if(field){area=field.region;replay=true;endless=false;}if(enc)weather=enc.weather;else if(field)weather=field.weather;else if(rollWeather)weather=Math.floor(Math.random()*climates.length);let a=regions[area][1],k=(P.stage-1)%a.length,ids=Array.from({length:Math.min(cap(),a.length)},(_,j)=>a[(k+j)%a.length]);if(enc)ids=enc.ids.slice();else if(field)ids=field.ids.slice();else if(endless)ids=Array.from({length:Math.min(cap(),6)},(_,j)=>(P.depth*7+j*11)%BASE_COUNT);if(!enc&&boss())ids=[regions[area][2],...ids.filter(i=>i!==regions[area][2])].slice(0,cap());units=[...P.team.map(f=>make(f.i,f.r,f.c,0,false)),...ids.map((i,k)=>make(i,1+Math.floor(k/3),1+(k%3)*2,1,boss()&&k===0))];applySynergies(units);layoutGround();if(enc&&run.boon)for(const u of units.filter(u=>!u.team))mana(u,12)}
function status(u,key){const v=u.conditions[key];return v&&round<=v.until?v:null}
function value(u,key){return status(u,key)?.val||0}
function condition(u,key,duration,val=1,source=null){if(!u.hp)return;const old=status(u,key),extra=source?.hex&&['poison','burn','bleed','freeze','fear','curse','slow','mark','shred','healblock'].includes(key)?source.hex:0;let v=Math.max(val,old?.val||0);u.conditions[key]={until:Math.max(round+duration+extra,old?.until||0),val:v,applied:old?.applied??round,source:old&&old.val>val?old.source:source,visibleAt:old?.visibleAt??(visualImpactAt??visualTime())};if(!old)battleSound(key);if(['freeze','curse','fear','mark'].includes(key))u.bound=true}
function shield(u,amount,source=u,duration=3){if(!u.hp)return;u.shield=Math.min(u.max*.5,Math.max(u.shield,amount*source.healPower));u.shieldUntil=Math.max(u.shieldUntil,round+duration);impactVisual(u,'heal');battleSound('block')}
function mana(u,n){u.energy=clamp(u.energy+n,0,100)}
function effectiveAttack(u){return u.atk*(statueBlessing(u)?1.15:1)*(1+value(u,'fury'))*(1-value(u,'fear'))*(u.infernal&&u.hp/u.max<.5?1.10:1)}
function effectiveSpeed(u){return clamp(u.as*(spiritBlessing(u)?1.2:1)*(keeperEffect(u)==='Rally'?1.25:1)*(1+value(u,'haste'))*(1-value(u,'slow')),.4,1.85)}
function floater(u,label,color){if(tab!=='Hunt'||motionReduced())return;const at=visualImpactAt??visualTime(),p=motionPoint(u,at);floaters.push({x:p.x,y:p.y-15,label:String(label),color,at,duration:550});if(floaters.length>48)floaters.shift()}
function hurt(u,n,basic=false,source=null,type='physical',opts={}){
 if(!u.hp||n<=0)return 0;
 if(basic&&!opts.noDodge&&Math.random()*100<clamp(u.dodge+value(u,'dodge'),0,55)){battleSound('dodge');floater(u,'DODGE','#b9d7ea');const echo=relicEffect(u,'dodgeMana');if(echo&&!u.relicTriggered){u.relicTriggered=true;mana(u,echo.amount);relicProc(u,echo)}return 0}
 const stat=type==='magic'?u.resist:u.armor;
 const defense=terrainDefense(u,stat);
 let critical=opts.critical||basic&&source&&Math.random()*100<clamp(source.crit,0,65);
 let damage=n*(type==='true'?1:100/(100+defense))*(critical?1.5:1)*(opts.environment?1:1+value(u,'mark'));
 const beforeHP=u.hp,blocked=Math.min(u.shield,damage);u.shield-=blocked;damage-=blocked;
 const actual=Math.min(u.hp,Math.max(0,damage));u.hp=Math.max(0,u.hp-actual);if(source)source.damageDone+=actual;
 if(actual>0){visualHealthChange(u,beforeHP,u.hp);battleSound(critical?'critical':'damage');mana(u,7);impactVisual(u,'damage');floater(u,(critical?'✦ ':'')+Math.max(1,Math.round(actual)),critical?'#ffe09c':'#ff9f98')}else if(blocked>0){battleSound('block');floater(u,'BLOCK','#b3d6ff')};
 if(u.hp>0){u.minLiving=Math.min(u.minLiving,u.hp/u.max);const ward=relicEffect(u,'lowShield');if(actual>0&&ward&&!u.relicTriggered&&u.hp/u.max<=ward.threshold){u.relicTriggered=true;u.shield=Math.min(u.max*.5,Math.max(u.shield,u.max*ward.amount));u.shieldUntil=Math.max(u.shieldUntil,round+ward.duration);impactVisual(u,'heal');relicProc(u,ward)}}
 if(!u.hp&&u.i===14&&!u.revived){u.revived=true;u.hp=u.max*.35;if(!motionReduced()&&tab==='Hunt'){const hits=u.visualHits??=[];hits.push({kind:'rebirth',at:(visualImpactAt??visualTime())+260/speed,duration:440/speed})}visualHealthChange(u,0,u.hp,(visualImpactAt??visualTime())+100/speed,'heal');battleSound('rebirth');u.shield=0;u.conditions={};u.minLiving=Math.min(u.minLiving,.35);log('Phoenix rises from the ashes');floater(u,'REBIRTH','#ffd36d')}
 if(!u.hp&&!motionReduced()&&tab==='Hunt'){u.visualDeathAt=visualImpactAt??visualTime();if(hasActorAnimation(u))u.visualDeathDuration=780/speed;}
 return actual;
}
function heal(u,n,source=u){if(!u.hp||n<=0||status(u,'healblock'))return 0;const gain=Math.min(u.max-u.hp,n*source.healPower*(1-value(u,'curse')));if(gain>0){const before=u.hp;u.hp+=gain;visualHealthChange(u,before,u.hp,visualImpactAt??visualTime(),'heal');battleSound('heal');source.healingDone+=gain;impactVisual(u,'heal');floater(u,'+'+Math.max(1,Math.round(gain)),'#a0ecb5')}return gain}
function relicProc(u,effect){log(D[u.i].name+' · '+effect.name);floater(u,'✦ '+effect.name,relicRarity(u.e).color)}
function nearby(u,foes,range){return foes.filter(v=>v.hp>0&&dist(u,v)<=range).sort((a,b)=>dist(u,a)-dist(u,b)||a.hp/a.max-b.hp/b.max)}
function lowest(list){return [...list].filter(u=>u.hp>0).sort((a,b)=>a.hp/a.max-b.hp/b.max)}
function free(p,mover=null){return eventRouteCost(mover||{},p)!==Infinity&&fitsFootprint(mover||{},p.r,p.c,units.filter(v=>v.hp>0&&(v!==mover||!isFabled(mover?.i))))}
function move(u,t){
 const dest=approachPath(u,t)[0];if(!dest)return false;
 stepVisual(u,dest.r,dest.c);return true;
}
function approachPath(u,t,roster=units){
 // Stable lowest-cost path. A flooded step costs three, a root is impassable.
 const start=u.r*7+u.c,others=roster.filter(v=>v.hp>0&&v!==u);
 const cost=new Float64Array(cells.length).fill(Infinity),parent=new Int16Array(cells.length),queue=[start];
 cost[start]=0;
 while(queue.length){
  const idx=queue.shift(),p=cells[idx];
  if(idx!==start&&dist({...p,i:u.i},t)<=D[u.i].range){
   const path=[];for(let n=idx;n!==start;n=parent[n])path.push(cells[n]);return path.reverse();
  }
  for(const n of cellNeighbors[idx]){
   if(cost[n]<=cost[idx]+1)continue;
   const dest=cells[n],next=cost[idx]+eventRouteCost(u,dest);
   if(next>=cost[n]||!fitsFootprint(u,dest.r,dest.c,others))continue;
   if(cost[n]!==Infinity)queue.splice(queue.indexOf(n),1);
   parent[n]=idx;cost[n]=next;
   let i=queue.length;while(i&&cost[queue[i-1]]>next)i--;
   queue.splice(i,0,n);
  }
 }
 return [];
}

function castAbility(u,foes,allies){
 const parents=D[u.i].parents;let id=parents?parents[u.casts%2]:u.i;let def=signatures[id],targets=nearby(u,foes,def[2]);if(parents&&def[3]!=='support'&&!targets.length){const alt=parents[1-u.casts%2],next=signatures[alt],near=nearby(u,foes,next[2]);if(next[3]==='support'||near.length){id=alt;def=next;targets=near}}const t=targets[0],weak=lowest(allies),n=effectiveAttack(u)*u.abilityPower;
 if(def[3]!=='support'&&!t)return false;
 // Only consume the interrupt when the special could actually fire.
 if(u.interruptPending){
  u.interruptPending=false;u.energy=0;
  floater(u,'DISRUPTED','#deabff');battleSound('block');
  log(D[u.i].name+' · '+def[0]+' interrupted');return true;
 }
 const hit=(v,m,type=def[3],opts={})=>hurt(v,n*m*terrainDamage(u,false),false,u,type,opts), st=(v,k,d,p=1)=>condition(v,k,d,p,u), dot=(v,k,d,p)=>st(v,k,d,n*p), sh=(v,p)=>shield(v,p,u);
 const recipients=spellRecipients(id,u,targets,weak);combatTargets.set(u,recipients[0]||u);u.energy=0;u.casts++;const action=actVisual(u,recipients[0]||u,'cast',id);queueSpell(id,u,recipients,action);battleSound(SPELL_VFX[id][3]);log(`${D[u.i].name} · ${def[0]}`);
 switch(id){
 case 0: targets.forEach(v=>{hit(v,2);st(v,'freeze',1)});break;
 case 1: hit(t,1.6);st(t,'mark',3,.25);st(u,'dodge',3,15);break;
 case 2:{const v=lowest(targets)[0],dealt=hit(v,2);dot(v,'bleed',3,.27);heal(u,dealt*.75,u);break}
 case 3: (targets.length===1?[t,t]:targets.slice(0,2)).forEach(v=>{hit(v,1.45);st(v,'slow',2,.20)});break;
 case 4:hit(t,2.2);dot(t,'burn',3,.32);st(u,'fury',3,.25);break;
 case 5:hit(t,1.8);targets.forEach(v=>st(v,'fear',3,.25));break;
 case 6:{const v=targets.at(-1),p=cells.filter(p=>free(p,v)&&dist({...p,i:v.i},u)===1).sort((a,b)=>dist(a,v)-dist(b,v))[0];if(p)stepVisual(v,p.r,p.c);hit(v,1.7);st(v,'freeze',1);break}
 case 7:targets.slice(0,3).forEach(v=>{hit(v,1.25);st(v,'fear',3,.25);st(v,'curse',3,.40)});break;
 case 8:heal(u,u.max*.18);sh(u,u.max*.12);hit(t,1.4);break;
 case 9:sh(weak[0],u.max*.20);st(weak[0],'dodge',3,25);break;
 case 10:hit(t,1.7);st(t,'shred',4,18);break;
 case 11:targets.slice(0,3).forEach(v=>{hit(v,1.9);st(v,'healblock',2)});break;
 case 12:{const f=.40*(1-u.hp/u.max);heal(u,u.max*.18);st(u,'fury',4,f);hit(t,1.2);dot(t,'poison',3,.30);break}
 case 13:targets.slice(0,3).forEach(v=>{hit(v,1.55);st(v,'freeze',1);st(v,'slow',3,.25)});break;
 case 14:heal(weak[0],n*2.1,u);if(t&&dist(u,t)<=4)dot(t,'burn',3,.45);break;
 case 15:{const v=lowest(targets)[0],p=cells.filter(p=>free(p,u)&&dist({...p,i:u.i},v)===1).sort((a,b)=>dist(a,u)-dist(b,u))[0];if(p)stepVisual(u,p.r,p.c);hit(v,2.25);dot(v,'bleed',3,.28);break}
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
 case WENDIGO_ID:{let dealt=0;targets.slice(0,2).forEach(v=>{dealt+=hit(v,1.8);st(v,'fear',3,.25)});heal(u,dealt*.25);break}
 }
 const echo=relicEffect(u,'castRefund');if(echo&&!u.relicTriggered){u.relicTriggered=true;mana(u,echo.amount);relicProc(u,echo)}
 return true;
}
function beginRound(u){if(!u.hp)return;visualImpactAt=null;if(round>u.shieldUntil)u.shield=0;for(const k of Object.keys(u.conditions)){const v=u.conditions[k];if(round>v.until){delete u.conditions[k];continue}if(u.hp&&['poison','burn','bleed'].includes(k)&&round>v.applied){battleSound(k);hurt(u,v.val,false,v.source,k==='bleed'?'physical':'magic')}}
 terrainRound(u);
 const regen=relicEffect(u,'regen');if(u.hp&&regen)heal(u,u.max*regen.amount);if(u.hp)realmBossPulse(u);visualImpactAt=null;}
function tick(){if(phase!=='fight')return;round++;
 command.charge=Math.min(100,command.charge+20);
 command.notice='';
 const at=performance.now(),interval=650/speed;visualAt=at;visualDuration=interval*.76;visualImpactAt=null;applyStalkingDread();for(const u of units)beginRound(u);
 beginHuntEvent(at);
 // Alternate initiative exactly as before; only presentation is staggered within the round.
 const ordered=[0,1].map(side=>units.filter(u=>u.team===side).sort((a,b)=>effectiveSpeed(b)-effectiveSpeed(a)));
 const order=[];for(let k=0;k<Math.max(...ordered.map(a=>a.length));k++){for(const side of round%2?[0,1]:[1,0])if(ordered[side][k])order.push(ordered[side][k])}
 for(let n=0;n<order.length;n++){const u=order[n];if(!u.hp||status(u,'freeze'))continue;
  u.tempo=Math.min(2,u.tempo+effectiveSpeed(u));const steps=Math.floor(u.tempo),delay=interval*.12*n/Math.max(1,order.length-1),duration=interval*(steps>1?.39:.79);let step=0;
  while(u.tempo>=1&&u.hp){u.tempo-=1;visualAt=at+delay+step++*duration;visualDuration=duration;visualImpactAt=null;
   const foes=units.filter(v=>v.hp>0&&v.team!==u.team).sort((a,b)=>dist(u,a)-dist(u,b)),allies=units.filter(v=>v.hp>0&&v.team===u.team);if(!foes.length)break;let t=openingTarget(u,foes);combatTargets.set(u,t);if(u.energy>=100&&castAbility(u,foes,allies))continue;
   if(dist(u,t)<=D[u.i].range){actVisual(u,t,'attack');const type=['Mystic','Hexer','Harbinger'].includes(D[u.i].role)?'magic':'physical',dealt=hurt(t,effectiveAttack(u)*terrainDamage(u,true)*(1+(relicEffect(u,'basicPower')?.amount||0)),true,u,type);mana(u,24+(relicEffect(u,'attackMana')?.amount||0));if(u.lifesteal)heal(u,dealt*u.lifesteal)}else move(u,t);
  }
 }
 markAbyss();checkKeeperAlarm();
 visualAt=visualImpactAt=null;visualDuration=0;requestBattleDraw();updateCombatHud();let a=units.some(u=>!u.team&&u.hp),b=units.some(u=>u.team&&u.hp);if(!a||!b||round>=150)finish(a&&!b);
}

function start(){if($('board')?.huntLoad)return;if(P.pending||phase==='fight'||!P.team.length||P.team.some(f=>!deployable(P.owned[f.i])))return;if(phase==='loss'){reset();return}if(fabledEvent()?.intro)return;if(!validFormation()){formationReject('Check formation capacity and occupied hexes before beginning.');return}if(!replay&&!endless&&!realmActive()&&!fieldEncounter()&&!fabledEvent())markCampaignStarted();if(!fabledEvent()&&!ACTOR_PREVIEW&&maybeStartFabled())return;actorPreviewActive=false;delete P.defeatReport;stopCreatureCry();unlockBattleSound();inspected=focusUnit();command=freshCommand();phase='fight';round=0;logs=[];for(const u of units)u.tempo=0.5;timer=setInterval(tick,650/speed);render();keeperReaction('command');if(huntWide)view.scrollTop=0;else $('hunt-field')?.scrollIntoView?.({block:'start'})}
function retimeVisuals(previous,next){const now=performance.now(),ratio=previous/next;encounterEvent.at=now+(encounterEvent.at-now)*ratio;for(const u of units){for(const list of [u.visualMoves,u.visualActions,u.visualHits,u.visualHealth])if(list)for(const e of list){e.at=now+(e.at-now)*ratio;e.duration*=ratio}if(u.visualDeathAt!=null)u.visualDeathAt=now+(u.visualDeathAt-now)*ratio;if(u.visualDeathDuration!=null)u.visualDeathDuration*=ratio;for(const turn of u.visualTurns||[])turn.at=now+(turn.at-now)*ratio;for(const v of Object.values(u.conditions))if(v.visibleAt>now)v.visibleAt=now+(v.visibleAt-now)*ratio}stopBattleSounds();for(const e of [...fx,...floaters]){e.at=now+(e.at-now)*ratio;e.duration*=ratio}}
function faster(){
 const previous=speed;speed=speed%3+1;
 if(phase==='fight'){retimeVisuals(previous,speed);clearInterval(timer);timer=setInterval(tick,650/speed)}
 const b=$('battle-speed');if(b)b.textContent=speed+'×';updateCombatHud();
}
function reset(){if(P.pending||phase==='fight')return;phase='prep';delete P.defeatReport;round=0;logs=[];setup();render()}
function captureInfo(u){return {weakness:u.minLiving<=.20?15:u.minLiving<=.40?10:0,condition:u.bound?5:0}}
// If a hunt contains duplicates, keep the rarest encountered phenotype and its own odds together.
const VARIANT_RANK=['natural','albino','gilded','spectral','voidborn','bloodmoon'];
function captureCandidates(enemies){const candidates=new Map();for(const u of enemies){const old=candidates.get(u.i),rank=VARIANT_RANK.indexOf(variantOf(u)),prior=old?VARIANT_RANK.indexOf(variantOf(old)):-1,info=captureInfo(u),oldInfo=old?captureInfo(old):null;if(!old||rank>prior||rank===prior&&info.weakness+info.condition>oldInfo.weakness+oldInfo.condition)candidates.set(u.i,u)}return [...candidates.values()]}

function realmHuntReward(enc){return Math.round(enc.reward*.60)}
function realmCompletionBonus(region,first){return 70+region*15+(first?45:0)}
function huntRewards(enc){if(fabledEvent())return {base:180,endlessBonus:0,xp:75,bond:2,shards:1+(P.daily.wins>0&&P.daily.wins<=15&&P.daily.wins%5===0?1:0)};const campaign=!enc&&!endless&&!replay;return {base:enc?realmHuntReward(enc):endless?30+Math.min(P.depth,30)*2:replay?28+3*(area*4+1):40+4*P.stage+(boss()?50:0),endlessBonus:endless?Math.min(60,P.depth*4):0,xp:enc?(boss()?55:50):endless?40:replay?30:boss()?60:50,bond:replay&&!enc&&!endless?1:2,shards:(P.daily.wins>0&&P.daily.wins<=15&&P.daily.wins%5===0?1:0)+(campaign&&boss()?1:0)+(endless&&P.depth>P.bestDepth&&P.depth%5===0?1:0)}}
function battleSnapshot(win,base=0,endlessBonus=0,growth=[]){
 const enc=realmEncounter(),run=realmActive(),allies=units.filter(u=>!u.team),enemies=units.filter(u=>u.team),record=realmRecord(area);
 const unitSummary=u=>({i:u.i,...(relicDef(u.e)?{e:u.e}:{}),m:isFabled(u.i)?0:formIndex(u),variant:variantOf(u),anomaly:!!u.anomaly,survived:u.hp>0,hp:Math.max(0,Math.ceil(u.hp)),max:Math.ceil(u.max),damage:Math.round(u.damageDone||0),healing:Math.round(u.healingDone||0),casts:u.casts||0});
 const realmBonus=win&&!fabledEvent()&&enc?.kind==='boss'?realmCompletionBonus(area,!record.crest):0;
 return {win,area,stage:P.stage,...(fabledEvent()?{fabled:true}:{}),depth:endless?P.depth:null,replay,endless,weather,round,title:fabledEvent()?'The Eternal Hunger':enc?.title||(fieldEncounter()?(fieldEncounter().kind==='track'?'Trail of '+D[fieldEncounter().target].name:FIELD_PHENOMENA[area].name):endless?'Endless depth '+P.depth:regions[area][0]),mode:fabledEvent()?'Fabled encounter':run?'Expedition · Leg '+(run.step+1)+'/3':fieldEncounter()?(fieldEncounter().kind==='track'?'Tracked hunt':'Rare phenomenon'):endless?'Endless expedition':replay?'Classic hunt':'Campaign · Stage '+P.stage,boss:boss(),base,endlessBonus,total:base+endlessBonus,realmBonus,realmShardBonus:realmBonus&&!record.crest?2:0,allies:allies.map(unitSummary),enemies:enemies.map(unitSummary),growth,reason:win?'':round>=150&&allies.some(u=>u.hp>0)&&enemies.some(u=>u.hp>0)?'The battle reached its round limit.':'Your formation could not overcome this encounter.'}
}
function finish(win){
 clearInterval(timer);if(phase!=='fight')return;phase=win?'win':'loss';
 if(win){
  keeperReaction('victory');
  daily();P.wins++;P.daily.wins++;const enc=realmEncounter(),run=realmActive(),reward=huntRewards(enc);
  const report=battleSnapshot(true,reward.base,reward.endlessBonus,[]);report.xp=reward.xp;report.bond=reward.bond;report.shards=reward.shards;P.money+=report.total;awardShards(reward.shards);
  P.team.forEach(f=>{const o=P.owned[f.i],from=o.l,bond=bondOf(o);xp(f.i,reward.xp);gainBond(o,reward.bond);report.growth.push({i:f.i,before:from,after:o.l,xp:reward.xp,bond:bondOf(o)-bond})});
  if(endless&&!fabledEvent()){P.bestDepth=Math.max(P.bestDepth,P.depth);P.depth++}
  const enemies=captureCandidates(units.filter(u=>u.team));
  const fieldProgress=fieldVictoryRecord(report,enemies);if(fieldProgress)report.fieldProgress=fieldProgress;
  const foodDrop=grantBattleFood(enemies.map(u=>u.i),report,enc);if(foodDrop)report.foodDrop=foodDrop;
  P.pending={ids:enemies.map(u=>u.i),replay,area,result:null,capture:Object.fromEntries(enemies.map(u=>[u.i,captureInfo(u)])),variants:Object.fromEntries(enemies.map(u=>[u.i,variantOf(u)])),report,...(fabledEvent()?{fabled:true}:enc&&run?{realmRun:run.id,realmStep:run.step}:fieldEncounter()?{fieldId:fieldEncounter().id}:{})};delete P.defeatReport;choice=P.pending.ids[0];seal=0;
 }else{keeperReaction('defeat');P.defeatReport=battleSnapshot(false)}
 save();showBattleResult()
}
function resultAchievementLink(){const n=readyAchievements().length;return n?`<button class="result-achievement-link" onclick="go('Achievements')">♜ Achievements · ${n} reward${n===1?'':'s'} ready</button>`:''}
function resultCombatRecap(report){
 if(!report||!report.allies||!report.enemies)return '';
 const list=(title,side)=>`<div class="result-team"><h4>${title}</h4>${side.map(u=>`<div class="result-unit"><div class="result-unit-art">${portrait(u.i,u)}</div><div><b>${D[u.i].name} ${isFabled(u.i)?'':`<span class="form-tier tier-${u.m}">${evolutionRoman(u)}</span>`}${isRareVariant(u)?` <span class="recap-variant" style="--variant-color:${variantAccent(u)}">✦ ${variantLabel(u)}</span>`:''}</b><small>${u.survived?u.hp+'/'+u.max+' HP':'Defeated'} · ${u.damage} damage · ${u.healing} healing</small><small>${u.casts} ability cast${u.casts===1?'':'s'}</small>${relicDef(u.e)?`<span class="recap-relic">${relicIcon(u.e)}${relicDef(u.e).name}</span>`:''}</div></div>`).join('')}</div>`;
 return `<details class="panel result-recap"><summary>Battle recap · ${report.round} round${report.round===1?'':'s'}</summary><div class="result-teams">${list('Your formation',report.allies)}${list('Wild creatures',report.enemies)}</div></details>`
}
function victoryPanel(p){
 const r=p.report,region=r?.area??p.area??current(),title=p.fabled?'Fabled victory':p.realmRun?'Expedition victory':p.fieldId?'Field hunt victory':'Victory',alive=r?.allies?.filter(u=>u.survived).length??0,levels=r?.growth?.filter(u=>u.after>u.before)||[];
 return `<section class="result-hero victory-result" style="--result-art:url('${biomePath(region)}')"><div class="result-header"><span class="result-emblem" aria-hidden="true">♛</span><div><small>${r?safe(r.mode):regions[region][0]}</small><h2>${title}</h2><p>${r?safe(r.title)+' · '+r.round+' rounds':regions[region][0]+' · Hunt completed'}</p></div></div>${r?`<div class="result-metrics"><div><small>Essence earned</small><strong>◈ +${r.total}</strong></div><div><small>XP / creature</small><strong>+${r.xp??r.growth?.[0]?.xp??70}</strong></div><div><small>Survivors</small><strong>${alive}/${r.allies.length}</strong></div></div><div class="result-rewards"><span>Battle reward · ◈${r.base}</span>${r.endlessBonus?`<span>Endless bonus · ◈${r.endlessBonus}</span>`:''}<span>Bond · up to +${r.bond??5} per deployed creature</span>${r.shards?'<span class="shard-reward">✦ +'+r.shards+' Soulshards</span>':''}${r.realmBonus?`<span>Realm completion · +${r.realmBonus} Essence${r.realmShardBonus?' + ✦'+r.realmShardBonus+' Soulshards':''} after resolving capture</span>`:''}</div>${levels.length?`<div class="result-levelups">${levels.map(u=>`<span>↑ ${D[u.i].name} · Lv.${u.before} → ${u.after}</span>`).join('')}</div>`:''}`:'<p class="result-legacy">Your battle rewards were already applied.</p>'}</section>${campaignOutfitReceipt(p)}${foodRewardReceipt(r)}${fieldVictoryReceipt(r)}${resultAchievementLink()}`
}
function defeatPanel(report){
 const r=report,region=r?.area??area,alive=r?.allies?.filter(u=>u.survived).length??0,defeated=r?.enemies?.filter(u=>!u.survived).length??0;
 return `<section class="result-hero defeat-result" style="--result-art:url('${biomePath(region)}')"><div class="result-header"><span class="result-emblem" aria-hidden="true">⚔</span><div><small>${r?safe(r.mode):regions[region][0]}</small><h2>Defeat</h2><p>${r?safe(r.title)+' · '+r.round+' rounds':'Hunt failed'}</p></div></div><p class="result-reason">${safe(r?.reason||'Your formation could not overcome this encounter.')}</p>${r?`<div class="result-metrics"><div><small>Essence earned</small><strong>◈ 0</strong></div><div><small>Survivors</small><strong>${alive}/${r.allies.length}</strong></div><div><small>Enemies defeated</small><strong>${defeated}/${r.enemies.length}</strong></div></div>`:''}<p class="result-safe">${r?.fabled?'The Wendigo retreats into the fog. You can train and retry this same rare encounter, or leave it and resume your original hunt.':'Your collected creatures, Essence and progress are safe. Adjust your formation or train your creatures before trying again.'}</p></section><div class="result-actions"><button class="primary" onclick="reset()">${r?.fabled?'Retry rare encounter':'Adjust formation &amp; retry'}</button><button onclick="go('Bestiary')">Train creatures</button><button onclick="go('Home')">Return home</button>${r?.fabled?'<button onclick="leaveFabledEncounter()">Leave encounter</button>':''}</div>${resultAchievementLink()}${resultCombatRecap(r)}`
}

function showBattleResult(){
 // Persist the result immediately, but let the last visible animation resolve
 // before moving to capture/retry. Navigating away or reduced motion skips it.
 const board=$('board');if(tab!=='Hunt'||!board||document.hidden||motionReduced()||typeof setTimeout!=='function'){render();if(tab==='Hunt')window.scrollTo?.({top:0,behavior:'instant'});return}
 const now=performance.now(),resultPhase=phase,pending=P.pending;
 let end=now+180;
 for(const u of units){for(const list of [u.visualMoves,u.visualActions,u.visualHits])if(list?.length){const last=list.at(-1);end=Math.max(end,last.at+last.duration)}if(u.visualDeathAt!=null)end=Math.max(end,u.visualDeathAt+actorDeathSpan(u))}
 for(const f of fx)end=Math.max(end,f.at+f.duration);for(const u of units)for(const e of u.visualHealth||[])end=Math.max(end,e.at+e.duration);const settle=clamp(end-now,180,units.some(u=>hasActorAnimation(u)&&u.visualDeathAt!=null)?1550:1100);
 const wait=keeperAction?Math.max(settle,keeperAction.at+keeperAction.duration-now):settle;updateCombatHud();ensureAnimation();
 setTimeout(()=>{if(tab==='Hunt'&&phase===resultPhase&&P.pending===pending&&$('board')===board){render();window.scrollTo?.({top:0,behavior:'instant'})}},wait);
}


function updateCombatHud(){
 if(tab!=='Hunt')return;
 updateInspection();
 updateCommand();updateForecast();
 const readout=$('hunt-readout');
 if(readout){
  const html=huntReadout();
  if(readout._markup!==html){readout.innerHTML=html;readout._markup=html}
 }
 const label=$('battle-round');
 if(label)label.textContent=phase==='fight'?'Round '+round:phase==='prep'?teamSlots()+'/'+cap()+' deployed':phase==='win'?'Victory':'Defeat';
 const logEl=$('log'),logText=logs.join(' · ');if(logEl&&logEl.textContent!==logText)logEl.textContent=logText;
 const bossMeter=$(fabledEvent()?'fabled-boss-hp':'realm-boss-hp');if(bossMeter&&(fabledEvent()||realmEncounter()?.kind==='boss')){const b=units.find(u=>u.team&&u.boss);if(b){const text=`${D[b.i].name} · ${Math.ceil(b.hp)}/${Math.ceil(b.max)} HP`,width=Math.max(0,Math.min(100,b.hp/b.max*100))+'%';if(bossMeter.querySelector?.('span')&&bossMeter.querySelector('i')){bossMeter.querySelector('span').textContent=text;bossMeter.querySelector('i').style.width=width}else bossMeter.innerHTML=`<span>${text}</span><div><i style="width:${width}"></i></div>`}}
 const el=$('combat-hud');if(!el)return;
 const group=[...units.filter(u=>u.team===0),...units.filter(u=>u.team===1)];
 const statuses=u=>STATUS_ORDER.filter(k=>k==='shield'?u.shield>0:status(u,k));
 const statusHtml=u=>u.hp>0?(eventEffect(u)?'<span style="--status:'+encounterEvent.config.color+'">'+eventEffect(u)+'</span>':'')+(groundAt(u)?'<span style="--status:'+groundTypes[groundAt(u)].color+'">'+groundTypes[groundAt(u)].name+'</span>':'')+(keeperEffect(u)?'<span style="--status:'+keeperSkills[command.id].color+'">'+keeperEffect(u)+'</span>':'')+statuses(u).map(k=>`<span style="--status:${STATUS_COLOR(k)}" title="${statusDisplay(k)}">${statusGlyph(k)} ${statusDisplay(k)}${k==='dread'?' −'+value(u,k)+' DEF/RES':''}</span>`).join(''):'';
 const hpText=u=>u.hp>0?Math.ceil(u.hp)+'/'+Math.ceil(u.max)+' HP':'Defeated';
 const unitText=u=>u.hp>0?`Mana ${Math.floor(u.energy)}/100${u.shield>0?' · Shield '+Math.ceil(u.shield):''}`:`${Math.round(u.damageDone)} DMG · ${u.casts} casts`;
 const hpWidth=u=>100*clamp(u.hp/u.max,0,1)+'%';
 if(el._units!==units||!el.querySelectorAll){
  el.innerHTML=[0,1].map(side=>`<div class="combat-side"><h4>${side?'Wild creatures':'Your formation'}</h4>${units.filter(u=>u.team===side).map(u=>`<div class="combat-unit ${u.hp<=0?'defeated':''}"><div class="combat-unit-top"><b><button class="unit-name" onclick="chooseStatusUnit(${units.indexOf(u)})">${D[u.i].name}</button> ${isFabled(u.i)?'':`<span class="form-tier tier-${formIndex(u)}" aria-label="Evolution tier ${evolutionRoman(u)}">${evolutionRoman(u)}</span>`}${isRareVariant(u)?` <span class="combat-variant" style="--variant-color:${variantAccent(u)}">✦ ${variantLabel(u)}</span>`:''}</b><span class="combat-hp">${hpText(u)}</span></div>${relicDef(u.e)?`<button class="combat-relic-btn" style="--relic-rarity:${relicRarity(u.e).color}" aria-label="Inspect ${relicDef(u.e).name} on ${D[u.i].name}" onclick="inspectBattleRelic(${units.indexOf(u)})">${relicIcon(u.e)}<span>${relicDef(u.e).name}</span></button>`:''}<div class="battle-bars"><i style="width:${hpWidth(u)}"></i></div><div class="battle-bars mana"><i style="width:${u.energy}%"></i></div><small>${unitText(u)}</small><div class="status-chips">${statusHtml(u)}</div></div>`).join('')}</div>`).join('');
  el._units=units;el._refs=el.querySelectorAll?[...el.querySelectorAll('.combat-unit')].map(node=>({node,hp:node.querySelector('.combat-hp'),bar:node.querySelector('.battle-bars i'),mana:node.querySelector('.mana i'),text:node.querySelector('small'),status:node.querySelector('.status-chips'),lastStatus:null})):null;
 }
 if(el._refs)group.forEach((u,i)=>{const ref=el._refs[i];if(!ref)return;ref.node.classList.toggle('defeated',u.hp<=0);const hp=hpText(u),info=unitText(u),width=hpWidth(u),mana=u.energy+'%',status=statusHtml(u);if(ref.hp.textContent!==hp)ref.hp.textContent=hp;if(ref.text.textContent!==info)ref.text.textContent=info;if(ref.bar.style.width!==width)ref.bar.style.width=width;if(ref.mana.style.width!==mana)ref.mana.style.width=mana;if(ref.lastStatus!==status){ref.status.innerHTML=status;ref.lastStatus=status}});
}

// Each board owns its load. A late decode from another route cannot unlock this one.
const decodedHuntArt=new WeakSet(),huntDecodes=new WeakMap();
function decodeHuntArt(im){
 if(decodedHuntArt.has(im))return Promise.resolve(true);
 if(huntDecodes.has(im))return huntDecodes.get(im);
 const src=im.src;
 const pending=im.decode?im.decode():im.complete?Promise.resolve():new Promise((resolve,reject)=>{
  im.addEventListener('load',resolve,{once:true});
  im.addEventListener('error',reject,{once:true});
 });
 const result=pending.catch(()=>{}).then(()=>{
  huntDecodes.delete(im);
  if(im.src!==src)return decodeHuntArt(im); // portrait switched to its base form
  if(!im.complete||!im.naturalWidth)return false;
  decodedHuntArt.add(im);
  return true;
 });
 huntDecodes.set(im,result);
 return result;
}
function huntAssets(){
 const arena=readyBattleArena(),rare=!!fabledEvent();
 const terrain=rare?[arena]:[arenaImage(area),arenaPreviews.get(area)];
 const assets=new Set(terrain),required=[];
 assets.add(huntEventArt());
 if(!rare)assets.add(propImage(area));
 for(const u of units){
  const m=formIndex(u),portrait=sprite(u.i,m);
  assets.add(portrait);
  const icon=relicImage(u.e);if(icon)assets.add(icon);
  let sheet=null;
  if(hasActorAnimation(u)){
   const demo=ACTOR_PREVIEW&&actorPreviewActive&&phase==='prep'&&!u.team&&u.i===actorPreviewSpecies;
   sheet=actorAtlas(u,demo?actorPreviewState.direction:u.visualFacing??(u.team?'front':'back'));
   assets.add(sheet);
  }
  required.push(()=>decodedHuntArt.has(portrait)||actorAtlasReady(u,sheet));
  if(isHybrid(u.i)&&!hybridArtReady(u.i)){
   const other=sprite(D[u.i].parents[1],m);assets.add(other);
   required.push(()=>decodedHuntArt.has(other));
  }
 }
 return {assets,ready:()=>terrain.some(im=>decodedHuntArt.has(im))&&required.every(check=>check())};
}
function retryHuntArt(board){
 if(board!==$('board')||tab!=='Hunt')return;
 const stale=im=>im&&!decodedHuntArt.has(im);
 for(const key of Object.keys(portraits))if(stale(portraits[key]))delete portraits[key];
 for(const cache of [actorAtlases,propImages,relicImages])for(const [k,im] of cache)if(stale(im))cache.delete(k);
 if(stale(eventAtlas))eventAtlas=null;
 if(stale(wendigoArenaImage))wendigoArenaImage=null;
 if(stale(arenaImages.get(area))||stale(arenaPreviews.get(area))){arenaImages.delete(area);arenaPreviews.delete(area)}
 render();
}
function prepareHunt(){
 huntSizeObserver?.disconnect();if($('board'))huntSizeObserver?.observe($('board'));
 const board=$('board'),begin=$('begin-hunt');
 if(!board?.parentElement||phase!=='prep'){
  readyBattleArena();units.forEach(u=>sprite(u.i,formIndex(u)));units.forEach(preloadActor);restartMotion();return;
 }
 const {assets,ready}=huntAssets();
 const pending=[...assets].filter(im=>!decodedHuntArt.has(im));
 if(!pending.length&&!board.huntLoad){restartMotion();return}
 stopAnimation();
 const panel=board.huntLoad??document.createElement('div');
 board.huntLoad=panel;
 const token=panel.token={};
 const current=()=>tab==='Hunt'&&board===$('board')&&panel.token===token;
 panel.className='hunt-loading';
 panel.innerHTML='<i class="loading-tome" aria-hidden="true"></i><strong role="status">Preparing the hunt…</strong><progress aria-label="Battle artwork"></progress><button type="button" hidden>Retry</button>';
 board.parentElement.append(panel);
 begin.disabled=true;
 const meter=panel.querySelector('progress'),retry=panel.querySelector('button'),label=panel.querySelector('strong');
 meter.max=assets.size;meter.value=assets.size-pending.length;
 const reportProgress=()=>{label.textContent='Preparing the hunt · '+Math.round(100*meter.value/meter.max)+'%'};
 reportProgress();
 retry.onclick=()=>retryHuntArt(board);
 const timeout=setTimeout(()=>{if(current()){label.textContent='Still loading battle art…';retry.hidden=false}},10000);
 Promise.all(pending.map(im=>decodeHuntArt(im).then(()=>{if(current()){meter.value++;if(retry.hidden)reportProgress()}}))).then(()=>{
  clearTimeout(timeout);
  if(!current())return;
  if(!ready()){label.textContent='Battle art unavailable';retry.hidden=false;return}
  // Paint under the cover and remove it in the same frame.
  finishBook(panel,()=>requestAnimationFrame(()=>{
   if(!current())return;
   board.huntLoad=null;
   restartMotion();
   if(motionFault){board.huntLoad=panel;label.textContent='Unable to draw the battlefield';retry.hidden=false;return}
   panel.remove();begin.disabled=!P.team.length;
  }));
 });
}
// Use the same two facing-forward poses as combat. Keep the portrait until both paint.
function idleCardArt(d,o,content){
 if(!ACTOR_PROFILES[d.id]||cardMotionReduced()||!content.includes('class="sprite-stage '))return content;
 const tag='<card-idle aria-hidden="true" data-i="'+d.id+'" data-m="'+formIndex(o)+'" data-variant="'+variantOf(o)+'" data-anomaly="'+Number(!!o?.anomaly)+'"></card-idle>';
 return content.replace(/<\/span>$/,tag+'</span>');
}
if(window.customElements){
 customElements.define('card-idle',class extends HTMLElement{
  disconnectedCallback(){this.reset()}
  reset(){
   for(const id of this.ticket?.timers||[])clearTimeout(id);
   this.ticket=null;
   this.replaceChildren();
   this.previousElementSibling?.style.removeProperty('visibility');
  }
  async play(){
   if(this.ticket)this.reset();
   const ticket=this.ticket={timers:[]};
   const u={i:+this.dataset.i,m:+this.dataset.m,variant:this.dataset.variant,anomaly:this.dataset.anomaly==='1'};
   const im=actorAtlas(u,'front');
   const ready=await decodeHuntArt(im);
   if(this.ticket!==ticket)return;
   if(!ready||!this.isConnected||cardMotionReduced()||!actorAtlasReady(u,im))return this.reset();
   // Swap complete poses without sliding a wide texture across the card.
   const poses=[],size=ACTOR_TILE,span=ACTOR_PROFILES[u.i].idleSpan;
   for(let j=0;j<2;j++){
    const pose=document.createElement('canvas');
    pose.width=pose.height=size;
    const ctx=pose.getContext('2d');if(!ctx)return this.reset();
    ctx.setTransform(1,0,0,1,size/2,size);
    if(!actorFrameImage(ctx,u,{direction:'front',frame:actorFrameFor('idle',j/2,u)},size,0))return this.reset();
    poses.push(pose);
   }
   this.replaceChildren(poses[0]);
   for(const [fraction,pose] of [[.3,poses[1]],[.8,poses[0]],[1,null]]){
    ticket.timers.push(setTimeout(()=>{
     if(this.ticket!==ticket)return;
     if(pose)this.replaceChildren(pose);else this.reset();
    },span*fraction));
   }
   this.previousElementSibling.style.visibility='hidden';
  }
 });
}
// Keep the same view mounted so entering fullscreen never restarts a battle.
let huntWide=false,ownFullscreen=false;
function huntToolbar(){
 return `<div class="hunt-display"><button type="button" id="hunt-wide" aria-pressed="${huntWide}" onclick="toggleHuntWide()">${huntWide?'Exit fullscreen':'Fullscreen hunt'}</button></div>`;
}
function setHuntWide(on){
 huntWide=on;boardLayout.cv=null;
 document.documentElement?.classList.toggle('hunt-wide',on);
 const b=$('hunt-wide');
 if(b){b.textContent=on?'Exit fullscreen':'Fullscreen hunt';b.setAttribute?.('aria-pressed',String(on))}
 if(tab==='Hunt')requestBattleDraw();
 if(!on&&tab==='Hunt')window.scrollTo?.({top:0,behavior:'instant'});
 if(!on&&ownFullscreen){
  ownFullscreen=false;
  if(document.fullscreenElement)document.exitFullscreen?.()?.catch(()=>{});
 }
}
async function toggleHuntWide(){
 if(tab!=='Hunt')return;
 if(huntWide){setHuntWide(false);return}
 setHuntWide(true);view.scrollTop=0;
 // The CSS layout also works in iOS browsers without element fullscreen.
 const root=document.documentElement;
 if(root?.requestFullscreen&&!document.fullscreenElement){
  try{await root.requestFullscreen();ownFullscreen=true;if(!huntWide)setHuntWide(false)}catch{}
 }
}
document.addEventListener('fullscreenchange',()=>{
 if(ownFullscreen&&!document.fullscreenElement)setHuntWide(false);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&huntWide&&!$('relic-dialog')?.open)setHuntWide(false);
});
function huntCapturePanel(p){
 const areaId=p.report?.area??p.area??area;
 const art=p.fabled?'assets/fabled/wendigo-arena.webp':arenaPath(areaId);
 return `<section class="hunt-binding" style="--hunt-art:url('${art}')">
 <div class="hunt-outcome"><strong>Victory · ${safe(regions[areaId][0])}</strong><span>${p.report?'◈ +'+p.report.total:''}</span></div>
 <h3 class="result-capture-heading">${p.result?'Capture result':'Capture opportunity'}</h3>
 <div id="reward"></div></section>
 <details class="hunt-recap"><summary>Rewards &amp; battle report</summary>${victoryPanel(p)}${resultCombatRecap(p.report)}</details>`;
}

// The board remains in 550 × 435 logical units at every display size.
let showHuntGrid=localValue('cryptarium-hunt-grid')!=='off';
function toggleHuntGrid(){
 showHuntGrid=!showHuntGrid;
 storeSetting('cryptarium-hunt-grid',showHuntGrid?'on':'off');
 $('hunt-grid')?.setAttribute?.('aria-pressed',String(showHuntGrid));
 terrainStamp='';requestBattleDraw();
}
function huntWeatherInfo(){
 const [label,origin]=climates[weather];
 if(!origin)return '<strong>Clear skies</strong> · Neither team has a weather bonus.';
 const affected=team=>units.filter(u=>u.team===team&&originsOf(D[u.i]).includes(origin)).map(u=>safe(D[u.i].name)).join(', ')||'None';
 return `<strong>${label} · ${origin} +15% attack</strong><div>Allies · ${affected(0)}</div><div>Wild · ${affected(1)}</div>`;
}
function toggleHuntWeather(){
 const panel=$('hunt-conditions');
 if(!panel)return;
 panel.hidden=!panel.hidden;
 $('hunt-weather')?.setAttribute?.('aria-expanded',String(!panel.hidden));
}
function huntSideMeter(team){
 const members=units.filter(u=>u.team===team),alive=members.filter(u=>u.hp>0).length;
 const total=members.reduce((sum,u)=>sum+u.max,0),hp=members.reduce((sum,u)=>sum+clamp(u.hp,0,u.max),0);
 const pct=hp>0?Math.max(1,Math.round(100*hp/total)):0;
 return `<div class="hunt-side"><div><b>${team?'Wild':'Allies'} · ${alive}/${members.length}</b><span>${pct}% HP</span></div><div class="side-health"><i style="width:${pct}%"></i></div></div>`;
}
function huntReadout(){
 return huntSideMeter(0)+'<span aria-hidden="true">◆</span>'+huntSideMeter(1);
}
function showHuntPanel(id){
 const rail=$('hunt-rail');
 if(!rail?.querySelectorAll||!$('hunt-panel-'+id))return;
 rail.scrollTop=0;
 for(const panel of rail.querySelectorAll('[data-hunt-panel]'))panel.hidden=panel.dataset.huntPanel!==id;
 for(const button of rail.querySelectorAll('[data-hunt-toggle]'))button.setAttribute('aria-pressed',String(button.dataset.huntToggle===id));
}
function huntRail(){
 const prep=formationEditable(),panels=prep?['Formation','Status','Synergies']:['Status','Synergies'];
 return `<aside id="hunt-rail" aria-label="Hunt details">
 <div class="hunt-tabs" role="group" aria-label="Battle information">${panels.map((name,i)=>`<button type="button" data-hunt-toggle="${name}" aria-pressed="${i===0}" aria-controls="hunt-panel-${name}" onclick="showHuntPanel('${name}')">${name}</button>`).join('')}</div>
 ${prep?`<div id="hunt-panel-Formation" data-hunt-panel="Formation">${deploymentPanel()}</div>`:''}
 <section class="panel combat-details" id="hunt-panel-Status" data-hunt-panel="Status" ${prep?'hidden':''}><h3>Battle status</h3><div id="combat-hud" class="combat-hud"></div>${statusLegend()}</section>
 <div id="hunt-panel-Synergies" data-hunt-panel="Synergies" hidden><div id="formation-synergy">${synergyPanel()}</div></div>
 ${motionPanel()}</aside>`;
}
function huntBattlefield(){
 const prep=formationEditable();
 const heading=fabledEvent()?fabledEncounterHeader():realmEncounterHeader()||fieldEncounterHeader()||
  `<div class="hunt-heading"><h2>${endless?'Endless depth '+P.depth:regions[area][0]}</h2><small>${replay?'Explore':'Stage '+P.stage}${boss()?' · Boss':''}</small></div>`;
 return `<section id="hunt-field" style="--realm-light:${ARENA_PALETTES[area][2]}">
 <div class="hunt-top">${heading}<div class="hunt-tools">
 <button type="button" id="hunt-weather" aria-expanded="false" aria-controls="hunt-conditions" onclick="toggleHuntWeather()">${climates[weather][0]} ▾</button>
 ${prep?`<button type="button" id="hunt-grid" aria-pressed="${showHuntGrid}" onclick="toggleHuntGrid()">Grid</button>`:''}
 ${huntToolbar()}</div></div>
 <div id="hunt-conditions" hidden>${huntWeatherInfo()}</div>
 <div class="hunt-layout"><div class="hunt-stage">
 <div id="hunt-readout" aria-label="Survivors and combined health">${huntReadout()}</div>
 ${forecastPanel()}
 <div class="battle-scene"><div class="battle-layers">
 <canvas id="terrain" width="550" height="435" aria-hidden="true"></canvas>
 <canvas id="board" width="550" height="435" aria-label="Textured tactical battlefield: ${regions[area][0]}. Wild creatures above, allies below. Battle Station at lower left."></canvas>
 <div id="field-synergies" class="field-synergies">${fieldSynergyMarkup()}</div></div></div>
 <div class="battle-toolbar"><span id="battle-round"></span><div>
 <button type="button" id="battle-speed" title="Change battle speed" onclick="faster()">${speed}×</button>
 ${prep?`<button type="button" id="begin-hunt" class="primary" onclick="start()" ${P.team.length?'':'disabled'}>Begin hunt</button>`:''}</div></div>
 ${commandPanel(prep)}
 ${groundLegend()}
 ${prep?formationStatus():''}
 <section id="unit-inspection" hidden><button aria-label="Close inspection" onclick="inspectUnit(-1)">×</button><div id="inspection-body"></div></section>
 ${units.some(u=>!u.team&&relicDef(u.e))?'<div class="relic-board-hint">Tap a relic icon to inspect its bonuses</div>':''}
 ${ACTOR_PREVIEW&&prep?'<div id="actor-lab-container">'+actorDemoControls()+'</div>':''}
 <div id="reward"></div><p id="log" aria-live="polite">${logs.join(' · ')}</p>
 </div>${huntRail()}</div></section>`;
}
function hunt(){if(fabledEvent()?.intro&&!P.pending&&phase!=='loss'){stopAnimation();view.innerHTML=(huntWide?huntToolbar():'')+fabledIntroPanel();$('fabled-enter')?.focus?.({preventScroll:true});typeFabledIntro();return}stopFabledIntro();if(!formationEditable()){formationPicked=false;formationMessage=''}if(!fabledEvent()&&realmActive()&&!realmEncounter()&&!P.pending){view.innerHTML=huntToolbar()+realmRoutePanel();stopAnimation();return}let shown=P.owned[selected]?selected:+Object.keys(P.owned)[0];if(Number.isInteger(shown))selected=shown;if(P.pending){view.innerHTML=huntToolbar()+huntCapturePanel(P.pending);view.scrollTop=0;if(P.pending.result&&!huntWide)window.scrollTo?.({top:0,behavior:'instant'});stopAnimation();capture();return;}if(phase==='loss'){view.innerHTML=huntToolbar()+defeatPanel(P.defeatReport);view.scrollTop=0;stopAnimation();return;}view.innerHTML=huntBattlefield();showSiteTip(highlightGround);prepareHunt();$('board').onclick=place;updateCombatHud();if(P.pending)capture()}
function captureOdds(i,trapId=seal){const p=P.pending,w=p?.capture?.[i]?.weakness||0,c=p?.capture?.[i]?.condition||0,trap=TRAPS.find(t=>t.id===trapId)||TRAPS[0],base=odds[D[i].rarity],mastery=fieldCaptureBonus(i,p),extra=trap.guaranteed?Math.max(0,100-base-w-c-mastery):trap.bonus(i,w);return {base,w,c,extra,mastery,chance:trap.guaranteed?100:Math.min(95,base+w+c+mastery+extra),trap}}
let captureFxFresh=false;
function captureRitual(p){
 if(!captureFxFresh||!['success','failure'].includes(p.result)||motionReduced())return '';
 captureFxFresh=false;const t=aidById(p.usedAid??p.trap)||TRAPS[0],o={variant:p.variant,anomaly:!!p.anomaly};
 return `<div class="binding-ritual ritual-${t.icon} ritual-${p.result}" style="--ritual-color:${t.color}" role="img" aria-label="${t.name} ${p.result==='success'?'success':'failed capture'} animation"><div class="ritual-ground"></div><div class="ritual-target">${portrait(p.chosen,o)}</div><div class="ritual-field"><i></i><i></i><i></i></div><div class="ritual-instrument">${aidIcon(t)}</div><div class="ritual-flash"></div>${Array.from({length:8},(_,k)=>`<i class="ritual-spark" style="--angle:${45*k}deg;--delay:${k*22}ms"></i>`).join('')}<b class="ritual-name">${t.name}</b></div>`;
}
function capture(){const p=P.pending;if(!p)return;if(p.result){const ritual=captureRitual(p);captureFxFresh=false;$('reward').innerHTML=`<div class="panel capture-result ${p.result} ${ritual?'capture-with-ritual':''}">${ritual}<div class="binding-receipt">${Number.isInteger(p.chosen)?`<div class="capture-reveal capture-card-reveal">${card(p.chosen,'',capturedSpecimen(p)||{anomaly:!!p.anomaly,variant:p.variant})}</div>`:''}<h2>${p.result==='success'?'Creature bonded!':p.result==='skip'?'Released':'Creature escaped'}</h2>${p.result==='success'?`<p>${variantLabel(p)}${passiveOf(p)?' · '+PASSIVES[p.passive][0]:''}</p>${captureVariantControls(p)}${fieldCaptureReceipt(p)}`:''}${typeof p.finalChance==='number'?`<small>Binding chance: ${p.finalChance}%</small>`:''}${p.usedAid!==undefined?`<small class="used-aid">${aidIcon(aidById(p.usedAid)||TRAPS[0])}${(aidById(p.usedAid)||TRAPS[0]).name} · ${p.usedAid===0?'Free':'1 consumed'}</small>`:p.trapPaid>0?`<small>Binding cost: ◈${p.trapPaid}</small>`:''}<div>${btn(p.fabled?'Return to the hunt':'Continue','next()')}</div></div></div>`;return}
 if(!p.ids.includes(choice))choice=p.ids.includes(p.selected)?p.selected:p.ids[0];if(!aidById(seal)||aidQuantity(seal)<1){seal=0;if(p.trap)p.trap=0;}const c=captureOdds(choice);$('reward').innerHTML=`<div class="panel capture-planner"><h2>Choose one creature to capture</h2><details><summary>How capture works</summary><p class="hint">Rarity sets base odds. A creature that survives below 40% HP earns +10%, or below 20% earns +15%. Fear, frost, curse or a mark adds +5%. One attempt per victory (95% maximum, except Eternal covenant). If a species appeared more than once, the rarest encountered variant is offered.</p></details><div class="cards capture-cards">${p.ids.map(i=>{const v=captureOdds(i);return `<div class="capture-option ${i===choice?'selected':''}">${card(i,`<div class="capture-odds">${v.chance}%<small>${v.w?`+${v.w} weakened`:''}${v.c?` · +${v.c} controlled`:''}</small></div>${btn(i===choice?'✓ Selected':'Choose',`choose(${i})`)}`,{variant:p.variants?.[i]||'natural'})}</div>`}).join('')}</div><div class="capture-breakdown"><div><small>Base · ${R[D[choice].rarity]}</small><b>${c.base}%</b></div><div><small>Weakened</small><b>+${c.w}%</b></div><div><small>Controlled</small><b>+${c.c}%</b></div><div><small>Trap bonus</small><b>+${c.extra}%</b></div>${c.mastery?'<div><small>Regional mastery</small><b>+'+c.mastery+'%</b></div>':''}</div><div class="capture-total"><span>Capture chance: <b>${c.chance}%</b></span><div class="meter"><i style="width:${c.chance}%"></i></div></div><div class="capture-aid-heading"><h3>Capture bag</h3><small>◈ ${P.money} · ✦ ${shardWallet()}</small></div><div class="capture-aid-grid" role="group" aria-label="Binding method">${TRAPS.map(t=>`<button type="button" class="capture-aid-choice ${t.id===seal?'aid-selected':''}" style="--aid-color:${t.color}" aria-label="${t.name}, ${aidStock(t)}, ${captureOdds(choice,t.id).chance}% capture chance" aria-pressed="${t.id===seal}" onclick="selectTrap(${t.id})" ${aidQuantity(t.id)<1?'disabled':''}>${aidIcon(t)}<b>${t.name}</b><small>${aidStock(t)} · ${captureOdds(choice,t.id).chance}%</small></button>`).join('')}</div><button type="button" onclick="go('Shop')">Visit shop</button><small class="selected-aid-info">${c.trap.desc} · ${c.trap.id===0?'Free':'Uses 1 owned item whether capture succeeds or fails'}</small><div class="row bind-actions">${btn(`Bind · ${c.chance}%`,'bindCreature()',aidQuantity(seal)<1).replace('<button ','<button class="primary" ')}${btn('Release','release()')}</div></div>`}
function choose(i){if(!P.pending||P.pending.result||!P.pending.ids.includes(i))return;playCreatureCry(i);choice=i;P.pending.selected=i;save();capture()}
function selectTrap(i){const t=TRAPS.find(t=>t.id===i);if(!P.pending||P.pending.result||!t||aidQuantity(i)<1)return false;seal=i;P.pending.trap=i;save();capture()}
function capturedSpecimen(p){return p?.capturedUid?roster().find(v=>v.i===p.chosen&&v.o.uid===p.capturedUid)?.o:null}
function captureVariantControls(p){
 if(p.result!=='success'||!isRareVariant(p)||!p.capturedUid)return '';
 const o=capturedSpecimen(p);if(!o)return '';const active=P.owned[p.chosen]?.uid===o.uid,previous=p.previousUid?roster().find(v=>v.i===p.chosen&&v.o.uid===p.previousUid)?.o:null;
 return `<div class="capture-variant-status" role="status"><b>✦ ${variantLabel(o)} ${active?'is active':'is in reserve'}</b><small>${previous?(active?`Previous creature (Lv.${previous.l}) safely moved to reserve.`:`Previous creature (Lv.${previous.l}) is active; the variant is retained.`):'Deploy this creature in your next formation.'}</small>${previous?btn(active?'Restore previous active':'Activate captured variant',`selectCapturedVariant(${active?'false':'true'})`):''}</div>`;
}
function selectCapturedVariant(useCaptured){const p=P.pending;if(!p||p.result!=='success'||phase==='fight'||!isRareVariant(p)||!p.previousUid||!p.capturedUid)return false;const uid=useCaptured?p.capturedUid:p.previousUid;if(P.owned[p.chosen]?.uid===uid)return false;if(!swapActiveIndividual(p.chosen,uid))return false;save();render();return true}
function bindCreature(){
 const p=P.pending;if(!p||p.result||!p.ids.includes(choice))return;const c=captureOdds(choice);if(!aidById(seal)||aidQuantity(seal)<1)return false;
 if(seal!==0)P.captureAids[seal]=aidQuantity(seal)-1;p.usedAid=seal;p.trap=seal;p.chosen=choice;p.variant=variantOf({variant:p.variants?.[choice]});p.finalChance=c.chance;p.result=c.trap.guaranteed||Math.random()*100<c.chance?'success':'failure';
 if(p.result==='success'){
  daily();P.daily.captures++;p.anomaly=Math.random()<.02;p.passive=randomPassive();const previous=P.owned[choice];const specimen=addIndividual(choice,{l:1,x:0,m:0,e:-1,anomaly:p.anomaly,variant:p.variant,passive:p.passive,bond:0});p.capturedUid=specimen.uid;const progress=fieldCaptureRecord(p,specimen);if(progress)p.fieldCapture=progress;
  // A newly captured named variant is immediately active, even if a normal or different variant was already owned.
  // No previous individual, relic, level, genes or formation slot is deleted. Allow the keeper to undo the swap on the result screen.
  if(previous&&isRareVariant(specimen)){p.previousUid=previous.uid;if(variantOf(specimen)!=='natural')swapActiveIndividual(choice,specimen.uid)}
 }
 captureFxFresh=true;save();render();return true
}
function release(){if(P.pending&&!P.pending.result){P.pending.chosen=choice;P.pending.variant=P.pending.variants?.[choice]||'natural';P.pending.result='skip';save();render()}}
function next(){if(!P.pending?.result)return;view.scrollTop=0;if(P.pending.fabled&&fabledEvent()){concludeFabledEvent();return}if(!P.pending.replay)P.stage++;const pending=P.pending;const realmDone=applyRealmRewards(pending),fieldDone=!!fieldEncounter()&&pending.fieldId===fieldEncounter().id;if(fieldDone)fieldState().active=null;P.pending=null;endless=false;area=realmActive()?.region??current();replay=!!realmActive();phase='prep';delete P.defeatReport;round=0;logs=[];choice=null;seal=0;save();setup();if(realmDone||fieldDone)go('World');else render()}

migrateEconomy();
migrateHomes();settleDuties();
// v0.24: Fabled have a single permanent form. Refund old paid evolutions once,
// without touching levels, bonds, relics, favorite selection, or achievement claims.
function normalizeFabledForms(){
 for(const {i,o} of roster())if(isFabled(i)&&o.m!==0){
  const count=formIndex(o);
  P.money+=EVOLUTION_COST.slice(0,count).reduce((sum,cost)=>sum+cost,0);
  o.m=0;
 }
}
normalizeFabledForms();
if(FABLED_PREVIEW){
 if(P.fieldNotes)P.fieldNotes.active=null;P.pending=null;delete P.defeatReport;if(P.realms)P.realms.active=null;phase='prep';tab='Hunt';area=0;replay=true;endless=false;weather=2;
 if(!P.owned[WENDIGO_ID])addIndividual(WENDIGO_ID,{l:Math.max(1,Math.ceil(P.stage/6)),x:0,m:0,e:-1,trait:0,genes:[100,100],extraGenes:[100,100,100,100],variant:'natural',anomaly:false});
 P.fabledEvent={id:WENDIGO_ID,intro:true,returnArea:0,returnReplay:true,returnEndless:false,returnWeather:0,level:Math.max(1,Math.ceil(P.stage/6))};
}
if(SHOP_PREVIEW){
 if(P.fieldNotes)P.fieldNotes.active=null;P.pending=null;delete P.defeatReport;delete P.fabledEvent;if(P.realms)P.realms.active=null;
 P.money=Math.max(1000,P.money);P.soulshards=Math.max(250,shardWallet());P.captureAids={};delete P.caravanMarket;
 phase='prep';tab='Shop';area=current();replay=false;endless=false;
}
if(WORLD_PREVIEW){
 P.pending=null;delete P.defeatReport;delete P.fabledEvent;if(P.realms)P.realms.active=null;
 P.fieldNotes={serial:0,regions:{0:{xp:30,clues:6,claimed:[]}},research:{0:{sightings:2,captures:1,rare:0,claimed:[]}},active:null};
 P.stage=Math.max(21,P.stage);for(const f of P.team){const o=P.owned[f.i];if(o)o.l=Math.max(8,o.l||1)}phase='prep';tab='World';fieldRegion=0;area=0;replay=true;endless=false;
}
if(HABITAT_PREVIEW){
 P.pending=null;delete P.defeatReport;delete P.fabledEvent;if(P.realms)P.realms.active=null;if(P.fieldNotes)P.fieldNotes.active=null;
 P.money=Math.max(10000,P.money);phase='prep';tab='Sanctuary';habitatOpen=0;replay=false;endless=false;
 // Sample residents are added solely to the unsaved preview, not to the live collection.
 for(let j=0;j<habitats.length;j++){
  const candidates=D.slice(0,BASE_COUNT).filter(d=>habitatHome(d.id)===j).slice(0,6);
  for(const d of candidates)if(!P.owned[d.id])addIndividual(d.id,{l:1,x:0,m:0,e:-1,variant:'natural',anomaly:false});
  if(/[?&]totems=1(?:&|$)/.test(window.location.search)){
   (P.habitats??={})[j]=Date.now();
   (P.habitatMeta??={})[j]={level:HABITAT_MAX,bank:0};
   (P.facilities??={})[j]={train:true,rest:true};
   for(const d of candidates){if(habitatMembers(j).length>=HABITAT_LIMIT)break;delete P.owned[d.id].lodging}
   const members=habitatMembers(j);
   for(const {o} of members)delete o.duty;
   for(const [k,kind] of ['train','rest'].entries()){
    const v=members[k];if(!v)continue;
    v.o.duty={kind,since:Date.now()};
    if(v.o===P.owned[v.i])P.team=P.team.filter(f=>f.i!==v.i);
   }
  }
 }
}
if(CARE_PREVIEW){
 P.pending=null;delete P.defeatReport;delete P.fabledEvent;if(P.realms)P.realms.active=null;if(P.fieldNotes)P.fieldNotes.active=null;
 phase='prep';tab='Sanctuary';habitatOpen=null;replay=false;endless=false;P.foods={};
 for(const f of FOODS)awardFood(f.id,5);
 for(const type of new Set(D.slice(0,BASE_COUNT).map(d=>d.origin))){
  const d=D.slice(0,BASE_COUNT).find(d=>d.origin===type);
  if(!P.owned[d.id])addIndividual(d.id,{l:1,x:0,m:0,e:-1,variant:'natural',anomaly:false});
  const o=P.owned[d.id];delete o.fedOn;delete o.fedCount;if(bondOf(o)>=BOND_MAX)o.bond=0;
 }
 careChoice=P.owned[0]?.uid??null;
}
if(NURSERY_PREVIEW){
 P.pending=null;delete P.defeatReport;delete P.fabledEvent;if(P.realms)P.realms.active=null;if(P.fieldNotes)P.fieldNotes.active=null;
 phase='prep';tab='Sanctuary';habitatOpen=null;replay=false;endless=false;P.money=Math.max(10000,P.money);P.soulshards=Math.max(100,shardWallet());P.eggs=[];
 for(const d of D.slice(0,BASE_COUNT))if(!P.owned[d.id])addIndividual(d.id,{l:1,x:0,m:0,e:-1,trait:0,genes:[100,100],extraGenes:[100,100,100,100],variant:'natural',anomaly:false});
 if(!P.reserve[0]?.length)addIndividual(0,{l:1,x:0,m:0,e:-1,trait:0,genes:[100,100],extraGenes:[100,100,100,100],variant:'natural',anomaly:false});
 for(const kind of ['wildheart','confluence','resonant'])previewNurseryEgg(kind);
 nurseryPreviewKind='wildheart';
}
if(HYBRID_PREVIEW){
 P.pending=null;delete P.defeatReport;delete P.fabledEvent;if(P.realms)P.realms.active=null;if(P.fieldNotes)P.fieldNotes.active=null;
 phase='prep';tab='Hybrids';habitatOpen=null;hybridFilter='latest';hybridParent=-1;hybridPage=0;replay=false;endless=false;
 P.money=Math.max(10000,P.money);P.soulshards=Math.max(100,shardWallet());
 // Sample specimens live only in the preview's cloned state. Every latest form
 // is available to manifest using the existing game system and cannot be saved.
 for(const d of hybridSpecies.filter(latestHybridArt)){
  if(!P.owned[d.id])addIndividual(d.id,{l:6,x:0,m:0,e:-1,trait:0,genes:[100,100],extraGenes:[100,100,100,100],variant:'natural',anomaly:false});
  const o=P.owned[d.id];o.l=Math.max(6,o.l);o.m=0;o.variant='natural';o.anomaly=false;
 }
}
if(ACTOR_PREVIEW){
 P.pending=null;delete P.defeatReport;delete P.fabledEvent;if(P.realms)P.realms.active=null;if(P.fieldNotes)P.fieldNotes.active=null;
 for(const i of demoActorIds){
  if(!P.owned[i])addIndividual(i,{l:6,x:0,m:0,e:-1,trait:0,genes:[100,100],extraGenes:[100,100,100,100],variant:'natural',anomaly:false});
  Object.assign(P.owned[i],{l:6,m:0,e:-1,anomaly:false,variant:'natural'});
 }
 P.team=[{i:actorPreviewSpecies,r:5,c:3}];P.stage=1;phase='prep';tab='Hunt';area=0;replay=true;endless=false;selected=actorPreviewSpecies;
 actorPreviewActive=true;actorPreviewState.at=performance.now();
}
if(realmActive()){area=realmActive().region;replay=true;}else if(fieldEncounter()){area=fieldEncounter().region;replay=true;endless=false;}if(P.pending){area=P.pending.area;replay=P.pending.replay;choice=P.pending.ids.includes(P.pending.selected)?P.pending.selected:P.pending.ids[0];seal=aidById(P.pending.trap)&&aidQuantity(P.pending.trap)>0?P.pending.trap:0;if(!P.pending.result&&P.pending.trap&&!seal)P.pending.trap=0}else if(P.defeatReport){area=P.defeatReport.area;replay=!!P.defeatReport.replay;endless=!!P.defeatReport.endless;weather=P.defeatReport.weather??0}setup(!P.defeatReport);habitats.forEach((_,j)=>{if(habitatBuilt(j)&&!P.habitatMeta?.[j])settleHabitat(j)});render();

if(CARE_PREVIEW)requestAnimationFrame(()=>jumpSection('care-section'));
if(NURSERY_PREVIEW)requestAnimationFrame(()=>jumpSection('nursery-section'));
setInterval(nurseryClock,1000);
setInterval(habitatClock,1000);
setInterval(shopClock,1000);

// Gate only the initial screen. No minimum delay on a warm launch.
function finishLaunch(panel){
 clearTimeout(launchWatch);
 const meter=panel.querySelector('progress'),label=panel.querySelector('span'),enter=panel.querySelector('button');
 let done=false;
 function openGame(){
  if(done)return;
  done=true;clearTimeout(skip);clearTimeout(limit);
  document.querySelectorAll('main, #nav').forEach(el=>el.removeAttribute('inert'));
  panel.remove();
 }
 const skip=setTimeout(()=>{enter.hidden=false},2500),limit=setTimeout(openGame,8000);
 enter.hidden=true;enter.textContent='Enter now';enter.onclick=openGame;
 const assets=new Map();
 function include(im){
  const key=im.currentSrc||im.src;
  if(!key||assets.has(key))return;
  assets.set(key,im.decode?im.decode():im.complete?Promise.resolve():new Promise(resolve=>{
   im.addEventListener('load',resolve,{once:true});im.addEventListener('error',resolve,{once:true});
  }));
 }
 for(const el of document.querySelectorAll('main, main *, #nav, #nav *')){
  const rect=el.getBoundingClientRect();
  if(!rect.width||!rect.height||rect.top>innerHeight+60||rect.bottom<0)continue;
  if(el.tagName==='IMG')include(el);
  for(const pseudo of [null,'::before','::after']){
   const bg=getComputedStyle(el,pseudo).backgroundImage;
   for(const [,src] of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)){
    if(assets.has(src))continue;
    const image=new Image();image.src=src;include(image);
   }
  }
 }
 if(document.fonts)assets.set('rune',document.fonts.load('16px "Cryptarium Rune"'));
 if(tab==='Hunt'){
  include(readyBattleArena());
  units.forEach(u=>{include(sprite(u.i,formIndex(u)));if(hasActorAnimation(u))include(actorAtlas(u,u.visualFacing??(u.team?'front':'back')))});
 }
 meter.max=assets.size||1;meter.value=0;
 label.textContent='Gathering the realm…';
 function settled(){if(!done){meter.value++;label.textContent='Gathering the realm · '+Math.round(100*meter.value/meter.max)+'%'}}
 Promise.all(Array.from(assets.values(),p=>p.then(settled,settled))).then(()=>{
  if(done)return;
  if(tab==='Hunt')paintBattle();
  requestAnimationFrame(()=>requestAnimationFrame(()=>finishBook(panel,openGame)));
 });
}
// Give fine-pointer displays one visible page turn on warm loads.
function finishBook(panel,done){
 const book=panel.querySelector?.('.loading-tome');
 if(!book?.getAnimations||!window.matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches)return done();
 const opening=book.getAnimations().find(a=>a.animationName==='open-book');
 const remaining=opening?1280-(opening.currentTime||0):0;
 if(remaining>0)setTimeout(done,remaining);else done();
}
if(typeof launchPanel!=='undefined')finishLaunch(launchPanel);
