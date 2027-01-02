import vm from 'node:vm';import fs from 'node:fs';import assert from 'node:assert/strict';
const c=vm.createContext({localStorage:{getItem:()=>null,setItem:()=>{}},console});
vm.runInContext(fs.readFileSync('public/listen.js','utf8'),c);
const count=vm.runInContext('DUB_START_SECONDS.length',c);assert.equal(count,47);
for(let i=0;i<count;i++){
 const s=vm.runInContext('DUB_START_SECONDS['+i+']',c);
 for(const lang of ['en','gu','mr','bn','ta','es','pt','de','fr','it','ja']){
  c.lang=lang;c.i=i;c.t=s-.001;assert.equal(vm.runInContext('canUseDub(i,t,lang,true,true)',c),false);
  c.t=s;assert.equal(vm.runInContext('canUseDub(i,t,lang,true,true)',c),true);
  assert.equal(vm.runInContext('canUseDub(i,t,lang,false,true)',c),false);
  assert.equal(vm.runInContext('canUseDub(i,t,lang,true,false)',c),false);
  assert.equal(vm.runInContext('canUseDub(i,t,"hi",true,true)',c),false);
 }
}
assert.equal(vm.runInContext('canUseDub(47,100,"en",true,true)',c),false);
console.log('All 517 Chapter 1 language/boundary combinations preserve original audio until a ready, aligned explanation; Hindi and unknown boundaries never switch.');
