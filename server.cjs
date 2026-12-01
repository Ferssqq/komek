'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),E=require('./engine.js');
const root=__dirname,port=Number(process.env.PORT)||4173;
const lanAddresses=Object.values(require('node:os').networkInterfaces()).flat().filter(n=>n.family==='IPv4').map(n=>n.address);
const allowedOrigins=new Set(['http://localhost:'+port,...lanAddresses.map(a=>'http://'+a+':'+port)]);
const localAI=require('./local-ai.cjs');
// Secrets are read only on the server. No browser key storage.
if(fs.existsSync(path.join(root,'.env'))){for(const line of fs.readFileSync(path.join(root,'.env'),'utf8').split(/\r?\n/)){const m=line.match(/^([A-Z_]+)=(.*)$/);if(m&&!process.env[m[1]])process.env[m[1]]=m[2].trim().replace(/^['"]|['"]$/g,'')}}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml'};
function json(res,status,data){res.writeHead(status,{'Content-Type':mime['.json'],'Cache-Control':'no-store'});res.end(JSON.stringify(data))}
let inFlight=0;
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
 let url;try{url=new URL(req.url,'http://localhost')}catch{return json(res,400,{error:'Жарамсыз мекенжай'})}
 if(url.pathname==='/api/status' && req.method==='GET') return json(res,200,{provider:localAI.installed()?'local':'none',ready:await localAI.health(),installed:localAI.installed()});
 if(url.pathname==='/api/scene'){
  if(req.method!=='POST')return json(res,405,{error:'POST қажет'});
  if(req.headers.origin&&!allowedOrigins.has(req.headers.origin))return json(res,403,{error:'Рұқсат жоқ'});

  if(inFlight>=2)return json(res,429,{error:'Сұраныс орындалып жатыр. Сәл күтіп қайтала.'});
  let body='';try{for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>10000)return json(res,413,{error:'Мәтін тым ұзын'})}}catch{return}
  let data;try{data=JSON.parse(body);if(typeof data.prompt!=='string'||!data.prompt.trim()||data.prompt.length>500)throw Error()}catch{return json(res,400,{error:'1–500 таңбадан тұратын идея енгіз.'})}
  if(localAI.installed()){
   if(inFlight>=1)return json(res,429,{error:'Алдыңғы анимация әлі жасалуда. Сәл күте тұр.'});
   inFlight++;const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),90000);
   res.on('close',()=>{if(!res.writableEnded)controller.abort()});
   try {const scene=await localAI.generate(data.prompt,E.normalize(data.scene),controller.signal);if(!res.destroyed)json(res,200,{scene,provider:'local',model:'Qwen3-0.6B'});}
   catch(e){if(!res.destroyed)json(res,502,{error:controller.signal.aborted?'ЖИ күту уақыты аяқталды. Мәтінді қысқартып қайта көр.':e.message})}
   finally{clearTimeout(timeout);inFlight--}return;
  }
  if(!process.env.OPENAI_API_KEY)return json(res,503,{error:'Жергілікті ЖИ моделі табылмады. Сайтты негізгі папкадағы START.cmd арқылы аш.'});
  inFlight++;try{
   const properties={};for(const [k,v]of Object.entries(E.enums))properties[k]={type:'string',enum:v};properties.duration={type:'integer',enum:[6,12,18]};
   const response=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},signal:AbortSignal.timeout(40000),body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4o-mini',store:false,instructions:'Create a simple child-friendly animation scene plan. Convert the user idea to the available enums. Preserve the provided mode and duration unless explicitly requested. No medical advice or personal data. Output only the scene schema.',input:JSON.stringify({idea:data.prompt,selected:E.normalize(data.scene)}),text:{format:{type:'json_schema',name:'animation_scene',strict:true,schema:{type:'object',properties,required:Object.keys(properties),additionalProperties:false}}}})});
   if(!response.ok)return json(res,502,{error:'ЖИ сервисі сұранысты орындай алмады. API кілтін, модельді және қолжетімді лимитті тексер.'});
   const result=await response.json();const text=(result.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('');const scene=JSON.parse(text);if(!Object.keys(E.enums).every(k=>E.enums[k].includes(scene[k]))||![6,12,18].includes(scene.duration))throw Error();json(res,200,{scene:E.normalize(scene)});
  }catch{json(res,502,{error:'ЖИ жауабы алынбады. Қайта көр немесе дайын кейіпкерлер режимін таңда.'})}finally{inFlight--}return;
 }
 if(!['GET','HEAD'].includes(req.method))return json(res,405,{error:'Әдіс қолдау таппайды'});
 const allowed=new Set(['index.html','style.css','app.js','engine.js','GUIDE.html']);let name;try{name=decodeURIComponent(url.pathname).replace(/^\//,'')||'index.html'}catch{return json(res,400,{error:'Жарамсыз жол'})}
 if(!allowed.has(name))return json(res,404,{error:'Файл табылмады'});
 fs.readFile(path.join(root,name),(err,data)=>{if(err)return json(res,404,{error:'Файл табылмады'});res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'text/plain','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:data)});
});
server.listen(port,'0.0.0.0',()=>{console.log('KÓMEK: http://127.0.0.1:'+port);if(localAI.installed())localAI.start().catch(e=>console.error(e.message));});
process.on('exit',()=>localAI.stop());
process.on('SIGINT',()=>{localAI.stop();server.close();process.exit(0)});
process.on('SIGTERM',()=>{localAI.stop();server.close();process.exit(0)});
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Порт бос емес. Ашық KÓMEK терезесін қолдан немесе PORT мәнін өзгерт.':e.message);process.exitCode=1});

