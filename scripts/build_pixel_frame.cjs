/* Original hand-pixeled nine-slice border for the Cryptarium menu chrome.
   Run with @napi-rs/canvas installed; the PNG is bundled for use in the game. */
const {createCanvas}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path');
const cv=createCanvas(32,32),c=cv.getContext('2d');
const px=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
const colors={dark:'#0c0812',shadow:'#372239',bronze:'#73523e',edge:'#a17b50',gold:'#edc57a',glint:'#fff0b1',inner:'#3e284b'};
// One-pixel paired rails and beveled gold trim. The center stays transparent.
for(let i=0;i<5;i++){
 const color=[colors.dark,colors.shadow,colors.bronze,colors.edge,colors.inner][i];
 px(i,i,32-2*i,1,color);px(i,31-i,32-2*i,1,color);px(i,i,1,32-2*i,color);px(31-i,i,1,32-2*i,color);
}
const corner=()=>{
 px(0,0,3,3,colors.dark);px(1,1,2,6,colors.bronze);px(1,1,6,2,colors.bronze);
 px(2,2,5,1,colors.glint);px(2,2,1,5,colors.glint);px(3,3,3,3,colors.gold);
 px(4,4,1,1,colors.glint);px(5,6,2,1,colors.edge);px(6,5,1,2,colors.edge);
 px(6,2,3,1,colors.gold);px(2,6,1,3,colors.gold);px(3,8,2,1,colors.shadow);px(8,3,1,2,colors.shadow);
};
for(const [x,y,sx,sy] of [[0,0,1,1],[32,0,-1,1],[0,32,1,-1],[32,32,-1,-1]]){
 c.save();c.translate(x,y);c.scale(sx,sy);corner();c.restore();
}
const out=path.join(__dirname,'../assets/ui/gilded-frame.png');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,cv.toBuffer('image/png'));console.log(out);
