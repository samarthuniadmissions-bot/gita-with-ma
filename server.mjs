const catalogue={"/api/video/34": {"id": "ac7f8617469a95a14b0f1814f61c7ea6345174de362410ca68c9d118e065c36b", "size": 74579721, "chunk": 2097152, "label": "1.35"}, "/api/video/1": {"id": "e8df906ff5c8a3247c898c0a2046d51def2640d8e2af6f49089694282edab1f6", "size": 191140795, "chunk": 2097152, "label": "1.2"}, "/api/video/11": {"id": "0255469f26195c1e68e8caf9db3e9feb071490e1b1a3e58c8d97bf7e2de58852", "size": 173718903, "chunk": 2097152, "label": "1.12"}, "/api/video/10": {"id": "0487586928456f0cf9d81fd69e6b5c5577f97d44c9a0b6fc5c0a440386dd9883", "size": 162168870, "chunk": 2097152, "label": "1.11"}, "/api/video/39": {"id": "89e0ea5d26229dd79773aa58c33986f12d80285346c6fcca8b5af780241b0291", "size": 88009880, "chunk": 2097152, "label": "1.40"}, "/api/video/37": {"id": "9a9147e908df7f47dff2bf5dcb6ad94b3af1cbcfe0eeb9d35758b781cce2cf85", "size": 75079413, "chunk": 2097152, "label": "1.38"}, "/api/video/38": {"id": "ebc23e3c6c2955188044d68f63007b25b2f5283661aced7712eee4fa5495984d", "size": 67944157, "chunk": 2097152, "label": "1.39"}, "/api/video/36": {"id": "f402379660cab35706941499685515f2475f81dad15d61f7153ea32de7036b71", "size": 74396653, "chunk": 2097152, "label": "1.37"}, "/api/video/9": {"id": "d12f8534ec89a50e31cd9984c2eeee13b0f4e464fcdef6eb3e65ce348d276980", "size": 172620271, "chunk": 2097152, "label": "1.10"}, "/api/video/35": {"id": "04305bcbd4e9114aa15433c2dfb5b68a2225167bbe9ee93a184ffc7af08d9677", "size": 69034240, "chunk": 2097152, "label": "1.36"}, "/api/video/0": {"id": "f4a5c4cc86f7f1e05fcea661869a61c4936f1f066237127129adc46242a06c71", "size": 210630875, "chunk": 2097152, "label": "1.1"}, "/api/special/take": {"id": "90e5c3ada0c5ca8fedc3c3c658bd2bdbb35ef562372a0399b6d9456474daf1b5", "size": 143007204, "chunk": 2097152, "label": "take"}, "/api/first/first.mp4": {"id": "f4a5c4cc86f7f1e05fcea661869a61c4936f1f066237127129adc46242a06c71", "size": 210630875, "chunk": 2097152, "label": "1.1"}, "/api/first/full.mp4": {"id": "f4a5c4cc86f7f1e05fcea661869a61c4936f1f066237127129adc46242a06c71", "size": 210630875, "chunk": 2097152, "label": "1.1"}, "/api/second/full.mp4": {"id": "e8df906ff5c8a3247c898c0a2046d51def2640d8e2af6f49089694282edab1f6", "size": 191140795, "chunk": 2097152, "label": "1.2"}}
const clip34={"id": "03ffaf00e3f0b6a56b5f0d29263d028f16360652aefabe0513cd54d7285a42eb", "size": 60509735, "chunk": 2097152}
const second={"id": "f57c96bd2e9d75fce4ec8ea6ab8e6aecec3e835536d68ec7648430bf06377d65", "size": 65549078, "chunk": 2097152}
const original={"id": "c0ec5929ddf0d5bc5eedaebdedc6b2cc0250e7c21d4adc122a73723f6cc81a06", "size": 71810147, "chunk": 2097152}
export default {async fetch(req,env){
const url=new URL(req.url), path=url.pathname, head=req.method==='HEAD', write=req.method==='PUT'
const error=status=>new Response(null,{status})
if(path.startsWith('/bhagavad-gita/')&&path!=='/bhagavad-gita/1/1'){
 const decode=k=>new TextDecoder().decode(Uint8Array.from(atob(assets[k]),c=>c.charCodeAt(0)))
 const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const list=JSON.parse(decode('/data.js').split('const verses=')[1].trim().replace(/;$/,''))
 const route=([c,n])=>'/bhagavad-gita/'+c+'/'+n
 const i=list.findIndex(v=>route(v)===path)
 if(i<0)return error(404)
 const [c,n,sa]=list[i],meaning=list[i].at(-1),title='Bhagavad Gita '+c+'.'+n+' | Gita with Ma'
 const canonical='https://ma-teaches-geeta.rishika3008.chatgpt.site'+path
 const video=catalogue['/api/video/'+i]||i===33?'<video controls playsinline preload="none" src="/api/video/'+i+'"></video>':''
 const links=[i-1,i+1].filter(k=>list[k]).map(k=>'<a href="'+route(list[k])+'">Shloka '+list[k][0]+'.'+list[k][1]+'</a>').join(' · ')
 const page=decode('/index.html').replace(/<title>.*?<\/title>/,'<title>'+title+'</title>').replace(/<link rel="canonical".*?>/,'<link rel="canonical" href="'+canonical+'">').replace(/<meta property="og:[^>]+>/g,'').replace(/<meta name="description".*?>/,'<meta name="description" content="'+escape(meaning.slice(0,155))+'">').replace(/<main>.*?<\/main>/s,'<main><article class="wrap narrow"><h1>'+title+'</h1><p lang="sa">'+escape(sa).replaceAll('\n','<br>')+'</p><p>'+escape(meaning)+'</p>'+video+'<nav>'+links+'</nav></article></main>')
 return new Response(head?null:page,{headers:{'Content-Type':'text/html; charset=utf-8'}})
}
if(!path.startsWith('/api/')){
const file=path==='/bhagavad-gita/1/1' ? '/lesson.html':path==='/'?'/index.html':path
if(!Object.hasOwn(assets,file))return error(404)
let type={svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',txt:'text/plain',xml:'application/xml',html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',webp:'image/webp',ttf:'font/ttf'}[file.split('.').pop()]
return new Response(head?null:Uint8Array.from(atob(assets[file]),x=>x.charCodeAt(0)),{headers:{'Content-Type':type,'Cache-Control':'private, max-age=0, must-revalidate'}})
}
let id=req.headers.get('oai-authenticated-user-id'),b=env.BUCKET

if((head||req.method==='GET')&&Object.hasOwn(catalogue,path)&&(!id||!path.startsWith('/api/video/')))return enhanced(req,b,catalogue[path])
if((head||req.method==='GET')&&(path==='/api/second/full.mp4'||(path==='/api/video/1'&&!id)))return enhanced(req,b,second)
if((head||req.method==='GET')&&path==='/api/video/33'&&!id)return enhanced(req,b,clip34)
if(head||req.method==='GET'){
 if(['/api/first/full.mp4','/api/first/first.mp4'].includes(path)||(path==='/api/video/0'&&!id))return enhanced(req,b)
 if(path==='/api/first/lite.mp4')return serve('first.mp4',req)
 if(path.startsWith('/api/first/')&&Object.hasOwn(media,path.slice(11)))return serve(path.slice(11),req)
}
if(!id)return error(401)
if(write&&req.headers.get('origin')!==url.origin)return error(403)
if(!write&&req.method!=='GET'&&!head)return error(405)
const teacher=Boolean(env.TEACHER_EMAIL)&&req.headers.get('oai-authenticated-user-email')?.toLowerCase()===env.TEACHER_EMAIL.toLowerCase()
if(path==='/api/state'){
let key='learners/'+id
if(write){
if(Number(req.headers.get('content-length'))>500000)return error(413)
let state=await req.json()
await b.put(key,JSON.stringify(state))
return error(204)}
const data=await b.get(key)
return Response.json({id,teacher,state:data?await data.json():{}},{headers:{'Cache-Control':'no-store'}})
}
if(path.startsWith('/api/first/')&&!write){
 const file=path.split('/').pop()
 if(!Object.hasOwn(media,file))return error(404)
 return serve(file,req)
}
if(!/^\/api\/video\/\d{1,3}$/.test(path))return error(404)
const key=path.slice(5)
if(write){
if(!teacher)return error(403)
let contentType=req.headers.get('Content-Type')
if(!['video/mp4','video/webm'].includes(contentType))return error(415)
if(Number(req.headers.get('Content-Length'))>95000000)return error(413)
await b.put(key,req.body,{httpMetadata:{contentType}})
return error(204)}
const obj=head?await b.head(key):await b.get(key,{range:req.headers})
if(!obj&&Object.hasOwn(catalogue,path))return enhanced(req,b,catalogue[path])
if(!obj)return key==='video/0'?enhanced(req,b):key==='video/1'?enhanced(req,b,second):key==='video/33'?enhanced(req,b,clip34):error(404)
let headers=new Headers({'Content-Type':obj.httpMetadata.contentType,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes','Content-Length':String(obj.size)})
if(obj.range&&obj.range.length!=null){
let {offset,length}=obj.range
headers.set('Content-Range','bytes '+offset+'-'+(offset+length-1)+'/'+obj.size)
headers.set('Content-Length',String(length))
return new Response(obj.body,{status:206,headers})
}
return new Response(head?null:obj.body,{headers})
}}

function serve(file,req){
 const {size,chunks}=media[file]
 const headers=new Headers({'Content-Type':file.endsWith('mp4')?'video/mp4':file.endsWith('m4a')?'audio/mp4':file.endsWith('vtt')?'text/vtt; charset=utf-8':'audio/mpeg','Accept-Ranges':'bytes','Cache-Control':'private, no-store','X-Lesson':source.label==='1.1'||source===original?'first':source===second||source.label==='1.2'?'second':source.label||'1.34'})
 const head=req.method==='HEAD'
 const range=!head&&/^bytes=(\d*)-(\d*)$/.exec(req.headers.get('Range')||'')
 let a=0,z=size-1
 if(range){
  if(range[1]){a=+range[1];if(range[2])z=Math.min(z,+range[2])}
  else a=Math.max(0,size-Number(range[2]))
  if(a>z)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
  headers.set('Content-Range','bytes '+a+'-'+z+'/'+size)
 }
 headers.set('Content-Length',String(z-a+1))
 const result=head?null:new Uint8Array(z-a+1)
 if(result)for(let j=Math.floor(a/49152);j<=Math.floor(z/49152);j++){
  const start=j*49152
  const raw=atob(chunks[j])
  for(let k=Math.max(a,start);k<=Math.min(z,start+raw.length-1);k++)result[k-a]=raw.charCodeAt(k-start)
 }
 return new Response(result,{status:range?206:200,headers})
}
async function enhanced(req,b,source=original){
 const head=req.method==='HEAD',size=source.size,chunk=source.chunk
 const range=!head&&/^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range')||'')
 let a=0,z=size-1
 const headers=new Headers({'Content-Type':'video/mp4','Accept-Ranges':'bytes','Cache-Control':'public,max-age=1800','X-Lesson':source.label==='1.1'||source===original?'first':source===second||source.label==='1.2'?'second':source.label||'1.34','ETag':'"'+source.id+'"'})
 if(range){
 if(range[1]){a=Number(range[1]);if(range[2])z=Math.min(z,+range[2])}
 else a=Math.max(0,size-Number(range[2]))
 if(a>z)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 headers.set('Content-Range','bytes '+a+'-'+z+'/'+size)
 }
 headers.set('Content-Length',String(z-a+1))
 let pos=a
 const stream=head?null:new ReadableStream({async pull(ctrl){
 if(pos>z){ctrl.close();return}
 const i=Math.floor(pos/chunk),offset=pos%chunk,length=Math.min(chunk-offset,z-pos+1)
 const part=await b.get('lessons/'+source.id+'/'+i,{range:{offset,length}})
 if(!part)throw Error('Video segment unavailable')
 const bytes=new Uint8Array(await part.arrayBuffer())
 if(bytes.length!==length)throw Error('Incomplete video segment')
 ctrl.enqueue(bytes);pos+=length
 }})
 return new Response(stream,{status:range?206:200,headers})
}
