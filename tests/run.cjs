const {spawn,execFileSync}=require('node:child_process')
const fs=require('node:fs')
const http=require('node:http')
const path=require('node:path')

const root=path.resolve(__dirname,'..')
const url='http://127.0.0.1:4321/'
const suites=['contact-function.cjs','redesign.cjs','dashboard.cjs','interactions.cjs','evolution.cjs','contact.cjs','regressions.cjs']

function waitReady(timeoutMs=10000){
  const start=Date.now()
  return new Promise((resolve,reject)=>{
    const ping=()=>{
      const req=http.get(url,res=>{res.resume();res.statusCode===200?resolve():retry()})
      req.on('error',retry)
      req.setTimeout(1000,()=>{req.destroy();retry()})
    }
    const retry=()=>{
      if(Date.now()-start>timeoutMs)return reject(new Error('Preview server did not start on '+url))
      setTimeout(ping,150)
    }
    ping()
  })
}

function resolveChromium(){
  if(process.env.CHROMIUM)return process.env.CHROMIUM
  if(fs.existsSync('/usr/bin/chromium'))return '/usr/bin/chromium'
  return require('playwright').chromium.executablePath()
}

async function main(){
  execFileSync(process.execPath,['build.mjs'],{cwd:root,stdio:'inherit'})
  const server=spawn('python3',['-m','http.server','4321','--bind','127.0.0.1','--directory','dist'],{
    cwd:root,stdio:'ignore'
  })
  try{
    await waitReady()
    const env={...process.env,PREVIEW:url,CHROMIUM:resolveChromium()}
    for(const file of suites){
      console.log(`\n=== ${file} ===`)
      execFileSync(process.execPath,[path.join('tests',file)],{cwd:root,env,stdio:'inherit'})
    }
    console.log('\nAll verification suites passed.')
  }finally{
    server.kill('SIGTERM')
  }
}

main().catch(err=>{console.error(err);process.exitCode=1})
