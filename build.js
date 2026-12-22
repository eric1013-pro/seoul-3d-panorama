// Joins src/ into two files:
//   index.html                    the standalone page (open it directly, or host it anywhere)
//   canvas/project/Main.dc.html   the same scene as a Claude Design canvas file
const fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,'src',f),'utf8');
const write=(f,s)=>{f=path.join(__dirname,f);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s);};

const ENGINE=['01-geo.js','02-city.js','02b-street.js','02c-detail.js','03a-kit.js','03b-palace.js','03c-modern.js','03d-bridges.js','03e-props.js','04-shaders.js','04a-atmos.js','04b-obj.js','04c-post.js','04d-street.js','04e-weather.js','05a-sketch.js','05-engine.js'];
const engine=ENGINE.map(read).join('\n'),component=read('06-component.js'),runtime=read('runtime.js'),ui=read('ui.html'),introPage=read('00-intro-page.js'),introCanvas=read('00-intro-canvas.js');

new Function('DCLogic',engine+'\n'+component+';return Component'); // stop here on a syntax error
if(/<!--/.test(introPage+introCanvas+engine+component+runtime)||/<\/script/i.test(introPage+introCanvas+engine+component+runtime))throw new Error('소스에 <!-- 또는 </script 가 있으면 페이지가 깨집니다');

// claude.ai lays its own buttons over the top right corner, so the menu sits lower there
const TOOLS='class="tools fade" style="position: absolute; top: 24px;';if(!ui.includes(TOOLS))throw new Error('ui.html의 메뉴 위치를 찾지 못했습니다');
const canvas=ui.replace(TOOLS,()=>TOOLS.replace('24px','68px')).replace('.tools{top:12px!important','.tools{top:60px!important').replace('/*ENGINE*/',()=>introCanvas+'\n'+engine).replace('/*COMPONENT*/',()=>component);
write('canvas/project/Main.dc.html',canvas);
if(!fs.existsSync(path.join(__dirname,'canvas/project/canvas.json')))write('canvas/project/canvas.json',JSON.stringify({v:3,createdOnFiles:{v:1,at:new Date().toISOString()},title:'서울 3D 파노라마',launch:{view:'focused',file:'Main.dc.html'},pages:[],boards:{'Main.dc.html':{x:0,y:0,w:1440,h:900,title:'서울 3D 파노라마',expand:'fill',is_interactive:true}},order:['Main.dc.html'],notes:{},designSystems:[]},null,1));

const [,head,body]=ui.match(/<helmet>\s*([\s\S]*?)\s*<\/helmet>\s*([\s\S]*?)\s*<\/x-dc>/);
const page=read('page.html').replace('<!--HEAD-->',()=>head).replace('<!--UI-->',()=>body)
  .replace('/*INTRO*/',()=>introPage).replace('/*RUNTIME*/',()=>runtime).replace('/*ENGINE*/',()=>engine).replace('/*COMPONENT*/',()=>component);
write('index.html',page);
console.log('index.html',(Buffer.byteLength(page)/1024).toFixed(0)+' KB');
