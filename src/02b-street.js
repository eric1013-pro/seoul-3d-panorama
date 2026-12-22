/* ---------- streets: road surface, junctions, signals, people ---------- */
/* one clock for the lamps, the cars and the people who cross: u is the place in the cycle, green under .40, amber under .45 */
const CYCLE=36,sigU=(t,off,ax)=>{const u=t/CYCLE+off+ax*.5;return u-Math.floor(u);};
Object.assign(T,{SIGN:43,SIGL:44,RAIL:45,ACU:46});
function* streetGen(G,q,edge){
  const R=G.roads,Z=R.map(()=>[]),J=[],par=[],find=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a;};
  /* where arterials meet on the ground */
  const H=new Map(),key=(x,z)=>((x+400)/2|0)*1000+((z+400)/2|0);
  R.forEach((r,ri)=>{if(!r.tr||r.riv)return;for(let i=0;i<r.p.length-1;i++){if(r.el[i]||r.el[i+1]||r.tn[i]||r.tn[i+1])continue;const k=key((r.p[i][0]+r.p[i+1][0])/2,(r.p[i][1]+r.p[i+1][1])/2);if(!H.has(k))H.set(k,[]);H.get(k).push([ri,i]);}});yield 0;
  const meet=(ri,i,u,rj,j,v)=>{const a=R[ri],b=R[rj],ax=a.p[i+1][0]-a.p[i][0],az=a.p[i+1][1]-a.p[i][1],bx=b.p[j+1][0]-b.p[j][0],bz=b.p[j+1][1]-b.p[j][1],la=Math.hypot(ax,az),lb=Math.hypot(bx,bz),sn=Math.abs(ax*bz-az*bx)/la/lb,cs=Math.abs(ax*bx+az*bz)/la/lb;if(sn<.30||Math.abs(a.y[i]-b.y[j])>.16)return;
    const x=lerp(a.p[i][0],a.p[i+1][0],u),z=lerp(a.p[i][1],a.p[i+1][1],u);let k=J.findIndex(o=>Math.hypot(o.x-x,o.z-z)<.95);if(k<0){k=J.length;J.push({x,z,dx:ax/la,dz:az/la,off:h2(k*7+3,k*13+5)*.5});}
    const hA=Math.min(1.1,(b.w/2+.02)/sn+a.w/2*cs/sn),hB=Math.min(1.1,(a.w/2+.02)/sn+b.w/2*cs/sn),axis=(dx,dz)=>Math.abs(dx*J[k].dx+dz*J[k].dz)>.72?0:1,sa=lerp(a.len[i],a.len[i+1],u),sb=lerp(b.len[j],b.len[j+1],v);
    Z[ri].push([sa-hA,sa+hA,k,axis(ax/la,az/la)]);Z[rj].push([sb-hB,sb+hB,k,axis(bx/lb,bz/lb)]);};
  for(const[k,L]of H){for(let e=-1;e<=1;e++)for(let f=-1;f<=1;f++){const M=H.get(k+e*1000+f);if(!M)continue;for(const[ri,i]of L)for(const[rj,j]of M){if(rj<=ri)continue;const a=R[ri].p[i],b=R[ri].p[i+1],c=R[rj].p[j],d=R[rj].p[j+1],rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;if(Math.abs(den)<1e-6)continue;const u=((c[0]-a[0])*sz-(c[1]-a[1])*sx)/den,v=((c[0]-a[0])*rz-(c[1]-a[1])*rx)/den;if(u<0||u>=1||v<0||v>=1)continue;meet(ri,i,u,rj,j,v);}}}
  yield .1;
  for(let i=0;i<Z.length;i++){const L=Z[i].sort((a,b)=>a[0]-b[0]),o=[];for(const z of L){const p=o[o.length-1];if(p&&z[0]<p[1]+.42)p[1]=Math.max(p[1],z[1]);else o.push(z.slice());}R[i].zn=Z[i]=o.filter(z=>z[0]>.25&&z[1]<R[i].L-.25);}
  /* the ribbon: kerb, pavement and a strip of asphalt that knows how far the next junction is */
  const V=[],I=[],NV=11;const at=(r,s)=>{let i=clamp(s/.8|0,0,r.p.length-2);while(i>0&&r.len[i]>s)i--;while(i<r.p.length-2&&r.len[i+1]<s)i++;const t=clamp((s-r.len[i])/(r.len[i+1]-r.len[i]||1),0,1),n=k=>{const a=r.p[Math.max(0,k-1)],b=r.p[Math.min(r.p.length-1,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l];},a=n(i),b=n(i+1);let dx=lerp(a[0],b[0],t),dz=lerp(a[1],b[1],t);const l=Math.hypot(dx,dz)||1;return{x:lerp(r.p[i][0],r.p[i+1][0],t),z:lerp(r.p[i][1],r.p[i+1][1],t),y:lerp(r.y[i],r.y[i+1],t),dx:dx/l,dz:dz/l,el:r.el[i]||r.el[i+1],tn:r.tn[i]||r.tn[i+1],i};};G.roadAt=at;
  for(let ri=0;ri<R.length;ri++){const r=R[ri];if(!r.tr)continue;const W=r.w/2,L=Z[ri],S=[];for(let i=0;i<r.p.length;i++)S.push([r.len[i],0]);L.forEach((z,k)=>{for(const e of[z[0],z[1]])S.push([e-5e-4,0],[e+5e-4,0]);S.push([(z[0]+z[1])/2,0]);const n=L[k+1];if(n){const m=(z[1]+n[0])/2;S.push([m-5e-4,0],[m+5e-4,0]);}});S.sort((a,b)=>a[0]-b[0]);let prev=-1;
    for(const[s]of S){const p=at(r,s);if(p.tn){prev=-1;continue;}let dj=9,jd=1;for(const z of L){const d=s<z[0]?z[0]-s:s>z[1]?s-z[1]:-Math.min(s-z[0],z[1]-s);if(Math.abs(d)<Math.abs(dj)||d<0){dj=d;jd=s<(z[0]+z[1])/2?1:-1;}if(d<0)break;}
      const open=dj<0,sw=open||p.el?0:.085,ch=sw?.008:0,y=p.y+.004,nx=-p.dz,nz=p.dx,b=V.length/NV;for(const[l,h,ny]of[[-W-sw,-.09,0],[-W-sw,ch,1],[-W,ch,1],[-W,0,1],[W,0,1],[W,ch,1],[W+sw,ch,1],[W+sw,-.09,0]])V.push(p.x+nx*l,y+(p.el&&h<0?0:h),p.z+nz*l,ny?0:Math.sign(l)*nx,ny,ny?0:Math.sign(l)*nz,l,s,dj,jd,W);
      if(prev>=0)for(let k=0;k<7;k++){const a=prev+k,c=b+k;I.push(a,a+1,c+1,a,c+1,c);}prev=b;}
    yield .1+.4*ri/R.length;}
  /* signals: a mast on the right of the far side, an arm over the lanes */
  const mast=[];R.forEach((r,ri)=>{if(!r.tr)return;for(const z of Z[ri])for(const d of[1,-1]){const p=at(r,d>0?z[1]+.06:z[0]-.06);if(p.el||p.tn)continue;const W=r.w/2;mast.push({x:p.x,y:p.y+.012,z:p.z,dx:p.dx*d,dz:p.dz*d,W,sd:J[z[2]].off*.999+z[3]*.5});}});
  /* people: x,y,z,seed, path x, path z, kind (0 strolls, 1+ crosses with the signal), size */
  const P=[],rn=mkRng(611),add=(x,y,z,vx,vz,k,s)=>{P.push(x,y,z,rn(),vx,vz,k,s||(.026+rn()*.008));};
  for(let ri=0;ri<R.length;ri++){const r=R[ri];if(!r.tr||r.riv)continue;const W=r.w/2;for(let s=1;s<r.L-1;s+=.62){const p=at(r,s);if(p.el||p.tn||edge(p.x,p.z)>.72||Z[ri].some(z=>s>z[0]-.1&&s<z[1]+.1))continue;const e=(rn()-.5)*.5;for(const sd of[1,-1])if(rn()<.62*q){const o=(W+.022+rn()*.042)*sd,n=rn()<.3?2:1;let L=.5;for(const z of Z[ri])L=Math.min(L,Math.max(z[0]-s-e,s+e-z[1],0));const g=(rn()<.5?-1:1)*Math.max(.05,L*(.6+.35*rn()));for(let k=0;k<n;k++)add(p.x-p.dz*(o+k*.014*sd)+p.dx*e,p.y+.012,p.z+p.dx*(o+k*.014*sd)+p.dz*e,p.dx*g,p.dz*g,0);}}
    for(const z of Z[ri])for(const d of[1,-1]){const p=at(r,d>0?z[0]-.062:z[1]+.062);if(p.el||p.tn||edge(p.x,p.z)>.72)continue;const n=Math.round((5+rn()*6)*q),o=W+.035;for(let k=0;k<n;k++){const u=(rn()-.5)*.058,sd=rn()<.5?1:-1;add(p.x-p.dz*o*sd+p.dx*u,p.y+.006,p.z+p.dx*o*sd+p.dz*u,p.dz*2*o*sd,-p.dx*2*o*sd,1+J[z[2]].off*.999+z[3]*.5);}}
    yield .5+.3*ri/R.length;}
  /* visitors at the places people go to: lon, lat, half width, half depth, turn, count */
  for(const c of[[126.9769,37.5789,1.7,4.2,0,260],[126.9769,37.5722,.30,2.2,0,200],[126.9777,37.5662,.8,.6,0,120],[127.0095,37.5665,2.9,1.7,-.12,300],[126.9268,37.5262,1.7,1.3,-.52,110],[126.9142,37.5318,1.9,1.6,1.05,80],[126.9222,37.5258,.8,3.2,-.52,140],[127.0592,37.5118,2.3,1.6,.42,160],[127.0755,37.5140,3.4,2.3,.17,190],[126.897,37.568,3.1,2.6,0,220],[127.1022,37.51245,1.8,1.5,.12,150],[126.9882,37.5512,.75,.75,0,60],[126.9712,37.5552,.8,1.3,.1,90],[127.1165,37.5168,1.2,.7,.9,60],[126.9803,37.5227,1.8,1.4,.05,60],[127.0277,37.4979,1.2,1.2,.42,90],[126.985,37.5812,2.6,2.2,-.1,120]]){const o=LL(c[0],c[1]),ca=Math.cos(c[4]),sa=Math.sin(c[4]);for(let k=0;k<c[5]*q;k++){const u=(rn()*2-1)*c[2],v=(rn()*2-1)*c[3],x=o[0]+u*ca+v*sa,z=o[1]-u*sa+v*ca,a=rn()*6.283,l=rn()<.25?.001:.12+rn()*.35;if(G.sdf.at(x,z)<.5||G.rf.at(x,z)<.02)continue;add(x,G.h(x,z)+.018,z,Math.cos(a)*l,Math.sin(a)*l,0);}}
  G.han.forEach((p,i)=>{if(i<2||i>G.han.length-2||Math.abs(p[0])>112||!(i&1))return;const a=G.han[i-1],b=G.han[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;for(const sd of[1,-1])for(let k=0;k<5*q;k++){const o=(p[2]+.95+rn()*.25)*sd,u=(rn()-.5)*4.4,x=p[0]+tz*o+tx*u,z=p[1]-tx*o+tz*u;if(G.sdf.at(x,z)<.5||G.rf.at(x,z)<.1)continue;add(x,G.h(x,z)+.006,z,tx*.5,tz*.5,0);}});
  yield .95;
  return{V:new Float32Array(V),NV,I:new Uint32Array(I),J,mast,P};
}
