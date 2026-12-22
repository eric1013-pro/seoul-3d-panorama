/* ---------- mesh builder: base layer + near-only detail layer, split into chunks ---------- */
Object.assign(T,{WD:8,CW:20,FIN:21,PUN:22,ARCR:23,ARCP:24,MRB:25,ASH:26,BRK:27,DAN:28,LAT:29,RAF:30,END:31,GWA:32,RIB:33,MEMB:34,SEA:35,TRF:36,TRK:37,PAV:38,SCR:39});
class Mesh{
  constructor(){this.v=new Float32Array(1<<21);this.c=new Uint8Array(1<<21);this.ix=[];this.dx=[];this.o=this.ix;this.n=0;this.chunks=[];this.f=[0,0,0];this.S();this.at(0,0,0,0,1);}
  at(x,y,z,r,s){this.ox=x;this.oy=y;this.oz=z;this.r=r||0;this.cr=Math.cos(this.r);this.sr=Math.sin(this.r);this.s=s==null?1:s;return this;}
  /* nested frame */
  rel(x,y,z,r,fn){const k=[this.ox,this.oy,this.oz,this.r,this.s],p=this.P([x,y,z]);this.at(p[0],p[1],p[2],k[3]+(r||0),k[4]);fn();this.at(...k);}
  /* secondary colour + parameter for the landmark materials */
  S(sec,par){this.sec=sec||null;this.par=par==null?.6:par;return this;}
  det(fn){const o=this.o;this.o=this.dx;fn();this.o=o;}
  flush(near){const[a,b,n0]=this.f,n=this.n;if(n===n0)return;let q=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=n0;i<n;i++)for(let k=0;k<3;k++){const v=this.v[i*8+k];if(v<q[k])q[k]=v;if(v>q[k+3])q[k+3]=v;}
    this.chunks.push({b0:a,b1:this.ix.length,d0:b,d1:this.dx.length,x:(q[0]+q[3])/2,y:(q[1]+q[4])/2,z:(q[2]+q[5])/2,r:Math.hypot(q[3]-q[0],q[4]-q[1],q[5]-q[2])/2,near:near||46});this.f=[this.ix.length,this.dx.length,n];}
  P(p){const x=p[0]*this.s,z=p[2]*this.s;return[this.ox+x*this.cr+z*this.sr,this.oy+p[1]*this.s,this.oz-x*this.sr+z*this.cr];}
  vert(p,n,u,v,col,mat){const i=this.n*8;if(i+8>this.v.length){const a=new Float32Array(this.v.length*2);a.set(this.v);this.v=a;const b=new Uint8Array(this.c.length*2);b.set(this.c);this.c=b;}
    const V=this.v,C=this.c,x=p[0]*this.s,z=p[2]*this.s,e=this.sec||col;V[i]=this.ox+x*this.cr+z*this.sr;V[i+1]=this.oy+p[1]*this.s;V[i+2]=this.oz-x*this.sr+z*this.cr;V[i+3]=n[0]*this.cr+n[2]*this.sr;V[i+4]=n[1];V[i+5]=-n[0]*this.sr+n[2]*this.cr;V[i+6]=u;V[i+7]=v;
    C[i]=clamp(col[0]*255,0,255);C[i+1]=clamp(col[1]*255,0,255);C[i+2]=clamp(col[2]*255,0,255);C[i+3]=mat;C[i+4]=clamp(e[0]*255,0,255);C[i+5]=clamp(e[1]*255,0,255);C[i+6]=clamp(e[2]*255,0,255);C[i+7]=clamp(this.par*255,0,255);return this.n++;}
  quad(a,b,c,d,col,mat,uv){const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let g=e,h=f;if(Math.hypot(...f)<1e-6)h=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];else if(Math.hypot(...e)<1e-6)g=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[g[1]*h[2]-g[2]*h[1],g[2]*h[0]-g[0]*h[2],g[0]*h[1]-g[1]*h[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l);
    if(!uv){const L=Math.hypot(...e),H=Math.hypot(...f);uv=Math.abs(n[1])>.7?[0,0,L,0,L,H,0,H]:[0,a[1],L,b[1],L,c[1],0,d[1]];}
    const i=this.vert(a,n,uv[0],uv[1],col,mat);this.vert(b,n,uv[2],uv[3],col,mat);this.vert(c,n,uv[4],uv[5],col,mat);this.vert(d,n,uv[6],uv[7],col,mat);this.o.push(i,i+1,i+2,i,i+2,i+3);}
  /* quad measured in facade cells */
  fq(a,b,c,d,nx,ny,col,mat,u0,v0){u0=u0||0;v0=v0||0;this.quad(a,b,c,d,col,mat,[u0,v0,u0+nx,v0,u0+nx,v0+ny,u0,v0+ny]);}
  box(x,y,z,w,h,d,col,mat,top,topMat){const a=x-w/2,b=x+w/2,e=z-d/2,f=z+d/2,t=y+h;
    this.quad([a,y,f],[b,y,f],[b,t,f],[a,t,f],col,mat);this.quad([b,y,f],[b,y,e],[b,t,e],[b,t,f],col,mat);this.quad([b,y,e],[a,y,e],[a,t,e],[b,t,e],col,mat);this.quad([a,y,e],[a,y,f],[a,t,f],[a,t,e],col,mat);
    this.quad([a,t,f],[b,t,f],[b,t,e],[a,t,e],top||col,topMat==null?(mat===T.GLOW||mat===T.LED?mat:T.PLAIN):topMat);}
  /* box whose faces carry nx/nz by ny facade cells */
  fbox(x,y,z,w,h,d,nx,ny,nz,col,mat,top,topMat){const a=x-w/2,b=x+w/2,e=z-d/2,f=z+d/2,t=y+h;
    this.fq([a,y,f],[b,y,f],[b,t,f],[a,t,f],nx,ny,col,mat);this.fq([b,y,f],[b,y,e],[b,t,e],[b,t,f],nz,ny,col,mat,nx);this.fq([b,y,e],[a,y,e],[a,t,e],[b,t,e],nx,ny,col,mat,nx+nz);this.fq([a,y,e],[a,y,f],[a,t,f],[a,t,e],nz,ny,col,mat,2*nx+nz);
    this.quad([a,t,f],[b,t,f],[b,t,e],[a,t,e],top||[.46,.47,.47],topMat==null?T.PLAIN:topMat);}
  under(x,y,z,w,d,col,mat){this.quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],col,mat);}
  prism(P,y0,y1,col,mat,top,topMat,cw,ny){const n=P.length;let u=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],L=Math.hypot(a[0]-b[0],a[1]-b[1]),q=cw?Math.max(1,Math.round(L/cw)):L;this.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],col,mat,[u,cw?0:y0,u+q,cw?0:y0,u+q,cw?ny:y1,u,cw?ny:y1]);u+=q;}this.cap(P,y1,top||col,topMat==null?T.PLAIN:topMat);}
  cap(P,y,col,mat){let cx=0,cz=0;P.forEach(p=>{cx+=p[0];cz+=p[1];});cx/=P.length;cz/=P.length;const Y=typeof y==='function'?y:()=>y;const c=this.vert([cx,Y(cx,cz),cz],[0,1,0],cx,cz,col,mat);const id=P.map(p=>this.vert([p[0],Y(p[0],p[1]),p[1]],[0,1,0],p[0],p[1],col,mat));for(let i=0;i<P.length;i++)this.o.push(c,id[i],id[(i+1)%P.length]);}
  /* rings: [[ [x,y,z]... ] ...] smooth surface ; o.uv(j,i,p,arc) overrides the texture frame */
  loft(R,col,mat,o){o=o||{};const m=R.length,n=R[0].length,cl=o.open?0:1,nn=n+cl,base=this.n,nor=[];const at=(j,i)=>R[clamp(j,0,m-1)][o.open?clamp(i,0,n-1):((i%n)+n)%n];
    for(let j=0;j<m;j++)for(let i=0;i<nn;i++){const a=at(j,i-1),b=at(j,i+1),c=at(j-1,i),d=at(j+1,i),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];const k=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(k[0],k[1],k[2])||1;nor.push([k[0]/l,k[1]/l,k[2]/l]);}
    for(let j=0;j<m;j++){let u=0;for(let i=0;i<nn;i++){const p=at(j,i);if(i){const q=at(j,i-1);u+=Math.hypot(p[0]-q[0],p[2]-q[2]);}const cc=typeof col==='function'?col(j,i):col,w=o.uv?o.uv(j,i,p,u):[u,p[1]];this.vert(p,nor[j*nn+i],w[0],w[1],cc,typeof mat==='function'?mat(j,i):mat);}}
    for(let j=0;j<m-1;j++)for(let i=0;i<nn-1;i++){const a=base+j*nn+i;this.o.push(a,a+1,a+nn+1,a,a+nn+1,a+nn);}}
  lathe(pr,n,col,mat,o){this.loft(pr.map(p=>{const r=[];for(let i=0;i<n;i++){const a=-i/n*Math.PI*2;r.push([(p[2]||0)+Math.cos(a)*p[0],p[1],(p[3]||0)+Math.sin(a)*p[0]]);}return r;}),col,mat,o);}
  cyl(x,y,z,r0,r1,h,n,col,mat,nu,nv){const a=[],b=[];for(let i=0;i<n;i++){const t=-i/n*6.28318;a.push([x+Math.cos(t)*r0,y,z+Math.sin(t)*r0]);b.push([x+Math.cos(t)*r1,y+h,z+Math.sin(t)*r1]);}this.loft([a,b],col,mat,nu?{uv:(j,i)=>[i/n*nu,j*(nv||1)]}:null);if(r1>.002)this.cap(b.map(p=>[p[0],p[2]]),y+h,col,mat===T.GLOW||mat===T.LED?mat:T.PLAIN);}
  ball(x,y,z,a,b,c,col,mat,n,o){n=n||10;const R=[],k=Math.max(4,n>>1);for(let j=0;j<=k;j++){const t=(j/k-.5)*Math.PI,r=[];for(let i=0;i<n;i++){const q=-i/n*6.28318;r.push([x+Math.cos(q)*a*Math.cos(t),y+Math.sin(t)*b,z+Math.sin(q)*c*Math.cos(t)]);}R.push(r);}this.loft(R,col,mat,o);}
  beam(a,b,w,h,col,mat){let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const l=Math.hypot(...d)||1;d=d.map(v=>v/l);let s=[-d[2],0,d[0]];const k=Math.hypot(...s);if(k<1e-3)s=[1,0,0];else s=s.map(v=>v/k);const u=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]];if(u[1]<0){u[0]=-u[0];u[1]=-u[1];u[2]=-u[2];}
    const c=(p,i,j)=>[p[0]+s[0]*w/2*i+u[0]*h/2*j,p[1]+s[1]*w/2*i+u[1]*h/2*j,p[2]+s[2]*w/2*i+u[2]*h/2*j];const K=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const p=K[i],q=K[(i+1)%4];this.quad(c(a,...p),c(a,...q),c(b,...q),c(b,...p),col,mat,[0,0,w,0,w,l,0,l]);}}
  line(P,w,h,col,mat){for(let i=0;i<P.length-1;i++)this.beam(P[i],P[i+1],w,h,col,mat);}
}
const superE=(a,b,n,N)=>{const o=[];for(let i=0;i<N;i++){const t=-i/N*6.28318,c=Math.cos(t),s=Math.sin(t);o.push([Math.sign(c)*Math.pow(Math.abs(c),2/n)*a,Math.sign(s)*Math.pow(Math.abs(s),2/n)*b]);}return o;};
const ring=(P,y)=>P.map(p=>[p[0],typeof y==='function'?y(p[0],p[1]):y,p[1]]);

