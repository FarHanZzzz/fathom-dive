import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'

const types={'.jpg':'image/jpeg','.mp4':'video/mp4','.png':'image/png','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'}
const port=Number(process.env.PORT||4178)
createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
    if(path.includes('/')&&!/^media\/[a-z]+\.(?:jpg|png|mp4)$/.test(path)&&!/^lexicons\/[a-z_]+\.js$/.test(path))throw Error()
    if(!types[extname(path)])throw Error()
    const data=await readFile(new URL('../'+path,import.meta.url))
    if(extname(path)==='.mp4'){
      res.setHeader('Accept-Ranges','bytes')
      const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
      if(match){
        const from=Number(match[1]),to=Math.min(data.length-1,Number(match[2]||data.length-1))
        if(from>to){res.writeHead(416,{'Content-Range':'bytes */'+data.length});res.end();return}
        res.writeHead(206,{'Content-Type':'video/mp4','Content-Length':to-from+1,'Content-Range':`bytes ${from}-${to}/${data.length}`})
        res.end(data.subarray(from,to+1))
        return
      }
    }
    res.writeHead(200,{'Content-Type':types[extname(path)],'Cache-Control':'no-cache'})
    res.end(data)
  }catch{res.writeHead(404);res.end('Missing file')}
}).listen(port,'127.0.0.1',()=>console.log('Fathom running on http://127.0.0.1:'+port))
