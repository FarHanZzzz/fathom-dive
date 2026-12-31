'use strict'
const topics=Object.values(bank.topics)
const wordLists=new Map()
const hooks={
 Ocean:[
  'The aquarium just reported a very polite escape. Who signed the guest book on the way out?',
  'Our sonar picked up a suspicious splash. The captain needs a name for the paperwork.',
  'A crab wants to start a podcast. Who should it invite for the first episode?',
  'The submarine has one spare seat and a strict ban on wet towels. Who’s coming?',
  'Our new intern labelled the entire ocean “probably tuna.” Please be more specific.',
  'The dolphins have called a meeting that could have been an email. What’s on the agenda?',
  'A pirate just asked for directions to the nearest bus stop. Give the parrot a better topic.',
  'The ocean needs a mascot. The last one left to pursue a career in accounting.'
 ],
 Nature:[
  'The zoo lost its seating chart. Who’s sitting next to the wedding cake?',
  'A wildlife photographer left the lens cap on. Help them bluff their way through the caption.',
  'Our nature documentary has a huge budget and exactly one sound effect. Pick the star.',
  'The forest is having a talent show. Who gets the dramatic entrance?',
  'A squirrel rewrote the science textbook. Help us fix page one.',
  'A wizard sneezed halfway through a spell. What turned up in the garden?',
  'A raccoon needs a convincing witness for last night’s bin incident. Make a suggestion.',
  'The museum has a new exhibit and a mysterious empty label. Help the curator out.'
 ],
 Food:[
  'The chef is improvising again. What’s hiding under that very expensive silver lid?',
  'The fridge light is on and a tiny voice is demanding a lawyer. What’s in there?',
  'A seagull has stolen your lunch and left a review. What did it eat?',
  'Your flatmate has labelled this “experimental.” Give it a proper name.',
  'The submarine café has room for exactly one thing on the menu. Choose wisely.',
  'A royal banquet is underway. The king has already spilled something on his crown.',
  'A time traveller just ordered the house special. What should the waiter bring?',
  'The chef calls this a deconstructed masterpiece. The dishwasher calls it a mess.'
 ],
 Everyday:[
  'You’ve won a lifetime supply of something wildly inconvenient. What is it?',
  'A penguin just put a mysterious charge on the company card. Help us itemize it.',
  'The lost and found is getting out of hand. What did someone leave on a submarine?',
  'An alien is trying to blend in at a garage sale. What caught its eye?',
  'A magician has pulled something deeply impractical out of a hat. What was it?',
  'Your neighbour just bought one of these at 3 a.m. The delivery driver has questions.',
  'The treasure chest is rattling. Somebody spent all the gold on something else.',
  'A detective found a clue in a bathtub. It’s the weirdest part of the case.'
 ],
 Words:[
  'The ship’s password expired again. The octopus has already tried all eight birthdays.',
  'A squid ate half our dictionary. Help us put one entry back.',
  'The captain is losing at a crossword and taking it very personally.',
  'Our radio only works if you say the magic word. The manual offers one clue.',
  'A parrot is charging by the letter. Make this message worth the money.',
  'A very small librarian is blocking the hatch. Pay the toll in vocabulary.',
  'The spell checker has gone on holiday. You’re in charge of the dictionary now.',
  'A treasure map has a blank where the treasure ought to be. Give it a word.'
 ]
}
function getWords(code){
  if(!wordLists.has(code)){
    const words=lists[code].split(' ')
    if(code==='en')words.push(...english,...bank.custom)
    const all=new Set(words)
    if(code==='en')for(const name of extended.split(' '))all.add(name)
    wordLists.set(code,[...all])
    if(wordLists.size>4)wordLists.delete(wordLists.keys().next().value)
  }
  return wordLists.get(code)
}
const wordKey=(text,code)=>text.normalize('NFC').toLocaleLowerCase(languages[code].locale).trim()
const countLetters=str=>(str.match(/\p{L}/gu)||[]).length
function score(label,code){
  const n=countLetters(label)
  const unit=['zh_cn','zh_tw','ja','ko'].includes(code)?2:3
  return n>=3*unit?200:n>=2*unit?150:100
}
function randomIndex(size){
  return Math.floor(Math.random()*size)
}
function shuffle(array){
  const list=[...array]
  for(let i=list.length-1;i>0;i--){
    const j=randomIndex(i+1)
    ;[list[i],list[j]]=[list[j],list[i]]
  }
  return list
}
function remember(list,value,limit){
  const old=list.indexOf(value)
  if(old>=0)list.splice(old,1)
  list.push(value)
  if(list.length>limit)list.shift()
}
function makeQuestion(game){
  if(isPortrait(game))return portraitQuestion(game)
  const previous=game.results.at(-1)
  const prior=previous?.answer||''
  const used=new Set(game.results.flatMap(r=>r.forms))
  const code=game.code
  const finished=game.results.map(r=>r.id)
  const available=topics.filter(t=>(game.genre==='Mixed'||game.genre===t.genre)&&!finished.includes(t.id))
  const recentRank=key=>store.recent.lastIndexOf(key)
  function matches(spec,n){
    if(!spec.letter)return true
    if(spec.rule==='starts')return n.startsWith(spec.letter)
    if(spec.rule==='ends')return n.endsWith(spec.letter)
    return n.includes(spec.letter)
  }
  function materialize(spec){
    const suffix=spec.letter?' '+({starts:'starting with',ends:'ending with',contains:'containing'})[spec.rule]+' “'+spec.letter+'”':''
    if(spec.genre==='Words'){
      const eligible=getWords(code).filter(n=>matches(spec,n)&&!used.has(n)&&countLetters(n)>=spec.min)
      return {...spec,words:new Set(eligible),labels:eligible,text:'Name '+(/^[AEIOU]/.test(languages[code].label)?'an ':'a ')+languages[code].label+' word'+suffix+' ('+spec.min+'+ letters).'}
    }
    const topic=bank.topics[spec.id]
    const rows=new Map()
    for(const forms of topic.groups){
      if(forms.some(n=>used.has(n)))continue
      for(const name of forms) if(matches(spec,name))rows.set(name,{forms,label:forms[0]})
    }
    return {...spec,rows,labels:[...rows.keys()],text:'Name '+topic.noun+suffix+'.'}
  }
  if(game.spec)return materialize(game.spec)
  let result
  function publish(q){
    const {labels,words,rows,...spec}=q
    const choices=shuffle(hooks[q.genre]).sort((a,b)=>store.jokes.indexOf(a)-store.jokes.indexOf(b))
    spec.hook=choices[0]
    game.spec=spec
    remember(store.recent,spec.signature,250)
    remember(store.jokes,spec.hook,40)
    remember(store.themes,spec.id,60)
    return {...q,...spec}
  }
  if(game.genre==='Words'||game.results.length===4){
    const pool=getWords(code)
    const frequent=pool.slice(0,2500)
    const short=['zh_cn','zh_tw','ja','ko','th'].includes(code)
    const options=[]
    const parseLetters=s=>[...s].filter(ch=>/\p{L}/u.test(ch))
    const priorChars=shuffle(new Set(parseLetters(prior)))
    const chars=new Set([...priorChars,...shuffle(frequent.slice(0,250)).flatMap(parseLetters)])
    for(const letter of chars){
      for(const rule of shuffle(['contains','starts','ends'])){
        for(const min of shuffle(short?[1,2,3]:[3,4,5,6,7])){
          const signature=[code,letter,rule,min].join('/')
          if(game.results.some(r=>r.signature===signature))continue
          const opt={genre:'Words',id:'word'+game.results.length,letter,min,rule,signature}
          const sample=frequent.filter(n=>matches(opt,n)&&countLetters(n)>=min)
          if(sample.length>=Math.min(12,Math.ceil(pool.length/30))){
            options.push(opt)
            if(recentRank(signature)<0)break
          }
        }
        if(options.length&&recentRank(options.at(-1).signature)<0)break
      }
      if(options.length&&recentRank(options.at(-1).signature)<0)break
    }
    const pick=options.sort((a,b)=>recentRank(a.signature)-recentRank(b.signature))[0]
    if(!pick)throw Error('Word collection too small')
    return publish(materialize(pick))
  }
  const parent=bank.topics[previous?.id]
  const related=t=>parent?.sub.includes(t.id)&&prior&&(t.groups.some(g=>g.some(n=>previous.forms.includes(n)))||t.noun.split(' ').at(-1)===prior)
  const candidates=shuffle(available).sort((a,b)=>store.themes.indexOf(a.id)-store.themes.indexOf(b.id))
  const letters=shuffle(new Set(prior.replace(/[^a-z]/g,'')))
  const specs=[]
  for(const t of candidates.filter(related))specs.push({id:t.id,genre:t.genre,related:true})
  if(!prior)for(const t of candidates.filter(t=>t.groups.length>=30))specs.push({id:t.id,genre:t.genre})
  for(const letter of new Set([...letters,...shuffle('aeioustlmprcndbgfh')])) {
    for(const rule of shuffle(['starts','contains','ends'])){
      for(const t of candidates) specs.push({id:t.id,genre:t.genre,rule,letter})
    }
  }
  for(const spec of specs){
    spec.signature=[spec.id,spec.rule,spec.letter].join('/')
    if(recentRank(spec.signature)>=0)continue
    const q=materialize(spec)
    if(q.labels.length>=10){result=q;break}
  }
  if(!result){
    const t=candidates[0]
    result=materialize({id:t.id,genre:t.genre,signature:t.id+'//'})
  }
  return publish(result)
}
function evaluate(q,value){
  if(q.person)return q.rows.get(nameKey(value))
  const k=q.words?wordKey(value,run.code):key(value)
  return q.words?(q.words.has(k)?{label:k,forms:[k]}:null):q.rows.get(k)
}
function recommendations(q,prefix='',limit=3){
  if(q.person)return nameHints(q,prefix)
  const typed=q.words?wordKey(prefix,run.code):key(prefix)
  const selection=[]
  const seen=new Set()
  for(const name of q.labels){
    if(!name.startsWith(typed)||name===typed||name.length>28)continue
    const id=q.words?name:q.rows.get(name).label
    if(seen.has(id))continue
    seen.add(id)
    selection.push(name)
    if(selection.length===limit)break
  }
  return selection
}
function examples(q,hit){
  if(q.person)return []
  return recommendations(q,'',10).filter(x=>!hit?.forms.includes(x)).slice(0,3)
}
