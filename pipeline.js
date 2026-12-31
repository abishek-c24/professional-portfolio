import {clamp,still,trackProgress} from './movement'

export const accuracy = {ann:98, forest:64}

const steps = [
  ['Sense', 'Five flex sensors on each hand measure finger bends. A motion sensor on each wrist tracks how the glove moves.', '#edf0ff', 'M5 12V6a2 2 0 0 1 4 0v5-7a2 2 0 0 1 4 0v7-5a2 2 0 0 1 4 0v6-3a2 2 0 0 1 4 0v5a8 8 0 0 1-14 5l-4-5q-2-4 2-2l2 2'],
  ['Connect', 'Two ESP32 controllers transmit over Bluetooth LE. The computer pairs the readings from both hands.', '#eef5ff', 'M6 7l11 10-5 4V3l5 4L6 17'],
  ['Collect', 'We recorded 96,500 paired frames across 15 labels, including rest. Each frame links a gesture to both hands.', '#f3fae7', 'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4'],
  ['Train', 'I compared an artificial neural network (ANN) with a random forest to see which recognized paired poses more accurately.', '#f4f1ff', 'M9 3h6v6H9zM3 15h6v6H3zM15 15h6v6h-6zM12 9v3M6 15v-3h12v3'],
  ['Translate', 'The computer maps a recognized pose to a phrase, displays the text and reads it aloud. Rest keeps the speaker silent.', '#fff2f7', 'M3 10h4l5-5v14l-5-5H3zM15 9q3 3 0 6M18 6q6 6 0 12']
]
export const gestures = [
  ['Open hand','Hi',[1,1,1,1,1]],
  ['Point','You',[.3,.27,.31,1,.53]],
  ['Namaste','Thank you',[.94,.97,.98,.96,.71]],
  ['Rest','Silence',[.58,.61,.63,.65,.72]]
]
const times = (n, fn) => Array.from({ length:n }, (_,i) => fn(i)).join('')
const svg = (w,h,content) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${content}</svg>`

function glove(id){
  const fingers = [[40,59,-9],[81,22,-3],[122,5,2],[163,26,7],[168,122,38]]
  return `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
    <linearGradient id="${id}-fabric">
      <stop stop-color="#151823"/><stop offset=".13" stop-color="#373945"/><stop offset=".36" stop-color="#535664"/><stop offset=".66" stop-color="#373b48"/><stop offset=".95" stop-color="#141624"/><stop offset="1" stop-color="#363843"/>
    </linearGradient>
    <linearGradient id="${id}-steel" x2="0" y2="1">
      <stop stop-color="#e2e5ed"/><stop offset=".4" stop-color="#969aa7"/><stop offset=".75" stop-color="#fcfcff"/><stop offset="1" stop-color="#b8bdcc"/>
    </linearGradient>
    <linearGradient id="${id}-sensor">
      <stop stop-color="#5062ff"/><stop offset=".4" stop-color="#b9e6ff"/><stop offset=".6" stop-color="#94abff"/><stop offset="1" stop-color="#213fff"/>
    </linearGradient>
    <pattern id="${id}-knit" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M0 0l3 4 3-4" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/><path d="M0 2l3 4" stroke="white" stroke-opacity=".14"/></pattern>
    <path id="${id}-palm" d="M20 150Q17 130 38 130L168 125Q191 125 191 160L198 170Q219 190 198 212L165 250Q154 264 154 285H42Q42 266 32 243Q19 219 20 150Z"/>
    <g id="${id}-glove">
      ${fingers.map(([x,y,r],i)=>{
        const h=i===4?108:178-y
        return `<g transform="rotate(${r} ${x} ${h+y}) translate(${x} ${y})">
          <g class="pg-joint" style="--len:${h}px;--curl:var(--f${i})">
          <rect x="-19" width="39" height="${h}" rx="19" fill="url(#${id}-fabric)"/>
          <rect x="-19" width="39" height="${h}" rx="19" fill="url(#${id}-knit)"/>
          ${times(2,j=>`<path d="M-16 ${(h-16)*(.34+j*.28)}q15 -7 33 0" stroke="#101221" opacity=".55" stroke-width="3" fill="none"/>`)}
        </g></g>`
      }).join('')}
      <use href="#${id}-palm" fill="url(#${id}-fabric)"/>
      <use href="#${id}-palm" fill="url(#${id}-knit)"/>
      <path d="M38 163Q55 209 43 225M158 157Q127 188 145 221" fill="none" stroke="#131526" stroke-width="5" opacity=".18"/>
      <rect x="35" y="262" width="126" height="63" rx="11" fill="url(#${id}-fabric)"/>
      ${times(29,i=>`<path d="M${42+i*4} 265v57" stroke="#000" stroke-opacity=".35" stroke-width="2"/>`)}
      ${fingers.map(([x,y,r],i)=>{
        const end=i===4?230:178
        const target=77+i*11
        return `<path d="M${x} ${end-2} Q${x} 205 ${target} 231V270" stroke="#ecb05c" stroke-width="2" fill="none"/>
          <g transform="rotate(${r} ${x} ${end}) translate(${x} ${y})">
            <g class="pg-joint" style="--len:${end-y}px;--curl:var(--f${i})">
            <rect x="-9" y="10" width="18" height="${end-y-8}" rx="8" fill="#151625"/>
            <rect x="-6" y="13" width="12" height="${end-y-15}" rx="5" fill="url(#${id}-sensor)"/>
            ${times(Math.floor((end-y-23)/9),j=>`<path d="M-6 ${23+9*j}h12" stroke="#233b9f" stroke-width="2" opacity=".6"/>`)}
            <circle cy="19" r="12" fill="currentColor" opacity=".87"/><circle cy="19" r="6" fill="#fff"/>
            <rect x="-6" y="${end-y-6}" width="12" height="6" rx="2" fill="#edb56a"/>
          </g></g>`
      }).join('')}
      <g transform="translate(58 252)">
        <rect y="3" width="80" height="60" rx="6" fill="#080b12"/>
        <rect width="80" height="60" rx="6" fill="#203fb7" stroke="#8ebfff"/>
        ${times(11,i=>`<circle cx="${10+i*6}" cy="6" r="2.4" fill="#f5d394"/><circle cx="${10+i*6}" cy="54" r="2.4" fill="#f5d394"/>`)}
        <path d="M6 43V17h4v20h4V17h4v20h4V17h6" stroke="#ddb37b" fill="none" stroke-width="2"/>
        <rect x="27" y="12" width="35" height="36" rx="2" fill="url(#${id}-steel)" stroke="#555"/>
        <text x="44" y="32" text-anchor="middle" font-size="8" font-weight="700" fill="#393b47">♠</text>
        <rect x="66" y="22" width="19" height="16" rx="2" fill="url(#${id}-steel)" stroke="#555"/>
        <circle cx="69" cy="16" r="3" fill="#beff51"/>
      </g>
    </g></defs></svg>`
}

function hands(id){
  return ['Left','Right'].map((side,i)=>`
    <div class="pg-hand pg-hand-${i}">${svg(304,347,`<use href="#${id}-glove" x="21" y="6"/>`)}<span>${side} hand</span></div>`).join('')
}

function bars(count){
  return times(count,i=>`<i style="--h:${22+Math.round(Math.abs(Math.sin(2+i*.6)*Math.cos(i*.12))*72)}%;--t:-${(i*1.16).toFixed(2)}s"></i>`)
}

function network(){
  const columns=[4,6,5,3]
  const layer=columns.map((n,i)=>Array.from({length:n},(_,j)=>[24+i*130,126+(j-(n-1)/2)*42]))
  const links=layer.slice(1).map((column,i)=>column.map(([x,y])=>layer[i].map(([a,b])=>`<path d="M${a} ${b}L${x} ${y}"/>`).join('')).join('')).join('')
  const nodes=layer.map((column,i)=>column.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10" fill="${i===3?'#bbef37':'white'}" stroke="#213fff" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="4" fill="#213fff"/>`).join('')).join('')
  return svg(438,252,`<g stroke="#d7daee">${links}</g><g class="pg-wire" stroke="#213fff" stroke-width="2.4">${links}</g>${nodes}`)
}

