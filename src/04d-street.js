/* ---------- street shaders: road surface, cars, people ---------- */
SH.rdVS=GL_COMMON+`
layout(location=0)in vec3 a_p;layout(location=1)in vec3 a_n;layout(location=2)in vec4 a_u;layout(location=3)in float a_w;out vec3 vW,vN;out vec4 vR;out float vH;
void main(){vW=a_p;vN=a_n;vR=a_u;vH=a_w;gl_Position=uVP*vec4(a_p,1.);}`;
SH.rdFS=GL_COMMON+GL_LIT+`
in vec3 vN;in vec4 vR;/* across, along, to the junction, which side of it */in float vH;out vec4 o;
float bar(float d,float w,float f){return clamp((w-abs(d))/f+.5,0.,1.)*min(1.,2.*w/f);}
float dash(float s,float p,float k,float f){float d=(abs(fract(s/p)-.5)-.5*k)*p;return mix(clamp(-d/f+.5,0.,1.),k,smoothstep(p*.3,p*.8,f));}
void main(){if(rimE(vW.xz)>172.)discard;vec2 p=vW.xz;float x=vR.x,s=vR.y,j=vR.z,ax=abs(x),fx=fwidth(x)+1e-5,fs=fwidth(s)+1e-5,fj=fwidth(j)+1e-5,fw=max(fx,fs),near=1.-smoothstep(.006,.03,fw),ng=uP.x;vec3 N=normalize(vN);
 float n1=fb(p*1.3),n2=vn(p*7.),n3=vn(p*46.),wear=.70+.30*smoothstep(.25,.60,vn(p*17.)+.25*n3);vec3 c;float road=0.,wet=0.;
 if(ax<vH){road=1.;/* asphalt: two worn wheel tracks per lane, old patches, sealed cracks */
  float two=step(.2,vH),l1=vH*(two>.5?.30:.50),l2=vH*.72,tr=min(abs(abs(ax-l1)-.021),two>.5?abs(abs(ax-l2)-.021):9.);c=vec3(.050,.051,.053)*(.80+.34*n1+.24*n3*near);c*=1.+.16*(1.-smoothstep(.0,.014,tr))*near;c*=mix(1.,.80,smoothstep(.62,.66,vn(vec2(x*9.,s*2.3)+7.))*.7);
  float ck=abs(vn(vec2(x*13.,s*5.)+3.)-.5);c*=1.-.45*(1.-smoothstep(.0,.022,ck))*near*smoothstep(.5,.7,n1);
  if(j>0.){float m=0.,y=0.;y=max(bar(ax-.0075,.0028,fx),0.);float eg=bar(ax-vH+.018,.0026,fx);
   if(two>.5)m=max(m,bar(ax-vH*.51,.0026,fx)*mix(dash(s,.17,.46,fs),1.,step(j,.42)));m=max(m,eg);float cw=step(.026,j)*step(j,.098),keep=smoothstep(.100,.112,j);m*=keep;y*=keep;
   m=max(m,clamp((.5*.072-abs(j-.062))/fj+.5,0.,1.)*mix(step(.5,fract(x/.040)),.5,smoothstep(.012,.034,fx))*step(ax,vH-.016));/* zebra */
   float side=step(0.,x*vR.w);m=max(m,side*bar(j-.128,.0058,fj)*step(ax,vH-.02)*step(.010,ax));
   if(near>.0&&side>.5&&j>.17&&j<.30){float lc=two>.5&&abs(ax-l1)>abs(ax-l2)?l2:l1,q=(ax-lc),h=(j-.17)/.13;float st=step(abs(q),.0035)*step(.0,h)*step(h,1.),hd=step(h,.30)*step(abs(q),.018*h/.30);m=max(m,max(st,hd)*.95);}/* arrows */
   c=mix(c,vec3(.62,.61,.57),clamp(m,0.,1.)*wear);c=mix(c,vec3(.62,.40,.055),clamp(y,0.,1.)*wear*step(.0,j-.1));}
  c*=1.-.22*smoothstep(vH-.03,vH,ax);
 }else if(ax<vH+.0065){c=vec3(.36,.35,.33)*(.8+.3*n2)*mix(.8,1.,step(.04,fract(s/.10)));}
 else{/* pavement: blocks, a yellow guide line, tree pits */
  vec2 q=vec2(s,x)/vec2(.026,.013);q.x+=.5*mod(floor(q.y),2.);float ff=max(fs/.026,fx/.013),fa=smoothstep(.35,1.1,ff);vec2 f=abs(fract(q)-.5);float jt=smoothstep(.44,.49,max(f.x,f.y))*(1.-fa),k=mix(h12(floor(q)),.5,fa),z=h1(floor(s/6.3));vec3 b=z<.4?vec3(.30,.285,.265):z<.7?vec3(.33,.27,.235):vec3(.245,.245,.245);c=b*(.80+.36*k)*(1.-.35*jt)*(.78+.40*n1);
  float g=ax-vH-.044;c=mix(c,vec3(.48,.34,.045)*(.8+.3*n2),bar(g,.0045,fx)*.85);if(j<.10&&j>.02)c=mix(c,vec3(.48,.34,.045),step(ax,vH+.024)*.8);
  if(near>0.){float t=abs(fract(s/.40)-.5)*.40;c=mix(c,vec3(.07,.055,.04),step(t,.013)*step(ax,vH+.034)*step(vH+.010,ax)*.9);}}
 if(uP.w>0.){float sn=uP.w*smoothstep(.45,.8,N.y);float tr=road*(.55+.45*smoothstep(.02,.0,abs(ax-vH*.5)-vH*.3));c=mix(c,vec3(.60,.635,.69),sn*mix(.90,.40,tr)*(.55+.45*smoothstep(.3,.6,n1+.3*n2)));}
 GROUND(c,N,road);
 float sh=shadowAt(vW,N)*cloudSh(p),sv=skyVis(vW,vec3(0));vec3 col=light(c,N,vW,sh,sv);float rg=roadGlow(p);vec3 warm=vec3(1.,.64,.34);
 col+=ng*c*warm*(.85+3.4*rg)*mix(1.,.8,road);col+=ng*warm*road*(.006+rg*.030);
 WETTEN(col,p,N,sv,road);
 o=fin(col,vW);}`;
