const GL_COMMON=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;
uniform mat4 uVP,uSVP;uniform vec3 uCam,uSun,uSunC,uZen,uHor,uGlow,uAmb,uGnd,uLed;
uniform vec4 uP;/* night, lit, time, snow */uniform vec4 uF;/* fogStart, fogDensity, cloud, grow */uniform vec4 uS;/* seasons */
uniform float uClip,uShB,uShD;uniform sampler2D uMap,uNs;uniform sampler2DShadow uSh;
float h1(float n){return fract(sin(n)*43758.5453);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){return texture(uNs,p/32.).a;}float fb(vec2 p){return texture(uNs,p/8.).r;}float fb0(vec2 p){return textureLod(uNs,p/8.,1.).r;}
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 c=mix(uZen,uHor,exp(-h*6.4));float s=max(dot(normalize(vec3(d.x,h,d.z)),uSun),0.);return c+uGlow*(pow(s,7.)*.32+pow(s,44.)*.60)*exp(-h*4.4);}
vec2 muv(vec2 p){return(p+160.)/320.;}
vec3 lin(vec3 c){return c*c*(.35+.65*c);}
`;
const GL_LIT=`
float shadowAt(vec3 w,vec3 n){vec4 s=uSVP*vec4(w+n*uShB,1.);vec3 c=s.xyz*.5+.5;if(c.x<.002||c.y<.002||c.x>.998||c.y>.998||c.z>1.)return 1.;vec2 t=1./vec2(textureSize(uSh,0));float a=0.;c.z-=uShD;
#ifdef LO
 return texture(uSh,c);
#endif

 a+=texture(uSh,c);a+=texture(uSh,c+vec3(1.1,.4,0)*t.xyx);a+=texture(uSh,c+vec3(-.4,1.1,0)*t.xyx);a+=texture(uSh,c+vec3(-1.1,-.4,0)*t.xyx);a+=texture(uSh,c+vec3(.4,-1.1,0)*t.xyx);return a*.2;}
float cloudSh(vec2 p){
#ifdef LO
 return 1.;
#endif
 return 1.-uF.z*smoothstep(.50,.72,fb(p*.021+uP.z*.006));}
