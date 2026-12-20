// Run from the project root. The same ordered sources power the network fallback.
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const sources=JSON.parse(html.match(/id="style-sources" type="application\/json">([^<]+)/)[1]);
const bundle=sources.map(url=>fs.readFileSync(url.split('?')[0],'utf8')).join('\n');
if(require.main===module)fs.writeFileSync('game.bundle.css',bundle);
module.exports=bundle;
