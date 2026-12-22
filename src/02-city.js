/* material ids shared with the shaders */
const T={VILLA:0,APT:1,GLASS:2,STONE:3,MID:4,PLAIN:5,GLOW:6,GIWA:7,WOOD:8,METAL:9,GOLD:10,LED:11,CAR:12,LEAFROOF:13,SEAT:14,PITCH:15,CAB:16,LAWN:40,PARK:41,PLAZA:42};
class Inst{
  constructor(){this.f=[];this.c=[];this.n=0;}
  add(x,y,z,rot,sx,sy,sz,seed,col,type,roof,lit){this.f.push(x,y,z,rot,sx,sy,sz,seed);
    this.c.push(clamp(col[0]*255,0,255)|0,clamp(col[1]*255,0,255)|0,clamp(col[2]*255,0,255)|0,type,clamp(roof[0]*255,0,255)|0,clamp(roof[1]*255,0,255)|0,clamp(roof[2]*255,0,255)|0,clamp((lit==null?1:lit)*255,0,255)|0);this.n++;}
  pack(order){const n=order?order.length:this.n,b=new ArrayBuffer(n*40),F=new Float32Array(b),U=new Uint8Array(b);for(let i=0;i<n;i++){const s=order?order[i]:i;for(let k=0;k<8;k++)F[i*10+k]=this.f[s*8+k];for(let k=0;k<8;k++)U[i*40+32+k]=this.c[s*8+k];}return b;}
}
const D=(lon,lat,r,ang,w,hs)=>{const c=LL(lon,lat);const m={};let s=0;w.replace(/([vaomh])(\d+)/g,(_,k,n)=>{m[k]=+n;s+=+n;});return{x:c[0],z:c[1],r,a:ang*Math.PI/180,w:m,s,hs:hs||1};};
const DIST=[
  D(126.981,37.5695,6,-2,'o8m2',1.15),D(126.9835,37.5645,5,-6,'o8m2',1.2),D(126.9755,37.5635,4,0,'o9m1',1.1),D(126.996,37.567,5,-3,'m7o3',.75),D(127.004,37.5675,4,-3,'m8o2',.9),
  D(126.985,37.5812,4.2,6,'h9v1'),D(126.9695,37.5795,4,-4,'h4v6'),D(127.001,37.584,4.5,12,'v7m3'),D(126.996,37.593,5,-20,'v9a1',.8),D(127.014,37.576,5,-12,'v6m4'),D(127.016,37.567,5,-8,'a5m5',1.05),
  D(127.027,37.571,6,-14,'m4v4a2'),D(127.045,37.5815,6,-22,'a5m3v2',1.25),D(127.058,37.576,7,-18,'v6a3m1'),D(127.056,37.594,7,20,'v6a3m1'),D(127.078,37.594,8,-15,'v7a2m1'),D(127.09,37.605,8,10,'a5v5'),
  D(127.02,37.603,7,28,'a7v3',1.1),D(127.027,37.622,8,24,'v8m1a1'),D(127.032,37.641,9,16,'v7a2m1'),D(127.062,37.627,8,-10,'a7v3'),D(127.068,37.652,9,-14,'a10',1),D(127.045,37.665,10,14,'a7v3'),
  D(127.034,37.5615,5,-10,'m4a4v2',1.1),D(127.02,37.553,5,-25,'a8v2',1),D(127.018,37.543,4,-30,'a9v1',1),D(127.048,37.549,5,-28,'m6v3a1',.8),D(127.056,37.5425,5,-28,'m6v2a2',.95),D(127.049,37.5405,3,-28,'a8o2',2.0),
  D(127.071,37.541,5,-10,'m5a3v2',1.1),D(127.081,37.557,6,-8,'v9m1'),D(127.09,37.546,5,-12,'v6m2a2'),D(127.1,37.539,5,-35,'a8m2',1.2),
  D(127.135,37.543,7,-12,'v5a4m1'),D(127.152,37.553,8,-20,'a9m1',1.1),D(127.142,37.53,7,-14,'v6a4'),D(127.165,37.56,9,-15,'a9m1',1.1),D(127.108,37.532,5,-32,'a7m3',1.15),
  D(127.087,37.5165,5,-7,'a10',1.35),D(127.098,37.516,4,-7,'a6o3m1',1.35),D(127.083,37.507,5,-7,'a9m1',1.3),D(127.105,37.503,6,-24,'v6m2a2'),D(127.121,37.503,6,-24,'v5a4m1'),D(127.118,37.49,6,-24,'a8m2',1.25),D(127.123,37.481,5,-24,'o5a5',1),D(127.102,37.486,6,-20,'a9m1'),
  D(127.06,37.5075,5,-24,'o8m2',1.25),D(127.048,37.505,5,-24,'o6m3v1',1.1),D(127.037,37.501,5,-24,'o7m3',1.15),D(127.0275,37.498,4.5,-24,'o8m2',1.35),D(127.053,37.517,6,-24,'v5m4a1'),D(127.039,37.518,6,-24,'v5m5'),D(127.029,37.529,5,-34,'a10',.85),D(127.043,37.527,5,-22,'m5v3a2'),D(127.022,37.518,4,-24,'m5v4a1'),
  D(127.047,37.494,6,-24,'a7m2v1',1.35),D(127.064,37.496,6,-24,'a9m1',1.1),D(127.057,37.485,6,-20,'a10',.85),D(127.036,37.488,5,-24,'m5a3v2'),
  D(127.013,37.51,5,-18,'a10',1.05),D(126.997,37.5075,5,-12,'a9m1',1.3),D(127.0,37.499,5,-20,'a7v3',1.15),D(127.01,37.493,5,-20,'o5a3m2',.95),D(127.015,37.484,5,-20,'a5m3o2',1),D(126.99,37.487,6,-14,'v9m1'),
  D(126.983,37.503,5,-6,'v5a5'),D(126.968,37.487,7,10,'v7a3'),D(126.955,37.481,5,2,'v7m3'),D(126.955,37.506,6,18,'a6v4',1),D(126.94,37.507,6,26,'a5v5'),D(126.94,37.493,6,10,'v7a3'),D(126.929,37.484,5,0,'v6m4'),
  D(126.9265,37.5245,5,29.5,'o9m1',1.2),D(126.935,37.521,4.4,29.5,'a10',.85),D(126.919,37.529,4,29.5,'o7m3',.95),
  D(126.906,37.517,5,20,'m5o3a2',1),D(126.895,37.525,6,-24,'m4a4v2'),D(126.911,37.507,6,12,'v7a2m1'),D(126.897,37.486,6,-28,'o6m4',.8),D(126.882,37.477,6,-30,'o7m3',.8),D(126.904,37.496,5,-10,'v7a3'),D(126.888,37.503,6,20,'a5v5'),
  D(126.876,37.529,6,42,'a9m1',.95),D(126.866,37.519,6,35,'a9v1',.95),D(126.856,37.531,6,20,'v9a1'),D(126.845,37.545,7,12,'v7a3'),D(126.862,37.5495,5,-20,'a7v3'),D(126.832,37.565,8,20,'a5o5',.8),D(126.85,37.561,6,25,'a8m2',.85),D(126.84,37.512,9,10,'v7a3'),D(126.855,37.495,8,-8,'v6a4'),
  D(126.945,37.543,5,30,'o4a5m1',1.1),D(126.955,37.549,5,24,'a7v3',1.1),D(126.948,37.556,4.5,0,'a6m3v1',1.05),D(126.937,37.5575,4,6,'m7v3'),D(126.924,37.553,5,18,'m6v4',.9),D(126.912,37.557,6,-14,'v7m3'),D(126.928,37.568,5,10,'v9m1'),D(126.905,37.565,5,-20,'v5a5'),D(126.891,37.579,5,-36,'o9m1',1),D(126.914,37.578,6,-24,'a7v3',1),
  D(126.958,37.569,4,18,'a7v3',1.1),D(126.966,37.5635,3.6,10,'o5m3v2',.9),D(126.938,37.586,5,34,'v6a4'),D(126.922,37.596,7,38,'a5v5'),D(126.922,37.612,7,12,'v8a2'),D(126.915,37.635,9,0,'a9m1',.8),D(126.958,37.605,5,-30,'v9a1',.7),
  D(126.965,37.545,4.5,8,'v5a5'),D(126.9645,37.532,5,30,'o4a4m2',1.45),D(126.975,37.543,4.4,14,'v7a3'),D(126.993,37.5385,4.6,8,'v9m1',.8),D(127.003,37.537,4.4,-14,'v8a2',.8),D(126.971,37.5505,3.6,0,'o7m3',.9),D(126.998,37.5595,3.6,-10,'v6m4'),D(126.965,37.5215,3.6,16,'a10',1.05),
  D(127.13,37.60,8,10,'a7v3'),D(127.12,37.62,8,-10,'a8v2'),D(126.80,37.545,9,10,'v5a5'),D(126.80,37.60,9,-20,'a8v2'),D(126.835,37.64,10,20,'a9m1'),D(126.86,37.465,9,-20,'a6v4'),D(127.135,37.465,8,-24,'a7v3'),D(127.02,37.462,5,-10,'v7a3'),D(127.19,37.55,8,0,'a9m1'),D(127.14,37.58,6,-20,'a6v4'),D(126.87,37.60,8,-28,'v8a2',.6),D(126.80,37.51,10,14,'v6a4')
];
/* cx, cz, half w, half d, angle, kind : p park, s site */
const Z=(lon,lat,a,b,rot,k)=>{const c=LL(lon,lat);return{x:c[0],z:c[1],a,b,r:rot*Math.PI/180,k};};
const ZONES=[Z(126.9769,37.5750,2.9,1.15,0,'s'),Z(126.9769,37.5797,2.9,4.6,0,'s'),Z(126.9748,37.5868,1.9,1.5,0,'s'),Z(126.9769,37.5727,.85,3.3,0,'s'),Z(126.9777,37.5662,1.3,1.1,0,'s'),Z(126.9925,37.5808,3.1,4.1,0,'p'),Z(126.9942,37.5737,1.4,1.7,0,'p'),Z(126.9753,37.56,1.1,1,0,'s'),
  Z(127.0095,37.5665,3.1,1.9,0,'s'),Z(126.9825,37.5275,4.6,5.6,12,'p'),Z(127.0385,37.5445,3.4,2.3,-24,'p'),Z(127.0815,37.5497,3,2.2,0,'p'),Z(127.1215,37.5205,5.6,4.6,-20,'p'),Z(126.9222,37.5258,.95,3.5,29.5,'p'),Z(126.9142,37.5318,3,2.4,29.5,'s'),
  Z(126.9402,37.5198,1.25,1,29.5,'s'),Z(126.9268,37.5262,2.1,1.7,29.5,'s'),Z(126.897,37.568,3.4,3,0,'s'),Z(127.0755,37.5140,3.9,2.7,-10,'s'),Z(127.0592,37.5118,2.9,2.1,-24,'s'),Z(127.1015,37.5122,2,1.9,-7,'s'),
  Z(127.048,37.5092,1.5,1.2,-24,'p'),Z(126.9735,37.5015,2.4,1.9,0,'p'),Z(127.0098,37.5711,1.05,.75,0,'s'),Z(126.9715,37.5552,1.3,1.75,-6,'s'),Z(127.041,37.6215,2.6,2,0,'p'),Z(126.919,37.493,1.7,1.4,0,'p'),Z(126.961,37.545,1.1,.9,0,'p'),
  Z(126.885,37.5695,3,2,-35,'p'),Z(126.8765,37.5738,2.6,2,-35,'p'),Z(126.9873,37.5631,.72,.98,-11.5,'s'),Z(126.9685,37.5287,1.2,1.2,28.6,'s'),Z(126.9803,37.5227,2.2,1.75,-3,'s'),Z(126.9835,37.5703,.8,.65,0,'s'),Z(127.1165,37.5168,1.6,1.15,-51.6,'s'),Z(127.0277,37.5125,.01,.01,0,'s')];
