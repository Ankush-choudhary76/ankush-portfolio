import {github,projects,jobs} from './engine.js'
export {icon}
const $=selector=>document.querySelector(selector)
const icons={
brief:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V3h8v4M2 12q10 4 20 0M12 13v3"/>',
download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
layers:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
spark:'<path d="M10 4C9 12 8 13 2 14c6 1 7 2 8 8 1-6 2-7 8-8-6-1-7-2-8-10ZM19 2v6m-3-3h6"/>',
mail:'<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
pin:'<path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4"/>',
moon:'<path d="M21 13a9 9 0 1 1-10-10A8 8 0 0 0 21 13Z"/>',
github:'<path fill="currentColor" stroke="none" d="M12 .7a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56v-2.15c-3.21.69-3.89-1.37-3.89-1.37-.53-1.34-1.29-1.69-1.29-1.69-1.04-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.73-1.54-2.56-.29-5.25-1.27-5.25-5.7 0-1.26.46-2.29 1.19-3.1-.12-.3-.51-1.47.12-3.06 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.69.42.36.79 1.06.79 2.14v3.18c0 .31.21.67.79.56A11.5 11.5 0 0 0 12 .7"/>',
linkedin:'<path fill="currentColor" stroke="none" d="M3.5 1.5h17a2 2 0 0 1 2 2v17a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2v-17a2 2 0 0 1 2-2Z"/><path stroke="var(--bg)" stroke-width="3" d="M6.4 10.4v7.8m0-12.3v.2m5 4.3v7.8m0-4.4c0-5.4 6.3-5.4 6.3-.6v5"/>',
close:'<path d="m5 5 14 14M5 19 19 5"/>',menu:'<path d="M3 7h18M3 17h18"/>',
pause:'<path stroke-width="3.5" d="M8 5v14M16 5v14"/>',play:'<path fill="currentColor" d="m6 4 14 8-14 8Z"/>',
copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H3V3h13v2"/>',
cap:'<path d="m1 9 11-5 11 5-11 5zM5 11v6q7 6 14 0v-6m4-2v8"/>',
star:'<path d="m12 2 3 6.5 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
code:'<path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18"/>',
send:'<path d="m2 10 20-8-8 20-3-9zM11 13 22 2"/>'}
function icon(key){return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
function theme(value){
 document.documentElement.dataset.theme=value
 $('#theme').innerHTML=icon(value==='light'?'moon':'sun')
 $('#theme').setAttribute('aria-label',value==='light'?'Use dark theme':'Use light theme')
 try{localStorage.setItem('theme',value)}catch{}
}
theme(document.documentElement.dataset.theme||'dark')
$('#theme').onclick=()=>theme(document.documentElement.dataset.theme==='light'?'dark':'light')
const menu=open=>{$('#links').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open);$('#menu').innerHTML=icon(open?'close':'menu')}
$('#menu').onclick=()=>menu(!$('#links').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const links=[...document.querySelectorAll('nav a')]
function active(){
 const selected=window.innerHeight+scrollY>=document.body.scrollHeight-3?links.at(-1):links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.32).at(-1)||links[0]
 links.forEach(a=>a===selected?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',active,{passive:true})
active()

$('#jobs').innerHTML=jobs.map(([date,title,org,desc])=>'<article class="job"><small>'+date+'</small><h3>'+title+'</h3><strong>'+org+'</strong><p>'+desc+'</p></article>').join('')
const covers={
 'InferX':['inferx','An InferX processor receiving parallel streams of data on a circuit board'],
 'BharatTraffic-AI':['bharattraffic','Detection boxes around a car, auto-rickshaw and scooter near Hawa Mahal in Jaipur'],
 'multimodal-fashion-retrieval':['fashion','Visual search results for a yellow rain jacket'],
 'ScanSense-AI':['scansense','Chest X-ray, medical report and a chat bubble'],
 'ProviderSyncAI':['providersync','Verified healthcare provider profiles connected to map locations'],
 'LLM-Finetuning-Rag-Optimization':['llm-rag','Highlighted passages feeding a language model with stacked adapter layers']
}
function art(i){
 const [file,description]=covers[projects[i][1]]
 return '<span class="art"><img loading="lazy" decoding="async" width="766" height="338" src="covers/'+file+'.webp" alt="Illustration of '+description+'"></span>'
}
const tags=p=>'<span class="tags">'+p[4].map(t=>'<span>'+t+'</span>').join('')+'</span>'
$('#cards').innerHTML=projects.map((p,i)=>'<button class="card" aria-haspopup="dialog" aria-label="Explore '+p[0]+'">'+art(i)+'<strong>'+p[0]+'</strong><span class="desc">'+p[2]+'</span>'+tags(p)+'</button>').join('')
document.querySelectorAll('.card').forEach((btn,i)=>btn.onclick=async()=>{
 const p=projects[i]
 $('#detail').innerHTML=art(i)+'<h2 id="projectname">'+p[0]+'</h2><p>'+p[2]+'</p><p>'+p[3]+'</p>'+tags(p)+'<a class="btn" href="'+github+'/'+p[1]+'">'+icon('github')+'View on GitHub</a><small></small>'
 $('#project').showModal();$('#project').scrollTop=0
 const meta=$('#detail small')
 try{
  const cache=sessionStorage.getItem(p[1])
  const data=cache?JSON.parse(cache):await (await fetch('https://api.github.com/repos/Ankush-choudhary76/'+p[1],{signal:AbortSignal.timeout(4000)})).json()
  if(data.pushed_at){meta.textContent='Last push on GitHub · '+new Date(data.pushed_at).toLocaleDateString('en-GB',{dateStyle:'medium'});sessionStorage.setItem(p[1],JSON.stringify({pushed_at:data.pushed_at}))}
 }catch{/* The project descriptions and source links work offline. */}
})
document.querySelectorAll('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{const b=d.getBoundingClientRect();if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close()}
})
const email=$('.mail a').textContent
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(email);$('#status').textContent='Email copied'}
 catch{const range=document.createRange();range.selectNodeContents($('.mail a'));const s=getSelection();s.removeAllRanges();s.addRange(range);$('#status').textContent='Email selected. Use the copy command.'}
 setTimeout(()=>$('#status').textContent='',3500)
}