/* ---------- Korean timber architecture ---------- */
const TILE=[.33,.35,.385],TILEB=[.17,.32,.46],PLAS=[.88,.87,.82],REDW=[.52,.17,.12],STN=[.75,.72,.65],STL=[.82,.79,.72],CLAY=[.24,.23,.23],W1=[1,1,1];
const egrid=n=>{const o=[];for(let i=0;i<=n;i++){const t=i/n*2-1;o.push(Math.sign(t)*(1-Math.pow(1-Math.abs(t),1.45)));}return o;};
/* one roof. k: pal (hip-and-gable) woo (hip) mat (gable) ski (lower skirt around iw x id). yt: top of the bracket zone at the wall line */
function kroof(m,yt,w,d,h,o){const k=o.k||'pal',ov=o.ov,lite=!!o.lite,hw=w/2+(k==='mat'?ov*.6:ov),hd=d/2+ov,th=o.th||Math.max(.010,ov*.15),lift=o.lift==null?ov*(k==='mat'?.24:.60):o.lift,fl=ov*.20,nu=o.nu||(lite?6:14),nv=o.nv||(lite?3:7),col=o.col||TILE,pit=o.pit||.0215,vg=k==='pal'?.47:1;
  const gx=k==='pal'?hw-hd*vg*.92:k==='woo'?Math.max(hw-hd*.98,hw*.34):k==='ski'?o.iw/2:hw,iz=k==='ski'?o.id/2:0,prof=v=>h*(.40*v+.60*Math.pow(v,1.85)),X=v=>k==='mat'?hw:lerp(hw,gx,Math.min(1,v/vg)),Z=v=>lerp(hd,iz,v),IN=o.in||0,v0=Math.min(1,(ov-IN)/(hd-iz)),yr=yt+th*1.15-prof(v0),sag=k==='ski'?0:h*.07,sl=Math.hypot(hd-iz,h);
  const Y=(v,e)=>yr+prof(v)+lift*Math.pow(Math.abs(e),3.4)*Math.pow(1-v,2.2)+sag*e*e*v*v;
  const F=(s,v,e)=>{const f=fl*Math.pow(Math.abs(e),3)*(1-v);return[s*e*(X(v)+f),Y(v,e),s*(Z(v)+f)];},Q=(s,v,e)=>{const f=fl*Math.pow(Math.abs(e),3)*(1-v);return[s*(X(v)+f),Y(v,e),-s*e*(Z(v)+f)];};
  const E=egrid(nu),E2=egrid(Math.max(4,Math.round(nu*.7))),side=(fn,s,G,vm,ax,inn)=>{const n=Math.max(2,Math.round(nv*vm)),R=[];for(let j=0;j<=n;j++)R.push(G.map(e=>fn(s,j/n*vm,e)));m.S(null,0);m.loft(R,col,T.GWA,{open:true,uv:(j,i,p)=>[p[ax]/pit,j/n*vm*sl/pit]});
    const a=R[0];m.loft([a.map(p=>[p[0],p[1]-th,p[2]]),a.map(p=>[p[0],p[1]+.001,p[2]])],W1,T.END,{open:true,uv:(j,i,p)=>[p[ax]/pit,j]});m.loft([G.map(e=>inn(s,e)),a.map(p=>[p[0],p[1]-th*.9,p[2]])],W1,T.RAF,{open:true,uv:(j,i,p)=>[p[ax]/pit*1.05,j]});};
  for(const s of[1,-1]){side(F,s,E,1,0,(s,e)=>[s*e*(w/2+IN),yt,s*(d/2+IN)]);if(k!=='mat')side(Q,s,E2,vg,2,(s,e)=>[s*(w/2+IN),yt,-s*e*(d/2+IN)]);}
  const pl=o.plaster,rc=pl?PLAS:[.44,.455,.48],rw=o.rw||Math.max(.011,Math.min(.026,h*.075)),rib=(P,a,b)=>{m.line(P.map(p=>[p[0],p[1]+b*.35,p[2]]),a,b,rc,T.WD);if(!lite)m.det(()=>m.line(P.map(p=>[p[0],p[1]+b*.92,p[2]]),a*1.35,b*.22,TILE,T.PLAIN));};
  const samp=(f,a,b,n)=>{const o=[];for(let i=0;i<=n;i++)o.push(f(lerp(a,b,i/n)));return o;};
  if(k!=='ski'&&!o.noridge){const P=samp(e=>F(1,1,e),-1,1,lite?2:8);rib(P,rw,rw*1.75);for(const s of[1,-1]){const e=F(1,1,s),x=e[0]+s*rw*.2;m.box(x,e[1],0,rw*1.7,rw*3.1,rw*1.35,CLAY,T.WD);if(!lite)m.det(()=>{m.beam([x,e[1]+rw*2.6,0],[x-s*rw*1.5,e[1]+rw*4.0,0],rw*.9,rw*1.0,CLAY,T.WD);m.box(x+s*rw*.8,e[1]+rw*.4,0,rw*.8,rw*1.1,rw*1.0,CLAY,T.WD);});}}
  if(!(lite&&o.nohip))for(const s of[1,-1])for(const q of[1,-1]){const g=v=>F(q,v,s*q);
    if(k==='pal'){rib(samp(g,1,vg,lite?1:3),rw*.85,rw*1.2);rib(samp(g,vg,.0,lite?2:5),rw*.85,rw*1.15);}else if(k==='mat')rib(samp(v=>{const p=F(q,v,s*q);return[p[0]*.985,p[1],p[2]];},1,.12,lite?1:3),rw*.8,rw*1.0);else rib(samp(g,1,.0,lite?2:6),rw*.85,rw*1.15);
    const c=g(k==='mat'?.12:.015);m.box(c[0],c[1],c[2],rw*1.2,rw*2.1,rw*1.2,CLAY,T.WD);if(o.jap)m.det(()=>{for(let i=0;i<o.jap;i++){const p=g(.05+i*.046);m.cyl(p[0],p[1]+rw*1.1,p[2],rw*.30,rw*.12,rw*1.15,5,CLAY,T.WD);}});}
  if(k==='pal'||k==='mat')for(const s of[1,-1]){const a=k==='pal'?vg:v0,x=k==='pal'?s*(gx-ov*.28):s*(w/2-.004),n=lite?2:5;for(let i=0;i<n;i++){const v=lerp(a,1,i/n),u=lerp(a,1,(i+1)/n),z=Z(v)*.97,t=Z(u)*.97;m.quad([x,Y(v,0)-th,z],[x,Y(v,0)-th,-z],[x,Y(u,0)-th,-t],[x,Y(u,0)-th,t],k==='pal'?[.50,.24,.18]:[.80,.74,.64],k==='pal'?T.BRK:T.WD,[z,Y(v,0),-z,Y(v,0),-t,Y(u,0),t,Y(u,0)]);}
    const xb=s*((k==='pal'?gx:hw)-.004),bh=ov*(k==='mat'?.55:.26);for(const q of[1,-1])for(let i=0;i<n;i++){const v=lerp(k==='pal'?a:.02,1,i/n),u=lerp(k==='pal'?a:.02,1,(i+1)/n);m.fq([xb,Y(v,1)-bh,q*Z(v)],[xb,Y(u,1)-bh,q*Z(u)],[xb,Y(u,1),q*Z(u)],[xb,Y(v,1),q*Z(v)],4,1,[.46,.16,.12],k==='mat'?T.RIB:T.WD);}}
  return{top:yr+prof(1),eave:yr,ridge:yr+h+rw*2};}
