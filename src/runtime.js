/* A tiny template runner: {{ value }}, <sc-if value>, <sc-for list as>, ref, onClick, onInput. */
class DCLogic{
  constructor(props){this.props=props;this.state={};}
  setState(s){Object.assign(this.state,typeof s==='function'?s(this.state):s);this._render&&this._render();}
}
function mount(Comp,tpl,root){
  const q=new URLSearchParams(location.search),props={};
  if(q.get('t')&&isFinite(q.get('t')))props.startHour=Math.min(23.9,Math.max(0,+q.get('t')));
  if(q.get('s'))props.startSeason=q.get('s');
  if(q.get('w'))props.startWeather=q.get('w');
  const c=new Comp(props),EVENTS=['onclick','oninput'];
  const get=(scope,path)=>path.trim().split('.').reduce((a,k)=>a==null?a:a[k],scope);
  const inner=s=>s.replace(/[{}]/g,'');
  const fill=(s,scope)=>s.replace(/\{\{(.+?)\}\}/g,(_,p)=>get(scope,p));
  /* template -> plain tree */
  const build=(n,scope,out)=>{
    if(n.nodeType===3){out.push({text:fill(n.textContent,scope)});return;}
    if(n.nodeType!==1)return;
    if(n.localName==='sc-if'){if(get(scope,inner(n.getAttribute('value'))))n.childNodes.forEach(k=>build(k,scope,out));return;}
    if(n.localName==='sc-for'){for(const it of get(scope,inner(n.getAttribute('list'))))n.childNodes.forEach(k=>build(k,{...scope,[n.getAttribute('as')]:it},out));return;}
    const o={tag:n.localName,ns:n.namespaceURI,attrs:{},on:{},kids:[]};
    for(const a of n.attributes){
      const m=a.value.match(/^\{\{([^{}]+)\}\}$/),v=m?get(scope,m[1]):fill(a.value,scope);
      if(EVENTS.includes(a.name))o.on[a.name]=v;else if(a.name==='ref')o.ref=v;else o.attrs[a.name]=String(v);
    }
    n.childNodes.forEach(k=>build(k,scope,o.kids));out.push(o);
  };
  /* apply the difference between two trees to the page */
  const patch=(parent,olds,news)=>{
    for(let i=0;i<Math.max(olds.length,news.length);i++){
      const a=olds[i],b=news[i];
      if(!b){a.el.remove();continue;}
      if(!a||a.tag!==b.tag){
        const el=b.el=b.tag?document.createElementNS(b.ns,b.tag):document.createTextNode(b.text);
        if(b.tag){
          b.cell={cur:b};
          for(const k in b.attrs)el.setAttribute(k,b.attrs[k]);
          for(const k in b.on)el[k]=e=>b.cell.cur.on[k](e);
          patch(el,[],b.kids);b.ref&&b.ref(el);
        }
        a?a.el.replaceWith(el):parent.append(el);continue;
      }
      b.el=a.el;
      if(!b.tag){if(a.text!==b.text)b.el.textContent=b.text;continue;}
      for(const k in b.attrs)if(a.attrs[k]!==b.attrs[k])b.el.setAttribute(k,b.attrs[k]);
      b.cell=a.cell;b.cell.cur=b;patch(b.el,a.kids,b.kids);
    }
  };
  let old=[],queued=false;
  const render=()=>{const out=[],vals=c.renderVals();tpl.content.childNodes.forEach(k=>build(k,vals,out));patch(root,old,out);old=out;const f=document.getElementById('first');f&&f.remove();};
  c._render=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;render();});};
  render();c.componentDidMount();
  return c;
}