const PAL={
  villa:[[.60,.38,.30],[.66,.45,.35],[.74,.66,.56],[.80,.74,.65],[.68,.66,.62],[.84,.81,.75],[.56,.50,.46],[.72,.57,.46]],
  vroof:[[.24,.50,.38],[.28,.55,.42],[.22,.45,.36],[.55,.55,.53],[.64,.63,.60],[.42,.43,.44],[.58,.36,.28],[.34,.48,.55]],
  apt:[[.90,.88,.83],[.86,.85,.82],[.88,.84,.77],[.82,.83,.84],[.91,.90,.88],[.85,.79,.72]],
  glass:[[.20,.30,.37],[.26,.37,.42],[.15,.22,.29],[.32,.42,.45],[.36,.33,.28],[.18,.29,.32]],
  stone:[[.74,.71,.65],[.66,.62,.56],[.82,.80,.76],[.55,.52,.49],[.70,.63,.55]]
};
const buildCity=(G,cv,q)=>drain(cityGen(G,cv,q));
function* cityGen(G,cv,q){
  const rn=mkRng(20260),B=new Inst(),trees=[],lamps=[],S=cv.width/320,g=cv.getContext('2d',{willReadFrequently:true});/* drawn by the processor: on the graphics chip this large picture made the intro skip */
  const pick=a=>a[(rn()*a.length)|0];
  g.fillStyle='rgb(0,62,0)';g.fillRect(0,0,cv.width,cv.height);g.setTransform(S,0,0,S,160*S,160*S);
  const zoneAt=(x,z,m)=>{for(const o of ZONES){const dx=x-o.x,dz=z-o.z,c=Math.cos(o.r),s=Math.sin(o.r),u=dx*c+dz*s,v=-dx*s+dz*c;if(Math.abs(u)<o.a+m&&Math.abs(v)<o.b+m)return o;}return null;};
  const nearHan=(x,z)=>{for(let i=0;i<G.han.length;i++){const p=G.han[i];if((p[0]-x)**2+(p[1]-z)**2<(p[2]+4.4)**2)return true;}return false;};
  const near=(x,z)=>{let b=0,bd=1e9;for(let i=0;i<DIST.length;i++){const d=DIST[i],e=((x-d.x)**2+(z-d.z)**2)/(d.r*d.r);if(e<bd){bd=e;b=i;}}return b;};
  const edge=(x,z)=>Math.hypot((x-3)/150,(z+8)/152);
  const tree=(x,z,s,kind)=>{let h=G.h(x,z);if(h<.06)return;const M=G.mt.at(x,z);if(M>4){const av=(G.h(x+.6,z)+G.h(x-.6,z)+G.h(x,z+.6)+G.h(x,z-.6))/4;if(h-av>.16||G.rock(x,z)>.30)return;/* bare summits */h=Math.min(h,av-.06*sst(4,9,M));}trees.push(x,h-(M>1?Math.min(.17,s*.27):.04),z,s,rn(),kind);};
  const ok=(x,z,hw,mtMax,zi)=>{const s=G.sdf.at(x,z);if(s<3.25+hw*.5&&s<14){let han=false;/* small streams have no riverside highway */
      if(s<.55+hw)return false;if(G.rf.at(x,z)<.16+hw*.75)return false;}
    if(G.rf.at(x,z)<.14+hw*.8)return false;if(G.mt.at(x,z)>mtMax)return false;if(zoneAt(x,z,hw*.7))return false;return near(x,z)===zi;};
  const OG=.32,ON=Math.ceil(300/OG),occ=new Uint8Array(ON*ON);const mark=(x,z,r)=>{const i0=Math.floor((x-r+150)/OG),i1=Math.floor((x+r+150)/OG),j0=Math.floor((z-r+155)/OG),j1=Math.floor((z+r+155)/OG);for(let j=Math.max(0,j0);j<=Math.min(ON-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(ON-1,i1);i++)occ[j*ON+i]=1;};
  const busy=(x,z,r)=>{const i0=Math.floor((x-r+150)/OG),i1=Math.floor((x+r+150)/OG),j0=Math.floor((z-r+155)/OG),j1=Math.floor((z+r+155)/OG);if(i0<0||j0<0||i1>=ON||j1>=ON)return true;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(occ[j*ON+i])return true;return false;};
  /* keep sight lines to the monuments open */
  const CAPS=[[-11.5,-44,8.6,.42],[-11.5,-37,5.6,.95],[-11.5,-40,14,1.7],[17.2,-29.4,5.6,.62],[17.2,-29.4,9,1.3],[-13,-22.2,3.2,.36],[17.5,-34.5,3,.45],[75.5,28.9,8,1.1],[-82,-31,8,.8],[-67,9.1,5.5,.7],[99,30.5,5.2,1.7],[-44,22.4,2.6,1.2],[-2.38,-25.3,2.2,.36],[-14.6,-16.6,2.8,.62],[-19,12.5,3.4,.75],[-8.5,21.2,2.6,.42],[-5.73,-32.6,2.3,.55],[31.9,47.4,2.7,1.0],[111.6,25.8,2.6,.6]];
  const put=(x,z,rot,sx,h,sz,type,col,roof,lit)=>{for(const k of CAPS)if(h>k[3]&&(x-k[0])**2+(z-k[1])**2<k[2]*k[2])h=k[3]*(.8+.2*h2(x*9,z*9));mark(x,z,Math.min(.62,Math.max(sx,sz)*.42));const y=Math.min(G.h(x,z),G.h(x+sx*.4,z+sz*.4),G.h(x-sx*.4,z-sz*.4))-.05;B.add(x,y,z,rot,sx,h+.05,sz,rn(),col,type,roof,lit);return y+h+.05;};
  /* lawns, car parks and paved forecourts: flat slabs that follow the ground */
  const pad=(x,z,rot,sx,sz,type,tint)=>{const c=Math.cos(rot),s=Math.sin(rot),P=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[0,0]].map(o=>{const a=o[0]*sx,b=o[1]*sz;return[x+a*c+b*s,z-a*s+b*c];}),H=P.map(p=>G.h(p[0],p[1])),hi=Math.max(...H),lo=Math.min(...H);if(hi-lo>.075||lo<.08)return false;for(const p of P)if(G.rf.at(p[0],p[1])<.10||G.sdf.at(p[0],p[1])<.7||zoneAt(p[0],p[1],.05))return false;
    const y=lo-.05,h=hi-y+(type===T.LAWN?.022:.012);B.add(x,y,z,rot,sx,h,sz,rn(),tint||[.42,.41,.39],type,[.4,.4,.4],0);return y+h;};
  const CARC=[[.90,.90,.90],[.14,.14,.15],[.58,.60,.62],[.33,.35,.38],[.80,.80,.78],[.18,.28,.50],[.50,.12,.10]];
  const BW=4.3,BH=3.3,ST=.36;
  for(let di=0;di<DIST.length;di++){const d=DIST[di];yield .42*di/DIST.length;const ca=Math.cos(d.a),sa=Math.sin(d.a),N=Math.ceil(d.r*2.1/BH);
    for(let j=-N;j<=N;j++)for(let i=-N;i<=N;i++){if(i===-N&&!(j&3))yield .42*di/DIST.length;const lx=(i+(j&1?.5:0)*(h2(di,j)>.5?1:0))*(BW+ST),lz=j*(BH+ST),X=d.x+lx*ca-lz*sa,Zz=d.z+lx*sa+lz*ca;
      if(near(X,Zz)!==di)continue;const e=edge(X,Zz);if(e>1.02)continue;const far=e>.72;
      const s=G.sdf.at(X,Zz);if(s<-1)continue;const mh=G.mt.at(X,Zz);if(mh>1.9)continue;
      g.save();g.translate(X,Zz);g.rotate(d.a);
      let u=rn()*d.s,t='v';for(const k in d.w){u-=d.w[k];if(u<=0){t=k;break;}}
      if(mh>.55&&t!=='h')t='v';
      g.fillStyle=t==='a'?'rgb(0,150,70)':t==='v'?'rgb(0,96,0)':t==='h'?'rgb(0,120,10)':'rgb(0,205,0)';g.fillRect(-BW/2,-BH/2,BW,BH);
      const W=(a,b)=>[X+a*ca-b*sa,Zz+a*sa+b*ca];
      if(t==='v'||t==='h'){const cs=far?.86:.62,nx=Math.floor(BW/cs),nz=Math.floor(BH/(cs*.93));g.fillStyle='rgb(0,30,0)';for(let b=1;b<nz;b+=2)g.fillRect(-BW/2,-BH/2+(b+.5)*BH/nz+ .0,BW,.07);
        for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){if(rn()<.05){if(!far&&q>.8){const g2=W(-BW/2+(a+.5)*BW/nx,-BH/2+(b+.5)*BH/nz);if(near(g2[0],g2[1])===di&&G.mt.at(g2[0],g2[1])<.5&&G.sdf.at(g2[0],g2[1])>1.2&&pad(g2[0],g2[1],-d.a,cs*.84,cs*.76,T.LAWN))for(let k=0;k<3;k++)tree(g2[0]+(rn()-.5)*.34,g2[1]+(rn()-.5)*.30,.17+rn()*.12,rn()<.25?1:0);}continue;}const p=W(-BW/2+(a+.5)*BW/nx+(rn()-.5)*.08,-BH/2+(b+.5)*BH/nz+(rn()-.5)*.06);
          if(!ok(p[0],p[1],cs*.35,t==='h'?.6:1.15,di)){if(G.mt.at(p[0],p[1])>.35&&G.sdf.at(p[0],p[1])>1&&G.rf.at(p[0],p[1])>.3&&rn()<.4)tree(p[0],p[1],.42+rn()*.2,0);continue;}
          if(t==='h'){G.hanok.push([p[0],G.h(p[0],p[1]),p[1],-d.a+(rn()<.3?Math.PI/2:0),.5+rn()*.12,.3+rn()*.06]);continue;}
          const main=G.rf.at(p[0],p[1])<.95,f=cs*.93;
          if(main&&rn()<.75){const h=(.42+rn()*rn()*1.25)*(d.hs*.5+.5);const c=rn()<.4?pick(PAL.glass):pick(PAL.stone);put(p[0],p[1],-d.a,f*(.78+rn()*.18),h,f*(.8+rn()*.15),T.MID,c,pick(PAL.vroof),1);continue;}
          const h=.2+rn()*.2+(rn()<.08?.3:0),sx=f*(.72+rn()*.2),sz=f*(.7+rn()*.22),r=-d.a+(rn()-.5)*.08,top=put(p[0],p[1],r,sx,h,sz,T.VILLA,pick(PAL.villa),pick(PAL.vroof),1);
          if(!far&&rn()<.55*q)B.add(p[0]+(rn()-.5)*sx*.4,top-.01,p[1]+(rn()-.5)*sz*.4,r,sx*.34,.06+rn()*.04,sz*.3,rn(),pick(PAL.villa),T.PLAIN,rn()<.25?[.86,.72,.2]:[.62,.61,.58],0);}}
      else if(t==='a'){const col=pick(PAL.apt),acc=pick([[.36,.46,.58],[.62,.42,.34],[.40,.50,.44],[.55,.55,.58],[.72,.56,.36],[.30,.36,.46]]),tower=rn()<.33,H=(.95+rn()*.95)*d.hs*(tower?1.35:1),nr=3,yaw=-d.a+(rn()<.18?Math.PI/2:0);
        if(tower||yaw!==-d.a){for(let b=0;b<2;b++)for(let a=0;a<3;a++){const p=W(-BW/2+(a+.5)*BW/3+(b?.25:-.25),-BH/2+(b+.5)*BH/2);if(!ok(p[0],p[1],.34,.75,di))continue;const h=H*(.88+rn()*.2);
              const tp=put(p[0],p[1],yaw,.72,h,.34,T.APT,col,acc,1);put(p[0],p[1],yaw+Math.PI/2,.62,h*.985,.34,T.APT,col,acc,1);B.add(p[0],tp-.01,p[1],yaw,.3,.12,.24,rn(),acc,T.PLAIN,[.7,.7,.68],0);
              if(!far&&q>.8&&pad(p[0],p[1],yaw,1.30,.98,T.LAWN)){for(const o of[[-.54,-.36],[.54,.36],[-.54,.36],[.54,-.36]])if(rn()<.62)tree(p[0]+o[0]*Math.cos(yaw)+o[1]*Math.sin(yaw),p[1]-o[0]*Math.sin(yaw)+o[1]*Math.cos(yaw),.20+rn()*.12,rn()<.14?1:0);}}}
        else for(let b=0;b<nr;b++)for(let a=0;a<3;a++){const p=W(-BW/2+(a+.5)*BW/3+(rn()-.5)*.1,-BH/2+(b+.5)*BH/nr);if(!ok(p[0],p[1],.42,.75,di))continue;const h=H*(b===0?.94:1);
              const tp=put(p[0],p[1],yaw,1.18,h,.27,T.APT,col,acc,1);for(const o of[-.3,.3])B.add(p[0]+ca*o,tp-.01,p[1]+sa*o,yaw,.2,.08,.2,rn(),col,T.PLAIN,[.72,.72,.7],0);
              if(!far&&q>.8){const at=(u,v)=>[p[0]+u*ca-v*sa,p[1]+u*sa+v*ca],l=at(0,.31),k=at(0,-.34);if(pad(l[0],l[1],yaw,1.24,.27,T.LAWN))for(const u of[-.46,-.15,.16,.47])if(rn()<.55){const t=at(u+(rn()-.5)*.1,.33+(rn()-.5)*.08);tree(t[0],t[1],.17+rn()*.12,rn()<.14?1:0);}
                const y=pad(k[0],k[1],yaw,1.24,.36,T.PARK);if(y)for(let c=0;c<14;c++)if(rn()<.42){const r=c%2?-.10:.10,u=-.53+(c>>1)*.177,m=at(u,-.34+r*.95);B.add(m[0],y-.002,m[1],yaw+Math.PI/2,.135+rn()*.015,.050+rn()*.012,.062,rn(),pick(CARC),T.CAR,[.1,.1,.1],0);}}}
        for(let k=0;k<(far?3:9)*q;k++){const p=W((rn()-.5)*BW,-BH/2+(Math.floor(rn()*4))*BH/3+(rn()-.5)*.1);if(G.rf.at(p[0],p[1])>.2&&G.sdf.at(p[0],p[1])>1.2&&!zoneAt(p[0],p[1],.1)&&near(p[0],p[1])===di)tree(p[0],p[1],.24+rn()*.14,rn()<.12?1:0);}}
      else{const off=t==='o',nx=off?3:4,nz=off?2:3;for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){const p=W(-BW/2+(a+.5)*BW/nx,-BH/2+(b+.5)*BH/nz);const fx=BW/nx,fz=BH/nz;
          if(!ok(p[0],p[1],off?.5:.38,.75,di)){continue;}
          if(!far&&q>.8&&pad(p[0],p[1],-d.a,fx*.985,fz*.97,T.PLAZA,off?[.60,.58,.55]:[.50,.49,.47])&&rn()<(off?.85:.5))for(const o of[[-.46,-.44],[.46,-.44],[-.46,.44],[.46,.44]])if(rn()<.6)tree(p[0]+o[0]*fx*ca-o[1]*fz*sa,p[1]+o[0]*fx*sa+o[1]*fz*ca,.15+rn()*.08,rn()<.12?1:0);
          const r=rn();if(off){let h=(1.0+3.1*Math.pow(r,2.3)+rn()*.5)*d.hs;const gl=rn()<.62,col=gl?pick(PAL.glass):pick(PAL.stone),ty=gl?T.GLASS:T.STONE;let sx=fx*(.62+rn()*.24),sz=fz*(.58+rn()*.26);if(h>2.4){sx=Math.min(sx,1.05);sz=Math.min(sz,1.05);}
            const rv=.62+rn()*.2,rf=[rv,rv*.99,rv*.965];
            if(rn()<.35&&h>1.5){const ph=.3+rn()*.3;put(p[0],p[1],-d.a,Math.min(fx*.92,sx*1.35),ph,Math.min(fz*.92,sz*1.35),T.MID,pick(PAL.stone),rf,1);}
            let tp;if(h>2&&rn()<.4){const h1=h*(.55+rn()*.25);put(p[0],p[1],-d.a,sx,h1,sz,ty,col,rf,1);tp=put(p[0],p[1],-d.a,sx*.76,h,sz*.78,ty,col,rf,1);sx*=.76;sz*=.78;}else tp=put(p[0],p[1],-d.a,sx,h,sz,ty,col,rf,1);
            B.add(p[0],tp-.01,p[1],-d.a,sx*.62,.07+rn()*.09,sz*.6,rn(),[.55,.56,.57],T.PLAIN,[.45,.46,.47],0);
            if(!far&&rn()<.6)B.add(p[0]+sx*.2*ca,tp+.02,p[1]+sx*.2*sa,-d.a,sx*.18,.14,sz*.2,rn(),[.72,.72,.7],T.PLAIN,[.6,.6,.6],0);
            if(h>3.1&&tp>2.6)lamps.push(p[0],tp+.2,p[1],.42,1,.12,.08,2+rn());}
          else{const h=(.42+rn()*rn()*1.5)*d.hs,sx=fx*(.72+rn()*.18),sz=fz*(.72+rn()*.18);const tp=put(p[0],p[1],-d.a,sx,h,sz,T.MID,rn()<.45?pick(PAL.glass):pick(PAL.stone),pick(PAL.vroof),1);if(!far&&rn()<.6*q)B.add(p[0],tp-.01,p[1],-d.a,sx*.4,.08,sz*.36,rn(),[.6,.6,.58],T.PLAIN,[.5,.5,.5],0);}}}
      g.restore();}
  }
  for(let z=-140;z<128;z+=(yield .42+.18*(z+140)/268,.66))for(let x=-138;x<142;x+=.66){const X=x+(rn()-.5)*.16,Zz=z+(rn()-.5)*.16;if(edge(X,Zz)>1)continue;const mh=G.mt.at(X,Zz),sd=G.sdf.at(X,Zz);if(mh>1.3||sd<.9)continue;if(G.rf.at(X,Zz)<.34||(sd<3.4&&G.rf.at(X,Zz)>-1&&nearHan(X,Zz)))continue;if(busy(X,Zz,.24)||zoneAt(X,Zz,.3))continue;
    if(mh>.62&&rn()<.75||rn()<.10){tree(X,Zz,.36+rn()*.2,rn()<.1?1:0);continue;}const d=DIST[near(X,Zz)],f=.52+rn()*.1,main=G.rf.at(X,Zz)<.95;const top=put(X,Zz,-d.a+(rn()-.5)*.1,f,main?.4+rn()*.5:.2+rn()*.2,f*(.8+rn()*.2),main?T.MID:T.VILLA,pick(main?PAL.stone:PAL.villa),pick(PAL.vroof),1);if(rn()<.4*q)B.add(X,top-.01,Zz,-d.a,f*.32,.07,f*.3,rn(),pick(PAL.villa),T.PLAIN,[.6,.6,.57],0);}
  /* rooftop water tanks and air conditioners, cars parked in the back streets: only drawn close up */
  {const n0=B.n,TK=[[.86,.70,.16],[.20,.40,.62],[.78,.79,.78],[.62,.64,.62]],PC=[[.90,.90,.90],[.14,.14,.15],[.58,.60,.62],[.33,.35,.38],[.80,.80,.78],[.18,.28,.50],[.50,.12,.10]];
    for(let i=0;i<n0;i++){if(!(i&2047))yield .62;const t=B.c[i*8+3];if(t===T.PLAIN||t>4||rn()>q)continue;const f=i*8,x=B.f[f],z=B.f[f+2],r=B.f[f+3],sx=B.f[f+4],sy=B.f[f+5],sz=B.f[f+6];if(edge(x,z)>.74||Math.min(sx,sz)<.3)continue;const y=B.f[f+1]+sy-.004,c=Math.cos(r),s=Math.sin(r),at=(u,v)=>[x+u*sx*c+v*sz*s,z-u*sx*s+v*sz*c];
      if(t===T.VILLA){if(rn()<.55){const p=at(rn()<.5?-.32:.32,rn()<.5?-.30:.30);B.add(p[0],y,p[1],r,.062,.050+rn()*.02,.062,rn(),pick(TK),T.PLAIN,[.72,.72,.70],0);}if(rn()<.40){const p=at(.10+rn()*.2,-.34);B.add(p[0],y,p[1],r,.036,.030,.022,rn(),[.80,.80,.78],T.PLAIN,[.60,.61,.61],0);}}
      else if(t===T.MID||t===T.STONE||t===T.GLASS){const k=1+(rn()*4|0),v=rn()<.5?-.39:.39;for(let j=0;j<k;j++){const p=at(-.30+j*.17,v);B.add(p[0],y,p[1],r,.055,.045,.040,rn(),[.74,.75,.75],T.PLAIN,[.44,.46,.47],0);}}}
    for(let z=-120;z<110;z+=(yield .64+.06*(z+120)/230,.86))for(let x=-112;x<122;x+=.86){if(rn()>.52*q)continue;const X=x+rn()*.8,Y=z+rn()*.8;if(edge(X,Y)>.76||G.sdf.at(X,Y)<2.4||G.mt.at(X,Y)>.7||G.rf.at(X,Y)<.16||busy(X,Y,.05))continue;const o=zoneAt(X,Y,.1);if(o)continue;const a=-DIST[near(X,Y)].a+(rn()<.3?Math.PI/2:0),k=rn()<.35?2+(rn()*3|0):1;for(let j=0;j<k;j++)B.add(X+Math.sin(a)*j*.092,G.h(X,Y)+.004,Y+Math.cos(a)*j*.092,a,.135+rn()*.02,.050+rn()*.012,.062,rn(),pick(PC),T.CAR,[.1,.1,.1],0);}}
  /* zones and lakeside green on the ground map */
  for(const o of ZONES){yield .72;g.save();g.translate(o.x,o.z);g.rotate(o.r);g.fillStyle=o.k==='p'?'rgb(0,40,255)':'rgb(0,225,0)';g.fillRect(-o.a,-o.b,o.a*2,o.b*2);
    if(o.k==='p'){g.strokeStyle='rgb(0,170,60)';g.lineWidth=.09;for(let k=0;k<3;k++){g.beginPath();g.ellipse((h2(k,o.x)-.5)*o.a*.6,(h2(o.z,k)-.5)*o.b*.6,o.a*(.35+.2*k),o.b*(.3+.22*k),k,0,7);g.stroke();}
      const c=Math.cos(o.r),s=Math.sin(o.r),n=Math.floor(o.a*o.b*4*1.7*q);for(let i=0;i<n;i++){const u=(rn()*2-1)*o.a,v=(rn()*2-1)*o.b;if(fbm((o.x+u)*.5,(o.z+v)*.5,2)<.46)continue;const x=o.x+u*c-v*s,z=o.z+u*s+v*c;if(G.sdf.at(x,z)>.5&&G.rf.at(x,z)>.25&&G.mt.at(x,z)<3)tree(x,z,.36+rn()*.22,rn()<.16?1:0);}}
    g.restore();}
  /* arterials with lane markings */
  g.lineJoin='round';g.lineCap='butt';const path=r=>{g.beginPath();r.p.forEach((p,i)=>i&&!r.tn[i]?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));};
  for(const r of G.roads){if(!r.tr)continue;path(r);g.strokeStyle='rgb(0,215,0)';g.lineWidth=r.w+.16;g.stroke();}
  for(const r of G.roads){if(!r.tr)continue;path(r);g.strokeStyle='rgb(255,0,0)';g.lineWidth=r.w;g.stroke();}
  for(const r of G.roads){if(!r.tr)continue;path(r);g.strokeStyle='rgb(255,200,0)';g.lineWidth=.03;g.stroke();if(r.w>.38){g.setLineDash([.16,.16]);g.strokeStyle='rgb(255,120,0)';for(const o of[-.25,.25]){g.beginPath();r.p.forEach((p,i)=>{const a=r.p[Math.max(0,i-1)],b=r.p[Math.min(r.p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=p[0]-(b[1]-a[1])/l*o*r.w,z=p[1]+(b[0]-a[0])/l*o*r.w;i&&!r.tn[i]?g.lineTo(x,z):g.moveTo(x,z);});g.stroke();}g.setLineDash([]);}}
  /* forests */
  for(let z=WZ0+6;z<WZ1-6;z+=(yield .74+.20*(z-WZ0)/(WZ1-WZ0),.44/Math.sqrt(q)))for(let x=WX0+6;x<WX1-6;x+=.44/Math.sqrt(q)){const X=x+(rn()-.5)*.44,Y=z+(rn()-.5)*.44,m=G.mt.at(X,Y);if(m<.5)continue;const ed=edge(X,Y);if(ed>1.30||ed>.98&&rn()<.50)continue;
    if(m<1.2&&near(X,Y)>=0&&m<.62+.5*rn())continue;const sl=Math.hypot(G.mt.at(X+.6,Y)-G.mt.at(X-.6,Y),G.mt.at(X,Y+.6)-G.mt.at(X,Y-.6))/1.2;if(m>5.5&&sl>.95+(.5-rn())*.7)continue;if(m>9.5&&rn()<.55)continue;if(zoneAt(X,Y,0)||G.rf.at(X,Y)<.35)continue;const big=sst(.7,2.2,m);tree(X,Y,lerp(.32,.46,big)+rn()*lerp(.16,.22,big),rn()<.05?1:0);}
  /* thickets that close the gaps on the two hills seen from close by */
  if(q>.8)for(const c of[[126.9882,37.5512,9],[126.974,37.5925,9.5],[126.9595,37.578,6]]){const o=LL(c[0],c[1]);for(let z=-c[2];z<c[2];z+=(yield .95,.30))for(let x=-c[2];x<c[2];x+=.30){const X=o[0]+x+(rn()-.5)*.3,Y=o[1]+z+(rn()-.5)*.3,m=G.mt.at(X,Y);if(x*x+z*z>c[2]*c[2]||m<.9||m>7||zoneAt(X,Y,0)||G.rf.at(X,Y)<.3||busy(X,Y,.12))continue;tree(X,Y,.20+rn()*.16,rn()<.06?1:0);}}
  /* street trees */
  for(const r of G.roads){yield .97;if(!r.tr||r.riv)continue;for(let i=2;i<r.p.length-2;i++){const p=r.p[i],a=r.p[i-1];if(r.el[i]||edge(p[0],p[1])>.86)continue;const l=Math.hypot(p[0]-a[0],p[1]-a[1])||1,nx=-(p[1]-a[1])/l,nz=(p[0]-a[0])/l;for(const s of[-1,1])for(let k=0;k<2;k++){if(rn()>.72*q)continue;const o=(r.w/2+.085)*s,u=(k-.5)*.4,x=p[0]+nx*o+nz*u,z=p[1]+nz*o-nx*u;if(G.sdf.at(x,z)<.6||G.rf.at(x,z)<.05)continue;tree(x,z,.155+rn()*.075,rn()<.10?1:0);}}}
  /* riverside parks */
  G.han.forEach((p,i)=>{if(!i||i>=G.han.length-1||Math.abs(p[0])>140)return;const a=G.han[i-1],b=G.han[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;for(const sd of[1,-1])for(let k=0;k<5*q;k++){const o=(p[2]+.7+rn()*1.25)*sd,u=(rn()-.5)*2.6,x=p[0]+tz*o+tx*u,z=p[1]-tx*o+tz*u;if(G.sdf.at(x,z)<.45||G.rf.at(x,z)<.2)continue;const yeo=x>-72&&x<-40&&z>2&&z<24;tree(x,z,.2+rn()*.16,yeo||rn()<.16?1:0);}});
  for(const L of LAKES.slice(0,2)){const c=LL(L[0],L[1]);for(let k=0;k<34;k++){const a=k/34*6.283;tree(c[0]+Math.cos(a)*(L[2]+.42),c[1]+Math.sin(a)*(L[3]+.4),.24+rn()*.08,1);}}
  for(const L of ISLES){const c=LL(L[0],L[1]),n=L===ISLES[2]?10:34;for(let k=0;k<n;k++){const a=rn()*6.28,r=Math.sqrt(rn())*.75,u=Math.cos(a)*r*L[2],v=Math.sin(a)*r*L[3],ca=Math.cos(L[4]),sa=Math.sin(L[4]);tree(c[0]+u*ca-v*sa,c[1]+u*sa+v*ca,.28+rn()*.16,0);}}
  /* street lamps */
  for(const r of G.roads){if(!r.tr)continue;for(let i=1,k=0;i<r.p.length-1;i++){const p=r.p[i],a=r.p[i-1];if(edge(p[0],p[1])>1||r.tn[i])continue;const l=Math.hypot(p[0]-a[0],p[1]-a[1])||1,o=(r.w/2+.03)*(i&1?1:-1),br=r.el[i];lamps.push(p[0]-(p[1]-a[1])/l*o,r.y[i]+.17,p[1]+(p[0]-a[0])/l*o,br?.17:.14,1,br?.80:.70,br?.55:.38,0);if(br)lamps.push(p[0]+(p[1]-a[1])/l*o,r.y[i]+.17,p[1]-(p[0]-a[0])/l*o,.17,1,.8,.55,0);}}
  return{B,trees,lamps,edge,rn,near};
}
