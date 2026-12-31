import { build } from 'esbuild'
import { cp, mkdir, readdir, rm } from 'node:fs/promises'

await build({entryPoints:['scene.js'], bundle:true, minify:true, outfile:'motion.js'})
await build({entryPoints:['chip.js'],bundle:true,minify:true,format:'esm',outfile:'chip.min.js'})
const font='node_modules/@fontsource-variable/bricolage-grotesque/'
const files=[
 'index.html','_headers','robots.txt','main.css','dashboard.css','pipeline.css','bench.css','work.css','archive-index.css','search.css','motion.js','chip.min.js',
 'inter.woff2','INTER-LICENSE.txt','THREE-LICENSE.txt',
 ...['portrait.webp','headphones.svg','wave.svg','headset.svg','ace.svg','projects/flipx.jpg','projects/gloves.jpg','projects/buck.png','projects/meter.jpg','career-0.svg','career-1.svg','career-2.svg','career-3.svg',
 'bricolage.woff2','bricolage-license.txt','caveat-latin-500-normal.woff2','caveat-license.txt','jetbrains-mono-latin-wght-normal.woff2',
 'jetbrains-mono-license.txt','motion-license.md','motion-dom-license.md','motion-utils-license.md','tslib-license.txt'].map(name=>'assets/'+name)
]
await cp(font+'files/bricolage-grotesque-latin-standard-normal.woff2','assets/bricolage.woff2')
await cp(font+'LICENSE','assets/bricolage-license.txt')
await mkdir('dist/assets/projects',{recursive:true})
for(const file of files)await cp(file,'dist/'+file)
// Retire obsolete generated styles, illustrations and directories from previous editions.
const keepDirs=new Set(['assets','assets/projects'])
for(const path of ['','assets/','assets/projects/']){
  for(const name of await readdir('dist/'+path,{withFileTypes:true})){
    const entry=path+name.name
    if(!files.includes(entry)&&!(name.isDirectory()&&keepDirs.has(entry))){
      await rm('dist/'+entry,{recursive:true,force:true})
    }
  }
}