vec3 fogIt(vec3 c,vec3 w){vec3 v=w-uCam;float d=length(v);vec3 r=v/d;float f=1.-exp(-pow(max(d-uF.x,0.)*uF.y,1.35));f*=mix(.94,.55,clamp(w.y/13.,0.,1.));float e=length((w.xz-vec2(3,-14))/vec2(1.,1.04));f=max(f,smoothstep(128.,176.,e));vec3 q=normalize(vec3(r.x,.035,r.z));return mix(c,sky(q),clamp(f,0.,1.));}
vec3 light(vec3 a,vec3 n,vec3 w,float sh){return a*(uSunC*max(dot(n,uSun),0.)*sh+mix(uGnd,uAmb,n.y*.5+.5));}
float roadGlow(vec2 p){return textureLod(uMap,muv(p),4.6).r;}
`;
const SH={};
SH.instVS=GL_COMMON+`
layout(location=0)in vec3 a_p;layout(location=1)in vec3 a_n;layout(location=2)in vec4 i_a;layout(location=3)in vec4 i_b;layout(location=4)in vec4 i_c;layout(location=5)in vec4 i_d;
out vec3 vW,vN,vC;out vec2 vU;flat out vec4 vK;/* type, seed, lit, face */flat out vec4 vD;/* dims, inst */flat out vec3 vR;
float grow(vec2 p){float t=clamp(uF.w*2.3-length(p-vec2(60.,12.))*.0042-h12(floor(p*3.))*.12,0.,1.);t=1.-pow(1.-t,3.);return t+sin(t*3.14159)*.10;}
void main(){vec3 p=a_p*i_b.xyz;float g=int(i_c.w*255.+.5)==12?1.:grow(i_a.xz);p.y*=g;float c=cos(i_a.w),s=sin(i_a.w);vW=i_a.xyz+vec3(p.x*c+p.z*s,p.y-(g<.01?2.:0.),-p.x*s+p.z*c);vN=vec3(a_n.x*c+a_n.z*s,a_n.y,-a_n.x*s+a_n.z*c);
vC=i_c.rgb;vR=i_d.rgb;vK=vec4(i_c.w*255.,i_b.w,i_d.w,a_n.x);vD=vec4(i_b.xyz,1.);vU=a_n.y>.5?(a_p.xz+.5)*i_b.xz:abs(a_n.x)>.5?vec2((a_p.z+.5)*i_b.z,p.y):vec2((a_p.x+.5)*i_b.x,p.y);gl_Position=uVP*vec4(vW,1.);}`;
SH.instZ=GL_COMMON+`
layout(location=0)in vec3 a_p;layout(location=2)in vec4 i_a;layout(location=3)in vec4 i_b;
float grow(vec2 p){float t=clamp(uF.w*2.3-length(p-vec2(60.,12.))*.0042-h12(floor(p*3.))*.12,0.,1.);return 1.-pow(1.-t,3.);}
void main(){vec3 p=a_p*i_b.xyz;p.y*=grow(i_a.xz);float c=cos(i_a.w),s=sin(i_a.w);gl_Position=uSVP*vec4(i_a.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c),1.);}`;
SH.meshVS=GL_COMMON+`
layout(location=0)in vec3 a_p;layout(location=1)in vec3 a_n;layout(location=2)in vec2 a_u;layout(location=3)in vec4 a_c;layout(location=4)in vec4 a_e;
out vec3 vW,vN,vC;out vec2 vU;flat out vec4 vK;flat out vec4 vD;flat out vec3 vR;
void main(){vW=a_p;vN=a_n;vC=a_c.rgb;vR=a_e.rgb;vU=a_u;vK=vec4(a_c.w*255.,.37,1.,a_e.w);vD=vec4(99.,99.,99.,0.);gl_Position=uVP*vec4(a_p,1.);}`;
SH.meshZ=GL_COMMON+`layout(location=0)in vec3 a_p;void main(){gl_Position=uSVP*vec4(a_p,1.);}`;
SH.nullFS=`#version 300 es
precision mediump float;void main(){}`;
SH.terVS=GL_COMMON+`layout(location=0)in vec3 a_p;layout(location=1)in vec3 a_n;layout(location=2)in vec2 a_m;out vec3 vW,vN;out vec2 vM;void main(){vW=a_p;vN=a_n;vM=a_m;gl_Position=uVP*vec4(a_p,1.);}`;
SH.terFS=GL_COMMON+GL_LIT+`
in vec3 vW,vN;in vec2 vM;/* shore distance, mountain height */out vec4 o;
void main(){if(uClip>.5&&vW.y<.0)discard;vec2 p=vW.xz;float ng=uP.x;vec3 N=normalize(vN);vec4 m=texture(uMap,muv(p));float d=length(uCam-vW);
 float n1=fb(p*.55),n2=vn(p*7.);vec3 grass=lin(uS.x*vec3(.46,.52,.28)+uS.y*vec3(.33,.42,.21)+uS.z*vec3(.53,.49,.31)+uS.w*vec3(.55,.50,.40))*(.75+.5*n1);
 vec3 forest=lin(uS.x*vec3(.36,.45,.22)+uS.y*vec3(.22,.35,.16)+uS.z*mix(vec3(.46,.33,.22),vec3(.45,.40,.24),n1)+uS.w*vec3(.40,.35,.30))*(.7+.6*n1);
 vec3 asph=vec3(.040,.042,.045),pave=vec3(.20,.19,.175)*(.8+.35*n2);
 vec3 c=mix(asph*1.25,pave,clamp(m.g*1.2,0.,1.)*(1.-m.r));c=mix(c,asph,m.r*(1.-m.g));c=mix(c,vec3(.55,.50,.36),m.r*m.g*.8);
 float gr=m.b*(1.-m.r);c=mix(c,grass,clamp(gr*1.15,0.,1.)*(1.-smoothstep(.55,.95,m.g)*(1.-step(.3,m.b))));
 float s=vM.x;float bank=smoothstep(.22,.34,s)*(1.-smoothstep(2.05,2.25,s))*(1.-m.r);c=mix(c,grass*(.85+.3*n2),bank);float pth=smoothstep(.10,.05,abs(s-1.05-.18*sin(p.x*.8)))*bank;c=mix(c,vec3(.33,.27,.22),pth);c=mix(vec3(.23,.22,.20),c,smoothstep(.16,.24,s));
 float f=smoothstep(.45,1.1,vM.y)*(1.-m.r);float sl=1.-N.y;float rk=smoothstep(.20,.42,sl+(n1-.5)*.22)*smoothstep(3.8,7.5,vM.y);vec3 rock=vec3(.36,.345,.315)*(.62+.7*fb(p*2.3+vW.y));c=mix(c,mix(forest,rock,rk),f);
 if(uP.w>0.){float sn=uP.w*smoothstep(.45,.8,N.y)*(1.-m.r*.85)*(.6+.4*n1)*(1.-rk*.78);c=mix(c,vec3(.54,.58,.65),sn*mix(.75,.88,f)*(1.-.5*(1.-smoothstep(.0,.3,m.g+m.b+bank+f))));}
 float sh=shadowAt(vW,N)*cloudSh(p);vec3 col=light(c,N,vW,sh);
 float rg=roadGlow(p);vec3 warm=vec3(1.,.52,.20);float pool=.55+.6*sin(p.x*5.7)*sin(p.y*5.7);
 col+=ng*(1.-f)*(warm*(m.r*(.20+.08*pool)+rg*.20+.010)+vec3(1.,.70,.42)*m.g*(1.-m.r)*.018*(1.+n2))*step(.0,s);col+=ng*pth*vec3(1.,.72,.42)*.10;
 o=vec4(fogIt(col,vW),1.);}`;
SH.treeVS=GL_COMMON+`
layout(location=0)in vec3 a_p;layout(location=2)in vec4 i_a;layout(location=3)in vec2 i_b;out vec3 vW,vN,vC;out float vH;flat out float vWn;
void main(){float sd=i_b.x,pine=step(.76,fract(sd*7.31))*(1.-i_b.y);vec3 p=a_p*vec3(1.,mix(1.,1.45,pine),1.)*mix(1.,.86,pine);float a=sd*50.,c=cos(a),s=sin(a);float gr=clamp(uF.w*2.2-.6,0.,1.);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);p.xz*=mix(1.,1.-a_p.y*.62,pine);p*=i_a.w*(.86+.3*fract(sd*13.7))*gr;vW=i_a.xyz+p;vN=normalize(vec3(p.x,p.y*.9+.08*i_a.w,p.z)+vec3(0,.12,0)*i_a.w);vH=a_p.y;
 float r=fract(sd*3.77);float pt=clamp((textureLod(uNs,i_a.xz/62.,1.).r-.5)*2.4+.5,0.,.999);r=mix(r,pt,.55);vec3 sp=mix(vec3(.40,.50,.20),vec3(.56,.62,.30),r),su=mix(vec3(.19,.31,.15),vec3(.31,.41,.19),r),au=mix(mix(vec3(.56,.31,.21),vec3(.63,.43,.24),smoothstep(.2,.42,r)),mix(vec3(.64,.54,.29),vec3(.42,.42,.24),smoothstep(.62,.8,r)),smoothstep(.42,.58,r)),wi=mix(vec3(.42,.36,.31),vec3(.52,.46,.41),r);
 if(i_b.y>.5){sp=mix(vec3(.96,.76,.82),vec3(1.,.88,.91),r);au=vec3(.68,.36,.22);}
 vec3 col=uS.x*sp+uS.y*su+uS.z*au+uS.w*wi;vC=mix(col,mix(vec3(.17,.30,.17),vec3(.24,.36,.18),r),pine);vWn=pine;gl_Position=uVP*vec4(vW,1.);}`;
SH.treeZ=GL_COMMON+`layout(location=0)in vec3 a_p;layout(location=2)in vec4 i_a;layout(location=3)in vec2 i_b;void main(){gl_Position=uSVP*vec4(i_a.xyz+a_p*i_a.w*clamp(uF.w*2.2-.6,0.,1.),1.);}`;
SH.treeFS=GL_COMMON+GL_LIT+`in vec3 vW,vN,vC;in float vH;flat in float vWn;out vec4 o;void main(){if(uClip>.5&&vW.y<.0)discard;vec3 N=normalize(vN);vec3 a=lin(vC);float n=vn(vW.xz*11.+vW.y*13.);a*=.72+.5*n;a=mix(a,vec3(.56,.60,.66),uP.w*smoothstep(.55,1.05,N.y+.35*n)*mix(.42,.72,vWn));float sh=shadowAt(vW,N)*cloudSh(vW.xz);float wr=max((dot(N,uSun)+.25)/1.25,0.);vec3 c=a*(uSunC*wr*sh+mix(uGnd,uAmb,N.y*.5+.5)*mix(.5,1.,vH)*(1.+uP.x*.8));float rg=roadGlow(vW.xz);c+=a*vec3(1.,.62,.28)*uP.x*rg*1.2;o=vec4(fogIt(c,vW),1.);}`;
SH.watVS=GL_COMMON+`layout(location=0)in vec2 a_p;out vec3 vW;void main(){vW=vec3(a_p.x,0.,a_p.y);gl_Position=uVP*vec4(vW,1.);}`;
SH.watFS=GL_COMMON+GL_LIT+`in vec3 vW;uniform sampler2D uRefl;uniform vec2 uInv;out vec4 o;
vec2 gn(vec2 p){return(texture(uNs,p/16.).gb-.5)*4.;}
void main(){vec2 p=vW.xz;float t=uP.z,d=length(uCam-vW);vec3 V=(uCam-vW)/d;float fa=1./(1.+d*.022);
 vec2 n=gn(p*.9+vec2(t*.10,t*.06))*.50+gn(p*2.7+vec2(-t*.16,t*.13))*.42+gn(p*8.+vec2(t*.3,-t*.22))*.34*fa;float calm=.55+.9*fb(p*.12+t*.01);n*=calm;
 vec3 N=normalize(vec3(-n.x*.075,1.,-n.y*.075));vec2 uv=gl_FragCoord.xy*uInv;vec2 of=n*vec2(.0065,.016)*(.45+2.2*fa);
 vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sk=sky(R);vec4 r=vec4(0);float st=.0042+.006*uP.x;float k=(h12(gl_FragCoord.xy)-.5);for(int i=-3;i<=3;i++){float w=1.-abs(float(i))*.2;r+=texture(uRefl,clamp(uv+of+vec2(0.,(float(i)+k)*st),.002,.998))*w;}r/=4.6;
 vec3 env=mix(sk,r.rgb/max(r.a,.001),clamp(r.a,0.,1.));float nv=max(dot(N,V),0.);float fr=.06+.94*pow(1.-nv,3.6);fr=mix(fr,1.,uP.x*.22);
 float sh=shadowAt(vW,vec3(0,1,0))*cloudSh(p);vec3 deep=mix(vec3(.016,.055,.066),vec3(.040,.085,.080),fb(p*.05+3.))*(uAmb*1.5+uSunC*max(uSun.y,0.)*.55*sh);vec3 c=mix(deep,env,clamp(fr,0.,1.));
 vec3 H=normalize(V+uSun);vec3 N2=normalize(vec3(-n.x*.20,1.,-n.y*.20));c+=uSunC*pow(max(dot(N2,H),0.),340.)*sh*2.6;c+=uGlow*pow(max(dot(N2,H),0.),36.)*.10;
 o=vec4(fogIt(c,vW),1.);}`;
SH.skyVS=`#version 300 es
out vec2 vP;void main(){vP=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(vP,1.,1.);}`;
SH.skyFS=GL_COMMON+`in vec2 vP;uniform mat4 uIVP;uniform vec3 uMoon;out vec4 o;void main(){vec4 a=uIVP*vec4(vP,1.,1.);vec3 d=normalize(a.xyz/a.w-uCam);vec3 c=sky(d);float ng=uP.x;
 if(d.y>0.){vec2 q=d.xz/(d.y+.16);float a1=fb0(q*.75+uP.z*.004),b=fb0(q*2.1-uP.z*.006+4.);float cl=smoothstep(.545,.76,a1*.72+b*.34)*smoothstep(.015,.14,d.y);float s=max(dot(d,uSun),0.);vec3 cc=uHor*.85+uAmb*.45+uSunC*.10+uGlow*(pow(s,3.)*.30+.05);c=mix(c,cc,cl*.80*(1.-ng*.72));
  vec2 sp=vec2(atan(d.x,d.z)*210.,d.y*290.);vec2 si=floor(sp);float h=h12(si);float st=step(.990,h)*smoothstep(.45,.0,length(fract(sp)-.5));c+=st*ng*(1.-cl)*smoothstep(.05,.4,d.y)*vec3(.7,.8,1.)*.85*h1(h*99.);
  float md=dot(d,uMoon);c+=ng*vec3(.9,.92,1.)*(smoothstep(.99965,.99975,md)*1.6+pow(max(md,0.),420.)*.12);}
 float sd=dot(d,uSun);c+=uGlow*smoothstep(.99955,.9998,sd)*14.*step(ng,.93);o=vec4(c,1.);}`;
SH.ptVS=GL_COMMON+`layout(location=0)in vec4 a_p;layout(location=1)in vec4 a_c;uniform float uPx;out vec3 vC;void main(){gl_Position=uVP*vec4(a_p.xyz,1.);float d=length(uCam-a_p.xyz);float s=a_p.w*uPx/d*1.5;float k=min(1.,s/2.2);gl_PointSize=clamp(s,2.2,90.);float ph=a_c.w;float e=uP.x;if(ph>1.5)e=max(uP.x,.25)*(.25+.95*smoothstep(.2,.9,sin(uP.z*2.4+ph*37.)));float fg=exp(-pow(max(d-uF.x,0.)*uF.y,1.35));vC=a_c.rgb*e*mix(.55,1.,k)*k*clamp(9./s,.30,1.)*fg*(1.-smoothstep(125.,170.,length(a_p.xz)))*clamp(uF.w*3.-2.,0.,1.);if(e<.01||(uClip>.5&&a_p.y<0.))gl_Position=vec4(2,2,2,1);}`;
SH.ptFS=`#version 300 es
precision highp float;in vec3 vC;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=exp(-r*5.)*1.2+exp(-r*26.)*2.6;o=vec4(vC*a*(1.-r),0.);}`;
SH.fnVS=GL_COMMON+`uniform vec4 uB;uniform vec2 uB2;uniform float uPx;out vec3 vC;void main(){float id=float(gl_VertexID);float sd=mod(id,2.)*2.-1.,u=h1(id*1.37)*2.-1.;u=floor(u*46.)/46.+h1(id*.7)*.006;float ph=fract(uP.z*.42+h1(id*3.11));vec2 n=uB.zw,tn=vec2(-n.y,n.x)*sd;float sw=.85+.25*sin(u*9.+uP.z*.9);vec2 xz=uB.xy+n*u*uB2.x+tn*(.26+ph*1.15*sw+h1(id*5.3)*.05*ph);float y=.86+ph*.55*sw-ph*ph*1.5*sw;vec3 w=vec3(xz.x,max(y,.02),xz.y);gl_Position=uVP*vec4(w,1.);float d=length(uCam-w);float s=.11*uPx/d*1.5;float k=min(1.,s/2.);gl_PointSize=clamp(s,2.,26.);vec3 c=clamp(abs(fract(u*.55+uP.z*.05+vec3(0,2./3.,1./3.))*6.-3.)-1.,0.,1.);c=mix(vec3(1.),c,.82);vec3 dc=(uAmb+uSunC*.35)*.055;vC=mix(dc,c*.34,uP.x)*k*(1.-ph*.5)*clamp(uF.w*3.-2.,0.,1.);if(uClip>.5)vC*=.8;}`;
/* post */
SH.quadVS=`#version 300 es
out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}`;
SH.aoFS=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;uniform sampler2D uD;uniform vec4 uA;/* tanx, tany, near, far */uniform vec3 uR;/* radius, w, h */out vec4 o;
float lz(vec2 u){float z=texture(uD,u).r*2.-1.;return 2.*uA.z*uA.w/(uA.w+uA.z-z*(uA.w-uA.z));}
vec3 vp(vec2 u){float z=lz(u);return vec3((u*2.-1.)*uA.xy*z,-z);}
void main(){vec2 px=1./uR.yz;vec3 p=vp(v);if(-p.z>uA.w*.9){o=vec4(1,1,1,1);return;}vec3 r=vp(v+vec2(px.x,0)),l=vp(v-vec2(px.x,0)),u=vp(v+vec2(0,px.y)),d=vp(v-vec2(0,px.y));vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(u.z-p.z)<abs(d.z-p.z)?u-p:p-d;vec3 n=normalize(cross(dx,dy));
 float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,oc=0.;float rs=uR.x/(-p.z*uA.y)*.5;rs=clamp(rs,px.y*3.,.12);for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;float t=a+float(i)*2.39996;vec2 of=vec2(cos(t)*uA.y/uA.x,sin(t))*rs*sqrt(f);vec3 q=vp(v+of)-p;float L=length(q);oc+=max(dot(q,n)/ (L+1e-4)-.10,0.)*smoothstep(uR.x*2.2,uR.x*.4,L);}
 o=vec4(clamp(1.-oc/12.*2.3,0.,1.),-p.z/uA.w,0,1);}`;
