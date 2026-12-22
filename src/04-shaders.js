/* ---------- shared shader code and the scene shaders ---------- */
const GL_HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;precision highp sampler2DArray;precision highp sampler2DArrayShadow;
`;
const GL_COMMON=GL_HEAD+`
uniform mat4 uVP,uSVP;uniform vec3 uCam,uSun,uSunC,uLed;uniform vec2 uSa;/* azimuth of the real sun */
uniform vec4 uWx;/* rain, snowfall, fog, wet ground */uniform vec4 uP;/* night, lit, time, snow */uniform vec4 uF;/* rayleigh, haze, haze height, grow */uniform vec4 uS;/* seasons */
uniform float uClip,uFr;uniform sampler2D uMap,uNs,uSkyT,uIrr;
const float PI=3.14159265;const vec3 LM=vec3(.2126,.7152,.0722);
float h1(float n){return fract(sin(n)*43758.5453);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ign(vec2 p){p+=5.588238*mod(uFr,64.);return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float vn(vec2 p){return texture(uNs,p/32.).a;}float fb(vec2 p){return texture(uNs,p/8.).r;}float fb0(vec2 p){return textureLod(uNs,p/8.,1.).r;}
vec3 skyA(float a,float e){return textureLod(uSkyT,vec2((sqrt(clamp(a/3.14159265,0.,1.))*127.+.5)/128.,(sqrt(clamp(e/1.5707963,0.,1.))*127.+.5)/128.),0.).rgb;}
float azOf(vec2 d){return acos(clamp(dot(d,uSa)/max(length(d),1e-5),-1.,1.));}
vec3 sky(vec3 d){return skyA(azOf(d.xz),asin(clamp(d.y,0.,1.)));}
/* the camera looks along the horizon: open the sky gradient up so more of it is in view */
vec3 skyV(vec3 d){return sky(normalize(vec3(d.x,max(d.y,0.)*2.3,d.z)));}
/* the modelled city stops at an oval edge that lies below the true horizon: let the sky, the clouds and the far ridges come down to that edge.
   gives the distance to the edge; s is the slope of the ray, s0 the slope of the edge */
float rimE(vec2 p){return length((p-vec2(3.,-14.))/vec2(1.,1.04));}
vec3 rimD(vec3 d,out float s,out float s0,out float R){float l=max(length(d.xz),1e-4);vec2 r=d.xz/l,q=r/vec2(1.,1.04),p=(uCam.xz-vec2(3.,-14.))/vec2(1.,1.04);float a=dot(q,q),b=dot(p,q),c=dot(p,p)-29584.;R=max((-b+sqrt(max(b*b-a*c,0.)))/a,20.);s=d.y/l;s0=-max(uCam.y,0.)/R;return normalize(vec3(r.x,s-s0*exp(-max(s-s0,0.)*min(3.,.8/max(-s0,.01))),r.y));}
vec3 irr(vec3 n){return textureLod(uIrr,vec2((azOf(n.xz)/3.14159265*31.+.5)/32.,((n.y*.5+.5)*31.+.5)/32.),0.).rgb;}
vec2 muv(vec2 p){return(p+160.)/320.;}
vec3 lin(vec3 c){return c*c*(.35+.65*c);}
`;
const GL_LIT=`
#define vWp vW
in vec3 vW;
uniform highp sampler2DArrayShadow uSh;uniform highp sampler2DArray uShR;uniform mat4 uSV[3];uniform vec4 uSB[3];/* normal offset, bias, search radius, depth to penumbra */
uniform sampler2D uHM,uEnv;uniform float uCv;/* cloud shadow strength */uniform float uCc;uniform float uSt;/* fog start */
float gA=0.,gT=1.;
float shadowAt(vec3 w,vec3 n){
#ifdef LO
 vec3 c=(uSV[2]*vec4(w+n*uSB[2].x,1.)).xyz*.5+.5;vec2 e=abs(c.xy-.5);float s=texture(uSh,vec4(c.xy,2.,c.z-uSB[2].y));return max(e.x,e.y)>.49||c.z>1.?1.:s;
#else
 float j=ign(gl_FragCoord.xy);vec3 c=vec3(0);vec4 B=vec4(0);float L=-1.;
 for(int i=0;i<3;i++){vec3 q=(uSV[i]*vec4(w+n*uSB[i].x,1.)).xyz*.5+.5;vec2 e=abs(q.xy-.5);if(L<0.&&max(e.x,e.y)<.49-(i<2?j*.06:0.)&&q.z<1.){L=float(i);c=q;B=uSB[i];}}
 if(L<0.)return 1.;float z=c.z-B.y,zb=0.,nb=0.,a0=j*6.2831853;
#ifdef LITE
 float r=B.z*.35;
#else
 for(int k=0;k<5;k++){float a=a0+float(k)*2.39996;vec2 f=vec2(cos(a),sin(a))*sqrt((float(k)+.5)/5.)*B.z;float d=textureLod(uShR,vec3(c.xy+f,L),0.).r;float q=step(d,z);zb+=d*q;nb+=q;}
 float r=clamp((z-zb/max(nb,1.))*B.w,.45/float(textureSize(uShR,0).x),B.z);if(nb<.5)r=0.;
#endif
 float s=0.;
#ifdef LITE
 for(int k=0;k<4;k++){float a=a0+float(k)*2.39996;vec2 f=vec2(cos(a),sin(a))*sqrt((float(k)+.5)/4.)*r;s+=texture(uSh,vec4(c.xy+f,L,z));}return s*.25;
#else
 for(int k=0;k<7;k++){float a=a0+float(k)*2.39996;vec2 f=vec2(cos(a),sin(a))*sqrt((float(k)+.5)/7.)*r;s+=texture(uSh,vec4(c.xy+f,L,z));}return s/7.;
#endif
#endif
}
/* leaves break a shadow edge up by themselves: two samples do */
float shadowT(vec3 w,vec3 n){for(int i=0;i<3;i++){vec3 q=(uSV[i]*vec4(w+n*uSB[i].x,1.)).xyz*.5+.5;vec2 e=abs(q.xy-.5);if(max(e.x,e.y)<.49&&q.z<1.){float a=ign(gl_FragCoord.xy)*6.2831853;vec2 o=vec2(cos(a),sin(a))*max(uSB[i].w*.011,.0005);/* about eight metres across */float l=float(i);return .5*(texture(uSh,vec4(q.xy+o,l,q.z-uSB[i].y))+texture(uSh,vec4(q.xy-o,l,q.z-uSB[i].y)));}}return 1.;}
float cloudSh(vec2 p){vec2 q=p+uSun.xz/max(uSun.y,.12)*52.+uP.z*vec2(.32,.12);float a=textureLod(uNs,q/900.,2.6).r,b=textureLod(uNs,q/260.+.37,2.4).r,t=mix(.70,.40,uCc);return 1.-uCv*smoothstep(t+.005,t+.11,a*.84+b*.17);}
/* how much sky a point sees, from a blurred height map of the whole city */
float skyVis(vec3 p,vec3 n){float o=0.;vec2 u=muv(p.xz);for(int i=0;i<4;i++){float r=.22*exp2(float(i));float h=textureLod(uHM,u+n.xz*r*.9/320.,float(i)+.6).r;o+=clamp((h-p.y-.02)/(r*1.7),0.,1.)*(i<3?1.:.8);}return mix(1.,exp(-o*.62),uF.w);}
vec3 light(vec3 a,vec3 n,vec3 w,float sh,float sv){vec3 am=a*irr(n)*sv;gA=dot(am,LM);return a*uSunC*max(dot(n,uSun),0.)*sh+am;}
vec3 fogIt(vec3 c,vec3 w){vec3 v=w-uCam;float D=length(v);vec3 r=v/D;float d=max(D-uSt,0.);float y0=max(uCam.y,0.),y1=max(w.y,0.),k=1./uF.z,dy=y1-y0;float hd=abs(dy)>.02?(exp(-y0*k)-exp(-y1*k))/(dy*k):exp(-y0*k);
 vec3 T=exp(-(vec3(.00058,.00136,.00331)*uF.x+uF.y*hd)*d);float e=length((w.xz-vec2(3,-14))/vec2(1.,1.04));T*=1.-smoothstep(138.,173.,e);
 if(uWx.z>.002){/* dawn fog lies on the river and between the buildings; towers and hills stand out of it */float k2=.62,h2=abs(dy)>.02?(exp(-y0*k2)-exp(-y1*k2))/(dy*k2):exp(-y0*k2);vec2 q=w.xz-r.xz*min(1.6/max(-r.y,.05),D*.5);float nz=textureLod(uNs,q/64.+uP.z*vec2(.0021,.0008),1.5).r*.65+textureLod(uNs,q/23.-uP.z*.0016,1.).r*.35;T*=exp(-uWx.z*.17*h2*D*mix(.35,1.75,smoothstep(.34,.66,nz)));}
 gT=dot(T,LM);float fk=1.-gT;/* haze close by is lit by the whole sky, haze far off glows like the horizon */return c*T+mix(irr(vec3(0,1,0))*.72,sky(vec3(r.x,max(r.y,0.)+.012,r.z)),clamp(fk*1.35+.06,0.,1.))*(1.-T);}
vec4 fin(vec3 c,vec3 w){vec3 f=fogIt(c,w);
#ifdef LO
 return vec4(f,1.);
#else
 return vec4(f,clamp(gA*gT/max(dot(f,LM),1e-4),0.,1.));
#endif
}
/* what a mirror sees: clouds and sky above, the neighbouring skyline near the horizon */
vec3 envR(vec3 R,float lod,float sd){float az=atan(R.z,R.x)*.15915494+.5;vec3 e=textureLod(uEnv,vec2(az,sqrt(asin(clamp(R.y,0.,1.))/1.5707963)),lod).rgb;float s=.05+.30*pow(textureLod(uNs,vec2(az*3.+sd*.37,sd),0.).r,2.2)+.05*h1(floor(az*150.)+floor(sd*40.));
 vec3 h=normalize(vec3(R.x,0.,R.z)+1e-4);vec3 b=vec3(.20,.195,.19)*(irr(-h)+uSunC*max(dot(-h,uSun),0.)*.7)*.72+vec3(.20,.125,.06)*uP.x*uP.y;return mix(b,e,smoothstep(s-.012-lod*.012,s+.012+lod*.012,R.y));}
float ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d);}
float roadGlow(vec2 p){return textureLod(uMap,muv(p),4.6).r;}
#ifndef LO
/* rain: the ground turns dark, water gathers in the low spots and mirrors the street */
uniform sampler2D uRefl;uniform vec2 uInv;
vec2 rings(vec2 p){vec2 r=vec2(0);for(int i=0;i<2;i++){vec2 q=p*(15.+10.*float(i))+float(i)*7.3,c=floor(q),f=fract(q)-.5;float h=h12(c),t=fract(uP.z*1.15+h*7.);vec2 d=f-(vec2(h12(c+3.),h12(c+8.))-.5)*.5;float l=length(d),w=exp(-pow((l-t*.42)*24.,2.))*(1.-t);r+=d/max(l,1e-3)*w;}return r;}
void wetten(inout vec3 col,vec2 p,float ny,float sv,float rd){float W=uWx.w*smoothstep(.6,.95,ny);if(W<.01)return;vec3 V=uCam-vWp;float D=length(V);V/=D;float px=D*.0012,pd=smoothstep(.47,.60,fb(p*.62+4.)*.70+vn(p*4.3)*.30+rd*.045);
 vec2 rp=rings(p)*uWx.x*(1.-smoothstep(.006,.022,px))*mix(.35,1.,pd),bump=(texture(uNs,p*1.7).gb-.5)*mix(.55,.05,pd)+rp*.30;float rough=mix(.42,.05,pd),nv=max(V.y,.02),j=ign(gl_FragCoord.xy);vec2 uv=gl_FragCoord.xy*uInv+bump*vec2(.020,.050);
 vec4 r=vec4(0);float w=0.,sp=.006+rough*.17;for(int i=0;i<7;i++){float t=(float(i)+j)/7.*2.-1.,k=1.-abs(t)*.6;r+=min(textureLod(uRefl,clamp(uv+vec2(t*sp*.09,t*sp),.002,.998),0.),vec4(9.))*k;w+=k;}r/=w;
 vec3 R=normalize(vec3(-V.x+bump.x*.3,abs(V.y)+rough*.12,-V.z+bump.y*.3));vec3 en=textureLod(uEnv,vec2(atan(R.z,R.x)*.15915494+.5,sqrt(asin(clamp(R.y,0.,1.))/1.5707963)),1.+rough*6.).rgb;vec3 env=en*(1.-clamp(r.a,0.,1.))*mix(.35,1.,sv)+r.rgb;
 float fr=.03+.97*pow(1.-nv,4.2);fr=clamp(fr*mix(.62,1.25,pd)*mix(1.,1.65,uP.x),0.,.92)*W;gA*=1.-fr;col=mix(col,env,fr);}
