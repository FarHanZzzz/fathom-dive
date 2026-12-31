'use strict'
const $ = id=>document.getElementById(id)
const icon = name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
const escapeText = value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const key = text=>text.normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–]/g,'-').replace(/\s+/g,' ')
const day = ()=>new Date().toISOString().slice(0,10)
const panels=$('panel')
const storeKey='fathom-v1'
let store={}
try{store=JSON.parse(localStorage.getItem(storeKey)||'{}')||{}}catch{}
store.history ||= []
store.sound ??= true
store.mode ||= 'daily'
store.recent ||= []
store.jokes ||= []
store.themes ||= []
store.language ||= 'en'
const seconds=30
let timer
function save(){
  try{localStorage.setItem(storeKey,JSON.stringify(store))}catch{store.temporary=true}
}
function fresh(mode,genre='Mixed',code='en'){
  return {mode,genre,code,version:packVersion+'/2',date:day(),results:[],stage:'ready'}
}
function restore(mode){
  store.mode=mode
  const existing=store[mode]
  if(!existing||existing.version!==packVersion+'/2'||(mode==='daily'&&existing.date!==day()))store[mode]=fresh(mode)
  return store[mode]
}
let run=restore(store.mode),current
let loading=0
async function loadWords(code){
  if(lists[code])return
  if(!Object.hasOwn(languages,code))throw Error('Unknown language')
  await new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='lexicons/'+code+'.js'
    script.onload=()=>lists[code]?resolve():reject()
    script.onerror=reject
    document.head.appendChild(script)
  })
}
async function switchRun(next){
  const id=++loading
  try{
    if(!lists[next.code]){
      openPanel('Loading '+languages[next.code].label,'<p>Preparing your word list…</p>')
      await loadWords(next.code)
    }
    if(id!==loading)return
    panels.close()
    run=store[next.mode]=next
    store.mode=run.mode
    render()
  }catch(err){
    console.error(err)
    openPanel('Unable to open this dive','<p>Try again or choose another collection.</p><button class="primary" id="retry">Free play</button>')
    $('retry').onclick=showFree
  }
}
const total=()=>run.results.reduce((n,r)=>n+r.metres,0)
let audioEngine
function playSound(notes) {
  if(!store.sound || !window.AudioContext) return
  try{
    audioEngine ||= new AudioContext()
    if(audioEngine.state==='suspended') audioEngine.resume()
    notes.forEach((freq,i)=>{
      const wave=audioEngine.createOscillator(),volume=audioEngine.createGain(),t=audioEngine.currentTime+i*.1
      wave.frequency.setValueAtTime(freq,t)
      wave.frequency.exponentialRampToValueAtTime(freq*1.15,t+.13)
      volume.gain.setValueAtTime(.0001,t)
      volume.gain.exponentialRampToValueAtTime(.055,t+.014)
      volume.gain.exponentialRampToValueAtTime(.0001,t+.24)
      wave.connect(volume).connect(audioEngine.destination);wave.start(t);wave.stop(t+.25)
    })
  }catch{}
}
function updateSound(){
  $('audio').innerHTML=icon(store.sound?'sound':'silent')
  $('audio').setAttribute('aria-pressed',String(store.sound))
  $('audio').title=store.sound?'Mute sound':'Enable sound'
}
function progress(i){
  return '<div class="steps" aria-hidden="true">'+Array.from({length:5},(_,n)=>{
    const r=run.results[n]
    return '<i class="'+(r?(r.metres?'yes':'no'):n===i?'now':'')+'"></i>'
  }).join('')+'</div>'
}
function openPanel(title,html) {
  $('contents').innerHTML='<h2 id="panel-title">'+title+'</h2>'+html
  if(!panels.open) panels.showModal()
  panels.scrollTop=0
}
function showRules(){
  openPanel('How to play','<p>Five questions. Thirty seconds each. Press Dive or Enter before the clock runs out. A miss lets you retry. A skip or timeout earns 0 m. The clock keeps running if you leave the screen.</p><p>In Models and Adult Performers, enter a full public name. Correct guesses unlock portraits. Get all five in one dive for a bonus video. Name suggestions only fill the first name.</p><p>Type two letters for suggestions. Tap a suggestion to fill it in. Longer answers take you deeper. We count letters in the main name.</p><div class="row">1–5 letters<b>+100 m</b></div><div class="row">6–8 letters<b>+150 m</b></div><div class="row">9+ letters<b>+200 m</b></div><p>Japanese, Chinese and Korean use 1–3, 4–5 and 6+ letters. Your answer can unlock a related topic or supply a letter in the next round.</p><p>Your daily challenge resets at midnight UTC. Choose Free play for unlimited dives, including word challenges in '+Object.keys(languages).length+' language editions.</p><small>Topics use WordNet and local entries. Word lists include inflections and names. <a href="SOURCES.txt" target="_blank">Data sources</a></small>')
}
function showFree(){
  const choices=['Mixed','Ocean','Nature','Food','Everyday']
  const options=Object.entries(languages).sort((a,b)=>a[1].label.localeCompare(b[1].label)).map(([id,lang])=>'<option value="'+id+'" '+(id===store.language?'selected':'')+'>'+lang.label+'</option>').join('')
  openPanel('Free play','<p>Pick a collection for a new five-round dive.</p>'+
    (store.free&&store.free.version===packVersion+'/2'&&store.free.stage!=='done'?'<button class="option" id="resume">Resume '+store.free.genre+' dive <b>→</b></button><small>A new dive replaces your current free play.</small>':'')+
    choices.map(genre=>'<button class="option" data-genre="'+genre+'">'+genre+'<span>→</span></button>').join('')+
    '<div class="portraitOptions"><small>Guess the name · Win portraits</small><div><button data-genre="Models">Models <span>→</span></button><button data-genre="Adult Performers">Adult Performers <span>18+</span></button></div></div>'+
    '<label for="language">Word challenge language</label><select id="language">'+options+'</select><button class="primary" id="words">Play word challenge</button>')
  $('resume')?.addEventListener('click',()=>switchRun(store.free))
  for(const btn of panels.querySelectorAll('[data-genre]'))btn.onclick=()=>switchRun(fresh('free',btn.dataset.genre))
  $('words').onclick=()=>{
    store.language=$('language').value
    switchRun(fresh('free','Words',store.language))
  }
}
async function lookup(answer,code){
  const token=encodeURIComponent(answer)
  const link='<p><a href="https://en.wiktionary.org/wiki/'+token+'" target="_blank" rel="noopener">See entry on Wiktionary ↗</a></p>'
  openPanel(escapeText(answer),'<div id="meaning" role="status">Looking up the entry…</div>'+link)
  const output=$('meaning')
  try{
    if(code==='en'){
      const response=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+token,{signal:AbortSignal.timeout(3500)})
      if(response.ok){
        const [entry]=await response.json()
        const meaning=entry?.meanings?.[0]
        if(meaning?.definitions?.[0]?.definition){
          output.innerHTML='<p>'+escapeText(meaning.partOfSpeech)+' · '+escapeText(meaning.definitions[0].definition)+'</p><small>Free Dictionary API · '+escapeText(entry.license?.name||'Dictionary entry')+'</small>'
          return
        }
      }
    }
  }catch{}
  try{
    const params=new URLSearchParams({action:'parse',page:answer,prop:'sections',origin:'*',format:'json',redirects:'1'})
    const response=await fetch('https://en.wiktionary.org/w/api.php?'+params,{signal:AbortSignal.timeout(4000)})
    const data=await response.json()
    const names=data.parse?.sections?.filter(s=>s.level==='2').map(s=>s.line)
    output.textContent=names?.length?'Wiktionary lists this spelling in '+names.slice(0,12).join(', ')+'.':'No entry found for this spelling.'
  }catch{output.textContent='The online dictionary is unavailable.'}
}
function showStats(){
  const history=store.history
  const best=Math.max(0,...history.map(g=>g.depth))
  const correct=history.reduce((sum,g)=>sum+g.correct,0)
  openPanel('Your statistics','<div class="row">Completed dives<b>'+history.length+'</b></div><div class="row">Deepest dive<b>'+best+' m</b></div><div class="row">Correct answers<b>'+correct+'</b></div><div class="row">Daily dives<b>'+history.filter(r=>r.mode==='daily').length+'</b></div><p>Saved in this browser.</p>'+(history.length?'<button class="link" id="clear">Clear statistics</button>':''))
  $('clear')?.addEventListener('click',()=>{
    openPanel('Clear statistics?','<p>This erases the totals for this browser. Your current dive will stay saved.</p><button class="primary" id="accept">Clear statistics</button>')
    $('accept').onclick=()=>{store.history=[];save();showStats()}
  })
}
function log(){
  openPanel('Dive log','<p>'+(run.mode==='daily'?'Daily dive':run.genre+' · Free play')+' · '+run.date+' · '+total()+' m</p>'+
  (run.results.length?run.results.map((r,i)=>'<div class="row"><div><small>'+(i+1)+'. '+escapeText(r.text)+'</small>'+escapeText(r.answer||(isPortrait(run)?r.reason+' · '+r.id:r.reason))+(r.answer&&key(r.input)!==r.answer?' <small>Entered '+escapeText(r.input)+'</small>':'')+(r.examples.length?'<small>Also accepted · '+r.examples.map(escapeText).join(', ')+'</small>':'')+'</div><b>+'+r.metres+' m</b></div>').join(''):'<p>Your answers will appear here as you dive.</p>')+'<p><small>Compiled from <a href="WORDNET-LICENSE.txt" target="_blank">WordNet 3.0</a> and <a href="SOURCES.txt" target="_blank">additional word lists</a>.</small></p>')
}
function advance(){
  if(run.stage!=='feedback') return
  run.stage=run.results.length===5?'done':'question'
  if(run.stage==='done'){
    store.history.push({mode:run.mode,depth:total(),date:run.date,correct:run.results.filter(r=>r.metres).length})
    playSound([390,510,720])
  }
  render()
}
function drawGauge(){
  const d=total()
  $('depth').textContent=d+' m'

  $('scale').innerHTML=Array.from({length:41},(_,i)=>'<i class="'+(i%8?'':'big')+'">'+(i%8||Math.abs(d-i*25)<100?'':'<b>'+i*25+' m</b>')+'</i>').join('')
  $('zone').textContent=d<200?'Sunlight zone':d<1000?'Twilight zone':'Midnight zone'
  setOcean(d)
}
function record(hit,input='',reason='Skipped'){
  if(run.stage!=='question')return
  if(Date.now()>=run.deadline){hit=null;reason='Time’s up';input=''}
  clearInterval(timer)
  const metres=hit?score(hit.label,run.code):0
  run.results.push({id:current.id,genre:current.genre,text:current.text,signature:current.signature,answer:hit?.label||'',input,forms:hit?.forms||[],metres,examples:examples(current,hit),reason:hit?'':reason})
  run.stage='feedback'
  delete run.deadline
  delete run.spec
  playSound(metres?[410,660]:[190])
  render()
  if(metres)document.querySelector('.vessel').classList.add('diving')
}
function question(count,last){
  current=makeQuestion(run)
  const connection=last?.answer&&current.letter&&last.answer.includes(current.letter)?'“'+current.letter+'” from '+escapeText(last.answer):current.related?'Following '+escapeText(last.answer):''
  $('play').innerHTML='<div class="round"><div class="kicker"><em>Round '+(count+1)+' of 5</em> · '+current.genre+'</div>'+progress(count)+
    '<p class="hook">'+escapeText(current.hook)+'</p><h1>'+escapeText(current.text)+'</h1>'+
    (connection?'<small class="connection">'+connection+'</small>':'')+
    '<form id="answerForm"><input id="guess" maxlength="60" placeholder="Type your answer…" lang="'+languages[run.code].locale+'" dir="auto" aria-label="Your answer" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go"><button class="primary">Dive '+icon('down')+'</button></form>'+
    '<div id="suggest" aria-label="Suggestions" aria-live="polite"></div><p id="notice" role="status"></p><button class="skip" id="skip">Skip question '+icon('skip-icon')+'</button></div>'
  const input=$('guess')
  if(current.person){
    input.placeholder='Full name…'
    input.autocapitalize='words'
    const initials=current.person.name.split(' ').map(n=>n[0]+'.').join(' ')
    $('suggest').before(Object.assign(document.createElement('small'),{className:'initials',textContent:'Initials · '+initials}))
  }
  input.oninput=()=>{
    $('notice').textContent=''
    const prefix=input.value.trim()
    const limit=['ja','zh_cn','zh_tw','ko'].includes(run.code)?1:2
    const hints=countLetters(prefix)>=limit?recommendations(current,prefix):[]
    $('suggest').replaceChildren(...hints.map(word=>{
      const b=document.createElement('button')
      b.textContent=word
      b.dir='auto'
      b.onmousedown=e=>e.preventDefault()
      b.onclick=()=>{input.value=word+(current.person?' ':'');input.focus();$('suggest').replaceChildren()}
      return b
    }))
  }
  input.onkeydown=e=>{
    if(e.key==='ArrowDown'&&$('suggest').firstChild){e.preventDefault();$('suggest').firstChild.focus()}
    if(e.key==='Tab'&&!e.shiftKey&&$('suggest').firstChild){e.preventDefault();$('suggest').firstChild.click()}
  }
  $('answerForm').onsubmit=e=>{
    e.preventDefault()
    if(Date.now()>=run.deadline){record(null);return}
    const hit=evaluate(current,input.value)
    if(hit){record(hit,input.value);return}
    const repeat=run.results.some(r=>r.forms.includes(wordKey(input.value,run.code)))
    $('notice').textContent=!input.value.trim()?'Enter an answer first.':repeat?'Already used. Try a new answer.':current.person?'Try another full name.':'Outside this list. Try another answer.'
    input.focus();input.select();playSound([170])
  }
  $('skip').onclick=()=>record(null)
  if(matchMedia('(pointer:fine)').matches||navigator.userActivation?.isActive)input.focus({preventScroll:true})
  run.deadline??=Date.now()+seconds*1000
  save()
  const clock=$('clock')
  clock.hidden=false
  let previous
  function tick(){
    const left=Math.max(0,run.deadline-Date.now())
    const n=Math.ceil(left/1000)
    clock.style.setProperty('--remaining',left/seconds/10+'%')
    if(n!==previous){
      clock.firstElementChild.textContent=n+'s'
      clock.classList.toggle('urgent',n<=5)
      if(n<=5&&n>0)playSound([300])
      previous=n
    }
    if(!left)record(null)
  }
  timer=setInterval(tick,100)
  tick()
}
function render(){
  clearInterval(timer)
  $('clock').hidden=true
  document.querySelector('.vessel').classList.remove('diving')
  save();drawGauge();updateSound()
  for(const id of ['free','daily']) $(id).setAttribute('aria-pressed',String(run.mode===id))
  const count=run.results.length
  const last=run.results.at(-1)
  const play=$('play')
  document.body.classList.toggle('review',run.stage==='feedback'||run.stage==='done')
  document.body.classList.toggle('ready',run.stage==='ready')
  document.body.classList.toggle('spotlight',isPortrait(run))
  if(run.stage==='ready'){
    const label=run.mode==='daily'?'Daily dive':run.genre==='Words'?languages[run.code].label+' words':run.genre+' dive'
    play.innerHTML='<div class="intro"><div class="kicker"><em>'+label+'</em></div><h1>How deep can you go?</h1><p>Five questions. 30 seconds each.<br>Longer answers take you deeper.</p><button class="primary" id="start">Start dive '+icon('down')+'</button><button class="link" id="learn">How to play</button></div>'
    if(isPortrait(run)){
      play.querySelector('h1').textContent='Who’s in the spotlight?'
      play.querySelector('p').innerHTML='Guess each full name in 30 seconds to win a portrait.<br>Get all five right to unlock a video.'
      if(run.genre==='Adult Performers'){
        play.querySelector('p').innerHTML+='<br><small>18+ · Current and former adult film stars · Non-explicit photos</small>'
        $('start').textContent='I’m 18+ · Start dive'
      }
    }
    $('learn').onclick=showRules
    $('start').onclick=()=>{run.stage='question';playSound([330,480]);render()}
  }else if(run.stage==='question'){
    question(count,last)
  }else if(run.stage==='feedback'){
    play.innerHTML=isPortrait(run)?portraitResult(run,last):'<div class="result"><div class="kicker">Round '+count+' of 5 · '+last.genre+'</div>'+
      '<h1 tabindex="-1" dir="auto">'+escapeText(last.answer||last.reason)+'</h1><p class="gain">+'+last.metres+' m</p>'+
      (last.answer?'<p>'+countLetters(last.answer)+' letters · '+total()+' m deep</p>':'')+
      (last.examples.length?'<p>Also accepted · '+last.examples.map(escapeText).join(', ')+'</p>':'')+
      '<button class="primary" id="next">'+(count<5?'Next question':'See results')+' '+icon('down')+'</button>'+
      (last.answer?'<button class="link" id="define">Look up this word online</button>':'')+'</div>'
    if($('define'))$('define').onclick=()=>lookup(last.answer,run.code)
    $('next').onclick=advance
    if(!panels.open)$('next').focus({preventScroll:true})
  }else{
    const countHits=run.results.filter(r=>r.metres).length
    play.innerHTML='<div class="result"><div class="kicker">Dive complete</div><h1 tabindex="-1">'+total()+' m</h1>'+progress(5)+
    '<p>'+countHits+' of 5 correct · '+$('zone').textContent+'</p><p>'+run.results.map(r=>escapeText(r.answer||'Skip')).join(' → ')+'</p>'+
    '<button class="primary" id="again">New free dive</button><button class="alt" id="copy">Copy result</button><button class="link" id="review">Review answers</button><p id="share" role="status"></p></div>'
    if(isPortrait(run)){
      $('again').insertAdjacentHTML('beforebegin',gallery(run))
      for(const button of play.querySelectorAll('[data-card]')){
        button.onclick=()=>openPanel(escapeText(button.dataset.card),portraitCard(button.dataset.card))
      }
    }
    $('again').onclick=showFree;$('review').onclick=log
    $('copy').onclick=async()=>{
      const summary='Fathom · '+(run.mode==='daily'?run.date:'Free play')+' · '+total()+' m · '+countHits+'/5\n'+run.results.map(r=>r.metres?'🟦':'⬜').join('')
      try{await navigator.clipboard.writeText(summary);$('share').textContent='Copied!'}catch{$('share').textContent=summary}
    }
    play.querySelector('h1').focus({preventScroll:true})
  }

}
$('daily').onclick=()=>{switchRun(restore('daily'))}
$('free').onclick=showFree
$('audio').onclick=()=>{store.sound=!store.sound;save();updateSound();playSound([440])}
$('stats').onclick=showStats
$('rules').onclick=showRules
$('journal').onclick=log
$('close').onclick=()=>panels.close()
panels.onclick=e=>{
  if(e.target!==panels) return
  const bounds=panels.getBoundingClientRect()
  if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom) panels.close()
}
switchRun(run)
