/* Saarthi — a verse-specific study companion. No server model keys or hidden user-data uploads. */
globalThis.Saarthi=(()=>{
 'use strict';
 const L=(en,hi)=>typeof prefs!=='undefined'&&prefs.lang==='hi'?hi:en;
 const hiPage=()=>L(false,true);
 const svgMic='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-3 0h6"/></svg>';
 const chev='<svg class="saarthi-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m4 7 6 6 6-6"/></svg>';
 let state=null,worker=null,workerJob=null,seq=0,recognition=null,controller=null,builtinSession=null;
 const clean=x=>String(x||'').trim();
 const lesson=i=>verses[i];
 const num=i=>{const v=lesson(i);return v?v[0]+'.'+v[1]:''};
 const altName=i=>i===6||i===576?'Swami Adidevananda':'Shri Purohit Swami';
 const hin=i=>typeof hindi!=='undefined'?clean(hindi[i]):'';
 const deva=s=>/[\u0900-\u097f]/u.test(s);
 const trans=i=>clean(lesson(i)?.[5]);
 const nearby=i=>[i-2,i-1,i+1,i+2].filter(n=>lesson(n)?.[0]===lesson(i)?.[0]);
 function refs(q,i){
  return [...new Set(Array.from(String(q).matchAll(/\b(\d{1,2})[.:](\d{1,2})\b/g),m=>verses.findIndex(v=>v[0]===+m[1]&&v[1]===+m[2])).filter(n=>n>=0&&n!==i))].slice(0,2);
 }
 const facts=[
 {title:'Dating the Kurukshetra war',url:'https://www.asi.nic.in/admin/publications/ePublicationReportsDetails/download/30',text:'There is no established historical date for the Kurukshetra war described in the Mahabharata. An Archaeological Survey of India report discusses proposed dates around 3100, 1900, 1400 and 900 BCE, without establishing a definite date. Traditional chronologies and modern historical estimates differ. The Bhagavad Gita itself does not specify a calendar year.',hi:'महाभारत के कुरुक्षेत्र युद्ध की कोई सर्वमान्य ऐतिहासिक तिथि नहीं है। भारतीय पुरातत्व सर्वेक्षण की रिपोर्ट में 3100, 1900, 1400 और 900 ईसा पूर्व सहित विभिन्न प्रस्तावों का उल्लेख है। गीता स्वयं कोई वर्ष नहीं बताती।'},
 {title:'The epic and its historical setting',url:'https://www.cambridge.org/core/journals/pmla/article/abs/war-in-the-mahabharata/63C5370C7BF2FB60D3B51270747EC84B',text:'Historian Romila Thapar describes the Mahabharata as an epic with a consciousness of history, rather than a text claiming historical verification. Its literary and religious significance does not establish that every narrated event happened exactly as told.',hi:'इतिहासकार रोमिला थापर महाभारत को ऐतिहासिक चेतना वाला महाकाव्य मानती हैं; प्रत्येक घटना का ऐतिहासिक प्रमाण नहीं है।'},
 {title:'The Gita in the Mahabharata',url:'https://academic.oup.com/reference/62357/reference-article-abstract/554505713',text:'The Mahabharata narrates a dispute over the ancestral kingdom between the Pandavas and the Kauravas, cousins of the Kuru family. The Gita is Krishna’s dialogue with Arjuna immediately before the war. The first chapter introduces Arjuna’s moral crisis about fighting his relatives.',hi:'महाभारत में पांडव और कौरव कुरु वंश की दो शाखाएँ हैं। राज्य के विवाद के कारण युद्ध होता है। उससे पहले कृष्ण अर्जुन को उपदेश देते हैं।'},
 {title:'Kurukshetra and Jyotisar',url:'https://www.cambridge.org/core/books/abs/dancing-girl/vedic-age/F051E383FC9732156554D11DC68EF4EF',text:'Kurukshetra is in present-day Haryana, India, north of Delhi. Jyotisar is traditionally associated with Krishna’s teaching to Arjuna. Gita 1.1 identifies Kurukshetra as the sacred field where the two sides assembled.',hi:'कुरुक्षेत्र आज हरियाणा, भारत में है। ज्योतिसर को परंपरागत रूप से कृष्ण के अर्जुन को उपदेश देने का स्थान माना जाता है।'}
 ];
 const canon=s=>String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
 const stopWords=new Set('a an the of to it is was are were be been this that these those and or with by for from in on at as about what which who whom when where why how did do does can could should would i me my you your he his she her they their them we our explain please meaning shloka verse tell say know also more'.split(' '));
 function queryWithHistory(q,history=[]){
  const previous=history.filter(m=>m.role==='user').at(-1)?.content||'';
  return /\b(it|they|he|she|this|that|there|then|those|them)\b/i.test(q)&&!/\b(this|that)\s+(shloka|verse|chapter|lesson)\b/i.test(q)&&previous?previous+' '+q:q;
 }
 function matchedSource(i,q){
  const c=contextFor(i,q),terms=[...new Set(canon(q).match(/[a-z]{3,}/g)||[])].filter(x=>!stopWords.has(x));
  const exact=c.gloss.split(';').map(x=>x.trim()).filter(x=>{const key=canon(x.split('—')[0]);return terms.some(t=>key.includes(t)&&t.length>3)});
  if(exact.length)return {text:'Bhagavad Gita '+c.verse+' · Word meanings:\n'+exact.join('\n')+'\n\nIn this verse: '+c.alternate};
  const explicit=refs(q,i);
  if(explicit.length)return {text:explicit.map(n=>'Bhagavad Gita '+num(n)+': '+trans(n)).join('\n\n')};
  return {text:'Bhagavad Gita '+c.verse+': '+c.alternate+'\n\n'+c.others.slice(0,2).map(x=>x.verse+': '+x.meaning).join('\n\n')};
 }
 function checkLocalAnswer(i,q,answer,previous,expanded){
  if(!answer||answer.length<15)return false;
  if(expanded===q){
   const previousAnswer=previous.filter(m=>m.role==='assistant').at(-1)?.content||'';
   const a=canon(answer).replace(/[^a-z0-9 ]/g,''),b=canon(previousAnswer).replace(/[^a-z0-9 ]/g,'');
   if(a.length>55&&b.includes(a.slice(0,Math.floor(a.length*.75))))return false;
   const terms=[...new Set(canon(q).match(/[a-z]{4,}/g)||[])].filter(x=>!stopWords.has(x));
   const gloss=canon(lesson(i)[4]);
   const askedTerm=terms.find(t=>gloss.includes(t)&&t.length>4);
   if(askedTerm&&!a.includes(askedTerm)&&!deva(answer))return false;
  }
  return true;
 }
 function factualContext(i,q,history=[]){
  const text=queryWithHistory(q,history),battle=/kurukshetra|mahabharat|battle|war|युद्ध|कुरुक्षेत्र/i.test(text);
  if(!battle)return null;
  if(/\b(when|date|year|century|how long ago|which era)\b|कब|किस वर्ष|तिथि/i.test(q)&&!/how (many days|long did)|duration|कितने दिन/i.test(q))return facts[0];
  if(/\b(where|location|which state|which place)\b|कहाँ|कहां|स्थान/i.test(q))return facts[3];
  if(/\b(evidence|historically|really happen|historical proof|is it real)\b/i.test(q))return facts[1];
  return null;
 }
 function relevantVerses(i,q){
  const terms=[...new Set(canon(q).match(/[a-z0-9]{2,}/g)||[])].filter(x=>!stopWords.has(x)).slice(0,16);
  if(!terms.length)return [];
  return verses.map((v,n)=>{const vocabulary=new Set(canon(v[3]+' '+v[4]+' '+v[5]+' '+v[6]).split(/[^a-z0-9]+/));return {n,score:n===i?0:terms.reduce((x,t)=>x+(vocabulary.has(t)?1:0),0)*(v[0]===lesson(i)[0]?1.1:1)}}).filter(x=>x.score>=Math.min(2,terms.length)).sort((a,b)=>b.score-a.score).slice(0,3).map(x=>x.n);
 }
 function contextFor(i,q=''){
  const v=lesson(i);if(!v)throw Error('No lesson');
  const ch=chapters[v[0]-1],others=[...new Set([...refs(q,i),...relevantVerses(i,q),...nearby(i)])];
  return {
   i,verse:num(i),chapter:ch[0]+' ('+ch[1]+')',
   sanskrit:clean(v[2]),roman:clean(v[3]),gloss:clean(v[4]),meaning:clean(v[5]),alternate:clean(v[6]),hindi:hin(i),
   reflection:clean(ch[2]),others:others.map(n=>({verse:num(n),meaning:trans(n)}))
  };
 }
 function sourcesFor(i,q){
  const c=contextFor(i,q),around=c.others.map(v=>'Bhagavad Gita '+v.verse+': '+v.meaning).join('\n');
  return [
   {label:'Bhagavad Gita '+c.verse+' · Swami Sivananda',text:c.meaning},
   {label:'Bhagavad Gita '+c.verse+' · '+altName(i),text:c.alternate},
   {label:'Bhagavad Gita '+c.verse+' · Word meanings',text:c.gloss.split(';').map(v=>v.trim().replace('—',' means ')+'.').join(' ')},
   {label:'Chapter '+lesson(i)[0]+' · Nearby and cited verses',text:('The chapter is '+c.chapter+'.\n'+around).slice(0,2400)}
  ].filter(v=>v.text);
 }
 function systemPrompt(i,q){
  const c=contextFor(i,q);
  return [
   'You are Saarthi, a patient study companion on Maa Teaches Geeta. You are not Maa, Krishna, a guru, or a human. Answer open-ended questions about the Bhagavad Gita, Mahabharata story, historical context, philosophy and practical meaning. Answer the actual question directly, not merely the open verse.',
   'Use the lesson sources below as evidence. Distinguish wording from your interpretation. Never invent a verse quotation, scripture citation, a statement attributed to Maa, or a historical detail. Distinguish tradition from established history; explain uncertainty instead of guessing. Use previous discussion to understand follow-up questions. Answer first in natural sentences. Be respectful of different traditions. Keep answers concise (1–3 short paragraphs). Answer in Hindi if the question is in Hindi, otherwise English. Cite current or nearby verse number for any claim based on the lesson; make an everyday example clearly an example.',
   'Current verse: Bhagavad Gita '+c.verse+'; chapter: '+c.chapter,
   'Sanskrit text: '+c.sanskrit,
   'Roman transliteration: '+c.roman,
   'Swami Sivananda translation: '+c.meaning,
   altName(i)+' translation: '+c.alternate,
   c.hindi?'Hindi commentary: '+c.hindi:'',
   'Word meanings: '+c.gloss,
   'Chapter reflection prompt (not scripture): '+c.reflection,
   'Relevant verses:\n'+c.others.slice(0,5).map(v=>'Bhagavad Gita '+v.verse+': '+v.meaning.slice(0,500)).join('\n'),
   'Historical and narrative reference notes:\n'+facts.map(x=>x.title+': '+x.text+' Source: '+x.url).join('\n')
  ].filter(Boolean).join('\n\n').slice(0,9500);
 }
 function compactPrompt(i,q){
  const c=contextFor(i,q),isHistory=/kurukshetra|mahabharat|battle|war|history|historical|pandava|kaurava/i.test(q);
  return [
   'You are Saarthi, a respectful Bhagavad Gita study companion. Answer the learner’s actual question directly in plain language. Use the given evidence, distinguish interpretation from scripture and tradition from history, and admit uncertainty. Cite relevant verse numbers, not invented quotations. Give a practical example only when helpful. Answer in Hindi if asked in Hindi, otherwise in English. Keep it to two short paragraphs.',
   'Current Bhagavad Gita '+c.verse+': '+c.meaning,
   'Key words: '+c.gloss.slice(0,440),
   'Relevant verses: '+c.others.slice(0,2).map(v=>v.verse+': '+v.meaning.slice(0,400)).join('\n'),
   isHistory?facts.map(x=>x.title+': '+x.text).join('\n'):''
  ].filter(Boolean).join('\n').slice(0,3000);
 }
 function sharePrompt(i,q){
  // Do not transmit the prepared prompt automatically. The learner decides whether to copy and paste it.
  return systemPrompt(i,q)+'\n\nMy question: '+q;
 }
 const EXPLAIN_PROMPT="Explain this shloka in simple English using the lesson's exact translations and relevant context. Explain the central idea, clarify one or two important words, and give a short, respectful way I can explain it to someone else. If you give an everyday example, make clear that it is an illustration, not scripture.";
 function explanationFor(i){
  const c=contextFor(i),words=c.gloss.split(';').map(x=>x.trim()).filter(Boolean).slice(0,3);
  const nearby=c.others.map(x=>x.verse+' — '+x.meaning);
  const explanation=[
   '1. Start with the verse’s meaning ('+altName(i)+' translation):',
   c.alternate||c.meaning,
   '',
   '2. Introduce these key words from the lesson:',
   words.join('\n'),
   '',
   '3. Put the verse in context:',
   'Chapter '+lesson(i)[0]+': '+c.chapter+'.',
   nearby.length?'Read the surrounding verse '+nearby[0]:'Read the current verse carefully in its chapter.',
   '',
   '4. Help someone reflect:',
   c.reflection||'Invite them to share what they understood in their own words.',
   'Try saying the main idea in your own words, then ask what the listener notices.'
  ].join('\n');
  return {text:explanation,quote:'Swami Sivananda translation: '+c.meaning,question:EXPLAIN_PROMPT};
 }
 function markup(i){
  if(!lesson(i))return '';
  const n=num(i),heading=L('Understand and explain Shloka '+n,'श्लोक '+n+' को समझें और समझाएँ');
  return `<section class="saarthi" data-verse-index="${i}" aria-label="Saarthi">
    <button type="button" class="saarthi-head" data-saarthi="toggle" aria-expanded="false" aria-controls="saarthi-body">
      <img class="saarthi-logo" src="/favicon.svg" alt="" width="34" height="34"><span class="saarthi-launch-label">Saarthi</span>
    </button>
    <aside class="saarthi-body" id="saarthi-body" aria-label="Saarthi" hidden>
      <div class="saarthi-panelhead"><img class="saarthi-logo" src="/favicon.svg" alt="" width="38" height="38"><span class="saarthi-title"><strong>Saarthi</strong><span>Study companion · Shloka ${n}</span></span><button class="saarthi-close" type="button" data-saarthi="close" aria-label="Close Saarthi">×</button></div>
      <div class="saarthi-scroll">
      <p class="saarthi-intro">${L('Namaste. Ask me about this shloka, the Gita, the story around it, or a follow-up.','इस श्लोक का अर्थ, संदर्भ और दूसरों को समझाने का अभ्यास करें।')}</p>
      <button class="saarthi-explain" type="button" data-saarthi="example" data-question="Explain this shloka in simple English.">
        <span class="saarthi-explain-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2V5zm9 2v14M6 10l3 1M15 11l3-1"/></svg></span>
        <span><strong>${L('Explain this shloka in simple English','इस श्लोक को सरल अंग्रेज़ी में समझें')}</strong><small>${L('Learn the meaning and how to explain it to others','अर्थ समझें और दूसरों को समझाने का तरीका सीखें')}</small></span>
      </button>
      <div class="saarthi-prompts" aria-label="${L('Explore the lesson','पाठ को समझें')}">
        <button class="saarthi-chip" type="button" data-saarthi="note" data-note="meaning">${L('Meaning in brief','सरल अर्थ')}</button>
        <button class="saarthi-chip" type="button" data-saarthi="note" data-note="words">${L('Word meanings','शब्दार्थ')}</button>
        <button class="saarthi-chip" type="button" data-saarthi="note" data-note="context">${L('Verse context','श्लोक का संदर्भ')}</button>
        <button class="saarthi-chip" type="button" data-saarthi="note" data-note="reflect">${L('A reflection','एक विचार')}</button>
      </div>
      <div class="saarthi-log" role="log" aria-live="polite" aria-label="${L('Study conversation','अध्ययन संवाद')}"></div>
      <div class="saarthi-explain-next" hidden>
        <span>${L('Want a more conversational explanation or an everyday example?','अधिक सरल व्याख्या या उदाहरण चाहिए?')}</span>
        <button type="button" class="saarthi-textbtn" data-saarthi="explain-ai">${L('Get an AI explanation','AI से और समझें')}</button>
      </div>
      </div>
      <form class="saarthi-form">
        <label for="saarthi-question">${L('What would you like to understand?','आप क्या समझना चाहते हैं?')}</label>
        <textarea class="saarthi-input" id="saarthi-question" rows="2" maxlength="1000" required placeholder="${L('Ask a question or a follow-up…','इस श्लोक या उसके अर्थ के बारे में पूछें…')}"></textarea>
        <div class="saarthi-form-actions">
          <button type="button" class="saarthi-mic" data-saarthi="mic" aria-pressed="false" aria-describedby="saarthi-mic-note">${svgMic}<span>${L('Dictate','बोलें')}</span></button>
          <button type="button" class="saarthi-cancel" data-saarthi="cancel" hidden>${L('Stop','रोकें')}</button>
          <button type="submit" class="saarthi-send">${L('Ask Saarthi','सारथी से पूछें')}</button>
        </div>
        <div class="saarthi-status" role="status" aria-live="polite"></div>
      </form>
      <p class="saarthi-foot" id="saarthi-mic-note">${L('AI runs on your device; first use may need ~0.5 GB. Mic uses your browser’s speech service. AI can make mistakes.','माइक्रोफ़ोन आपके ब्राउज़र की वाणी सेवा उपयोग करता है और आवाज़ ऑनलाइन संसाधित हो सकती है; भेजने से पहले शब्द जाँच लें। पाठ की सामग्री तुरंत उपलब्ध है। AI उत्तर आपके उपकरण पर बनते हैं; पहली बार संवादी AI लगभग 0.5 GB डाउनलोड कर सकता है। AI की व्याख्या गलत भी हो सकती है।')}</p>
      <div class="saarthi-tools">
        <button class="saarthi-textbtn" type="button" data-saarthi="deeper" hidden>${L('Try full AI (~0.5 GB download)','पूरा AI आज़माएँ (लगभग 0.5 GB डाउनलोड)')}</button>
        <button class="saarthi-textbtn" type="button" data-saarthi="share">${L('Continue with ChatGPT','ChatGPT में आगे पूछें')}</button>
        <button class="saarthi-textbtn" type="button" data-saarthi="clear">${L('Clear conversation','संवाद मिटाएँ')}</button>
      </div>
      <div class="saarthi-share" hidden>
        <p class="saarthi-foot">${L('Review and copy this prompt. Nothing is sent to ChatGPT automatically.','इस प्रॉम्प्ट को जाँचकर कॉपी करें। ChatGPT को कुछ भी अपने आप नहीं भेजा जाता।')}</p>
        <textarea readonly aria-label="${L('Prepared prompt','तैयार प्रॉम्प्ट')}"></textarea>
        <div class="saarthi-tools"><button class="saarthi-textbtn" type="button" data-saarthi="copy">${L('Copy prompt','प्रॉम्प्ट कॉपी करें')}</button><a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">${L('Open ChatGPT','ChatGPT खोलें')}</a></div>
      </div>
      <details class="saarthi-options">
        <summary>${L('AI options','AI विकल्प')}</summary>
        <label for="saarthi-mode">${L('Answer mode','उत्तर का प्रकार')}</label>
        <select id="saarthi-mode">
          <option value="auto">${L('Conversational AI (device only)','संवादी AI (उपकरण पर)')}</option>
          <option value="quick">${L('Source lookup only (English)','Quick AI: पाठ में उत्तर खोजें (अंग्रेज़ी)')}</option>
          <option value="deep">${L('Full local AI: more detailed conversation','पूरा स्थानीय AI: विस्तृत संवाद')}</option>
        </select>
        <p class="saarthi-foot">${L('Conversational AI may download about 0.5 GB once and can be slow on older phones. Microphone audio may be processed online by your browser’s speech service; review the words before sending. Source lookup only extracts excerpts. Check important answers against the original text.','पूरा स्थानीय AI लगभग 0.5 GB का अतिरिक्त मॉडल डाउनलोड करता है और पुराने फ़ोन पर धीमा हो सकता है। Quick AI पाठ के अंश खोजता है, नई व्याख्या नहीं करता। उत्तर न मिले तो ChatGPT या अनुवाद देखें।')}</p>
        <p class="saarthi-foot"><a href="/saarthi-credits.txt" target="_blank" rel="noopener">${L('AI model and privacy information','AI मॉडल तथा गोपनीयता जानकारी')}</a></p>
      </details>
    </aside>
  </section>`;
 }
 function current(){return document.querySelector('main .saarthi[data-verse-index]')}
 function element(selector){return state?.root?.querySelector(selector)}
 function status(msg,busy=false){
  const el=element('.saarthi-status');if(el){el.textContent=msg;el.classList.toggle('is-working',busy);}
 }
 function setBusy(on){
  if(!state)return;
  state.busy=on;state.root.dataset.saarthiState=on?'thinking':'ready';
  const send=element('.saarthi-send'),cancel=element('.saarthi-cancel'),log=element('.saarthi-log'),select=element('#saarthi-mode');
  if(send)send.disabled=on;if(cancel)cancel.hidden=!on;if(log)log.setAttribute('aria-busy',String(on));if(select)select.disabled=on;
  state.root.querySelectorAll('[data-saarthi="note"],[data-saarthi="explain-ai"],[data-saarthi="example"]').forEach(b=>b.disabled=on);
 }
 function message(role,body,label,quote='',source=null){
  if(!state||!state.root.isConnected)return;
  const log=element('.saarthi-log');if(!log)return;
  const box=document.createElement('div');box.className='saarthi-msg '+(role==='user'?'user':'guide');
  const meta=document.createElement('span');meta.className='saarthi-msg-meta';meta.textContent=label|| (role==='user'?L('You','आप'):'Saarthi');
  const p=document.createElement('p');p.textContent=body;
  box.append(meta,p);
  if(quote){const b=document.createElement('blockquote');b.textContent=quote;box.append(b);}
  if(source?.url){const a=document.createElement('a');a.href=source.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=source.title+' ↗';a.className='saarthi-source';box.append(a);}
  log.append(box);const scroll=element('.saarthi-scroll');if(scroll){if(role==='guide')scroll.scrollTop+=box.getBoundingClientRect().top-scroll.getBoundingClientRect().top-10;else scroll.scrollTop=scroll.scrollHeight;}return box;
 }
 function stopMic(reset=false){
  const r=recognition;recognition=null;
  if(r){try{reset?r.abort():r.stop()}catch{}}
  const b=element('.saarthi-mic');if(b)b.setAttribute('aria-pressed','false');
 }
 function stopAI(){
  seq++;if(controller){controller.abort();controller=null}
  if(builtinSession){try{builtinSession.destroy()}catch{}builtinSession=null}
  element('.saarthi-draft')?.remove();
  if(workerJob){workerJob.reject(Error('cancelled'));workerJob=null;if(worker){worker.terminate();worker=null;}}
  if(state&&state.busy)setBusy(false);
 }
 function sync(rendered=false){
  const root=current();if(!root){if(rendered&&state){stopMic(true);stopAI();state.root.remove();state=null;}return;}
  if(root===state?.root)return;
  stopMic(true);stopAI();state?.root?.remove();document.body.append(root);
  state={root,i:Number(root.dataset.verseIndex),busy:false,history:[],lastQuestion:''};
 }
 function note(which){
  const i=state.i,c=contextFor(i);
  const label=L('From this lesson','इस पाठ से')+' · '+c.verse;
  let title='',body='',quote='';
  if(which==='explain'){
   title=L('Explain this shloka in simple English','सरल अंग्रेज़ी में इस श्लोक की व्याख्या');
   const guidance=explanationFor(i);
   body=guidance.text;quote=guidance.quote;
   element('.saarthi-explain-next').hidden=false;
   message('user',title);message('guide',body,L('Source-based explanation guide','पाठ पर आधारित व्याख्या मार्गदर्शिका')+' · '+c.verse,quote);
   state.history.push({role:'user',content:title},{role:'assistant',content:body});state.lastQuestion=guidance.question;status('');return;
  }else if(which==='meaning'){
   title=L('Meaning in brief','सरल अर्थ');
   body=hiPage()&&c.hindi?c.hindi:c.alternate||c.meaning;
   quote=(hiPage()?'Swami Sivananda: ':'Swami Sivananda: ')+c.meaning;
  }else if(which==='words'){
   title=L('Word meanings','शब्दार्थ');
   body=c.gloss.split(';').map(s=>s.trim()).filter(Boolean).join('\n');
  }else if(which==='context'){
   title=L('Verse context','श्लोक का संदर्भ');
   body=L('Chapter','अध्याय')+' '+lesson(i)[0]+': '+c.chapter+'\n'+L('Read the nearby verses alongside this one:','इस श्लोक के साथ आसपास के श्लोक भी पढ़ें:')+'\n\n'+c.others.map(x=>x.verse+' — '+x.meaning).join('\n\n');
  }else{
   title=L('A reflection','एक विचार');
   body=i===0?L('Think of a disagreement where you took sides. How would you describe it if everyone involved were family?','किसी विवाद को याद करें। अगर दोनों पक्ष आपके अपने होते तो आप उसका वर्णन कैसे करते?'):c.reflection;
  }
  message('user',title);
  message('guide',body,label,quote);
  state.history.push({role:'user',content:title},{role:'assistant',content:body});
  state.lastQuestion=title;status('');
 }
 function speech(){
  if(!state)return;
  if(recognition){stopMic();status(L('Dictation stopped. Review the words before sending.','बोलना बंद। भेजने से पहले शब्द जाँचें।'));return;}
  const API=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!API){status(L('Dictation is unavailable in this browser. You can try your keyboard’s microphone instead.','इस ब्राउज़र में बोलकर लिखना उपलब्ध नहीं है। अपने कीबोर्ड का माइक्रोफ़ोन आज़माएँ।'));return}
  const input=element('.saarthi-input'),button=element('.saarthi-mic'),root=state.root,previous=input.value.trim();
  let final='';
  try{
   const r=new API();recognition=r;r.lang=hiPage()?'hi-IN':'en-IN';r.interimResults=true;r.continuous=false;
   r.onstart=()=>{if(root.isConnected){button.setAttribute('aria-pressed','true');status(L('Listening…','सुन रहे हैं…'));}};
   r.onresult=e=>{
    if(!root.isConnected)return;
    let next='',interim='';for(let i=0;i<e.results.length;i++){const line=e.results[i][0]?.transcript||'';if(e.results[i].isFinal)next+=line+' ';else interim+=line+' ';}
    final=next.trim();input.value=[previous,final,interim.trim()].filter(Boolean).join(' ').slice(0,1000);
   };
   r.onerror=e=>{
    if(root.isConnected){input.value=[previous,final].filter(Boolean).join(' ');button.setAttribute('aria-pressed','false');status(e.error==='not-allowed'?L('Microphone permission was denied. You can type your question.','माइक्रोफ़ोन की अनुमति नहीं मिली। आप प्रश्न लिख सकते हैं।'):L('Dictation did not finish. Please try typing or dictate again.','बोलकर लिखना पूरा नहीं हुआ। लिखें या फिर बोलें।'));}
    if(recognition===r)recognition=null;
   };
   r.onend=()=>{
    if(recognition===r){recognition=null;if(root.isConnected){button.setAttribute('aria-pressed','false');status(L('Review your question, then tap Ask Saarthi.','प्रश्न जाँचें, फिर सारथी से पूछें।'));}}
   };
   r.start();
  }catch{recognition=null;button.setAttribute('aria-pressed','false');status(L('Microphone could not start. You can type instead.','माइक्रोफ़ोन चालू नहीं हो सका। आप लिख सकते हैं।'));}
 }
 function localAnswer(kind,payload,id){
  return new Promise((resolve,reject)=>{
   if(!worker){
    try{worker=new Worker('/assistant-worker.js',{type:'module',name:'Saarthi local study AI'});}
    catch(e){reject(e);return;}
    worker.onmessage=e=>{
     const m=e.data||{},job=workerJob;if(!job||job.id!==m.id)return;
     if(m.type==='progress'){
      if(m.phase==='downloading')status(L('Loading local AI','स्थानीय AI लोड हो रहा है')+(m.percent===undefined?'…':' · '+m.percent+'%'),true);
      else if(m.phase==='cpu')status(L('Trying slower device-only mode…','धीमा उपकरण मोड आज़मा रहे हैं…'),true);
      else if(m.phase==='answering')status(L('Reading the lesson…','पाठ पढ़ रहे हैं…'),true);
     }else if(m.type==='delta'){
      status(L('Writing and checking an answer…','उत्तर लिख और जाँच रहे हैं…'),true);
     }else if(m.type==='result'){element('.saarthi-draft')?.remove();workerJob=null;job.resolve(m);}
     else if(m.type==='error'){element('.saarthi-draft')?.remove();workerJob=null;job.reject(Error(m.message));}
    };
    worker.onerror=()=>{const job=workerJob;workerJob=null;worker?.terminate();worker=null;job?.reject(Error('Local AI unavailable'));};
   }
   workerJob={id,resolve,reject};
   worker.postMessage({id,kind,...payload});
  });
 }
 async function browserAnswer(i,q,id){
  const model=window.LanguageModel;if(!model?.availability||!model?.create)return null;
  const lang=deva(q)?'hi':'en';
  const options={expectedInputs:[{type:'text',languages:[...new Set(['en',lang])]}],expectedOutputs:[{type:'text',languages:[lang]}]};
  let availability;
  try{availability=await model.availability(options)}catch{return null;}
  // Never initiate a large browser-managed model download automatically.
  if(availability!=='available'||id!==seq)return null;
  const controllerHere=new AbortController();controller=controllerHere;
  try{
   let session=await model.create({...options,initialPrompts:[{role:'system',content:systemPrompt(i,q)}],signal:controllerHere.signal});
   if(id!==seq){session.destroy();return null}
   builtinSession=session;
   const history=state.history.slice(-7,-1).map(x=>x.role+': '+x.content.slice(0,500)).join('\n');
   let result=await session.prompt((history?'Previous discussion (not source evidence):\n'+history+'\n\n':'')+'Question: '+q,{signal:controllerHere.signal});
   let s=clean(result);
   session.destroy();builtinSession=null;controller=null;
   return s||null;
  }catch{if(builtinSession){try{builtinSession.destroy()}catch{}builtinSession=null}if(controller===controllerHere)controller=null;return null;}
 }
 async function ask(q,forcedMode){
  if(!state||state.busy)return;
  const i=state.i,owner=state,id=++seq,mode=forcedMode||element('#saarthi-mode')?.value||'auto';
  q=clean(q).slice(0,1000);if(!q)return;
  stopMic();
  const previous=state.history.slice(),expanded=queryWithHistory(q,previous);
  state.lastQuestion=q;message('user',q);state.history.push({role:'user',content:q});
  element('.saarthi-input').value='';setBusy(true);
  status(L('Looking at this shloka…','इस श्लोक को देख रहे हैं…'),true);
  try{
   if(mode!=='quick'){
    const evidence=factualContext(i,q,previous);
    if(evidence){const answer=deva(q)?evidence.hi:evidence.text;message('guide',answer,'Saarthi · '+L('Historical context','ऐतिहासिक संदर्भ'),'',evidence);state.history.push({role:'assistant',content:answer});return;}
   }
   if(mode==='auto'){
    const answer=await browserAnswer(i,expanded,id);
    if(id!==seq||state!==owner)return;
    if(answer&&checkLocalAnswer(i,q,answer,previous,expanded)){message('guide',answer,'Saarthi · '+L('Browser AI','ब्राउज़र AI')+' · '+num(i));state.history.push({role:'assistant',content:answer});status('');return;}
   }
   if(mode==='quick'){
    if(deva(q)){
     const advice=L('Quick AI searches English source passages. Choose Full local AI in AI options (about 0.5 GB once), or prepare your question for ChatGPT. The Hindi meaning is available instantly under Meaning in brief.','Quick AI अंग्रेज़ी स्रोत में उत्तर खोजता है। AI विकल्प में पूरा स्थानीय AI चुनें (एक बार लगभग 0.5 GB), या प्रश्न ChatGPT के लिए तैयार करें। सरल अर्थ में हिंदी अर्थ तुरंत उपलब्ध है।');
     message('guide',advice,'Saarthi · '+L('Study options','अध्ययन विकल्प'));element('[data-saarthi=deeper]').hidden=false;status('');return;
    }
    // Extractive AI on mobile is intended for factual questions with answers in the lesson.
    // For interpretive or personal-example questions, don't present a random source fragment as an answer.
    if(/\b(how can i|how should i|how do i|examples?|apply|interpretation|lesson for|my life|modern life|explain|teach|simple english)\b/i.test(q)){
     const advice=L('This is an interpretive question. Quick AI only extracts language from the lesson. Choose Full local AI or prepare it for ChatGPT for a fuller explanation.','यह व्याख्या का प्रश्न है। Quick AI केवल पाठ के अंश खोजता है। पूरी व्याख्या के लिए स्थानीय AI चुनें या ChatGPT के लिए प्रश्न तैयार करें।');
     message('guide',advice,'Saarthi · '+L('Study options','अध्ययन विकल्प'));element('[data-saarthi=deeper]').hidden=false;status('');return;
    }
    const result=await localAnswer('quick',{question:q,sources:sourcesFor(i,q)},id);
    if(id!==seq||state!==owner)return;
    if(result.found){
     message('guide',result.answer,L('AI-found excerpt','AI द्वारा खोजा अंश')+' · '+result.label,result.source);
     state.history.push({role:'assistant',content:result.answer+' (source: '+result.label+')'});status('');
    }else {message('guide',L('I could not find a reliable answer directly in the lesson. Try a more specific question, Full local AI, or ChatGPT.','पाठ में विश्वसनीय उत्तर नहीं मिला। थोड़ा स्पष्ट प्रश्न पूछें, पूरा स्थानीय AI चुनें या ChatGPT का उपयोग करें।'),'Saarthi · '+L('No direct passage found','सीधा अंश नहीं मिला'));element('[data-saarthi=deeper]').hidden=false;}
    return;
   }
   const messages=[{role:'system',content:compactPrompt(i,expanded)},...(expanded===q?[]:state.history.slice(-5,-1).map(x=>({role:x.role,content:x.content.slice(0,300)}))),{role:'user',content:q}];
   const result=await localAnswer('deep',{question:q,messages},id);
   if(id!==seq||state!==owner)return;
   if(!checkLocalAnswer(i,q,result.text,previous,expanded)){const reliable=matchedSource(i,q);message('guide',L('I couldn’t produce a reliable explanation for that question yet. Here is the relevant original lesson material, rather than an uncertain answer.','इस प्रश्न का विश्वसनीय उत्तर अभी नहीं बन पाया। यह पाठ की मूल सामग्री है।')+'\n\n'+reliable.text,L('Verified lesson source','सत्यापित पाठ स्रोत'));return;}
   message('guide',result.text,'Saarthi · '+L('Local AI interpretation','स्थानीय AI व्याख्या')+' · '+num(i));
   state.history.push({role:'assistant',content:result.text});status('');
  }catch(e){
   if(id!==seq||state!==owner)return;
   message('guide',L('I couldn’t load conversational AI on this device. Try again on Wi-Fi or use the source lookup option. Here are the relevant verse sources; you can also continue with ChatGPT.','इस ब्राउज़र में स्थानीय AI लोड या पूरा नहीं हो सका। ऊपर पाठ की मूल सामग्री उपलब्ध है। आप प्रश्न ChatGPT के लिए तैयार कर सकते हैं।'),'Saarthi · '+L('AI not available','AI उपलब्ध नहीं'));
   const relevant=contextFor(i,expanded).others.slice(0,2);if(relevant.length)message('guide',relevant.map(x=>x.verse+' — '+x.meaning).join('\n\n'),L('Related lesson sources (not an AI answer)','संबंधित पाठ स्रोत'));
   status('');
  }finally{
   if(id===seq&&state===owner){setBusy(false);status('');}
  }
 }
 function shared(){
  const panel=element('.saarthi-share');if(!panel)return;const q=clean(element('.saarthi-input').value)||state.lastQuestion||L('Explain this shloka and its context in simple language.','इस श्लोक और उसके संदर्भ को सरल भाषा में समझाएँ।');
  panel.hidden=false;panel.querySelector('textarea').value=sharePrompt(state.i,q);panel.querySelector('textarea').focus();
 }
 async function copy(){
  const e=element('.saarthi-share textarea');if(!e)return;
  try{await navigator.clipboard.writeText(e.value);status(L('Prompt copied. You can paste it into ChatGPT.','प्रॉम्प्ट कॉपी हुआ। ChatGPT में पेस्ट करें।'));}
  catch{e.focus();e.select();status(L('Select and copy the prepared prompt.','तैयार प्रॉम्प्ट चुनकर कॉपी करें।'));}
 }
 function clear(){
  stopMic(true);stopAI();if(!state)return;
  state.history=[];state.lastQuestion='';element('.saarthi-explain-next').hidden=true;element('[data-saarthi=deeper]').hidden=true;element('.saarthi-log').replaceChildren();element('.saarthi-input').value='';
  const panel=element('.saarthi-share');panel.hidden=true;panel.querySelector('textarea').value='';status(L('Conversation cleared.','संवाद मिटा दिया।'));
 }
 function click(e){
  const btn=e.target.closest?.('[data-saarthi]');if(!btn)return;sync();if(!state||!state.root.contains(btn))return;
  const action=btn.dataset.saarthi;
  if(action==='toggle'||action==='close'){
   const panel=element('.saarthi-body'),launch=element('.saarthi-head'),open=action==='toggle'&&panel.hidden;panel.hidden=!open;launch.setAttribute('aria-expanded',String(open));state.root.classList.toggle('saarthi-open',open);if(open){element('.saarthi-close').focus();}else{stopMic(true);launch.focus();}
  }else if(action==='example'&&!state.busy){ask(btn.dataset.question);}
  else if(action==='note'&&!state.busy)note(btn.dataset.note);
  else if(action==='mic')speech();
  else if(action==='cancel'){stopAI();status(L('Question stopped.','प्रश्न रोक दिया।'));}
  else if(action==='clear')clear();
  else if(action==='explain-ai'&&!state.busy){element('.saarthi-explain-next').hidden=true;ask(EXPLAIN_PROMPT,'auto');}
  else if(action==='deeper'&&!state.busy&&state.lastQuestion){element('#saarthi-mode').value='deep';btn.hidden=true;ask(state.lastQuestion);}
  else if(action==='share')shared();
  else if(action==='copy')copy();
 }
 if(typeof document!=='undefined'){
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state?.root.classList.contains('saarthi-open')&&!document.querySelector('dialog[open]'))element('.saarthi-close').click();});
  document.addEventListener('click',click);document.addEventListener('submit',e=>{
   if(!e.target.matches('.saarthi-form'))return;e.preventDefault();sync();if(state)ask(element('.saarthi-input').value);
  });
  window.addEventListener('pagehide',()=>{stopMic(true);stopAI();worker?.terminate();worker=null;});
 }
 return {markup,sync,contextFor,sourcesFor,systemPrompt,compactPrompt,sharePrompt,explanationFor,factualContext,relevantVerses,queryWithHistory};
})();
