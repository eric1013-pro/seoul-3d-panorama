/* ---------- places: camera target, distance, heading, pitch, label height ---------- */
const PLACES=[
  {name:'서울 전경',v:[62,4,14,92,.98,.19],text:'605 km² 도시를 한강이 W자로 굽이치며 강북과 강남으로 나눈다.'},
  {name:'경복궁',at:[126.977,37.5797],v:[0,.5,.4,13.5,.34,.40],y:1.5,text:'1395년 태조가 세운 조선의 법궁. 광화문에서 근정전까지 한 축으로 놓이고 뒤로 북악산이 선다.'},
  {name:'N서울타워',at:[126.9882,37.5512],v:[0,6.4,0,21,.55,.16],y:6.6,text:'남산 꼭대기에 선 높이 236.7 m의 탑. 1980년 일반에 문을 열었고, 능선을 따라 한양도성이 지난다.'},
  {name:'동대문디자인플라자',at:[127.0095,37.5665],v:[0,.4,0,13,.5,.50],y:1.1,text:'자하 하디드가 설계한 은빛 곡면. 알루미늄 패널 4만 5,133장이 건물을 덮는다.'},
  {name:'여의도',at:[126.9290,37.5245],v:[-5.6,1.2,-4,27,-.88,.30],y:7.4,text:'파크원과 IFC가 솟은 금융가. 청록색 돔이 국회의사당, 붉은 아치 다리가 서강대교다.'},
  {name:'반포대교',at:[126.996,37.5140],v:[-.6,.5,.6,16.5,-1.22,.20],y:1.6,text:'다리 양옆으로 물을 뿜는 달빛무지개분수. 남단에는 세빛섬이 떠 있다.'},
  {name:'강남·테헤란로',at:[127.0437,37.5035],v:[0,1,0,42,.95,.34],y:4.8,text:'강남역에서 삼성교까지 약 4 km 이어지는 오피스 거리.'},
  {name:'잠실종합운동장',at:[127.0755,37.5140],v:[0,.4,0,20,-.5,.46],y:1.5,text:'1988년 서울올림픽 주경기장. 김수근이 조선백자의 곡선을 본떠 설계했다.'},
  {name:'롯데월드타워',at:[127.1022,37.51245],v:[-.6,4.4,0,31,.75,.18],y:12.2,text:'지상 123층, 555 m. 2017년에 문을 연 한국에서 가장 높은 건물이다.'},
  {name:'서울월드컵경기장',at:[126.897,37.568],v:[0,.4,0,16,.4,.46],y:1.8,text:'방패연을 닮은 지붕. 2002년 한일 월드컵 개막전이 여기서 열렸다.'},
  {name:'북한산',at:[126.978,37.659],v:[2,6.5,16,52,.35,.22],y:14.6,text:'도시 북쪽을 막아선 화강암 산. 가장 높은 백운대가 836 m다.'}
];
const viewOf=p=>{const c=p.at?LL(p.at[0],p.at[1]):[0,0],v=p.v;return{x:c[0]+v[0],y:v[1],z:c[1]+v[2],d:v[3],yaw:v[4],pit:v[5]};};
const SEASONS=['봄','여름','가을','겨울'];
const phaseOf=h=>h<4.8?'깊은 밤':h<6?'새벽':h<7.6?'해돋이':h<11?'아침':h<14?'한낮':h<17?'오후':h<18.4?'늦은 오후':h<19.5?'해질녘':h<20.6?'땅거미':h<23?'저녁':'깊은 밤';
class Component extends DCLogic{
  static V=PLACES.map(viewOf);
  constructor(props){super(props);const f=k=>el=>{this[k]=el;};this.refs_={canvas:f('cv'),labels:f('labs'),clock:f('clk'),phase:f('ph'),day:f('day')};
    const s=SEASONS.indexOf((props&&props.startSeason)||'여름');this.state={cur:0,season:s<0?1:s,playing:false,loading:true,failed:false,loadText:'지도를 펴는 중',loadPct:'4%'};}
  componentDidMount(){this.mq=window.matchMedia('(prefers-reduced-motion: reduce)');this.onMq=()=>{if(this.S)this.S.setStill(this.mq.matches);if(this.mq.matches&&this.state.playing)this.togglePlay();};this.mq.addEventListener&&this.mq.addEventListener('change',this.onMq);this.boot();}
  componentWillUnmount(){this.gone=true;this.mq&&this.mq.removeEventListener&&this.mq.removeEventListener('change',this.onMq);this.S&&this.S.destroy();}
  componentDidUpdate(prev){if(!this.S)return;if(prev.startHour!==this.props.startHour&&this.props.startHour!=null)this.S.setTime(+this.props.startHour);if(prev.startSeason!==this.props.startSeason){const i=SEASONS.indexOf(this.props.startSeason);if(i>=0){this.S.setSeason(i);this.setState({season:i});}}if(prev.autoOrbit!==this.props.autoOrbit)this.S.setOrbit(this.props.autoOrbit!==false&&!this.mq.matches?1:0);}
  async boot(){const h=+(this.props.startHour??18.9),narrow=Math.min(window.innerWidth,window.innerHeight)<560;this.showTime(h,true);
    const v=viewOf(PLACES[0]);if(window.innerWidth<window.innerHeight)v.d*=1.12;
    try{const S=await createSeoul(this.cv,{time:h,season:this.state.season,view:v,small:narrow,still:this.mq.matches,
        progress:(t,p)=>{if(this.gone)return;if(p>=1)this.setState({loading:false});else this.setState({loadText:t,loadPct:Math.round(p*100)+'%'});},
        onFrame:a=>this.frame(a),onInput:()=>{if(this.cv)this.cv.style.cursor='grabbing';clearTimeout(this.ct);this.ct=setTimeout(()=>{if(this.cv)this.cv.style.cursor='grab';},300);},onLost:()=>this.setState({failed:true})});
      if(this.gone){S&&S.destroy();return;}this.S=S;if(this.props.autoOrbit===false)S.setOrbit(0);}
    catch(e){console.error(e);if(!this.gone)this.setState({loading:false,failed:true});}}
  showTime(h,slider){const m=Math.floor(h*60+1e-6)%1440,s=String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');if(s!==this.lt){this.lt=s;if(this.clk)this.clk.textContent=s;const p=phaseOf(h);if(this.ph&&this.lp!==p)this.ph.textContent=this.lp=p;if(this.day)this.day.setAttribute('aria-valuetext',s+' '+p);}
    if(slider&&this.day&&document.activeElement!==this.day||this.state.playing&&this.day)this.day.value=h;}
  frame(a){this.showTime(a.time,true);this.fc=(this.fc||0)+1;const L=this.labs;if(!L)return;const el=L.querySelectorAll('[data-lab]'),W=L.clientWidth,H=L.clientHeight,on=this.props.showLabels!==false,near=a.cam.d<60;const used=[];
    if(!this.pos)this.pos=PLACES.map(p=>{if(!p.at)return null;const c=LL(p.at[0],p.at[1]);return[c[0],Math.max(0,a.G.h(c[0],c[1]))*(p.y>12?0:1)+(p.name==='N서울타워'?p.y-.2:p.y),c[1]];});
    el.forEach((e,i)=>{const w=this.pos[i];let show=false;if(on&&w){const q=a.project(w[0],w[1],w[2]);if(q){const x=q[0]*W,y=q[1]*H;if(!e._w)e._w=e.offsetWidth||90;const hw=e._w/2;if(x>hw+10&&x<W-hw-10&&y>(x<500?300:70)&&y<H-(W>820?170:250)&&q[2]<330&&!(near&&i===this.state.cur)){show=true;for(const u of used)if(Math.abs(u[0]-x)<u[2]+hw+8&&Math.abs(u[1]-y)<24){show=false;break;}if(show)used.push([x,y,hw]);}e.style.transform='translate('+(x-hw).toFixed(1)+'px,'+(y-44).toFixed(1)+'px)';}}
      if(e._s!==show){e._s=show;e.style.opacity=show?1:0;e.style.pointerEvents=show?'auto':'none';}});}
  go(i){this.setState({cur:i});if(this.S){const v=viewOf(PLACES[i]);if(window.innerWidth<window.innerHeight)v.d*=1.35;this.S.fly(v,this.mq.matches);}}
  togglePlay=()=>{const p=!this.state.playing;this.setState({playing:p});this.S&&this.S.setPlay(p);};
  onDay=e=>{const h=+e.target.value;if(this.state.playing)this.togglePlay();if(this.S){this.S.setTime(h);}this.showTime(h);};
  renderVals(){const st=this.state,P=PLACES[st.cur];return{canvasRef:this.refs_.canvas,labelsRef:this.refs_.labels,clockRef:this.refs_.clock,phaseRef:this.refs_.phase,dayRef:this.refs_.day,
    places:PLACES.map((p,i)=>({name:p.name,on:i===st.cur,go:()=>this.go(i),bg:i===st.cur?'#ffc46b':'transparent',fg:i===st.cur?'#1a1408':'#ffffff',sh:i===st.cur?'none':'0 0 3px rgba(8,12,26,.95), 0 1px 9px rgba(8,12,26,.9)'})),
    seasons:SEASONS.map((n,i)=>({name:n,on:i===st.season,set:()=>{this.setState({season:i});this.S&&this.S.setSeason(i);},bg:i===st.season?'#ffc46b':'transparent',fg:i===st.season?'#1a1408':'#ffffff'})),
    curName:P.name,curText:P.text,playing:st.playing,playLabel:st.playing?'멈춤':'하루 재생',togglePlay:this.togglePlay,onDay:this.onDay,zoomIn:()=>this.S&&this.S.zoom(.72),zoomOut:()=>this.S&&this.S.zoom(1.38),
    loading:st.loading,failed:st.failed,loadText:st.loadText,loadPct:st.loadPct,retry:()=>{location.reload();}};}
}
