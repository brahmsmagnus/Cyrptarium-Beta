/* Dependency-free projection, scene selection and visual RNG isolation regression checks. */
const {session}=require('./living-smoke.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
let s=session(),run=x=>s.run(x),J=x=>JSON.parse(run('JSON.stringify('+x+')'));
const before=JSON.parse(s.saved.get('cryptarium-beta-standalone'));
assert.equal(run('cells.length'),56);
assert.equal(run('cells.every(p=>cellAt(p.x,p.y)===p)'),true);
assert.equal(run('cells.every(p=>p.x>12&&p.x<BOARD_W-12&&p.y>10&&p.y<BOARD_H-10)'),true);
assert.equal(run('depthScale(cells[55].y)>depthScale(cells[0].y)'),true);
assert.equal(run('cellAt(0,0)'),null);
assert.deepEqual(JSON.parse(s.saved.get('cryptarium-beta-standalone')),before);
run("go('Hunt')");
assert.match(s.elements.view.innerHTML,/Textured tactical battlefield/);
assert.match(s.elements.view.innerHTML,/Your deployment zone/);
for(let i=0;i<6;i++){
 const file=run('arenaPath('+i+')');assert(fs.existsSync(file));assert.equal(fs.readFileSync(file).toString('ascii',8,12),'WEBP');
 run('area='+i+';for(let w=0;w<6;w++){weather=w;setup(false);draw()}');
 assert(s.draws.some(([im])=>im.asset===file));
}
assert.equal(run('arenaImages.size'),3);
run("area=0;setup(false);phase='prep';selectUnit(P.team[0].i)");
const tile=J('cells.find(p=>p.r>=4&&!P.team.some(f=>f.r===p.r&&f.c===p.c))');
run('place({clientX:'+tile.x*390/550+',clientY:'+tile.y*309/435+'})');
assert.equal(run('P.team.find(f=>f.i===selected).r'),tile.r);
assert.equal(run('P.team.find(f=>f.i===selected).c'),tile.c);assert.equal(run('formationPicked'),false);
const formation=J('P.team');run('place({clientX:cells[0].x*390/550,clientY:cells[0].y*309/435})');assert.deepEqual(J('P.team'),formation);
// Drawing, including every weather effect, must never consume battle RNG.
run("let visualRolls=0;Math.random=()=>{visualRolls++;return .5};for(let i=0;i<6;i++){area=i;for(let w=0;w<6;w++){weather=w;draw(4220)}}");
assert.equal(run('visualRolls'),0);
run("phase='fight';hunt()");assert.doesNotMatch(s.elements.view.innerHTML,/Your deployment zone/);
s=session(null,true);s.run("go('Hunt');draw()");assert.equal(s.run('animFrame'),0);
console.log('PASS: 56 projected tap targets, all six arena assets and weather combinations, depth scaling, immutable save format/formation, placement boundaries, no visual RNG consumption, reduced motion.');