/* pointed roof over a regular polygon; ri>0 leaves a skirt around the next storey */
function kpoly(m,yt,n,R,ov,h,o){o=o||{};const Ro=R+ov,Ri=o.ri||0,c=Math.cos(Math.PI/n),sn=Math.sin(Math.PI/n),pit=o.pit||.0215,th=Math.max(.008,ov*.15),lift=ov*.55,nv=o.nv||5,nu=o.nu||6,prof=v=>h*(.38*v+.62*Math.pow(v,1.8)),IN=ov*.30,v0=Math.min(1,(ov-IN)/(Ro-Ri)),yr=yt+th*1.15-prof(v0),E=egrid(nu),a0=o.a0==null?Math.PI/n:o.a0,col=o.col||TILE;
  for(let k=0;k<n;k++){const a=a0+k/n*6.28318,N=[Math.sin(a),Math.cos(a)],t=[N[1],-N[0]],f=(v,e)=>{const r=lerp(Ro,Ri,v),g=ov*.16*Math.pow(Math.abs(e),3)*(1-v),p=r*c+g,q=e*(r*sn+g);return[N[0]*p+t[0]*q,yr+prof(v)+lift*Math.pow(Math.abs(e),3.2)*Math.pow(1-v,2.2),N[1]*p+t[1]*q];},A=[];for(let j=0;j<=nv;j++)A.push(E.map(e=>f(j/nv,e)));
    const uv=j=>(jj,i)=>[E[i]*lerp(Ro,Ri,j==null?jj/nv:0)*sn/pit,j==null?jj/nv*Math.hypot(Ro-Ri,h)/pit:jj];m.S(null,0);m.loft(A,col,T.GWA,{open:true,uv:uv()});const b=A[0];m.loft([b.map(p=>[p[0],p[1]-th,p[2]]),b],W1,T.END,{open:true,uv:uv(0)});m.loft([E.map(e=>[N[0]*(R+IN)*c+t[0]*e*(R+IN)*sn,yt,N[1]*(R+IN)*c+t[1]*e*(R+IN)*sn]),b.map(p=>[p[0],p[1]-th*.9,p[2]])],W1,T.RAF,{open:true,uv:uv(0)});
    const P=[];for(let j=0;j<=5;j++)P.push(f(1-j/5,1));m.line(P.map(p=>[p[0],p[1]+.004,p[2]]),o.rw||.010,(o.rw||.010)*1.3,o.plaster?PLAS:[.44,.455,.48],T.WD);}
  if(!Ri){m.cyl(0,yr+h,0,.018,.012,.02,8,STN,T.WD);m.ball(0,yr+h+.032,0,.014,.016,.014,STN,T.WD,8);m.cyl(0,yr+h+.045,0,.006,.001,.03,6,STN,T.WD);}
  return{top:yr+h};}
