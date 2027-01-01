import {tools,invoke,all,planPrompt,instructions,modelInput} from '../public/engine.js'
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
const json=(data,status=200)=>Response.json(data,{status,headers})
const versions=['2026-07-28','2025-11-25','2025-06-18','2025-03-26']
const serverInfo={name:'ankush-portfolio',version:'2.0.0'}
async function rpc(body){
 const id=body?.id??null
 const err=(code,message)=>json({jsonrpc:'2.0',id,error:{code,message}})
 const ok=result=>json({jsonrpc:'2.0',id,result})
 if(body?.jsonrpc!=='2.0'||typeof body.method!=='string'||!['number','string'].includes(typeof id)&&id!==null)return err(-32600,'Invalid request')
 const p=body.params||{}
 switch(body.method){
  case 'server/discover':return ok({serverInfo,supportedVersions:versions,capabilities:{tools:{}}})
  case 'initialize':return ok({serverInfo,protocolVersion:versions.includes(p.protocolVersion)?p.protocolVersion:versions[0],capabilities:{tools:{}}})
  case 'notifications/initialized':case 'notifications/cancelled':return new Response(null,{status:202})
  case 'ping':return ok({})
  case 'tools/list':return ok({tools})
  case 'tools/call':
   if(!tools.some(t=>t.name===p.name))return err(-32602,'Unknown tool')
   try{return ok({content:[{type:'text',text:JSON.stringify(await invoke(p.name,p.arguments))}]})}
   catch(e){return ok({isError:true,content:[{type:'text',text:e.message}]})}
  default:return err(-32601,'Unknown method')
 }
}
// Only the server can read the optional key. Never forward job descriptions.
const buckets=new Map()
async function generate(input,env,request){
 if(!env.GROQ_API_KEY)return json({error:'Groq is not configured.'},503)
 const {question,ids}=input||{}
 const planning=input?.task==='plan'
 if(typeof question!=='string'||!question.trim()||question.length>600||!Array.isArray(ids)||(!planning&&!ids.length)||ids.length>6)return json({error:'Invalid question or evidence.'},400)
 const docs=ids.map(id=>all.find(d=>d.id===id))
 if(docs.some(d=>!d))return json({error:'Invalid sources.'},400)
 const who=request.headers.get('oai-authenticated-user-id')||request.headers.get('cf-connecting-ip')||'guest'
 const now=Date.now()
 for(const [k,v] of buckets)if(v.until<now)buckets.delete(k)
 const bucket=buckets.get(who)||{until:now+60000,used:0}
 if(++bucket.used>8||buckets.size>=2000)return json({error:'Please wait a minute.'},429)
 buckets.set(who,bucket)
 try{
  const upstream=await fetch('https://api.groq.com/openai/v1/chat/completions',{
   method:'POST',headers:{Authorization:'Bearer '+env.GROQ_API_KEY,'Content-Type':'application/json'},
   signal:AbortSignal.timeout(20000),
   body:JSON.stringify({model:env.GROQ_MODEL||'llama-3.3-70b-versatile',temperature:0.1,max_completion_tokens:planning?110:400,stream:true,
    messages:[{role:'system',content:planning?planPrompt:instructions},{role:'user',content:planning?JSON.stringify({question}):modelInput(question,docs)}]})
  })
  if(!upstream.ok||!upstream.body)throw Error()
  return new Response(upstream.body,{headers:{...headers,'Content-Type':'text/event-stream'}})
 }catch{return json({error:'Groq request failed.'},502)}
}
export default {
 async fetch(request,env={}){
  const url=new URL(request.url),path=url.pathname
  if(path==='/api/config')return json({groq:!!env.GROQ_API_KEY})
  if(['/mcp','/api/tools','/api/generate'].includes(path)){
   if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST'}})
   const origin=request.headers.get('origin')
   if(origin&&new URL(request.url).host!==origin.split('://')[1]&&path!=='/mcp')return json({error:'Origin mismatch'},403)
   if(!request.headers.get('content-type')?.includes('application/json'))return json({error:'Use JSON.'},415)
   if(+request.headers.get('content-length')>50000)return json({error:'Input too long.'},413)
   let data
   try{
    const raw=await request.text()
    if(raw.length>50000)return json({error:'Input too long.'},413)
    data=JSON.parse(raw)
   }catch{return json({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}},400)}
   return path==='/api/generate'?generate(data,env,request):rpc(data)
  }
  const file=assets[path==='/'?'/index.html':path]
  if(!file||!['GET','HEAD'].includes(request.method))return new Response('Page not found',{status:404})
  const [type,base64]=file
  const responseHeaders={...headers,'Content-Type':type+(type.startsWith('text/')?'; charset=utf-8':''),'Referrer-Policy':'no-referrer'}
  if(type==='application/zip')responseHeaders['Content-Disposition']='attachment; filename="Ankush-Portfolio.zip"'
  return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(base64),c=>c.charCodeAt(0)),{headers:responseHeaders})
 }
}

