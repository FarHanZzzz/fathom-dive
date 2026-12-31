import {readFile,writeFile,readdir} from 'node:fs/promises'
const text=path=>readFile(path,'utf8')
const uri=async(path,type)=>'data:'+type+';base64,'+(await readFile(path)).toString('base64')
const css=(await text('style.css')).replace('nunito.woff2',await uri('nunito.woff2','font/woff2'))
let html=(await text('index.html'))
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('src="sub.svg"','src="'+await uri('sub.svg','image/svg+xml')+'"')
for(const img of ['reef.png','abyss.png'])html=html.replace('src="'+img+'"','src="'+await uri(img,'image/png')+'"')
for(const name of ['languages.js','english.js','extended.js','lexicons/en.js','pack.js','ocean.js','people.js','questions.js','game.js']){
  let script=await text(name)
  if(name==='people.js'){
    for(const file of await readdir('media')){
      const path='media/'+file
      const type=file.endsWith('.mp4')?'video/mp4':file.endsWith('.png')?'image/png':'image/jpeg'
      const data=await uri(path,type)
      script=script.replaceAll(path,()=>data)
    }
  }
  if(name==='languages.js'){
    for(const file of await readdir('lexicons')){
      if(file.endsWith('.js')&&file!=='en.js')script+=await text('lexicons/'+file)
    }
  }
  script=script.replaceAll('SOURCES.txt','WORDNET-LICENSE.txt').replaceAll('href="WORDNET-LICENSE.txt" target="_blank"','href="#licenses" onclick="document.getElementById(&quot;licenses&quot;).showModal();return false"')
  html=html.replace('<script src="'+name+'"></script>',()=>'<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>')
}
const notices=await Promise.all(['SOURCES.txt','LICENSE','DWYL-LICENSE.txt','WORDNET-LICENSE.txt','NUNITO-LICENSE.txt'].map(text))
const licenseText=notices.join('\n\n').replaceAll('&','&amp;').replaceAll('<','&lt;')
const dialog='<dialog id="licenses"><button onclick="this.parentElement.close()" class="alt">Close</button><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+licenseText+'</pre></dialog>'
await writeFile(process.argv[2]||'Fathom.html',html.replace('</body>',()=>dialog+'</body>'))
