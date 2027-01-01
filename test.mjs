import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {invoke,runAgents,tools,checkCitations,skillsIn,projects} from './public/engine.js'
import './build.mjs'
import {readFileSync} from 'node:fs'
const source=readFileSync('dist/server/index.js','utf8')
const worker=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default
for(const f of ['app','terrain','engine','lab'])execFileSync(process.execPath,['--check','public/'+f+'.js'])
const call=(path,body,env={})=>worker.fetch(new Request('https://portfolio.example'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),env)
const rpc=async(method,params={})=>(await call('/mcp',{jsonrpc:'2.0',id:1,method,params})).json()
assert.equal(projects.length,6)
assert.equal((await rpc('tools/list')).result.tools.length,7)
assert.ok((await rpc('server/discover')).result.supportedVersions.includes('2026-07-28'))
assert.equal((await rpc('initialize',{protocolVersion:'2025-06-18'})).result.protocolVersion,'2025-06-18')
assert.equal((await rpc('tools/call',{name:'upload'})).error.code,-32602)
assert.equal((await rpc('tools/call',{name:'search_projects',arguments:{query:''}})).result.isError,true)
assert.equal((await rpc('tools/call',{name:'get_profile',arguments:{another:'field'}})).result.isError,true)
assert.equal((await call('/api/generate',{question:'Hi',ids:['a0']})).status,503)
assert.equal((await call('/api/generate',{question:'Hi',ids:['bad']},{GROQ_API_KEY:'fixture'})).status,400)
assert.deepEqual(await (await call('/api/config',null,{GROQ_API_KEY:'fixture'})).json(),{groq:true})
for(const path of ['/','/app.js','/engine.js','/fonts/400Regular.woff','/Ankush-Choudhary-Resume.pdf','/Ankush-Portfolio.zip']){
 const r=await call(path)
 assert.equal(r.status,200,path)
 assert.ok((await r.arrayBuffer()).byteLength>500)
}
for(const name of ['inferx','bharattraffic','fashion','scansense','providersync','llm-rag']){
 const image=await call('/covers/'+name+'.webp')
 assert.equal(image.headers.get('content-type'),'image/webp')
 assert.equal(Buffer.from(await image.arrayBuffer()).toString('ascii',8,12),'WEBP')
}
const logs=[]
const demo=await runAgents({text:'Build retrieval and tool-calling agents using Python, LangGraph, LangChain, FastAPI, MCP, RAG, FAISS and Kubernetes.',mode:'match'},e=>logs.push(e))
assert.equal(demo.match.demonstrated,9)
assert.deepEqual(demo.match.gaps,['Kubernetes'])
assert.equal(demo.match.projects[0].title,'Talent Market Scout')
assert.ok(demo.match.projects.some(p=>p.title.includes('RAG')))
assert.ok(demo.match.projects.some(p=>p.title.includes('Lab')))
assert.equal(logs.filter(e=>e.state==='done'&&e.tool).length,demo.calls)
assert.equal((await runAgents({text:'C++20, Docker, K8s',mode:'match'})).match.recognized,3)
assert.equal((await runAgents({text:'No technical requirements',mode:'match'})).match.recognized,0)
assert.equal(skillsIn('JavaScript').includes('Java'),false)
assert.equal((await runAgents({text:'Is he experienced in AWS?'})).docs.length,0)
assert.equal((await runAgents({text:'What were his internships?'})).docs.length,3)
assert.equal((await runAgents({text:'Compare BharatTraffic AI and InferX'})).docs.length,2)
assert.equal((await runAgents({text:'How does it work?',previous:'p0'})).docs[0].title,'InferX')
assert.equal((await runAgents({text:'Explain The Relay',modelPlan:async()=>'{"agents":["Architecture researcher"]}'})).plannerError,false)
assert.equal((await runAgents({text:'Explain The Relay',modelPlan:async()=>'{"agents":["unknown"]}'})).plannerError,true)
assert.ok(checkCitations('A [1]',[{}]))
assert.ok(!checkCitations('A [3]',[{}]))
const original=globalThis.fetch
try{
 globalThis.fetch=async url=>{
  assert.ok(url.startsWith('https://api.github.com/users/Ankush-choudhary76/'))
  return Response.json([{name:'InferX',owner:{login:'Ankush-choudhary76'},pushed_at:'2026-12-01T00:00:00Z'}])
 }
 for(const t of tools){
  const key=t.inputSchema.required[0]
  const result=await rpc('tools/call',{name:t.name,arguments:key?{[key]:key==='description'?'Python and Java':'InferX'}:{}})
  assert.ok(!result.result.isError,t.name)
  assert.ok(Object.keys(JSON.parse(result.result.content[0].text)).length,t.name)
 }
 globalThis.fetch=async()=>{throw Error()}
 assert.equal((await runAgents({text:'recent github activity'})).retries,1)
 globalThis.fetch=async(url,options)=>{
  assert.equal(url,'https://api.groq.com/openai/v1/chat/completions')
  assert.ok(JSON.parse(options.body).stream)
  return new Response('data: [DONE]\n\n')
 }
 for(const task of ['plan','answer']){
  const r=await call('/api/generate',{task,question:'InferX',ids:task==='plan'?[]:['p0']},{GROQ_API_KEY:'fixture'})
  assert.equal(await r.text(),'data: [DONE]\n\n')
 }
}finally{globalThis.fetch=original}
console.log('Passed MCP discovery and 7 tool calls, requests, evidence routing, role coverage, asset serving and mocked provider tests.')

