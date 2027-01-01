import {existsSync,readFileSync as read, mkdirSync, writeFileSync as write, readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai',{recursive:true})
const manifest=existsSync('.openai/hosting.json')?read('.openai/hosting.json','utf8'):JSON.stringify({capabilities:['mcp']})
write('dist/.openai/hosting.json',manifest)
execFileSync('python3',['package_source.py'])
const files={}
const types={webp:'image/webp',js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',pdf:'application/pdf',woff:'font/woff',txt:'text/plain',zip:'application/zip',json:'application/json'}
for(const name of [...readdirSync('public',{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>e.parentPath.slice(6)+"/"+e.name),'/Ankush-Portfolio.zip']){
 const content=types[name.split('.').pop()]
 if(!content||name.split('/').some(part=>part.startsWith('.'))) continue
 files[name]=[content,read((name.endsWith('.zip')?'dist':'public')+name).toString('base64')]
}
const moduleText=read('public/engine.js','utf8').replaceAll('export ','')+'\n'+read('server/worker.js','utf8').replace(/^import .*$/gm,'')
write('dist/server/index.js','const assets='+JSON.stringify(files)+';\n'+moduleText)
