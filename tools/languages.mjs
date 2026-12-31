import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
const codes='af ar bg bn br bs ca cs da de el en eo es et eu fa fi fr gl he hi hr hu hy id is it ja ka kk ko lt lv mk ml ms nl no pl pt pt_br ro ru si sk sl sq sr sv ta te th tl tr uk ur vi zh_cn zh_tw'.split(' ')
const names=new Intl.DisplayNames('en',{type:'language'})
const directory='lexicons'
await mkdir(directory,{recursive:true})
const cache='../work/fathom-lexicons'
await mkdir(cache,{recursive:true})
function download(url,file){
  execFileSync('curl',['-fsSL','--retry','2','--max-time','30',url,'-o',file])
}
async function cached(file,url){
  try{return await readFile(file,'utf8')}catch{
    download(url,file)
    return readFile(file,'utf8')
  }
}
const sources={}
for(const code of codes){
  const locale=code.replace('_','-')
  try{
    const size='af br eo hi hy ja kk si ta te tl ur'.split(' ').includes(code)?'full':'50k'
    const data=await cached(cache+'/'+code+'.txt','https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/'+code+'/'+code+'_'+size+'.txt')
    const entries=data.normalize('NFC').toLocaleLowerCase(locale).split(/\r?\n/).map(line=>line.split(' ')[0]).filter(w=>/^\p{L}[\p{L}\p{M}]{0,39}$/u.test(w))
    const words=[...new Set(entries)].slice(0,50000)
    if(words.length<100) continue
    sources[code]={label:names.of(locale),count:words.length,locale}
    await writeFile(directory+'/'+code+'.js','window.lists.'+code+'='+JSON.stringify(words.join(' '))+';\n')
  }catch(e){console.warn(code,e.message.slice(0,100))}
}
const dwyl=await cached(cache+'/dwyl.txt','https://raw.githubusercontent.com/dwyl/english-words/master/words_alpha.txt')
const extra=[...new Set(dwyl.split(/\r?\n/).filter(w=>/^[a-z]+$/.test(w)))]
await writeFile('extended.js','window.extended="'+extra.join(' ')+'";\n')
await writeFile('languages.js','window.languages='+JSON.stringify(sources)+';\nwindow.lists={};\n')
console.log(Object.keys(sources).length,'language files,',Object.values(sources).reduce((n,l)=>n+l.count,0),'word forms,',extra.length,'DWYL entries')