/* car: one body for cars and one for buses, stretched to the size of each */
SH.carVS=GL_COMMON+`
layout(location=0)in vec3 a_p;layout(location=1)in vec4 a_n;layout(location=2)in vec4 i_a;layout(location=3)in vec4 i_b;layout(location=4)in vec4 i_c;layout(location=5)in vec4 i_d;out vec3 vW,vN,vQ;flat out vec4 vC;flat out float vM;
void main(){float c=cos(i_a.w),s=sin(i_a.w);vec3 p=a_p*i_b.xyz;vW=i_a.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);vec3 n=normalize(a_n.xyz/i_b.xyz);vN=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);vC=vec4(i_c.rgb,i_d.w);vM=a_n.w;vQ=a_p;gl_Position=uVP*vec4(vW,1.);}`;
SH.carFS=GL_COMMON+GL_LIT+`
in vec3 vN,vQ;flat in vec4 vC;flat in float vM;out vec4 o;void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);if(dot(N,V)<0.)N=-N;int m=int(vM+.5);float ng=uP.x,on=ng*vC.w;vec3 a=lin(vC.rgb),e=vec3(0);float f0=.05,gl=.9;
 if(m==1){a=vec3(.012,.015,.018);f0=.10;gl=1.;e+=vec3(1.,.72,.42)*on*.05;}else if(m==2){a=vec3(.018);f0=.02;gl=.25;}else if(m==3){a=vec3(.55);e+=vec3(1.,.90,.72)*on*7.;}else if(m==4){a=vec3(.30,.012,.010);e+=vec3(1.,.035,.015)*on*4.5;}else if(m==5){a=vec3(.60,.36,.05);e+=vec3(1.,.62,.18)*on*1.6;}
 a=mix(a,vec3(.62,.655,.71),uP.w*smoothstep(.6,.95,N.y)*.75);float sh=shadowAt(vW,N)*cloudSh(vW.xz),sv=skyVis(vW,vec3(0)),ao=mix(.45,1.,smoothstep(.0,.5,vQ.y));vec3 c=light(a,N,vW,sh,sv*ao);vec3 R=reflect(-V,N);float fr=f0+(1.-f0)*pow(1.-max(dot(N,V),0.),5.);vec3 en=R.y>-.05?envR(R,1.,.3):irr(vec3(0,-1,0))*.6;c=mix(c,en*mix(.5,1.,sv),fr*gl);vec3 H=normalize(V+uSun);c+=uSunC*sh*(ggx(max(dot(N,H),0.),.05)*.05+ggx(max(dot(N,H),0.),.25)*.02)*gl;c+=a*vec3(1.,.58,.25)*ng*(roadGlow(vW.xz)*2.4+.1);o=fin(c+e,vW);}`;
