import {arrive,words,enter,trackProgress,still,loadModels} from './movement'
import {inView,stagger,springValue} from 'motion'
import {initHero} from './hero'
import {initGloves} from './pipeline'
import {initDashboard} from './dashboard'
import {initWork} from './work'
import {initBench} from './bench'
import {initArchive} from './archive'
import {quickFind} from './quick'
import {initContact} from './contact'

const $=s=>document.querySelector(s)
const root=document.documentElement
const media=matchMedia('(prefers-reduced-motion: reduce)')
function preference(paused){
  root.classList.toggle('still',paused)
  $('#motion-toggle').setAttribute('aria-pressed',paused)
  window.dispatchEvent(new Event('motionchange'))
}
media.onchange=()=>preference(media.matches)
$('#motion-toggle').onclick=()=>{
  preference(!still())
  $('#motion-toggle').scrollIntoView({block:'nearest',behavior:'instant'})
}
preference(media.matches)

function journey(){
  const stops=[
    ['2024','Engineering at Sathyabama','education',124],
    ['Feb 2025','VaultofCodes','vault',98],
    ['Aug 2025','NDLI Club','ndli',86],
    ['Mar 2026','AICTE IDEA Lab','idea',60],
    ['May 2026','Camware','camware',42],
    ['Sep 2026','DoPayment','dopayment',9]
  ]
  $('.milestones').innerHTML=stops.map(([date,name,id,y])=>'<a href="#'+id+'" style="--rise:'+(124-y)+'px"><small>'+date+'</small>'+name+'</a>').join('')
  document.querySelectorAll('.career-copy article').forEach((item,i)=>{
    item.id=['vault','camware','dopayment','matlab'][i]
    const image=document.createElement('img')
    image.alt=''
    image.src='assets/career-'+i+'.svg'
    item.prepend(image)
  })
  const road=$('.road'), trace=$('#roadline')
  const anchors=[...road.querySelectorAll('a')]
  function traceRoad(progress){
    trace.style.strokeDasharray='1'
    trace.style.strokeDashoffset=1-progress
    road.style.setProperty('--length',progress)
    for(let i=0;i<anchors.length;i++)anchors[i].classList.toggle('reached',progress*5>=i)
  }
  let detach
  function sync(){
    detach?.()
    if(still())traceRoad(1)
    else detach=trackProgress(road,traceRoad,['start .92','end .68'])
  }
  sync()
  window.addEventListener('motionchange',sync)
  for(const link of anchors){
    const item=$(link.hash)
    for(const event of ['mouseenter','focus','mouseleave','blur']){
      link.addEventListener(event,()=>item.classList.toggle('spotlight',link.matches(':hover,:focus')))
    }
  }
  let chipVisible=false,chipMounted=false,chipLoading=false
  function ensureChip(){
    const host=$('#camware')
    if(!chipVisible||chipMounted||chipLoading)return
    if(still()){
      host.classList.add('vault-flat')
      return
    }
    chipLoading=true
    loadModels().then(({mountChip})=>{
      chipLoading=false
      if(still()||!chipVisible)return
      host.classList.remove('vault-flat')
      mountChip(host)
      chipMounted=true
    }).catch(err=>{
      chipLoading=false
      console.warn('Could not load 3D chip model:',err)
      host.classList.add('vault-flat')
    })
  }
  inView('#camware',()=>{
    chipVisible=true
    ensureChip()
  },{margin:'320px 0px'})
  window.addEventListener('motionchange',ensureChip)
}
function navigation(){
  const mast=$('.mast'),nav=$('#mainnav'),links=[...nav.querySelectorAll('a')]
  const dashboard=$('#dopayment-demo')
  const controls=[...nav.children]
  const spring={stiffness:540,damping:36,mass:.72}
  const left=springValue(0,spring),width=springValue(0,spring)
  left.on('change',v=>nav.style.setProperty('--current-x',v+'px'))
  width.on('change',v=>nav.style.setProperty('--current-width',v+'px'))
  let last=scrollY,hidden=false,current,hovered,focused
  function indicator(instant=false){
    const preview=hovered||focused,target=preview||current
    const jump=instant||still()||!nav.hasAttribute('data-marker')
    nav.toggleAttribute('data-preview',!!preview)
    nav.toggleAttribute('data-marker',!!target)
    if(!target){
      left.jump(left.get())
      width.jump(width.get())
      return
    }
    if(jump){
      left.jump(target.offsetLeft)
      width.jump(target.offsetWidth)
    }else{
      left.set(target.offsetLeft)
      width.set(target.offsetWidth)
    }
  }
  for(const item of controls){
    item.onpointerenter=()=>{hovered=item;indicator()}
    item.onfocus=()=>{
      if(!item.matches(':focus-visible')){
        focused=null
        indicator()
        return
      }
      hovered=null
      focused=item
      indicator()
    }
    item.onblur=e=>{
      focused=null
      if(!controls.includes(e.relatedTarget))indicator()
    }
  }
  nav.onpointerleave=nav.onpointercancel=()=>{hovered=null;indicator()}
  new ResizeObserver(()=>indicator(true)).observe(nav)
  nav.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return
    const index=controls.indexOf(event.target)
    const n=controls.length
    const next={ArrowRight:(index+1)%n,ArrowLeft:(index+n-1)%n,Home:0,End:n-1}[event.key]
    if(index<0||next===undefined)return
    event.preventDefault()
    controls[next].focus({preventScroll:true})
  })
  function mark(){
    let active
    if(scrollY+innerHeight>=root.scrollHeight-3)active=links.at(-1)
    else for(const link of links)if($(link.hash).getBoundingClientRect().top<=innerHeight*.4)active=link
    if(active!==current){
      current?.removeAttribute('aria-current')
      current=active
      current?.setAttribute('aria-current','true')
      indicator()
    }
    if(Math.abs(scrollY-last)>8||scrollY<=80||still()){
      const demo=dashboard.getBoundingClientRect()
      const overDashboard=dashboard.classList.contains('dp-pinned')&&demo.top<80&&demo.bottom>0
      hidden=scrollY>80&&((!still()&&scrollY>last)||overDashboard||$('#contact').getBoundingClientRect().top<0)
      mast.classList.toggle('away',hidden)
      last=scrollY
    }
  }
  window.addEventListener('scroll',mark,{passive:true})
  window.addEventListener('motionchange',()=>{mark();indicator(true)})
  window.addEventListener('resize',mark)
  mark()
}
function magneticButtons(){
  const fine=matchMedia('(hover:hover) and (pointer:fine)')
  for(const button of document.querySelectorAll('.mast .copy-address,.last-links .pill,.message-button,.brand')){
    const spring={stiffness:310,damping:24}
    const x=springValue(0,spring),y=springValue(0,spring)
    function place(){
      button.style.transform='translate('+x.get()+'px,'+y.get()+'px)'
    }
    x.on('change',place)
    y.on('change',place)
    button.addEventListener('pointermove',e=>{
      if(still()||!fine.matches||e.pointerType!=='mouse')return
      const rect=button.getBoundingClientRect()
      if(!rect.width||!rect.height)return
      x.set(((e.clientX-rect.left)/rect.width-.5)*8)
      y.set(((e.clientY-rect.top)/rect.height-.5)*5)
    })
    const release=()=>{
      if(still())return
      x.set(0)
      y.set(0)
    }
    button.addEventListener('pointerleave',release)
    button.addEventListener('pointercancel',release)
    window.addEventListener('motionchange',()=>{
      x.jump(0)
      y.jump(0)
      button.style.removeProperty('transform')
    })
  }
}
function contact(){
  initContact()
  for(const button of document.querySelectorAll('.copy-address')){
    const label=button.querySelector('span'),copy=label.textContent
    let reset
    button.onclick=async()=>{
      const email=$('.mail-link')?.textContent.trim()
      if(!email)return
      try{await navigator.clipboard.writeText(email)}
      catch(err){
        console.warn('Clipboard copy failed:',err?.name||err)
        clearTimeout(reset)
        window.prompt('Copy email address',email)
        return
      }
      label.textContent='Copied ✓'
      label.classList.add('copied')
      enter(label,{transform:['scale(.81)','scale(1)']},{type:'spring',bounce:.38,duration:.34})
      clearTimeout(reset)
      reset=setTimeout(()=>{
        label.textContent=copy
        label.classList.remove('copied')
      },1900)
    }
  }
  const city=$('.zones select')
  for(const [name,id] of [['Your time',''],['Singapore','Asia/Singapore'],['Tokyo','Asia/Tokyo'],['Dubai','Asia/Dubai'],['London','Europe/London'],['New York','America/New_York'],['San Francisco','America/Los_Angeles']])city.add(new Option(name,id))
  const clock=timeZone=>new Intl.DateTimeFormat('en-GB',{timeZone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
  const clocks=[clock('Asia/Kolkata'),clock()]
  const times=[...document.querySelectorAll('.zones time')]
  for(const time of times)time.insertAdjacentHTML('afterend','<div class="daytrack" aria-hidden="true"><i></i></div>')
  const tick=()=>{
    const now=new Date()
    times.forEach((el,i)=>{
      const value=clocks[i].format(now)
      if(el.textContent===value)return
      const [hours,minutes]=value.split(':').map(Number)
      const track=el.nextElementSibling
      track.style.setProperty('--hour',((hours*60+minutes)/14.4)+'%')
      track.classList.toggle('night',hours<6||hours>=18)
      if(el.textContent)enter(el,{opacity:[.25,1],transform:['translateY(5px)','none']},{duration:.26})
      el.textContent=value
      el.dateTime=value
    })
    const zone=new Intl.DateTimeFormat('en-US',{timeZone:city.value||undefined,timeZoneName:'shortOffset'}).formatToParts(now).find(p=>p.type==='timeZoneName')
    city.parentNode.querySelector('small').textContent=zone?.value||''
  }
  let clockTimer
  function syncClock(){
    clearInterval(clockTimer)
    clockTimer=undefined
    if(document.hidden)return
    tick()
    clockTimer=setInterval(tick,10000)
  }
  city.onchange=()=>{clocks[1]=clock(city.value||undefined);tick()}
  document.addEventListener('visibilitychange',syncClock)
  syncClock()
  const word=$('.wordmark')
  word.replaceChildren(...Array.from(word.textContent,c=>{
    const span=document.createElement('span')
    span.setAttribute('aria-hidden','true')
    span.textContent=c===' '?'\u00a0':c
    return span
  }))
  const phones=new Image()
  phones.src='assets/headset.svg'
  phones.alt=''
  word.firstElementChild.append(phones)
}
function reveal(){
  const ease=[.16,.84,.33,1]
  const bio=$('#about h2')
  const highlights=words(bio)
  let detach
  function illuminate(progress){
    const cursor=progress*(highlights.length+3)
    for(let i=0;i<highlights.length;i++){
      const node=highlights[i]
      const focus=Math.min(1,Math.max(0,(cursor-i)/3))
      node.style.setProperty('--highlight',focus)
    }
  }
  function sync(){
    detach?.()
    if(still())illuminate(1)
    else detach=trackProgress(bio,illuminate,['start .91','end .74'])
  }
  sync()
  window.addEventListener('motionchange',sync)
  for(const heading of document.querySelectorAll('.section-head h2,.contact-head h2,#bench-heading,#archive h2')){
    const parts=words(heading)
    inView(heading,()=>{arrive(parts,.052)})
  }
  inView('.record,.section-head p,.career-copy article,.zones>div,.cv,.explore',el=>{
    enter(el,{opacity:[0,1],transform:['translateY(20px)','none']},{ease})
    const image=el.querySelector('img')
    if(!image)return
    if(el.id==='vault')enter(image,{transform:['scale(.65) rotate(-12deg)','scale(1) rotate(0deg)']},{type:'spring',bounce:.3})
    if(el.id==='dopayment')enter(image,{transform:['translateX(-15%) rotate(-25deg)','translateX(0%) rotate(0deg)']},{type:'spring',bounce:.38})
    if(el.id==='matlab')enter(image,{clipPath:['inset(0 100% 0 0)','inset(0 0% 0 0)']},{duration:.65})
  })
  inView('.wordmark',el=>{
    enter([...el.children],{opacity:[0,1],transform:['translateY(50%) rotate(7deg)','none']},{duration:.5,delay:stagger(.048),ease})
    enter(el.querySelector('img'),{opacity:[0,1],transform:['translate(-22%,-88%) rotate(-31deg)','translate(0,0) rotate(0deg)']},{type:'spring',stiffness:225,damping:16,delay:.38})
  })
}

initHero()
initWork()
initGloves()
initDashboard()
journey()
initArchive()
initBench()
quickFind()
contact()
navigation()
magneticButtons()
reveal()
if(location.hash){
  try{document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:'instant'})}
  catch{/* Malformed URL hash */}
}
