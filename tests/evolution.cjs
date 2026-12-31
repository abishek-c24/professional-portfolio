const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.env.PREVIEW||'http://127.0.0.1:4321/'

async function verify(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
    page.setDefaultTimeout(8000)
    await page.addInitScript(()=>{
      window.timing={lcp:0,cls:0,longestInteraction:0}
      new PerformanceObserver(list=>{
        for(const entry of list.getEntries())timing.lcp=entry.startTime
      }).observe({type:'largest-contentful-paint',buffered:true})
      new PerformanceObserver(list=>{
        for(const entry of list.getEntries())if(!entry.hadRecentInput)timing.cls+=entry.value
      }).observe({type:'layout-shift',buffered:true})
      new PerformanceObserver(list=>{
        for(const entry of list.getEntries())if(entry.interactionId)timing.longestInteraction=Math.max(timing.longestInteraction,entry.duration)
      }).observe({type:'event',durationThreshold:16,buffered:true})
    })
    await page.goto(base)
    const find=selector=>page.locator(selector)
    const seek=async(id,progress)=>page.evaluate(([id,progress])=>{
      const target=document.querySelector(id)
      window.scrollBy({top:target.getBoundingClientRect().top+(target.offsetHeight-innerHeight)*progress,behavior:'instant'})
    },[id,progress])
    await find('.headset-art.rendered').waitFor()
    await page.evaluate(()=>document.fonts.ready)
    await page.waitForTimeout(1100)
    const nav=find('#mainnav a')
    const cloud=find('.code-cloud.running i').first()
    const drift=await cloud.evaluate(el=>getComputedStyle(el).transform)
    await page.waitForFunction(start=>getComputedStyle(document.querySelector('.code-cloud i')).transform!==start,drift)
    await nav.first().hover()
    await find('#mainnav .quick-trigger').hover()
    await page.waitForFunction(()=>{
      const nav=document.querySelector('#mainnav')
      return nav.hasAttribute('data-preview')&&Math.abs(parseFloat(nav.style.getPropertyValue('--current-x'))-nav.lastElementChild.offsetLeft)<1
    })
    await page.mouse.move(15,200)
    await find('#mainnav[data-preview]').waitFor({state:'detached'})
    await nav.first().press('ArrowRight')
    assert.ok(await nav.nth(1).evaluate(el=>el.matches(':focus')))
    for(const link of await nav.all()){
      const id=await link.getAttribute('href')
      await page.evaluate(()=>{
        window.navigationSettled=false
        window.addEventListener('scrollend',()=>{window.navigationSettled=true},{once:true})
      })
      await link.press('Enter')
      await page.waitForFunction(id=>window.navigationSettled&&location.hash===id&&Math.abs(document.querySelector(id).getBoundingClientRect().top-90)<3,id)
      assert.equal(await link.getAttribute('aria-current'),'true',id)
    }
    const heading=page.getByRole('heading',{level:1})
    assert.equal(await heading.count(),1)
    await seek('#home',0)
    const art=find('.headset-art')
    const pose=()=>art.evaluate(el=>el.style.transform)
    await page.waitForFunction(()=>document.querySelector('.lead').style.opacity==='1')
    const start=await pose()
    for(const f of [.25,.65,.95,.45,1]){
      await seek('#home',f)
      await page.waitForTimeout(120)
      assert.notEqual(await pose(),start)
    }
    await seek('#home',0)
    await page.waitForFunction(()=>document.querySelector('.lead').style.opacity==='1')
    assert.equal(await pose(),start)
    for(const i of [0,2,4,3,1,0]){
      await seek('#process',(i+.5)/5)
      await find('#process[data-step="'+i+'"]').waitFor()
    }
    for(const i of [0,2,4,3,1,0]){
      await seek('#dopayment-demo',(i+.5)/5)
      await find('#dopayment-demo[data-step="'+i+'"]').waitFor()
    }
    await find('.dp-stages button').last().click()
    for(let i=0;i<4;i++)await find('.dp-screen:not([inert]) .dp-theme').press('Enter')
    await find('.dp-screen[inert]').waitFor({state:'detached'})
    assert.equal(await find('.dp-theme').getAttribute('aria-checked'),'false')
    await find('#about [data-skill-group="4"]').click()
    assert.equal(await find('.bench-category').getAttribute('data-value'),'4')
    await find('[data-part="Agentic AI"]').click()
    assert.match(await find('.bench-readout').innerText(),/Learning/)
    await page.setViewportSize({width:375,height:812})
    await seek('#process',.1)
    await find('#process[data-step="0"]').waitFor()
    const panel=await find('#process .pg-body').boundingBox()
    const cdp=await page.context().newCDPSession(page)
    for(const [type,x] of [['touchStart',265],['touchMove',170],['touchMove',85],['touchEnd',0]]){
      await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:panel.y+60}]:[]})
    }
    await find('#process[data-step="1"]').waitFor()
    await page.emulateMedia({reducedMotion:'reduce'})
    await find('.hero.flat').waitFor()
    assert.equal(await find('.disciplines').evaluate(el=>el.inert),false)
    await find('[data-demo=dopayment]').tap()
    assert.equal(await find('#case-title').innerText(),'DoPayment')
    assert.doesNotMatch(await find('.wk-summary').innerText(),/\bAPIs?\b/i)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(250)
    console.log('Local Chromium smoke metrics (ms, CLS unitless)',await page.evaluate(()=>window.timing))
    assert.deepEqual(errors,[])
    console.log('Navigation, reversible scroll, category shortcuts, touch swipe and static case links passed')

  }finally{await browser.close()}
}
verify().catch(error=>{console.error(error);process.exitCode=1})