#define WETTEN(col,p,n,sv,rd) wetten(col,p,n.y,sv,rd)
#else
#define WETTEN(col,p,n,sv,rd)
#endif
#define GROUND(c,n,rd) c*=mix(1.,mix(.60,.46,rd),uWx.w*smoothstep(.5,.9,n.y))
`;
const SH={};
SH.instVS=GL_COMMON+`
layout(location=0)in vec3 a_p;layout(location=1)in vec3 a_n;layout(location=2)in vec4 i_a;layout(location=3)in vec4 i_b;layout(location=4)in vec4 i_c;layout(location=5)in vec4 i_d;
out vec3 vW,vN,vC;out vec2 vU;flat out vec4 vK;/* type, seed, lit, face */flat out vec4 vD;/* dims, inst */flat out vec3 vR;
float grow(vec2 p){float t=clamp(uF.w*2.3-length(p-vec2(60.,12.))*.0042-h12(floor(p*3.))*.12,0.,1.);t=1.-pow(1.-t,3.);return t+sin(t*3.14159)*.10;}
uniform float uCarN,uDtN;void main(){vec3 p=a_p*i_b.xyz;float g=int(i_c.w*255.+.5)==12?1.:grow(i_a.xz);p.y*=g;if(int(i_c.w*255.+.5)==12&&distance(uCam,i_a.xyz)<uCarN)p*=0.;/* close-up parts grow out of the wall as we come near */float dt=step(1.5,i_b.w);if(dt>.5)p*=1.-smoothstep(uDtN*.70,uDtN,distance(uCam,i_a.xyz));float c=cos(i_a.w),s=sin(i_a.w);vW=i_a.xyz+vec3(p.x*c+p.z*s,p.y-(g<.01?2.:0.),-p.x*s+p.z*c);vN=vec3(a_n.x*c+a_n.z*s,a_n.y,-a_n.x*s+a_n.z*c);
vC=i_c.rgb;vR=i_d.rgb;vK=vec4(i_c.w*255.,fract(i_b.w),i_d.w,a_n.x);vD=vec4(i_b.xyz,1.);vU=a_n.y>.5?(a_p.xz+.5)*i_b.xz:abs(a_n.x)>.5?vec2((a_p.z+.5)*i_b.z,p.y):vec2((a_p.x+.5)*i_b.x,p.y);gl_Position=uVP*vec4(vW,1.);}`;
SH.instZ=GL_COMMON+`
layout(location=0)in vec3 a_p;layout(location=2)in vec4 i_a;layout(location=3)in vec4 i_b;out float vY;
float grow(vec2 p){float t=clamp(uF.w*2.3-length(p-vec2(60.,12.))*.0042-h12(floor(p*3.))*.12,0.,1.);return 1.-pow(1.-t,3.);}
void main(){vec3 p=a_p*i_b.xyz;p.y*=grow(i_a.xz);float c=cos(i_a.w),s=sin(i_a.w);vec3 w=i_a.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);vY=w.y;gl_Position=uSVP*vec4(w,1.);}`;
SH.meshVS=GL_COMMON+`
layout(location=0)in vec3 a_p;layout(location=1)in vec3 a_n;layout(location=2)in vec2 a_u;layout(location=3)in vec4 a_c;layout(location=4)in vec4 a_e;
out vec3 vW,vN,vC;out vec2 vU;flat out vec4 vK;flat out vec4 vD;flat out vec3 vR;
void main(){vW=a_p;vN=a_n;vC=a_c.rgb;vR=a_e.rgb;vU=a_u;vK=vec4(a_c.w*255.,.37,1.,a_e.w);vD=vec4(99.,99.,99.,0.);gl_Position=uVP*vec4(a_p,1.);}`;
SH.meshZ=GL_COMMON+`layout(location=0)in vec3 a_p;out float vY;void main(){vY=a_p.y;gl_Position=uSVP*vec4(a_p,1.);}`;
SH.nullFS=`#version 300 es
precision mediump float;void main(){}`;
SH.hFS=`#version 300 es
precision highp float;in float vY;out vec4 o;void main(){o=vec4(vY,0.,0.,1.);}`;
/* ---------- ground ---------- */
SH.terVS=GL_COMMON+`layout(location=0)in vec3 a_p;layout(location=1)in vec3 a_n;layout(location=2)in vec2 a_m;out vec3 vW,vN;out vec2 vM;void main(){vW=a_p;vN=a_n;vM=a_m;gl_Position=uVP*vec4(a_p,1.);}`;
SH.terFS=GL_COMMON+GL_LIT+`
in vec3 vN;in vec2 vM;/* shore distance, mountain height */out vec4 o;
float ln(float x,float w,float f){float d=abs(fract(x)-.5);return smoothstep(.5-w-f,.5-w+f,d)*(1.-smoothstep(.3,1.,f));}
void main(){if(uClip>.5&&vW.y<uClip-1.+.14*step(1.2,uClip))discard;vec2 p=vW.xz;if(rimE(p)>172.)discard;float ng=uP.x;vec3 N=normalize(vN);vec4 m=texture(uMap,muv(p));float fw=length(fwidth(p))*.7+1e-5;
 /* the road map is coarse: sharpen its edges when we are close enough to see them */
 float k=mix(4.5,1.,smoothstep(.02,.09,fw));m.r=clamp((m.r-.5)*k+.5,0.,1.);m.b=clamp((m.b-.45)*k*.7+.45,0.,1.);
 float n1=fb(p*.55),n2=vn(p*7.),n3=vn(p*38.),n4=fb(p*3.1+7.);float near=1.-smoothstep(.006,.03,fw);
 vec3 gt=uS.x*vec3(.075,.108,.030)+uS.y*vec3(.048,.082,.022)+uS.z*vec3(.150,.118,.045)+uS.w*vec3(.155,.130,.080);float gm=sin(dot(p,vec2(5.2,3.1))+n4*2.)*.5+.5;vec3 grass=gt*(.42+.62*n1+.42*n4)*(.82+.36*n2)*mix(.93,1.08,smoothstep(.35,.65,gm))*mix(1.,.70+.60*n3,near);grass=mix(grass,vec3(.105,.088,.058)*(.7+.6*n2),smoothstep(.60,.78,fb(p*.83+13.))*.42);
 vec3 fo=uS.x*vec3(.052,.080,.024)+uS.y*vec3(.028,.056,.017)+uS.z*mix(vec3(.105,.046,.020),vec3(.092,.066,.024),n1)+uS.w*vec3(.082,.066,.050);float un=fb(p*2.1+vW.y*.7+5.);vec3 forest=fo*(.30+.42*n1+.30*n4)*mix(.45,1.35,smoothstep(.30,.72,un*.6+n2*.4));
 vec3 asph=vec3(.046,.047,.050)*(.80+.28*n4+.22*n3*near),pave=mix(vec3(.185,.176,.162),vec3(.330,.318,.295),smoothstep(.835,.875,m.g))*(.72+.26*n2+.22*n4);
 float tl=max(ln(p.x/.075,.022,fw/.075),ln(p.y/.075+.5*floor(p.x/.075),.022,fw/.075));pave*=1.-.22*tl*step(.6,m.g);{float bd=max(ln(p.x/.62,.030,fw/.62),ln(p.y/.62,.030,fw/.62));pave*=1.-.34*bd*smoothstep(.835,.875,m.g);}
 vec3 c=mix(asph*1.5,pave,clamp(m.g*1.2,0.,1.)*(1.-m.r));c=mix(c,asph,m.r*(1.-m.g));c=mix(c,vec3(.52,.49,.40),m.r*m.g*.85);
 /* back streets are dark asphalt, the strips next to buildings are paler concrete */
 {float hb=textureLod(uHM,muv(p),1.9).r-vW.y,op=1.-smoothstep(.015,.11,hb);float yd=(1.-m.r)*(1.-smoothstep(.70,.84,m.g));c=mix(c,mix(vec3(.150,.143,.132)*(.70+.35*n2+.2*n4),vec3(.082,.080,.077)*(.72+.42*n4+.16*n2)*mix(1.,.80,step(.62,h12(floor(p*vec2(1.7,2.3)))))*(.92+.10*n3*near),op),yd*.88);float kb=smoothstep(.05,.075,hb)*(1.-smoothstep(.085,.11,hb))*near;c*=1.+.35*kb*yd;}
 float gr=m.b*(1.-m.r);c=mix(c,grass,clamp(gr*1.15,0.,1.)*(1.-smoothstep(.55,.95,m.g)*(1.-step(.3,m.b))));
 float rkP=step(150.,vM.x)*(vM.x-200.);if(vM.x>150.)forest*=.42+.62*vn(vec2(p.x*.7+p.y*.7,vW.y)*7.);float s=vM.x;float bank=smoothstep(.22,.34,s+n4*.06)*(1.-smoothstep(2.05,2.25,s))*(1.-m.r);c=mix(c,grass*(.85+.3*n2),bank);float pth=smoothstep(.065,.045,abs(s-1.05-.18*sin(p.x*.8)))*bank;c=mix(c,vec3(.16,.115,.090),pth);
 float rev=1.-smoothstep(.16,.24,s);c=mix(c,vec3(.125,.120,.108)*(.62+.6*n2)*mix(1.,.50,smoothstep(.10,.0,s)),rev);
 float f=smoothstep(.45,1.1,vM.y)*(1.-m.r);float sl=1.-N.y;float rk=max(smoothstep(.34,.52,sl+(n1-.5)*.20+(n4-.5)*.16)*smoothstep(4.5,8.,vM.y),smoothstep(.145,.225,rkP+(n4-.5)*.14+(n2-.5)*.10+(vn(vec2(p.x*.7+p.y*.7,vW.y)*3.6)-.5)*.20+(vn(vec2(p.x*.7-p.y*.7,vW.y)*9.)-.5)*.12));
 /* granite: bare slabs with stains running down them, joints and moss in the joints */
 vec2 rx=vec2(p.x,vW.y),rz=vec2(p.y,vW.y);float wx=clamp((abs(N.z)-abs(N.x))*3.+.5,0.,1.);vec3 rN=vec3(0);vec3 rock=vec3(.3);
 if(rk>.01&&f>.01){float r1=fb(p*.55+3.),st1=mix(vn(rz*vec2(3.1,.22)+5.),vn(rx*vec2(3.1,.22)),wx),st2=mix(vn(rz*vec2(8.,.5)),vn(rx*vec2(8.,.5)+9.),wx),r3=mix(fb(rz*2.7),fb(rx*2.7+4.),wx),r4=mix(fb(rz*13.),fb(rx*13.+2.),wx);
  /* sheets peel off parallel to the surface: thin broken lines that follow the height; joints cut across them */
  float hz=vW.y*1.15+r1*1.9+r3*.35,vj=(wx>.5?p.x:p.y)*.62+r1*2.3+vW.y*.10,lw=clamp(fw*2.2,.0,.45);float e1=fract(hz),e2=abs(fract(vj)-.5)*2.,ms=smoothstep(.44,.66,fb(p*1.3+vW.y+21.));/* a soft shadow under the lip of each sheet, not a drawn line */float cr=exp(-e1*7.)*smoothstep(0.,.03+lw,e1)*ms*.62*(1.-lw)+smoothstep(.90-lw,1.,e2)*smoothstep(.50,.66,fb(p*.8+4.))*(1.-lw)*.55;float lip=smoothstep(.80,.98,e1)*ms*(1.-lw);cr=clamp(cr,0.,1.);
  /* the mass is split into tall blocks: every block leans and weathers a little differently, with a dark open joint between two of them */
  vec2 fc=wx>.5?rx:rz,cq=fc*vec2(.50,.21)+vec2(r1*.95+vn(fc*1.7+7.)*.14,r1*.55+vn(fc*1.3+27.)*.12),ci=floor(cq),cu=cq-ci;float d1=9.,d2=9.;vec2 cb=ci;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j),h=vec2(h12(ci+o+3.),h12(ci+o+41.));float d=length(o+h-cu);if(d<d1){d2=d1;d1=d;cb=ci+o;}else if(d<d2)d2=d;}
  float jw=.018+fw*.75,jt=(1.-smoothstep(jw*.35,jw*1.7,d2-d1))*smoothstep(.36,.56,fb(fc*.7+13.)+.10)*clamp(.05/jw,.0,1.),bh=h12(cb+71.),bk=h12(cb+129.);cr=max(cr*.8,jt);
  /* feldspar and mica up close */float sp=near*(h12(floor(vec2(wx>.5?p.x:p.y,vW.y)*260.))-.5);
  rock=mix(vec3(.262,.250,.232),vec3(.452,.434,.402),smoothstep(.28,.72,r1*.45+r3*.40+bh*.15))*(.84+.32*bh)*(.86+.28*(r4-.5)+.16*sp);rock=mix(rock,rock*vec3(1.06,.97,.88),smoothstep(.5,.8,vn(p*.7+40.))*.6);/* water leaves long dark stains down the steep faces */float stp=smoothstep(.10,.38,sl);rock=mix(rock,rock*vec3(.40,.41,.43),smoothstep(.46,.74,st1*.72+st2*.28)*stp*.90);rock=mix(rock,rock*vec3(.66,.66,.65),smoothstep(.55,.85,st2)*stp*.8);rock*=(1.-.72*cr)*(1.+.16*lip);rock*=mix(1.,.80+.40*fb((wx>.5?rx:rz)*5.3+8.),.8);
  /* pines and moss hold on in the joints and on the ledges */rock=mix(rock,forest*.95,smoothstep(.62,.78,fb(p*1.9+9.)+cr*.20-sl*.30)*.85);
  vec2 g1=mix(texture(uNs,rz/3.1).gb,texture(uNs,rx/3.1+.4).gb,wx)-.5,g2=mix(texture(uNs,rz/.95+.2).gb,texture(uNs,rx/.95).gb,wx)-.5;vec2 gg=g1*.70+g2*.30+(vec2(bh,bk)-.5)*vec2(.62,.40);rN=vec3(gg.x*wx,gg.y*.8,gg.x*(1.-wx));}
 c=mix(c,mix(forest,rock,rk),f);
 {vec2 g=(texture(uNs,p/9.).gb-.5)*.55+(texture(uNs,p/2.6+.3).gb-.5)*.45;N=normalize(N+vec3(g.x,0.,g.y)*(f*mix(.55,.35,rk)+bank*.25+gr*.2)+rN*(1.25*rk*f));}
 if(uP.w>0.){float sn=uP.w*smoothstep(.45,.8,N.y)*(1.-m.r*.85)*(.6+.4*n1)*(1.-rk*.78);c=mix(c,vec3(.62,.655,.71),sn*mix(.75,.88,f)*(1.-.5*(1.-smoothstep(.0,.3,m.g+m.b+bank+f))));}
 GROUND(c,N,m.r);float sh=shadowAt(vW,normalize(vN))*cloudSh(p),sv=skyVis(vW,vec3(0));vec3 col=light(c,N,vW,sh,sv);
 float rg=roadGlow(p);vec3 warm=vec3(1.,.64,.34);float pool=.5+.5*sin(p.x*5.7)*sin(p.y*5.7);
 col+=ng*(1.-f)*(warm*(m.r*(1.-m.g*.5)*(.030+.035*pool)*(1.+1.6*smoothstep(.03,.12,fw))+rg*rg*.085+.003)+vec3(1.,.79,.58)*m.g*(1.-m.r)*(.006+.05*rg)*(.6+n2));col+=ng*pth*vec3(1.,.72,.42)*.06;
 WETTEN(col,p,N,sv,m.r);
 o=fin(col,vW);}`;
/* ---------- trees: sprays of leaves on branches, light through the leaves ---------- */
const TREE_SHAPE=`
void shape(out vec3 q,out float pine,out float tk,out float wide,float sd,vec4 a,float kind,float cl){pine=step(.76,fract(sd*7.31))*(1.-kind);tk=step(a_p.y,-.5);q=a_p;if(tk>.5)q.y=-1.-a_p.y;wide=smoothstep(.58,.80,a.w)*(1.-pine);float rc=fract(cl*7.31+sd*31.7);
 if(tk<.5){q.y+=(rc-.5)*.16*(1.-pine);q.xz*=.92+.34*fract(sd*23.3)+wide*.30;q.y=.13+q.y*mix(.87,.78,wide);}q*=vec3(1.,mix(.86+.34*fract(sd*17.9),1.5,pine),1.)*mix(1.,.86,pine);q.xz*=mix(1.,max(1.12-q.y*.86,.08)*(1.+.16*sin(q.y*26.)),pine*(1.-tk));}
