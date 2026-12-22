/* hour, sun, zenith, horizon, glow, ambient, ground, exposure, night, lit */
const KEYS=[
  [0,[.045,.062,.12],[.005,.009,.026],[.026,.027,.050],[.01,.01,.02],[.020,.029,.064],[.014,.012,.014],1.42,1,.24],
  [4.6,[.045,.062,.12],[.010,.018,.045],[.05,.055,.10],[.04,.02,.02],[.028,.040,.085],[.015,.014,.018],1.40,1,.12],
  [5.7,[.12,.07,.06],[.06,.11,.27],[.46,.30,.32],[.8,.30,.12],[.14,.17,.30],[.05,.045,.05],1.08,.72,.16],
  [6.6,[2.4,1.20,.56],[.13,.25,.52],[.80,.58,.48],[1.4,.66,.28],[.28,.34,.50],[.12,.09,.07],.84,.22,.08],
  [8.2,[3.4,2.65,1.85],[.075,.24,.70],[.50,.66,.88],[.6,.45,.3],[.42,.55,.80],[.17,.14,.11],.70,0,0],
  [12.5,[3.9,3.45,2.8],[.055,.22,.72],[.40,.61,.92],[.25,.22,.18],[.44,.60,.90],[.19,.17,.14],.64,0,0],
  [16.2,[3.8,3.0,2.05],[.075,.24,.68],[.54,.65,.82],[.7,.46,.26],[.42,.53,.76],[.18,.15,.11],.68,0,0],
  [17.8,[4.3,2.35,1.0],[.09,.23,.62],[.88,.60,.40],[1.9,.95,.36],[.36,.39,.56],[.17,.12,.09],.80,.08,.10],
  [18.7,[3.0,1.05,.34],[.050,.135,.48],[.72,.34,.26],[2.9,.84,.16],[.24,.27,.46],[.11,.07,.06],.98,.48,.42],
  [19.3,[.36,.14,.13],[.034,.075,.290],[.27,.17,.31],[2.2,.62,.17],[.120,.150,.32],[.04,.03,.04],1.22,.88,.62],
  [20.1,[.05,.06,.11],[.018,.034,.110],[.085,.075,.155],[.42,.15,.09],[.045,.062,.145],[.020,.017,.024],1.36,1,.68],
  [21.2,[.045,.062,.12],[.006,.012,.036],[.036,.036,.066],[.02,.01,.02],[.024,.034,.076],[.015,.013,.015],1.42,1,.64],
  [23,[.045,.062,.12],[.005,.010,.028],[.030,.031,.056],[.01,.01,.02],[.021,.030,.066],[.014,.012,.014],1.42,1,.46],
  [24,[.045,.062,.12],[.005,.009,.026],[.026,.027,.050],[.01,.01,.02],[.020,.029,.064],[.014,.012,.014],1.42,1,.24]
];
const mixKey=h=>{h=((h%24)+24)%24;let i=0;while(i<KEYS.length-2&&KEYS[i+1][0]<=h)i++;const a=KEYS[i],b=KEYS[i+1],t=sst(0,1,(h-a[0])/(b[0]-a[0]));return a.map((v,k)=>Array.isArray(v)?v.map((q,m)=>lerp(q,b[k][m],t)):lerp(v,b[k],t));};
const sunDir=h=>{h=((h%24)+24)%24;const day=h>5.75&&h<19.25,t=day?(h-5.75)/13.5:0;let el,az;if(day){el=Math.max(.045,Math.sin(t*Math.PI)*1.04);az=(t-.5)*Math.PI*1.14;}else{el=.72;az=-.75;}
  return{d:[-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],day};};

