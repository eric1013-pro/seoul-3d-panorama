const fs=require('fs');const code=['01-geo.js','02-city.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const f=new Function(code+`;let t=Date.now();const G=buildGeo();G.hanok=[];console.log('geo',Date.now()-t);
const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true}});t=Date.now();
const C=buildCity(G,{width:4096,height:4096,getContext:()=>ctx},1);console.log('city',Date.now()-t,'inst',C.B.n,'trees',C.trees.length/6,'lamps',C.lamps.length/8,'hanok',G.hanok.length);
const types={};for(let i=0;i<C.B.n;i++){const k=C.B.c[i*8+3];types[k]=(types[k]||0)+1;}console.log(types);
for(const[n,lo,la]of[['namsan',126.988,37.5512],['bukhan',126.978,37.659],['bugak',126.9735,37.5935],['inwang',126.958,37.585],['gwanak',126.964,37.4455],['yeouido',126.926,37.5245],['gangnam',127.0277,37.498],['midriver',126.996,37.514]]){const c=LL(lo,la);console.log(n,c.map(v=>v.toFixed(1)).join(','),'h',G.h(c[0],c[1]).toFixed(2),'sdf',G.sdf.at(c[0],c[1]).toFixed(2));}
let mx=0;for(const v of G.mt.a)mx=Math.max(mx,v);console.log('max mt',mx,'bad',G.mt.a.some(v=>!isFinite(v)));`);f();
