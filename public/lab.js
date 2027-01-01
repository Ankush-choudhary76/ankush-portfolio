import {tools,runAgents,modelInput,instructions,checkCitations,planPrompt} from './engine.js'
import './app.js'
const el=id=>document.getElementById(id)
const input=el('prompt'), engine=el('engine'), tool=el('tool'), output=el('output'), run=el('run')
const modes=document.querySelectorAll('.modes button')
const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
const samples={
 ask:[
 ['Agentic AI','How does Ankush use LangGraph and tool calling?'],
 ['RAG pipeline','Explain the architecture of The Relay.'],
 ['Compare projects','Compare InferX and BharatTraffic AI.'],
 ['Experience','What were his internships?'],
 ['GitHub activity','Show recent GitHub activity.']
 ],
 match:[
 ['GenAI engineer','Build retrieval and tool-calling agents using Python, LangGraph, LangChain, FastAPI, MCP, RAG, FAISS and Kubernetes.'],
 ['Computer vision','We need experience in Python, PyTorch, OpenCV, YOLO, active learning and CUDA.'],
 ['Backend','Build C++20 inference services with Boost.Asio, ONNX Runtime, Docker, Redis and Kafka.']
 ]
}
const create=(tag,text,klass)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(klass)x.className=klass;return x}
function link(title,url){
 const a=create('a',title);a.href=url
 if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}
 return a
}
let mode='ask',busy=false,start=0,previous=null,localState='unavailable',generation=0,history=[]
const records=new Map()
const fmt=n=>n<1?'<1 ms':Math.round(n)+' ms'
function trace({label,tool,state,ms,count}){
 let li=records.get(label)
 if(!li){li=create('li');records.set(label,li);el('events').append(li)}
 li.className=state
 li.replaceChildren(create('span',label),create('small',state==='pending'?'Waiting':state==='running'?'Running':state==='failed'?'Failed':fmt(ms)))
 if(tool)li.append(create('code',tool+(count!=null?' · '+count+' results':'')))
 if(busy)el('clock').textContent=fmt(performance.now()-start)
}
function ready(){
 el('events').replaceChildren();records.clear()
 const stages=mode==='tools'?['Validate arguments','Run tool','Return JSON']:mode==='match'?['Supervisor','Role matcher','Project researcher','Evidence check']:['Supervisor','Select tools','Evidence check','Compose answer']
 for(const label of stages)trace({label,state:'pending'})
 el('metrics').textContent='Run a request to see actual steps and timings.'
 el('clock').textContent=''
 el('runstatus').textContent='Ready to run'
 output.hidden=true;output.replaceChildren()
}
function notice(){
 el('notice').textContent=mode==='match'?'Your job description stays in this browser. Only recognized skills are compared.':
 mode==='tools'?'Read-only JSON-RPC call to this site. The tool and arguments are sent to the server.':
 engine.value==='groq'?'Your question and selected portfolio records will be sent to Groq.':
 engine.value==='local'?(localState==='available'?'Answers are generated on this device.':'Your browser may download a language model when you run this request.'):'Searches portfolio records locally. GitHub activity fetches public updates.'
}
const nowTool=()=>tools.find(t=>t.name===tool.value)
function changeMode(next,keep=false){
 if(busy)return
 mode=next
 modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
 el('providers').hidden=mode!=='ask'
 el('toolbox').hidden=mode!=='tools'
 const selected=nowTool(),key=selected.inputSchema.required[0]
 el('tooldesc').textContent=selected.description
 el('inputbox').hidden=mode==='tools'&&!key
 input.required=!el('inputbox').hidden
 if(!keep)input.value=''
 input.maxLength=mode==='match'||mode==='tools'&&key==='description'?8000:600
 input.rows=mode==='match'?6:3
 input.placeholder=mode==='ask'?'How does Ankush use LangGraph?':mode==='match'?'Paste a job description or choose an example…':key==='description'?samples.match[0][1]:key==='project'?'InferX':'Agentic AI'
 el('promptlabel').textContent=mode==='ask'?'Ask a question':mode==='match'?'Job description':key==='description'?'Job description':key==='project'?'Project name':'Search query'
 run.textContent=mode==='ask'?'Ask Ankush':mode==='match'?'Match skills':'Run tool'
 el('suggestions').replaceChildren()
 for(const [name,value] of samples[mode]||[]){
  const b=create('button',name);b.type='button'
  b.onclick=()=>{if(!busy){input.value=value;input.focus()}}
  el('suggestions').append(b)
 }
 ready();notice()
}
for(const t of tools)tool.add(new Option(t.name,t.name))
tool.onchange=()=>changeMode('tools')
modes.forEach(b=>b.onclick=()=>changeMode(b.dataset.mode))
el('showtools').onclick=()=>changeMode('tools')
engine.onchange=notice
el('reset').onclick=()=>{previous=null;history=[];changeMode(mode)}
for(const b of document.querySelectorAll('.ask'))b.onclick=()=>{
 if(!busy&&mode!=='ask')changeMode('ask')
 el('lab').scrollIntoView({behavior:motion()})
 input.focus({preventScroll:true})
}
const quick=document.querySelector('.quick')
const position=()=>quick.hidden=el('lab').getBoundingClientRect().bottom>100
addEventListener('scroll',position,{passive:true});position()
changeMode('ask')
async function availability(){
 const choice=engine.options[1]
 try{localState=await window.LanguageModel.availability()}catch{}
 choice.disabled=!['available','downloadable','downloading'].includes(localState)
 choice.textContent='On-device AI'+(choice.disabled?' · Unavailable':localState==='available'?'':' · Download')
 try{
  const {groq}=await (await fetch('/api/config')).json()
  engine.options[2].disabled=!groq
  engine.options[2].textContent=groq?'Groq':'Groq · Key needed'
 }catch{engine.options[2].textContent='Groq · Offline'}
}
availability()
async function cloud(q,docs,signal,update,stats){
 const response=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,task:docs.length?'answer':'plan',ids:docs.map(d=>d.id)}),signal})
 if(!response.ok)throw Error('Groq is unavailable.')
 let buf='',value='',complete=false
 for await(const chunk of response.body.pipeThrough(new TextDecoderStream())){
  const lines=(buf+chunk).split('\n');buf=lines.pop()
  for(const row of lines){
   if(!row.startsWith('data:'))continue
   const data=row.slice(5).trim()
   if(data==='[DONE]'){complete=true;continue}
   const event=JSON.parse(data)
   const part=event.choices?.[0]?.delta?.content
   const usage=event.x_groq?.usage||event.usage
   if(usage?.total_tokens)stats.tokens=(stats.tokens||0)+usage.total_tokens
   if(part){value+=part;update(value)}
  }
 }
 if(!complete)throw Error('Incomplete generation')
 return value
}
async function local(q,docs,signal,update,stats){
 const model=await window.LanguageModel.create({signal,initialPrompts:[{role:'system',content:docs.length?instructions:planPrompt}],monitor(m){m.addEventListener('downloadprogress',e=>{el('runstatus').textContent='Downloading '+Math.round(e.loaded*100)+'%'})}})
 try{
  let value=''
  for await(const chunk of model.promptStreaming(docs.length?modelInput(q,docs):JSON.stringify({question:q}),{signal})){
   value=chunk.startsWith(value)?chunk:value+chunk;update(value)
  }
  if(Number.isFinite(model.contextUsage))stats.context=model.contextUsage
  localState='available';engine.options[1].textContent='On-device AI';notice()
  return value
 }finally{model.destroy()}
}
function heading(title){
 output.hidden=false
 const header=create('div',undefined,'resulthead')
 const copy=create('button','Copy report')
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText([...output.children].slice(1).map(x=>x.innerText).join('\n')+'\n'+[...new Set([...output.querySelectorAll('a')].map(a=>a.href))].join('\n'));copy.textContent='Copied'}
  catch{const r=document.createRange();r.selectNodeContents(output);getSelection().removeAllRanges();getSelection().addRange(r);copy.textContent='Text selected'}
 }
 header.append(create('h3',title),copy);output.replaceChildren(header)
}
function renderMatch(m){
 heading(m.recognized?m.demonstrated+' of '+m.recognized+' recognized skills have evidence':'No recognized skills')
 if(!m.recognized){output.append(create('p','Try including specific tools, languages or techniques, such as Python, RAG or C++.'));return}
 output.append(create('p',m.note,'footnote'))
 for(const row of m.rows){
  const line=create('div',undefined,'fact'),sources=create('div')
  const hits=row.sources.map(id=>m.docs.find(d=>d.id===id))
  for(const [i,doc] of hits.entries()){if(i)sources.append(' · ');sources.append(link(doc.title,doc.url))}
  line.append(create('strong',row.skill),create('span',hits.length?'Documented':'No evidence found',hits.length?'hit':'gap'),sources)
  output.append(line)
 }
 if(m.projects.length)output.append(create('h4','Projects to discuss'))
 for(const p of m.projects){
  const item=create('p');item.append(link(p.title,p.url),' · '+p.hits.join(', '),document.createElement('br'),p.question);output.append(item)
 }
 if(m.gaps.length)output.append(create('p','Ask directly about '+m.gaps.join(', ')+'. The available sources don’t establish experience with these skills.'))
}
function showDocs(docs){
 const list=create('div',undefined,'sources')
 docs.forEach((d,i)=>{
  const item=create('article')
  item.append(link('['+(i+1)+'] '+d.title,d.url),create('p',d.summary))
  if(d.detail)item.append(create('p',d.detail))
  list.append(item)
 })
 output.append(list)
}
async function answer(q,result,controller,stats){
 const {docs,warning}=result
 heading('Portfolio evidence')
 const label=create('p',q,'tagline');output.append(label)
 if(result.plannerError)output.append(create('p','Model planning failed. The local router selected the tools.','footnote'))
 if(warning)output.append(create('p',warning))
 if(!docs.length){output.append(create('p','I couldn’t verify that from the available sources. Try a project name or ask about an internship.'),link('Contact Ankush','#contact'));previous=null;return}
 previous=docs[0].id
 let generated=''
 if(engine.value!=='search'&&!warning&&!docs.some(d=>d.id.startsWith('gh'))){
  const provider=engine.value==='local'?'On-device AI':'Groq'
  const t=performance.now();trace({label:provider,state:'running'})
  const p=create('p','Generating a summary…');output.append(p)
  try{
   const ask=engine.value==='local'?local:cloud
   const update=value=>{stats.first??=performance.now()-start;p.textContent=value}
   const text=await ask(q,docs,controller.signal,update,stats)
   if(!checkCitations(text,docs))throw Error('Invalid references')
   p.textContent=text;generated=text
   label.textContent=provider+' · '+q
   trace({label:provider,state:'done',ms:performance.now()-t})
   output.append(create('p','AI summary. Check the cited records below.','footnote'))
  }catch{
   trace({label:provider,state:'failed',ms:performance.now()-t})
   p.textContent='No usable AI summary was returned. Showing portfolio records instead.'
  }
 }
 const renderStart=performance.now()
 showDocs(docs)
 trace({label:'Show sources',state:'done',ms:performance.now()-renderStart})
 history.unshift({q,generated,docs})
 history.length=Math.min(5,history.length)
 if(history.length>1){
  const detail=create('details');detail.append(create('summary','Earlier questions in this tab'))
  for(const h of history.slice(1)){
   detail.append(create('h4',h.q))
   if(h.generated)detail.append(create('p',h.generated))
   h.docs.forEach(d=>detail.append(link(d.title,d.url),create('p',d.summary)))
  }
  output.append(detail)
 }
}
async function inspect(q,stats,signal){
 const t=nowTool(),key=t.inputSchema.required[0],args=key?{[key]:q}:{}
 const request={jsonrpc:'2.0',id:++generation,method:'tools/call',params:{name:t.name,arguments:args}}
 trace({label:'Validate arguments',state:'done',ms:performance.now()-start})
 trace({label:'Run tool',state:'running',tool:t.name})
 stats.calls=1
 const reply=await (await fetch('/api/tools',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal})).json()
 const end=performance.now()
 const failed=reply.error||reply.result?.isError
 trace({label:'Run tool',state:failed?'failed':'done',tool:t.name,ms:end-start})
 heading(failed?'Tool error':'Tool response')
 output.append(create('p','This console uses the same JSON-RPC handler as POST /mcp.','footnote'))
 const data=reply.result?.content?.[0]?.text
 const details=create('details');details.append(create('summary','View JSON-RPC request'),create('pre',JSON.stringify(request,null,2)))
 output.append(details,create('pre',failed?data||reply.error.message:JSON.stringify(JSON.parse(data),null,2)))
 trace({label:'Return JSON',state:'done',ms:performance.now()-end})
 return !failed
}
let ctrl
el('labform').onsubmit=async e=>{
 e.preventDefault()
 if(busy){ctrl?.abort();return}
 const q=input.value.trim()
 if(input.required&&!q){input.focus();return}
 busy=true;start=performance.now();ctrl=new AbortController()
 const stats={calls:0,retries:0}
 const controls=[input,engine,tool,el('reset'),...modes]
 controls.forEach(c=>c.disabled=true)
 const text=run.textContent;run.textContent='Cancel'
 el('events').replaceChildren();records.clear();output.hidden=true
 el('runstatus').dataset.running='true';el('runstatus').textContent='Running'
 el('metrics').textContent='Collecting timings…'
 let status='Complete'
 try{
  if(mode==='tools'){if(!await inspect(q,stats,ctrl.signal))status='Tool unavailable'}
  else{
   const modelPlan=engine.value==='search'?null:query=>(engine.value==='local'?local:cloud)(query,[],ctrl.signal,()=>{},stats)
   const result=await runAgents({text:q,mode,previous,modelPlan},trace)
   if(ctrl.signal.aborted)throw Error()
   Object.assign(stats,{calls:result.calls,retries:result.retries,sources:result.docs.length})
   if(mode==='match'){
    const began=performance.now()
    renderMatch(result.match)
    trace({label:'Render report',state:'done',ms:performance.now()-began})
   }else await answer(q,result,ctrl,stats)
  }
 }catch{
  status='Could not finish'
  heading('Request interrupted');output.append(create('p','Check your connection or try a shorter request.'))
 }finally{
  if(ctrl.signal.aborted){status='Cancelled';output.hidden=true}
  for(const item of records.values())if(item.className==='running'){item.className='failed';item.querySelector('small').textContent=status}
  const info=[stats.calls+' tool calls',stats.retries+' retries']
  if(stats.sources!==undefined)info.push(stats.sources+' sources')
  if(stats.first!==undefined)info.push('First token '+fmt(stats.first))
  if(stats.tokens)info.push(stats.tokens+' tokens')
  if(stats.context)info.push(stats.context+' context tokens')
  el('clock').textContent=fmt(performance.now()-start)
  el('metrics').textContent=info.join(' · ')
  el('runstatus').dataset.running='false';el('runstatus').textContent=status
  busy=false;controls.forEach(c=>c.disabled=false);run.textContent=text
  if(!output.hidden){
   output.focus({preventScroll:true})
   const offset=Math.min(315,innerHeight*.34)
   scrollTo({top:scrollY+output.getBoundingClientRect().top-offset,behavior:motion()})
  }
 }
}
input.onkeydown=e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey||mode==='ask'&&!e.shiftKey)&&!e.isComposing){e.preventDefault();el('labform').requestSubmit()}}