/* columns, lattice doors, painted beam and bracket zone; returns the height the roof sits on */
function kbody(m,y,w,d,H,nx,nz,o){const lite=o.lite,cr=o.cr||.0105,bh=o.bh||H*.32,ov=o.ov,C=o.ccol||REDW,cl=(x,z)=>lite?m.box(x,y,z,cr*1.8,H,cr*1.8,C,T.WD):m.cyl(x,y,z,cr,cr*.92,H,8,C,T.WD);
  for(let i=0;i<=nx;i++)for(const z of[-d/2,d/2])cl(-w/2+w*i/nx,z);for(let j=1;j<nz;j++)for(const x of[-w/2,w/2])cl(x,-d/2+d*j/nz);
  if(!o.open){const a=w/2-cr*.2,b=d/2-cr*.2,f=(p,q,n,k)=>{m.S(null,k);m.fq([p[0],y,p[1]],[q[0],y,q[1]],[q[0],y+H,q[1]],[p[0],y+H,p[1]],n,1,W1,T.LAT);};const D=o.doors==null?[1,1,1]:o.doors;f([-a,b],[a,b],nx,D[0]);f([a,-b],[-a,-b],nx,D[1]);f([a,b],[a,-b],nz,D[2]);f([-a,-b],[-a,b],nz,D[2]);}
  const a=w/2+cr*1.1,b=d/2+cr*1.1,e=ov*.36,t=y+H,u=t+bh,k=o.nb||3;m.S(null,.5);m.fq([-a,t,b],[a,t,b],[a+e,u,b+e],[-a-e,u,b+e],nx*k,1,W1,T.DAN);m.fq([a,t,-b],[-a,t,-b],[-a-e,u,-b-e],[a+e,u,-b-e],nx*k,1,W1,T.DAN);m.fq([a,t,b],[a,t,-b],[a+e,u,-b-e],[a+e,u,b+e],nz*k,1,W1,T.DAN);m.fq([-a,t,-b],[-a,t,b],[-a-e,u,b+e],[-a-e,u,-b-e],nz*k,1,W1,T.DAN);
  if(!lite)m.det(()=>{const g=[[.15,.44,.36],[.13,.27,.52],[.60,.24,.14]],hh=bh*.66/3,put=(x,z,dx,dz)=>{for(let i=0;i<3;i++){const L=cr*1.3+e*(i+1)*.36,q=t+bh*.34+hh*i;m.box(x+dx*L*.5,q,z+dz*L*.5,dx?L:.008,hh*.72,dz?L:.008,g[i],T.WD);m.box(x+dx*L*.8,q+hh*.72,z+dz*L*.8,dx?.012:.026,hh*.28,dz?.012:.026,g[(i+1)%3],T.WD);}};
    for(let i=0;i<=nx*k;i++){const x=-w/2+w*i/(nx*k);put(x,d/2,0,1);put(x,-d/2,0,-1);}for(let i=1;i<nz*k;i++){const z=-d/2+d*i/(nz*k);put(w/2,z,1,0);put(-w/2,z,-1,0);}});
  return u;}
