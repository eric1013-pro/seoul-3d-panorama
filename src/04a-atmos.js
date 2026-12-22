/* ---------- atmosphere: scattering tables, volumetric clouds, haze with light shafts ---------- */
const GL_ATM=GL_HEAD+`
in vec2 v;out vec4 o;const float PI=3.14159265,RG=6360.,RT=6460.;const float HZ=1.35;/* city haze */
vec3 sR(float h){return vec3(5.802,13.558,33.1)*1e-3*exp(-h/8.);}
float sM(float h){return 3.996e-3*HZ*exp(-h/1.2);}
vec3 ext(float h){return sR(h)+sM(h)*1.11+vec3(.650,1.881,.085)*1e-3*max(0.,1.-abs(h-25.)/15.);}
float top(float r,float mu){return max(0.,-r*mu+sqrt(max(0.,r*r*(mu*mu-1.)+RT*RT)));}
bool hitG(float r,float mu){return mu<0.&&r*r*(mu*mu-1.)+RG*RG>=0.;}
float botD(float r,float mu){return max(0.,-r*mu-sqrt(max(0.,r*r*(mu*mu-1.)+RG*RG)));}
vec2 tUV(float r,float mu){float H=sqrt(RT*RT-RG*RG),rho=sqrt(max(0.,r*r-RG*RG)),d=top(r,mu),a=RT-r,b=rho+H;return vec2((d-a)/(b-a),rho/H);}
uniform sampler2D uTr,uMs;
vec3 sunT(float r,float mu){float mh=-sqrt(max(0.,1.-(RG/r)*(RG/r)));return textureLod(uTr,tUV(r,mu),0.).rgb*smoothstep(-.012,.012,mu-mh);}
float phR(float c){return .0596831*(1.+c*c);}
float phM(float c){float g=.80,k=.1193662*(1.-g*g)/(2.+g*g);return k*(1.+c*c)/pow(1.+g*g-2.*g*c,1.5);}
`;
const AT={};
AT.trFS=GL_ATM+`void main(){float H=sqrt(RT*RT-RG*RG),rho=H*v.y,r=sqrt(rho*rho+RG*RG),a=RT-r,b=rho+H,d=a+v.x*(b-a);float mu=d<=0.?1.:clamp((H*H-rho*rho-d*d)/(2.*r*d),-1.,1.);vec3 s=vec3(0);float n=40.,st=top(r,mu)/n;for(float i=.5;i<n;i++){float t=i*st;s+=ext(sqrt(r*r+t*t+2.*r*mu*t)-RG)*st;}o=vec4(exp(-s),1.);}`;
AT.msFS=GL_ATM+`void main(){float ms=v.x*2.-1.,r=RG+.01+v.y*(RT-RG-.02);vec3 S=vec3(sqrt(max(0.,1.-ms*ms)),ms,0),L=vec3(0),F=vec3(0);const float N=8.;
 for(float i=.5;i<N;i++)for(float j=.5;j<N;j++){float ph=2.*PI*i/N,ct=1.-2.*j/N,stt=sqrt(1.-ct*ct);vec3 d=vec3(cos(ph)*stt,ct,sin(ph)*stt);bool g=hitG(r,d.y);float D=g?botD(r,d.y):top(r,d.y);vec3 T=vec3(1),l=vec3(0),f=vec3(0);float st=D/20.;
  for(float k=.5;k<20.;k++){float t=k*st;vec3 p=vec3(0,r,0)+d*t;float q=length(p),h=q-RG;vec3 e=ext(h),sc=sR(h)+sM(h),Ts=exp(-e*st),I=(1.-Ts)/max(e,1e-7);l+=T*I*sc*sunT(q,dot(p,S)/q)*.0795775;f+=T*I*sc;T*=Ts;}
  if(g){vec3 p=vec3(0,r,0)+d*D;float q=length(p),m=dot(p,S)/q;l+=T*sunT(q,m)*max(m,0.)*.2/PI;}
  L+=l;F+=f;}
 L/=N*N;F/=N*N;o=vec4(L/(1.-min(F,vec3(.98))),1.);}`;
