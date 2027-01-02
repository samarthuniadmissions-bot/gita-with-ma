/* Saarthi's neural engines are loaded only after a learner submits a question.
   Runtime and weights are public, pinned and cached by the browser.
   The worker receives only the public lesson context and that learner's question. */
const TRANSFORMERS_URL='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
const MODELS={
 quick:{task:'question-answering',model:'onnx-community/mobilebert-uncased-squad-v2-ONNX',revision:'a8d7291835b8b6481505577f2aa98db0d3a4f601',device:'wasm',dtype:'q8'},
 deep:{task:'text-generation',model:'onnx-community/Qwen2.5-0.5B-Instruct',revision:'22942cb7d7ba4cc81bb4673549ca4d4614469b5e',device:'wasm',dtype:'q8'}
};
let runtime=null,engine=null,engineKind='',inFlight=false;
const send=(id,type,extra={})=>self.postMessage({id,type,...extra});
function progress(id,kind,p){
 if(p.status==='progress'&&Number.isFinite(p.progress))send(id,'progress',{phase:'downloading',percent:Math.max(0,Math.min(100,Math.floor(p.progress))),file:String(p.file||'')});
 else if(p.status==='initiate')send(id,'progress',{phase:'preparing',file:String(p.file||'')});
}
async function load(id,kind){
 if(engine&&engineKind===kind)return engine;
 if(engine){await engine.dispose();engine=null;engineKind='';}
 if(!runtime){
  runtime=await import(TRANSFORMERS_URL);
  runtime.env.allowLocalModels=false;
  runtime.env.useBrowserCache=true;
  // Single-threaded WASM is supported even when a page isn't cross-origin isolated.
  runtime.env.backends.onnx.wasm.numThreads=1;
 }
 const config=MODELS[kind];let {device,dtype}=config;
 if(kind==='deep'&&self.navigator?.gpu){
  try{const adapter=await self.navigator.gpu.requestAdapter();if(adapter){device='webgpu';dtype='q8';}}catch{}
 }
 const opts={revision:config.revision,device,dtype,progress_callback:p=>progress(id,kind,p)};
 try{engine=await runtime.pipeline(config.task,config.model,opts);}
 catch(err){
  // Some GPUs expose WebGPU but cannot initialize a particular ONNX model.
  // Transparently retry using the CPU only once; errors stay visible to the pupil.
  if(device!=='webgpu')throw err;
  send(id,'progress',{phase:'cpu'});
  engine=await runtime.pipeline(config.task,config.model,{...opts,device:'wasm',dtype:'q8'});
 }
 engineKind=kind;send(id,'progress',{phase:'answering'});return engine;
}
const norm=s=>String(s||'').toLocaleLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/\s+/g,' ').trim();
async function extract(id,model,question,sources){
 let best=null;
 // A separate candidate for each actual lesson source prevents mixed attribution.
 for(const source of sources.slice(0,4)){
  const result=await model(question,source.text,{top_k:1});
  const item=Array.isArray(result)?result[0]:result;
  const answer=String(item?.answer||'').trim(),score=Number(item?.score||0);
  if(!answer||!Number.isFinite(score)||score<.20||answer.length>source.text.length)continue;
  // Prefer exact substring evidence, never invent a quote.
  if(!norm(source.text).includes(norm(answer)))continue;
  if(!best||score>best.score)best={answer,score,label:source.label,source:source.text};
 }
 // This model isn't calibrated as a generative teacher; low-confidence / non-span answers are left unanswered.
 if(!best){send(id,'result',{kind:'quick',found:false});return;}
 send(id,'result',{kind:'quick',found:true,...best});
}
async function generate(id,model,messages){
 const streamer=new runtime.TextStreamer(model.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:text=>{if(text)send(id,'delta',{text})}});
 const result=await model(messages,{max_new_tokens:150,do_sample:false,repetition_penalty:1.1,streamer});
 const generated=result?.[0]?.generated_text;
 const last=Array.isArray(generated)?generated.filter(x=>x.role==='assistant').at(-1)?.content:undefined;
 const answer=String(last||'').trim();
 if(!answer)throw Error('No answer was produced.');
 send(id,'result',{kind:'deep',text:answer});
}
self.onmessage=async ({data})=>{
 const {id,kind,question,sources,messages}=data||{};
 if(!Number.isInteger(id)||!Object.hasOwn(MODELS,kind)||inFlight)return;
 inFlight=true;
 try{
  const model=await load(id,kind);
  send(id,'progress',{phase:'answering'});
  if(kind==='quick'){
   if(typeof question!=='string'||!question.trim()||question.length>1000||!Array.isArray(sources))throw Error('Invalid question.');
   await extract(id,model,question,sources);
  }else{
   if(!Array.isArray(messages))throw Error('Invalid question context.');
   await generate(id,model,messages);
  }
 }catch(error){send(id,'error',{message:'The local AI could not load or finish on this device.'});}
 finally{inFlight=false;}
};
