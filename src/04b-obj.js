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
in vec3 vW,vN,vC;in vec2 vU;flat in vec4 vK;flat in vec4 vD;flat in vec3 vR;out vec4 o;
float pulse(float x,float d,float w){float a=x-.5*(1.-d)-w*.5,b=a+w;float A=floor(a)*d+min(fract(a),d),B=floor(b)*d+min(fract(b),d);return clamp((B-A)/w,0.,1.);}
vec3 hsv(float h,float s,float v){return v*mix(vec3(1),clamp(abs(fract(h+vec3(0,2./3.,1./3.))*6.-3.)-1.,0.,1.),s);}
#ifdef MK
`+GL_MK+`
#endif
void main(){if(uClip>.5&&vW.y<.01)discard;
 vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;int t=int(vK.x+.5);float ng=uP.x,seed=vK.y;vec3 alb=lin(vC),emi=vec3(0);float g=0.,win=0.;vec3 tint=vec3(1);vec2 jit=vec2(0);
 bool inst=vD.w>.5,top=inst&&vN.y>.5,gls=t==2||t==10;
 vec3 warm=vec3(1.,.58,.25);
#ifdef MK
 vec2 w=fwidth(vU)+1e-4;vec3 px=dFdx(vW),py=dFdy(vW);vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 Tn=(px*uy.y-py*ux.y)*sign(ux.x*uy.y-uy.x*ux.y);Tn/=max(length(Tn),1e-7);float par=vK.w,flo=0.;vec3 sec=lin(vR);
 if(t==20||t==21||t==22||t==10){vec2 q=vU,id=floor(q);float m=max(w.x,w.y),sd=floor(par*91.),fc=clamp(abs(dot(V,N))*1.25,0.,1.);
  if(t==22){float x=pulse(q.x,.56,w.x),y=pulse(q.y,.58,w.y);win=x*y;float rv=pulse(q.x,.66,w.x)*pulse(q.y,.70,w.y);alb*=.94+.10*h12(id+3.);alb*=mix(1.,.86,rv);vec3 gc=vec3(.014,.020,.026);float mu=pulse(q.x*2.,.93,w.x*2.);alb=mix(alb,mix(sec*.5,gc,mu),win);win*=mu;g=.22;alb*=.92+.08*pulse(q.y,.94,w.y);flo=.10;}
  else if(t==21){float duty=mix(.10,.74,fc),x=pulse(q.x,duty,w.x),y=pulse(q.y,.88,w.y);win=x*y;alb=mix(sec*mix(.92,1.,y),alb*.34,win);g=.36;gls=true;}
  else{float x=pulse(q.x,.92,w.x),y=pulse(q.y,.90,w.y),sp=pulse(q.y+.36,.26,w.y);win=x*y;vec3 gc=t==10?alb*vec3(.62,.55,.42):alb*.36;alb=mix(sec,mix(gc,alb*.62,sp*(t==10?.2:.75)),win);g=t==10?.60:.50;gls=true;}
  tint=t==10?vec3(1.30,.92,.40):mix(vec3(1),vC*1.7,.34);
  float hf=h12(id+sd),hc=h12(floor(id/vec2(5.,2.))+sd+7.),fl=h12(vec2(id.y,sd)),lf=min(uP.y*par*1.35,.72)*mix(1.,.35+1.3*fl,.6);float l=mix(step(1.-lf,hf)*(.20+.70*h12(id+sd+31.)),lf*(.16+1.7*hc*hc),smoothstep(.45,1.2,m));l=mix(l,lf*(.45+.9*hc),smoothstep(2.6,7.,m));float cw=mix(h12(floor(id/vec2(7.,1.))+sd+3.),.45,smoothstep(.6,1.6,m)*.7);
  emi+=win*l*(t==10?vec3(1.,.70,.34):mix(vec3(1.,.66,.34),vec3(.80,.89,1.),smoothstep(.50,.95,cw)))*ng*1.15;jit=(vec2(h12(id+sd),h12(id+sd+5.))-.5)*.030*(1.-smoothstep(.3,1.2,m));}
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
 else if(t==9){vec2 q=N.y>.62?vW.xz*mat2(.8,.6,-.6,.8)/vec2(.105,.075):vec2(vU.x/.105,vU.y/.052);q.x+=.5*mod(floor(q.y),2.);vec2 wq=N.y>.62?fwidth(vW.xz)/vec2(.105,.075):w/vec2(.105,.052);float ln=pulse(q.x,.955,wq.x)*pulse(q.y,.935,wq.y),fa=fd(wq);float k=mix(h12(floor(q)),.5,fa);alb*=mix(.72,1.,ln)*(.88+.22*k);jit=(vec2(k,h12(floor(q)+9.))-.5)*.10*(1.-fa);g=.40;win=1.;vec2 dq=fract(q)-.5;emi+=step(.74,k)*smoothstep(.30,.14,length(dq))*ng*vec3(.80,.90,1.)*1.0*(1.-fa)+alb*vec3(.60,.74,1.)*ng*(.16+.18*max(N.y,0.));}
 else if(t==11){bool wh=min(vC.r,min(vC.g,vC.b))>.79;vec3 c=wh?uLed:lin(vC);alb=mix(wh?alb:vec3(.30),alb,ng);emi+=c*ng*(wh?.62*(.35+.75*max(dot(N,V),0.)):2.2);}
 else if(t==13){alb=lin(vC)*mix(vec3(1),vec3(1.5,1.1,.6),uS.z*.8)*(.8+.4*vn(vW.xz*6.));}
 else if(t==15){vec2 n=texture(uNs,vW.xz/2.6+uP.z*.012).gb-.5;N=normalize(vec3(-n.x*.45,1.,-n.y*.45));alb*=.55;g=.16;win=1.;tint=vec3(.62,.74,.70);}
 else if(t==16){g=.4;win=1.;emi+=vec3(1.,.80,.52)*ng*.75;}
 else if(t==18){alb=vec3(.045);if(N.y>.5){float ln=max(1.-A(.012,abs(vU.y/max(par,.01)-.5),w.y*2.),0.);alb=mix(alb,vec3(.5,.36,.06),ln*.7);emi+=warm*ng*.20;}}
 emi+=alb*warm*ng*flo*(.70+.45*clamp(.35-N.y,0.,1.));
#else
 if(top&&t!=12){alb=lin(vR);vec2 e=min(vU,vD.xz-vU);float m=min(e.x,e.y),fw=fwidth(m)+1e-4;if(t<5){alb*=.86+.22*vn(vU*14.+seed*40.);alb=mix(alb,alb*1.35+.03,1.-smoothstep(.02-fw,.02+fw,m));alb*=mix(.72,1.,smoothstep(.02,.07,m));}}
 else if(t<=4){vec2 cell,duty;vec3 gc=vec3(.012,.018,.024);
  if(t==0){cell=vec2(.135,.088);duty=vec2(.48,.46);g=.10;}else if(t==1){cell=vec2(.108,.0535);duty=vec2(.84,.52);g=.14;}else if(t==2){cell=vec2(.082,.062);duty=vec2(.93,.90);g=.46;gc=alb*.55;}else if(t==3){cell=vec2(.095,.068);duty=vec2(.60,.62);g=.26;}else{cell=vec2(.125,.076);duty=vec2(.80,.58);g=.20;}
  bool blank=t==1&&abs(vK.w)>.5;vec2 q=vU/cell;vec2 w=fwidth(q)+1e-4;win=pulse(q.x,duty.x,w.x)*pulse(q.y,duty.y,w.y);
  if(t==1){float fx=abs(vU.x/vD.z-.5);if(blank){win=0.;alb=mix(alb,lin(vR),smoothstep(.20,.17,fx)*.85);}float tb=smoothstep(vD.y-.15,vD.y-.13,vU.y);alb=mix(alb,lin(vR),tb*.8);win*=1.-tb;alb*=.93+.07*pulse(q.y,.5,w.y);float v4=pulse(vU.x/.40,.93,w.x*.27);win*=v4;}
  if(t==2){win*=mix(1.,.86,1.-pulse(q.y/6.,.95,w.y/6.));alb=mix(alb*1.15,vec3(.26,.28,.29),.22);}
  float low=inst?smoothstep(.17,.13,vU.y):0.;if(t==4||t==2||t==3)win*=1.-low*.6;
  alb=mix(alb,gc,win);tint=t==2?mix(vec3(1),vC*1.7,.45):vec3(1);
  vec2 id=floor(q);float sd=seed*917.;float hf=h12(id+sd),hc=h12(floor(id/vec2(4.,3.))+sd+7.),m=max(w.x,w.y);float bl=h1(seed*77.7);
  float lf=uP.y*(t==0?.62:t==1?.86:t==4?.95:.90)*(.18+1.35*bl*bl+.35*h1(seed*13.));if(t==2||t==3){float fl=h12(vec2(id.y,sd));lf*=mix(1.,fl*2.,.6*(1.-smoothstep(.6,2.,m)));}
  if(!inst)lf*=.55;lf=min(lf,.60);float l=mix(step(1.-lf,hf)*(.14+.62*h12(id+sd+31.)),lf*(.12+2.5*hc*hc),smoothstep(.45,1.2,m));l=mix(l,lf*(.35+1.3*hc),smoothstep(2.6,7.,m));
  float cw=h12(id+sd+3.);cw=mix(cw,h1(seed*31.),smoothstep(.4,1.,m)*.7);vec3 lc=t==2||t==3?mix(vec3(1.,.66,.33),vec3(.78,.88,1.),smoothstep(.58,.95,cw)):mix(vec3(1.,.55,.22),vec3(1.,.80,.52),smoothstep(.25,.9,cw));
  emi+=win*l*lc*ng*(t==1?1.0:t==0?.80:1.20);
  #ifndef LO
  if(inst&&t>=2&&t<=4){vec2 sq=vU/vec2(.21,.062);vec2 si=floor(sq);float sh=h12(si+sd*1.3);float on=step(.35,sh)*step(vU.y,.05+.062*(t==4?3.:1.6))*step(.05,vU.y);float lod=smoothstep(.6,2.,fwidth(sq.y));vec3 sc=hsv(h12(si+sd+9.),.72,1.);sc=mix(sc,vec3(1.,.72,.50),lod*.75);float bx=pulse(sq.x,.86,fwidth(sq.x)+1e-4)*pulse(sq.y,.74,fwidth(sq.y)+1e-4);emi+=on*sc*bx*ng*(t==4?1.5:.8);alb=mix(alb,sc*.35,on*bx*.7*(t==4?1.:.4));
   if(t==4&&vD.y>.6){float vs=step(abs(vU.x/ (abs(vK.w)>.5?vD.z:vD.x)-.08),.045)*step(.25,vU.y)*step(vU.y,.25+.5*vD.y*bl);emi+=vs*hsv(bl*3.7,.75,1.)*ng*1.3;}}
#endif
  if(t==2&&bl>.55&&vD.y>1.6){float cr=smoothstep(vD.y-.07,vD.y-.05,vU.y);emi+=cr*mix(vec3(.5,.75,1.),vec3(1.,.8,.55),h1(seed*5.))*ng*1.6;}
  jit=(vec2(h12(id+sd),h12(id+sd+5.))-.5)*.035*(1.-smoothstep(.3,1.2,m));}
 else if(t==12){float f=vK.w;float x=vU.x/vD.x;emi+=ng*(f>.5?vec3(1.,.90,.72)*5.:f<-.5?vec3(1.,.05,.02)*4.:N.y>.5?(x>.6?vec3(1.,.86,.62)*1.1:x<.3?vec3(1.,.06,.02)*1.4:vec3(0)):vec3(0));if(N.y<.5&&abs(f)<.5)alb*=.5;}
#endif
 if(uP.w>0.&&N.y>.3&&t!=12&&t!=15&&t!=18&&t!=36&&t!=37)alb=mix(alb,vec3(.58,.62,.68),uP.w*smoothstep(.3,.75,N.y)*(.70+.30*vn(vW.xz*5.)));
 float sh=shadowAt(vW,N)*cloudSh(vW.xz);vec3 col=light(alb,N,vW,sh);
 float hb=inst?vU.y:max(vW.y-.3,0.);if(!top){float ao=mix(.62,1.,smoothstep(0.,.42,hb));col*=ao;}
 float rg=roadGlow(vW.xz);emi+=lin(vC)*warm*ng*(.05+1.5*rg)*exp(-hb*2.6)*(top?.35:1.);
 if(win>0.&&g>0.){vec3 n2=normalize(N+vec3(jit.x,jit.y*.6,jit.x));vec3 R=reflect(-V,n2);float fr=g+(1.-g)*pow(1.-max(dot(n2,V),0.),5.)*.85;vec3 env=R.y>0.?sky(R):mix(uHor*.62,uAmb*.42+uSunC*.13+uGnd*.6,clamp(-R.y*2.2,0.,1.));if(gls)env=mix(env,sky(normalize(vec3(R.x,abs(R.y)*.55+.04,R.z)))*mix(vec3(1.10,1.,.84),vec3(1),uP.x)*(.55+.75*fb0(inst?vec2(vU.x*.9+seed*60.,vU.y*.8):vec2(vW.x+vW.z,vW.y)*.8)),.72);env=mix(env*(.62+.5*fb0(R.xz/(abs(R.y)+.25)*1.3)),env,.45);col=mix(col,env*tint,fr*win);col+=uSunC*tint*pow(max(dot(R,uSun),0.),160.)*sh*fr*win*3.;}
 col+=emi;o=vec4(fogIt(col,vW),1.);}`;
