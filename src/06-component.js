/* ---------- places: camera target, distance, heading, pitch, label height, the hour that suits them best ---------- */
const PLACES=[
  {name:'서울 전경',v:[57.3,3,14.4,92,1.26,.155],h:18.8,text:'605 km² 도시를 한강이 W자로 굽이치며 강북과 강남으로 나눈다.'},
  {name:'경복궁',at:[126.977,37.5797],v:[0,.5,.6,12.5,.30,.31],h:16.8,y:1.5,text:'1395년 태조가 세운 조선의 법궁. 광화문에서 근정전까지 한 축으로 놓이고 뒤로 북악산이 선다.'},
  {name:'N서울타워',at:[126.9882,37.5512],v:[0,6.2,0,19,.55,.12],h:18.4,y:6.6,text:'남산 꼭대기에 선 높이 236.7 m의 탑. 1980년 일반에 문을 열었고, 능선을 따라 한양도성이 지난다.'},
  {name:'동대문디자인플라자',at:[127.0095,37.5665],v:[0,.4,0,11,2.7,.30],h:20.2,y:1.1,text:'자하 하디드가 설계한 은빛 곡면. 알루미늄 패널 4만 5,133장이 건물을 덮는다.'},
  {name:'여의도',at:[126.9290,37.5245],v:[-5.6,1.4,-4,26,-.88,.22],h:18.7,y:7.4,text:'파크원과 IFC가 솟은 금융가. 청록색 돔이 국회의사당, 붉은 아치 다리가 서강대교다.'},
  {name:'반포대교',at:[126.996,37.5140],v:[-.6,1.3,.6,15.5,-1.22,.12],h:19.6,y:1.6,text:'다리 양옆으로 물을 뿜는 달빛무지개분수. 남단에는 세빛섬이 떠 있다.'},
  {name:'강남·테헤란로',at:[127.0437,37.5035],v:[-8.6,2.7,3.7,24,-1.3,.21],h:19.4,y:4.8,text:'강남역에서 삼성교까지 약 4 km 이어지는 오피스 거리.'},
  {name:'잠실종합운동장',at:[127.0755,37.5140],v:[0,.4,0,17,-.5,.33],h:17.6,y:1.5,text:'1988년 서울올림픽 주경기장. 김수근이 조선백자의 곡선을 본떠 설계했다.'},
  {name:'롯데월드타워',at:[127.1022,37.51245],v:[-.6,4.8,0,30,.75,.13],h:18.9,y:12.2,text:'지상 123층, 555 m. 2017년에 문을 연 한국에서 가장 높은 건물이다.'},
  {name:'서울월드컵경기장',at:[126.897,37.568],v:[0,.7,0,13,.4,.27],h:17.2,y:1.8,text:'방패연을 닮은 지붕. 2002년 한일 월드컵 개막전이 여기서 열렸다.'},
  {name:'북한산',at:[126.978,37.659],v:[2,6.5,16,52,.35,.22],h:17.4,y:14.6,text:'도시 북쪽을 막아선 화강암 산. 가장 높은 백운대가 836 m다.'}
];
const viewOf=p=>{const c=p.at?LL(p.at[0],p.at[1]):[0,0],v=p.v;return{x:c[0]+v[0],y:v[1],z:c[1]+v[2],d:v[3],yaw:v[4],pit:v[5]};};
/* the tour: place, start and end of the camera move, hour, season, weather */
const TOUR=[
  {i:0,a:[57.3,3,14.4,104,1.34,.17],b:[50,3,10,84,1.16,.14],h:18.75,h2:18.95,T:10},
  {i:8,a:[-.6,4.6,0,33,.98,.11],b:[-.6,5.8,0,25,.62,.15],h:19.0},
  {i:1,a:[0,.6,2.6,9.5,.10,.17],b:[0,.6,.8,9.5,.34,.24],h:16.6,s:3,w:2},
  {i:2,a:[0,5.8,0,22,.86,.08],b:[0,6.8,0,14,.42,.13],h:17.7,s:2},
  {i:5,a:[-.6,1.0,.6,18,-1.36,.09],b:[-.6,1.3,.6,13,-1.08,.13],h:19.7},
  {i:6,a:[-11.6,.45,5.1,5.4,-1.16,.10],b:[-6.6,.45,2.9,5.4,-1.16,.11],h:20.8,w:1,T:10,say:'비에 젖은 테헤란로를 따라 달린다. 신호에 맞춰 차가 멈추고, 간판 불빛이 길에 번진다.'},
  {i:3,a:[.4,.4,0,12.5,2.95,.27],b:[0,.4,0,9.8,2.55,.32],h:20.2},
  {i:7,a:[0,.4,0,19,-.70,.24],b:[0,.4,0,15,-.36,.32],h:17.4,s:0},
  {i:4,a:[-5.6,1.4,-4,29,-1.06,.17],b:[-5.6,1.6,-4,22,-.74,.21],h:18.7},
  {i:9,a:[0,.7,0,14.5,.60,.20],b:[0,.7,0,11.5,.24,.27],h:17.2},
  {i:10,a:[2,6,16,52,.52,.12],b:[2,7.4,12,42,.22,.16],h:6.4,w:3,T:10}
];
const SEASONS=['봄','여름','가을','겨울'],WEATHER=['맑음','비','눈','안개'];
/* the hour that shows each kind of weather best */
const WHOUR=[null,20.7,17.9,6.35];
const phaseOf=h=>h<4.8?'깊은 밤':h<6?'새벽':h<7.6?'해돋이':h<11?'아침':h<14?'한낮':h<17?'오후':h<18.4?'늦은 오후':h<19.5?'해질녘':h<20.6?'땅거미':h<23?'저녁':'깊은 밤';
const FAIL={
  webgl2:['3D 그래픽을 켤 수 없습니다','이 브라우저에서 WebGL 2가 꺼져 있거나 지원되지 않습니다. 설정에서 하드웨어 가속을 켜거나 최신 Chrome, Edge, Safari로 열어 주세요.'],
  float:['그래픽 장치가 필요한 기능을 지원하지 않습니다','밝기를 정밀하게 계산하는 기능이 이 기기에 없습니다. 다른 기기나 브라우저에서 열어 주세요.'],
  shader:['빛과 재질을 준비하지 못했습니다','그래픽 드라이버가 화면 효과를 처리하지 못했습니다. 드라이버를 업데이트하거나 다시 시도해 주세요.'],
  lost:['그래픽 연결이 끊겼습니다','그래픽 메모리가 부족하거나 다른 프로그램이 장치를 가져갔습니다. 열려 있는 3D 탭을 닫고 다시 시도해 주세요.'],
  other:['도시를 준비하다가 멈췄습니다','예상하지 못한 문제가 생겼습니다. 다시 시도해 주세요.']};
