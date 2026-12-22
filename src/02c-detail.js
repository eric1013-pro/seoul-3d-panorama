/* ---------- what only shows up close: balconies, rails, sills, signs, cooling units, parapets, lamp posts ---------- */
/* words on the shop signs; no real brands */
const SHOPS=['약국','편의점','치킨','노래방','커피','부동산','세탁소','PC방','내과','은행','수학학원','미용실','분식','호프','당구장','헬스','안경','꽃집','정육점','김밥','국밥','삼겹살','냉면','떡볶이','서점','문구','치과','한의원','사우나','마트','빵집','횟집'];
const signArt=()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,512);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';const F=s=>'700 '+s+"px 'IBM Plex Sans KR','Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
  SHOPS.forEach((w,i)=>{const x=(i%8)*128,y=(i>>3)*32;g.font=F(27);const m=g.measureText(w).width;g.save();g.translate(x+64,y+17);g.scale(Math.min(1,116/m)*1.0,1);g.fillText(w,0,0);g.restore();
    /* the same word written downwards */const X=(i%32)*32,n=w.length,s=Math.min(30,120/n);g.font=F(s);for(let k=0;k<n;k++)g.fillText(w[k],X+16,128+192+(k-(n-1)/2)*s*1.08);});return c;};
const SG=[[[.78,.10,.08],[1,1,1]],[[.08,.22,.55],[1,1,1]],[[.05,.42,.24],[1,1,1]],[[.95,.93,.88],[.10,.10,.12]],[[.95,.76,.12],[.12,.08,.06]],[[.93,.90,.84],[.74,.10,.10]],[[.14,.14,.16],[.98,.86,.52]],[[.90,.42,.08],[1,1,1]],[[.95,.95,.92],[.06,.30,.62]],[[.36,.14,.42],[1,.92,.70]]];
/* writes 40-byte instances like the city itself; the seed is raised by 2 to mark them */
class Bits{constructor(){this.cap=2048;this.n=0;this.mk();}
  mk(){const b=new ArrayBuffer(this.cap*40);if(this.b)new Uint8Array(b).set(new Uint8Array(this.b));this.b=b;this.F=new Float32Array(b);this.U=new Uint8Array(b);}
  add(x,y,z,r,sx,sy,sz,seed,c,t,rc,lit){if(this.n>=this.cap){this.cap*=2;this.mk();}const f=this.n*10,u=this.n*40+32,F=this.F,U=this.U;F[f]=x;F[f+1]=y;F[f+2]=z;F[f+3]=r;F[f+4]=sx;F[f+5]=sy;F[f+6]=sz;F[f+7]=2+Math.min(.999,seed);const q=rc||c;U[u]=c[0]*255;U[u+1]=c[1]*255;U[u+2]=c[2]*255;U[u+3]=t;U[u+4]=q[0]*255;U[u+5]=q[1]*255;U[u+6]=q[2]*255;U[u+7]=(lit==null?1:lit)*255;this.n++;}
}
function* detailCell(o,B,ids,lamps,masts,G){
  const mul=(c,k)=>[Math.min(1,c[0]*k),Math.min(1,c[1]*k),Math.min(1,c[2]*k)],WHT=[.86,.86,.84],MET=[.62,.64,.65],DRK=[.20,.21,.22],P=T.PLAIN;
  for(let q=0;q<ids.length;q++){if(!(q&3))yield;const i=ids[q],f=i*8,x=B.f[f],y=B.f[f+1],z=B.f[f+2],r=B.f[f+3],sx=B.f[f+4],sy=B.f[f+5],sz=B.f[f+6],sd=B.f[f+7],k=i*8,t=B.c[k+3],col=[B.c[k]/255,B.c[k+1]/255,B.c[k+2]/255],roof=[B.c[k+4]/255,B.c[k+5]/255,B.c[k+6]/255],c=Math.cos(r),s=Math.sin(r),rn=mkRng((sd*1e9)|0),wl=mul(col,.94);
    const box=(u,h,v,du,dh,dv,cc,ty,rc,e,lit)=>o.add(x+u*c+v*s,y+h,z-u*s+v*c,r,du,dh,dv,e==null?rn():e,cc,ty==null?P:ty,rc,lit);
    /* on a wall: 0 front, 1 back, 2 right, 3 left; a along it, out from it */
    const wall=(w,a,h,da,dh,d,cc,ty,rc,e,gap)=>{const g=d/2+(gap||0)-.0015;if(w<2)box(a,h,(w?-1:1)*(sz/2+g),da,dh,d,cc,ty,rc,e);else box((w>2?-1:1)*(sx/2+g),h,a,d,dh,da,cc,ty,rc,e);},WL=[sx,sx,sz,sz];
    const lip=(h,th,cc)=>{const e=.004;for(const v of[1,-1]){box(0,sy-.002,v*(sz/2-th/2+e),sx+e*2,h,th,cc);box(v*(sx/2-th/2+e),sy-.002,0,th,h,sz-th*2+e*2,cc);}};
    if(t===T.VILLA){const fl=.088,n=Math.max(1,Math.round(sy/fl)-0);lip(.020+rn()*.012,.011,mul(col,1.08));
      if(rn()<.42){const a=sx*.34,b=sz*.36,u=(rn()<.5?-1:1)*(sx-a)*.42,v=(rn()<.5?-1:1)*(sz-b)*.42;box(u,sy-.004,v,a,.078,b,mul(col,.98),P,roof);box(u,sy+.072,v,a+.014,.006,b+.014,mul(col,.8),P,roof);}
      const w0=(sd*4)|0,style=rn();for(const w of[w0,w0^1]){const L=WL[w],nc=Math.max(1,Math.floor(L/.135));
        if(w===w0&&style<.62&&n>1){/* open balconies with rails */const bw=L*(.42+rn()*.22),a=(rn()-.5)*(L-bw)*.8;for(let j=1;j<n;j++){const h=j*fl+.004;wall(w,a,h,bw,.006,.030,mul(col,1.05));wall(w,a,h+.006,bw,.024,.0022,MET,T.RAIL,MET,0,.026);wall(w,a-bw/2+.002,h+.006,.0022,.024,.028,MET,T.RAIL,MET,0);wall(w,a+bw/2-.002,h+.006,.0022,.024,.028,MET,T.RAIL,MET,0);if(rn()<.6)wall(w,a+(rn()-.5)*bw*.6,h+.007,.024,.018,.012,WHT,T.ACU,WHT);}wall(w,a,n*fl+.004,bw,.005,.030,mul(col,.9));}
        else for(let j=0;j<n;j++)for(let m=0;m<nc;m++){const a=-L/2+(m+.5)*.135;if(a>L/2-.04)continue;wall(w,a,j*fl+.018,.070,.005,.007,mul(col,1.25));if(rn()<.30)wall(w,a,j*fl+.066,.078,.004,.013,DRK);}}
      for(const w of[w0^2,w0^3]){const L=WL[w];for(let j=0;j<2+rn()*3;j++)wall(w,(rn()-.5)*L*.7,.09+rn()*(sy-.12),.024,.018,.012,WHT,T.ACU,WHT,null,.003);const a=(rn()-.5)*L*.8;wall(w,a,0,.0035,sy,.004,rn()<.5?[.80,.68,.30]:MET);if(rn()<.5)wall(w,a*.3+.04,0,.0035,sy,.004,MET);}
      wall(w0,(rn()-.5)*sx*.5,.066,.11,.005,.036,rn()<.5?DRK:mul(col,.7));}
    else if(t===T.APT){const fl=.0535,top=sy-.155,n=Math.floor(top/fl),long=sx>sz;for(const w of long?[0,1]:[2,3]){const L=WL[w];for(let j=1;j<=n;j++)wall(w,0,j*fl-.004,L*.985,.0052,.017,mul(col,1.05),P,null,.5);for(let a=-L/2+.004;a<=L/2;a+=.40)wall(w,Math.min(a,L/2-.004),0,.008,top,.019,wl);wall(w,L/2-.004,0,.008,top,.019,wl);
          for(let j=1;j<n;j++)for(let m=0;m<L/.20;m++)if(rn()<.34)wall(w,-L/2+.05+m*.20+rn()*.07,j*fl+.002,.021,.016,.010,WHT,T.ACU,WHT,null,.006);}
      lip(.022,.012,mul(roof,.95));box(0,sy,0,.012,.085,.012,MET);if(rn()<.5)box(.02,sy+.05,0,.05,.003,.003,MET);wall(0,(rn()-.5)*sx*.5,.050,.12,.006,.050,mul(roof,.9));}
    else if(t===T.MID){const fl=.060,n=Math.max(1,Math.floor(sy/fl)),far=G.rf.at(x,z);lip(.026,.011,mul(col,1.05));if(rn()<.55)for(let j=1;j<=n;j++)box(0,j*fl-.003,0,sx+.011,.0055,sz+.011,mul(col,1.10));else for(const w of[0,1,2,3])for(let a=-WL[w]/2;a<=WL[w]/2+.001;a+=WL[w]/Math.max(2,Math.round(WL[w]/.21)))wall(w,a,0,.012,sy,.008,mul(col,1.08));
      const busyF=far<1.6?.92:.62;for(let w=0;w<4;w++){if(rn()>busyF)continue;const L=WL[w],m=Math.max(1,Math.round(L/.20)),W=L/m;for(let j=1;j<=Math.min(4,n);j++)for(let u=0;u<m;u++)if(rn()<[0,.90,.55,.32,.18][j]){const g=SG[(rn()*SG.length)|0],sw=W*(.72+rn()*.22);wall(w,-L/2+(u+.5)*W,j*fl-.009,sw,.0225+(j===1?.004:0),.007,g[0],T.SIGN,g[1]);}
        if(rn()<.75&&sy>.3){const m2=1+(rn()*2|0);for(let j=0;j<m2;j++){const g=SG[(rn()*SG.length)|0],h=.10+rn()*Math.min(.20,sy*.3);wall(w,(j?-1:1)*(L/2-.02),.10+rn()*Math.max(.02,sy*.5-h),.009,h,.034,g[0],T.SIGN,g[1],null,.004);}}
        if(rn()<.6)wall(w,(rn()-.5)*L*.5,.046,L*.34,.004,.030,SG[(rn()*4)|0][0]);
        for(let j=0;j<sy*7;j++)if(rn()<.5)wall(w,(rn()<.5?-1:1)*L*(.36+rn()*.10),.14+rn()*Math.max(.01,sy-.2),.024,.018,.012,WHT,T.ACU,WHT,null,.003);}
      if(rn()<.16){const g=SG[(rn()*SG.length)|0],w=sx*.7;box(0,sy+.05,sz*.36,w,.10,.010,g[0],T.SIGN,g[1]);for(const u of[-.4,.4])box(u*w,sy-.01,sz*.35,.006,.07,.006,DRK);}
      if(rn()<.5){box(-sx*.24,sy-.004,-sz*.22,sx*.26,.070,sz*.30,wl,P,roof);}for(let j=0;j<1+rn()*3;j++)box((rn()-.5)*sx*.7,sy-.002,(rn()-.5)*sz*.7,.034,.026,.024,WHT,T.ACU,WHT);}
    else if(t===T.STONE||t===T.GLASS){const st=t===T.STONE;if(st){const cw=h1s(sd*23)<.4?.070:.105;for(let w=0;w<4;w++){const L=WL[w],m=Math.max(2,Math.round(L/cw));if(sy/L<14)for(let j=0;j<=m;j++)wall(w,-L/2+j*L/m,.11,.013,sy-.11,.009,mul(col,1.06));}box(0,.100,0,sx+.026,.012,sz+.026,mul(col,.9));box(0,sy-.052,0,sx+.022,.010,sz+.022,mul(col,1.05));}
      else{for(let h=.42;h<sy-.1;h+=.252)box(0,h-.004,0,sx+.008,.0065,sz+.008,MET);for(let w=0;w<4;w++){const L=WL[w],m=Math.max(2,Math.round(L/.156));for(let j=0;j<=m;j++)wall(w,-L/2+j*L/m,.10,.0035,sy-.10,.0065,MET);}box(0,.092,0,sx+.030,.010,sz+.030,MET);}
      lip(st?.040:.052,.012,st?mul(col,1.04):MET);const w=(sd*4)|0;wall(w,0,.060,Math.min(.30,WL[w]*.5),.006,.070,MET);for(const a of[-.4,.4])wall(w,a*Math.min(.30,WL[w]*.5),0,.007,.062,.007,WHT,P,null,null,.055);
      for(let j=0;j<4;j++)box(sx*(-.36+.24*j),sy-.002,sz*.38,.052,.036,.040,WHT,T.ACU,WHT);if(sy>1.6){box(sx*.30,sy,-sz*.30,.007,.20+rn()*.16,.007,[.75,.20,.16]);box(sx*.30,sy+.07,-sz*.30,.030,.003,.003,MET);}if(rn()<.5){const g=SG[8];wall(w^1,0,sy-.045,WL[w]*.34,.040,.006,mul(col,.8),T.SIGN,[1,1,1]);}}}
  yield;
  for(const l of lamps){const[x,y,z,b]=l;o.add(x,y-.172,z,0,.0065,.174,.0065,.1,DRK,P);o.add(x,y-.004,z,0,.022,.006,.012,.1,[.9,.88,.8],P);if(!b)o.add(x,y-.172,z,0,.013,.018,.013,.1,DRK,P);}
  for(const m of masts){const r=Math.atan2(-m.dz,m.dx),nx=-m.dz,nz=m.dx,W=m.W,at=(l,h,sx,sy,sz,c,t,e)=>o.add(m.x+nx*l,m.y+h,m.z+nz*l,r,sx,sy,sz,e==null?.1:e,c,t==null?P:t,c);at(W+.030,0,.0085,.150,.0085,[.34,.35,.35]);at(W*.62+.015,.140,.005,.005,W*.80,[.34,.35,.35]);for(const l of W>.2?[.30,.72]:[.5])at(W*l,.124,.009,.0165,.050,[.09,.09,.10],T.SIGL,m.sd);at(W+.030,.060,.010,.020,.009,[.09,.09,.10],T.SIGL,m.sd);}
}
const h1s=n=>{const v=Math.sin(n)*43758.5453;return v-Math.floor(v);};
