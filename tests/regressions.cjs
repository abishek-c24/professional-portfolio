const assert=require('node:assert/strict')
const crypto=require('node:crypto')
const fs=require('node:fs')
const path=require('node:path')
const {chromium}=require('playwright')

const root=path.resolve(__dirname,'..')
const base=process.env.PREVIEW||'http://127.0.0.1:4321/'

function verifyHeadersFile(){
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
  const headers=fs.readFileSync(path.join(root,'dist','_headers'),'utf8')
  const script=html.match(/<script>([\s\S]*?)<\/script>/)
  assert.ok(script,'Inline bootstrap script missing in index.html')
  const hash='sha256-'+crypto.createHash('sha256').update(script[1]).digest('base64')
  assert.ok(headers.includes(`'${hash}'`),`_headers CSP hash out of date; expected '${hash}'`)
  const cspLine=headers.match(/^\s*Content-Security-Policy:\s*(.+)$/m)
  assert.ok(cspLine,'Content-Security-Policy missing in dist/_headers')
  for(const ref of [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1])){
    if(/^(https?:|#)/.test(ref))continue
    assert.ok(fs.existsSync(path.join(root,'dist',ref)),`Missing built asset: dist/${ref}`)
  }
  return cspLine[1]
}

async function run(){
  const csp=verifyHeadersFile()
  // Drop upgrade-insecure-requests only for loopback HTTP verification.
  const localCsp=csp.replace(/;\s*upgrade-insecure-requests\b/i,'')

  const execPath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':chromium.executablePath())
  const browser=await chromium.launch({executablePath:execPath,args:['--disable-webgl']})
  try{
    // 1. Enforce exact production CSP and verify zero violations + reduced-motion skips chip.min.js.
    const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
    const errors=[],cspViolations=[],requests=[]
    page.on('pageerror',e=>errors.push(e.message))
    let allowSimulatedStatus=false
    page.on('console',msg=>{
      if(msg.type()==='error'){
        if(/content security policy/i.test(msg.text()))cspViolations.push(msg.text())
        if(allowSimulatedStatus&&/status of (502|429)\b/.test(msg.text()))return
        errors.push(msg.text())
      }
    })
    page.on('request',req=>requests.push(req.url()))
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url())
      if(url.origin!==new URL(base).origin)return route.abort()
      const response=await route.fetch()
      await route.fulfill({response,headers:{...response.headers(),'content-security-policy':localCsp}})
    })
    await page.goto(base)
    await page.evaluate(()=>document.fonts.ready)
    await page.locator('.face.ready').waitFor()
    await page.locator('#camware').scrollIntoViewIfNeeded()
    await page.locator('#camware.vault-flat').waitFor()
    assert.equal(requests.some(u=>u.includes('chip.min.js')),false,'chip.min.js should not load under reduced motion')

    // 2. DoPayment legend integers sum to exact total (₹1,48,856).
    const legendSum=await page.locator('.dp-legend b').evaluateAll(nodes=>
      nodes.reduce((sum,el)=>sum+Number(el.textContent.replace(/[^\d]/g,'')),0)
    )
    assert.equal(legendSum,148856,'DoPayment legend rounded amounts must sum to ₹1,48,856')

    // 3. Bench off-screen category picker keyboard navigation must not throw.
    await page.locator('.bench-view button').last().click()
    const picker=page.locator('.bench-category')
    await picker.focus()
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('m')
    assert.equal(await page.locator('.bench-options').evaluate(el=>el.inert),true)

    // 4. Archive expanded drawer controls must keep focus on ArrowDown (not jump rows).
    await page.locator('#archive').scrollIntoViewIfNeeded()
    const bookmark=page.locator('.archive-index [aria-expanded=true]+.repo-preview .bookmark').first()
    await bookmark.focus()
    await page.keyboard.press('ArrowDown')
    assert.equal(await bookmark.evaluate(el=>el===document.activeElement),true,'ArrowDown inside expanded drawer should not hijack focus')
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('#archive li>button').first().getAttribute('aria-expanded'),'false')

    // 5. Contact form resilience: HTML 502, HTTP 429, and close-mid-request race.
    let handler
    await page.unrouteAll({behavior:'wait'})
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.origin===new URL(base).origin&&url.pathname==='/api/contact')return handler(route)
      if(url.origin===new URL(base).origin)return route.continue()
      return route.abort()
    })
    const trigger=page.locator('#contact .message-button')
    const dialog=page.locator('#message-dialog')
    const form=dialog.locator('form')
    const submit=dialog.locator('button[type=submit]')
    await trigger.click()
    await dialog.locator('[name=name]').fill('Alex')
    await dialog.locator('[name=email]').fill('alex@example.com')
    await dialog.locator('textarea').fill('Checking error handling')

    allowSimulatedStatus=true
    handler=route=>route.fulfill({status:502,contentType:'text/html',body:'<h1>Bad Gateway</h1>'})
    await submit.click()
    await dialog.getByText(/couldn’t confirm/).waitFor()
    assert.equal(await dialog.locator('textarea').inputValue(),'Checking error handling')

    handler=route=>route.fulfill({status:429,contentType:'text/plain',body:'Too Many Requests'})
    await submit.click()
    await dialog.getByText(/Too many requests/).waitFor()
    allowSimulatedStatus=false

    let resolveInFlight
    handler=route=>new Promise(resolve=>{
      resolveInFlight=()=>resolve(route.fulfill({json:{ok:true,message:'Submission successful'}}))
    })
    await Promise.all([page.waitForRequest('**/api/contact'),submit.click()])
    await page.keyboard.press('Escape')
    await dialog.waitFor({state:'hidden'})
    resolveInFlight()
    await page.waitForTimeout(100)
    await trigger.click()
    assert.equal(await form.isVisible(),true,'Form must stay visible after reopening from mid-flight close')
    assert.equal(await dialog.locator('textarea').inputValue(),'')

    // 6. Camware zoom keyboard pan must stay numeric (no NaN% transformOrigin).
    await page.evaluate(()=>window.openProject('camware'))
    const zoom=page.locator('.case-modal .wk-inspect')
    await zoom.click()
    await page.locator('.case-modal .wk-photo img').evaluate(img=>{img.style.transformOrigin='50%'})
    await zoom.focus()
    await page.keyboard.press('ArrowRight')
    const origin=await page.locator('.case-modal .wk-photo img').evaluate(img=>img.style.transformOrigin)
    assert.equal(origin.includes('NaN'),false,'Camware zoom origin must not contain NaN: '+origin)
    await page.keyboard.press('Escape')
    await page.locator('.case-modal[open]').waitFor({state:'detached'})

    // 7. Corrupted localStorage bookmarks must not crash archive init.
    await page.evaluate(()=>localStorage.setItem('portfolio.saved','{corrupt'))
    await page.reload()
    await page.locator('#archive .saved').waitFor()
    assert.equal(await page.evaluate(()=>localStorage.getItem('portfolio.saved')),null)

    assert.deepEqual(cspViolations,[])
    assert.deepEqual(errors,[])
    console.log('Regressions passed: production CSP, reduced-motion 3D skip, legend sum, off-screen picker, archive keys, contact 502/429/close-race, corrupt localStorage')
  }finally{await browser.close()}
}

run().catch(err=>{console.error(err);process.exitCode=1})
