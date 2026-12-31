import {writeFile, mkdir, rename} from 'node:fs/promises'
import {setTimeout as delay} from 'node:timers/promises'

const ids=[...new Set(process.argv.slice(2))]
if(!ids.length||ids.some(id=>!/^Q[1-9]\d*$/.test(id))) throw Error('Provide Wikidata item IDs, e.g. npm run facts -- Q89')
await mkdir('data/review',{recursive:true})
for(const id of ids){
  const url='https://www.wikidata.org/wiki/Special:EntityData/'+id+'.json'
  let reply
  for(let attempt=0;attempt<3;attempt++){
    reply=await fetch(url,{headers:{'User-Agent':'FathomTrivia/1.0 (local dictionary editor; Node.js)'},signal:AbortSignal.timeout(25000)})
    if (![429,503].includes(reply.status)) break
    const after=reply.headers.get('retry-after')
    const seconds=after && !Number.isFinite(Number(after))?(Date.parse(after)-Date.now())/1000:Number(after)
    if(attempt<2) await delay(Math.max(seconds||0,2**(attempt+1))*1000)
  }
  if(!reply.ok) throw Error('Wikidata returned '+reply.status+' for '+id)
  const payload=await reply.json()
  const entry=payload.entities[id]||Object.values(payload.entities)[0]
  if(!entry?.labels?.en) throw Error('Missing English label for '+id)
  const related=property=>(entry.claims?.[property]||[]).filter(c=>c.rank!=='deprecated').map(c=>c.mainsnak.datavalue?.value?.id).filter(Boolean)
  const label=entry.labels.en.value
  const aliases=(entry.aliases?.en||[]).map(a=>a.value)
  const candidate={id:entry.id,label,aliases,source:url,license:'CC0',revision:entry.lastrevid,retrieved:new Date().toISOString(),
    instanceOf:related('P31'),subclassOf:related('P279'),parentTaxon:related('P171')}
  const path='data/review/'+id+'.json'
  await writeFile(path+'.tmp',JSON.stringify(candidate,null,2)+'\n')
  await rename(path+'.tmp',path)
  console.log('Ready to review:',path)
  await delay(1000)
}