/* sky by azimuth from the sun (u) and elevation (v) */
AT.skFS=GL_ATM+`uniform vec4 uSk;/* sun elevation, scale, night, lit */uniform float uOv;/* overcast */void main(){vec2 sz=vec2(textureSize(uTr,0));float u=clamp((v.x*128.-.5)/127.,0.,1.),w=clamp((v.y*128.-.5)/127.,0.,1.);float az=u*u*PI,el=w*w*PI*.5+.0005;
 vec3 d=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el)),S=vec3(cos(uSk.x),sin(uSk.x),0);float r=RG+.25,D=min(top(r,d.y),420.),c=dot(d,S);vec3 T=vec3(1),L=vec3(0);const float N=36.;float pt=0.;
 for(float i=0.;i<N;i++){float x=(i+1.)/N,t1=D*x*x,st=t1-pt,t=pt+st*.4;pt=t1;vec3 p=vec3(0,r,0)+d*t;float q=length(p),h=max(q-RG,0.),m=dot(p,S)/q;vec3 e=ext(h),sr=sR(h);float sm=sM(h);vec3 Ts=exp(-e*st);vec3 ms=textureLod(uMs,vec2(m*.5+.5,h/100.),0.).rgb;vec3 J=sunT(q,m)*(sr*phR(c)+sm*phM(c))+ms*(sr+sm);L+=T*J*(1.-Ts)/max(e,1e-7);T*=Ts;}
 L*=uSk.y;float hz=exp(-el*5.5),hz2=exp(-el*17.);vec3 ng=vec3(.0036,.0074,.0200)+vec3(.0050,.0088,.0200)*hz+vec3(.031,.028,.018)*hz2*uSk.w+vec3(.0050,.0034,.0026)*hz*uSk.w;float tw=exp(-pow((uSk.x+.115)/.075,2.));vec3 bh=vec3(.012,.040,.100)*(.55+.60*hz)*tw;float ls=smoothstep(.10,-.05,uSk.x);L=mix(L,dot(L,vec3(.3,.55,.15))*vec3(1.04,.98,1.02),ls*.30);L*=mix(vec3(1),vec3(.93,.985,1.06),smoothstep(.12,.45,uSk.x)*exp(-el*2.5));L*=mix(vec3(1),vec3(1.12,.88,.70),smoothstep(.30,.10,uSk.x)*smoothstep(-.10,.02,uSk.x)*exp(-el*3.));vec3 res=L*mix(vec3(1),vec3(.86,1.02,1.25),tw*.7)+bh+ng*uSk.z*1.5;
 /* a closed cloud deck: even light, grey by day, lit from below by the city at night */
 if(uOv>0.){float lu=dot(L+bh,vec3(.3,.55,.15));vec3 g=mix(lu*vec3(.90,1.,1.10),vec3(lu),.35)*mix(.80,1.05,smoothstep(0.,1.2,el))+vec3(.0060,.0078,.0125)*uSk.z+vec3(.030,.021,.014)*uSk.z*uSk.w*(.55+1.2*exp(-el*3.2));res=mix(res,g,uOv);}
 o=vec4(res,1.);}`;
/* cosine-weighted light arriving at a surface, from sky above and lit ground below */
AT.irFS=GL_COMMON+`in vec2 v;out vec4 o;uniform vec4 uSk;void main(){float az=clamp((v.x*32.-.5)/31.,0.,1.)*PI,ny=clamp((v.y*32.-.5)/31.,0.,1.)*2.-1.,k=sqrt(max(0.,1.-ny*ny));vec3 n=vec3(cos(az)*k,ny,sin(az)*k);vec3 s=vec3(0);float W=0.;
 vec3 up=vec3(0);for(float i=.5;i<6.;i++)for(float j=.5;j<4.;j++){float a=i/6.*PI,e=j/4.*1.5708;up+=skyA(a,e)*sin(e)*cos(e);}up*=2.*1.5708/24.;
 vec3 gr=(uSunC*max(uSun.y,0.)*.62+up)*vec3(.17,.16,.14)+vec3(.060,.036,.018)*uP.x*uP.y;
 for(float i=.5;i<16.;i++)for(float j=.5;j<16.;j++){float a=i/16.*2.*PI,y=1.-2.*j/16.,q=sqrt(1.-y*y);vec3 d=vec3(cos(a)*q,y,sin(a)*q);float w=max(dot(n,d),0.);if(w<=0.)continue;s+=w*(y>0.?skyA(min(a,2.*PI-a),asin(y)):gr);W+=w;}vec3 r=s/W;/* low sun: the shade picks up warm light bounced around the city */float lw=smoothstep(.42,.06,uSk.x)*smoothstep(-.10,.0,uSk.x);r=mix(r,vec3(dot(r,LM))*vec3(1.06,1.,.94),lw*.42)*(1.+.62*lw);/* daylight bounces between bright walls and roofs, so city shade is lighter and less blue than open sky alone */float dy=smoothstep(.10,.40,uSk.x);r=mix(r,vec3(dot(r,LM))*vec3(1.03,1.,.96),.42*dy*(1.-lw*.6))*(1.+.42*dy*(1.-lw));o=vec4(r,1.);}`;
