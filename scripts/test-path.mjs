import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const context=vm.createContext({console,location:{hash:'#chapter/1/0',pathname:'/'},localStorage:{getItem:()=>null,setItem:()=>{}},sessionStorage:{},Saarthi:{markup:()=>''}});
for(const path of ['public/data.js','public/hindi.js','public/listen.js'])vm.runInContext(fs.readFileSync(path,'utf8'),context);
vm.runInContext(fs.readFileSync('public/app.js','utf8').replace(/\ninit\(\)\s*$/,''),context);
for(let c=1;c<=18;c++){
 const groups=vm.runInContext('Math.ceil(chapter('+c+').length/5)',context);
 for(let g=0;g<groups;g++){
  const html=vm.runInContext('journey('+c+','+g+')',context);
  assert.equal((html.match(/class="chapter-transition-card chapter-intro-video"/g)||[]).length,c===2&&g===0?1:0,'Unexpected intro count c='+c+' g='+g);
  assert.equal((html.match(/class="chapter-ending"/g)||[]).length,c===1&&g===groups-1?1:0,'Conclusion placed outside final Chapter 1 group');
  assert(!/mobileFilm|entry-roman|sa-Latn|Roman-letter pronunciation|Reading script/.test(html),'Duplicate shortcut or roman display');
  assert.equal((html.match(/class="readList"/g)||[]).length,1);
 }
}
const total=vm.runInContext('verses.length',context);
for(let i=0;i<total;i++){
 const html=vm.runInContext('study('+i+',0)',context);
 assert(!/sa-Latn|Roman-letter pronunciation|Reading script|script-picker/.test(html),'Unexpected Roman reading option on '+i);
 assert(html.includes('readingLines')&&html.includes('Meaning'),'Missing Sanskrit/meaning at '+i);
}
const conclusion=vm.runInContext('conclusionPage()',context);
assert.equal((conclusion.match(/<video /g)||[]).length,1);
assert(conclusion.includes('/api/chapter1/conclusion.mp4')&&conclusion.includes('Begin Adhyaya 2'));
vm.runInContext('state.done=[46];state.last=[46,7]',context);
assert(vm.runInContext('finished(46)',context).includes('#conclusion/1'));
console.log('All 18 chapter paths, all '+total+' verse pages, unique intro and Chapter 1 conclusion verified; no Roman reading UI.');
