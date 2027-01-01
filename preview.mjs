import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {extname} from 'node:path'
const files=new Set((await import('node:fs')).readdirSync('public'))
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.ttf':'font/ttf','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain'}
createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname
 if(path==='/api/state'){res.writeHead(401);return res.end()}
 if(/^\/api\/(video\/\d+(?:\/tracks(?:\/[a-z]{2}\.(?:vtt|m4a))?)?|special\/summary|first\/[a-z0-9.]+|second\/full.mp4)$/.test(path)){
  res.writeHead(307,{Location:'https://ma-teaches-geeta.rishika3008.chatgpt.site'+path});return res.end()
 }
 const name=path==='/'||/^\/bhagavad-gita\/\d+\/\d+$/.test(path)?'index.html':path.slice(1)
 if(!files.has(name)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',types[extname(name)]||'application/octet-stream')
 res.end(readFileSync('public/'+name))
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