function kbase(m,y,w,d,h,lite){m.box(0,y,0,w,h*.80,d,STN,T.ASH);m.box(0,y+h*.80,0,w+.014,h*.20,d+.014,STL,T.WD,STL,T.PAV);return y+h;}
/* flight of steps going down toward +z */
function steps(m,x,y,z,w,h,run,n){for(let i=0;i<n;i++)m.box(x,y,z+run*(i+.5)/n,w,h*(1-(i+.35)/n),run/n+.0008,STL,T.WD,STL,T.WD);for(const s of[-1,1]){const X=x+s*(w/2+.008);m.quad([X-.008,y,z+run],[X+.008,y,z+run],[X+.008,y+h+.01,z],[X-.008,y+h+.01,z],STN,T.WD);for(const e of[-1,1])m.quad([X+e*.008,y,z],[X+e*.008,y,z+run],[X+e*.008,y+.004,z+run],[X+e*.008,y+h+.01,z],STN,T.WD);}}
/* stone balustrade between two points */
function rail(m,a,b,y,h){m.det(()=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/.075));for(let i=0;i<=n;i++){const x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n);m.box(x,y,z,.010,h,.010,STL,T.WD);m.box(x,y+h,z,.013,h*.18,.013,STL,T.WD);}m.beam([a[0],y+h*.72,a[1]],[b[0],y+h*.72,b[1]],.0075,.0075,STL,T.WD);m.beam([a[0],y+h*.22,a[1]],[b[0],y+h*.22,b[1]],.006,h*.26,STN,T.WD);});}
/* terrace with a stair on each listed side (0 front, 1 right, 2 back, 3 left) */
function terrace(m,y,w,d,h,st,o){o=o||{};kbase(m,y,w,d,h);const S=[[w,d],[d,w],[w,d],[d,w]];for(let k=0;k<4;k++)m.rel(0,0,0,k*Math.PI/2,()=>{const[W,D]=S[k],z=D/2-.004,t=st[k];if(t){steps(m,0,y,z+.004,t,h,h*1.35,Math.max(3,Math.round(h/.018)));if(!o.norail){rail(m,[-W/2+.006,z],[-t/2-.016,z],y+h,.036);rail(m,[t/2+.016,z],[W/2-.006,z],y+h,.036);}}else if(!o.norail)rail(m,[-W/2+.006,z],[W/2-.006,z],y+h,.036);});return y+h;}
/* hall: w x d timber body on a stone base; two: storeyed roof */
function khall(m,w,d,o){o=Object.assign({},o);const lite=o.lite,H=o.wall||.15,ov=o.ov||(lite?.062:.10),nx=o.nx||Math.max(3,2*Math.round((w/.155-1)/2)+1),nz=o.nz||Math.max(2,Math.round(d/.155)),rh=o.rh||(d+2*ov)*.42;let y=o.y||0;o.ov=ov;
  if(o.base!==0){const b=o.base||.035;kbase(m,y,w+.10,d+.10,b);if(!lite)for(const s of o.st||[0]){steps(m,s,y,d/2+.05,.15,b,b*1.3,3);}y+=b;}
  const R={ov,in:(o.cr||.0105)*1.1+ov*.36,lite,col:o.col,plaster:o.plaster,jap:o.jap,noridge:o.noridge,nu:o.nu,nv:o.nv,nohip:o.nohip,rw:o.rw};
  let yt=kbody(m,y,w,d,H,nx,nz,o);
  if(o.two){const iw=w*(o.iw||.82),id=d*(o.id||.74),hr=(ov+(d-id)/2)*.60,r=kroof(m,yt,w,d,hr,{...R,k:'ski',iw,id});y=r.top-.012;yt=kbody(m,y,iw,id,H*(o.up||.52),nx,nz,{...o,open:false,ov:ov*.96});if(o.sign)ksign(m,0,yt-H*.12,id/2+ov*.42,o.sign);return kroof(m,yt,iw,id,rh,{...R,ov:ov*.96,in:(o.cr||.0105)*1.1+ov*.3456,k:o.k||'pal'});}
  if(o.sign)ksign(m,0,yt-H*.14,d/2+ov*.42,o.sign);
  return kroof(m,yt,w,d,rh,{...R,k:o.k||'pal'});}
