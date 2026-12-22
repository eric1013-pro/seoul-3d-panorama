/* ---------- palaces, gates, walls, hanok ---------- */
const PAVE=[.72,.68,.59],GRS=[.42,.53,.31],SAND=[.76,.70,.58];
/* pine with a flat, layered crown */
function pine(m,x,y,z,s){m.beam([x,y,z],[x+.02*s,y+.16*s,z+.01*s],.014*s,.014*s,[.34,.22,.16],T.WD);const g=[.17,.29,.17];m.ball(x+.03*s,y+.20*s,z,.085*s,.030*s,.07*s,g,T.LEAFROOF,8);m.ball(x-.04*s,y+.155*s,z+.03*s,.06*s,.024*s,.05*s,g,T.LEAFROOF,7);m.ball(x+.01*s,y+.25*s,z-.01*s,.055*s,.026*s,.05*s,g,T.LEAFROOF,7);}
function* marksPalace(m,G,h){const{glow,L,place}=h;
  yield;/* --- Gyeongbokgung --- */
  {const c=L(126.9769,37.5797),y=Math.max(.30,G.h(c[0],c[1]))+.035,A=(x,z,r)=>m.at(c[0]+x,y,c[1]+z,r||0,1);A(0,0);
    m.box(0,-.06,0,5.2,.065,8.6,SAND,T.PLAIN,SAND,T.PLAIN);
    for(const q of[[1.95,-1.0,1.1,5.6],[-1.95,-2.7,1.1,2.4],[1.9,2.9,1.25,2.2],[-1.9,2.7,1.2,2.4]])m.box(q[0],0,q[1],q[2],.010,q[3],GRS,T.LEAFROOF,GRS,T.LEAFROOF);
    /* outer walls */
    kwall(m,-2.6,4.3,-.66,4.3,.19,.055);kwall(m,.66,4.3,2.6,4.3,.19,.055);kwall(m,-2.6,-4.3,2.6,-4.3,.19,.055);kwall(m,-2.6,-4.3,-2.6,4.3,.19,.055);kwall(m,2.6,-4.3,2.6,4.3,.19,.055);
    /* the royal way */
    for(const q of[[4.0,3.42],[3.08,2.52],[2.18,1.10]])for(const s of[-1,0,1])m.box(s*.068,.005,(q[0]+q[1])/2,s?.062:.070,s?.008:.014,q[0]-q[1],STL,T.WD,[.80,.77,.69],T.PAV);
    /* five-colour banners of the royal guard along the way, guards in red and blue */
    m.det(()=>{const F=[[.72,.12,.10],[.12,.25,.62],[.92,.72,.14],[.90,.90,.86],[.10,.42,.26]];let k=0;for(const q of[[3.98,3.44],[3.06,2.54]])for(let z=q[0];z>=q[1];z-=.09,k++)for(const s of[-1,1]){const c=F[k%5];m.beam([s*.19,0,z],[s*.19,.165,z],.0035,.0035,[.36,.10,.06],T.WD);m.box(s*(.19+.020),.080,z,.036,.074,.0022,c,T.PLAIN);m.box(s*(.19+.020),.076,z,.038,.005,.003,F[(k+2)%5],T.PLAIN);m.box(s*.225,0,z,.010,.020,.009,k&1?[.60,.12,.10]:[.14,.22,.52],T.PLAIN);m.box(s*.225,.020,z,.008,.007,.008,[.10,.09,.09],T.PLAIN);}});
    m.flush(60);yield;
    /* Gwanghwamun: three vaults, brick battlement, two hipped roofs, stone forecourt with haetae */
    A(0,4.3);{const top=kfort(m,1.36,.33,.44,[[-.40,.17,.215],[0,.215,.262],[.40,.17,.215]]);const X=.665,Z=.205;yeojang(m,[[-X,Z],[X,Z],[X,-Z],[-X,-Z],[-X,Z]],top,.052);m.oy+=top-.004;khall(m,.98,.28,{two:true,k:'woo',nx:5,nz:2,wall:.125,base:.012,ov:.092,rh:.185,iw:.86,id:.72,plaster:true,jap:7,sign:1,doors:[1,1,0]});}
    A(0,4.3);m.box(0,-.05,.95,.62,.085,1.46,STN,T.ASH,PAVE,T.PAV);for(const s of[-1,1]){rail(m,[s*.305,.24],[s*.305,1.66],.035,.036);haetae(m,s*.52,.60,s*-.12,1.25);}m.box(0,.036,.95,.15,.006,1.46,STL,T.WD,STL,T.PAV);steps(m,0,0,1.68,.56,.035,.07,2);
    m.flush(60);yield;
    /* corner towers and side gates */
    for(const s of[-1,1]){A(s*2.6,4.3);const t=kfort(m,.32,.25,.32,[]);yeojang(m,[[-.15,.14],[.15,.14],[.15,-.14],[-.15,-.14],[-.15,.14]],t,.035,{p:.06});m.oy+=t-.004;khall(m,.19,.19,{nx:3,nz:3,wall:.10,base:.012,ov:.062,rh:.13,k:'pal',plaster:true,jap:3});A(s*2.6,.9,Math.PI/2);{const q=kfort(m,.5,.22,.24,[[0,.13,.165]]);m.oy+=q-.004;khall(m,.40,.16,{nx:3,nz:2,wall:.09,base:.01,ov:.06,rh:.11,k:'woo',plaster:true,jap:3});}}
    /* Heungnyemun, Geunjeongmun: storeyed gates on platforms */
    for(const q of[[3.25,.80,.30],[2.35,.80,.30]]){A(0,q[0]);terrace(m,0,q[1]+.22,q[2]+.20,.045,[.34,0,.34,0]);m.oy+=.045;khall(m,q[1],q[2],{two:true,k:'woo',nx:3,nz:2,wall:.135,base:.014,ov:.088,rh:.17,iw:.84,id:.72,plaster:true,jap:5,sign:.8,doors:[1,1,0]});}
    m.flush(60);yield;
    /* cloisters */
    const clo=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0);A((x0+x1)/2,(z0+z1)/2,Math.atan2(-(z1-z0),x1-x0));khall(m,l,.13,{k:'mat',lite:true,nx:Math.round(l/.095),nz:1,wall:.10,base:.022,ov:.050,rh:.082,nu:4,nv:3,doors:[0,1,0]});};
    clo(-1.05,3.25,-.44,3.25);clo(.44,3.25,1.05,3.25);clo(-1.05,2.35,-.44,2.35);clo(.44,2.35,1.05,2.35);clo(-1.05,-.28,-.24,-.28);clo(.24,-.28,1.05,-.28);
    for(const s of[-1,1]){clo(s*1.05,s>0?3.25:2.35,s*1.05,s>0?2.35:3.25);clo(s*1.05,s>0?2.35:-.28,s*1.05,s>0?-.28:2.35);A(s*1.05,.95,Math.PI/2);khall(m,.34,.20,{nx:3,nz:2,wall:.13,base:.026,ov:.06,rh:.11,k:'pal',lite:true});}
    /* Geumcheon canal with Yeongjegyo */
    A(0,2.80);m.box(0,-.01,0,2.0,.016,.10,[.10,.18,.20],T.PITCH,[.10,.18,.20],T.PITCH);for(const s of[-1,1])m.box(0,0,s*.058,2.0,.022,.016,STN,T.ASH,STL,T.WD);m.box(0,.018,0,.26,.018,.20,STL,T.WD,STL,T.PAV);rail(m,[-.125,.10],[-.125,-.10],.036,.030);rail(m,[.125,.10],[.125,-.10],.036,.030);
    m.flush(60);yield;
    /* Geunjeongjeon: two terraces, stone court, rank stones, braziers, throne hall */
    A(0,1.06);m.box(0,.001,0,1.94,.006,2.44,PAVE,T.PAV,PAVE,T.PAV);for(const s of[-1,1])for(let i=0;i<12;i++){const z=1.02-i*.082;m.box(s*.155,.006,z,.016,.030,.010,STL,T.WD);}
    A(0,.42);terrace(m,.004,1.50,1.10,.075,[.26,.18,.18,.18]);terrace(m,.079,1.24,.86,.075,[.24,.16,.16,.16]);for(const s of[-1,1]){m.cyl(s*.50,.154,.36,.018,.026,.045,10,[.30,.30,.26],T.WD);m.cyl(s*.50,.199,.36,.026,.022,.012,10,[.30,.30,.26],T.WD);}
    m.oy+=.154;khall(m,.98,.62,{two:true,nx:5,nz:5,wall:.205,base:.022,cr:.014,ov:.135,rh:.355,iw:.82,id:.76,up:.46,plaster:true,jap:9,sign:1.15,rw:.022,nu:20,nv:9});
    m.flush(70);yield;
    /* Sajeongjeon, Gangnyeongjeon, Gyotaejeon and their side halls */
    A(0,-.74);khall(m,.58,.34,{nx:5,nz:3,wall:.15,base:.05,ov:.09,rh:.21,plaster:true,jap:5,sign:.7});for(const s of[-1,1]){A(s*.62,-.74);khall(m,.40,.24,{nx:5,nz:2,wall:.12,base:.03,ov:.065,rh:.13});}
    A(0,-1.38);terrace(m,0,.92,.50,.045,[.30,0,.2,0],{norail:true});m.oy+=.045;khall(m,.82,.32,{nx:11,nz:3,wall:.14,base:.012,ov:.09,rh:.19,noridge:true,jap:5,sign:.7});for(const s of[-1,1]){A(s*.80,-1.30);khall(m,.34,.22,{nx:3,nz:2,wall:.12,base:.03,ov:.065,rh:.13});}
    A(0,-2.02);khall(m,.74,.30,{nx:9,nz:3,wall:.135,base:.04,ov:.088,rh:.18,noridge:true,jap:5,sign:.7});for(const s of[-1,1]){A(s*.56,-1.90,Math.PI/2);khall(m,.34,.18,{nx:5,nz:2,wall:.11,base:.03,ov:.06,rh:.11});}
    kwallRect(m,A,0,-1.36,1.98,1.92);
    /* Amisan terraces with hexagonal chimneys */
    A(0,-2.46);for(let i=0;i<4;i++)m.box(0,i*.022,-.05-i*.035,.9-i*.05,.024,.24-i*.05,STN,T.ASH,[.44,.52,.30],T.LEAFROOF);for(let i=0;i<4;i++){m.cyl(-.27+i*.18,.05,-.06,.024,.024,.085,6,[.68,.38,.27],T.BRK);m.cyl(-.27+i*.18,.135,-.06,.032,.010,.022,6,TILE,T.GWA);}
    m.flush(60);yield;
    /* Gyeonghoeru: 48 stone pillars over the pond */
    A(-1.79,.05);m.box(0,-.02,0,1.40,.030,1.62,STN,T.ASH,[.10,.17,.17],T.PITCH);for(const s of[-1,1]){m.box(s*.695,.0,0,.03,.022,1.62,STL,T.WD,STL,T.PAV);m.box(0,0,s*.805,1.40,.022,.03,STL,T.WD,STL,T.PAV);}
    m.box(.12,0,0,.98,.050,.80,STN,T.ASH,PAVE,T.PAV);rail(m,[-.36,.39],[.60,.39],.050,.032);rail(m,[-.36,-.39],[.60,-.39],.050,.032);rail(m,[-.36,-.39],[-.36,.39],.050,.032);
    for(const z of[-.25,0,.25]){m.box(.66,.034,z,.14,.018,.085,STL,T.WD,STL,T.PAV);rail(m,[.61,z-.04],[.72,z-.04],.052,.026);rail(m,[.61,z+.04],[.72,z+.04],.052,.026);}
    for(let i=0;i<8;i++)for(let j=0;j<6;j++){const x=.12-.38+i*.76/7,z=-.25+j*.1;i===0||j===0||i===7||j===5?m.box(x,.05,z,.023,.145,.023,STL,T.WD):m.cyl(x,.05,z,.012,.010,.145,7,STL,T.WD);}
    m.rel(.12,.195,0,0,()=>{m.box(0,0,0,.82,.020,.56,[.36,.14,.10],T.WD);for(const s of[-1,1])m.det(()=>{m.beam([-.40,.058,s*.265],[.40,.058,s*.265],.006,.006,REDW,T.WD);m.beam([s*.40,.058,-.265],[s*.40,.058,.265],.006,.006,REDW,T.WD);});m.fbox(0,.018,0,.44,.12,.26,4,1,3,W1,T.LAT);khall(m,.78,.52,{y:.018,nx:7,nz:5,wall:.128,base:0,open:true,ov:.125,rh:.30,plaster:true,jap:9,rw:.020,nu:18,nv:8,sign:.9});});
    for(const q of[[-.52,.5],[-.52,-.45]]){m.box(q[0],0,q[1],.22,.030,.26,STN,T.ASH,GRS,T.LEAFROOF);pine(m,q[0],.03,q[1]+.05,1.1);pine(m,q[0]+.03,.03,q[1]-.07,.9);}
    m.flush(60);yield;
    /* Hyangwonjeong on its round island, Chwihyanggyo */
    A(-.05,-3.28);m.cyl(0,-.02,0,.60,.60,.032,32,STL,T.ASH);m.cyl(0,-.01,0,.575,.575,.026,32,[.10,.17,.17],T.PITCH);m.cap(superE(.575,.575,2,32),.0165,[.10,.17,.17],T.PITCH);m.cyl(0,0,0,.20,.19,.045,20,STN,T.ASH);m.cap(superE(.19,.19,2,20),.0458,GRS,T.LEAFROOF);
    m.rel(0,.045,0,0,()=>{m.cyl(0,0,0,.125,.12,.022,6,STL,T.WD);const st=(y,r,H)=>{for(let i=0;i<6;i++){const a=i/6*6.28318+.5236+.5236,b=a+1.0472,P=t=>[Math.sin(t)*r,Math.cos(t)*r],p=P(a),q=P(b);m.cyl(p[0],y,p[1],.007,.0065,H,6,REDW,T.WD);m.S(null,1);m.fq([p[0]*.96,y,p[1]*.96],[q[0]*.96,y,q[1]*.96],[q[0]*.96,y+H,q[1]*.96],[p[0]*.96,y+H,p[1]*.96],1,1,W1,T.LAT);m.S(null,.5);m.fq([p[0]*1.03,y+H,p[1]*1.03],[q[0]*1.03,y+H,q[1]*1.03],[q[0]*1.25,y+H+.03,q[1]*1.25],[p[0]*1.25,y+H+.03,p[1]*1.25],3,1,W1,T.DAN);}return y+H+.03;};
      let y=st(.022,.090,.088);const r=kpoly(m,y,6,.090,.068,.062,{ri:.075,a0:.5236+.5236+.5236,plaster:true});y=st(r.top-.008,.074,.068);kpoly(m,y,6,.074,.066,.105,{a0:.5236+.5236+.5236,plaster:true});});
    {let pr=null;for(let i=0;i<=8;i++){const t=i/8,p=[0,.022+.055*Math.sin(t*Math.PI),-.18-t*.42];if(pr){m.beam(pr,p,.075,.012,PLAS,T.WD);m.det(()=>{for(const s of[-1,1]){m.beam([s*.035,pr[1]+.028,pr[2]],[s*.035,p[1]+.028,p[2]],.005,.005,PLAS,T.WD);m.box(s*.035,p[1],p[2],.006,.03,.006,PLAS,T.WD);}});}pr=p;}}
    /* Jibokjae, Geoncheonggung */
    A(-1.15,-3.72);khall(m,.40,.22,{nx:5,nz:3,wall:.13,base:.045,ov:.07,rh:.14,k:'mat',plaster:true});A(-1.52,-3.70);kpoly8(m,.10);A(-.78,-3.72);khall(m,.24,.18,{nx:3,nz:2,wall:.115,base:.03,ov:.06,rh:.11});A(.85,-3.78);khall(m,.52,.2,{nx:7,nz:2,wall:.12,base:.03,ov:.065,rh:.12});A(.70,-3.42,Math.PI/2);khall(m,.34,.17,{nx:5,nz:2,wall:.11,base:.03,ov:.06,rh:.11});
    m.flush(60);yield;
    /* National Folk Museum: pagoda on a stepped stone base */
    A(1.78,-3.35);m.box(0,0,0,1.10,.11,.86,STN,T.ASH,PAVE,T.PAV);rail(m,[-.54,.42],[-.19,.42],.11,.034);rail(m,[.19,.42],[.54,.42],.11,.034);rail(m,[-.54,-.42],[-.54,.42],.11,.034);rail(m,[.54,-.42],[.54,.42],.11,.034);m.box(0,.11,-.06,.72,.10,.58,STN,T.ASH,PAVE,T.PAV);rail(m,[-.35,.225],[-.12,.225],.21,.030);rail(m,[.12,.225],[.35,.225],.21,.030);steps(m,0,0,.43,.32,.11,.16,7);steps(m,0,.11,.23,.20,.10,.13,6);
    m.rel(0,.21,-.06,0,()=>{let y=0;const N=5;for(let i=0;i<N;i++){const s=.19-.026*i,H=.095-.006*i;const u=kbody(m,y,s*2,s*2,H,i<2?5:3,i<2?5:3,{ov:.09,lite:i>2,cr:.008,nb:i<2?2:3});const last=i===N-1,r=kpoly(m,u,4,s*1.4142,.13,last?.15:.075,{ri:last?0:(s-.026)*1.4142*.96,a0:0,plaster:true,nu:10});y=r.top-.012;}m.cyl(0,y+.05,0,.010,.003,.16,8,[.70,.56,.28],T.WD);for(let i=0;i<5;i++)m.cyl(0,y+.07+i*.02,0,.020-.002*i,.020-.002*i,.005,10,[.70,.56,.28],T.WD);});
    for(const s of[-1,1]){A(1.78+s*.36,-3.02,0);m.oy+=.11;khall(m,.26,.16,{nx:3,nz:2,wall:.09,base:.02,ov:.055,rh:.10,k:'mat',lite:true});}
    m.flush(60);yield;
    /* eastern and western quarters: aligned courtyards */
    const r=mkRng(5),done=[];const put=(x,z,w,d,rot,o)=>{const a=rot?d:w,b=rot?w:d;for(const q of done)if(Math.abs(q[0]-x)<(q[2]+a)/2+.09&&Math.abs(q[1]-z)<(q[3]+b)/2+.09)return;done.push([x,z,a,b]);A(x,z,rot?Math.PI/2:0);khall(m,w,d,Object.assign({wall:.105,base:.028,ov:.058,lite:true},o));};
    for(const c0 of[[1.62,.35],[2.12,.35],[1.62,-.62],[2.12,-.62],[1.62,-1.58],[2.12,-1.58],[1.62,1.35],[2.12,1.35],[-1.62,2.75],[-2.1,2.75],[-1.62,1.65],[-2.1,1.65],[-1.62,-1.35],[-2.1,-1.35],[-1.62,-2.2],[-2.1,-2.2],[1.7,2.45]]){const w=.30+r()*.08;put(c0[0],c0[1],w,.17,0,{k:r()<.6?'pal':'mat',rh:.115});put(c0[0],c0[1]+.36,w*.95,.13,0,{k:'mat',rh:.082});if(r()<.75)put(c0[0]-.22,c0[1]+.18,.22,.12,1,{k:'mat',rh:.080});if(r()<.6)put(c0[0]+.22,c0[1]+.18,.22,.12,1,{k:'mat',rh:.080});}
    const free=(x,z)=>{for(const q of done)if(Math.abs(q[0]-x)<q[2]/2+.13&&Math.abs(q[1]-z)<q[3]/2+.13)return false;return true;};
    for(let i=0;i<260;i++){const s=r()<.5?-1:1,x=s*(1.22+r()*1.28),z=-4.05+r()*8.0;if(x<-1.0&&z>-.95&&z<1.05)continue;if(x>1.1&&z<-2.72)continue;if(!free(x,z))continue;if(z<-3&&x<0&&x>-1.75)continue;G.extra.push(c[0]+x,y,c[1]+z,.17+r()*.13,r(),r()<.28?1:0);}
    for(let i=0;i<46;i++){const x=(r()-.5)*2.2,z=-2.75-r()*1.35;if(Math.hypot(x+.05,z+3.28)<.74||z<-3.55||Math.abs(x-.7)<.2)continue;G.extra.push(c[0]+x,y,c[1]+z,.18+r()*.12,r(),0);}
    for(let i=0;i<34;i++){glow(c[0]-2.6+5.2*(i%17)/16,y+.1,c[1]+(i<17?4.40:-4.40),.10,1,.68,.34,0);}
    m.flush(56);yield;
    /* Blue House */
    const b=L(126.9748,37.5868),by=G.h(b[0],b[1]),BO={col:TILEB,plaster:true,ccol:[.86,.84,.78]};m.at(b[0],by,b[1],0,1);m.box(0,-.2,.3,2.9,.21,2.2,[.40,.54,.30],T.LEAFROOF,[.40,.54,.30],T.LEAFROOF);m.cap(superE(.62,.36,2,36).map(p=>[p[0],p[1]+.95]),.014,[.46,.60,.32],T.LEAFROOF);
    {const E=superE(.70,.44,2,40),I=superE(.62,.36,2,40);m.loft([E.map(p=>[p[0],.016,p[1]+.95]),I.map(p=>[p[0],.016,p[1]+.95])],[.55,.54,.52],T.PAV);}
    m.box(0,.01,.45,.95,.006,.22,[.62,.60,.56],T.PAV,[.62,.60,.56],T.PAV);
    m.rel(0,.01,-.05,0,()=>{terrace(m,0,1.02,.62,.05,[.34,0,0,0],{norail:true});m.S([.84,.82,.76],.7);m.fbox(0,.05,0,.80,.17,.40,9,2,5,[.86,.84,.78],T.PUN);for(let i=0;i<=9;i++)m.cyl(-.42+i*.0933,.05,.245,.011,.010,.17,8,[.88,.86,.80],T.WD);khallRoof2(m,.90,.50,.22,BO);});
    for(const s of[-1,1])m.rel(s*.86,.01,.12,0,()=>{kbase(m,0,.50,.46,.04);m.S([.84,.82,.76],.7);m.fbox(0,.04,0,.36,.12,.30,4,1,4,[.86,.84,.78],T.PUN);for(let i=0;i<=5;i++)m.cyl(-.20+i*.08,.04,.18,.009,.008,.12,7,[.88,.86,.80],T.WD);const u=.16;m.S(null,.5);m.fq([-.21,u,.195],[.21,u,.195],[.24,u+.035,.22],[-.24,u+.035,.22],15,1,W1,T.DAN);m.fq([.21,u,.195],[.21,u,-.195],[.24,u+.035,-.22],[.24,u+.035,.22],13,1,W1,T.DAN);m.fq([-.21,u,-.195],[-.21,u,.195],[-.24,u+.035,.22],[-.24,u+.035,-.22],13,1,W1,T.DAN);kroof(m,u+.035,.42,.38,.17,{ov:.085,in:.035,col:TILEB,plaster:true,jap:5});m.box(-s*.36,.04,-.10,.26,.10,.20,[.86,.84,.78],T.MRB);});
    for(const q of[[-.95,1.05],[.95,1.05]])for(let i=0;i<5;i++)pine(m,q[0]+(i%2)*.18-.09,.01,q[1]-.3+i*.17,1.0+.2*(i%3));
    m.flush(60);yield;}
  yield;/* --- Changdeokgung, Jongmyo --- */
  {const q=L(126.9915,37.5795),r=mkRng(17),at=(x,z,rot)=>{const X=q[0]+x,Z=q[1]+z;m.at(X,G.h(X,Z)+.01,Z,rot||0,1);G.clear.push([X,Z,.5]);};
    at(-.7,2.95);terrace(m,0,.92,.44,.04,[.3,0,.3,0],{norail:true});m.oy+=.04;khall(m,.70,.26,{two:true,k:'woo',nx:5,nz:2,wall:.12,base:.012,ov:.085,rh:.16,iw:.85,id:.72,plaster:true,jap:5,sign:.8});
    at(-.15,1.35);m.box(0,-.05,.36,1.16,.055,1.60,PAVE,T.PAV,PAVE,T.PAV);terrace(m,.004,1.04,.76,.055,[.22,.14,0,.14],{});terrace(m,.059,.86,.60,.055,[.2,.12,0,.12],{});m.oy+=.114;khall(m,.68,.44,{two:true,nx:5,nz:4,wall:.165,base:.018,ov:.115,rh:.27,iw:.82,id:.76,up:.48,plaster:true,jap:7,sign:.9,nu:18,nv:8});
    const cl=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0);at((x0+x1)/2,(z0+z1)/2,Math.atan2(-(z1-z0),x1-x0));khall(m,l,.12,{k:'mat',lite:true,nx:Math.round(l/.095),nz:1,wall:.09,base:.02,ov:.046,rh:.076,nu:4,nv:3,doors:[0,1,0]});};
    cl(.49,2.45,.49,1.0);cl(-.79,1.0,-.79,2.45);cl(-.79,2.45,-.38,2.45);cl(.08,2.45,.49,2.45);at(-.15,2.45);khall(m,.42,.20,{nx:3,nz:2,wall:.12,base:.02,ov:.07,rh:.13,plaster:true,jap:3});
    for(const p of[[.95,1.15,.5,.24],[.98,.55,.42,.2],[.35,.45,.5,.22],[-.35,.35,.44,.2],[-1.2,1.3,.34,.17],[-1.2,.7,.38,.18],[1.0,1.8,.36,.17],[1.5,.9,.34,.17],[.2,-.4,.40,.18]]){at(p[0],p[1]);khall(m,p[2],p[3],{wall:.115,base:.03,ov:.064,rh:.125,k:r()<.7?'pal':'mat'});}
    /* the rear garden pond: Juhamnu, Buyongjeong */
    at(-.3,-1.35);m.box(0,-.03,0,.62,.045,.62,STN,T.ASH,[.10,.18,.16],T.PITCH);m.cyl(0,.0,0,.10,.10,.03,14,STN,T.ASH);pine(m,0,.03,0,1);m.rel(0,.012,.34,0,()=>khall(m,.17,.13,{nx:3,nz:2,wall:.085,base:.01,ov:.05,rh:.085,k:'pal',lite:true}));m.rel(0,.05,-.60,0,()=>{kbase(m,-.06,.62,.32,.10);m.rel(0,.04,0,0,()=>khall(m,.44,.20,{two:true,nx:5,nz:3,wall:.095,base:.012,ov:.066,rh:.13,iw:.86,id:.80,up:.8,plaster:true}));});
    m.flush(52);yield;
    /* Jeongjeon: nineteen spirit chambers under one long roof */
    const j=L(126.994,37.5745);m.at(j[0],G.h(j[0],j[1])+.005,j[1],0,1);G.clear.push([j[0],j[1],1.35]);m.box(0,-.02,.42,2.30,.030,1.42,PAVE,T.PAV,PAVE,T.PAV);kbase(m,.01,2.08,1.02,.065);steps(m,0,.01,.515,.18,.065,.10,4);for(const s of[-1,1])steps(m,s*.62,.01,.515,.12,.065,.10,4);m.box(0,.075,.05,2.0,.045,.74,STN,T.ASH,PAVE,T.PAV);for(const s of[-1,0,1])steps(m,s*.62,.075,.425,.12,.045,.06,3);
    m.rel(0,.12,-.10,0,()=>{khall(m,1.72,.28,{k:'mat',nx:19,nz:3,wall:.135,base:.014,ov:.085,rh:.20,plaster:true,nu:16,rw:.020,nb:2});for(const s of[-1,1])m.rel(s*.945,-.01,.17,Math.PI/2,()=>khall(m,.46,.15,{k:'mat',nx:5,nz:1,wall:.105,base:.012,ov:.056,rh:.10,nb:2}));});
    for(const w of[[-1.18,1.12,1.18,1.12],[-1.18,-.36,-1.18,1.12],[1.18,-.36,1.18,1.12],[-1.18,-.36,1.18,-.36]])kwall(m,w[0],w[1],w[2],w[3],.10,.04);m.rel(0,0,1.12,0,()=>khall(m,.24,.12,{nx:3,nz:2,wall:.10,base:.02,ov:.056,rh:.10,k:'mat'}));m.flush(52);}
  yield;/* --- Gwanghwamun square: Admiral Yi, King Sejong --- */
  {const s=L(126.9769,37.5710);m.at(s[0]-.02,G.h(s[0],s[1])+.03,s[1],0,1);const BZ=[.33,.31,.24],GD=[.66,.50,.24];m.box(0,-.02,0,.62,.03,3.0,[.78,.76,.71],T.PAV,[.78,.76,.71],T.PAV);
    m.rel(0,.01,1.0,0,()=>{m.box(0,0,0,.26,.012,.26,STL,T.MRB,STL,T.PAV);m.box(0,.012,0,.17,.05,.15,STN,T.MRB);m.box(0,.062,0,.125,.17,.105,STN,T.MRB);m.box(0,.232,0,.145,.012,.125,STL,T.WD);
      /* turtle ship at the foot */m.ball(0,.036,.145,.030,.024,.062,BZ,T.WD,12);m.beam([0,.045,.19],[0,.075,.225],.014,.016,BZ,T.WD);m.det(()=>{for(let i=0;i<6;i++)for(const q of[-1,1])m.beam([q*.026,.030,.10+i*.017],[q*.058,.016,.10+i*.017],.003,.003,BZ,T.WD);m.box(0,.045,.13,.003,.05,.003,BZ,T.WD);m.quad([0,.066,.13],[0,.066,.165],[0,.094,.165],[0,.094,.13],BZ,T.WD);});
      m.cyl(0,.244,0,.032,.022,.075,12,BZ,T.WD);m.cyl(0,.312,0,.024,.029,.050,12,BZ,T.WD);m.ball(0,.360,0,.036,.012,.020,BZ,T.WD,10);m.ball(0,.385,0,.013,.016,.014,BZ,T.WD,10);m.cyl(0,.392,0,.019,.004,.022,10,BZ,T.WD);for(const q of[-1,1])m.beam([q*.031,.355,0],[q*.038,.295,.016],.011,.012,BZ,T.WD);m.beam([.042,.245,.020],[.036,.330,.020],.005,.006,BZ,T.WD);m.quad([-.026,.355,-.014],[.026,.355,-.014],[.038,.250,-.034],[-.038,.250,-.034],BZ,T.WD);});
    m.rel(0,.01,-.45,0,()=>{m.box(0,0,0,.36,.02,.32,STL,T.MRB,STL,T.PAV);m.box(0,.02,0,.24,.055,.20,STN,T.MRB);m.box(0,.075,0,.215,.020,.18,STL,T.WD);m.box(0,.095,-.030,.105,.115,.040,GD,T.WD);m.box(0,.095,.010,.100,.050,.075,GD,T.WD);m.ball(0,.170,-.002,.040,.050,.032,GD,T.WD,12);m.ball(0,.150,.030,.044,.020,.040,GD,T.WD,12);m.ball(0,.228,.004,.016,.019,.017,GD,T.WD,10);m.cyl(0,.240,0,.017,.013,.020,8,GD,T.WD);m.beam([.036,.185,0],[.052,.170,.050],.014,.014,GD,T.WD);m.beam([-.036,.185,0],[-.046,.160,.042],.014,.014,GD,T.WD);});
    for(let i=0;i<9;i++)for(const q of[-1,1])glow(m.ox+q*.26,m.oy+.06,m.oz-1.3+i*.32,.07,1,.82,.6,0);m.flush(44);}
  yield;/* --- Sungnyemun, Heunginjimun --- */
  for(const g of[[126.9753,37.56,0],[127.0095,37.5711,Math.PI/2]]){const p=place(g[0],g[1],g[2],1.15),HI=g[2]>0;m.box(0,-.05,HI?.12:0,1.76,.06,HI?1.5:1.5,[.46,.55,.34],T.LEAFROOF,[.46,.55,.34],T.LEAFROOF);m.box(0,.004,0,.42,.010,1.44,PAVE,T.PAV,PAVE,T.PAV);
    const top=kfort(m,1.02,.34,.46,[[0,.20,.27]],{bt:.035});const X=.495,Z=.195;yeojang(m,[[-X,Z],[X,Z],[X,-Z],[-X,-Z],[-X,Z]],top,.050,{p:.085});
    for(const s of[-1,1]){/* stubs of the old city wall */m.box(s*.66,0,0,.30,.23,.16,STN,T.ASH,STN,T.PAV);yeojang(m,[[s*.52,.07],[s*.80,.07]],.23,.045,{p:.08});}
    if(HI){/* half-moon outer wall */const P=[];for(let i=0;i<=20;i++){const a=(.02+i/20*.80)*Math.PI;P.push([Math.cos(a)*.52,.23+Math.sin(a)*.46]);}for(let i=0;i<20;i++){const a=P[i],b=P[i+1],r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),l=Math.hypot(b[0]-a[0],b[1]-a[1]);m.rel((a[0]+b[0])/2,0,(a[1]+b[1])/2,r,()=>m.box(0,0,0,l+.012,.24,.085,STN,T.ASH,STN,T.PAV));}const off=(k)=>P.map(q=>{const d=[q[0]/.52,(q[1]-.23)/.46],l=Math.hypot(...d);return[q[0]+d[0]/l*k,q[1]+d[1]/l*k];});yeojang(m,off(.030),.24,.045,{p:.075});yeojang(m,off(-.032),.24,.022,{p:.075});}
    m.oy+=(top-.004)*1.15;khall(m,.78,.29,{two:true,k:'woo',nx:5,nz:2,wall:.13,base:.012,ov:.102,rh:.20,iw:HI?.93:.86,id:HI?.88:.74,up:HI?.66:.54,plaster:true,jap:HI?9:9,sign:1,doors:[1,1,1],nu:18});
    for(let i=0;i<4;i++)glow(p[0]+(HI?[.36,.36,-.36,-.36][i]:[-.5,.5,-.5,.5][i]),p[1]+.12,p[2]+(HI?[-.5,.5,-.5,.5][i]:[.36,.36,-.36,-.36][i]),.16,1,.70,.36,0);m.flush(50);}
  /* the flag on Baegundae, the highest point of Bukhansan */
  {const c=LL(126.9778,37.6588);let bx=c[0],bz=c[1],by=-1;for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){const x=c[0]+i*.24,z=c[1]+j*.24,h=G.h(x,z);if(h>by){by=h;bx=x;bz=z;}}m.at(bx,by-.05,bz,.35,1);m.cyl(0,0,0,.014,.010,.92,6,[.80,.82,.83],T.WD);const f=(x,y,z,n)=>{m.quad([x,y,z],[x+.44,y+.02,z],[x+.44,y+.31,z],[x,y+.29,z],[.95,.95,.94],T.PLAIN);};f(.012,.60,.004);f(.012,.60,-.004);for(const s of[1,-1])for(let k=0;k<12;k++){const a=k/12*6.283+.35,b=(k+1)/12*6.283+.35,C=[.235,.755,s*.006],P=t=>[C[0]+Math.cos(t)*.078,C[1]+Math.sin(t)*.078,C[2]];const T1=s>0?[C,P(a),P(b),P(b)]:[C,P(b),P(a),P(a)];m.quad(...T1,k<6?[.80,.10,.12]:[.05,.20,.55],T.PLAIN);}for(const q of[[.075,.86],[.395,.86],[.075,.65],[.395,.65]])for(const s of[1,-1])m.box(q[0],q[1],s*.005,.050,.034,.002,[.08,.08,.08],T.PLAIN);m.flush(70);}
  yield;/* --- Hanyangdoseong: the old city wall over the ridgelines --- */
  {const W=[[126.9738,37.5592],[126.978,37.5555],[126.9825,37.5535],[126.9868,37.5521],[126.9915,37.5510],[126.9965,37.5528],[127.0015,37.5545]],W2=[[127.0095,37.5723],[127.0083,37.5785],[127.0068,37.584],[127.0025,37.5885],[126.9955,37.593],[126.988,37.5958],[126.981,37.5955],[126.9735,37.5938],[126.9672,37.5925],[126.9618,37.5895],[126.9583,37.5848],[126.9608,37.5795],[126.9633,37.5752]];
    for(const w of[W,W2]){const P=w.map(q=>LL(q[0],q[1])),o=[];for(let i=0;i<P.length-1;i++){const n=Math.ceil(Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1])/.42);for(let k=0;k<n;k++)o.push([lerp(P[i][0],P[i+1][0],k/n),lerp(P[i][1],P[i+1][1],k/n)]);}m.at(0,0,0,0,1);let u=0;
      for(let i=0;i<o.length-1;i++){if(!(i&31))yield;const a=o[i],b=o[i+1],ya=G.h(a[0],a[1]),yb=G.h(b[0],b[1]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,t=.052;for(const s of[-1,1])m.quad([a[0]+nx*t*s*1.25,ya-.16,a[1]+nz*t*s*1.25],[b[0]+nx*t*s*1.25,yb-.16,b[1]+nz*t*s*1.25],[b[0]+nx*t*s,yb+.34,b[1]+nz*t*s],[a[0]+nx*t*s,ya+.34,a[1]+nz*t*s],[.74,.69,.59],T.ASH,[u,-.16,u+l,-.16,u+l,.34,u,.34]);
        m.quad([a[0]+nx*t,ya+.34,a[1]+nz*t],[b[0]+nx*t,yb+.34,b[1]+nz*t],[b[0]-nx*t,yb+.34,b[1]-nz*t],[a[0]-nx*t,ya+.34,a[1]-nz*t],[.62,.58,.50],T.PAV);
        const r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),n=4;for(let k=0;k<n;k++){const f=(k+.5)/n,x=lerp(a[0],b[0],f)+nx*t*.75,z=lerp(a[1],b[1],f)+nz*t*.75,Y=lerp(ya,yb,f)+.33;m.rel(x,Y,z,r,()=>{m.box(0,0,0,l/n-.014,.075,.026,[.70,.64,.55],T.ASH,TILE,T.PLAIN);});}
        if(i%2===0)glow((a[0]+b[0])/2+.1,(ya+yb)/2+.46,(a[1]+b[1])/2+.1,.2,1,.64,.28,0);u+=l;}m.flush(40);}}
  yield;/* --- hanok quarter --- */
  {const r=mkRng(31);let n=0;for(const h of G.hanok){if(!(++n&7))yield;m.at(h[0],h[1]-.03,h[2],h[3],1);const w=h[4]*.80,d=h[5]*.62;m.box(0,0,0,w+.05,.030,d+.05,STN,T.ASH,STN,T.PAV);khall(m,w,d,{y:.03,base:0,lite:true,nx:4,nz:2,wall:.082,bh:.018,ov:.045,rh:.088,k:'pal',nu:6,nv:3,ccol:[.42,.27,.18],nohip:true,doors:[1,0,0],noridge:false});
      if(h[4]>.52)m.rel(-w*.38,0,d*.5+.075,Math.PI/2,()=>khall(m,.16,d*.62,{y:.03,base:0,lite:true,nx:2,nz:1,wall:.072,bh:.014,ov:.036,rh:.066,k:'mat',nu:4,nv:2,ccol:[.42,.27,.18],nohip:true,doors:[0,1,0]}));if(r()<.5)m.box(w*.18,0,d*.5+.15,w*.62,.055,.018,[.76,.71,.62],T.BRK,TILE,T.PLAIN);}m.flush(30);}
}
/* walled compound around the royal residences */
function kwallRect(m,A,x,z,w,d){A(x,z);const a=w/2,b=d/2;for(const s of[-1,1]){kwall(m,s*a,-b,s*a,b,.085,.034);kwall(m,-a,s*b,-.2,s*b,.085,.034);kwall(m,.2,s*b,a,s*b,.085,.034);}}
/* octagonal two-storey pavilion (Parujeong) */
function kpoly8(m,r){m.cyl(0,0,0,r*1.25,r*1.2,.03,8,STN,T.ASH);let y=.03;for(const k of[1,.84]){for(let i=0;i<8;i++){const a=(i+.5)/8*6.28318,b=(i+1.5)/8*6.28318,p=[Math.sin(a)*r*k,Math.cos(a)*r*k],q=[Math.sin(b)*r*k,Math.cos(b)*r*k];m.cyl(p[0],y,p[1],.006,.006,.085,6,REDW,T.WD);m.S(null,1);m.fq([p[0],y,p[1]],[q[0],y,q[1]],[q[0],y+.085,q[1]],[p[0],y+.085,p[1]],1,1,W1,T.LAT);m.S(null,.5);m.fq([p[0],y+.085,p[1]],[q[0],y+.085,q[1]],[q[0]*1.2,y+.11,q[1]*1.2],[p[0]*1.2,y+.11,p[1]*1.2],3,1,W1,T.DAN);}y=kpoly(m,y+.11,8,r*k,.055,k===1?.045:.10,{ri:k===1?r*.84:0,a0:.3927+.3927,nu:4}).top-.006;}}
/* the two blue roofs of the main Blue House building, on a masonry body */
function khallRoof2(m,w,d,yb,o){const band=(y,W,D,e,h)=>{m.S(null,.5);const a=W/2,b=D/2;m.fq([-a,y,b],[a,y,b],[a+e,y+h,b+e],[-a-e,y+h,b+e],W/.030,1,W1,T.DAN);m.fq([a,y,-b],[-a,y,-b],[-a-e,y+h,-b-e],[a+e,y+h,-b-e],W/.030,1,W1,T.DAN);m.fq([a,y,b],[a,y,-b],[a+e,y+h,-b-e],[a+e,y+h,b+e],D/.030,1,W1,T.DAN);m.fq([-a,y,-b],[-a,y,b],[-a-e,y+h,b+e],[-a-e,y+h,-b-e],D/.030,1,W1,T.DAN);return y+h;};
  const iw=w*.78,id=d*.72,r=kroof(m,band(yb,w,d,.034,.038),w,d,.105,{k:'ski',ov:.10,in:.034,iw,id,col:o.col,plaster:true,jap:5,nu:18});let y=r.top-.01;m.S([.84,.82,.76],.8);m.fbox(0,y,0,iw,.10,id,9,1,5,[.86,.84,.78],T.PUN);kroof(m,band(y+.10,iw,id,.034,.038),iw,id,.25,{ov:.105,in:.034,col:o.col,plaster:true,jap:9,rw:.020,nu:18,nv:8});}