/* people: a small figure that walks its path; at crossings it waits for the cars to stop */
SH.ppVS=GL_COMMON+`
layout(location=0)in vec4 a_p;/* part */layout(location=2)in vec4 i_a;/* place, seed */layout(location=3)in vec4 i_b;/* path, kind, size */out vec3 vW,vC;uniform float uRain;
void main(){float sd=i_a.w,t=uP.z,L=length(i_b.xy),k,mv=1.,d;vec2 dir=L>1e-4?i_b.xy/L:vec2(1,0);if(i_b.z<.5){float u=fract(t*(.020+.012*sd)/max(L*2.,.05)+sd*7.3);k=1.-abs(u*2.-1.);d=u<.5?1.:-1.;mv=step(.01,L);}
 else{float q=i_b.z-1.,cy=t/${'36.'}+fract(q*2.)*.5+step(.5,q)*.5,u=fract(cy),n=floor(cy);float w=clamp((u-.50-.05*sd)/(.34+.08*sd),0.,1.);bool ev=mod(n+floor(sd*2.),2.)<.5;k=ev?w:1.-w;d=ev?1.:-1.;mv=step(.001,w)*step(w,.999);}
 dir*=d;float H=i_b.w,fd=smoothstep(34.,26.,length(uCam-i_a.xyz));vec3 p=a_p.xyz;int m=int(a_p.w+.5);float ph=t*7.+sd*40.,sw=sin(ph)*.55*mv;
 if(m==0||m==1){float a=(m==0?sw:-sw),y=p.y-.48;p.x+=-y*sin(a);p.y=.48+y*cos(a);}else if(m==4||m==5){float a=(m==4?-sw:sw)*.8,y=p.y-.80;p.x+=-y*sin(a);p.y=.80+y*cos(a);}else if(m==6){if(uRain<.2||fract(sd*9.7)>.82)p=vec3(0,.7,0);}
 if(m<6)p.y+=abs(cos(ph))*.015*mv;p*=H*fd;vec2 g=i_a.xz+i_b.xy*k;vW=vec3(g.x+dir.x*p.x-dir.y*p.z,i_a.y+p.y,g.y+dir.y*p.x+dir.x*p.z);
 float c1=fract(sd*17.3),c2=fract(sd*41.7);vec3 top=c1<.30?vec3(.05,.055,.07):c1<.45?vec3(.50,.49,.46):c1<.58?vec3(.10,.15,.30):c1<.68?vec3(.36,.06,.05):c1<.78?vec3(.45,.36,.22):c1<.88?vec3(.12,.24,.17):vec3(.50,.22,.30),leg=c2<.5?vec3(.030,.035,.055):c2<.8?vec3(.055,.075,.13):vec3(.26,.23,.19);
 vC=m<2?leg:m==2||m==4||m==5?top:m==3?(p.y>H*.93*fd?vec3(.022,.016,.013):vec3(.42,.27,.19)):(c2<.3?vec3(.45,.05,.05):c2<.5?vec3(.05,.10,.30):c2<.7?vec3(.55,.50,.20):vec3(.05));gl_Position=uVP*vec4(vW,1.);if(fd<=0.)gl_Position=vec4(2,2,2,1);}`;
SH.ppFS=GL_COMMON+GL_LIT+`in vec3 vC;out vec4 o;void main(){vec3 V=normalize(uCam-vW),N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,V)<0.)N=-N;float sh=shadowAt(vW,N)*cloudSh(vW.xz);vec3 c=light(vC,N,vW,sh,skyVis(vW,vec3(0)));c+=vC*vec3(1.,.62,.32)*uP.x*(roadGlow(vW.xz)*4.+.22);o=fin(c,vW);}`;
SH.ppZ=SH.ppVS.replace('gl_Position=uVP*vec4(vW,1.);','gl_Position=uSVP*vec4(vW,1.);').replace('out vec3 vW,vC;','vec3 vW,vC;');