function scenes(id){
  const choices=gestures.map(([label])=>`<button>${label}</button>`).join('')
  return `<div class="pg-body">${glove(id)}
    <div class="pg-hands" aria-hidden="true">${hands(id)}</div>
    <div class="pg-scene">
      <div class="pg-meter">
        <small>Flex sensors</small><strong>5 + 5</strong>
        <div class="pg-bars" aria-hidden="true">${bars(10)}</div>
        <div class="pg-split"><span>L</span><span>R</span></div>
        <button class="calibrate" aria-pressed="true">Calibration on</button>
      </div>
    </div>
    <svg class="pg-link" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      ${['M15 64 C34 64 23 50 42 50','M25 43 C25 75 26 77 42 77'].map((path,i)=>
        `<g class="pg-route-${i}">${times(2,side=>`<g transform="${side?'translate(100 0) scale(-1 1)':''}" stroke="${side?'#f0307f':'#213fff'}">
          <path d="${path}" pathLength="1" opacity=".22"/>
          <path class="pg-packet" d="${path}" pathLength="1"/>
        </g>`)}</g>`).join('')}
    </svg>
    <div class="pg-scene pg-pair" inert>
      <div class="pg-laptop">
        <div>${svg(24,24,`<path d="${steps[1][3]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`)}<strong>Paired</strong><small>2 × ESP32</small></div>
      </div>
    </div>
    <div class="pg-diagram">
      <div class="pg-samples" aria-hidden="true">${times(60,i=>`<i style="--delay:${i*17}ms;--column:${i%10};opacity:${(.1+.9*Math.abs(Math.cos(i*.23)*Math.sin(i*.032))).toFixed(2)}"></i>`)}</div>
      <div class="pg-network">${network()}<small>Neural network</small></div>
    </div>
    <div class="pg-scene pg-data" inert>
      <div class="pg-note">
        <small>Paired frames</small>
        <strong>96,500</strong>
        <span>15 labels, including rest</span>
        <button class="sample">Hold to sample</button>
      </div>
    </div>
    <div class="pg-scene pg-fit" inert>
      <div class="pg-report">
        <small>Model accuracy</small>
        <div>Neural network (ANN) <strong>${accuracy.ann}%</strong></div><i style="--score:${accuracy.ann}%"></i>
        <div>Random forest <strong>${accuracy.forest}%</strong></div><i style="--score:${accuracy.forest}%"></i>
      </div>
    </div>
    <div class="pg-scene pg-voice" inert>
      <img class="pg-phones" src="assets/headset.svg" alt="">
      <small>Recognized phrase</small>
      <output aria-live="polite">Hi</output>
      <div class="pg-bars" aria-hidden="true">${bars(56)}</div>
    </div>
    </div>
    <div class="pg-controls">
      <span class="pg-pose-name">Simulated pose</span>
      <div class="pg-poses" role="group" aria-label="Simulated pose">${choices}</div>
    </div>`
}

export function initGloves(){
  return initPipeline(document.querySelector('#process'),{},true)
}

export function initPipeline(root,state,showcase=false){
  const title=root.id+'-title'
  root.classList.add('glove-lab')
  root.setAttribute('aria-labelledby',title)
  root.innerHTML=`<div class="pipeline">
    ${showcase
      ?`<h2 id="${title}"><img src="assets/headset.svg" alt=""><span>Two hands,<br><em>one voice.</em></span></h2>`
      :`<h3 id="${title}">How the gloves work</h3>`}
    <div class="steps" role="group" aria-label="Gesture stages">
      <span class="pg-stage-marker" aria-hidden="true"></span>
      ${steps.map(([label,,,path],i)=>`${i?'<i></i>':''}<button>${svg(24,24,`<path d="${path}"/>`)}${label}</button>`).join('')}
    </div>
    <div class="pg-window">
      <div class="process-actions"><i aria-hidden="true"></i><span>${showcase?'Gesture Gloves · ':''}Simulation</span><small role="status"></small></div>
      ${scenes(root.id)}
    </div>
    <div class="pg-caption"><p aria-live="polite"></p>${showcase?'<button class="read-case" aria-haspopup="dialog">Explore the gloves ↗</button>':''}</div>
  </div>`
  const $=selector=>root.querySelector(selector)
  const buttons=[...root.querySelectorAll('.steps button')]
  const panels=[...root.querySelectorAll('.pg-scene')]
  const caption=$('.pg-caption p'), status=$('[role=status]')
  const calibration=$('.calibrate'), sample=$('.sample')
  const meter=$('.pg-meter .pg-bars')
  const links=[...root.querySelectorAll('.steps i')]
  const timeline=$('.steps'),pair=$('.pg-hands')
  const tiles=$('.pg-samples'),model=$('.pg-network')
  const pin=$('.pipeline'),head=$('h2 img')
  const tall=matchMedia('(min-height: 660px)')
  const pinned=()=>showcase&&tall.matches&&!still()
  let current=-1, timer, active=false, sampled=false,detach
  if(showcase)$('.read-case').onclick=()=>window.openProject('gloves',state.step)

  function sampleResult(done){
    clearTimeout(timer)
    timer=undefined
    sampled=done
    root.classList.remove('pg-sampling')
    root.classList.toggle('pg-captured',done)
    sample.classList.remove('sampling')
    sample.textContent=done?'Sample again':'Hold to sample'
    status.textContent=done?'60 simulated frames':'96,500 frames'
  }
  function startSample(){
    if(current!==2||timer!==undefined)return
    if(still())return sampleResult(true)
    root.classList.remove('pg-captured')
    root.classList.add('pg-sampling')
    sample.textContent='Sampling…'
    sample.classList.add('sampling')
    timer=setTimeout(()=>sampleResult(true),1100)
  }
  function cancelSample(){
    if(timer!==undefined)sampleResult(false)
  }
  sample.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    try{sample.setPointerCapture(e.pointerId)}catch{/* synthetic pointer */}
    startSample()
  }
  sample.onpointerup=sample.onlostpointercapture=sample.onpointercancel=sample.onblur=cancelSample
  sample.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault()
      if(!e.repeat)startSample()
    }
  }
  sample.onkeyup=e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault()
      cancelSample()
    }
  }
  sample.onclick=e=>{if(e.detail===0&&current===2)sampleResult(true)}

  function calibrate(enabled){
    calibration.textContent=enabled?'Calibration on':'Calibration off'
    calibration.setAttribute('aria-pressed',enabled)
    status.textContent=enabled?'Filtered signal':'Raw signal'
    root.classList.toggle('pg-raw',!enabled)
  }
  calibration.onclick=()=>calibrate(calibration.getAttribute('aria-pressed')!=='true')
  const choices=[...root.querySelectorAll('.pg-poses button')]
  function setPose(index){
    cancelSample()
    if(sampled){
      sampled=false
      root.classList.remove('pg-captured')
      sample.textContent='Hold to sample'
      if(current===2)sampleResult(false)
    }
    state.step=index
    root.dataset.pose=index
    const [,phrase,fingers]=gestures[index]
    for(let i=0;i<fingers.length;i++)root.style.setProperty('--f'+i,fingers[i])
    for(let i=0;i<meter.children.length;i++){
      const flex=1-fingers[i%5]
      meter.children[i].style.setProperty('--h',Math.max(0,Math.min(100,Math.round(25+flex*85+12*Math.sin(2*i))))+'%')
    }
    choices.forEach((el,i)=>el.setAttribute('aria-pressed',i===index))
    $('.pg-voice output').textContent=phrase
    $('.pg-voice').classList.toggle('silent',index===3)
  }
  choices.forEach((button,i)=>button.onclick=()=>setPose(i))
  setPose(state.step??0)

  function show(i){
    if(current===i)return
    cancelSample()
    current=i
    root.dataset.step=i
    model.setAttribute('aria-hidden',i!==3)
    root.style.setProperty('--wash',steps[i][2])
    timeline.style.setProperty('--step',i)
    buttons.forEach((button,j)=>{
      button.setAttribute('aria-pressed',j===i)
      if(i!==j&&panels[j].contains(document.activeElement))buttons[i].focus({preventScroll:true})
      panels[j].inert=j!==i
    })
    caption.innerHTML=`<strong>${steps[i][0]}.</strong> ${steps[i][1]}`
    if(i===0)calibrate(!root.classList.contains('pg-raw'))
    else if(i===2)sampleResult(sampled)
    else status.textContent=['','Bluetooth LE','','15 labels','Text → speech'][i]
  }
  function render(progress){
    const position=progress*steps.length-.5
    show(Math.min(steps.length-1,Math.floor(progress*steps.length)))
    for(let i=0;i<links.length;i++)links[i].style.setProperty('--progress',clamp(position-i))
    if(head){
      const turn=still()?0:35*Math.sin(progress*Math.PI*3)
      head.style.transform=`perspective(280px) rotate(${turn*.35-6}deg) rotateY(${turn}deg)`
    }
    const collect=clamp(position-1),train=clamp(position-2),speak=clamp(position-3)
    pair.style.setProperty('--fold',clamp(position))
    pair.style.setProperty('--retire',collect-speak)
    tiles.style.setProperty('--merge',train)
    tiles.style.transform=`scale(${.55+.45*collect}) rotate(${(1-collect)*-18}deg)`
    model.style.transform=`translateX(${speak*34}%) scale(${.64+.36*train-speak*.48})`
  }
  function select(i){
    const progress=(i+.5)/steps.length
    if(pinned()){
      const distance=(root.offsetHeight-pin.offsetHeight)*progress
      window.scrollBy({top:root.getBoundingClientRect().top+distance,behavior:'instant'})
    }
    render(progress)
  }
  buttons.forEach((button,i)=>button.onclick=()=>select(i))
  function arrowKeys(group,items){
    group.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return
      const i=items.indexOf(e.target), n=items.length
      if(i<0||!n)return
      const target=items[{ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key]]
      if(!target)return
      e.preventDefault()
      target.focus({preventScroll:true})
      target.click()
    }
  }
  arrowKeys(timeline,buttons)
  arrowKeys($('.pg-poses'),choices)
  const body=$('.pg-body')
  let touch
  body.onpointerdown=e=>{
    if(!e.isPrimary||e.pointerType==='mouse'||e.target.closest('button'))return
    touch=e
  }
  body.onpointercancel=()=>{touch=null}
  body.onpointerup=e=>{
    if(e.pointerId!==touch?.pointerId)return
    const dx=e.clientX-touch.clientX,dy=e.clientY-touch.clientY
    touch=null
    if(Math.abs(dx)>44&&Math.abs(dx)>2*Math.abs(dy))
      select(Math.max(0,Math.min(steps.length-1,current+(dx<0?1:-1))))
  }
  function sync(){
    const live=active&&!still()&&!document.hidden
    root.classList.toggle('pg-live',live)
    if(!live)cancelSample()
    if(live&&pinned()){
      detach??=trackProgress(root,render)
    }else{
      detach?.()
      detach=undefined
      if(!pinned())render((current+.5)/steps.length)
    }
  }
  render(0)
  const observer=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;sync()})
  observer.observe(root)
  const controller=new AbortController()
  const options={signal:controller.signal}
  if(showcase)tall.addEventListener('change',sync,options)
  window.addEventListener('blur',cancelSample,options)
  window.addEventListener('motionchange',sync,options)
  document.addEventListener('visibilitychange',sync,options)
  return {dispose(){
    observer.disconnect()
    controller.abort()
    active=false
    sync()
  }}
}