/* hanging name board with three gilt characters */
function ksign(m,x,y,z,s){m.det(()=>{const h=.040*s,w=.105*s;m.rel(x,y,z,0,()=>{m.quad([-w/2,-h,0],[w/2,-h,0],[w/2,0,.012],[-w/2,0,.012],[.07,.07,.08],T.WD);const G=[.86,.66,.26];m.beam([-w/2,-h,0],[w/2,-h,0],.004,.004,[.55,.18,.12],T.WD);m.beam([-w/2,0,.012],[w/2,0,.012],.004,.004,[.55,.18,.12],T.WD);for(let i=0;i<3;i++){const X=(i-1)*w*.29,g=(a,b,c,d)=>m.beam([X+a*w*.11,-h/2+b*h*.36,.009+b*.003],[X+c*w*.11,-h/2+d*h*.36,.009+d*.003],.0022*s,.0022*s,G,T.WD);g(-1,.7,1,.7);g(-.8,0,.8,0);g(-1,-.9,1,-.9);g(0,1,0,-.9);g(-.7,.7,-.7,i===1?-.9:0);if(i!==1)g(.7,0,.7,-.9);}});});}
/* stone gate base with real vaulted passages  A: [x, width, height] */
function kfort(m,w,h,d,A,o){o=o||{};const bt=o.bt==null?.03:o.bt,zf=y=>d/2-bt*y/h,q=(s,x0,y0,x1,y1,x2,y2,x3,y3)=>m.quad([x0,y0,s*zf(y0)],[x1,y1,s*zf(y1)],[x2,y2,s*zf(y2)],[x3,y3,s*zf(y3)],STN,T.ASH,[x0,y0,x1,y1,x2,y2,x3,y3]),K=12;
  for(const s of[1,-1]){let px=-w/2;for(const[x,aw,ah]of A){q(s,px,0,x-aw/2,0,x-aw/2,h,px,h);const sp=ah-aw/2;for(let k=0;k<K;k++){const a=k/K*Math.PI,b=(k+1)/K*Math.PI,xa=x-Math.cos(a)*aw/2,xb=x-Math.cos(b)*aw/2,ya=sp+Math.sin(a)*aw/2,yb=sp+Math.sin(b)*aw/2;q(s,xa,ya,xb,yb,xb,h,xa,h);
        const e=.030,Z=y=>s*(zf(y)+.003),X=(t,r)=>[x-Math.cos(t)*r,sp+Math.sin(t)*r],p0=X(a,aw/2),p1=X(b,aw/2),p2=X(b,aw/2+e),p3=X(a,aw/2+e);m.quad([...p0,Z(p0[1])],[...p1,Z(p1[1])],[...p2,Z(p2[1])],[...p3,Z(p3[1])],k&1?STL:[.70,.67,.60],T.WD);}
      px=x+aw/2;}q(s,px,0,w/2,0,w/2,h,px,h);m.quad([s*w/2,0,s*zf(0)],[s*w/2,0,-s*zf(0)],[s*w/2,h,-s*zf(h)],[s*w/2,h,s*zf(h)],STN,T.ASH);}
  for(const[x,aw,ah]of A){const sp=ah-aw/2,pr=[[x-aw/2,0]];for(let k=0;k<=K;k++){const a=k/K*Math.PI;pr.push([x-Math.cos(a)*aw/2,sp+Math.sin(a)*aw/2]);}pr.push([x+aw/2,0]);m.loft([1,-1].map(s=>pr.map(p=>[p[0],p[1],s*zf(p[1])])),[.56,.53,.48],T.ASH,{open:true,uv:(j,i,p,u)=>[j*d,i*.03]});
    for(const s of[-1,1])m.box(x+s*(aw/2-.008),0,-d*.12,.010,ah*.80,aw*.52,[.44,.15,.11],T.RIB);}
  m.box(0,h,0,w+.02,.016,d-2*bt+.03,STL,T.WD,STN,T.PAV);return h+.016;}
