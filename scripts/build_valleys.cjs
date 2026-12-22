// Run from repository root with @napi-rs/canvas. Fixed seeds keep terrain
// identical through every upgrade. Runtime foregrounds use the same atlas.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs');
const game=fs.readFileSync('game.js','utf8');
const {VALLEYS,VALLEY_RECTS}=require('node:vm').runInNewContext(game.slice(game.indexOf('const VALLEYS='),game.indexOf('function wildPose('))+';({VALLEYS,VALLEY_RECTS})');
const names=['woodland','spirit','lagoon','temple'];
const colors=[
 ['42793a','659c41','85b84f','a6ce60','cae07a','927044','cd985a','e9be79','ffde9b','17465d','216ba1','308ccc','59c6de','b2f7f3'],
 ['282646','383860','494974','536389','8396aa','493752','766082','9980a5','c79fbc','111834','1c2962','364a9c','647fe0','9eede8'],
 ['b27b53','daaa6e','ebc486','f8da98','fff6c0','c78c55','dca463','f4c379','ffe79c','114780','0866a0','008bb1','08c0c1','95f6e0'],
 ['7c4632','9f633c','bc894a','d9a14e','f7c468','733f31','b57045','dd9851','ffc973','22182d','412039','68374b','9d4945','ea7548']
].map(row=>row.map(c=>'#'+c));
function dist(x,y,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],q=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(x-a[0]-dx*q,y-a[1]-dy*q);
}
function make(j,im){
 const v=VALLEYS[j],p=colors[j],{sin,cos,hypot,abs,round}=Math;
 let seed=8345+j*318;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const cv=createCanvas(1280,1280),c=cv.getContext('2d');
 c.scale(2,2);c.imageSmoothingQuality='high';
 const [tx,ty]=v.totem,[ax,ay]=v.train,[bx,by]=v.rest;
 const lines=[v.trail,[[tx,ty],[[58,45],[51,43],[51,39],[64,45]][j]],[[ax,ay],[[23,54],[60,51],[12,65],[37,60]][j]],[[bx,by],[[74,63],[32,64],[86,59],[81,66]][j]],...[
 [[[51,75],[55,85],[55,103]],[[13,43],[9,37],[-1,37]]],
 [[[15,49],[8,43],[-3,43]],[[24,61],[16,59],[8,55]],[[49,65],[53,73],[49,86],[40,102]],[[79,43],[93,36],[104,36]]],
 [[[20,75],[29,81],[38,84]],[[52,29],[57,17],[54,-1]]],
 [[[73,70],[74,62],[80,53]],[[37,60],[50,63]],[[65,73],[64,88],[72,101]],[[14,55],[-1,51]]]
 ][j]];
 const paths=lines.flatMap(line=>line.slice(1).map((b,i)=>[line[i],b]));
 const distance=(x,y)=>Math.min(...paths.map(([a,b])=>dist(x,y,a,b)));
 const river=y=>34+4*sin((y-54)*.095)+1.4*sin((y-54)*.25);
 function shore(x,y){
  const e=(a,b,w,h)=>(hypot((x-a)/w,(y-b)/h)-1)*Math.min(w,h);
  const wave=.53*sin(x*.57+y*.39)+.44*cos(y*.7-x*.38)+.25*sin(1.5*x+y);
  if(j===0)return Math.min(abs(x-river(y))-4.1,e(75,13,14,7),e(8,85,10,6))+wave;
  if(j===1)return Math.min(e(12,22,19,15),e(84,87,22,10),e(82,21,12,7),e(6,66,9,7))+wave;
  if(j===2)return Math.min(e(51,72,20,24),e(56,102,26,20),e(1,1,32,44),e(99,6,24,31),e(0,101,23,17),e(93,103,24,19))+wave;
  return Math.min(e(16,14,28,19),e(7,100,33,18),e(98,16,15,23),e(94,103,19,23))+wave;
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
 function oval(x,y,w,h,color){
  for(let n=-h;n<=h;n++){let a=round(w*Math.sqrt(1-n*n/(h*h)));rect(x-a,y+n,2*a+1,1,color)}
 }
 // Two-device-pixel terrain cells, stepped shorelines, layered banks and rock strata.
 for(let Y=0;Y<640;Y++)for(let X=0;X<640;X++){
  let x=X/6.4,y=Y/6.4,s=shore(x,y),r=rnd(),d=distance(x,y)+sin(x*1.67+y)*.14+r*.47;
  const grain=sin(x*.51+y*.29)+sin(x*.29-y*.57)+cos(y*.97+x*.78)*.5+cos(y*2+.2*x)+r*2;
  let a=grain<-.7?1:grain>3?3:2;
  if(d<2.72)a=d>2.33?5:d>1.91?6:r<.15?8:7;
  if(s<0){
   const bank=[1.8,2.5,.55,6][j];
   const wall=shore(x,y-bank)>0;
   if(wall)a=sin(x*3)+sin(x*7)+r*.8+s/bank<0?9:10;
   else a=s>-.55?13:s>-2?12:s>-4?11:s>-7?10:9;
   if(!wall&&j===2&&s<-.6)a=s>-2?13:s>-5?12:s>-11?11:10;
   if(!wall&&j===3&&s<-.5){
    const ridge=s+sin(x*.23+y*.2)*2+cos(x*.7-y*.47);
    const shade=sin(x*3.4)+cos(x*.78)+r*.64;
    const tone=ridge>-3?'#321d34':ridge>-5?'#b95938':ridge>-8?(shade>.5?'#683246':'#4b253d'):ridge>-11?'#341e38':ridge>-13?'#743143':shade>.9?'#542238':'#412037';
    rect(X,Y,1,1,tone);continue;
   }
  }else if(s<.55)a=j===2?4:0;
  else if(s<1.3)a=j===2?3:4;
  rect(X,Y,1,1,p[a]);
 }
 // Keep the placement of existing trees independent of terrain sampling.
 seed=8345+j*318;
 for(let n=0;n<320*320;n++)rnd();
 for(let k=0;k<8000;k++){
  const x=rnd()*640,y=rnd()*640,a=x/6.4,b=y/6.4,s=shore(a,b);
  if(s<-2){
   if(j===3&&s<-6&&rnd()<.05)rect(x,y,2,2,rnd()<.5?'#ff994f':'#a84633');
   if(rnd()<.23&&j!==3){rect(x,y,2+rnd()*11,1,p[13]+'89');rect(x+2,y+2,4,1,p[12]+'aa')}
   continue;
  }
  if(s<1)continue;
  if(distance(a,b)<2.9){rect(x,y,2+rnd()*4,2,rnd()<.5?p[5]+'88':p[8]);continue}
  if(rnd()<.33){
   rect(x,y,3,2,p[0]);rect(x-1,y-2,2,3,p[1]);rect(x+2,y-3,2,3,p[4]);
   if(rnd()<.12){rect(x,y-4,4,3,rnd()>.5?'#fff5ce':j===1?'#d596ff':'#fe8550');rect(x+1,y-5,2,2,'#fff9a1')}
  }else rect(x,y,2+rnd()*3,2,rnd()<.5?p[4]+'aa':p[0]+'68');
 }
 function sprite(type,x,y,h,flip=false){
  const [sx,sy,sw,sh]=VALLEY_RECTS[j][type],w=round(h*sw/sh),m=im.width/1254;
  c.save();c.translate(round(x),round(y));if(flip)c.scale(-1,1);
  oval(1,0,round(w*.4),Math.ceil(h*.067),'#120c2759');
  c.drawImage(im,sx*m,sy*m,sw*m,sh*m,-round(w/2),-round(h),w,round(h));c.restore();
 }
 const props=[];
 for(let n=0;n<2600;n++){
  const x=rnd()*110-5,y=rnd()*110-4,edge=Math.min(x,100-x,y,100-y);
  const big=edge<7||y<19||sin(x*.25)+cos(y*.28)>1;
  const rock=rnd()<.19;
  const h=rock?4+rnd()*5:(big?10+rnd()*7:5+rnd()*4);
  if(shore(x,y)<1||distance(x,y)<h*.49+2.2||hypot(x-tx,(y-ty+7)*.9)<18||
    hypot(x-ax,y-ay)<15||hypot(x-bx,y-by+4)<14||v.props.some(([u,w])=>hypot(x-u,y-w)<9))continue;
  if(props.some(o=>hypot(x-o.x,(y-o.y)*1.25)<(o.h+h)*(big?.235:.39)))continue;
  if(!big&&rnd()>.16)continue;
  props.push({x,y,h,rock});
 }
 props.sort((a,b)=>a.y-b.y).forEach(o=>sprite(o.rock?1:0,o.x*6.4,o.y*6.4,o.h*6.4,rnd()<.5));
 function post(x,y){
  rect(x-4,y-15,9,18,'#34202b');rect(x-2,y-14,4,15,'#965234');rect(x-3,y-14,2,14,'#d9914e');
  rect(x-4,y-16,9,4,'#442435');rect(x-3,y-15,7,2,'#ffe196');
 }
 if(j===0){
  for(let k=0;k<12;k++){
   const x=155+k*10;
   rect(x,326,11,44,'#39202a');rect(x+1,327,9,38,k%2?'#9f6138':'#b47745');
   rect(x+1,328,2,34,'#eab971');rect(x+4,332+rnd()*9,1,17,'#724332');
  }
  for(const y of [327,371]){rect(155,y-9,120,6,'#402632');rect(155,y-8,120,2,'#db984a');for(const x of [155,195,235,275])post(x,y)}
 }
 function plaza(x,y,w,h){
  oval(x,y+4,w,h,p[0]);oval(x,y,w,h,p[5]);oval(x,y,w-3,h-2,p[8]);oval(x,y,w-5,h-4,p[6]);oval(x,y,w-8,h-6,p[7]);
  for(let n=0;n<24;n++){const q=n*Math.PI/12;rect(x+Math.cos(q)*(w-3)-2,y+sin(q)*(h-2)-1,4,3,p[5])}
 }
 // Natural clearings link both upgrade sites to the trail long before construction.
 for(const [x,y] of [v.train,v.rest]){
  oval(x*6.4,y*6.4,56,27,p[6]);oval(x*6.4,y*6.4,54,25,p[7]);
  for(let n=0;n<110;n++){const q=rnd()*6.28,l=Math.sqrt(rnd());rect(x*6.4+cos(q)*l*54,y*6.4+sin(q)*l*25,3,2,rnd()<.5?p[8]:p[6])}
  for(const a of [-1,1])sprite(1,x*6.4+58*a,y*6.4+10,24,a===1);
 }
 const X=round(tx*6.4),Y=round(ty*6.4);
 plaza(X,Y,79,33);
 for(const a of [-1,1])sprite(0,X+a*87,Y-14,85,a<0);
 const base=c.getImageData(0,0,1280,1280);
 return level=>{
  c.save();c.resetTransform();c.putImageData(base,0,0);c.restore();
  if(level){
   const accents=['#9fff67','#98deff','#ffeada','#fff38d'],gem=accents[j];
   for(let n=0;n<level;n++){
    const q=(n-2)*.51;oval(X+round(sin(q)*64),Y+round(cos(q)*25),5,3,'#462231');
    oval(X+round(sin(q)*64),Y+round(cos(q)*25)-2,3,2,gem);
   }
   if(level>=2)for(const a of [-1,1])sprite(1,X+a*54,Y+5,level*6+8,a<0);
   if(level>=3)for(const a of [-1,1]){
    const x=X+a*72,y=Y+13;
    post(x,y);rect(x-6,y-25,13,12,'#422036');rect(x-4,y-24,9,8,gem);
    rect(x-8,y-28,17,4,'#633a32');rect(x-5,y-31,11,3,'#efb36c');
   }
   if(level>=4){
    const g=c.createRadialGradient(X,Y-91,8,X,Y-91,102);g.addColorStop(0,gem+'ee');g.addColorStop(1,gem+'00');rect(X-110,Y-198,220,204,g);
    for(let k=0;k<24;k++){
     const q=k*Math.PI/12,x=X+round(sin(q)*75),y=Y-90+round(cos(q)*75);
     rect(x-1,y-3,3,7,gem);rect(x-3,y,7,1,'#fff9d8');
    }
   }
   if(level===5)for(const a of [-1,1]){
    const x=X+a*75;rect(x-3,Y-114,7,102,'#362035');rect(x-1,Y-113,2,101,'#ffdd89');
    rect(x-13,Y-109,27,5,'#ffde7e');rect(x-10,Y-104,21,46,'#39223e');rect(x-8,Y-104,17,42,p[0]);
    for(let z=-6;z<7;z++)rect(x-6+abs(z),Y-83+z,13-abs(z)*2,1,gem);
   }
   sprite(2,X,Y+1,39+level*26);
  }
  return cv;
 };
}
(async()=>{
 const im=await loadImage('assets/habitats/valley-atlas.webp');
 for(let j=0;j<4;j++){
  const build=make(j,im);
  for(let l=0;l<=5;l++){
   if(process.argv[2]==='sample'&&l!==5)continue;
   const map=build(l),file=names[j]+'-'+l+'.webp';
   const preview=createCanvas(640,640),ctx=preview.getContext('2d');
   ctx.imageSmoothingQuality='high';ctx.drawImage(map,0,0,640,640);
   function encode(canvas,quality,budget){
    let data=canvas.toBuffer('image/webp',quality);
    while(data.length>budget&&quality>54)data=canvas.toBuffer('image/webp',quality-=3);
    return data;
   }
   fs.writeFileSync('assets/habitats/'+file,encode(map,85,450000));
   fs.writeFileSync('assets/habitats/previews/'+file,encode(preview,81,149000));
  }
 }
})();