SH.blFS=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D uD;uniform vec2 uPxl;out vec4 o;void main(){vec2 c=texture(uD,v).rg;float s=0.,w=0.;for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec2 q=texture(uD,v+(vec2(x,y)+.5)*uPxl).rg;float k=exp(-abs(q.g-c.g)*420.);s+=q.r*k;w+=k;}o=vec4(s/max(w,.001),c.g,0,1);}`;
SH.dnFS=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D uD;uniform vec2 uPxl;uniform float uK;out vec4 o;vec3 s(vec2 q){vec3 c=texture(uD,v+q*uPxl).rgb;if(uK>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uK*.45,uK*1.6,l);c/=1.+l*.18;}return c;}
void main(){vec3 c=s(vec2(0))*.25;c+=(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125;c+=(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625;o=vec4(min(c,vec3(40.)),1.);}`;
SH.upFS=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D uD;uniform vec2 uPxl;uniform float uK;out vec4 o;void main(){vec3 c=texture(uD,v).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,(i&1)==0?-1.:1.);c+=texture(uD,v+d*uPxl).rgb;c+=texture(uD,v+vec2(d.x*(i==0||i==3?1.:0.),d.y*(i==0||i==3?0.:1.))*uPxl).rgb*2.;}o=vec4(c/16.*uK,1.);}`;
SH.outFS=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D uD,uBl,uAO;uniform vec4 uG;/* exposure, bloom, ao, night */uniform vec2 uRes;uniform float uTm;out vec4 o;
vec3 aces(vec3 x){x*=mat3(.59719,.35458,.04823,.07600,.90834,.01566,.02840,.13383,.83777);vec3 a=x*(x+.0245786)-.000090537,b=x*(.983729*x+.4329510)+.238081;return clamp((a/b)*mat3(1.60475,-.53108,-.07367,-.10208,1.10813,-.00605,-.00327,-.07276,1.07602),0.,1.);}
void main(){vec3 c=texture(uD,v).rgb;float ao=texture(uAO,v).r;float l=max(c.r,max(c.g,c.b));c*=mix(1.,ao,uG.z*(1.-smoothstep(.5,1.6,l*uG.x)));c+=texture(uBl,v).rgb*uG.y;vec2 q=(v-.5)*vec2(min(uRes.x/uRes.y,1.8)/1.6,1.);c*=1.-.26*smoothstep(.25,.95,length(q)*1.15);c=aces(c*uG.x*1.7);c=pow(c,vec3(1./2.2));float g=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(g),c,1.20),0.);c=mix(c,c*c*(3.-2.*c),.16);
 c+=(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;o=vec4(c,1.);}`;
