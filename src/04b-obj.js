/* object shader: city boxes, or (MK) the landmark materials */
const GL_MK=`
float A(float e,float x,float w){return clamp((x-e)/w+.5,0.,1.);}
float fd(vec2 w){return smoothstep(.35,1.05,max(w.x,w.y));}
const vec3 GR=vec3(.035,.155,.110),BL=vec3(.024,.070,.23),RD=vec3(.34,.042,.020),WT=vec3(.66,.62,.52),OC=vec3(.48,.20,.045);
/* painted beam (below) and stepped brackets (above) */
vec3 dan(vec2 u,vec2 w){float x=abs(fract(u.x/3.)-.5)*2.,wx=w.x*.67;vec3 a=GR;a=mix(a,RD,A(.60,x,wx));a=mix(a,OC,A(.68,x,wx));a=mix(a,BL,A(.75,x,wx));a=mix(a,WT,A(.84,x,wx));a=mix(a,RD,A(.88,x,wx));a*=.55+.45*A(.04,u.y,w.y);
 float y=clamp((u.y-.34)/.66,0.,.999),st=floor(y*3.),hw=.14+.12*st,f=abs(fract(u.x)-.5);vec3 b=mix(GR,BL,mod(st,2.));b=mix(b,WT,A(hw-.055,f,w.x)*.8);b=mix(b,OC,1.-A(.045,f,w.x));vec3 c=mix(vec3(.26,.10,.045),b,1.-A(hw,f,w.x));c*=.5+.5*A(.16,fract(y*3.),w.y*4.6);
 return mix(mix(a,c,A(.34,u.y,w.y)),vec3(.105,.105,.070),fd(w*vec2(1.,3.)));}
/* four leaves of lattice doors per bay, or a plastered wall */
vec3 lat(vec2 u,vec2 w,float door,out float pap){pap=0.;float v=u.y;vec3 fr=vec3(.050,.125,.090),wd=vec3(.22,.050,.028),pa=vec3(.62,.54,.40);
 if(door>.5){float q=u.x*4.,wx=w.x*4.,l=fract(q),fx=min(l,1.-l),pn=A(.09,fx,wx)*A(.035,v,w.y)*(1.-A(.26,v,w.y));vec3 c=mix(fr,wd,pn);c=mix(c,OC*.8,pn*(1.-A(.02,abs(v-.15),w.y))*.8);
  float up=A(.83,v,w.y),ins=A(.08,fx,wx)*mix(A(.32,v,w.y)*(1.-A(.80,v,w.y)),A(.86,v,w.y)*(1.-A(.97,v,w.y)),up);vec2 g=vec2(l*4.,v*15.);float wg=max(wx*4.,w.y*15.);float d1=abs(fract(g.x+g.y)-.5),d2=abs(fract(g.x-g.y)-.5),d3=abs(fract(g.x*1.5)-.5);float ln=mix(1.-(1.-A(.38,d1,wg))*(1.-A(.38,d2,wg)),A(.36,d3,wx*6.),up);ln=mix(ln,.45,smoothstep(.45,1.2,wg));
  c=mix(c,mix(pa,wd,ln),ins);pap=ins*(1.-ln);float f=smoothstep(.5,1.3,wx);pap=mix(pap,.30,f);return mix(c,vec3(.255,.205,.145),f);}
 float b=fract(u.x),e=min(b,1.-b),st=A(.36,v,w.y);vec3 lo=vec3(.27,.255,.235)*(.72+.28*pulse(v*18.,.80,w.y*18.)),hi=vec3(.60,.54,.43);vec3 c=mix(lo,hi,st);float wo=max(1.-A(.05,e,w.x),1.-A(.035,abs(v-.38),w.y));wo=max(wo,A(.93,v,w.y));return mix(c,wd,wo);}
`;
SH.objFS=GL_COMMON+GL_LIT+`
in vec3 vN,vC;in vec2 vU;flat in vec4 vK;flat in vec4 vD;flat in vec3 vR;out vec4 o;
#if !defined(MK)&&!defined(LO)
uniform sampler2D uSg;uniform float uDtN;
#endif
float pulse(float x,float d,float w){float a=x-.5*(1.-d)-w*.5,b=a+w;float A=floor(a)*d+min(fract(a),d),B=floor(b)*d+min(fract(b),d);return clamp((B-A)/w,0.,1.);}
vec3 hsv(float h,float s,float v){return v*mix(vec3(1),clamp(abs(fract(h+vec3(0,2./3.,1./3.))*6.-3.)-1.,0.,1.),s);}
#ifdef MK
`+GL_MK+`
#endif
void main(){if(uClip>.5&&vW.y<uClip-.99)discard;
 vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;int t=int(vK.x+.5);float ng=uP.x,seed=vK.y;vec3 alb=lin(vC),emi=vec3(0);float g=0.,win=0.,sun=1.,occ=1.;vec3 tint=vec3(1);vec2 jit=vec2(0);
 bool inst=vD.w>.5,top=inst&&vN.y>.5,gls=t==2||t==10;
 vec3 warm=vec3(1.,.67,.38);
#ifdef MK
 vec2 w=fwidth(vU)+1e-4;vec3 px=dFdx(vW),py=dFdy(vW);vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 Tn=(px*uy.y-py*ux.y)*sign(ux.x*uy.y-uy.x*ux.y);Tn/=max(length(Tn),1e-7);float par=vK.w,flo=0.;vec3 sec=lin(vR);
 if(t==20||t==21||t==22||t==10){vec2 q=vU,id=floor(q);float m=max(w.x,w.y),sd=floor(par*91.),fc=clamp(abs(dot(V,N))*1.25,0.,1.);
  if(t==22){float x=pulse(q.x,.56,w.x),y=pulse(q.y,.58,w.y);win=x*y;float rv=pulse(q.x,.66,w.x)*pulse(q.y,.70,w.y);alb*=.94+.10*h12(id+3.);alb*=mix(1.,.86,rv);vec3 gc=vec3(.014,.020,.026);float mu=pulse(q.x*2.,.93,w.x*2.);alb=mix(alb,mix(sec*.5,gc,mu),win);win*=mu;g=.22;alb*=.92+.08*pulse(q.y,.94,w.y);flo=.10;}
  else if(t==21){float duty=mix(.10,.74,fc),x=pulse(q.x,duty,w.x),y=pulse(q.y,.88,w.y);win=x*y;alb=mix(sec*mix(.92,1.,y),alb*.34,win);g=.36;gls=true;}
  else{float x=pulse(q.x,.92,w.x),y=pulse(q.y,.90,w.y),sp=pulse(q.y+.36,.26,w.y);win=x*y;vec3 gc=t==10?alb*vec3(.62,.55,.42):alb*.20;alb=mix(sec,mix(gc,alb*.62,sp*(t==10?.2:.75)),win);g=t==10?.55:.34;gls=true;}
  tint=t==10?vec3(1.30,.92,.40):mix(vec3(1),vC*1.7,.34);
  float hf=h12(id+sd),hc=h12(floor(id/vec2(5.,2.))+sd+7.),fl=h12(vec2(id.y,sd)),lf=min(uP.y*par*1.35,.72)*mix(1.,.35+1.3*fl,.6);/* whole stretches of a floor are lit together */vec2 sg=vec2(floor((id.x+floor(h1(id.y*3.1+sd)*9.))/(4.+floor(5.*h1(id.y*1.7+sd)))),id.y);float l=mix(step(1.-lf,h12(sg+sd))*step(.10,hf)*(.34+.40*h12(sg+sd+31.)+.12*hf),lf*(.16+1.7*hc*hc),smoothstep(.45,1.2,m));l=mix(l,lf*(.45+.9*hc),smoothstep(2.6,7.,m));float cw=mix(h12(floor(id/vec2(7.,1.))+sd+3.),.45,smoothstep(.6,1.6,m)*.7);
  emi+=win*l*(t==10?vec3(1.,.70,.34):mix(vec3(1.,.66,.34),vec3(.80,.89,1.),smoothstep(.50,.95,cw)))*ng*(1.7-.55*ng)*mix(t==22?.35:.06,1.,smoothstep(.14,.62,ng));/* while the sky is bright the glass shows the sky, not the lamps */jit=(vec2(h12(id+sd),h12(id+sd+5.))-.5)*.010*(1.-smoothstep(.3,1.2,m));}
 else if(t==23||t==24){float asp=par*4.;vec2 q=vU,id=floor(q),p=vec2(fract(q.x)-.5,fract(q.y));float a=.27,yc=t==23?.90-a/asp:.93-1.732*a/asp,ax=abs(p.x),d=p.y<yc?ax-a:t==23?length(vec2(ax,(p.y-yc)*asp))-a:length(vec2(ax+a,(p.y-yc)*asp))-2.*a;d=max(d,(.15-p.y)*asp);float aw=max(w.x,w.y*asp);win=1.-A(0.,d,aw);float su=(1.-A(.085,d,aw))*(1.-win);
  alb*=(.90+.16*h12(floor(vU*vec2(9.,26.)+vec2(.5*mod(floor(vU.y*26.),2.),0.))))*(.84+.16*pulse(vU.y*26.,.84,w.y*26.));alb=mix(alb,sec,su);float mu=max(1.-A(.022,ax,aw),1.-pulse(p.y*asp*4.5,.88,w.y*asp*4.5));alb=mix(alb,mix(vec3(.012,.018,.024),sec*.7,mu),win);
  vec3 lc=t==24?mix(vec3(1.,.62,.28),hsv(h12(floor(vec2(p.x*11.,p.y*asp*9.))+id),.62,1.),.55*(1.-smoothstep(.05,.2,aw))):vec3(1.,.66,.32);emi+=win*(1.-mu)*lc*ng*.85*(.35+.65*step(.35,h12(id+par*77.)));win*=1.-mu;g=.18;flo=.55;}
 else if(t==25){vec2 q=vU/vec2(.115,.070);vec2 wq=w/vec2(.115,.070);alb*=mix(.80,1.,pulse(q.x,.975,wq.x)*pulse(q.y,.965,wq.y))*(.965+.07*mix(h12(floor(q)),.5,fd(wq)));flo=.75;}
 else if(t==26||t==27){vec2 c=t==26?vec2(.060,.029):vec2(.034,.0125);vec2 q=vU/c,wq=w/c;float rw=floor(q.y);q.x+=t==26?h1(rw*7.31)*.9:.5*mod(rw,2.);float f=fd(wq);float ln=pulse(q.x,t==26?.95:.93,wq.x)*pulse(q.y,t==26?.91:.84,wq.y),k=mix(h12(floor(q)),.5,f);alb*=mix(t==26?.50:.72,1.,ln)*(.80+.40*k);if(t==26){alb*=mix(vec3(1.),vec3(1.05,.99,.90),h1(rw*3.1+floor(q.x)));alb*=.86+.26*vn(vU*9.);}flo=.62;}
 else if(t==28){alb=dan(vU,w);flo=.95;}
 else if(t==29){float pp;alb=lat(vU,w,par,pp);emi+=pp*vec3(1.,.60,.26)*ng*.80;flo=.42;}
 else if(t==30){float f=fract(vU.x)-.5,r=pulse(vU.x,.52,w.x);vec3 raf=mix(GR*1.25,mix(OC,WT,A(.93,vU.y,w.y)),A(.80,vU.y,w.y))*(.55+.45*cos(f*5.));alb=mix(vec3(.23,.065,.032),raf,r);alb=mix(alb,vec3(.12,.11,.075),smoothstep(.4,1.2,w.x));flo=1.05;}
 else if(t==31){float f=fract(vU.x)-.5,v=vU.y;float aw=max(w.x,w.y*.7);float d=length(vec2(f,(v-.76)*.80)),e=length(vec2(f,(v-.26)*.80));vec3 a=mix(vec3(.045,.050,.058),vec3(.20,.21,.225),1.-A(.19,d,aw));a=mix(a,vec3(.07),1.-A(.07,d,aw));vec3 b=mix(vec3(.24,.060,.030),GR*1.2,1.-A(.21,e,aw));b=mix(b,WT,1.-A(.09,e,aw));alb=mix(b,a,A(.52,v,w.y));alb=mix(alb,vec3(.105,.095,.080),fd(w));flo=.60;}
 else if(t==32){float f=fract(vU.x)-.5,af=abs(f),fa=smoothstep(.30,.95,w.x),r=1.-A(.24,af,w.x);float cs=pulse(vU.y/1.7,.88,w.y/1.7);float tl=r>.5?f/.24:-(f-sign(f)*.5)/.26*.45;N=normalize(N+Tn*tl*.75*(1.-fa));alb*=mix(mix(.52,1.18,r)*mix(.72,1.,cs),.84,fa);alb*=.86+.30*mix(h12(vec2(floor(vU.x),floor(vU.y/1.7))),.5,fa);alb*=.80+.40*vn(vW.xz*3.1+vW.y);flo=.30;}
 else if(t==33){float f=fract(vU.x)-.5,fa=smoothstep(.3,.95,w.x);N=normalize(N+Tn*f*.9*(1.-fa));alb*=mix(.62,1.,mix(A(.06,.5-abs(f),w.x),.9,fa));g=.10;win=1.;flo=.50;}
 else if(t==34){float f=abs(fract(vU.x)-.5);float rb=A(.44,f,w.x),cr=A(.46,abs(fract(vU.y*5.)-.5),w.y*5.);alb*=mix(1.,.66,max(rb,cr*.6));emi+=vec3(.95,.97,1.)*ng*(.62-.25*max(rb,cr));}
 else if(t==35){float r=fract(vU.y),fa=smoothstep(.4,1.2,w.y),ai=pulse(vU.x,.93,w.x);vec3 c=mix(alb,sec,step(.52,h1(floor(vU.x)*1.7+floor(vU.y/9.)*5.)));c*=mix(.45+.70*r,.80,fa)*(.90+.2*h12(floor(vec2(vU.x*22.,vU.y))));alb=mix(vec3(.42,.41,.39),c,ai);emi+=alb*ng*.55;}
 else if(t==36){vec2 p=vU,a=abs(p),wl=w*.7+.0022;alb*=.90+.20*step(.5,fract(p.x*5.5))*step(a.x,1.);alb*=.92+.16*vn(vW.xz*20.);
#define LN(x,k) (1.-smoothstep(wl.k,wl.k*2.,abs(x)))
  float l=0.;if(a.x<1.01&&a.y<1.01){l=max(LN(a.x-1.,x),LN(a.y-1.,y));l=max(l,LN(p.x,x));float cr=length(p*vec2(1.,.65))-.175;l=max(l,1.-smoothstep(wl.x,wl.x*2.,abs(cr)));if(a.y<.60)l=max(l,LN(a.x-.685,x));if(a.x>.685)l=max(l,LN(a.y-.595,y));if(a.y<.27)l=max(l,LN(a.x-.895,x));if(a.x>.895)l=max(l,LN(a.y-.27,y));}alb=mix(alb,vec3(.78),l*.9*(1.-smoothstep(.02,.06,w.x)));emi+=alb*ng*vec3(.95,1.,.95)*.9;}
 else if(t==37){float l=1.-pulse(vU.y*8.,.90,w.y*8.);alb=mix(alb*(.94+.1*vn(vW.xz*30.)),vec3(.75),l*.85);emi+=alb*ng*.55;}
 else if(t==38){vec2 q=vW.xz/vec2(.082,.060);vec2 wq=fwidth(q);float rw=floor(q.y);q.x+=h1(rw*3.7)*.9;float k=mix(h12(floor(q)),.5,fd(wq));alb*=mix(.66,1.,pulse(q.x,.93,wq.x)*pulse(q.y,.91,wq.y))*(.84+.32*k);flo=.12;}
 else if(t==39){vec2 q=floor(vU*vec2(40.,26.))/vec2(40.,26.);float n=vn(q*3.+uP.z*.35),k=vn(q.yx*5.-uP.z*.5+9.);vec3 c=hsv(fract(n*.9+uP.z*.04),.70,1.)*(.25+1.1*k);alb=vec3(.02);emi+=c*mix(.55,1.9,ng);}
 else if(t==6){emi+=alb*(.35+3.4*ng);}
 else if(t==8){flo=.35+1.15*exp(-max(vU.y,0.)*.9);}
 else if(t==9){vec2 q=N.y>.62?vW.xz*mat2(.8,.6,-.6,.8)/vec2(.105,.075):vec2(vU.x/.105,vU.y/.052);q.x+=.5*mod(floor(q.y),2.);vec2 wq=N.y>.62?fwidth(vW.xz)/vec2(.105,.075):w/vec2(.105,.052);float ln=pulse(q.x,.955,wq.x)*pulse(q.y,.935,wq.y),fa=fd(wq);float k=mix(h12(floor(q)),.5,fa);alb*=mix(.72,1.,ln)*(.88+.22*k);jit=(vec2(k,h12(floor(q)+9.))-.5)*.10*(1.-fa);g=.40;win=1.;vec2 dq=fract(q)-.5;emi+=step(.74,k)*smoothstep(.30,.14,length(dq))*ng*vec3(.80,.90,1.)*1.0*(1.-fa)+alb*vec3(.60,.74,1.)*ng*(.16+.18*max(N.y,0.));
  /* after dark, moving colour is projected over the silver skin of the design plaza */
  if(ng>.05&&length(vW.xz-vec2(17.2,-29.4))<3.6){vec2 p=vec2(vW.x-vW.z*.4,vW.y*1.6+vW.z*.8);float T=uP.z*.09,a=vn(p*1.1+vec2(T,-T*.6)),b=vn(p*2.7-vec2(T*1.3,0.)+a*2.),c=vn(p*7.+a*5.+T);vec3 h1c=hsv(fract(.52+a*.55+T*.12),.72,1.);emi+=ng*h1c*(smoothstep(.42,.70,b)*.55+pow(1.-abs(fract(a*3.+T)*2.-1.),9.)*.85+.06)*(.55+.9*c)*mix(.75,1.,ln);}}
 else if(t==11){bool wh=min(vC.r,min(vC.g,vC.b))>.79;vec3 c=wh?uLed:lin(vC);alb=mix(wh?alb:vec3(.30),alb,ng);emi+=c*ng*(wh?.62*(.35+.75*max(dot(N,V),0.)):2.2);}
 else if(t==13){vec3 gt=uS.x*vec3(.075,.108,.030)+uS.y*vec3(.046,.080,.022)+uS.z*vec3(.150,.118,.045)+uS.w*vec3(.155,.130,.080);float n1=fb(vW.xz*1.1),n2=vn(vW.xz*9.),n3=vn(vW.xz*41.),st=smoothstep(.42,.58,fract(dot(vW.xz,vec2(3.1,1.4))));alb=mix(gt,lin(vC)*.34,.22)*(.52+.62*n1+.34*n2)*mix(.90,1.08,st)*mix(1.,.72+.56*n3,1.-smoothstep(.02,.08,w.x));}
 else if(t==15){vec2 n=texture(uNs,vW.xz/2.6+uP.z*.012).gb-.5;N=normalize(vec3(-n.x*.45,1.,-n.y*.45));alb*=.55;g=.16;win=1.;tint=vec3(.62,.74,.70);}
 else if(t==16){g=.4;win=1.;emi+=vec3(1.,.80,.52)*ng*.75;}
 else if(t==18){alb=vec3(.045);if(N.y>.5){float ln=max(1.-A(.012,abs(vU.y/max(par,.01)-.5),w.y*2.),0.);alb=mix(alb,vec3(.5,.36,.06),ln*.7);emi+=warm*ng*.20;}}
 emi+=alb*warm*ng*flo*(.70+.45*clamp(.35-N.y,0.,1.));
#else
 vec3 px=dFdx(vW),py=dFdy(vW);vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 Tn=(px*uy.y-py*ux.y)*sign(ux.x*uy.y-uy.x*ux.y);Tn/=max(length(Tn),1e-7);
 if(t>=43){
#ifndef LO
  bool sideX=abs(vK.w)>.5;float FW=sideX?vD.z:vD.x,FH=vD.y,fw=fwidth(vU.x)+fwidth(vU.y)+1e-5;float ux=dot(Tn,vec3(N.z,0.,-N.x))>0.?vU.x:FW-vU.x;vec2 uv=vec2(ux/FW,vU.y/FH);vec3 sc=lin(vR);
  if(t==43){/* shop sign: a lit box with a word on it */if(!top&&FW>.012){float id=floor(seed*32.),a;if(FW>FH*.9){vec2 q=vec2((uv.x-.5)*FW/FH/4.+.5,uv.y);a=q.x>0.&&q.x<1.?texture(uSg,vec2((mod(id,8.)+q.x)/8.,(floor(id/8.)+1.-q.y)/16.)).r:0.;}else{vec2 q=vec2(uv.x,(uv.y-.5)*FH/FW/6.+.5);a=q.y>0.&&q.y<1.?texture(uSg,vec2((id+q.x)/32.,.4375+(1.-q.y)*.375)).r:0.;}
    a=smoothstep(.25,.6,a);vec2 e=min(uv,1.-uv)*vec2(FW,FH);float bd=1.-smoothstep(.0008,.0008+fw,min(e.x,e.y));vec3 bg=alb;alb=mix(alb,sc,a);alb=mix(alb,alb*.4,bd);float on=step(.12,fract(seed*77.));emi+=(mix(bg*mix(.55,1.25,step(.5,dot(bg,LM))),sc*2.4,a)*(1.-bd)+.02)*ng*on*(1.1+.5*fract(seed*13.));}else alb*=.5;}
  else if(t==44){/* signal lamps */alb=vec3(.02);if(vK.w<-.5){float c=uP.z/36.+fract(seed*2.)*.5*1.+step(.5,seed)*.5,u=fract(c);vec2 q=vec2(uv.x*3.,uv.y);float k=floor(q.x);vec2 f=vec2((fract(q.x)-.5)*FW/3.,(q.y-.5)*FH);float r=length(f)/(FH*.36);bool wide=FW>FH*2.;float on=u<.40?2.:u<.45?1.:0.;vec3 lc=k<.5?vec3(1.,.05,.02):k<1.5?vec3(1.,.55,.04):vec3(.05,1.,.45);if(wide)emi+=lc*step(r,1.)*(abs(k-on)<.5?2.6+3.*ng:.03);else emi+=(on<1.5?vec3(.05,1.,.35):vec3(1.,.05,.02))*step(length((uv-.5)*vec2(1.,1.6)),.42)*(1.2+1.5*ng);}}
  else if(t==45){/* balcony rail */if(!top){float b=pulse(vU.x/.0052,.62,fw/.0052*.7),e=step(vU.y,FH-.0022);if(b*e>ign(gl_FragCoord.xy)*.98+.01)discard;}}
  else{/* cooling unit: fan behind a grille */if(!top){vec2 q=(uv-.5)*vec2(FW,FH);float r=length(q)/(min(FW,FH)*.40);float aw=fw/(min(FW,FH)*.40);float ring=1.-smoothstep(1.-aw,1.+aw,r);alb=mix(alb,vec3(.045)+.10*step(.5,fract(r*4.)),ring*.9*step(FH*.9,FW));alb*=.85+.2*vn(vU*90.);}}
#endif
 }
 else if(t>=40){vec2 e2=min(vU,vD.xz-vU);float m=min(e2.x,e2.y),fw=fwidth(vU.x)+fwidth(vU.y)+1e-4,cb=1.-smoothstep(.013-fw*.5,.013+fw*.5,m);vec3 kerb=vec3(.30,.29,.27);if(!top)alb=kerb;
  else if(t==40){float n1=fb(vW.xz*.9),n2=vn(vW.xz*9.),n3=vn(vW.xz*38.);vec3 gt=uS.x*vec3(.075,.108,.030)+uS.y*vec3(.048,.082,.022)+uS.z*vec3(.150,.118,.045)+uS.w*vec3(.155,.130,.080);alb=gt*(.55+.6*n1+.35*n2)*mix(1.,.72+.56*n3,1.-smoothstep(.01,.04,fw));float bed=smoothstep(.60,.72,vn(vW.xz*3.1+seed*9.));alb=mix(alb,uS.x*vec3(.42,.16,.24)+uS.y*vec3(.040,.066,.020)+uS.z*vec3(.24,.085,.025)+uS.w*vec3(.10,.08,.055),bed*.55*n3);
   float w2=abs(vU.y-vD.z*.5-.05*sin(vU.x*7.+seed*20.));if(vD.x>1.)alb=mix(alb,vec3(.23,.20,.17),1.-smoothstep(.018-fw*.5,.018+fw*.5,w2));alb=mix(alb,kerb,cb);}
  else if(t==41){alb=vec3(.060,.061,.064)*(.80+.30*fb(vW.xz*2.1)+.2*vn(vW.xz*30.));float mid=abs(vU.y-vD.z*.5);float ln=(1.-smoothstep(.0045,.0045+fw,abs(fract(vU.x/.0885)-.5)*.0885))*step(.005,mid)+(1.-smoothstep(.004,.004+fw,mid));alb=mix(alb,vec3(.55,.54,.50),clamp(ln,0.,1.)*step(.02,m)*(1.-smoothstep(.02,.05,fw))*.8);alb=mix(alb,kerb,cb);}
  else{vec2 q=vU/vec2(.090,.060);q.x+=.5*mod(floor(q.y),2.);vec2 wq=fwidth(q);float k=mix(h12(floor(q)+seed*70.),.5,smoothstep(.35,1.05,max(wq.x,wq.y)));alb*=(.62+.30*fb(vW.xz*1.7)+.22*k)*mix(.74,1.,pulse(q.x,.94,wq.x+1e-4)*pulse(q.y,.92,wq.y+1e-4));float bd=step(.035,m)*step(m,.055);alb*=1.-.35*bd;alb=mix(alb,kerb*1.1,cb);}
  emi+=alb*vec3(1.,.66,.36)*ng*(t==42?.16:t==41?.07:.05)*(.5+.9*smoothstep(.45,.75,vn(vW.xz*2.3+3.)));}
 else if(top&&t!=12){vec3 rc=lin(vR);float l=dot(rc,LM);alb=mix(vec3(l),rc,.60)*.82;vec2 e=min(vU,vD.xz-vU);float m=min(e.x,e.y),fw=fwidth(m)+1e-4;if(t<5){
   float d1=fb(vU*1.7+seed*40.),d2=vn(vU*26.+seed*90.);alb*=.62+.52*d1+.18*d2;alb=mix(alb,vec3(dot(alb,LM))*vec3(1.02,1.,.95),smoothstep(.50,.74,d1)*.6);
   float pr=1.-smoothstep(.022-fw,.022+fw,m);alb=mix(alb,mix(lin(vC),vec3(.42),.45)*1.05,pr);occ*=mix(1.,.55+.45*smoothstep(.022,.10,m),1.-pr);
   vec2 sd2=uSun.xz/max(uSun.y,.10);float ca=dot(Tn.xz,vec2(1,0));vec2 su=vec2(dot(sd2,Tn.xz),dot(sd2,vec2(-Tn.z,Tn.x)*sign(dot(cross(px,py),vec3(0,1,0))*1.)));
#ifndef LO
   if(fw<.03&&m>.05&&t!=1){float mr=.75+.25*pulse(vU.x/.30,.96,fwidth(vU.x)/.30+1e-4)*pulse(vU.y/.30,.96,fwidth(vU.y)/.30+1e-4);alb*=mix(1.,mr,1.-smoothstep(.012,.03,fw));vec2 q=vU/.155,id=floor(q),f=fract(q)-.5;float h=h12(id+seed*311.);float dt=1.-smoothstep(.012,.03,fw);if(h>.80){vec2 hs2=vec2(.16+.20*h12(id+9.),.16+.16*h12(id+21.));float bx=step(abs(f.x),hs2.x)*step(abs(f.y),hs2.y);float sl=1.-pulse(f.x*14.,.72,fwidth(f.x)*14.+1e-3);alb=mix(alb,mix(vec3(.46,.47,.47),vec3(.16),sl*.7*step(.9,h)),bx*dt);vec2 f2=f+vec2(.10,.08);occ*=1.-.45*step(abs(f2.x),hs2.x+.03)*step(abs(f2.y),hs2.y+.03)*(1.-bx)*dt;}}
#endif
  }
  else if(t==5){float sm=min(vD.x,vD.z);if(sm>.24){float fw2=fwidth(vU.x)+fwidth(vU.y)+1e-4;float d1=fb(vU*2.3+seed*37.);alb*=.70+.55*d1;float pl=pulse(vU.x/.085,.90,fw2/.085)*pulse(vU.y/.17,.95,fw2/.17);alb*=mix(1.,.72+.28*pl,1.-smoothstep(.02,.06,fw2));alb=mix(alb,lin(vC)*.75,1.-smoothstep(.012-fw,.012+fw,m));occ*=mix(1.,.65+.35*smoothstep(.012,.06,m),step(.012,m));
   if(sm>.40&&vW.y>2.3){vec2 c=vU-vD.xz*.5;float R=sm*.40,rr=length(c),aw=fw2*.7+.001;float ring=1.-smoothstep(.0065,.0065+aw,abs(rr-R));vec2 h=abs(c)/R;float H=step(h.y,.52)*step(abs(h.x-.30),.085)+step(h.y,.085)*step(h.x,.30);alb=mix(alb,vec3(.060,.075,.070),(1.-smoothstep(R,R+aw,rr))*.8);alb=mix(alb,vec3(.46,.35,.07),ring*(1.-smoothstep(.022,.060,fw2)));alb=mix(alb,vec3(.66),clamp(H,0.,1.)*(1.-smoothstep(.02,.06,fw2)));}}
  }}
 else if(t<=4){vec2 cell,duty;vec3 gc=vec3(.010,.014,.018);float rec=.010;vec3 lum=vec3(dot(alb,LM));alb=mix(lum,alb,t==4?.42:t==3?.70:.80)*(.78+.42*h1(seed*51.3));if(t==4)alb=mix(alb,vec3(.17,.165,.16),.18);
  if(t==0){cell=vec2(.135,.088);duty=vec2(.46,.50);g=.12;}else if(t==1){cell=vec2(.108,.0535);duty=vec2(.84,.56);g=.14;rec=.016;}else if(t==2){float v=h1(seed*19.);cell=v<.5?vec2(.052,.042):vec2(.078,.042);duty=vec2(.93,v<.3?.72:.92);g=.38;gc=alb*.30;rec=.003;}else if(t==3){float v=h1(seed*23.);cell=v<.4?vec2(.070,.052):vec2(.105,.052);duty=v<.4?vec2(.52,.80):vec2(.70,.56);g=.14;}else{float v=h1(seed*29.);cell=vec2(v<.5?.125:.21,.060);duty=vec2(v<.5?.78:.95,.56);g=.12;}
  bool blank=t==1&&abs(vK.w)>.5;vec2 q=vU/cell;vec2 w=fwidth(q)+1e-4;float m=max(w.x,w.y);win=pulse(q.x,duty.x,w.x)*pulse(q.y,duty.y,w.y);
  float sN=max(dot(N,uSun),.12);vec2 ds=rec*vec2(dot(Tn,uSun),uSun.y)/sN/cell;float ls=pulse(q.x+ds.x,duty.x,w.x)*pulse(q.y+ds.y,duty.y,w.y);
  float dirt=fb(vec2(vU.x*2.6+seed*70.,vU.y*.55)),gr=vn(vU*vec2(30.,30.)+seed*20.);alb*=.80+.34*dirt+.10*gr*(1.-smoothstep(.2,1.,m));
  if(t==1){float fx=abs(vU.x/vD.z-.5);if(blank){win=0.;{vec3 ac=lin(vR);alb=mix(alb,mix(vec3(dot(ac,LM)),ac,.55)*.9,smoothstep(.20,.17,fx)*.85*step(vD.y*.72,vU.y));}
#ifndef LO
   /* block numbers, 101 to 128, on the end walls */
   if(vD.y>.7){float ux=dot(Tn,vec3(N.z,0.,-N.x))>0.?vU.x:vD.z-vU.x;vec2 g=vec2((ux-vD.z*.5)/.0165+5.5,(vU.y-(vD.y*.72-.155))/.0215);float wg=max(fwidth(vU.y)/.0215,fwidth(vU.x)/.0165);if(wg<1.6&&g.x>0.&&g.x<11.&&g.y>0.&&g.y<5.){float dn=floor(g.x/4.),cx=floor(g.x-dn*4.);int no=101+int(floor(h1(seed*61.7)*28.)),dg=dn<.5?no/100:dn<1.5?(no/10)%10:no%10,fnt=dg==0?31599:dg==1?11415:dg==2?29671:dg==3?29647:dg==4?23497:dg==5?31183:dg==6?31215:dg==7?29257:dg==8?31727:31695;if(cx<3.){int bt=int(floor(g.y))*3+2-int(cx);alb=mix(alb,vec3(.030,.036,.045),float((fnt>>bt)&1)*(1.-smoothstep(.7,1.6,wg))*.88);}}}
#endif
  }float tb=smoothstep(vD.y-.15,vD.y-.13,vU.y);vec3 ac=lin(vR);ac=mix(vec3(dot(ac,LM)),ac,.55)*.9;alb=mix(alb,ac,tb*.8);win*=1.-tb;float v4=pulse(vU.x/.40,.93,w.x*.27);win*=v4;if(!blank){float slab=1.-pulse(q.y,.88,w.y);alb*=mix(1.,1.12,slab);float rail=pulse(q.y+.32,.22,w.y)*win;alb*=1.-.08*slab;win*=1.-rail*.55;}}
#ifndef LO
  /* what the wall is made of: brick, cast concrete, stone slabs, tile; rain streaks and soot; frames around the glass */
  if(m<1.6){float na=1.-smoothstep(.5,1.6,m),wx=fwidth(vU.x)+1e-5,wy=fwidth(vU.y)+1e-5,mk=h1(seed*7.7+float(t)*3.1),wl=1.-win;float jn=1.,sp=.5;
   if(t==0&&mk<.62){vec2 b=vU/vec2(.0170,.0062);b.x+=.5*mod(floor(b.y),2.);vec2 bw=vec2(wx/.0170,wy/.0062);float fa=smoothstep(.35,1.,max(bw.x,bw.y));jn=mix(.74+.26*pulse(b.x,.92,bw.x)*pulse(b.y,.84,bw.y),.93,fa);sp=mix(h12(floor(b)+seed*71.),.5,fa);jn*=.88+.24*sp;}
   else if(t==3||t==0){vec2 b=vU/vec2(.052,.026*(t==3?2.:1.));vec2 bw=vec2(wx/.052,wy/(.026*(t==3?2.:1.)));float fa=smoothstep(.35,1.,max(bw.x,bw.y));jn=mix(.70+.30*pulse(b.x,.965,bw.x)*pulse(b.y,.955,bw.y),.97,fa);jn*=.93+.14*mix(h12(floor(b)+seed*37.),.5,fa);}
   else if(t==4){vec2 b=mk<.5?vU/vec2(.021,.030):vU/vec2(.105,.060);vec2 bw=mk<.5?vec2(wx,wy)/vec2(.021,.030):vec2(wx,wy)/vec2(.105,.060);float fa=smoothstep(.35,1.,max(bw.x,bw.y));jn=mix(.80+.20*pulse(b.x,.95,bw.x)*pulse(b.y,.95,bw.y),.97,fa);}
   else if(t==1)jn=1.-.16*(1.-pulse(vU.y/.1605,.975,wy/.1605));
   float dr=smoothstep(.42,.85,vn(vec2(vU.x*52.+seed*90.,vU.y*2.1+seed*7.)))*smoothstep(-.02,.25,vD.y-vU.y),sk=smoothstep(.10,.0,vU.y)*.30+smoothstep(.055,.0,vD.y-vU.y)*.22;alb*=mix(1.,jn*(1.-.30*dr*(t==2?0.:1.))*(1.-sk),wl*na);
   if(t!=2&&!blank){vec2 f=fract(q)-.5,e=(duty*.5-abs(f))*cell;float aw=max(wx,wy),fr=1.-clamp((min(e.x,e.y)-.0024)/aw+.5,0.,1.);fr=max(fr,(1.-clamp((abs(f.x)*cell.x-.0010)/aw+.5,0.,1.))*step(.028,duty.x*cell.x));if(t==1||t==4)fr=max(fr,1.-clamp((abs(abs(f.x)-duty.x*.25)*cell.x-.0009)/aw+.5,0.,1.));fr*=1.-smoothstep(.25,.75,m);vec3 fc=mk<.35?vec3(.52,.52,.50):mk<.7?vec3(.060,.058,.056):vec3(.24,.17,.11);alb=mix(alb,fc,fr*win);win*=1.-fr;}
  }
#endif
  float fl6=pulse(q.y/6.,.95,w.y/6.);if(t==2){win*=mix(1.,.80,1.-fl6);alb=mix(alb*1.1,vec3(.20,.215,.225),.5);}
  if(t==3||t==4)alb*=.90+.12*pulse(q.y,.93,w.y);
  float low=inst?smoothstep(.17,.13,vU.y):0.;if(t==4||t==2||t==3)win*=1.-low*.6;
  float wr=win*mix(1.,ls,1.-smoothstep(.35,1.2,m));sun=mix(1.,wr/max(win,.02),win*.85);occ*=1.-.25*win;
  tint=t==2?mix(vec3(1),vC*vec3(2.3,2.2,2.1),.62):vec3(1);
  vec2 id=floor(q);float sd=seed*917.;float hf=h12(id+sd),hc=h12(floor(id/vec2(4.,3.))+sd+7.);float bl=h1(seed*77.7);bool off=t==2||t==3||t==4;vec2 sg=vec2(floor((id.x+floor(h1(id.y*3.1+sd)*9.))/(3.+floor(4.*h1(id.y*1.7+sd)))),id.y);
  float lf=uP.y*(t==0?.62:t==1?.86:t==4?.95:.90)*(.18+1.35*bl*bl+.35*h1(seed*13.));if(t==2||t==3){float fl=h12(vec2(id.y,sd));lf*=mix(1.,fl*2.,.6*(1.-smoothstep(.6,2.,m)));}
  if(!inst)lf*=.55;lf=min(lf,.60);float on1=off?step(1.-lf,h12(sg+sd))*step(.13,hf)*(.26+.42*h12(sg+sd+31.)+.10*hf):step(1.-lf,hf)*(.14+.62*h12(id+sd+31.));float l=mix(on1,lf*(.12+2.5*hc*hc),smoothstep(1.4,3.2,m));l=mix(l,lf*(.35+1.3*hc),smoothstep(4.,9.,m));
  float cw=h12((off?sg:id)+sd+3.);cw=mix(cw,h1(seed*31.),smoothstep(1.,2.5,m)*.7);vec3 lc=t==2||t==3?mix(vec3(1.,.66,.33),vec3(.78,.88,1.),smoothstep(.58,.95,cw)):mix(vec3(1.,.52,.20),vec3(1.,.84,.62),smoothstep(.25,.9,cw));lc=mix(lc,vec3(.80,.95,1.),step(.86,h1(seed*43.7))*.75);
  vec3 em=lc*l;
#ifndef LO
  /* rooms behind the glass, close up */
  if(m<.30&&win>0.){vec3 vt=vec3(dot(-V,Tn),-V.y,max(dot(V,N),.05));vec2 f=fract(q);vec3 b=vec3(cell,cell.x*1.5);vec3 pz=vec3(f*b.xy,0.);vec3 tt=(step(0.,vt)*b-pz)/vt;tt=mix(tt,vec3(1e3),lessThan(abs(vt),vec3(1e-4)));float th=min(tt.x,min(tt.y,tt.z));vec3 hp=(pz+vt*th)/b;float sh1=th==tt.z?.80:th==tt.y?(vt.y>0.?1.25:.42):.60;
   vec3 rm=mix(vec3(.34,.31,.27),vec3(.42,.40,.36),h12(id+sd+17.));float ob=step(hp.y,.10+.35*h12(floor(vec2(hp.x*4.,id.x))+id.yx+sd))*step(.35,hp.z)*step(hp.z,.98);rm*=mix(1.,.40,ob);float cu=step(h12(id+sd+41.),.42)*step(fract(f.x*1.02+h12(id+sd+5.)*.5),.42);
   float k=1.-smoothstep(.12,.30,m);vec3 room=rm*sh1;vec3 lampy=room*(1.1+1.6*exp(-dot(hp-vec3(.5,.95,.55),hp-vec3(.5,.95,.55))*7.));em=mix(em,lc*l*mix(lampy,vec3(.62,.56,.48),cu)*1.75,k);gc=mix(gc,mix(room*.075,vec3(.30,.28,.25)*(t==2?.22:t==3||t==4?.55:1.),cu),k*(t==2?.45:1.));}
#endif
  alb=mix(alb,gc,win);emi+=win*em*ng*(1.5-.5*ng)*mix(t==2?.08:t==3||t==4?.40:1.,1.,smoothstep(.14,.62,ng))*(t==1?.80:t==0?.55:1.05)*(t==0?.5+1.*bl:mix(.35,1.75,bl*bl));
#ifndef LO
  if(inst&&t>=2&&t<=4){vec2 sq=vU/vec2(.21,.062);vec2 si=floor(sq);float sh=h12(si+sd*1.3);float on=step(.35,sh)*step(vU.y,.05+.062*(t==4?3.:1.6))*step(.05,vU.y);float lod=smoothstep(.6,2.,fwidth(sq.y));vec3 sc=hsv(h12(si+sd+9.),.62,1.);sc=mix(sc,vec3(1.,.72,.50),lod*.75);float bx=pulse(sq.x,.86,fwidth(sq.x)+1e-4)*pulse(sq.y,.74,fwidth(sq.y)+1e-4);/* close by, real sign boxes take over */float dsn=smoothstep(uDtN*.62,uDtN,length(uCam-vW));bx*=mix(.0,1.,dsn);float gl2=.35+.65*vn(sq*vec2(9.,5.)+sd);emi+=on*sc*bx*gl2*ng*(t==4?1.5:.8);alb=mix(alb,mix(vec3(dot(sc,LM)),sc,.55)*.28,on*bx*.6*(t==4?1.:.4));
   if(t==4&&vD.y>.6){float vs=dsn*step(abs(vU.x/ (abs(vK.w)>.5?vD.z:vD.x)-.08),.045)*step(.25,vU.y)*step(vU.y,.25+.5*vD.y*bl);emi+=vs*hsv(bl*3.7,.75,1.)*ng*1.3;}}
#endif
  if(t==2&&bl>.55&&vD.y>1.6){float cr=smoothstep(vD.y-.07,vD.y-.05,vU.y);emi+=cr*mix(vec3(.5,.75,1.),vec3(1.,.8,.55),h1(seed*5.))*ng*1.6;}
  jit=(vec2(h12(id+sd),h12(id+sd+5.))-.5)*(t==2?.008:.010)*(1.-smoothstep(.15,.6,m));}
 else if(t==12){float f=vK.w;float x=vU.x/vD.x;emi+=ng*vK.z*(f>.5?vec3(1.,.90,.72)*5.:f<-.5?vec3(1.,.05,.02)*4.:N.y>.5?(x>.6?vec3(1.,.86,.62)*1.1:x<.3?vec3(1.,.06,.02)*1.4:vec3(0)):vec3(0));if(N.y<.5&&abs(f)<.5){float gz=step(.52,vU.y/vD.y)*step(.10,x)*step(x,.90);alb=mix(alb*.8,vec3(.02),gz);}else if(N.y>.5){float gz=step(.60,x)*step(x,.74)+step(.12,x)*step(x,.22);alb=mix(alb,vec3(.02),gz);g=.05;win=.8;}}
#endif
#ifdef MK
 {float l=dot(alb,LM);float gn=smoothstep(1.15,1.6,alb.g/max(max(alb.r,alb.b),.002))*step(.6,N.y)*step(float(t),5.5);alb=mix(mix(vec3(l),alb,.84),(uS.x*vec3(.075,.108,.030)+uS.y*vec3(.050,.086,.024)+uS.z*vec3(.150,.118,.045)+uS.w*vec3(.155,.130,.080))*(.62+.5*vn(vW.xz*9.)+.35*fb(vW.xz*1.3)),gn);}
#endif
 if(uP.w>0.&&N.y>.3&&t!=12&&t!=15&&t!=18&&t!=36&&t!=37)alb=mix(alb,vec3(.62,.655,.71),uP.w*smoothstep(.3,.75,N.y)*(.70+.30*vn(vW.xz*5.)));
 float sh=shadowAt(vW,normalize(vN)*sign(dot(vN,V)))*cloudSh(vW.xz)*sun,sv=skyVis(vW,N);float hb=inst?vU.y:max(vW.y-.3,0.);if(!top)occ*=mix(.66,1.,smoothstep(0.,.42,hb));
 vec3 col=light(alb,N,vW,sh,sv*occ);vec3 bn=uSunC*max(uSun.y,0.)*.040*exp(-hb*.9)*(1.-abs(N.y));col+=alb*bn*sv;
 float rg=roadGlow(vW.xz);emi+=lin(vC)*warm*ng*(.02+1.35*rg)*exp(-hb*2.2)*(top?.25:1.);
 if(win>0.&&g>0.){vec3 n2=normalize(N+Tn*jit.x+vec3(0,jit.y*.6,0));vec3 R=reflect(-V,n2);float nv=max(dot(n2,V),0.),fr=g+(1.-g)*pow(1.-nv,5.)*.9;vec3 env;vec3 dn=mix(vec3(.17,.165,.16),vec3(.05),.35)*(irr(vec3(0,1,0))*.7+uSunC*max(uSun.y,0.)*.45)+warm*ng*uP.y*.05;if(R.y>-.02)env=envR(R,gls?.4:1.2,seed*7.);else env=dn;if(gls&&R.y<.05){float k=smoothstep(.05,-.10,R.y);vec3 F=normalize(vec3(R.x+jit.x*2.,.16+abs(R.y)*.9+jit.y*2.,R.z));float ht=clamp(vU.y/max(inst?vD.y:6.,1.),0.,1.);env=mix(env,textureLod(uEnv,vec2(atan(F.z,F.x)*.15915494+.5,sqrt(asin(F.y)/1.5707963)),1.).rgb*(.26+.62*ht),k*.80);}

#ifndef LO
  /* the block across the street, seen in the glass */
  if(gls){env=mix(env,vec3(dot(env,LM)),.22*(1.-ng));vec3 R2=normalize(R+vec3(Tn.x*jit.x,jit.y,Tn.z*jit.x)*3.);vec3 Q=vW+R2*(2.6/max(length(R2.xz),.25));float qx=dot(Q.xz,Tn.xz)+seed*31.,fq=fwidth(qx),c1=floor(qx/.62),f1=fract(qx/.62),nh=.35+2.3*h1(c1*1.37+seed*17.)*h1(c1*2.11+3.);float ma=smoothstep(-.03-fq,.03+fq,nh-Q.y)*smoothstep(.0,.03+fq,f1)*smoothstep(1.,.97-fq,f1);
   float wn=mix(pulse(Q.y/.052,.55,max(fwidth(Q.y)/.052,.02))*pulse(qx/.085,.7,max(fq/.085,.02)),.4,smoothstep(.02,.07,fq));vec3 bc=mix(vec3(.42,.40,.37),vec3(.26,.24,.23),h1(c1*3.3+seed))*mix(1.,.35,wn)*(irr(vec3(-N.x,.1,-N.z))*.85+uSunC*max(dot(vec3(-N.x,0.,-N.z),uSun),0.)*.20);bc+=wn*step(.55,h12(vec2(floor(qx/.085),floor(Q.y/.052))))*vec3(1.,.72,.40)*ng*uP.y*.9;env=mix(env,bc,ma*mix(.42,.72,ng));}
#endif
  float so=mix(1.,.50+.50*sv,gls?.45:.8);env*=so;gA*=1.-fr*win;col=mix(col,env*tint,fr*win);vec3 H=normalize(V+uSun);float nh=max(dot(n2,H),0.);col+=uSunC*tint*(ggx(nh,.045)*.10+ggx(nh,.16)*.03)*sh*fr*win*3.;}
 else{vec3 H=normalize(V+uSun);col+=uSunC*sh*pow(max(dot(N,H),0.),24.)*.035*max(dot(N,uSun),0.);}
 col+=emi;o=fin(col,vW);}`;
