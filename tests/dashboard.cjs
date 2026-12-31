const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const base=process.env.PREVIEW||'http://127.0.0.1:4321/'
const out=process.env.SCREENSHOTS
async function check(browser,width,height){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<800})
  const failures=[]
  page.on('pageerror',e=>failures.push(e.message))
  page.setDefaultTimeout(6500)
  const get=s=>page.locator(s)
  const click=s=>get(s).click()
  const press=key=>page.keyboard.press(key)
  const snap=async name=>{
    if(!out)return
    fs.mkdirSync(out,{recursive:true})
    await page.waitForTimeout(660)
    await page.screenshot({path:out+'/'+name+'-'+width+'.jpg',quality:94})
  }
  const scan=async selector=>{
    const violations=await page.evaluate(async selector=>(await axe.run(selector,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]),selector)
    assert.deepEqual(violations,[])
  }
  await page.goto(base)
  await page.evaluate(()=>document.fonts.ready)
  await get('.face.ready').waitFor()
  if(width===1440){
    await get('.phones').hover()
    await get('.glyph-wave').waitFor()
    assert.equal(await get('.glyph-wave').evaluate(el=>getComputedStyle(el).filter),'grayscale(1)')
    await page.mouse.move(1,1)
    await get('.glyph-wave').waitFor({state:'hidden'})
    assert.equal(await get('.code-cloud i').count(),18)
  }
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  await get('#dopayment-demo').evaluate(el=>el.scrollIntoView({behavior:'instant',block:'start'}))
  const stage=async i=>{
    await get('.dp-stages button').nth(i).click()
    await get('#dopayment-demo[data-step="'+i+'"]').waitFor()
  }
  const main=get('.dp-main')
  if(width===375){
    await stage(0)
    const frame=await get('.dp-frame').boundingBox()
    const cdp=await page.context().newCDPSession(page)
    for(const [type,x] of [['touchStart',270],['touchMove',185],['touchMove',65],['touchEnd',0]]){
      await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:frame.y+170}]:[]})
    }
    await get('#dopayment-demo[data-step="1"]').waitFor()
  }
  await stage(2)
  await snap('Split')
  assert.ok(await main.evaluate(el=>{
    const r=el.querySelector('.dp-flow').getBoundingClientRect()
    return r.top>=el.getBoundingClientRect().top&&r.bottom<=el.getBoundingClientRect().bottom
  }))
  await stage(3)
  await snap('Track')
  if(width===1440){
    const seek=async progress=>{
      await get('#dopayment-demo').evaluate((el,p)=>{
        window.scrollBy({top:el.getBoundingClientRect().top+(el.offsetHeight-innerHeight)*p,behavior:'instant'})
      },progress)
      await page.waitForTimeout(200)
      return main.evaluate(el=>el.scrollTop)
    }
    const bottom=await seek(.78)
    const returning=await seek(.84)
    assert.ok(bottom>returning&&returning>0)
    assert.equal(await seek(.78),bottom)
    assert.equal(await seek(.5),0)
  }
  await stage(4)
  assert.equal(await main.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true)
  await click('.dp-expand')
  await get('.dp-large[open]').waitFor()
  assert.ok((await get('.dp-screen').boundingBox()).y>=0)
  await snap('Expanded')
  if(await get('.dp-rail').isVisible()){
    await click('.dp-collapse')
    await get('.dp-screen.compact').waitFor()
    await get('.dp-nav [data-go=Orders]').hover()
    await get('.dp-tip').waitFor()
    assert.match(await get('.dp-tip').innerText(),/shipment/)
    await click('.dp-collapse')
    await click('.dp-business')
    assert.match(await get('.dp-detail').innerText(),/Daily Fresh Mart/)
    await press('Escape')
  }else{
    await get('.dp-menu').tap()
    await click('.dp-detail [data-go=Stock]')
    assert.match(await get('.dp-detail').innerText(),/Brightwell/)
    await press('Escape')
  }
  await click('[data-menu=Notifications]')
  await snap('Alerts')
  await click('.dp-detail [data-alert="1"]')
  assert.match(await get('.dp-detail').innerText(),/Kaveri/)
  await press('Escape')
  await click('[data-menu=Profile]')
  await click('.dp-detail [data-go=Dark]')
  await get('.dp-screen[inert]').waitFor({state:'detached'})
  await snap('Expanded-dark')
  await get('.dp-theme').press('Control+k')
  const input=get('.dp-detail input')
  await input.fill('no such product')
  assert.equal(await get('.dp-results').innerText(),'No matches')
  await input.fill('collections')
  await press('ArrowDown')
  await press('Enter')
  await page.waitForFunction(()=>document.querySelector('.dp-main').scrollTop>0)
  await page.waitForTimeout(900)
  await get('[data-day="17"]').hover()
  await get('.dp-tip').waitFor()
  assert.match(await get('.dp-tip').innerText(),/18 Dec.*UPI.*Cash.*Shared/s)
  await snap('Collections')
  await get('[data-day="17"]').press('ArrowRight')
  await press('Enter')
  assert.match(await get('.dp-detail').innerText(),/19 Dec/)
  await press('Escape')
  await click('[data-payment="1"]')
  assert.match(await get('.dp-detail').innerText(),/Partner shares due/)
  await press('Escape')
  await click('[data-menu=Search]')
  await input.fill('Invoices')
  await press('Enter')
  await page.waitForTimeout(800)
  await snap('Supplier')
  await click('[data-bill="0"]')
  assert.match(await get('.dp-detail').innerText(),/1,848.00 outstanding/)
  await press('Escape')
  await click('[data-product="0"]')
  assert.match(await get('.dp-detail').innerText(),/182 units/)
  await press('Escape')
  await click('[data-kpi="0"]')
  assert.match(await get('.dp-detail').innerText(),/Previous 30 days/)
  await press('Escape')
  await click('.dp-greet [data-go="Place order"]')
  assert.match(await get('.dp-detail').innerText(),/Read-only demo/)
  await press('Escape')
  await click('.dp-greet [data-go="Collect payment"]')
  assert.equal(await get('.dp-detail a').getAttribute('href'),'https://dopayment.up.railway.app/app/login')
  await press('Escape')
  if([375,1440].includes(width))await scan('.dp-large')
  await press('Escape')
  await get('.dp-frame .dp-screen').waitFor()
  assert.equal(await get('.dp-expand').evaluate(el=>el===document.activeElement),true)
  await page.emulateMedia({reducedMotion:'reduce'})
  await get('html.still').waitFor()
  await stage(4)
  await click('.dp-theme')
  assert.equal(await get('.dp-screen[inert]').count(),0)
  assert.equal(await get('.dp-screen').getAttribute('data-theme'),'light')
  await scan('#dopayment-demo')
  assert.deepEqual(failures,[])
  await page.close()
  console.log(width,'dashboard passed')
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-webgl']})
  try{
    for(const [w,h] of [[1440,900],[375,812],[320,660],[768,1024],[1067,768],[1920,1080]]){
      if(!process.env.WIDTHS||process.env.WIDTHS.split(',').includes(String(w)))await check(browser,w,h)
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