`;
SH.treeVS=GL_COMMON+`
layout(location=0)in vec3 a_p;layout(location=1)in vec4 a_n;layout(location=4)in vec2 a_t;layout(location=2)in vec4 i_a;layout(location=3)in vec2 i_b;out vec3 vW,vN,vC;out vec4 vL;/* height, trunk, pine, open sky */out vec3 vT;/* card, picture */out vec3 vS;/* cloud shadow, sky in view, lamp light: slow to change, so once per corner is enough */
uniform sampler2D uHM;uniform float uCv,uCc;
`+['skyVis','cloudSh','roadGlow'].map(n=>GL_LIT.match(new RegExp('^float '+n+'\\(.*$','m'))[0]).join('\n')+TREE_SHAPE+`
void main(){float sd=i_b.x,pine,tk,wide,cl=a_n.w;vec3 q;shape(q,pine,tk,wide,sd,i_a,i_b.y,cl);
 float a=sd*50.,c=cos(a),s=sin(a),rc=fract(cl*7.31+sd*31.7);vec3 e=vec3(q.x*2.,q.y*2.-1.,q.z*2.),cn=normalize(a_n.xyz);
 float gr=clamp(uF.w*2.2-.6,0.,1.);vec3 p=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c)*i_a.w*(.80+.42*fract(sd*13.7))*gr;
 p.xz+=vec2(.012,.008)*(sin(uP.z*1.4+sd*60.+q.y*2.+cl*9.)*q.y+.35*sin(uP.z*3.7+cl*40.+a_t.x*3.+sd*90.)*step(0.,a_t.x))*i_a.w*(1.+uWx.x*1.2);vW=i_a.xyz+p;
 vec3 n=tk>.5?cn:normalize(cn*.55+normalize(e+vec3(0,.25,0))*.62);n=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);vN=tk>.5?n:normalize(mix(n,vec3(n.x,.55,n.z),pine*.6));float out_=clamp(length(e*vec3(1.,.8,1.)),0.,1.2);vL=vec4(q.y,tk,pine,clamp(.06+.40*q.y+.44*out_*out_+.20*cn.y,.06,1.)*(cl>.97?.25:1.));vT=vec3(a_t,pine>.5?2.:uS.w>.5?1.:0.);
 float r=fract(sd*3.77);float pt=clamp((textureLod(uNs,i_a.xz/62.,1.).r-.5)*2.4+.5,0.,.999);r=clamp(mix(r,pt,.55)+(rc-.5)*.22,0.,.999);float b=(.74+.40*fract(sd*91.7))*(.80+.40*rc);
 vec3 sp=mix(vec3(.082,.108,.032),vec3(.142,.158,.056),r),su=mix(vec3(.036,.062,.020),vec3(.078,.104,.034),r),au=mix(mix(vec3(.200,.052,.020),vec3(.270,.105,.024),smoothstep(.2,.42,r)),mix(vec3(.270,.170,.036),vec3(.085,.092,.028),smoothstep(.62,.8,r)),smoothstep(.42,.58,r)),wi=mix(vec3(.088,.074,.066),vec3(.140,.120,.106),r);
 if(i_b.y>.5){sp=mix(vec3(.70,.44,.50),vec3(.80,.64,.66),r);au=vec3(.31,.075,.024);}
 vec3 col=uS.x*sp+uS.y*su+uS.z*au+uS.w*wi;vC=mix(col,mix(vec3(.020,.042,.020),vec3(.038,.060,.026),r),pine)*b;vS=vec3(cloudSh(vW.xz),skyVis(vec3(vW.x,vW.y+.02,vW.z),vec3(0)),uP.x>.02?roadGlow(vW.xz):0.);gl_Position=uVP*vec4(vW,1.);}`;
SH.treeZ=GL_COMMON+`layout(location=0)in vec3 a_p;layout(location=1)in vec4 a_n;layout(location=4)in vec2 a_t;layout(location=2)in vec4 i_a;layout(location=3)in vec2 i_b;out float vY;out vec3 vT;
`+TREE_SHAPE+`void main(){float sd=i_b.x,pine,tk,wide;vec3 q;shape(q,pine,tk,wide,sd,i_a,i_b.y,a_n.w);if(a_t.x<0.&&tk<.5)q.xz*=.86;float a=sd*50.,c=cos(a),s=sin(a);q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);vec3 w=i_a.xyz+q*i_a.w*(.80+.42*fract(sd*13.7))*clamp(uF.w*2.2-.6,0.,1.);vY=w.y;vT=vec3(a_t,pine>.5?2.:uS.w>.5?1.:0.);gl_Position=uSVP*vec4(w,1.);}`;
SH.treeAFS=`#version 300 es
precision mediump float;precision mediump sampler2DArray;in vec3 vT;uniform sampler2DArray uLf;void main(){if(vT.x>=0.&&texture(uLf,vT).a<.45)discard;}`;
SH.treeFS=GL_COMMON+GL_LIT+`in vec3 vN,vC,vT,vS;in vec4 vL;uniform sampler2DArray uLf;out vec4 o;void main(){if(uClip>.5&&vW.y<uClip-1.)discard;vec3 N=normalize(vN),V=normalize(uCam-vW),A=vC;float tr=0.,ao=vL.w,leaf=1.;
 if(vL.y>.5){A=vec3(.075,.057,.043)*(.7+.6*vn(vec2(vW.x+vW.z,vW.y*.25)*30.));ao*=.8;leaf=0.;}
#ifndef LO
 else if(vT.x>=0.){vec4 t=texture(uLf,vT);float w=fwidth(t.a);if((t.a-.40)/max(w,.05)+.5<.12+.76*ign(gl_FragCoord.xy))discard;float sh=t.r/max(t.a,.02);A*=.42+1.02*sh;ao*=.62+.62*sh;N=normalize(N+(vec3(t.r,vn(vT.xy*9.+vL.x),t.a)-.5)*.5);if(vT.z>.5&&vT.z<1.5){A=vC*(.6+.7*sh);leaf=.2;}}
 else{float fw=length(fwidth(vW)),dm=1.-smoothstep(.03,.11,fw);if(uS.w*(1.-vL.z)>.5&&h12(floor(gl_FragCoord.xy))<.45)discard;float n=vn(vW.xz*2.6+vW.y*1.7)*.5+vn(vec2(vW.y,vW.x-vW.z)*4.1)*.5;A*=mix(1.,.45+1.05*smoothstep(.3,.7,n),dm);ao*=mix(1.,.55+.75*n,dm);leaf=.22;}
#endif
 A=mix(A,vec3(.50,.53,.58),uP.w*smoothstep(.05,1.,N.y+.15)*mix(.42,.66,vL.z)*(1.-vL.y));
 float sh=mix(.14,1.,shadowT(vW+uSun*.05,N*.5))*vS.x,sv=vS.y;float nl=dot(N,uSun),wr=max((nl+.35)/1.35,0.);wr*=wr;float th=(pow(max(dot(-V,uSun),0.),3.)*.55+max(-nl,0.)*.16)*leaf*(.35+.65*ao);vec3 am=A*irr(N)*sv*ao*1.15;gA=dot(am,LM);
 vec3 c=am+A*uSunC*sh*(wr*mix(.30,1.08,ao)+vec3(1.15,1.10,.45)*th*(1.-uP.w*.7));vec3 H=normalize(V+uSun);c+=uSunC*sh*pow(max(dot(N,H),0.),14.)*.012*leaf*ao*(1.+3.*uWx.w);float rg=vS.z;c+=A*vec3(1.,.62,.28)*uP.x*rg*3.2*(1.1-vL.x);o=fin(c,vW);}`;
/* ---------- river ---------- */
SH.wvFS=GL_HEAD+`in vec2 v;out vec4 o;float h(float n){return fract(sin(n*127.1)*43758.5453);}void main(){vec2 s=vec2(0);float z=0.;for(float i=0.;i<64.;i++){float k=2.+58.*pow(h(i+1.),1.7),a=.6+(h(i+71.)+h(i+171.)+h(i+271.)-1.5)*2.1;vec2 d=floor(vec2(cos(a),sin(a))*k+.5);float kk=max(length(d),1.),A=pow(kk,-1.42);float p=6.2831853*(dot(d,v)+h(i+31.));z+=A*sin(p);s+=d/kk*A*kk*cos(p);}s*=.115;o=vec4(s,dot(s,s),z);}`;
SH.watVS=GL_COMMON+`layout(location=0)in vec2 a_p;out vec3 vW;void main(){vW=vec3(a_p.x,0.,a_p.y);gl_Position=uVP*vec4(vW,1.);}`;
SH.watFS=GL_COMMON+GL_LIT+`uniform sampler2D uWv;uniform vec4 uBt[6];out vec4 o;
vec4 wv(vec2 p,float s,float a,vec2 dr){float c=cos(a),n=sin(a);mat2 m=mat2(c,n,-n,c);vec4 t=texture(uWv,m*p/s+dr*uP.z);t.xy=t.xy*m;return t;}
void main(){vec2 p=vW.xz;if(rimE(p)>172.)discard;float d=length(uCam-vW);vec3 V=(uCam-vW)/d;float gust=texture(uNs,p/70.+uP.z*.0012).r*.75+texture(uNs,p/19.-uP.z*.002).r*.45;gust=mix(.35,1.35,smoothstep(.42,.78,gust));
 /* two sheets of waves traded by a slow noise, so no tile shows; far waves melt into roughness */float tw=smoothstep(.40,.60,texture(uNs,p/23.7+.31).r);vec4 a=mix(wv(p,2.1,.3,vec2(.016,.010)),wv(p+7.3,3.37,2.25,vec2(-.010,.012)),tw),b=mix(wv(p,.74,1.7,vec2(-.034,.026)),wv(p+3.1,1.13,-.55,vec2(.022,.021)),1.-tw),c=wv(p,.23,-.8,vec2(.082,-.057));float fa=mix(.16,1.,exp(-max(d-5.,0.)*.055)),fb2=mix(.34,1.,exp(-max(d-4.,0.)*.05));a.xy*=fa;b.xy*=fb2;vec2 S=(a.xy*.42+b.xy*.55+c.xy*.50)*gust;float va=((a.z-dot(a.xy,a.xy))*.18+(b.z-dot(b.xy,b.xy))*.30+(c.z-dot(c.xy,c.xy))*.25)*gust*gust;float foam=0.;
 /* a boat leaves a V of short feathered waves, rollers between its arms, and churned water that slowly smooths out */
 for(int i=0;i<6;i++){vec2 F=uBt[i].zw,q=p-uBt[i].xy;float u=-dot(q,F)+.30,l=dot(q,vec2(-F.y,F.x)),al=abs(l);if(u<0.||u>15.||al>1.+u*.40)continue;float sg=sign(l+1e-5),age=exp(-u*.17)*smoothstep(0.,.25,u),wm=.035+u*.33,e=(al-wm)/(.045+u*.050),arm=exp(-e*e);vec2 nA=normalize(vec2(-F.y,F.x)*sg*.80-F*.60),nT=-F;float fa2=1.-smoothstep(.02,.10,fwidth(u));
  float ph=dot(q,nA)*(17./(1.+u*.10))+vn(p*3.)*1.3,ph2=u*(11./(1.+u*.06))+al*al*1.6/(1.+u*.3);float inn=smoothstep(1.05,.55,al/max(wm,.01))*exp(-u*.24);
  S+=(nA*cos(ph)*arm*age*.70+nT*cos(ph2+vn(p*2.3)*2.6)*inn*.17)*fa2;va+=(arm*age*.05+inn*.02)*(1.-fa2*.6);float cw=.055+.012*u,ce=l/cw,ch=exp(-ce*ce);S*=1.-.55*ch*exp(-u*.10);foam+=ch*exp(-u*.55)*(.25+1.1*vn(p*24.+uP.z*.5))*1.1+arm*exp(-u*.85)*smoothstep(.35,.75,vn(p*18.-uP.z*.4))*1.0;}
 vec3 N=normalize(vec3(-S.x*.34,1.,-S.y*.34));if(dot(N,V)<.02)N=normalize(N+V*.1);float rough=clamp(sqrt(va*.115+.0009),.03,.36);
 vec3 R=reflect(-V,N);R.y=abs(R.y);float az=atan(R.z,R.x)*.15915494+.5;vec3 en=textureLod(uEnv,vec2(az,sqrt(asin(clamp(R.y+rough*.10,0.,1.))/1.5707963)),rough*7.).rgb;
 vec2 uv=gl_FragCoord.xy*uInv,of=S*vec2(.010,.030)*(.45+1.5/(1.+d*.05));vec4 r=vec4(0);float j=ign(gl_FragCoord.xy);float sp=(.006+rough*.085)*(1.+uP.x*.55);for(int i=0;i<5;i++){float t=(float(i)+j)/5.*2.-1.;float w=1.-abs(t)*.55;r+=textureLod(uRefl,clamp(uv+of+vec2(t*sp*.10,t*sp),.002,.998),0.)*w;}r/=3.6;
 float cvg=clamp(r.a,0.,1.);vec3 env=en*(1.-cvg)+min(r.rgb,vec3(12.));float nv=max(dot(N,V),0.),fr=.020+.98*pow(1.-nv,5.)*mix(1.,.62,rough*2.6);fr=mix(fr,min(1.,fr*2.2+.10),uP.x*.6);
 float sh=shadowAt(vW,vec3(0,1,0))*cloudSh(p);vec3 up=irr(vec3(0,1,0));vec3 body=mix(vec3(.010,.032,.034),vec3(.030,.058,.050),fb(p*.05+3.))*(up*1.1+uSunC*max(uSun.y,0.)*.75*mix(.72,1.,sh));float crest=clamp(dot(S,normalize(V.xz+1e-4))*.5+.3,0.,1.);body*=.7+.9*crest;
 vec3 col=mix(body,env,clamp(fr,0.,1.));vec3 H=normalize(V+uSun);float al=max(rough*rough*3.2,.0022);float nh=max(dot(N,H),0.);float sp2=ggx(nh,sqrt(al))*(.02+.98*pow(1.-max(dot(V,H),0.),5.))*.25/max(.12,nv+uSun.y);col+=uSunC*3.14*min(sp2,26.)*sh*max(uSun.y,.02)*4.;
 col=mix(col,(up+uSunC*uSun.y*sh)*.62,clamp(foam,0.,.85));o=vec4(fogIt(col,vW),0.);}`;
/* ---------- sky ---------- */
SH.skyVS=`#version 300 es
out vec2 vP;void main(){vP=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(vP,1.,1.);}`;
SH.skyFS=GL_COMMON+`in vec2 vP;uniform float uOv;uniform mat4 uIVP;uniform vec3 uMoon,uSunA,uSunK;uniform sampler2D uCl;uniform vec2 uInv;out vec4 o;
/* height of a far ridge line at a spot on the map, in hundreds of metres */
float rdg(vec2 p,float lo,float hi){float a=textureLod(uNs,p/430.+.13,0.).r,b=textureLod(uNs,p/120.+.61,0.).r,c=textureLod(uNs,p/62.,0.).r,e=textureLod(uNs,p/8.,0.).r;float m=clamp((a*.52+b*.48-.34)/.40,0.,1.);return mix(lo,hi,m*sqrt(m))+(1.-abs(c*2.-1.)*2.)*(.25+.95*m)+(e-.5)*(.28+.62*m);}
void main(){vec4 a=uIVP*vec4(vP,1.,1.);vec3 dw=normalize(a.xyz/a.w-uCam);float rs,r0,rR;vec3 d=rimD(dw,rs,r0,rR);d=normalize(vec3(d.x,max(d.y,.005),d.z));vec3 c=skyV(d);float ng=uP.x;vec4 cl=textureLod(uCl,gl_FragCoord.xy*uInv,0.);
 if(ng>.01&&d.y>0.){vec2 sp=vec2(atan(d.x,d.z)*230.,d.y*310.);for(int i=0;i<2;i++){vec2 si=floor(sp);float h=h12(si);vec2 q=fract(sp)-.5-(vec2(h1(h*91.),h1(h*37.))-.5)*.7;float st=step(.985,h)*exp(-dot(q,q)*(60.+200.*h1(h*7.)));c+=st*ng*ng*smoothstep(.03,.35,d.y)*mix(vec3(1.,.82,.62),vec3(.65,.80,1.),h1(h*99.))*1.5*h1(h*55.)*(.75+.25*sin(uP.z*3.+h*500.));sp=sp*1.9+31.;}
  float md=dot(d,uMoon);vec3 mx=normalize(cross(uMoon,vec3(0,1,0))),my=cross(mx,uMoon);vec2 mq=vec2(dot(d,mx),dot(d,my))/.0092;float mr=length(mq);if(md>0.){float ds=1.-smoothstep(.96,1.02,mr);float mare=texture(uNs,mq*.055+.41).r;c=mix(c,vec3(1.35,1.28,1.12)*(.45+.95*smoothstep(.36,.62,mare))*sqrt(max(1.-mr*mr*.55,0.))*1.5,ds*ng);c+=ng*vec3(.55,.62,.85)*(exp(-mr*.55)*.10+exp(-mr*.12)*.022);}}
 float sd=acos(clamp(dot(d,uSunA),-1.,1.));float ds=1.-smoothstep(.0072,.0080,sd);if(uSunA.y>-.03)c+=uSunK*ds*(1.-.55*pow(clamp(sd/.0078,0.,1.),3.))*34.*step(.0052,d.y);c=c*cl.a+cl.rgb;
 if(uOv>0.){/* the underside of a rain deck: long soft folds drifting overhead */vec2 q=d.xz/(d.y+.16);float f1=textureLod(uNs,q*.060+uP.z*.0009,1.).r,f2=textureLod(uNs,q*.21+uP.z*.0016+f1*.12,1.).r,f3=textureLod(uNs,q*.70+uP.z*.002,1.).r;float m=f1*.52+f2*.33+f3*.15;c=mix(c,skyV(d)*mix(.52,1.42,smoothstep(.30,.68,m)),uOv);}if(uSunA.y>-.03)c+=uSunC*(.26*exp(-sd*24.)+.050*exp(-sd*5.5))*(.35+.65*cl.a);
 /* ranges around the city, farthest first */
 vec2 rv=normalize(dw.xz);vec3 hz=sky(vec3(rv.x,.012,rv.y));for(int i=3;i>=0;i--){float fi=float(i),ds=rR+6.+fi*(13.+fi*6.);vec2 p=uCam.xz+rv*ds;float h=rdg(p+fi*317.,1.4+fi*.9,6.6+fi*1.5)*uF.w,y=uCam.y+rs*ds,px=fwidth(rs)*ds*.8+.01,k=smoothstep(-px,px,h-y);if(k<=0.)continue;
  float dp=max(h-y,0.),n1=textureLod(uNs,vec2(p.x+p.y,y*3.6)/64.+fi*.3,0.).r,n2=textureLod(uNs,vec2(p.x-p.y,y*5.)/17.,0.).r;float e1=rdg(p+fi*317.+vec2(uSunA.z,-uSunA.x)*5.+uSunA.xz*5.,1.4+fi*.9,6.6+fi*1.5);float lt=clamp(.55+(h-e1)*.30+(n1-.5)*1.5+(n2-.5)*.7,.05,1.3);
  vec3 al=uS.x*vec3(.050,.074,.024)+uS.y*vec3(.030,.058,.020)+uS.z*mix(vec3(.120,.060,.020),vec3(.090,.082,.026),n2)+uS.w*vec3(.130,.120,.110);al=mix(al,vec3(.42,.45,.50),uP.w*.65);al=mix(al,vec3(.20,.185,.165),smoothstep(.60,.72,n1)*smoothstep(1.6,.3,dp)*.7);vec3 L=al*(uSunC*lt*max(uSun.y,.18)*1.1+irr(vec3(0,1,0))*(.55+.5*n1));
  float T=mix(.62,.20,fi/3.)*exp(-.0014*max(ds-150.,0.))*smoothstep(0.,1.,clamp((y+.3)/(2.6+fi*1.4),0.,1.));vec3 m=mix(hz*mix(vec3(.66,.80,1.02),vec3(1),clamp(fi*.30+1.-smoothstep(0.,3.4+fi,y+.6),0.,1.)),L,T);if(ng*uP.y>.01&&i==0){vec2 g=vec2(atan(p.x-3.,p.y+14.)*900.,y*5.);vec2 gi=floor(g),gf=fract(g)-.5;float w=h12(gi);m+=step(.80,w)*exp(-dot(gf,gf)*14.)*smoothstep(1.9,.1,y)*step(0.,y)*ng*uP.y*mix(vec3(1.,.62,.30),vec3(.9,.92,1.),h1(w*77.))*.55*h1(w*31.);}m=mix(m,c,fi*.13);c=mix(c,m,k);}
 o=vec4(c,0.);}`;
/* ---------- lamps, car lights, fountain ---------- */
SH.ptVS=GL_COMMON+`layout(location=0)in vec4 a_p;layout(location=1)in vec4 a_c;uniform float uPx;out vec3 vC;void main(){gl_Position=uVP*vec4(a_p.xyz,1.);float d=length(uCam-a_p.xyz);float ph=a_c.w;float s=a_p.w*uPx/d*1.35*(ph>1.5?mix(.30,.80,uP.x):1.);float k=min(1.,s/2.);gl_PointSize=clamp(s,2.,90.);float e=uP.x;if(ph>1.5)e=max(uP.x,.30)*(.25+.95*smoothstep(.2,.9,sin(uP.z*2.4+ph*37.)));float fg=exp(-d*.0045);vC=a_c.rgb*e*mix(.55,1.,k)*k*clamp(9./s,.30,1.)*1.25*fg*(1.-smoothstep(120.,165.,length(a_p.xz)))*clamp(uF.w*3.-2.,0.,1.);if(e<.01||(uClip>.5&&a_p.y<0.))gl_Position=vec4(2,2,2,1);}`;
SH.ptFS=`#version 300 es
precision highp float;in vec3 vC;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=exp(-r*6.)*.9+exp(-r*34.)*3.4;o=vec4(vC*a*(1.-r),0.);}`;
SH.clVS=GL_COMMON+`layout(location=2)in vec4 i_a;layout(location=3)in vec4 i_b;layout(location=4)in vec4 i_c;uniform float uPx;out vec3 vC;void main(){int t=int(i_c.w*255.+.5);float hd=float(gl_VertexID&1);float sx=hd>.5?1.:-1.;float c=cos(i_a.w),s=sin(i_a.w);vec3 p=vec3(sx*i_b.x*.52,i_b.y*.55,0.);vec3 w=i_a.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);vec3 f=vec3(c,0.,-s)*sx;gl_Position=uVP*vec4(w,1.);vec3 V=uCam-w;float d=length(V);float fc=smoothstep(-.35,.75,dot(V/d,f));float z=.115*uPx/d*1.35,k=min(1.,z/1.7);gl_PointSize=clamp(z,1.7,40.);vC=(hd>.5?vec3(1.,.86,.66)*1.9:vec3(1.,.045,.015)*1.5)*(.16+.84*fc)*uP.x*k*k*clamp(8./z,.22,1.)*exp(-d*.0045);if(t!=12||uP.x<.05)gl_Position=vec4(2,2,2,1);}`;
SH.plVS=GL_COMMON+`layout(location=2)in vec4 i_a;layout(location=3)in vec4 i_b;layout(location=4)in vec4 i_c;out vec2 vQ;out float vF;void main(){int t=int(i_c.w*255.+.5);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vQ=vec2(q.x,q.y*2.-1.);float c=cos(i_a.w),s=sin(i_a.w);vec3 p=vec3(i_b.x*.4+q.x*.62,.004,vQ.y*.15*(.45+q.x));vec3 w=i_a.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);vF=uP.x*exp(-length(uCam-w)*.03);gl_Position=uVP*vec4(w,1.);if(t!=12||uP.x<.05)gl_Position=vec4(2,2,2,1);}`;
/* pools of light under the street lamps */
SH.lpVS=GL_COMMON+`layout(location=0)in vec4 a_p;layout(location=1)in vec4 a_c;out vec2 vQ;out vec3 vC;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;bool st=a_c.w<.01&&a_p.w>.135&&a_p.w<.155&&abs(a_c.g-.70)<.02;float R=.42;vec3 w=a_p.xyz-vec3(0.,.160,0.)+vec3(q.x*R,0.,q.y*R);float d=length(uCam-w);vC=a_c.rgb*uP.x*exp(-d*.012)*.62*smoothstep(130.,60.,d);gl_Position=uVP*vec4(w,1.);gl_Position.z-=.0035*gl_Position.w*min(1.,8./d);if(!st||uP.x<.05||d>130.)gl_Position=vec4(2,2,2,1);}`;
SH.lpFS=`#version 300 es
precision highp float;in vec2 vQ;in vec3 vC;out vec4 o;void main(){float r=dot(vQ,vQ);if(r>1.)discard;float a=(1.-r);a*=a;o=vec4(vC*(a*.34+exp(-r*9.)*.30),0.);}`;
SH.plFS=`#version 300 es
precision highp float;in vec2 vQ;in float vF;out vec4 o;void main(){float a=smoothstep(0.,.18,vQ.x)*pow(1.-vQ.x,1.6)*exp(-vQ.y*vQ.y*4.)*(1.-smoothstep(.7,1.,abs(vQ.y)));o=vec4(vec3(1.,.84,.62)*a*vF*.30,0.);}`;
/* the falling water itself: one thin ribbon per nozzle, streaked by what runs down it */
SH.fjVS=GL_COMMON+`uniform vec4 uB;uniform vec2 uB2;out vec3 vC;out vec3 vQ;void main(){float id=float(gl_InstanceID),sd=mod(id,2.)*2.-1.,u=(floor(id*.5)+.5)/uB2.y*2.-1.,e=float(gl_VertexID&1)*2.-1.,ph=float(gl_VertexID>>1)/15.;vec2 n=uB.zw,tn=vec2(-n.y,n.x)*sd;float sw=.85+.25*sin(u*9.+uP.z*.9)+.05*sin(uP.z*2.3+id);
 vec2 xz=uB.xy+n*u*uB2.x+tn*(.26+ph*1.15*sw)+n*e*(.012+.050*ph);float y=.86+ph*.55*sw-ph*ph*1.5*sw;vec3 w=vec3(xz.x,max(y,.01),xz.y);gl_Position=uVP*vec4(w,1.);vec3 c=clamp(abs(fract(u*.55+uP.z*.05+vec3(0,2./3.,1./3.))*6.-3.)-1.,0.,1.);c=mix(vec3(1.),c,.78);vec3 dc=(irr(vec3(0,1,0))+uSunC*.40)*.30;vC=mix(dc,c*1.05,uP.x)*(1.-ph*.35)*clamp(uF.w*3.-2.,0.,1.);if(uClip>.5)vC*=.8;vQ=vec3(e,ph,id);}`;
SH.fjFS=`#version 300 es
precision highp float;in vec3 vC,vQ;uniform vec4 uP;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float fall=vQ.y*vQ.y*7.+vQ.y*5.-uP.z*4.2;float a=n(vec2(vQ.x*2.6+vQ.z*17.3,fall*1.3))*.6+n(vec2(vQ.x*6.+vQ.z*5.1,fall*3.1+9.))*.4;float br=mix(.10,.42,vQ.y);a=smoothstep(br,br+.42,a)*(1.-vQ.x*vQ.x*mix(.95,.65,vQ.y))*smoothstep(0.,.03,vQ.y)*(1.-smoothstep(.86,1.,vQ.y)*.5);o=vec4(vC*a,0.);}`;
SH.fnVS=GL_COMMON+`uniform vec4 uB;uniform vec2 uB2;uniform float uPx;out vec3 vC;void main(){float id=float(gl_VertexID);float sd=mod(id,2.)*2.-1.,u=h1(id*1.37)*2.-1.;u=floor(u*46.)/46.+h1(id*.7)*.006;float ph=fract(uP.z*.42+h1(id*3.11));vec2 n=uB.zw,tn=vec2(-n.y,n.x)*sd;float sw=.85+.25*sin(u*9.+uP.z*.9);vec2 xz=uB.xy+n*u*uB2.x+tn*(.26+ph*1.15*sw+h1(id*5.3)*.05*ph)+vec2(h1(id*9.1),h1(id*7.7))*.05*ph;float y=.86+ph*.55*sw-ph*ph*1.5*sw;vec3 w=vec3(xz.x,max(y,.02),xz.y);gl_Position=uVP*vec4(w,1.);float d=length(uCam-w);float s=(.055+.05*ph)*uPx/d*1.5;float k=min(1.,s/1.6);gl_PointSize=clamp(s,1.6,22.);vec3 c=clamp(abs(fract(u*.55+uP.z*.05+vec3(0,2./3.,1./3.))*6.-3.)-1.,0.,1.);c=mix(vec3(1.),c,.78);vec3 dc=(irr(vec3(0,1,0))+uSunC*.35)*.065;vC=mix(dc*.55,c*.16,uP.x)*k*k*(1.-ph*.45)*clamp(uF.w*3.-2.,0.,1.);if(uClip>.5)vC*=.8;}`;
