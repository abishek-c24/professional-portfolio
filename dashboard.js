import {animate} from 'motion'
import {clamp, still, trackProgress} from './movement'
import {screen, stages, logo, icon, live, closeIcon, nav, actions, alerts, shares, days,
  kpis, payments, invoices, products, total, money, exact} from './dashboard-view'

const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
const link=`<a href="${live}" target="_blank" rel="noopener noreferrer">Open live demo ↗</a>`

export function initDashboard(){
  const root=document.querySelector('#dopayment-demo')
  root.innerHTML=`<div class="dp-pin">
    <h2 id="dp-heading"><i>${logo}</i><span>One sale, <em>every share.</em></span></h2>
    <div class="dp-stages" role="group" aria-label="DoPayment stages">${stages.map(([name,,path],i)=>`${i?'<i></i>':''}<button>${icon(path)}${name}</button>`).join('')}</div>
    <div class="dp-frame">${screen()}</div>
    <dialog class="dp-large" aria-label="Expanded DoPayment dashboard"></dialog>
    <div class="dp-footer"><p aria-live="polite"></p><div><button class="pill" aria-haspopup="dialog">Case study ↗</button>
    <a class="blue" href="${live}" target="_blank" rel="noopener noreferrer">Try DoPayment ↗</a></div></div>
  </div>`
  const get=s=>root.querySelector(s)
  const app=get('.dp-screen'),pin=get('.dp-pin'),frame=get('.dp-frame'),dialog=get('.dp-large')
  const all=s=>[...app.querySelectorAll(s)]
  const theme=get('.dp-theme'),expand=get('.dp-expand'),collapse=get('.dp-collapse')
  const buttons=[...root.querySelectorAll('.dp-stages button')],lines=root.querySelectorAll('.dp-stages i')
  const detail=get('.dp-detail'),tip=get('.dp-tip'),main=get('.dp-main'),rail=get('.dp-rail')
  const legend=all('.dp-legend button'), ribbons=all('.dp-flow g'),info=get('.dp-info')
  const side=all('.dp-nav button'),marker=get('.dp-nav>i'),caption=get('.dp-footer p')
  const amount=get('.dp-volume strong'),figures=all('[data-figure]'),bars=all('[data-day]')
  const questions=all('.dp-questions>div'),cards=all('.dp-alerts button')
  let current=-1,pinned=false,detach,wipe,snapshot,touch,selected=-1,opener,active=side[0]
  let panRange=0,splitTop=0,chartTop=0,lastAmount=-1,lastKpi=-1,exploring=false
  function finishTheme(){
    wipe?.cancel()
    snapshot?.remove()
    snapshot=wipe=null
    app.style.removeProperty('clip-path')
  }
  function setTheme(dark){
    finishTheme()
    if(dark===(app.dataset.theme==='dark'))return
    hideTip()
    if(!still()){
      snapshot=app.cloneNode(true)
      snapshot.inert=true
      snapshot.setAttribute('aria-hidden','true')
      snapshot.querySelectorAll('[id]').forEach(el=>el.id='old-'+el.id)
      snapshot.querySelectorAll('.dp-flow path').forEach((el,i)=>el.setAttribute('fill','url(#old-dp-fill-'+i+')'))
      app.after(snapshot)
      snapshot.querySelector('.dp-main').scrollTop=main.scrollTop
      snapshot.querySelector('.dp-rail').scrollTop=rail.scrollTop
      const r=theme.getBoundingClientRect(),box=app.getBoundingClientRect()
      const origin=(r.left-box.left+r.width/2)+'px '+(r.top-box.top+r.height/2)+'px'
      wipe=animate(app,{clipPath:[`circle(0px at ${origin})`,`circle(${Math.ceil(Math.hypot(box.width,box.height))}px at ${origin})`]},{duration:.46,ease:[.22,.65,.26,1],onComplete:finishTheme})
    }
    app.dataset.theme=dark?'dark':'light'
    theme.setAttribute('aria-checked',dark)
  }
  theme.onclick=()=>setTheme(app.dataset.theme==='light')

  function mark(button){
    marker.style.transform='translateY('+button.offsetTop+'px)'
  }
  function select(name){
    active=side.find(b=>b.dataset.go===name)||side[0]
    for(const button of side)button.setAttribute('aria-pressed',button===active)
    mark(active)
  }
  for(const button of side){
    button.onpointerenter=button.onfocus=()=>mark(button)
    button.onpointerleave=button.onblur=()=>mark(active)
  }
  collapse.onclick=()=>{
    const compact=app.classList.toggle('compact')
    collapse.dataset.tip=compact?'Expand navigation':'Collapse navigation'
    collapse.setAttribute('aria-label',collapse.dataset.tip)
    hideTip()
    mark(active)
  }
  function hideTip(){
    tip.hidden=true
  }
  function showTip(el,text,e){
    if(!text||!detail.hidden||(!current&&main.contains(el)))return
    const box=app.getBoundingClientRect(),r=el.getBoundingClientRect()
    const x=(e?.clientX??r.left+r.width/2)-box.left,y=(e?.clientY??r.top)-box.top
    if(tip.textContent!==text)tip.textContent=text
    tip.hidden=false
    tip.style.left=Math.max(6,Math.min(x-tip.offsetWidth/2,box.width-tip.offsetWidth-6))+'px'
    tip.style.top=(y>tip.offsetHeight+16?y-tip.offsetHeight-10:y+(e?16:r.height+6))+'px'
  }
  function highlight(index){
    ribbons.forEach((r,i)=>r.style.opacity=index===-1||index===i?1:.19)
    legend.forEach((b,i)=>b.classList.toggle('lit',index===i))
    info.textContent=index<0?'Select a share for the exact amount':shareText(index)
  }
  function shareText(i){
    const [name,value]=shares[i]
    return name+' · '+(value*100/total).toFixed(1)+'% · '+exact(value)
  }
  function inspect(el,text){
    el.onpointermove=e=>{if(e.pointerType!=='touch')showTip(el,text,e)}
    el.onfocus=()=>{if(el.matches(':focus-visible'))showTip(el,text)}
    el.onpointerleave=el.onpointercancel=el.onblur=hideTip
  }
  for(const el of all('[data-tip]')){
    el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')showTip(el,el.dataset.tip)})
    el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))showTip(el,el.dataset.tip)})
    el.addEventListener('pointerleave',hideTip)
    el.addEventListener('pointercancel',hideTip)
    el.addEventListener('blur',hideTip)
  }
  main.onscroll=rail.onscroll=hideTip
  for(const el of all('[data-stream]')){
    const i=+el.dataset.stream
    inspect(el,shareText(i))
    el.onpointerenter=()=>highlight(i)
    el.addEventListener('pointerleave',()=>highlight(selected))
    el.onclick=()=>{
      if(current<2)choose(2)
      selected=selected===i?-1:i
      legend.forEach((b,j)=>b.setAttribute('aria-pressed',selected===j))
      highlight(selected)
      hideTip()
    }
  }
  bars.forEach((bar,i)=>{
    const d=days[i]
    inspect(bar,[d.label+' · '+money(d.value),'UPI  '+money(d.upi),'Cash  '+money(d.cash),'Shared  '+exact(d.share)].join('\n'))
    bar.onclick=()=>preview(d.label+' · '+money(d.value),['UPI '+money(d.upi),'Cash '+money(d.cash),'Shared with partners '+exact(d.share)],bar)
    bar.onkeydown=e=>{
      const next={ArrowLeft:Math.max(0,i-1),ArrowRight:Math.min(29,i+1),Home:0,End:29}[e.key]
      if(next===undefined)return
      e.preventDefault()
      bar.tabIndex=-1
      bars[next].tabIndex=0
      bars[next].focus()
    }
  })

  function closePanel(restore=true){
    if(!opener)return
    const old=opener
    opener=null
    detail.hidden=true
    detail.replaceChildren()
    if(old.hasAttribute('aria-expanded'))old.setAttribute('aria-expanded','false')
    if(restore)old.focus({preventScroll:true})
  }
  function panel(name,body,trigger){
    const origin=detail.contains(trigger)?opener:trigger
    closePanel(false)
    hideTip()
    opener=origin
    if(origin.hasAttribute('aria-expanded'))origin.setAttribute('aria-expanded','true')
    detail.classList.toggle('dp-left',rail.contains(origin)||origin===get('.dp-menu'))
    detail.innerHTML=`<div class="dp-title"><strong>${name}</strong><button class="dp-close" aria-label="Close details">${closeIcon}</button></div>${body}`
    detail.hidden=false
    const target=detail.querySelector('input,button:not(.dp-close),a')||detail.querySelector('button')
    target.focus({preventScroll:true})
  }
  function preview(title,rows,trigger){
    panel(title,rows.map(row=>'<p>'+row+'</p>').join('')+'<small>Read-only demo</small>'+link,trigger)
  }
  function payment(i,trigger){
    const [method,value,age]=payments[i]
    const part=Math.round(value*(total-shares[3][1])/total*100)/100
    preview('PAY-DFM-00'+(856-i),[method+' · '+age+' ago · '+exact(value),
      (method==='Cash'?'Partner shares due ':'Sent to partners ')+exact(part),'Kept by you '+exact(value-part)],trigger)
  }
  const paymentNames=payments.map((_,i)=>'PAY-DFM-00'+(856-i))
  const productNames=products.map(p=>p[0])
  const items=nav.concat(['Place order','Collections by day','Best sellers'],paymentNames,productNames)
  const choices=list=>list.map(name=>`<button data-go="${name}">${name}</button>`).join('')
  function menu(name,trigger){
    if(opener===trigger){closePanel();return}
    if(name==='Search'){
      panel('Search dashboard','<input type="search" aria-label="Search retailer dashboard" placeholder="Find payments, stock, products…"><div class="dp-results"></div>',trigger)
      const input=detail.querySelector('input'),results=detail.querySelector('.dp-results')
      input.oninput=()=>{
        const matches=items.filter(item=>item.toLowerCase().includes(input.value.trim().toLowerCase()))
        results.innerHTML=choices(matches)||'<p role="status">No matches</p>'
      }
      input.oninput()
    }else if(name==='Notifications'){
      panel(name,alerts.map(([,title],i)=>`<button data-alert="${i}">${title}</button>`).join(''),trigger)
    }else if(name==='Profile'){
      panel('Priya · Retailer','<p>Daily Fresh Mart</p><small>Appearance</small>'+choices(['Light','Dark','Match this device'])+'<button data-menu="Business">Switch business</button>',trigger)
    }else if(name==='Business'){
      panel('Business','<button data-go="Home">✓ Daily Fresh Mart · Retailer</button><p>Explore other demo roles in DoPayment.</p>'+link,trigger)
    }else panel('Navigation','<button data-menu="Business">Daily Fresh Mart · Retailer</button>'+choices(nav)+link,trigger)
  }
  function go(name,trigger){
    if(paymentNames.includes(name))return payment(paymentNames.indexOf(name),trigger)
    if(productNames.includes(name))return product(productNames.indexOf(name),trigger)
    if(['Dark','Light','Match this device'].includes(name)){
      closePanel()
      setTheme(name==='Dark'||name==='Match this device'&&matchMedia('(prefers-color-scheme: dark)').matches)
      return
    }
    if(name==='Settings')return menu('Profile',trigger)
    if(name==='All payments')return panel('Latest payments',choices(paymentNames)+link,trigger)
    if(actions[name])return preview(name,actions[name],trigger)
    const alert={Orders:1,Dues:2,Stock:3,Agreements:0}[name]
    if(alert!==undefined)return preview(alerts[alert][1],[alerts[alert][2]],trigger)
    closePanel()
    if(!exploring&&!dialog.open)choose(4)
    select(name==='Collections by day'?'Activity':name)
    const selector={Home:'.dp-greet',Payments:'.dp-payments','Shares sent':'.dp-summary',Invoices:'.dp-bills',Activity:'.dp-daily','Collections by day':'.dp-daily','Best sellers':'.dp-products'}[name]
    const target=app.querySelector(selector)
    target.tabIndex=-1
    target.focus({preventScroll:true})
    main.scrollTo({top:target.offsetTop-10,behavior:still()?'instant':'smooth'})
  }
  function product(i,trigger){
    const [name,n,value]=products[i]
    preview(name,[n+' units sold in 30 days',exact(value/n)+' per unit',exact(value)+' in sales'],trigger)
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    const d=b.dataset
    if(b.matches('.dp-close'))closePanel()
    else if(d.menu)menu(d.menu,b)
    else if(d.go)go(d.go,b)
    else if(d.alert)preview(alerts[d.alert][1],[alerts[d.alert][2]],b)
    else if(d.payment)payment(+d.payment,b)
    else if(d.product)product(+d.product,b)
    else if(d.bill){
      const [name,value,paid,due]=invoices[d.bill]
      preview(name+' · INV-KD-000'+(47+Number(d.bill)),[exact(value)+' invoiced',exact(paid)+' settled',exact(value-paid)+' outstanding · due '+due+' Jan'],b)
    }else if(d.kpi){
      const [name,n,prev,,description]=kpis[d.kpi]
      preview(name,[exact(n),description,...(prev?['Previous 30 days · '+exact(prev)]:[])],b)
    }
  })
  function outside(e){
    if(opener&&!detail.contains(e.target)&&!opener.contains(e.target))closePanel(false)
  }
  document.addEventListener('pointerdown',outside)
  document.addEventListener('focusin',outside)
  app.onkeydown=e=>{
    if(e.key==='Escape'){
      hideTip()
      if(opener){e.preventDefault();e.stopPropagation();closePanel()}
    }
    if((e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'){
      e.preventDefault()
      e.stopPropagation()
      menu('Search',app.querySelector('[data-menu=Search]'))
    }
    if(!detail.contains(e.target))return
    const options=[...detail.querySelectorAll('button:not(.dp-close),a')]
    if(e.target.matches('input')&&e.key==='Enter'&&!e.isComposing){e.preventDefault();options[0]?.click()}
    if(!['ArrowUp','ArrowDown'].includes(e.key)||!options.length)return
    e.preventDefault()
    const i=options.indexOf(e.target)
    if(i===0&&e.key==='ArrowUp'&&detail.querySelector('input'))detail.querySelector('input').focus()
    else if(e.key==='ArrowUp')options[i<=0?options.length-1:i-1].focus()
    else options[(i+1)%options.length].focus()
  }


  function measure(){
    panRange=main.scrollHeight-main.clientHeight
    const summary=get('.dp-summary'),daily=get('.dp-daily')
    splitTop=summary.offsetTop+summary.offsetHeight>main.clientHeight?summary.offsetTop-8:0
    chartTop=daily.offsetTop-8
    mark(active)
    questions.forEach((q,i)=>{
      q.style.setProperty('--x',main.offsetLeft+cards[i].offsetLeft+cards[i].offsetWidth/2-q.offsetLeft-q.offsetWidth/2+'px')
      q.style.setProperty('--y',main.offsetTop+cards[i].offsetTop+cards[i].offsetHeight/2-q.offsetTop-q.offsetHeight/2+'px')
    })
  }
  function render(progress){
    if(dialog.open)return
    const position=progress*5-.5
    const index=Math.min(4,Math.floor(progress*5))
    const changed=index!==current
    if(changed){
      closePanel(false)
      hideTip()
      current=index
      root.dataset.step=index
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
      caption.innerHTML='<strong>'+stages[index][0]+'.</strong> '+stages[index][1]
      if(!index&&main.contains(document.activeElement))buttons[0].focus({preventScroll:true})
      main.inert=!index
      if(index<2){
        selected=-1
        legend.forEach(b=>b.setAttribute('aria-pressed','false'))
        highlight(-1)
      }
      select(['Home','Home','Shares sent','Activity','Home'][index])
    }
    const scatter=1-smooth((position-.04)/.92)
    app.style.setProperty('--scatter',scatter)
    app.style.setProperty('--split',smooth((position-1)/.93))
    lines.forEach((line,i)=>line.style.setProperty('--line',clamp(position-i)))
    const value=Math.round(total*smooth((position-.93)/.96))
    if(lastAmount!==value)amount.textContent=money(lastAmount=value)
    const count=smooth((position-1.28)/.72)
    if(count!==lastKpi){
      lastKpi=count
      for(const el of figures)el.textContent=exact(Number(el.dataset.figure)*count)
    }
    const free=position>=3.98
    if(free!==exploring){
      exploring=free
      app.classList.toggle('explore',free)
      if(free)main.scrollTop=0
    }
    if(!free){
      const split=splitTop*smooth((position-1.05)/.68)
      const down=split+(chartTop-splitTop)*smooth((position-2.03)/.93)
      const pan=down+(panRange-chartTop)*smooth((position-3)/.38)
      main.scrollTop=pan*(1-smooth((position-3.43)/.55))
    }
  }
  function choose(i){
    const p=(i+.5)/5
    if(pinned)window.scrollBy({top:root.getBoundingClientRect().top+(root.offsetHeight-pin.offsetHeight)*p,behavior:'instant'})
    render(p)
  }
  buttons.forEach((button,i)=>{
    button.onclick=()=>choose(i)
    button.onkeydown=e=>{
      const target={ArrowLeft:(i+4)%5,ArrowRight:(i+1)%5,Home:0,End:4}[e.key]
      if(target===undefined)return
      e.preventDefault()
      choose(target)
      buttons[target].focus({preventScroll:true})
    }
  })
  get('.dp-footer button').onclick=()=>window.openProject('dopayment')
  get('.dp-menu').onclick=e=>menu('Navigation',e.currentTarget)
  let resyncPending=false
  function moveApp(big){
    finishTheme()
    closePanel(false)
    const fraction=panRange>0?main.scrollTop/panRange:0
    ;(big?dialog:frame).append(app)
    expand.setAttribute('aria-label',big?'Close expanded dashboard':'Expand dashboard')
    expand.querySelector('span').textContent=big?'Close':'Expand'
    if(big)dialog.showModal()
    measure()
    main.scrollTop=panRange*fraction
    if(!big&&resyncPending){
      resyncPending=false
      sync()
    }
    expand.focus({preventScroll:true})
  }
  expand.onclick=()=>{
    if(dialog.open)dialog.close()
    else{
      if(!exploring)choose(4)
      moveApp(true)
    }
  }
  dialog.onclose=()=>moveApp(false)
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  frame.onpointerdown=e=>{touch=e.pointerType==='touch'&&e.isPrimary&&!e.target.closest('button')?e:null}
  frame.onpointercancel=()=>{touch=null}
  frame.onpointerup=e=>{
    if(e.pointerId!==touch?.pointerId)return
    const dx=e.clientX-touch.clientX,dy=e.clientY-touch.clientY
    touch=null
    if(Math.abs(dx)>45&&Math.abs(dx)>2*Math.abs(dy))choose(Math.min(4,Math.max(0,current-Math.sign(dx))))
  }
  function sync(){
    if(dialog.open){
      resyncPending=true
      return
    }
    detach?.()
    finishTheme()
    root.classList.remove('dp-pinned')
    pinned=!still()&&pin.offsetHeight<=innerHeight
    root.classList.toggle('dp-pinned',pinned)
    measure()
    if(pinned)detach=trackProgress(root,render)
    else render(.9)
  }
  new ResizeObserver(measure).observe(get('.dp-alerts'))
  render(.1)
  sync()
  window.addEventListener('motionchange',sync)
  window.addEventListener('resize',sync)
  document.fonts.ready.then(sync)
}
