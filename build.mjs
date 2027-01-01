import fs from 'node:fs'
const assets={}
for(let file of fs.readdirSync('public'))assets['/'+file]=fs.readFileSync('public/'+file).toString('base64')
const media={}
for(let file of ['first.mp4',...fs.readdirSync('pronunciation').filter(f=>/^1-\d+\.mp3$/.test(f)).map(f=>'pronunciation/'+f),'recitation.mp3','hi.vtt',...['gu','mr','ta','bn','en','fr','es','pt','de','it','ja'].flatMap(x=>[x+'.vtt',x+'.m4a'])]){
 const data=fs.readFileSync(file==='first.mp4'?'first-lite.mp4':file)
 media[file]={size:data.length,chunks:[]}
 for(let pos=0;pos<data.length;pos+=49152)media[file].chunks.push(data.subarray(pos,pos+49152).toString('base64'))
}
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/.openai',{recursive:true})
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+',media='+JSON.stringify(media)+';\n'+fs.readFileSync('server.mjs'))
