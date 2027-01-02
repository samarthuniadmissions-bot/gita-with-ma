const recorded=new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91])
const NAME="Maa Teaches Geeta"
const $=s=>document.querySelector(s)
const paths={Chapters:'M4 4h16v16H4ZM8 4V20M12 9h4M12 13h4',Practice:'M5 7h12l-3-3M19 17H7l3 3M19 8v4M5 16v-4',
lotus:'M12 19Q4 13 12 2Q20 13 12 19ZM12 19Q3 19 2 7Q6 8 8 10M12 19Q21 19 22 7Q18 8 16 10M1 15Q4 23 12 20Q20 23 23 15M8 23Q12 20 16 23',
Home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
Learn:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
Progress:'M4 20V13H8V20ZM10 20V8H14V20ZM16 20V3H20V20Z',
Saved:'M6 3H18V21L12 17L6 21Z',
user:'M4 21C4 12 20 12 20 21M12 12A4 4 0 1 0 12 4A4 4 0 1 0 12 12',
arrow:'M3 12H21M14 5L21 12L14 19',back:'M21 12H3M10 5L3 12L10 19',close:'M5 5L19 19M5 19L19 5',check:'M4 12L10 18L21 6',
sun:'M2 18H22M5 21H19M6 15A6 6 0 0 1 18 15M12 2V6M2 6L5 9M22 6L19 9M1 13L3 14M23 13L21 14M7 4L8 6M17 4L16 6',
medal:'M8 14L5 22L12 19L19 22L16 14M12 16A7 7 0 1 0 12 2A7 7 0 1 0 12 16M9 9L11 11L15 7'}
function icon(k,fill=false){return `<svg viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="${k=='lotus'?1.3:1.85}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${({play:'<circle cx="12" cy="12" r="10.5" stroke-width="1.3"/><path d="M10 8L16 12L10 16Z" fill="currentColor"/>',xp:'<path stroke="#ea980c" fill="#ffbd22" d="M14 2L4 14H11L10 22L20 9H13Z"/>',fire:'<path stroke="none" fill="#ed6929" d="M10 1Q20 7 17 12L20 8C28 26 0 28 4 12L7 7L8 12Q12 7 10 1"/><path stroke="none" fill="#ffc239" d="M12 12Q19 21 12 22Q5 21 12 12"/>'})[k]||`<path d="${paths[k]}"/>`}</svg>`}
const chapters=[
["Arjuna Vishada Yoga","Arjuna’s sorrow","When have you found it hard to choose between two people you care about?"],
["Sankhya Yoga","The wisdom of the Self","What can you give your best effort to without controlling the outcome?"],
["Karma Yoga","The path of action","What useful task could you do today without seeking praise?"],
["Jnana Karma Sanyasa Yoga","Wisdom in action","Whose guidance could change how you approach a difficult task?"],
["Karma Sanyasa Yoga","Letting go of attachment","What expectation could you release while doing your work?"],
["Dhyana Yoga","The practice of meditation","Where does your mind wander when you sit quietly?"],
["Jnana Vijnana Yoga","Knowledge and experience","What lesson did you understand only after living through it?"],
["Akshara Brahma Yoga","The eternal reality","What would you like to remember in a moment of fear?"],
["Raja Vidya Yoga","The deepest knowledge","What small offering could you make with love?"],
["Vibhuti Yoga","Divine manifestations","Where did you notice something extraordinary today?"],
["Vishwarupa Darshana Yoga","The universal form","What experience made your worries feel smaller?"],
["Bhakti Yoga","The path of devotion","How could you show kindness to someone who frustrates you?"],
["Kshetra Kshetrajna Yoga","The field and its knower","Can you observe a strong emotion without acting on it?"],
["Gunatraya Vibhaga Yoga","The three qualities","When do you feel most clear, restless or sluggish?"],
["Purushottama Yoga","The supreme Self","Which habits keep you tied to something you have outgrown?"],
["Daivasura Sampad Yoga","Divine and destructive qualities","Where could you choose honesty over pride today?"],
["Shraddhatraya Yoga","Three kinds of faith","What daily choice reflects your deepest values?"],
["Moksha Sanyasa Yoga","Freedom through letting go","What duty feels most true to you, even when it is hard?"]]
const chapter=c=>verses.filter(v=>v[0]==c),lesson=(i,s=0)=>`#lesson/${i}/${s}`
let state={done:[],fav:[],days:[],last:[0,0],time:{},notes:{}},sync=Promise.resolve(),online=false,key='geeta',timer
function notify(msg){msg=translate(msg);clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',2600)}
function save(){
state.updated=Date.now()
const body=JSON.stringify(state)
localStorage.setItem(key,body)
if(online)sync=sync.then(async()=>{if(!(await fetch('/api/state',{method:'PUT',body,headers:{'Content-Type':'application/json'}})).ok)throw Error()}).catch(()=>notify('Saved on this device. Sync unavailable.'))
}
function day(offset=0){let d=new Date;d.setDate(d.getDate()-offset);return d.toDateString()}
function streak(){let a=state.days.includes(day())?0:1,n=0;while(state.days.includes(day(a++)))n++;return n}
function count(c){return state.done.filter(i=>verses[i][0]==c).length}
const track=(a,b)=>`<div class="track"><b style="width:${100*a/b}%"></b></div>`
const resume=()=>`<a class="btn" href="${lesson(...state.last)}">${state.updated?'Continue learning':'Start learning'} ${icon('arrow')}</a>`
function bookmark(i){return `<button class="icon ${state.fav.includes(i)?'active':''}" aria-label="${state.fav.includes(i)?'Remove from':'Add to'} saved shlokas" onclick="toggle(${i})">${icon('Saved',state.fav.includes(i))}</button>`}
function toggle(i){let yes=state.fav.includes(i);state.fav=yes?state.fav.filter(j=>j!=i):[i,...state.fav];save();$('.icon[onclick="toggle('+i+')"]').outerHTML=bookmark(i);if(location.hash=='#saved')render();notify(yes?'Removed from saved':'Shloka saved')}
function dashboard(saved){
let c=verses[state.last[0]][0],badges=[['First shloka',state.done.length],['7-day streak',streak()>=7||state.week],['50 shlokas',state.done.length>=50],...chapters.map((a,i)=>['Chapter '+(i+1),count(i+1)==chapter(i+1).length]).filter(a=>a[1])]
return (saved?notebook():"")+`<section class="wrap narrow">${saved?'':`<h2>My progress</h2><div class="metrics"><div>${icon('fire')}<b>${streak()}</b>Day streak</div><div>${icon('xp')}<b>${10*state.done.length}</b>Total XP</div><div>${icon('Learn')}<b>${state.done.length}</b>Shlokas learned</div></div><div class="panel"><small>Chapter ${c} · Shloka ${verses[state.last[0]][1]}</small><h2>${chapters[c-1][0]}</h2>${count(c)} / ${chapter(c).length} shlokas ${track(count(c),chapter(c).length)}<div class="actions">${resume()}<a href="#chapter/${c}">Chapter path</a></div></div><div class="panel"><h3>My badges</h3>${badges.map(([name,ok])=>`<span class="badge ${ok?'':'locked'}">${icon('medal')}${name}<span class="muted">${ok?'Earned':'Locked'}</span></span>`).join('')}</div>`}<h2>Saved shlokas</h2>${state.fav.map(i=>`<div class="saved"><a href="${lesson(i)}"><span>Chapter ${verses[i][0]} · Shloka ${verses[i][1]}<br><span class="muted">${safe(verses[i][2].split('\n').filter(Boolean).at(-1)||'')}</span></span></a>${bookmark(i)}</div>`).join('')||`<div class="panel center">${icon('Saved')}<p>Tap the bookmark in any lesson to keep a shloka here.</p><a href="#chapters" class="link">Explore chapters ${icon('arrow')}</a></div>`}</section>`}
function study(i,s){
const [c,n,sanskrit,roman,gloss,en,simple]=verses[i],words=gloss.split(';').map(x=>x.trim().split('—')).filter(a=>a[1])
if(s==7)return finished(i)
state.last=[i,s<5?0:s];save()
const title=`<div class="row"><a href="#chapter/${c}/${Math.floor((n-1)/5)}">${icon('back')} Chapter ${c} · Shloka ${n}</a>${bookmark(i)}</div>`
if(s<5){
 const lines=sanskrit.split('\n').map(line=>`<div class="linePair"><div lang="sa">${clickable(line)}</div></div>`).join('')
 return `<section class="wrap narrow lesson reading">${title}
 <article class="panel">
 ${listenBar(i)}<div class="readingLines">${lines}</div>
 <div class="meaning"><h3>Meaning</h3><p>${tr(en,hindi[i])}</p><div class="muted">${tr("Translated by Swami Sivananda",i===655?"स्वामी रामसुखदास":"स्वामी तेजोमयानन्द")}</div></div>
 ${Saarthi.markup(i)}
 <details ${s===2?'open':''}><summary>Word by word</summary><div class="words">${words.map(([a,b])=>`<div><button class="say" ${prefs.words?"":"disabled"} onclick="say(this,devanagari(this.textContent))">${a}</button>${b}</div>`).join('')}</div></details>
 <details><summary>${tr('Compare translations','अनुवादों की तुलना')}</summary><div class="compare"><div><b>Swami Sivananda</b><p lang="en">${en}</p></div><div><b>${i==6||i==576?'Swami Adidevananda':'Shri Purohit Swami'}</b><p lang="en">${simple}</p></div></div><div class="muted">${i==6||i==576?'Swami Adidevananda':'Shri Purohit Swami'} · <a href="https://github.com/gita/gita" target="_blank" rel="noopener">Text source ↗</a></div></details>
 <details class="reflect" ${journal()[i]?'open':''}><summary>${tr('Personal reflection','मेरे विचार')}</summary><p>${i===0?tr('Think of a disagreement where you took sides. How would you describe it if everyone involved were family?','किसी विवाद को याद करें। अगर दोनों पक्ष आपके अपने होते तो आप उसका वर्णन कैसे करते?'):chapters[c-1][2]}</p><textarea aria-label="Reflection" maxlength="4000" oninput="note(${i},this)" placeholder="${tr('What did you notice in this verse?','इस श्लोक में आपने क्या देखा?')}">${safe(journal()[i])}</textarea><span class="muted" id="stored">${tr('Notes stay in this browser.','आपके विचार इसी ब्राउज़र में रहते हैं।')}</span></details>
 <h3 class="watch">${icon('play')} Learn with Maa</h3>
 ${(i===88||i===89)&&recorded.has(88)&&recorded.has(89)?'<p class="muted">Maa explains Shlokas 2.42 and 2.43 together in this recording.</p>':''}
 <div class="video center" id="video"><p>Checking for Maa’s recording…</p></div>
 </article><div class="actions"><a href="#chapter/${c}/${Math.floor((n-1)/5)}">${icon('back')} Path</a><a class="btn" href="${lesson(i,5)}">Start practice ${icon('arrow')}</a></div></section>`
}
let content='',next=false
if(s==5){next=false
let a=words[(i+1)%words.length],choices=[...new Set([a[1],...words.map(w=>w[1]),'the mind','the senses'])].slice(0,3)
let rotate=(i+2)%3;choices.push(...choices.splice(0,rotate))
content=`<h3>What does <i>${a[0]}</i> mean here?</h3>${choices.map(x=>`<button class="option" onclick="answer(this,${x==a[1]},${i})">${x}</button>`).join('')}<div id="feedback" role="status"></div>`}
if(s==6){next=false;content=`<small>Chapter reflection</small><p>${chapters[c-1][2]}</p><p>What would you like to do next?</p>${['Talk it over with someone','Try one small action','Sit quietly with the words'].map((x,j)=>`<button class="option" onclick="reflect(this,${i},${j})">${x}</button>`).join('')}<div id="feedback"></div>`}
return `<section class="wrap narrow lesson">${title}${track(s-4,2)}<div class="panel"><small>Practice ${s-4} of 2</small><h2>${s===5?'Quick practice':'In everyday life'}</h2>${content}</div><div class="actions"><a href="${lesson(i,s==5?0:5)}">${icon('back')} Back</a></div></section>`}
function answer(el,ok,i){queueMicrotask(translatePage);
if(ok){el.style.background='#daedd5';document.querySelectorAll('.option').forEach(x=>x.disabled=true);$('#feedback').innerHTML=`<p>That’s right! ${icon('check')}</p><a class="btn" href="${lesson(i,6)}">Continue ${icon('arrow')}</a>`}
else{el.style.background='#fae0d3';el.disabled=true;$('#feedback').innerHTML=`<p>Try again or <a href="${lesson(i,2)}">review the words</a>.</p>`}}
function reflect(el,i,j){queueMicrotask(translatePage);document.querySelectorAll('.option').forEach(x=>x.style.background='');el.style.background='#daedd5';state.notes[i]=j;save();$('#feedback').innerHTML=`<p>${['Who would you like to share this verse with?','Choose a time today to put that intention into practice.','Take a slow breath and remember one word from this verse.'][j]}</p><button class="btn" onclick="complete(${i})">Finish lesson ${icon('check')}</button>`}
function complete(i){let fresh=!state.done.includes(i)
if(fresh)state.done.push(i)
if(!state.days.includes(day()))state.days.push(day())
if(streak()>=7)state.week=true
state.last=i===46?[46,7]:[(i+1)%verses.length,0];save();sessionStorage.reward=fresh?i:'review';location.hash=lesson(i,7)}
function finished(i){let [c,n]=verses[i]
if(!state.done.includes(i))return study(i,0)
return `<section class="wrap narrow center"><div class="panel"><div class="badge">${icon('medal')}</div><h2>${count(c)==chapter(c).length?'Chapter '+c+' complete!':'Shloka '+c+'.'+n+' complete!'}</h2><p>${sessionStorage.reward==i?'+10 XP · ': 'Reviewed · '}${streak()} day streak</p>${track(count(c),chapter(c).length)}<p>${count(c)} of ${chapter(c).length} shlokas learned</p><a class="btn" href="${i===46?'#conclusion/1':i==700?'#progress':lesson(i+1)}">${i===46?tr('Watch Chapter 1 conclusion','अध्याय १ का समापन देखें'):i==700?'My progress':'Next shloka'} ${icon('arrow')}</a><p><a href="#chapter/${c}">Back to the path</a></p></div></section>`}
async function video(i){
let box=$('#video'),url='/api/video/'+i
let clip34=false,second=false,first=i===0,available=i===0,locked=false,failed=false
if(i===0&&!online)url='/api/first/full.mp4';try{let r=await fetch(url,{method:'HEAD'});clip34=r.headers.get('X-Lesson')==='1.34';second=r.headers.get('X-Lesson')==='second';first=i===0||r.headers.get('X-Lesson')==='first';locked=r.status===401;failed=!r.ok&&!locked&&r.status!==404;available=r.ok&&r.headers.get('Content-Type')?.startsWith('video/')}catch{failed=true}
if(!box.isConnected)return;box.innerHTML=`${available?`<video controls playsinline ${first?'poster="/ma-lesson.jpg"':second?'poster="/second.jpg"':clip34?'poster="/verse34.jpg"':""} preload="none" src="${url}?v=${Date.now()}"></video>`:locked?`<div class="watchGate"><h3>${tr('Keep learning with Maa','माँ के साथ सीखते रहें')}</h3><p>${tr('You can watch three different videos as a guest. Sign in for free to watch all the other lessons. No payment is required.','आप अतिथि के रूप में तीन अलग-अलग वीडियो देख सकते हैं। बाकी सभी पाठ मुफ्त देखने के लिए साइन इन करें। किसी भुगतान की आवश्यकता नहीं है।')}</p><a class="btn" target="_top" href="/signin-with-chatgpt?return_to=${encodeURIComponent(location.pathname+location.hash)}">${tr('Sign in for free','मुफ्त साइन इन करें')}</a></div>`:failed?'<p>Couldn’t load the recording. <button onclick="render()">Try again</button></p>':'<p>There’s no recording for this shloka yet.</p>'}<div id="upload"></div>`
if(available){let v=box.querySelector('video');movieControls(v,first,i);v.addEventListener('error',async()=>{if(!online&&box.isConnected){try{if((await fetch(url,{method:'HEAD',cache:'no-store'})).status===401)video(i)}catch{}}});v.onloadedmetadata=()=>v.currentTime=state.time[i]||0;v.ontimeupdate=()=>{if(Math.abs(v.currentTime-(state.time[i]||0))>5){state.time[i]=v.currentTime;save()}};v.onpause=()=>{state.time[i]=v.ended?0:v.currentTime;save()}}
if(online&&teacher){let u=box.querySelector('#upload');u.innerHTML=`<p class="muted">Teacher controls · MP4 or WebM up to 95 MB</p><label>${available?'Replace':'Upload'} video<input hidden type="file" accept="video/mp4,video/webm"></label>`
u.querySelector('input').onchange=async e=>{let f=e.target.files[0];if(!f)return;if(f.size>95000000||!['video/mp4','video/webm'].includes(f.type))return notify('Choose an MP4 or WebM under 95 MB')
box.querySelector("video")?.pause();if(available&&!confirm('Replace this lesson’s recording?'))return
u.textContent='Uploading…'
try{if(!(await fetch(url,{method:'PUT',body:f})).ok)throw Error();state.time[i]=0;save();notify('Recording saved')}catch{notify('Upload failed. Please try again.')}if(box.isConnected)video(i)}}}
let teacher=false
async function init(){if(location.pathname==='/')document.title=NAME+' | Learn the Bhagavad Gita'
try{let r=await fetch('/api/state'),data=await r.json();if(r.ok&&data.id){online=true;key+=data.id;teacher=data.teacher;Object.assign(state,data.state)}}catch{}
let cached=JSON.parse(localStorage.getItem(key)||'{}');if((cached.updated||0)>(state.updated||0))Object.assign(state,cached)
onhashchange=render;render()}
function header(tab){
$('header').innerHTML=`<a class="brand" href="/#learn">${icon('lotus')}<span>${NAME.replace(' Geeta','<br>Geeta')}</span></a><nav>${['Learn','Chapters','Practice','Saved','Progress'].map(k=>`<a class="${tab==k.toLowerCase()?'active':''}" aria-label="${k}" href="${k==='Learn'?'/#learn':'#'+k.toLowerCase()}">${icon(k)}${k}</a>`).join('')}</nav><button aria-label="Settings" class="about config" onclick="settings()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h5m5 0h6M4 12h10m5 0h1M4 18h2m5 0h9"/><circle cx="11.5" cy="6" r="2.5"/><circle cx="16.5" cy="12" r="2.5"/><circle cx="8.5" cy="18" r="2.5"/></svg><span>Settings</span></button><a aria-label="About Maa" class="about" href="#about">${icon('lotus')}About Maa</a>`}
function about(){return `<section class="wrap narrow maa-about"><span class="eyebrow">${tr('The person behind the lessons','पाठों के पीछे की शख्सियत')}</span><h2>About Maa</h2><div class="maa-story"><figure><img src="/ma-lesson.jpg" alt="Phool Nathani, Maa, teaching the Geeta"><figcaption>Phool Nathani · Maa</figcaption></figure><div><p>${tr('Meet Phool Nathani, whom Samarth Nathani lovingly calls Maa. She is his grandmother and the voice you hear in our video lessons.','फूल नथानी से मिलिए, जिन्हें समर्थ नथानी प्यार से माँ कहते हैं। वह उनकी दादी हैं और वीडियो पाठों में आप उन्हीं की आवाज़ सुनते हैं।')}</p><p>${tr('Listen as Maa recites the Sanskrit, explains the meaning in Hindi, and takes you through each shloka at her own pace. You can pause, repeat a line, or simply listen.','माँ को संस्कृत का श्लोक पढ़ते और हिंदी में उसका अर्थ समझाते हुए सुनिए। आप रुक सकते हैं, कोई पंक्ति दोहरा सकते हैं या बस सुन सकते हैं।')}</p><p class="about-credit">${tr('This site was founded by Samarth Nathani to share her lessons freely.','समर्थ नथानी ने उनके पाठ सभी तक निःशुल्क पहुँचाने के लिए यह वेबसाइट बनाई है।')}</p><a class="btn" href="/bhagavad-gita/1/1#watch">${tr('Start learning with Maa','माँ के साथ सीखना शुरू करें')} ${icon('arrow')}</a></div></div><div class="panel maa-followup"><p>${tr('Written translations are credited in each lesson.','लिखित अनुवादों का श्रेय हर पाठ में दिया गया है।')}</p>${online?"":'<p><a href="/signin-with-chatgpt" target="_top" class="link">Sign in with ChatGPT</a> to sync progress or manage recordings.</p>'}${resume()}</div></section>`}
function cards(){return `<p class="chapter-video-status"><strong>Adhyaya 1: all 47 videos available.</strong> Adhyaya 2: ${verses.filter((v,i)=>v[0]===2&&recorded.has(i)).length} video lessons available, with more coming soon. Other Adhyaya videos are coming soon. All written lessons are available.</p><div class="chapters">${chapters.map(([name,title],j)=>{let c=j+1;return `<a href="#chapter/${c}"><b>${c}</b><span>${title}<em>${name}</em>${track(count(c),chapter(c).length)}</span><em>${count(c)}/${chapter(c).length}</em>${verses.some((v,i)=>v[0]===c&&recorded.has(i))?icon('play'):icon('arrow')}</a>`}).join('')}</div>`}
function sidebar(){
let did=state.days.includes(day()),d=new Date(),start=(d.getDay()+6)%7
let v=[[2,47,'You can choose how much care you put into your work. You can’t choose how it turns out.'],[6,26,'When the mind wanders, gently bring it back.'],[2,14,'Pleasure and pain come and go, like heat and cold.'],[12,13,'Be a friend to all beings. Make room for kindness and forgiveness.'],[17,15,'Speak truthfully, kindly, and in a way that helps.'],[3,19,'Do what needs doing without holding on to the reward.'],[6,5,'Your own mind can be a friend to you. It can also work against you.']][(Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%7)]
let i=verses.findIndex(a=>a[0]==v[0]&&a[1]==v[1])
return `<aside>
<div class="box thought"><div class="row"><h3>Today’s shloka</h3>${bookmark(i)}</div><div lang="sa">${safe(verses[i][2])}</div><p>${tr(v[2],hindi[i])}</p><a class="link" href="${lesson(i)}">Read ${v[0]}.${v[1]} ${icon('arrow')}</a></div>
<a class="notelink" href="#saved">${icon('Saved')} ${tr('My reflections','मेरे विचार')} · ${Object.keys(journal()).length}</a><a class="mobileAbout" href="#about">About Maa</a></aside>`}
function journal(){return JSON.parse(localStorage.getItem(key+'-journal')||'{}')}
function note(i,el){
 let all=journal()
 if(el.value.trim())all[i]=el.value;else delete all[i]
 localStorage.setItem(key+'-journal',JSON.stringify(all));$('#stored').textContent=tr('Saved in this browser','इस ब्राउज़र में सहेजा गया')
}
function safe(t){return (t||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function notebook(){return `<section class="wrap narrow notes"><h2>${tr('My reflections','मेरे विचार')}</h2>${Object.entries(journal()).map(([i,t])=>`<a class="entry" href="${lesson(i)}"><b>${verses[i][0]}.${verses[i][1]}</b><span>${safe(t)}</span></a>`).join('')||`<p>${tr('Write a reflection in any lesson to keep it here.','हर पाठ में अपने विचार लिखकर यहाँ सहेजें।')}</p>`}</section>`}
function transitionPlayer(kind){
 const intro=kind==='intro',src=intro?'/api/chapter2/intro.mp4':'/api/chapter1/conclusion.mp4',base=intro?'chapter2-introduction':'chapter1-conclusion',title=intro?'Chapter 2 introduction':'Chapter 1 conclusion';
 return `<div class="transition-player"><video controls playsinline preload="none" poster="/${base}.jpg" aria-label="${title}" src="${src}"><track kind="subtitles" label="English" srclang="en" src="/${base}-en.vtt"><track kind="subtitles" label="हिन्दी" srclang="hi" src="/${base}-hi.vtt"></video><div class="transition-controls"><div class="seekControls"><button class="seekButton" type="button" aria-label="Back 10 seconds" data-transition-skip="-10">↶ 10s</button><button class="seekButton" type="button" aria-label="Forward 10 seconds" data-transition-skip="10">10s ↷</button></div><span>${tr('Speed','गति')}</span>${speeds('movie','movieSpeed()')}<span>${tr('Subtitles','उपशीर्षक')}</span><select class="transition-cc" aria-label="Subtitles"><option value="off">${tr('Off','बंद')}</option><option value="en">English</option><option value="hi">हिन्दी</option></select></div></div>`
}
function bindTransitionPlayer(){
 const box=$('.transition-player');if(!box)return;const v=box.querySelector('video'),cc=box.querySelector('.transition-cc');v.playbackRate=prefs.movie;v.addEventListener('play',stopSpeech);
 const select=()=>{Array.from(v.textTracks).forEach(t=>t.mode=t.language===cc.value?'showing':'disabled')};cc.value=['en','hi'].includes(prefs.captions)?prefs.captions:'off';select();cc.onchange=()=>{pref('captions',cc.value);select()};
 box.querySelectorAll('[data-transition-skip]').forEach(b=>b.onclick=()=>{if(Number.isFinite(v.duration))v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+Number(b.dataset.transitionSkip)))});
}
function chapterIntroduction(){return `<section class="chapter-transition-card chapter-intro-video" aria-labelledby="ch2-intro-heading"><div class="transition-head"><span class="transition-label">${tr('Before you begin','शुरू करने से पहले')}</span><h3 id="ch2-intro-heading">${tr('Introduction to Adhyaya 2','अध्याय २ का परिचय')}</h3><p>${tr('Maa introduces Krishna’s teaching about the Self, duty and the wisdom of life.','माँ आत्मा, कर्तव्य और जीवन के ज्ञान पर कृष्ण के उपदेश का परिचय देती हैं।')}</p></div>${transitionPlayer('intro')}</section>`}
function conclusionLink(){return `<a class="chapter-ending" href="#conclusion/1"><span class="ending-icon">${icon('play')}</span><span><small>${tr('After Shloka 1.47','श्लोक १.४७ के बाद')}</small><strong>${tr('Chapter 1 conclusion','अध्याय १ का समापन')}</strong><span>${tr('Reflect on Arjuna’s sorrow and the journey so far with Maa.','माँ के साथ अर्जुन के दुःख और अब तक की यात्रा पर विचार करें।')}</span></span>${icon('arrow')}</a>`}
function conclusionPage(){return `<section class="wrap narrow conclusion-page"><a class="link" href="#chapter/1/9">${icon('back')} ${tr('Back to Chapter 1','अध्याय १ पर वापस जाएँ')}</a><div class="chapter-transition-card conclusion-video"><div class="transition-head"><span class="transition-label">${tr('Adhyaya 1 · Arjuna Vishada Yoga','अध्याय १ · अर्जुन विषाद योग')}</span><h2>${tr('Chapter 1 conclusion','अध्याय १ का समापन')}</h2><p>${tr('Maa reflects on Arjuna’s sorrow, his dilemma and his attachment to his family. Take a moment to reflect before continuing.','माँ अर्जुन के दुःख, उनकी दुविधा और परिवार के प्रति लगाव पर विचार करती हैं। अगले अध्याय से पहले थोड़ा ठहरें।')}</p></div>${transitionPlayer('conclusion')}</div><div class="conclusion-reflection"><h3>${tr('Take this thought with you','इस विचार को साथ रखें')}</h3><p>${tr('When have you found it hard to choose between people you care about?','आपको कब अपने प्रिय लोगों के बीच चुनाव करना कठिन लगा?')}</p></div><div class="actions"><a class="link" href="#chapter/1/9">${tr('Review Chapter 1','अध्याय १ दोहराएँ')}</a><button class="btn" onclick="continueAdhyaya2()">${tr('Begin Adhyaya 2','अध्याय २ शुरू करें')} ${icon('arrow')}</button></div></section>`}
function continueAdhyaya2(){if(state.last[0]===46&&state.last[1]===7&&state.done.includes(46)){state.last=[47,0];save()}location.hash='#chapter/2/0'}
function home(){return journey(verses[state.last[0]][0])}
function journey(c,unit){
let list=chapter(c),start=verses.indexOf(list[0]),i=state.last[0],pos=verses[i][0]==c?i-start:Math.max(0,list.findIndex((_,j)=>!state.done.includes(start+j)))
let offset=Number.isInteger(unit)&&unit>=0&&unit*5<list.length?5*unit:5*Math.floor(pos/5)
if(pos<offset||pos>=offset+5)pos=offset
let end=Math.min(offset+5,list.length),done=list.slice(offset,end).every((_,j)=>state.done.includes(start+offset+j))
return `<div class="layout learning-path"><div class="course">
${c===1&&(!location.hash||location.hash==='#learn')?`<div class="home-welcome"><span class="eyebrow">${tr('A family’s love for the Geeta','गीता के लिए एक परिवार का प्रेम')}</span><h1>${tr('Namaste. Let’s learn with Maa.','नमस्ते। आइए माँ के साथ सीखें।')}</h1><p>${tr('Listen to Maa recite a shloka, say it along with her, and take a little of its meaning into your day. There’s no hurry.','माँ से श्लोक सुनिए, उनके साथ दोहराइए और उसका अर्थ अपने जीवन में अपनाइए। कोई जल्दी नहीं है।')}</p><a class="link story-link" href="#about">${tr('Meet Maa','माँ से मिलिए')} ${icon('arrow')}</a></div>`:''}
<div class="unit"><div><a href="#chapters">Chapter ${c} ${icon('arrow')}</a><h1>${chapters[c-1][1]}</h1></div><button onclick="guide(${c})">${icon('Learn')}<span>Guidebook</span></button></div>
<div class="chapter-video-status" role="status">${c===1?'<strong>All 47 Adhyaya 1 video lessons are available.</strong> Adhyaya 2 videos are being added.':c===2?'<strong>'+list.filter(v=>recorded.has(verses.indexOf(v))).length+' of '+list.length+' Adhyaya 2 video lessons available.</strong> More recordings are coming soon.':'<strong>Video lessons for this Adhyaya are coming soon.</strong> Written shlokas and meanings are available now.'}</div>
${c===2&&offset===0?chapterIntroduction():''}
<div class="chapterCount"><span>${count(c)} / ${list.length} ${tr('shlokas read','श्लोक पढ़े')}</span><a href="#progress">${streak()} ${tr('day streak','दिन लगातार')}</a></div>${track(count(c),list.length)}
<div class="range"><button aria-label="Previous group" onclick="location.hash='#chapter/${offset?c:c-1}/${offset?offset/5-1:Math.floor((chapter(c-1).length-1)/5)}'" ${!offset&&c===1?'disabled':''}>${icon('back')}</button>Shlokas ${offset+1}–${end} of ${list.length}<button aria-label="Next group" onclick="location.hash='#chapter/${end==list.length?c+1:c}/${end==list.length?0:end/5}'" ${end==list.length&&c===18?'disabled':''}>${icon('arrow')}</button></div>
<div class="readList">${list.slice(offset,end).map((v,j)=>{
let k=start+offset+j,at=pos==offset+j,ok=state.done.includes(k)
return `<a class="entry ${at?'now':''}" href="${lesson(k,k===i?state.last[1]:0)}"><span class="entry-number"><b>${c+'.'+v[1]}</b>${ok?icon('check'):''}</span><div class="entry-body">${at?`<small>${ok?'Review':state.updated&&k===i?'Resume':tr('Start here','यहाँ से शुरू करें')}</small>`:''}<div class="entry-verse" lang="sa">${safe(v[2])}</div><span class="entry-label">${recorded.has(k)?tr('Video lesson available','वीडियो पाठ उपलब्ध'):tr('Written lesson','लिखित पाठ')}</span></div><span class="entry-action" aria-hidden="true">${recorded.has(k)?icon('play'):icon('arrow')}</span></a>`}).join('')}</div>
${c===1&&end===list.length?conclusionLink():''}<div class="reviewRow"><a href="#practice/${start+offset}">${icon('Practice')} ${tr('Practise vocabulary','शब्दों का अभ्यास')}</a><a href="#saved">${tr('Notebook','नोटबुक')} ${icon('Saved')}</a></div><details class="path-extras"><summary>${tr('Daily reflection & notebook','आज का विचार और नोटबुक')}</summary>${sidebar()}</details></div></div>`}
function guide(c){let d=$('dialog');d.innerHTML=`<div class="pad"><button aria-label="Close" onclick="this.closest('dialog').close()">${icon('close')}</button><small>Chapter ${c}</small><h2>${chapters[c-1][0]}</h2><p>${['Arjuna asks Krishna to drive his chariot between two armies. When he recognises the faces on both sides, he can’t bring himself to fight. The first voice we hear belongs to the king, Dhritarashtra.','Arjuna asks for help. Krishna begins with the difference between the body and the Self, then turns to a practical question. How can we do our work without becoming attached to the result?','If wisdom matters so much, Arjuna asks, why act at all? Krishna explains what it means to work for others.','Krishna traces the history of this teaching and asks what makes an action wise.','Arjuna wants to know whether to leave work behind or continue it. Krishna explores what we really need to let go of.','Arjuna compares the mind to the wind. Krishna describes a practice of returning attention patiently.','Krishna describes the world we see and what sustains it.','Arjuna asks about Brahman and the thoughts that come at the end of life.','Krishna speaks about devotion, even in a gift as small as a leaf or a little water.','Krishna points out where Arjuna can recognise him in the natural world.','Arjuna asks to see Krishna’s universal form. What he sees fills him with wonder and fear.','Arjuna asks which kind of devotion is best. Krishna describes the qualities of a devotee.','Krishna calls the body a field. Who is it that knows the field?','Three qualities shape how we feel and act. Krishna describes how to recognise each one.','An upside-down tree opens this chapter. Its roots reach up and its branches grow down.','Krishna asks us to notice the difference between courage and pride, honesty and anger.','Arjuna asks about faith. Krishna looks at how it shows up in food, giving and discipline.','Krishna returns to Arjuna’s first question about duty. By the end, Arjuna has to decide for himself.'][c-1]}</p><h3>Think about</h3><p>${chapters[c-1][2]}</p><a href="#chapters" class="link">All chapters ${icon('arrow')}</a></div>`;d.showModal();if(prefs.lang==="hi")d.querySelector("p").textContent=summaries[c-1];translatePage()}
let selected=null
function practice(i){
selected=null
let terms=verses[i][4].split(';').map(x=>x.trim().split('—')).filter(a=>a[1])
terms=terms.filter((a,j)=>terms.findIndex(b=>a[0]==b[0]||a[1]==b[1])==j).sort((a,b)=>a.join('').length-b.join('').length).slice(0,4)
let order=terms.map((_,k)=>k),shift=1+Math.floor(Math.random()*(order.length-1))
return `<section class="wrap narrow"><a href="#learn">${icon('back')} Learn</a><div class="panel"><small>Practice · Shloka ${verses[i][0]}.${verses[i][1]}</small><h2>Match the pairs</h2><p>Choose a Sanskrit word and its meaning.</p><div class="pairs">${[order,order.slice(shift).concat(order.slice(0,shift))].map((arr,j)=>`<div>${arr.map(k=>`<button data-k="${k}" onclick="pair(this,${i})">${terms[k][j]}</button>`).join('')}</div>`).join('')}</div><p id="feedback" role="status"></p><a class="link" href="${lesson(i,2)}">Review the words</a></div></section>`}
function pair(el,i){queueMicrotask(translatePage);if(el.closest('.pairs').firstElementChild.contains(el)&&prefs.words)say(el,devanagari(el.textContent));
let f=$('#feedback')
if(!selected||selected.parentNode===el.parentNode){selected?.classList.remove('picked');selected=el;el.classList.add('picked');return}
selected.classList.remove('picked')
if(selected.dataset.k===el.dataset.k){selected.disabled=el.disabled=true;f.textContent='That’s a match.'}
else f.textContent='Try that pair again.'
selected=null
if(!$('.pairs button:enabled'))f.innerHTML=`All matched! <a class="btn" href="#practice/${(i+1)%verses.length}">Next round ${icon('arrow')}</a>`}
function render(){
stopSpeech();let old=$('video');if(old){old.pause();old.dub?.pause()}
$('dialog').close()
let [tab,id,step]=(location.hash.slice(1)||(location.pathname.startsWith('/bhagavad-gita/')?'lesson/'+verses.findIndex(([c,n])=>location.pathname==='/bhagavad-gita/'+c+'/'+n)+'/0':'')).split('/'),i=+id,s=+step||0
if(tab==='watch'){tab='lesson';i=Number(id)||0;s=0}
if(!['chapters','chapter','lesson','progress','saved','about','practice','conclusion'].includes(tab))tab='learn'
if(tab==='conclusion'&&i!==1)tab='chapters'
if(tab=='chapter'&&!chapters[i-1]||tab=='lesson'&&(!verses[i]||!Number.isInteger(s)||s<0||s>7))tab='chapters'
$('main').innerHTML=tab=='learn'?home():tab=='about'?about():tab=='practice'?practice(verses[i]?i:state.last[0]):tab=='chapters'?`<section class="wrap narrow"><h2>Chapters</h2><p>${state.done.length} of ${verses.length} shlokas complete</p>${cards()}</section>`:tab=='chapter'?journey(i,+step):tab=='conclusion'?conclusionPage():tab=='lesson'?study(i,s):dashboard(tab=='saved')
const footerNote=$('#founder')
if(footerNote){footerNote.hidden=!(tab==='learn'&&location.pathname==='/');footerNote.querySelector('h2').textContent=tr('Founder’s note','संस्थापक की ओर से');const letter=
[["Dear learner,", "प्रिय शिक्षार्थी,"], ["This website began with something I treasure: sitting with my grandmother, Phool Nathani, whom I call Maa, listening to her recite a shloka from the Geeta and saying it with her. Hearing Sanskrit in her voice feels different from reading it on a page. She takes the time to explain what the words mean, and I have come to appreciate how much the Geeta has to say about everyday life.", "यह वेबसाइट एक ऐसी बात से शुरू हुई जो मेरे दिल के बहुत करीब है: अपनी दादी फूल नथानी, जिन्हें मैं माँ कहता हूँ, के साथ बैठना, उनसे गीता का श्लोक सुनना और उनके साथ उसे दोहराना। उनकी आवाज़ में संस्कृत सुनने का अनुभव पन्ने पर पढ़ने से अलग है। वे समय लेकर शब्दों का अर्थ समझाती हैं, और मुझे एहसास हुआ है कि गीता हमारे रोज़मर्रा के जीवन के बारे में कितना कुछ कहती है।"], ["I also worry that Sanskrit is slowly fading from formal education and everyday use. Many of us grow up knowing that it matters, yet we rarely have the opportunity to speak it, hear it properly, or understand it for ourselves. I wanted to do something about that, even in a small way.", "मुझे इस बात की भी चिंता है कि संस्कृत धीरे-धीरे औपचारिक शिक्षा और दैनिक जीवन से दूर होती जा रही है। हममें से कई लोग इसका महत्व जानते हैं, मगर इसे बोलने, ठीक से सुनने या खुद समझने के अवसर कम मिलते हैं। मैं अपनी ओर से इस दिशा में एक छोटा सा प्रयास करना चाहता था।"], ["So I decided to share Maa’s recordings here, for anyone to learn from, completely free. You don’t need to know Sanskrit or have read the Geeta before. Listen to one shloka, pause, repeat it, and come back whenever you feel ready. If these lessons help even one person feel closer to Sanskrit and the Geeta, that means a great deal to me.", "इसीलिए मैंने माँ की रिकॉर्डिंग यहाँ सभी के लिए बिल्कुल निःशुल्क साझा करने का निर्णय लिया। आपको न संस्कृत पहले से जानने की ज़रूरत है, न गीता पढ़ी होनी चाहिए। एक श्लोक सुनिए, रुकिए, दोहराइए और जब मन हो वापस आइए। यदि इन पाठों से एक भी व्यक्ति संस्कृत और गीता के करीब आता है, तो मेरे लिए यह बहुत बड़ी बात होगी।"], ["Thank you for spending a little time with Maa.", "माँ के साथ थोड़ा समय बिताने के लिए आपका धन्यवाद।"]];footerNote.querySelectorAll('[data-letter]').forEach((p,j)=>p.textContent=tr(...letter[j]));footerNote.querySelector('.letter-signoff').textContent=tr('With love,','सप्रेम,')}
header(['chapter','lesson','conclusion'].includes(tab)?'learn':tab)
Saarthi.sync(true)
if($("#video"))video(i).then(()=>translatePage())
bindTransitionPlayer()
translatePage()
if(location.hash.startsWith('#watch'))$('.watch')?.scrollIntoView({block:'start'});else window.scrollTo(0,0)}
init()
