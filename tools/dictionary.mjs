import {readFile, writeFile, mkdtemp, rm, rename, copyFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'

const folder = await mkdtemp(join(tmpdir(), 'fathom-'))
try {
  const archive = process.argv[2] ? resolve(process.argv[2]) : join(folder,'words.tgz')
  if (!process.argv[2]) execFileSync('curl', ['-fsSL','--retry','2','https://wordnetcode.princeton.edu/3.0/WNdb-3.0.tar.gz','-o',archive])
  const hash = createHash('sha256').update(await readFile(archive)).digest('hex')
  if (hash !== '658b1ba191f5f98c2e9bae3e25c186013158f30ef779f191d2a44e5d25046dc8') throw Error('Unexpected WordNet 3.0 file')
  execFileSync('tar',['-xzf',archive,'-C',folder])
  await copyFile(join(folder,'dict','data.noun'),'data/data.noun')
  const words = new Set()
  for (const pos of ['noun','verb','adj','adv']) {
    const index = await readFile(join(folder,'dict','index.'+pos),'utf8')
    for(const line of index.split(/\r?\n/)) {
      const word = line.split(' ',1)[0]
      if (/^[a-z]+$/.test(word)) words.add(word)
    }
  }
  const data = '// WordNet 3.0, Copyright 2006 by Princeton University. See WORDNET-LICENSE.txt\nwindow.english = "' + [...words].sort().join(' ') + '".split(" ");\n'
  await writeFile('english.js.tmp', data)
  await rename('english.js.tmp','english.js')
  console.log(words.size,'single-word entries')
} finally {
  await rm(folder,{recursive:true,force:true})
}