class Component extends DCLogic{
  static V=PLACES.map(viewOf);
  constructor(props){super(props);const f=k=>el=>{if(el)this[k]=el;};this.refs_={stage:f('stage'),loader:f('box'),labels:f('labs'),clock:f('clk'),phase:f('ph'),day:f('day'),qual:f('qual')};
    const s=SEASONS.indexOf((props&&props.startSeason)||'여름'),w=WEATHER.indexOf((props&&props.startWeather)||'맑음');this.state={cur:0,season:s<0?1:s,weather:w<0?0:w,playing:false,touring:false,loading:true,shown:false,failed:'',slow:false,loadText:'지도를 펴는 중',load:.01};}
  componentDidMount(){this.mq=window.matchMedia('(prefers-reduced-motion: reduce)');this.onMq=()=>{if(this.S)this.S.setStill(this.mq.matches);if(this.mq.matches&&this.state.playing)this.togglePlay();};this.mq.addEventListener&&this.mq.addEventListener('change',this.onMq);
    this.onKey=e=>{if(e.key==='Escape'&&this.state.touring)this.stopTour();};window.addEventListener('keydown',this.onKey);
    /* the page is drawn first in the fonts it has; the web fonts replace them when they arrive */
    if(!document.getElementById('seoul-fonts')){const l=document.createElement('link');l.id='seoul-fonts';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Hahmlet:wght@700&family=IBM+Plex+Sans+KR:wght@400;500;600&display=swap';document.head.append(l);}
    this.studio();}
  /* the studio intro comes first: index.html plays its own before this page is built, the canvas file plays it here */
  studio(){let intro=window.studioIntro,done=null;if(!intro){const play=window.THRE3RIC&&window.THRE3RIC.playBarsSplash;let seen=false;try{seen=!!sessionStorage.getItem('seoul_intro');sessionStorage.setItem('seoul_intro','1');}catch(e){}
      if(play&&!seen){intro=new Promise(r=>{done=r;});done.play=play;}}
    /* the city is prepared behind it; the clock of the canvas intro starts only after the page has been laid out */
    if(intro)pace.start(intro);this.boot();if(done)try{done.play().then(done,done);}catch(e){console.warn(e);done();}}
  componentWillUnmount(){this.gone=true;this.mq&&this.mq.removeEventListener&&this.mq.removeEventListener('change',this.onMq);window.removeEventListener('keydown',this.onKey);this.drop();}
  componentDidUpdate(prev){if(!this.S)return;if(prev.startHour!==this.props.startHour&&this.props.startHour!=null){this.own=true;this.S.setTime(+this.props.startHour);}if(prev.startSeason!==this.props.startSeason){const i=SEASONS.indexOf(this.props.startSeason);if(i>=0)this.pickSeason(i);}if(prev.startWeather!==this.props.startWeather){const i=WEATHER.indexOf(this.props.startWeather);if(i>=0)this.pickWeather(i);}if(prev.autoOrbit!==this.props.autoOrbit)this.S.setOrbit(this.props.autoOrbit!==false&&!this.mq.matches?1:0);}
  drop(){this.run=(this.run||0)+1;this.sk&&this.sk.stop();this.sk=null;this.S&&this.S.destroy();this.S=null;this.cv&&this.cv.remove();this.cv=null;}
  async boot(){const h=+(this.props.startHour??18.8);this.own=Math.abs(h-18.8)>.01;this.drop();const run=this.run;this.setState({loading:true,shown:false,failed:'',slow:false,touring:false,loadText:'지도를 펴는 중',load:.01});this.showTime(h,true);
    /* a new canvas every time, so that a lost graphics connection can be retried without reloading the page */
    const cv=this.cv=document.createElement('canvas');cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','서울의 3D 모형. 끌어서 돌리고, 휠로 확대하고, 화살표 키로도 움직입니다.');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab';this.stage.append(cv);
    const narrow=Math.min(window.innerWidth,window.innerHeight)<560,still=this.mq.matches,v=viewOf(PLACES[0]);if(window.innerWidth<window.innerHeight)v.d*=1.12;
    const sk=this.sk=new Sketch(this.box,v,still),t0=performance.now();/* only time the visitor could see counts: a covered window stops drawing and must not come back to a warning */{let seen=0,l=t0;const f=n=>{if(run!==this.run||!this.state.loading)return;seen+=Math.min(4000,Math.max(0,n-l));l=n;if(seen>20000)this.setState({slow:true});else requestAnimationFrame(f);};requestAnimationFrame(f);}
    const fail=e=>{if(run!==this.run||this.gone)return;console.error(e);this.drop();this.setState({loading:false,touring:false,failed:FAIL[e&&e.why]?e.why:'other'});};
    try{const S=await createSeoul(cv,{time:h,season:this.state.season,weather:this.state.weather,quality:this.state.quality,view:v,small:narrow,still,sketch:sk,
        progress:(t,p)=>{if(run!==this.run)return;const n=performance.now();if(p<1&&t===this.state.loadText&&n-(this.pt||0)<(pace.on?400:90))return;this.pt=n;this.setState(p>=1?{load:1}:{loadText:t,load:p});},
        onFrame:(a,dt)=>{if(run===this.run)this.frame(a,dt);},onInput:()=>{if(this.state.touring)this.stopTour();cv.style.cursor='grabbing';clearTimeout(this.ct);this.ct=setTimeout(()=>{cv.style.cursor='grab';},300);},onLost:()=>fail({why:'lost'})});
      if(run!==this.run||this.gone){S&&S.destroy();return;}if(!S)return;this.S=S;this.pos=null;if(this.props.autoOrbit===false)S.setOrbit(0);
      await sk.settle();if(run!==this.run)return;this.took=Math.round(performance.now()-t0);this.setState({loading:false});setTimeout(()=>{if(run===this.run)this.setState({shown:true});},still?0:700);
      await sk.reveal();if(run!==this.run)return;this.sk=null;/* the fine detail follows once the city is on screen */S.more();}
    catch(e){fail(e);}}
  retry=()=>this.boot();
  showTime(h,slider){const m=Math.floor(h*60+1e-6)%1440,s=String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');if(s!==this.lt){this.lt=s;if(this.clk)this.clk.textContent=s;const p=phaseOf(h);if(this.ph&&this.lp!==p)this.ph.textContent=this.lp=p;if(this.day)this.day.setAttribute('aria-valuetext',s+' '+p);}
    if(slider&&this.day&&document.activeElement!==this.day||this.state.playing&&this.day)this.day.value=h;}
  frame(a,dt){this.showTime(a.time,true);if(this.state.touring){this.tt+=dt||0;if(this.tt>this.tT)this.shot(this.tk+1);return;}const L=this.labs;if(!L||!this.state.shown)return;const el=L.querySelectorAll('[data-lab]'),W=L.clientWidth,H=L.clientHeight,on=this.props.showLabels!==false,near=a.cam.d<60;const used=[];
    if(!this.pos)this.pos=PLACES.map(p=>{if(!p.at)return null;const c=LL(p.at[0],p.at[1]);return[c[0],Math.max(0,a.G.h(c[0],c[1]))*(p.y>12?0:1)+(p.name==='N서울타워'?p.y-.2:p.y),c[1]];});
    el.forEach((e,i)=>{const w=this.pos[i];let show=false;if(on&&w){const q=a.project(w[0],w[1],w[2]);if(q){const x=q[0]*W,y=q[1]*H;if(!e._w)e._w=e.offsetWidth||90;const hw=e._w/2;if(x>hw+10&&x<W-hw-10&&y>(x<500||x>W-340?(x<500?300:110):70)&&y<H-(W>820?170:270)&&q[2]<330&&!(near&&i===this.state.cur)){show=true;for(const u of used)if(Math.abs(u[0]-x)<u[2]+hw+8&&Math.abs(u[1]-y)<24){show=false;break;}if(show)used.push([x,y,hw]);}e.style.transform='translate('+(x-hw).toFixed(1)+'px,'+(y-44).toFixed(1)+'px)';}}
      if(e._s!==show){e._s=show;e.style.opacity=show?1:0;e.style.pointerEvents=show?'auto':'none';}});}
  go(i){this.setState({cur:i});setTimeout(()=>{const n=this.stage&&this.stage.parentNode&&this.stage.parentNode.querySelectorAll('nav button')[i];if(n&&n.scrollIntoView)n.scrollIntoView({inline:'center',block:'nearest',behavior:this.mq.matches?'auto':'smooth'});},60);if(this.S){const v=viewOf(PLACES[i]);if(window.innerWidth<window.innerHeight)v.d*=1.35;this.S.fly(v,this.mq.matches);/* until the visitor picks an hour, each place is shown at its best one */if(!this.own&&!this.state.playing){if(this.mq.matches)this.S.jumpTime(PLACES[i].h);else this.S.setTime(PLACES[i].h,1.5);}}}
  pickSeason(i){this.setState({season:i});this.S&&this.S.setSeason(i);}
  pickWeather(i){this.setState({weather:i});if(!this.S)return;this.S.setWeather(i);if(!this.own&&!this.state.playing)this.S.setTime(WHOUR[i]??PLACES[this.state.cur].h,1.5);}
  /* ---------- cinematic tour: slow camera moves joined by dissolves ---------- */
  startTour=()=>{if(!this.S)return;if(this.state.playing)this.togglePlay();this.keep={season:this.state.season,weather:this.state.weather,time:this.S.time,cur:this.state.cur};this.setState({touring:true});this.shot(0);};
  shot(k){const S=this.S,L=TOUR;if(!S)return;k%=L.length;const q=L[k],p=PLACES[q.i],still=this.mq.matches,tall=window.innerWidth<window.innerHeight;this.tk=k;this.tt=0;this.tT=q.T||8.5;this.dissolve(still?.5:1.1);
    const c=p.at?LL(p.at[0],p.at[1]):[0,0],at=v=>({x:c[0]+v[0],y:v[1],z:c[1]+v[2],d:v[3]*(tall?1.3:1),yaw:v[4],pit:v[5]});S.setSeason(q.s??1,true);S.setWeather(q.w||0,true);S.jumpTime(q.h);
    if(still)S.fly(at(q.b),true);else S.path(at(q.a),at(q.b),this.tT+1.2);if(q.h2!=null&&!still)S.setTime(q.h2,.16);/* the caption changes in the middle of the dissolve, together with the picture */this.setState({season:q.s??1,weather:q.w||0,capOn:false});clearTimeout(this.capT);this.capT=setTimeout(()=>{if(this.state.touring)this.setState({cur:q.i,say:q.say||'',capOn:true});},still?200:620);}
  /* freeze the last picture on top and fade it out over the next shot */
  dissolve(T){const cv=this.cv;if(!cv||!this.box)return;const o=document.createElement('canvas');o.width=Math.min(1600,cv.width);o.height=Math.round(o.width*cv.height/cv.width);o.style.cssText='position:absolute;inset:0;width:100%;height:100%';try{o.getContext('2d').drawImage(cv,0,0,o.width,o.height);}catch(e){return;}while(this.box.firstChild)this.box.firstChild.remove();this.box.append(o);
    let t0=0;const f=n=>{if(!t0)t0=n+60;const p=Math.min(1,Math.max(0,(n-t0)/1000/T));o.style.opacity=(1-p*p*(3-2*p)).toFixed(3);if(p<1&&o.isConnected)requestAnimationFrame(f);else o.remove();};requestAnimationFrame(f);}
  stopTour=()=>{if(!this.state.touring)return;const k=this.keep||{};this.setState({touring:false,say:'',season:k.season??1,weather:k.weather||0});const S=this.S;if(!S)return;S.setSeason(k.season??1);S.setWeather(k.weather||0);S.hold();};
  togglePlay=()=>{const p=!this.state.playing;this.own=true;this.setState({playing:p});this.S&&this.S.setPlay(p);};
  onDay=e=>{const h=+e.target.value;this.own=true;if(this.state.playing)this.togglePlay();if(this.S){this.S.setTime(h);}this.showTime(h);};
  onQual=e=>{const q=e.target.value;this.setState({quality:q});this.S&&this.S.setQuality(q);};
  renderVals(){const st=this.state,P=PLACES[st.cur],ui=st.shown&&!st.touring,F=FAIL[st.failed]||FAIL.other,on={bg:'#ffc46b',fg:'#1a1408'},off={bg:'transparent',fg:'#ffffff'};return{stageRef:this.refs_.stage,loaderRef:this.refs_.loader,labelsRef:this.refs_.labels,clockRef:this.refs_.clock,phaseRef:this.refs_.phase,dayRef:this.refs_.day,qualRef:this.refs_.qual,
    places:PLACES.map((p,i)=>({name:p.name,on:i===st.cur,go:()=>this.go(i),...(i===st.cur?on:off)})),
    seasons:SEASONS.map((n,i)=>({name:n,on:i===st.season,set:()=>this.pickSeason(i),...(i===st.season?on:off)})),
    weathers:WEATHER.map((n,i)=>({name:n,on:i===st.weather,set:()=>this.pickWeather(i),...(i===st.weather?on:off)})),
    curName:P.name,curText:st.touring&&st.say||P.text,capOp:st.capOn?1:0,playing:st.playing,playLabel:st.playing?'멈춤':'하루 재생',togglePlay:this.togglePlay,onDay:this.onDay,onQual:this.onQual,zoomIn:()=>this.S&&this.S.zoom(.72),zoomOut:()=>this.S&&this.S.zoom(1.38),
    startTour:this.startTour,stopTour:this.stopTour,touring:st.touring,barT:st.touring?'none':'translateY(-101%)',barB:st.touring?'none':'translateY(101%)',
    loading:st.loading,ready:st.shown,slow:st.slow,uiOp:ui?1:0,uiVis:ui?'visible':'hidden',headOp:st.touring?0:1,failed:!!st.failed,failTitle:F[0],failText:F[1],loadText:st.loadText,loadNum:Math.round(st.load*100),loadPct:Math.round(st.load*100)+'%',loadK:st.load.toFixed(3),retry:this.retry};}
}
