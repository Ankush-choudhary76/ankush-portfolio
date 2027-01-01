import './build.mjs'
import {createServer} from 'node:http'
import {Readable} from 'node:stream'
import worker from './dist/server/index.js'
const i=process.argv.indexOf('--port')
const port=Number(i>0?process.argv[i+1]:process.env.PORT||4173)
createServer(async(req,res)=>{
 try{
 const options={headers:req.headers,method:req.method}
 if(!['GET','HEAD'].includes(req.method)) Object.assign(options,{body:Readable.toWeb(req),duplex:'half'})
 const out=await worker.fetch(new Request('http://'+req.headers.host+req.url,options),{GROQ_API_KEY:process.env.GROQ_API_KEY,GROQ_MODEL:process.env.GROQ_MODEL})
 res.writeHead(out.status,Object.fromEntries(out.headers))
 if(out.body)Readable.fromWeb(out.body).pipe(res)
 else res.end()
 }catch{res.writeHead(500).end()}
}).listen(port,'127.0.0.1',()=>console.log('Server ready on port '+port))