/* battlement: brick merlons with a tiled coping along a polyline */
function yeojang(m,P,y,h,o){o=o||{};for(let k=0;k<P.length-1;k++){const a=P[k],b=P[k+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/(o.p||.10))),r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);m.rel((a[0]+b[0])/2,y,(a[1]+b[1])/2,r,()=>{const w=L/n;for(let i=0;i<n;i++){const x=-L/2+w*(i+.5);m.box(x,0,0,w-.010,h,.022,o.c||[.70,.60,.50],T.BRK,TILE,T.PLAIN);m.det(()=>{m.box(x,h,0,w-.004,.007,.032,TILE,T.PLAIN);m.box(x,h*.40,0,.010,h*.26,.0235,[.08,.07,.07],T.PLAIN);});}});}}
/* palace wall with a tiled coping */
function kwall(m,x0,z0,x1,z1,h,t){const L=Math.hypot(x1-x0,z1-z0),r=Math.atan2(-(z1-z0),x1-x0);t=t||.05;m.rel((x0+x1)/2,0,(z0+z1)/2,r,()=>{m.box(0,0,0,L,h*.36,t*1.1,STN,T.ASH);m.box(0,h*.36,0,L,h*.64,t,[.74,.62,.50],T.BRK);const e=t*1.05,c=h+t*.75,n=L/.0215;for(const s of[1,-1]){m.fq([-L/2*s,h-.004,s*e],[L/2*s,h-.004,s*e],[L/2*s,c,0],[-L/2*s,c,0],n,3,TILE,T.GWA);m.fq([-L/2*s,h-.014,s*e],[L/2*s,h-.014,s*e],[L/2*s,h-.003,s*e],[-L/2*s,h-.003,s*e],n,1,W1,T.END);}m.box(0,c-.006,0,L,.016,.016,[.44,.455,.48],T.PLAIN);});}
/* stone guardian lion */
function haetae(m,x,z,r,s){m.rel(x,0,z,r,()=>{const c=[.80,.77,.70];m.box(0,0,0,.075*s,.05*s,.105*s,STN,T.ASH);m.box(0,.05*s,0,.066*s,.008*s,.094*s,STL,T.WD);const y=.058*s;m.ball(0,y+.034*s,-.012*s,.026*s,.030*s,.040*s,c,T.WD,10);m.ball(0,y+.040*s,.018*s,.024*s,.034*s,.022*s,c,T.WD,10);m.ball(0,y+.072*s,.028*s,.025*s,.022*s,.025*s,c,T.WD,10);m.ball(0,y+.066*s,.050*s,.014*s,.011*s,.012*s,c,T.WD,8);for(const q of[-1,1]){m.cyl(q*.015*s,y,.030*s,.008*s,.008*s,.034*s,6,c,T.WD);m.ball(q*.022*s,y+.012*s,-.026*s,.011*s,.014*s,.020*s,c,T.WD,6);}});}