/* tiling cloud noise: billowy base in r, finer cells in g, b, a */
AT.n3FS=GL_HEAD+`in vec2 v;out vec4 o;uniform float uZ;
uvec3 pcg(uvec3 q){q=q*1664525u+1013904223u;q.x+=q.y*q.z;q.y+=q.z*q.x;q.z+=q.x*q.y;q^=q>>16u;q.x+=q.y*q.z;q.y+=q.z*q.x;q.z+=q.x*q.y;return q;}
vec3 h3(vec3 p,float f){return vec3(pcg(uvec3(mod(p,f)+f*7.)))/4294967295.;}
float wor(vec3 p,float f){p*=f;vec3 i=floor(p),u=fract(p);float d=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 c=vec3(x,y,z),q=c+h3(i+c,f)-u;d=min(d,dot(q,q));}return 1.-min(1.,sqrt(d));}
float gr(vec3 p,float f){p*=f;vec3 i=floor(p),u=fract(p),w=u*u*u*(u*(u*6.-15.)+10.);float r=0.;for(int k=0;k<8;k++){vec3 c=vec3(k&1,(k>>1)&1,(k>>2)&1);float m=dot(h3(i+c,f)*2.-1.,u-c);vec3 q=mix(1.-w,w,c);r+=m*q.x*q.y*q.z;}return r;}
float wf(vec3 p,float f){return wor(p,f)*.625+wor(p,f*2.)*.25+wor(p,f*4.)*.125;}
void main(){vec3 p=vec3(v,uZ);float g=0.,a=.5;for(float f=4.;f<65.;f*=2.){g+=a*gr(p,f);a*=.55;}g=clamp(g*1.15+.5,0.,1.);float w1=wf(p,4.),w2=wf(p,8.),w3=wf(p,16.);o=vec4(clamp((g-(w1*-1.+1.)*.62)/(1.-(1.-w1)*.62),0.,1.),w1,w2,w3);}`;
const GL_CLOUD=`
uniform sampler3D uN3;uniform vec3 uSunK,uSunD;uniform vec4 uCk;/* cover, density, bottom, top */
const float RC=14000.,TM=1350.;
float covr(vec2 p){p+=uP.z*vec2(.32,.12);float a=textureLod(uNs,p/900.,3.5).r,b=textureLod(uNs,p/260.+.37,3.4).r;float t=mix(.70,.40,uCk.x);return smoothstep(t-.005,t+.165,a*.84+b*.17);}
/* a solid heap first, then heads of three sizes grow out of its skin; the noise fades out where the heap is thin, so no crumbs float beside it. uCrv: how deep between two heads the sample lies */
float uCrv;
float dens(vec3 p,float c,bool det){float h=(p.y-uCk.z)/(uCk.w-uCk.z);if(h<=0.||h>=1.)return 0.;vec3 q=p+uP.z*vec3(.38,.05,.14);/* turrets: some parts of the heap boil up high, others stay low */vec2 l2=textureLod(uN3,vec3(q.x,7.+p.y*.45,q.z)/70.+.21,.6).gb;float lu=smoothstep(.22,.78,l2.x*.78+l2.y*.22);float tp=clamp(mix(.22,.80,c)+(lu-.45)*.80*smoothstep(.10,.45,c),.16,1.);float pr=smoothstep(0.,.06,h)*(1.-smoothstep(tp*.50,tp,h));
 float b=clamp(c*(.80+.42*lu),0.,1.)*pr*smoothstep(.24,.62,c);if(b<.14)return 0.;float g=smoothstep(.13,.40,b),n=textureLod(uN3,q*vec3(1.,1.2,1.)/88.,0.).g;float d=b*1.36-.50+(n-.48)*1.55*g;if(!det)return clamp((d+.02)*2.4,0.,1.);if(d<-.42)return 0.;
 vec3 e=textureLod(uN3,q/43.+.13,0.).gba,e2=textureLod(uN3,q/10.5+.31,0.).gba;float s=dot(e,vec3(.52,.30,.18)),f=dot(e2,vec3(.50,.30,.20)),up=smoothstep(.03,.20,h);uCrv=smoothstep(.25,.62,s*.7+f*.3);
 d+=g*((s-.46)*mix(-.4,2.3,up)+(f-.46)*mix(-.9,1.15,up));return clamp(d*2.6,0.,1.);}
float hg(float c,float g){return .0795775*(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);}
vec4 clouds(vec3 ro,vec3 rd,float n,float j){float ab=smoothstep(uCk.z-4.,uCk.z-18.,ro.y);if(rd.y<-.002||ab<=0.||uCk.x<.01)return vec4(0,0,0,1);float y=max(rd.y,0.);
 float t0=RC*(-y+sqrt(y*y+2.*(uCk.z-ro.y)/RC)),t1=min(RC*(-y+sqrt(y*y+2.*(uCk.w-ro.y)/RC)),TM);if(t0>=t1)return vec4(0,0,0,1);t1=min(t1,t0+360.);
 float st=(t1-t0)/n,T=1.,dist=0.,wd=0.;vec3 L=vec3(0);float c=dot(rd,uSunD);float ph=mix(hg(c,.55),hg(c,-.18),.45)+.07*hg(c,.88);vec3 aT=irr(vec3(0,1,0))*.80,aB=irr(vec3(0,1,0))*.34+irr(vec3(0,-1,0))*1.1+vec3(.040,.026,.017)*uP.x*uP.y;
 /* long strides through clear air, short ones inside a cloud */
 float bs=st*1.30,fs=min(st*.42,.95+t0*.0032),fine=0.,t=t0+bs*j;for(float i=0.;i<n*1.7;i++){if(t>t1)break;vec3 p=ro+rd*t;p.y+=t*t/(2.*RC);float cv=covr(p.xz),d=cv>.005?dens(p,cv,true):0.,cr=uCrv;if(d>.004&&fine<.5){fine=9.;t=max(t-bs+fs*j,t0);continue;}if(d<=.004)fine=max(fine-1.,0.);else{fine=5.;{float h=clamp((p.y-uCk.z)/(uCk.w-uCk.z),0.,1.);float od=0.,ls=.8;vec3 q=p;for(int k=0;k<4;k++){q+=uSunD*ls;od+=dens(q,covr(q.xz),k<2)*ls;ls*=2.1;}
    float se=uCk.y;/* what gets through once, and what wanders through the cloud before it comes out; the second fills the body with colour */float b=exp(-od*se*.55),b2=exp(-od*se*.10)*.50*mix(.55,1.1,cr),b3=exp(-od*se*.014)*.15*mix(.45,1.1,cr);float pw=1.-exp(-d*se*9.);vec3 S=uSunK*(b*ph*10.+b2*(.50+ph*1.8)+b3*(.55+.45*smoothstep(-.2,.9,c)))*mix(.42,1.08,pw)+mix(aB*.92,aT,smoothstep(0.,.75,h))*mix(.42,1.16,cr)*mix(1.18,.52,dens(p+vec3(0,2.3,0)-uSunD*.6,cv,true));float a=1.-exp(-d*se*fs);L+=T*a*S;dist+=T*a*t;wd+=T*a;T*=1.-a;if(T<.015){T=0.;break;}}}t+=fine>.5?fs:bs;}
 if(wd<=0.)return vec4(0,0,0,1);dist/=wd;float A=exp(-dist*.00085-max(dist-820.,0.)*.0042);L=mix(skyV(rd)*(1.-T),L,A);return mix(vec4(0,0,0,1),vec4(L,T),ab);}
`;
AT.clFS=GL_COMMON+GL_CLOUD+`in vec2 v;uniform mat4 uIVP,uPVP;uniform sampler2D uHist;uniform float uKeep,uStp;out vec4 o;void main(){vec4 a=uIVP*vec4(v*2.-1.,1.,1.);vec3 dw=normalize(a.xyz/a.w-uCam);float s,s0,rR;vec3 d=rimD(dw,s,s0,rR);if(s<s0){o=vec4(0,0,0,1);return;}vec4 c=clouds(uCam,d,uStp,ign(gl_FragCoord.xy));vec4 q=uPVP*vec4(uCam+dw*700.,1.);vec2 u=q.xy/q.w*.5+.5;float k=q.w>0.&&all(greaterThan(u,vec2(0)))&&all(lessThan(u,vec2(1)))?uKeep:0.;o=mix(c,textureLod(uHist,u,0.),k);}`;
/* small panorama of sky and clouds that glass and water reflect */
AT.enFS=GL_COMMON+GL_CLOUD+`in vec2 v;out vec4 o;void main(){float a=(v.x-.5)*2.*PI,e=v.y*v.y*1.5708;vec3 d=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e));vec4 c=clouds(vec3(uCam.x,2.,uCam.z),d,18.,ign(gl_FragCoord.xy));vec3 s=skyV(d);o=vec4(min(s*c.a+c.rgb,vec3(30.)),1.);}`;
/* haze near the ground: sun shafts by day, city glow by night */
AT.voFS=(GL_COMMON+GL_LIT).replace('#version 300 es','#version 300 es\n#define LO')+`in vec2 v;uniform sampler2D uD;uniform mat4 uIVP;uniform vec4 uVl;/* haze, haze height, mist, reach */out vec4 o;
float hg(float c,float g){return .0795775*(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);}
void main(){float z=textureLod(uD,v,0.).r;vec4 a=uIVP*vec4(v*2.-1.,z*2.-1.,1.);vec3 w=a.xyz/a.w,r=w-uCam;float D=length(r);r/=D;D=min(D,uVl.w);if(r.y<0.)D=min(D,(uCam.y+.2)/-r.y);const float N=
#ifdef LITE
 6.
#else
 14.
#endif
 ;float j=ign(gl_FragCoord.xy+17.),T=1.,c=dot(r,uSun),ph=mix(hg(c,.76),.0795775,.35)*12.566;vec3 L=vec3(0),am=irr(vec3(0,1,0))*.8;float pt=0.;
 for(float i=0.;i<N;i++){float x=(i+j)/N,t=D*x*x,st=D*(2.*x)/N;vec3 p=uCam+r*t;float y=max(p.y,0.);float n=textureLod(uNs,p.xz/46.+uP.z*.0035+y*.02,0.).r;float d=uVl.x*exp(-y/uVl.y)+uVl.z*exp(-y*y*.9)*smoothstep(.34,.66,n);if(d<1e-5)continue;
  float s=1.;for(int k=1;k<3;k++){vec3 q=(uSV[k]*vec4(p,1.)).xyz*.5+.5;vec2 e=abs(q.xy-.5);if(max(e.x,e.y)<.49){s=q.z>textureLod(uShR,vec3(q.xy,float(k)),0.).r+.0004?0.:1.;break;}}s*=cloudSh(p.xz-uSun.xz/max(uSun.y,.05)*y);
  vec3 S=uSunC*ph*s*.30+am;if(uP.x>.01)S+=vec3(1.,.56,.27)*uP.x*uP.y*.34*(textureLod(uMap,muv(p.xz),6.).r+textureLod(uMap,muv(p.xz),7.5).r)*exp(-y*.55);float k=exp(-d*st);L+=T*(1.-k)*S;T*=k;}
 o=vec4(L,T);}`;
