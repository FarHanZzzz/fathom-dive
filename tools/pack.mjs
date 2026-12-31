import {readFile, writeFile, rename} from 'node:fs/promises'
import {createHash} from 'node:crypto'

const raw = await readFile(process.argv[2] || 'data/data.noun','utf8')
const nodes = new Map()
for(const line of raw.split('\n')){
  if(!/^\d{8} /.test(line)) continue
  const fields=line.split('|')[0].trim().split(/\s+/)
  const end=4+parseInt(fields[3],16)*2
  const names=[]
  for(let i=4;i<end;i+=2) names.push(fields[i].replaceAll('_',' ').toLowerCase())
  const children=[]
  for(let i=end+1;i<end+1+Number(fields[end])*4;i+=4){
    if(['~','~i'].includes(fields[i])) children.push(fields[i+1])
  }
  nodes.set(fields[0],{names,children})
}
const topics={}
const additions={}
const lines=(await readFile('data/topics.txt','utf8')).trim().split(/\r?\n/)
for(const line of lines){
  if(line.startsWith('#')) continue
  const [id,genre,noun,sub='']=line.split('|')
  if(!nodes.has(id)||topics[id]) throw Error('Check topic '+id)
  const groups=[], seen=new Set([id])
  function walk(root){
    for(const child of nodes.get(root).children){
      if(seen.has(child)) continue
      seen.add(child)
      const labels=nodes.get(child).names.filter(n=>/^[a-z][a-z '-]{1,39}$/.test(n))
      if(labels.length) groups.push(labels)
      walk(child)
    }
  }
  walk(id)
  topics[id]={id,genre,noun,sub:sub.split(' ').filter(Boolean),groups}
  additions[id]=[]
}
const custom=new Set()
const csv=(await readFile('data/words.csv','utf8')).trim().split(/\r?\n/)
for(const [i,row] of csv.entries()){
  if(!i || !row.trim()) continue
  const [id,label,aliases,source,license,...extra]=row.split(',').map(s=>s.trim())
  if(!source||license!=='CC0'||extra.length||!label||!(id==='word'||topics[id])) throw Error('Check words.csv line '+(i+1))
  const forms=[label,...aliases.split('|').filter(Boolean)].map(n=>n.toLowerCase())
  if(forms.some(n=>!/^\p{L}[\p{L} '-]{0,45}$/u.test(n))) throw Error('Invalid spelling on line '+(i+1))
  if(id==='word') forms.forEach(n=>custom.add(n))
  else additions[id].push(forms)
}
for(const topic of Object.values(topics)){
  for(const child of topic.sub){
    if(!topics[child]) throw Error('Missing child '+child)
    topic.groups.push(nodes.get(child).names,...topics[child].groups,...additions[child])
  }
  const pool=new Map()
  for(const forms of [...additions[topic.id],...topic.groups]){
    const clean=forms.filter(v=>!pool.has(v))
    if(!clean.length) continue
    const label=forms.find(v=>pool.has(v))
    const key=label?pool.get(label):clean[0]
    for(const name of clean) pool.set(name,key)
  }
  const rows=new Map()
  for(const [name,key] of pool){
    if(!rows.has(key))rows.set(key,[key])
    if(name!==key) rows.get(key).push(name)
  }
  topic.groups=[...rows.values()]
  if(topic.groups.length<5) throw Error('Insufficient answers for '+topic.noun)
}
const data=JSON.stringify({topics,custom:[...custom]})
const version=createHash('sha256').update(data).update(await readFile('english.js')).digest('hex').slice(0,12)
await writeFile('pack.js.new','window.packVersion="'+version+'";\nwindow.bank='+data+';\n')
await rename('pack.js.new','pack.js')
console.log('Published '+Object.keys(topics).length+' topics, version '+version)
