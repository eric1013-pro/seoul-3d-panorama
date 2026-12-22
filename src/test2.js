const fs=require('fs');const code=['01-geo.js','02-city.js','03a-kit.js','03b-palace.js','03c-modern.js','03d-bridges.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
new Function(code+`;let t=Date.now();const G=buildGeo();G.hanok=[];G.extra=[];const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true}});const C=buildCity(G,{width:4096,height:4096,getContext:()=>ctx},1);console.log('geo+city',Date.now()-t);t=Date.now();
const M=buildMarks(G,C.lamps);console.log('marks ms',Date.now()-t,'verts',M.n,'base tris',M.ix.length/3,'detail tris',M.dx.length/3,'chunks',M.chunks.length,'extra trees',G.extra.length,'clear',G.clear.length);
let bad=0;for(let i=0;i<M.n*8;i++)if(!isFinite(M.v[i]))bad++;console.log('bad',bad);
for(const c of M.chunks)console.log(((c.b1-c.b0)/3|0)+'/'+((c.d1-c.d0)/3|0),'at',c.x.toFixed(1),c.y.toFixed(1),c.z.toFixed(1),'r',c.r.toFixed(1));`)();