async function createSeoul(canvas,opt){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw new Error('webgl2');
  const hdr=!!gl.getExtension('EXT_color_buffer_float'),hf=hdr||!!gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');const ani=gl.getExtension('EXT_texture_filter_anisotropic');
  const small=opt.small,q=small?.6:1,step=(t,p)=>{opt.progress&&opt.progress(t,p);return new Promise(r=>setTimeout(r,16));};
  let dead=false;const FI=hf?gl.RGBA16F:gl.RGBA8,FT=hf?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,CI=hdr?gl.R11F_G11F_B10F:FI,CT=hdr?gl.UNSIGNED_INT_10F_11F_11F_REV:FT;
  await step('한강과 산줄기를 그리는 중',.08);const G=buildGeo();G.hanok=[];G.extra=[];G.clear=[];if(dead)return;
  await step('건물 6만 채를 올리는 중',.36);
  const mapCv=document.createElement('canvas');const MS=Math.min(small?2048:4096,gl.getParameter(gl.MAX_TEXTURE_SIZE));mapCv.width=mapCv.height=MS;const C=buildCity(G,mapCv,q);
  await step('궁궐과 다리를 놓는 중',.62);const M=buildMarks(G,C.lamps);{const o=C.trees,k=[],KR=KEEP.map(q=>[...LL(q[0],q[1]),q[2],q[3],Math.cos(q[4]||0),Math.sin(q[4]||0)]);for(let i=0;i<o.length;i+=6){let ok=true;for(const c of G.clear)if((o[i]-c[0])**2+(o[i+2]-c[1])**2<c[2]*c[2]){ok=false;break;}if(ok)for(const c of KR){const dx=o[i]-c[0],dz=o[i+2]-c[1];if(Math.abs(dx*c[4]-dz*c[5])<c[2]+.12&&Math.abs(dx*c[5]+dz*c[4])<c[3]+.12){ok=false;break;}}if(ok)for(let j=0;j<6;j++)k.push(o[i+j]);}C.trees=k;}for(const v of G.extra)C.trees.push(v);
  await step('불을 켜는 중',.84);
  /* programs */
  const progs={};const mk=(n,v,f)=>{const s=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return o;};const p=gl.createProgram(),a=s(gl.VERTEX_SHADER,v),b=s(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);progs[n]={p,a,b,u:{},n};};
  const MKF=x=>x.replace('#version 300 es','#version 300 es\n#define MK');mk('inst',SH.instVS,SH.objFS);mk('mesh',SH.meshVS,MKF(SH.objFS));mk('ter',SH.terVS,SH.terFS);mk('tree',SH.treeVS,SH.treeFS);mk('wat',SH.watVS,SH.watFS);mk('sky',SH.skyVS,SH.skyFS);mk('pt',SH.ptVS,SH.ptFS);mk('fn',SH.fnVS,SH.ptFS);
  const LO=x=>x.replace('#version 300 es','#version 300 es\n#define LO');mk('instR',SH.instVS,LO(SH.objFS));mk('meshR',SH.meshVS,LO(MKF(SH.objFS)));mk('terR',SH.terVS,LO(SH.terFS));mk('treeR',SH.treeVS,LO(SH.treeFS));mk('instZ',SH.instZ,SH.nullFS);mk('meshZ',SH.meshZ,SH.nullFS);mk('treeZ',SH.treeZ,SH.nullFS);mk('ao',SH.quadVS,SH.aoFS);mk('bl',SH.quadVS,SH.blFS);mk('dn',SH.quadVS,SH.dnFS);mk('up',SH.quadVS,SH.upFS);mk('out',SH.quadVS,SH.outFS);
  const par=gl.getExtension('KHR_parallel_shader_compile');if(par){const L=Object.values(progs),t0=performance.now();for(;;){const n=L.filter(o=>gl.getProgramParameter(o.p,par.COMPLETION_STATUS_KHR)).length;if(n===L.length||performance.now()-t0>40000)break;opt.progress&&opt.progress('불을 켜는 중',.84+.12*n/L.length);await new Promise(r=>setTimeout(r,60));if(dead)return;}}
  for(const n in progs){const o=progs[n];if(!gl.getProgramParameter(o.p,gl.LINK_STATUS)){const e=n+': '+(gl.getShaderInfoLog(o.a)||'')+(gl.getShaderInfoLog(o.b)||'')+(gl.getProgramInfoLog(o.p)||'');console.error(e);throw new Error(e);}
    const c=gl.getProgramParameter(o.p,gl.ACTIVE_UNIFORMS);for(let i=0;i<c;i++){const f=gl.getActiveUniform(o.p,i);o.u[f.name]=[gl.getUniformLocation(o.p,f.name),f.type];}}
  const setU=(o,U)=>{for(const k in o.u){const v=U[k];if(v===undefined)continue;const[l,t]=o.u[k];if(t===gl.FLOAT)gl.uniform1f(l,v);else if(t===gl.FLOAT_VEC2)gl.uniform2fv(l,v);else if(t===gl.FLOAT_VEC3)gl.uniform3fv(l,v);else if(t===gl.FLOAT_VEC4)gl.uniform4fv(l,v);else if(t===gl.FLOAT_MAT4)gl.uniformMatrix4fv(l,false,v);else gl.uniform1i(l,v);}};
  /* buffers */
  const buf=(d,t,u)=>{const b=gl.createBuffer();gl.bindBuffer(t||gl.ARRAY_BUFFER,b);gl.bufferData(t||gl.ARRAY_BUFFER,d,u||gl.STATIC_DRAW);return b;};
  const cp=[],cn=[],ci=[];{const f=(a,b,c,d,n)=>{const i=cp.length/3;[a,b,c,d].forEach(p=>{cp.push(...p);cn.push(...n);});ci.push(i,i+1,i+2,i,i+2,i+3);};const h=.5;f([-h,0,h],[h,0,h],[h,1,h],[-h,1,h],[0,0,1]);f([h,0,-h],[-h,0,-h],[-h,1,-h],[h,1,-h],[0,0,-1]);f([h,0,h],[h,0,-h],[h,1,-h],[h,1,h],[1,0,0]);f([-h,0,-h],[-h,0,h],[-h,1,h],[-h,1,-h],[-1,0,0]);f([-h,1,h],[h,1,h],[h,1,-h],[-h,1,-h],[0,1,0]);}
  const bP=buf(new Float32Array(cp)),bN=buf(new Float32Array(cn)),bI=(()=>{const v=gl.createVertexArray();return buf(new Uint16Array(ci),gl.ELEMENT_ARRAY_BUFFER);})();
  const instVAO=(b,at)=>{at=at||0;const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,bP);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,bN);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,b);
    [[2,4,gl.FLOAT,0],[3,4,gl.FLOAT,16],[4,4,gl.UNSIGNED_BYTE,32],[5,4,gl.UNSIGNED_BYTE,36]].forEach(a=>{gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],a[2],a[2]!==gl.FLOAT,40,a[3]+at);gl.vertexAttribDivisor(a[0],1);});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bI);gl.bindVertexArray(null);return v;};
  /* 32-unit tiles: culled against the view and drawn front to back */
  const TS=32,TN=12,tileOf=(x,z)=>clamp((x-WX0)/TS|0,0,TN-1)+TN*clamp((z-WZ0)/TS|0,0,TN-1);
  const B=C.B,cls=new Uint8Array(B.n),til=new Uint16Array(B.n),ord=[],rOrd=[];for(let i=0;i<B.n;i++){const f=i*8,x=B.f[f],z=B.f[f+2],h=B.f[f+5],s=G.sdf.at(x,z);cls[i]=B.c[i*8+3]===T.PLAIN?1:0;til[i]=tileOf(x,z);ord.push(i);if(!cls[i]&&(s<7||h>1.5&&s<16||h>2.6&&s<45))rOrd.push(i);}
  ord.sort((a,b)=>til[a]-til[b]||cls[a]-cls[b]);const bIn=buf(B.pack(ord)),tiles=[];for(let i=0;i<ord.length;){let j=i,k=i;const t=til[ord[i]];while(j<ord.length&&til[ord[j]]===t){if(!cls[ord[j]])k=j+1;j++;}tiles.push({x:WX0+(t%TN+.5)*TS,z:WZ0+((t/TN|0)+.5)*TS,n0:k-i,n:j-i,v:instVAO(bIn,i*40)});i=j;}
  const nR=rOrd.length,vR=instVAO(buf(B.pack(rOrd).slice(0,nR*40)));
  const vMesh=gl.createVertexArray();gl.bindVertexArray(vMesh);buf(M.v.subarray(0,M.n*8));[[0,3,0],[1,3,12],[2,2,24]].forEach(a=>{gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],gl.FLOAT,false,32,a[2]);});buf(M.c.subarray(0,M.n*8));for(const k of[3,4]){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,4,gl.UNSIGNED_BYTE,true,8,(k-3)*4);}const nBase=M.ix.length,nMesh=nBase+M.dx.length;{const I=new Uint32Array(nMesh);I.set(M.ix);I.set(M.dx,nBase);buf(I,gl.ELEMENT_ARRAY_BUFFER);}gl.bindVertexArray(null);M.v=M.c=M.ix=M.dx=null;
  /* landmark chunks: hidden ones are skipped, fine parts are drawn only up close */
  const meshDraw=(ok,det)=>{let a=-1,b=-1;const go=(x,y)=>{if(y<=x)return;if(x===b){b=y;return;}if(b>a)gl.drawElements(gl.TRIANGLES,b-a,gl.UNSIGNED_INT,a*4);a=x;b=y;};const v=M.chunks.filter(ok);for(const c of v)go(c.b0,c.b1);for(const c of v)if(det(c))go(nBase+c.d0,nBase+c.d1);if(b>a)gl.drawElements(gl.TRIANGLES,b-a,gl.UNSIGNED_INT,a*4);};
  const inView=(P,x,y,z,r)=>{for(let s=0;s<4;s++){const k=s>>1,g=s&1?-1:1,A=P[3]+g*P[k],B2=P[7]+g*P[4+k],C2=P[11]+g*P[8+k];if(A*x+B2*y+C2*z+P[15]+g*P[12+k]<-r*Math.hypot(A,B2,C2))return false;}return true;};
  /* trees: two levels of detail */
  const TR=C.trees,nT=TR.length/6,mkT=(rings,top)=>{const p=[],x=[];const n=rings[0][2];rings.forEach((r,j)=>{for(let i=0;i<n;i++){const a=(i+j*.5)/n*6.283;p.push(Math.cos(a)*r[0],r[1],Math.sin(a)*r[0]);}});p.push(0,top,0);const ap=rings.length*n;for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;x.push(a,b,c,b,d,c);}for(let i=0;i<n;i++)x.push(ap-n+i,ap-n+(i+1)%n,ap);return{p:buf(new Float32Array(p)),i:(()=>{gl.bindVertexArray(gl.createVertexArray());return buf(new Uint16Array(x),gl.ELEMENT_ARRAY_BUFFER);})(),n:x.length};};
  const tHi=mkT([[.36,.02,6],[.5,.36,6],[.34,.76,6]],1),tLo=mkT([[.50,.16,5]],.98);
  const tId=[...Array(nT).keys()],tT=tId.map(i=>tileOf(TR[i*6],TR[i*6+2]));tId.sort((a,b)=>tT[a]-tT[b]);const packT=id=>{const o=new Float32Array(id.length*6);id.forEach((s,i)=>{for(let k=0;k<6;k++)o[i*6+k]=TR[s*6+k];});return o;};
  const treeVAO=(g,b,at)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,g.p);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,24,at);gl.vertexAttribDivisor(2,1);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,24,at+16);gl.vertexAttribDivisor(3,1);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.i);gl.bindVertexArray(null);return v;};
  const bTr=buf(packT(tId)),tTiles=[];for(let i=0;i<nT;){let j=i;const t=tT[tId[i]];while(j<nT&&tT[tId[j]]===t)j++;tTiles.push({x:WX0+(t%TN+.5)*TS,z:WZ0+((t/TN|0)+.5)*TS,n:j-i,hi:treeVAO(tHi,bTr,i*24),lo:treeVAO(tLo,bTr,i*24)});i=j;}
  const rT=tId.filter(i=>G.sdf.at(TR[i*6],TR[i*6+2])<4.5),vTR=treeVAO(tLo,buf(packT(rT)),0);
  /* terrain: fine around the river, coarser toward the edges */
  const axis=(a,b,seg)=>{const o=[a];let x=a;while(x<b){let s=2.4;for(const g of seg)if(x>=g[0]&&x<g[1]){s=g[2];break;}x+=s;o.push(Math.min(x,b));}return o;};const k=small?1.5:1;
  const ax=axis(WX0,WX1,[[-105,125,.8*k],[-140,150,1.3*k]]),az=axis(WZ0,WZ1,[[-18,48,.8*k],[-75,-18,1.0*k],[-150,120,1.25*k]]),nx=ax.length,nz=az.length,tv=new Float32Array(nx*nz*8),tix=new Uint32Array((nx-1)*(nz-1)*6);
  for(let j=0,o=0;j<nz;j++)for(let i=0;i<nx;i++,o+=8){const x=ax[i],z=az[j],e=.5,h=G.h(x,z),a=G.h(x-e,z),b=G.h(x+e,z),c=G.h(x,z-e),d=G.h(x,z+e);let n=[a-b,2*e,c-d];const l=Math.hypot(...n);tv.set([x,h,z,n[0]/l,n[1]/l,n[2]/l,G.sdf.at(x,z),G.mt.at(x,z)],o);}
  for(let j=0,o=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;tix[o++]=a;tix[o++]=a+nx;tix[o++]=a+1;tix[o++]=a+1;tix[o++]=a+nx;tix[o++]=a+nx+1;}
  const vTer=gl.createVertexArray();gl.bindVertexArray(vTer);buf(tv);[[0,3,0],[1,3,12],[2,2,24]].forEach(a=>{gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],gl.FLOAT,false,32,a[2]);});buf(tix,gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);
  /* coarse copy for reflections and shadows */const cix=[];{const xs=[],zs=[];for(let i=0;i<nx-1;i+=2)xs.push(i);xs.push(nx-1);for(let j=0;j<nz-1;j+=2)zs.push(j);zs.push(nz-1);for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){const a=zs[j]*nx+xs[i],b=zs[j]*nx+xs[i+1],c=zs[j+1]*nx+xs[i],d=zs[j+1]*nx+xs[i+1];cix.push(a,c,b,b,c,d);}}
  const vTerC=gl.createVertexArray();gl.bindVertexArray(vTerC);buf(tv);[[0,3,0],[1,3,12],[2,2,24]].forEach(a=>{gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],gl.FLOAT,false,32,a[2]);});buf(new Uint32Array(cix),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);
  const vWat=gl.createVertexArray();gl.bindVertexArray(vWat);buf(new Float32Array([WX0,WZ0,WX0,WZ1,WX1,WZ0,WX1,WZ1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  const nP=C.lamps.length/8,vPt=gl.createVertexArray();gl.bindVertexArray(vPt);buf(new Float32Array(C.lamps));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);gl.bindVertexArray(null);const vNo=gl.createVertexArray();
  /* ground map */
  const tex=(w,h,i,f,t,fl)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,fl);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,fl);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return x;};
  const tMap=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tMap);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,mapCv);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(ani)gl.texParameterf(gl.TEXTURE_2D,ani.TEXTURE_MAX_ANISOTROPY_EXT,8);mapCv.width=mapCv.height=1;
  /* tiling noise: fbm, wave slope xy, soft grain */
  const tNs=gl.createTexture();{const N=256,o=new Uint8Array(N*N*4),tv1=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),m=k=>((k%p)+p)%p,H=(a,b)=>h2(m(a)+p*7,m(b)+p*13);return lerp(lerp(H(i,j),H(i+1,j),a),lerp(H(i,j+1),H(i+1,j+1),a),b);},wv=(x,y)=>tv1(x/N*16,y/N*16,16)*.6+tv1(x/N*32,y/N*32,32)*.28+tv1(x/N*64,y/N*64,64)*.12;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0,a=.5,n=0;for(let p=8;p<=128;p*=2){s+=a*tv1(x/N*p,y/N*p,p);n+=a;a*=.5;}const k=(y*N+x)*4,w=wv(x,y);o[k]=clamp(s/n*255,0,255);o[k+1]=clamp((.5+(wv(x+1,y)-w)*16*.25)*255,0,255);o[k+2]=clamp((.5+(wv(x,y+1)-w)*16*.25)*255,0,255);o[k+3]=tv1(x/N*32,y/N*32,32)*255;}
    gl.bindTexture(gl.TEXTURE_2D,tNs);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,o);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);}
  /* moving things: cars, trains, boats, cable car */
  const cars=[],rn=mkRng(4);let tot=0;const RD=G.roads.filter(r=>r.tr);RD.forEach(r=>tot+=r.L*r.tr);const NC=Math.round(5200*q);
  const CC=[[.92,.92,.92],[.12,.12,.13],[.60,.62,.64],[.35,.37,.40],[.90,.50,.14],[.20,.34,.62],[.62,.14,.12],[.86,.86,.84]];
  for(const r of RD){const n=Math.round(NC*r.L*r.tr/tot);for(let i=0;i<n;i++){const d=rn()<.5?1:-1,ln=r.w>.4?(rn()<.5?.30:.72):.5,bus=rn()<.07;cars.push({r,s:rn()*r.L,d,o:ln*r.w/2*d,v:.62+rn()*.5,k:0,bus,c:bus?(rn()<.5?[.18,.36,.68]:[.22,.52,.28]):CC[(rn()*CC.length)|0]});}}
  const trains=[];G.roads.filter(r=>!r.tr).forEach((r,j)=>{for(let k=0;k<8;k++)trains.push({r,k,j});});const boats=[];for(let i=0;i<6;i++)boats.push({s:rn(),o:(rn()-.5)*4,d:i&1?1:-1});
  const ND=cars.length+trains.length+boats.length*2+2,dyn=new ArrayBuffer(ND*40),DF=new Float32Array(dyn),DU=new Uint8Array(dyn),bDyn=buf(dyn,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW),vDyn=instVAO(bDyn);
  const setD=(i,x,y,z,r,sx,sy,sz,c,t,rc)=>{const f=i*10,u=i*40+32;DF[f]=x;DF[f+1]=y;DF[f+2]=z;DF[f+3]=r;DF[f+4]=sx;DF[f+5]=sy;DF[f+6]=sz;DF[f+7]=.3;DU[u]=c[0]*255;DU[u+1]=c[1]*255;DU[u+2]=c[2]*255;DU[u+3]=t;DU[u+4]=(rc||c)[0]*255;DU[u+5]=(rc||c)[1]*255;DU[u+6]=(rc||c)[2]*255;DU[u+7]=255;};
  const roadAt=(r,s,hint)=>{let i=clamp((s/.8)|0,0,r.p.length-2);const t=clamp((s-r.len[i])/(r.len[i+1]-r.len[i]||1),0,1),a=r.p[i],b=r.p[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[a[0]+dx*t,lerp(r.y[i],r.y[i+1],t),a[1]+dz*t,dx/l,dz/l];};
  const updDyn=(dt,t)=>{let i=0;for(const c of cars){c.s+=c.v*c.d*dt;if(c.s<0)c.s+=c.r.L;if(c.s>c.r.L)c.s-=c.r.L;const p=roadAt(c.r,c.s),rt=Math.atan2(-p[4]*c.d,p[3]*c.d);setD(i++,p[0]-p[4]*c.o,p[1]+.012,p[2]+p[3]*c.o,rt,c.bus?.27:.15,c.bus?.095:.055,.068,c.c,T.CAR);}
    for(const c of trains){const L=c.r.L+8,s=((t*1.6+c.j*9)%(L*1.6))-4-c.k*.50,v=s>0&&s<c.r.L;const p=roadAt(c.r,clamp(s,0,c.r.L));setD(i++,p[0],v?p[1]+.02:-3,p[2],Math.atan2(-p[4],p[3]),.47,.15,.13,[.84,.86,.87],T.MID,[.72,.74,.76]);}
    const H=G.han;boats.forEach((b,j)=>{const N=H.length-34,u=((b.s*N+t*.045*b.d)%N+N)%N+16,k=u|0,f=u-k,a=H[k],c=H[k+1],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz),x=lerp(a[0],c[0],f)-dz/l*b.o,z=lerp(a[1],c[1],f)+dx/l*b.o,r=Math.atan2(-dz,dx);setD(i++,x,-.02,z,r,.62,.10,.17,[.92,.92,.90],T.PLAIN,[.7,.6,.45]);setD(i++,x,.07,z,r,.40,.12,.13,[.90,.90,.90],T.MID,[.9,.9,.9]);});
    for(let k=0;k<2;k++){const u=.5+.5*Math.sin(t*.12+k*Math.PI),a=G.cable[0],b=G.cable[1];setD(i++,lerp(a[0],b[0],u)+(k?.05:-.05),lerp(a[1],b[1],u)-.13,lerp(a[2],b[2],u),.4,.10,.09,.07,[.86,.24,.16],T.MID,[.9,.9,.9]);}
    gl.bindBuffer(gl.ARRAY_BUFFER,bDyn);gl.bufferSubData(gl.ARRAY_BUFFER,0,dyn);};
  /* targets */
  const SMS=small?2048:4096;const tSh=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tSh);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SMS,SMS,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,a[0],a[1]));
  const fSh=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fSh);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tSh,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  let R=null,W=0,H=0,scale=1;const fbo=(t,d)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(d)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);return f;};
  const target=(w,h,i,t)=>{const x=tex(w,h,i||FI,i===CI&&hdr?gl.RGB:gl.RGBA,t||FT,gl.LINEAR);return{t:x,f:fbo(x),w,h};};
  const freeR=()=>{if(!R)return;[R.ms].forEach(f=>gl.deleteFramebuffer(f));gl.deleteRenderbuffer(R.rc);gl.deleteRenderbuffer(R.rd);gl.deleteRenderbuffer(R.rfd);[R.col,R.refl,R.ao,R.ao2,...R.bl].forEach(o=>{gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f);});gl.deleteTexture(R.dep);};
  const alloc=()=>{const cw=canvas.clientWidth||opt.w||1280,ch=canvas.clientHeight||opt.h||720;const dpr=Math.min(window.devicePixelRatio||1,small?1.6:2)*scale;let w=Math.max(64,Math.round(cw*dpr)),h=Math.max(64,Math.round(ch*dpr));const cap=2600;if(w>cap){h=Math.round(h*cap/w);w=cap;}if(R&&w===W&&h===H)return;W=w;H=h;canvas.width=w;canvas.height=h;freeR();R={};
    const sm=Math.min(4,gl.getInternalformatParameter(gl.RENDERBUFFER,CI,gl.SAMPLES)[0]||0);R.rc=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,R.rc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,CI,w,h);R.rd=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,R.rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,gl.DEPTH_COMPONENT24,w,h);
    R.ms=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,R.ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,R.rc);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,R.rd);
    R.dep=tex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.NEAREST);const ct=tex(w,h,CI,hdr?gl.RGB:gl.RGBA,CT,gl.LINEAR);R.col={t:ct,f:fbo(ct,R.dep),w,h};
    const rw=w>>1,rh=h>>1;R.refl=target(rw,rh);R.rfd=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,R.rfd);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,rw,rh);gl.bindFramebuffer(gl.FRAMEBUFFER,R.refl.f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,R.rfd);
    R.ao=target(rw,rh,gl.RGBA8,gl.UNSIGNED_BYTE);R.ao2=target(rw,rh,gl.RGBA8,gl.UNSIGNED_BYTE);R.bl=[];let a=w>>1,b=h>>1;for(let i=0;i<6&&Math.min(a,b)>6;i++){R.bl.push(target(a,b,CI,CT));a>>=1;b>>=1;}};
  const bindT=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);};
  const use=(n,U)=>{gl.useProgram(progs[n].p);setU(progs[n],U);return progs[n];};
  /* camera + state */
  const cam=Object.assign({x:0,y:0,z:0,d:140,yaw:0,pit:.4},opt.view),tgt={...cam};let fly=null,idle=0,time=opt.time,timeT=opt.time,play=false,season=[0,0,0,0],seasonT=[0,0,0,0];season[opt.season]=1;seasonT[opt.season]=1;
  let prevAvg=0,prevScale=1,hold=false,clock=0,last=0,growT=opt.still?1:0,shKey='',avg=16,cnt=0,ao=true,raf=0,VP=null,orbit=opt.still?0:1;const FOV=.56;
  const clampCam=c=>{c.d=clamp(c.d,3.2,235);c.pit=clamp(c.pit,.07,1.5);const e=Math.hypot(c.x,c.z+10);if(e>120){c.x*=120/e;c.z=(c.z+10)*120/e-10;}};
  const eye=c=>{const y=[c.x+Math.sin(c.yaw)*Math.cos(c.pit)*c.d,c.y+Math.sin(c.pit)*c.d,c.z+Math.cos(c.yaw)*Math.cos(c.pit)*c.d];y[1]=Math.max(y[1],Math.max(0,G.h(y[0],y[2]))+.5);return y;};
  const frame=now=>{raf=requestAnimationFrame(frame);if(dead)return;const raw=now-last;const dt=Math.min(.1,raw/1000);last=now;if(document.hidden)return;
    if(tBad&&raw<200&&growT>=1&&!hold){avg=avg*.94+raw*.06;if(++cnt>60){cnt=0;if(prevAvg&&avg>prevAvg*.94){/* fewer pixels did not help: the browser is throttling, not the GPU */scale=prevScale;hold=true;}else if(avg>27&&scale>.55){prevAvg=avg;prevScale=scale;scale=Math.max(.55,scale*.82);}else prevAvg=0;}}
    if(!opt.still)clock+=dt;if(growT<1)growT=Math.min(1,growT+Math.min(raw,1000)/2900);/* wall time, so slow tabs do not show an empty city */
    if(play){timeT+=dt*.62;if(timeT>=24)timeT-=24;time=timeT;opt.onTime&&opt.onTime(time);}else{let d=timeT-time;if(Math.abs(d)>12)d-=24*Math.sign(d);time=(time+d*(1-Math.exp(-dt*(opt.still?60:5)))+24)%24;}
    for(let i=0;i<4;i++)season[i]+=(seasonT[i]-season[i])*(1-Math.exp(-dt*(opt.still?60:2.6)));
    idle+=dt;
    if(fly){fly.t=Math.min(1,fly.t+dt/fly.T);const e=fly.t<.5?4*fly.t**3:1-Math.pow(-2*fly.t+2,3)/2;for(const k of['x','y','z','yaw','pit'])tgt[k]=lerp(fly.a[k],fly.b[k],e);tgt.d=Math.exp(lerp(Math.log(fly.a.d),Math.log(fly.b.d),e))+Math.sin(e*Math.PI)*fly.hop;Object.assign(cam,tgt);if(fly.t>=1)fly=null;}
    else{if(orbit&&idle>3)tgt.yaw+=dt*.018*Math.min(1,(idle-3)/3);clampCam(tgt);const s=1-Math.exp(-dt*9);for(const k in cam)cam[k]+=(tgt[k]-cam[k])*s;}
    tuned();opt.onFrame&&opt.onFrame(api);};
  /* resolution follows the measured GPU time, so a throttled tab never turns blurry; frame pacing is only the fallback */
  const tq=gl.getExtension('EXT_disjoint_timer_query_webgl2');let tBad=!tq,tQ=null,tN=0,tZ=0,gms=0,gN=0;
  function tuned(){if(tBad||growT<1){render();return;}
    if(tQ&&gl.getQueryParameter(tQ,gl.QUERY_RESULT_AVAILABLE)){const v=gl.getQueryParameter(tQ,gl.QUERY_RESULT)/1e6,dj=gl.getParameter(tq.GPU_DISJOINT_EXT);gl.deleteQuery(tQ);tQ=null;
      if(v<.05){if(++tZ>4)tBad=true;}else if(!dj){gms=gN?gms*.8+Math.min(v,60)*.2:Math.min(v,60);if(++gN>=14){const o=scale;if(gms>19)scale=Math.max(.55,scale*.85);else if(gms<10)scale=Math.min(1,scale/.85);if(scale!==o)gN=0;}}}
    if(!tQ&&++tN%4===0){tQ=gl.createQuery();gl.beginQuery(tq.TIME_ELAPSED_EXT,tQ);render();gl.endQuery(tq.TIME_ELAPSED_EXT);}else render();}
  const P3=(x,y,z)=>{if(!VP)return null;const w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];if(w<=0)return null;return[(VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w*.5+.5,.5-(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w*.5,w];};
  let lastDt=0;
  function render(){alloc();const K=mixKey(time),S=sunDir(time),E=eye(cam),near=Math.max(.10,cam.d*.05),far=720,asp=W/H,fov=asp<1?FOV*1.25:FOV;const PM=M4.persp(fov,asp,near,far),V=M4.look(E,[cam.x,cam.y,cam.z],[0,1,0]);VP=M4.mul(PM,V);
    const d=clock-lastDt;lastDt=clock;updDyn(d,clock);
    const ha=clock*.12,led=[.10+.09*Math.sin(ha),.46+.22*Math.sin(ha*1.3+1),.95];
    /* shadow frustum follows the focus */
    const hs=clamp(cam.d*.95,5,150),q=hs/10,cx=Math.round(cam.x/q)*q,cz=Math.round((cam.z-cam.d*.12*Math.cos(cam.yaw))/q)*q,L=S.d,sv=M4.look([cx+L[0]*220,L[1]*220,cz+L[2]*220],[cx,0,cz],Math.abs(L[1])>.98?[0,0,1]:[0,1,0]),SVP=M4.mul(M4.ortho(-hs,hs,-hs,hs,20,460),sv);
    const U={uVP:VP,uSVP:SVP,uCam:E,uSun:S.d,uSunC:K[1],uZen:K[2],uHor:K[3],uGlow:K[4],uAmb:K[5],uGnd:K[6],uLed:led,uP:[K[8],K[9],clock,season[3]],uF:[cam.d*.66+10,.0033,.30*(1-K[8]),growT],uS:season,uClip:0,uShB:hs/SMS*3.2,uShD:lerp(.00009,.0006,sst(6,70,hs)),uMap:0,uSh:1,uRefl:2,uNs:6,uInv:[1/W,1/H],uPx:H/(2*Math.tan(fov/2)),uMoon:[-.62,.28,-.73]};
    const key=[cx,cz,hs.toFixed(1),S.d.map(v=>v.toFixed(4)),growT.toFixed(3)].join();
    gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
    if(key!==shKey){shKey=key;bindT(1,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fSh);gl.viewport(0,0,SMS,SMS);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);gl.disable(gl.CULL_FACE);
      bindT(0,tMap);const inS=t=>Math.hypot(t.x-cx,t.z-cz)<hs*1.5+TS;use('instZ',U);for(const t of tiles)if(inS(t)){gl.bindVertexArray(t.v);gl.drawElementsInstanced(gl.TRIANGLES,30,gl.UNSIGNED_SHORT,0,hs>70?t.n0:t.n);}use('meshZ',U);gl.bindVertexArray(vMesh);meshDraw(c=>Math.hypot(c.x-cx,c.z-cz)<hs*1.5+c.r+4,c=>hs<34);gl.polygonOffset(3,8);gl.bindVertexArray(vTer);gl.drawElements(gl.TRIANGLES,tix.length,gl.UNSIGNED_INT,0);gl.polygonOffset(1.5,3);use('treeZ',U);const tk=hs>45?'lo':'hi',tg=hs>45?tLo:tHi;for(const t of tTiles)if(inS(t)){gl.bindVertexArray(t[tk]);gl.drawElementsInstanced(gl.TRIANGLES,tg.n,gl.UNSIGNED_SHORT,0,t.n);}gl.disable(gl.POLYGON_OFFSET_FILL);}
    bindT(0,tMap);bindT(1,tSh);
    bindT(6,tNs);
    const vis=L=>{const o=[];for(const t of L){let ok=true;const y=3,r=25;for(const s of[0,1,2,3]){const k=s>>1,g=s&1?-1:1,A=VP[3]+g*VP[k],B2=VP[7]+g*VP[4+k],C2=VP[11]+g*VP[8+k],D2=VP[15]+g*VP[12+k];if(A*t.x+B2*y+C2*t.z+D2<-r*Math.hypot(A,B2,C2)){ok=false;break;}}if(ok){t.d=Math.hypot(t.x-E[0],E[1]-y,t.z-E[2]);o.push(t);}}return o.sort((a,b)=>a.d-b.d);};
    const inst=(n)=>gl.drawElementsInstanced(gl.TRIANGLES,30,gl.UNSIGNED_SHORT,0,n);
    const objs=(U,refl)=>{const k=refl?'R':'';gl.enable(gl.CULL_FACE);gl.frontFace(refl?gl.CW:gl.CCW);use('inst'+k,U);if(refl){gl.bindVertexArray(vR);inst(nR);}else for(const t of vis(tiles)){gl.bindVertexArray(t.v);inst(t.d>125?t.n0:t.n);}gl.bindVertexArray(vDyn);inst(ND);gl.disable(gl.CULL_FACE);use('mesh'+k,U);gl.bindVertexArray(vMesh);meshDraw(c=>inView(U.uVP,c.x,c.y,c.z,c.r),c=>!refl&&Math.hypot(c.x-E[0],c.y-E[1],c.z-E[2])-c.r<c.near);
      use('tree'+k,U);if(refl){gl.bindVertexArray(vTR);gl.drawElementsInstanced(gl.TRIANGLES,tLo.n,gl.UNSIGNED_SHORT,0,rT.length);}else for(const t of vis(tTiles)){const h=t.d<78;gl.bindVertexArray(h?t.hi:t.lo);gl.drawElementsInstanced(gl.TRIANGLES,h?tHi.n:tLo.n,gl.UNSIGNED_SHORT,0,t.n);}
      use('ter'+k,U);gl.bindVertexArray(refl?vTerC:vTer);gl.drawElements(gl.TRIANGLES,refl?cix.length:tix.length,gl.UNSIGNED_INT,0);};
    const pts=U=>{gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);use('pt',U);gl.bindVertexArray(vPt);gl.drawArrays(gl.POINTS,0,nP);const f=G.fount;use('fn',{...U,uB:[f.x,f.z,f.nx,f.nz],uB2:[f.h,0]});gl.bindVertexArray(vNo);gl.drawArrays(gl.POINTS,0,small?4000:9000);gl.depthMask(true);gl.disable(gl.BLEND);};
    /* planar reflection */
    const mir=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]),UR={...U,uVP:M4.mul(VP,mir),uCam:[E[0],-E[1],E[2]],uClip:1,uPx:U.uPx/2};
    bindT(2,null);gl.bindFramebuffer(gl.FRAMEBUFFER,R.refl.f);gl.viewport(0,0,R.refl.w,R.refl.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);objs(UR,true);pts(UR);
    /* main */
    bindT(2,R.refl.t);gl.bindFramebuffer(gl.FRAMEBUFFER,R.ms);gl.viewport(0,0,W,H);gl.clear(gl.DEPTH_BUFFER_BIT);objs(U,false);use('wat',U);gl.bindVertexArray(vWat);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    use('sky',{...U,uIVP:M4.inv(VP)});gl.bindVertexArray(vNo);gl.drawArrays(gl.TRIANGLES,0,3);pts(U);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,R.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,R.col.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
    /* post */
    gl.disable(gl.DEPTH_TEST);const pass=(n,dst,src,U2)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:W,dst?dst.h:H);bindT(3,src);use(n,{uD:3,...U2});gl.drawArrays(gl.TRIANGLES,0,3);};
    if(ao){const ty=Math.tan(fov/2);pass('ao',R.ao,R.dep,{uA:[ty*asp,ty,near,far],uR:[clamp(cam.d*.012,.05,1.1),R.ao.w,R.ao.h]});pass('bl',R.ao2,R.ao.t,{uPxl:[1/R.ao.w,1/R.ao.h]});}else{gl.bindFramebuffer(gl.FRAMEBUFFER,R.ao2.f);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT);}
    const bl=R.bl;pass('dn',bl[0],R.col.t,{uPxl:[1/W,1/H],uK:lerp(1.9,.55,K[8])});for(let i=1;i<bl.length;i++)pass('dn',bl[i],bl[i-1].t,{uPxl:[1/bl[i-1].w,1/bl[i-1].h],uK:0});
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=bl.length-1;i>0;i--)pass('up',bl[i-1],bl[i].t,{uPxl:[1/bl[i].w,1/bl[i].h],uK:.78});gl.disable(gl.BLEND);
    bindT(4,bl[0].t);bindT(5,R.ao2.t);pass('out',null,R.col.t,{uBl:4,uAO:5,uG:[K[7]*lerp(1,.84,season[3]*(1-K[8])),lerp(.05,.17,K[8]),lerp(.85,.55,K[8]),K[8]],uRes:[W,H],uTm:clock});gl.bindVertexArray(null);bindT(3,null);}
  /* input */
  const ptrs=new Map();let mode=null;const touch=()=>{idle=0;if(fly){fly=null;}opt.onInput&&opt.onInput();};
  const pan=(dx,dy)=>{const k=tgt.d*2*Math.tan(FOV/2)/(canvas.clientHeight||700),c=Math.cos(tgt.yaw),s=Math.sin(tgt.yaw),v=dy*k/Math.max(.35,Math.sin(tgt.pit));tgt.x-=dx*k*c+v*s;tgt.z-=-dx*k*s+v*c;tgt.y+=(clamp(Math.max(.3,G.h(tgt.x,tgt.z)),.3,6)-tgt.y)*.15;clampCam(tgt);};
  const on=(e,f,o)=>{canvas.addEventListener(e,f,o);off.push(()=>canvas.removeEventListener(e,f,o));},off=[];
  on('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);mode=e.button===2||e.shiftKey||e.ctrlKey?'pan':'rot';touch();});
  on('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(ptrs.size===2){const o=[...ptrs].find(q=>q[0]!==e.pointerId)[1],a=Math.hypot(p[0]-o[0],p[1]-o[1]),b=Math.hypot(e.clientX-o[0],e.clientY-o[1]);tgt.d*=clamp(a/Math.max(1,b),.8,1.25);pan(dx*.5,dy*.5);}else if(mode==='pan')pan(dx,dy);else{tgt.yaw-=dx*.0052;tgt.pit+=dy*.0042;clampCam(tgt);}p[0]=e.clientX;p[1]=e.clientY;touch();});
  const up=e=>{ptrs.delete(e.pointerId);};on('pointerup',up);on('pointercancel',up);on('contextmenu',e=>e.preventDefault());on('wheel',e=>{e.preventDefault();tgt.d*=Math.exp(clamp(e.deltaY,-120,120)*.0016);clampCam(tgt);touch();},{passive:false});
  on('keydown',e=>{const m={ArrowLeft:[-.09,0],ArrowRight:[.09,0],ArrowUp:[0,.06],ArrowDown:[0,-.06]}[e.key];if(m){tgt.yaw+=m[0];tgt.pit+=m[1];}else if(e.key==='+'||e.key==='=')tgt.d*=.88;else if(e.key==='-')tgt.d*=1.14;else return;e.preventDefault();clampCam(tgt);touch();});
  on('webglcontextlost',e=>{e.preventDefault();dead=true;cancelAnimationFrame(raf);opt.onLost&&opt.onLost();});
  const api={gl,G,cam,project:P3,stats:()=>({grow:growT,W,H,scale,avg,gms,gN,timer:!tBad,ao,inst:B.n,trees:nT,mesh:nMesh/3,dyn:ND}),get time(){return time;},
    setTime(h){timeT=((h%24)+24)%24;},jumpTime(h){time=timeT=h;},setSeason(i){seasonT=[0,0,0,0];seasonT[i]=1;},setPlay(p){play=p;},setOrbit(v){orbit=v;},
    fly(v,instant){const b={...tgt,...v};let dy=b.yaw-tgt.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));b.yaw=tgt.yaw+dy;if(instant){Object.assign(tgt,b);Object.assign(cam,b);return;}const m=Math.hypot(b.x-tgt.x,b.z-tgt.z);fly={a:{...tgt},b,t:0,T:clamp(1.6+m*.014,1.8,3.2),hop:m*.30};idle=-2;},
    zoom(f){tgt.d*=f;clampCam(tgt);touch();},setStill(s){opt.still=s;orbit=s?0:1;if(s)growT=1;},
    renderOnce(){render();},destroy(){dead=true;cancelAnimationFrame(raf);off.forEach(f=>f());const x=gl.getExtension('WEBGL_lose_context');x&&x.loseContext();}};
  await step('불을 켜는 중',.96);if(dead)return;last=performance.now();raf=requestAnimationFrame(frame);opt.progress&&opt.progress('',1);return api;
}
