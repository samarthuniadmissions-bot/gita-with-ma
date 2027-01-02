const prefs={lang:'en',script:'both',words:true,speed:1,movie:1,track:'hi',captions:'off',...JSON.parse(localStorage.getItem('ma-settings')||'{}')}
const pref=(key,val)=>{prefs[key]=val;localStorage.setItem('ma-settings',JSON.stringify(prefs))}
const tr=(en,hi)=>prefs.lang==='hi'?hi:en
const speeds=(k,fn)=>`<select aria-label="${k=='speed'?tr('Recitation speed','पाठ की गति'):tr('Video speed','वीडियो की गति')}" onchange="pref('${k}',+this.value);${fn}">${[.5,.75,1,1.25,1.5,2].map(n=>`<option value="${n}" ${prefs[k]==n?'selected':''}>${n}×</option>`).join('')}</select>`
function settings(){
 const d=$('dialog')
 d.innerHTML=`<div class="pad settings"><button aria-label="Close" onclick="this.closest('dialog').close()">${icon('close')}</button><h2>${tr('Settings','सेटिंग्स')}</h2>
 <div class="row">Language · भाषा<select aria-label="Language" onchange="pref('lang',this.value);render();settings()"><option value="en">English</option><option value="hi" ${prefs.lang=='hi'?'selected':''}>हिन्दी</option></select></div>
 <div class="row">${tr('Reading script','पढ़ने की लिपि')}${scriptSelect("pref('script',this.value);render();settings()")}</div>
 <div class="row">${tr('Word audio','शब्द सुनें')}<input type="checkbox" aria-label="Word audio" ${prefs.words?'checked':''} onchange="switchWords(this.checked)"></div>
 <div class="row">${tr('Shloka speed','श्लोक की गति')}${speeds('speed','changeSpeed()')}</div>
 <div class="row">${tr('Video speed','वीडियो की गति')}${speeds('movie','movieSpeed()')}</div>
 <p class="muted">${tr('The Listen button reads the complete Sanskrit shloka. Every written shloka has a dedicated Sanskrit synthetic voice. Tap individual words for device audio.','सुनें बटन पूरा संस्कृत श्लोक पढ़ता है। हर लिखित श्लोक में विशेष कृत्रिम संस्कृत आवाज़ है।')}</p><p><a class="link" href="/sanskrit-recitation-credits.txt" target="_blank" rel="noopener">${tr('Synthetic Sanskrit voice credits','कृत्रिम संस्कृत आवाज़ का श्रेय')}</a></p></div>`
 d.showModal()
}
function scriptSelect(onchange="setReadingScript(this.value)"){return `<select aria-label="Reading script" onchange="${onchange}">${[['both',tr('Both scripts','दोनों लिपियाँ')],['roman',tr('Roman letters','रोमन अक्षर')],['sanskrit',tr('Devanagari','देवनागरी')]].map(([k,label])=>`<option value="${k}" ${prefs.script===k?'selected':''}>${label}</option>`).join('')}</select>`}
function setReadingScript(v){pref('script',v);const lines=$('.readingLines');if(lines)lines.dataset.script=v;document.querySelectorAll('.script-picker select').forEach(el=>el.value=v)}
function scriptControls(){return `<div class="script-picker"><div><strong>${tr('Read at your own pace','अपनी गति से पढ़ें')}</strong><p>${tr('You do not need to read Devanagari. Roman letters show how to say the Sanskrit; English explains what it means.','देवनागरी पढ़ना ज़रूरी नहीं है। रोमन अक्षर संस्कृत का उच्चारण दिखाते हैं; हिंदी में अर्थ दिया गया है।')}</p></div>${scriptSelect()}</div>`}
function listenBar(i){return `<div class="listen"><button class="playVerse" onclick="playVerse(${i})" data-id="${i}">${icon('play')}${tr('Listen to shloka','श्लोक सुनें')}</button>${speeds('speed','changeSpeed()')}<button id="wordToggle" aria-pressed="${prefs.words}" onclick="switchWords(!prefs.words)">${wordLabel()}</button></div><div class="audioHint" role="status">${hint(i)}</div>`}
function hint(i){return tr('Synthetic Sanskrit recitation','कृत्रिम संस्कृत पाठ')+' · '+(prefs.words?tr('Tap a word to hear it','शब्द सुनने के लिए टैप करें'):tr('Word audio off','शब्दों की आवाज़ बंद है'))}
function wordLabel(){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9h4l5-5v16l-5-5H3Z M${prefs.words?'15 8q4 4 0 8M18 5q7 7 0 14':'15 9l7 7M22 9l-7 7'}"/></svg>`+tr('Words','शब्द')+' · '+(prefs.words?tr('On','चालू'):tr('Off','बंद'))}
function switchWords(on){
 pref('words',on);stopSpeech()
 let t=$('#wordToggle');if(!t)return
 t.innerHTML=wordLabel();t.setAttribute('aria-pressed',on)
 document.querySelectorAll('.say').forEach(b=>b.disabled=!on)
 $('.audioHint').textContent=hint(+$('.playVerse').dataset.id)
}
function clickable(line){return line.replace(/[ऀ-॥]+/gu,x=>x.replace(/[^।॥]+/gu,w=>/[अ-ह]/.test(w)?`<button class="say" ${prefs.words?'':'disabled'} onclick="say(this,this.textContent)">${w}</button>`:w))}
function devanagari(x){
 const dict={'a':'अ','ā':'आ','i':'इ','ī':'ई','u':'उ','ū':'ऊ','ṛi':'ऋ','ṝī':'ॠ','e':'ए','ai':'ऐ','o':'ओ','au':'औ'},marks={'a':'','ā':'ा','i':'ि','ī':'ी','u':'ु','ū':'ू','ṛi':'ृ','ṝī':'ॄ','e':'े','ai':'ै','o':'ो','au':'ौ'}
 const cs=Object.fromEntries('k kh g gh ṅ ch chh j jh ñ ṭ ṭh ḍ ḍh ṇ t th d dh n p ph b bh m y r l v śh ṣh s h ś ṣ'.split(' ').map((k,j)=>[k,'कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहशष'[j]]))
 let out='',last=false
 for(let token of x.toLowerCase().replace(/-/g,'').match(/chh|ch|[kgjṭḍtdpbśṣ]h|ai|au|ṛi|ṝī|./gu)||[]){
 if(cs[token]){out+=(last?'्':'')+cs[token];last=true;continue}
 if(dict[token])out+=last?marks[token]:dict[token]
 else out+=(last?'्':'')+({'ṁ':'ं','ṃ':'ं','ḥ':'ः','’':'ऽ'}[token]||token)
 last=false}
 return out+(last?'्':'')
}
let clip=null,active=null,serial=0
function stopSpeech(){
 serial++
 if(clip){clip.pause();clip=null}
 window.speechSynthesis?.cancel()
 if(active){active.classList.remove('speaking');active=null}
 const b=$('.playVerse')
 if(b){b.innerHTML=icon('play')+tr('Listen to shloka','श्लोक सुनें');$('.audioHint').textContent=hint(+b.dataset.id)}
}
function say(el,text,full=false){
 if(!full&&!prefs.words)return
 stopSpeech();$('video')?.pause()
 const id=serial
 active=el;el.classList.add('speaking')
 if(full)el.textContent=tr('Stop','रोकें')
 const end=()=>{if(serial===id)stopSpeech()}
 const failed=()=>{if(id!==serial)return;end();notify(tr('Enable a Hindi or Sanskrit voice on this device to listen.','सुनने के लिए हिन्दी या संस्कृत की आवाज़ चालू करें।'))}
 const speak=()=>{
 const synth=window.speechSynthesis
 if(!synth)return failed()
 const voices=synth.getVoices()
 const voice=voices.find(v=>/^sa[-_]|^sa$/i.test(v.lang))||voices.find(v=>/^hi[-_]|^hi$/i.test(v.lang))
 if(voices.length&&!voice)return failed()
 const u=new SpeechSynthesisUtterance(text.replace(/[.\d]+/g,'').replace(/[।॥\n]+/g,', '))
 if(voice)u.voice=voice
 u.lang=voice?.lang||'hi-IN';u.rate=.84*prefs.speed;u.onend=end;u.onerror=failed;synth.speak(u)
 }
 if(full){
  let fallbackUsed=false
  const fallback=()=>{if(serial!==id||fallbackUsed)return;fallbackUsed=true;if(clip){clip.pause();clip=null}$('.audioHint').textContent=tr('Using device voice because the recording could not load','रिकॉर्डिंग लोड नहीं हुई; डिवाइस की आवाज़');speak()}
  const verseIndex=Number(el.dataset.id);clip=new Audio(verseIndex===0?'/api/first/recitation.mp3':verseIndex<47?'/api/pronunciation/1-'+(verseIndex+1)+'.mp3':'/api/recitation/'+verseIndex+'.mp3')
  clip.playbackRate=prefs.speed;clip.onended=end;clip.onerror=fallback
  clip.play().catch(fallback)
 }else speak()
}
function playVerse(i){let b=$('.playVerse');if(active===b)return stopSpeech();say(b,verses[i][2],true)}
function changeSpeed(){document.querySelectorAll('select[onchange*="changeSpeed"]').forEach(s=>s.value=prefs.speed);if(clip)clip.playbackRate=prefs.speed;else if(active?.classList.contains('playVerse'))say(active,verses[+active.dataset.id][2],true)}
function movieSpeed(){let v=$('video');if(v)v.playbackRate=prefs.movie;document.querySelectorAll('select[onchange*="movieSpeed"]').forEach(s=>s.value=prefs.movie)}
function movieControls(v,first,lessonIndex){
 const langs={hi:'हिन्दी',en:'English',gu:'ગુજરાતી',mr:'मराठी',bn:'বাংলা',ta:'தமிழ்',es:'Español',pt:'Português (Brasil)',de:'Deutsch',fr:'Français',it:'Italiano',ja:'日本語'}
 const all=Object.keys(langs),base=first?'/api/first/':'/api/video/'+lessonIndex+'/tracks/'
 const controls=document.createElement('div');controls.className='movieControls'
 const optionHtml=(available,isAudio)=>all.filter(code=>available.includes(code)).map(code=>`<option value="${code}" ${available.includes(code)?'':'disabled'}>${langs[code]}${isAudio?(code==='hi'?' · '+tr('Maa (original)','माँ (मूल आवाज़)'):' · '+tr('AI dub','एआई डब')):''}${available.includes(code)?'':' · '+tr('Not available yet','अभी उपलब्ध नहीं')}</option>`).join('')
 controls.innerHTML=`<div class="seekControls"><button type="button" class="seekButton" data-skip="-10" aria-label="Back 10 seconds">↶ 10s</button><button type="button" class="seekButton" data-skip="10" aria-label="Forward 10 seconds">10s ↷</button></div><div>${tr('Speed','गति')} ${speeds('movie','movieSpeed()')}</div><div>${tr('Audio','आवाज़')} <select aria-label="Video audio" class="voiceTrack"></select></div><div>${tr('Subtitles','उपशीर्षक')} <select aria-label="Subtitles" class="ccTrack"></select></div><p class="trackStatus" role="status"></p>`
 if(first)controls.insertAdjacentHTML('afterbegin','<div><select aria-label="Playback quality" class="resolution"><option value="full">Full HD · 1080p</option><option value="lite">Data saver</option></select></div>')
 v.after(controls);v.playbackRate=prefs.movie
 controls.querySelectorAll('[data-skip]').forEach(btn=>btn.onclick=()=>{if(Number.isFinite(v.duration))v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+Number(btn.dataset.skip)));else v.load()})
 v.addEventListener('play',stopSpeech)
 if(first){
  const quality=controls.querySelector('.resolution')
  quality.onchange=()=>{const pos=v.currentTime,playing=!v.paused,rate=v.playbackRate;v.pause();v.onloadedmetadata=()=>{v.currentTime=Math.min(pos,v.duration);v.playbackRate=rate;if(playing)v.play().catch(()=>{})};v.src='/api/first/'+quality.value+'.mp4'}
 }
 const voice=controls.querySelector('.voiceTrack'),cc=controls.querySelector('.ccTrack'),status=controls.querySelector('.trackStatus')
 const dub=new Audio();dub.preload='none';v.dub=dub
 const sync=()=>{
  if(voice.value==='hi'||v.paused||v.seeking||!voice.value){dub.pause();return}
  if(Math.abs(dub.currentTime-v.currentTime)>.23)try{dub.currentTime=v.currentTime}catch{}
  dub.playbackRate=v.playbackRate
  if(dub.paused&&!dub.ended)dub.play().catch(e=>{if(e.name==='AbortError'||voice.value==='hi')return;voice.value='hi';changeVoice(false);notify(tr('Dub unavailable','ऑडियो उपलब्ध नहीं है'))})
 }
 function changeVoice(persist=true){
  dub.pause();if(persist)pref('track',voice.value)
  if(voice.value!=='hi'){const next=base+voice.value+'.m4a';if(dub.getAttribute('src')!==next)dub.src=next;v.muted=true;try{dub.currentTime=v.currentTime}catch{}}
  else {v.muted=false}
  sync()
 }
 function changeCaptions(persist=true){
  if(persist)pref('captions',cc.value)
  for(let t of v.textTracks)t.mode=t.language===cc.value?'showing':'disabled'
 }
 voice.onchange=()=>changeVoice();cc.onchange=()=>changeCaptions()
 v.textTracks.onchange=()=>{let t=Array.from(v.textTracks).find(t=>t.mode==='showing');if(t?.language&&Array.from(cc.options).some(o=>!o.disabled&&o.value===t.language))cc.value=t.language}
 v.addEventListener('volumechange',()=>{dub.volume=v.volume;if(!v.muted&&voice.value!=='hi'){voice.value='hi';changeVoice(false)}})
 for(const e of ['play','playing','ratechange','seeked','timeupdate'])v.addEventListener(e,sync)
 for(const e of ['pause','waiting','seeking','ended'])v.addEventListener(e,()=>dub.pause())
 function setTracks(audio,captions){
  if(!v.isConnected)return;
  const actualAudio=['hi',...audio.filter(x=>x!=='hi'&&all.includes(x))],actualCaptions=captions.filter(x=>all.includes(x))
  voice.innerHTML=optionHtml(actualAudio,true)
  cc.innerHTML=`<option value="off">${tr('Off','बंद')}</option>`+optionHtml(actualCaptions,false)
  voice.value=actualAudio.includes(prefs.track)?prefs.track:'hi'
  cc.value=actualCaptions.includes(prefs.captions)?prefs.captions:'off'
  for(const lang of actualCaptions){let t=document.createElement('track');t.kind='subtitles';t.label=langs[lang];t.srclang=lang;t.src=base+lang+'.vtt';v.append(t)}
  status.textContent=actualAudio.length===all.length&&actualCaptions.length===all.length?'':actualAudio.length===1&&!actualCaptions.length?tr('Maa’s original recording is available. Translated audio and subtitles are coming soon.','माँ की मूल रिकॉर्डिंग उपलब्ध है। अनुवादित ऑडियो और उपशीर्षक जल्द आएँगे।'):tr('Available languages are shown above. More translations are coming soon.','उपलब्ध भाषाएँ ऊपर दिखाई गई हैं। अधिक अनुवाद जल्द आएँगे।')
  if(!first&&actualAudio.length>1&&!controls.querySelector('.voiceCredits')){const credit=document.createElement('a');credit.className='voiceCredits link';credit.href='/language-track-credits.txt';credit.target='_blank';credit.rel='noopener';credit.textContent=tr('AI voice credits','एआई आवाज़ का श्रेय');controls.append(credit)}
  changeVoice(false);changeCaptions(false)
 }
 if(first)setTracks(all.filter(x=>x!=='hi'),all)
 else{
  setTracks([],[])
  // A newly published track appears automatically; unavailable languages remain disabled.
  fetch('/api/video/'+lessonIndex+'/tracks',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(x=>{if(x&&v.isConnected)setTracks(x.audio||[],x.subtitles||[])}).catch(()=>{})
 }
}
