import {animate} from 'motion'
import {accuracy, gestures, initPipeline} from './pipeline'
import {still} from './movement'

export const projects = [
  {
    id:'flipx', title:'FlipX Zero', field:'Embedded systems',
    repo:'FlipX-Zero', tools:'ESP32-S3 · KiCad · Arduino C++',
    story:'I wanted to see how much I could fit into a handheld device with six buttons and a tiny screen. Inspired by Flipper Zero, I drew the schematic in KiCad and built a breadboard prototype with Vijayalakshmi K and Harini C, with guidance from a Camware mentor.',
    result:'We added messaging over Wi-Fi and Bluetooth LE. The 20-character limit fits one OLED line and one default BLE notification. The design keeps NFC, infrared and microSD. We retired the damaged radio and separate RFID reader.',
    photo:'flipx.jpg', caption:'Earlier prototype with the six-button keypad and OLED, before hardware revisions.',
    demo:'OLED preview', actions:['Wi-Fi','BLE','NFC','Storage'],
    output:['WI-FI  /  UDP\nHello, world!','BLE  /  UART\nReady to pair','PN532  /  I²C\nWaiting for tag','MICROSD  /  SPI\nCard mounted']
  },
  {
    id:'gloves', title:'Gesture Gloves', field:'Machine learning',
    repo:'Dual-Hand-Gesture-Recognition', tools:'ESP32 · Python · TensorFlow · BLE',
    story:'A sign can depend on what both hands are doing. My team built two gloves with ten flex sensors and two MPU6050 motion sensors. I trained a neural network to turn paired poses into text and spoken phrases.',
    result:`We collected 96,500 paired frames across 15 labels, including rest. The artificial neural network (ANN) reached ${accuracy.ann}% accuracy and the random forest reached ${accuracy.forest}%. I plan to test new wearers and try an LSTM for gestures that change over time.`,
    photo:'gloves.jpg', caption:'The left and right sensor gloves with independent wireless controllers.',
    demo:'Simulated flex inputs · ANN · output', actions:gestures.map(([label])=>label),
    output:gestures.map(([,text])=>text==='Silence'?text:`“${text}”`)
  },
  {
    id:'dopayment', title:'DoPayment', field:'Full stack',
    tools:'React · Node.js · PostgreSQL · Django (hosted demo)',
    story:'As the sole web developer on a fintech team, I built a 3D website and an ERP shared by trading partners. The design challenge was explaining how one sale affects three different businesses.',
    result:'I turned a ₹1,000 sale into a scroll-controlled payment walkthrough. This simplified example shows how the total stays balanced as money moves to the manufacturer, distributor and retailer. The percentages are illustrative. The hosted demo linked from the dashboard section runs the Django and PostgreSQL edition on Railway.',
    demo:'Simulated payment split · 60 / 25 / 15', actions:['₹500','₹1,000','₹2,000'],
    amounts:[500,1000,2000]
  },
  {
    id:'riscv',title:'RISC-V Linux', field:'Systems',
    repo:'RISC-V-Embedded-Linux',tools:'OpenSBI · U-Boot · Linux · QEMU',
    story:'In a RISC-V workshop I compiled the firmware, bootloader and kernel, assembled a Debian root filesystem and packaged it into a virtual SD image. Each stage had to hand control to the correct next component.',
    result:'I booted the guest in QEMU and checked its web service. My public notes trace the boot sequence and include a reconstructed verification script and demo page.',
    demo:'Boot sequence · step through or replay',actions:['OpenSBI','U-Boot','Linux','Debian'],
    output:['01  /  Firmware\nPrepare supervisor services','02  /  Bootloader\nLoad the kernel and device tree','03  /  Kernel\nDiscover devices and mount root','04  /  Userspace\nStart networking and HTTP']
  },
  {
    id:'camware',title:'Camware', field:'PCB engineering',
    repo:'Camware-Electronics-Internship',tools:'SMT · Through-hole assembly · KiCad',
    story:'During my month at Camware Technologies in Chennai, I followed boards from component inspection to functional testing. I practised hand soldering and learned to trace faults with a digital multimeter.',
    result:'Under supervision, I helped assemble and test three types of control board, tested a fourth and studied a fifth. In a separate KiCad exercise I laid out a buck converter and checked component clearance in 3D.',
    photo:'meter.jpg',caption:'Checking connections at the assembly bench.',
    demo:'Training gallery',actions:['Testing','Layout'],
    output:['meter.jpg','buck.png']
  },
  {
    id:'arm',title:'Robotic Arm', field:'Future concept',
    tools:'6DOF · Motion tracking · Edge AI',
    story:'For my sixth semester, I plan to use a single glove to guide a six-axis robotic arm. The glove would turn finger and wrist movements into control signals.',
    result:'I want to test on-device inference on the ESP32 and measure the delay from a hand movement to a motor command. The interactive drawing demonstrates the idea. Hardware and model testing are still ahead.',
    demo:'Planned · illustrative six-axis rig'
  }
]

const indexLabel=i=>String(i+1).padStart(2,'0')
const captions=[
  'Switch between four modes on a pocket-sized wireless device.',
  'Choose a pose to see how ten flex sensors turn a gesture into words.',
  'Trace one sale through a network of three trading partners.',
  'Follow a virtual machine from firmware to a running web server.'
]
const parts=['Manufacturer','Distributor','Retailer']
const shares=[60,25,15]
const icons={
  flipx:'M3 7h18v11H3z M6 10h6v5H6z M15 12h4m-2-2v4',
  gloves:'M7 21V18L2 11Q2 8 5 10L8 13V5Q9 2 11 5V10V3Q12.5 1 14 3V10V5Q15.5 3 17 5V11V8Q19 6 20 8V15L18 21Z',
  dopayment:'M6 4H18M6 9H18M7 4H10A5 5 0 0 1 10 14H7L15 21',
  riscv:'M3 6L10 12L3 18M12 18H21',
  camware:'M5 5H19V19H5Z M9 9H15V15H9Z M9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22',
  arm:'M4 21H14L12 18H6ZM7 18L4 8Q3 3 8 4L18 8L17 12L9 9L11 18M19 10L22 13L18 16L16 14'
}
const projectIcon=id=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[id]}"/></svg>`
const arrow='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 16L16 4M5 4H16V15"/></svg>'

// Projected knuckles, joints and tips from little finger to thumb. The two
// gloves mirror the same animated rig. The last row holds simulated readings.
const poses = [
  [[116,158],[79,101,66,81,57,69,51,59],[97,89,89,60,84,42,80,28],
    [116,85,114,53,113,31,112,15],[135,89,141,61,146,43,150,30],
    [148,123,161,108,175,94,185,85],gestures[0][2]],
  [[116,158],[78,105,77,87,85,97,90,112],[95,95,94,73,100,91,103,106],
    [114,91,115,68,118,86,119,102],[133,91,144,59,151,39,157,25],
    [147,129,149,114,146,102,136,97],gestures[1][2]],
  [[168,158],[149,106,155,82,160,68,164,57],[159,94,165,66,169,49,172,34],
    [170,88,175,54,179,34,182,19],[182,90,186,58,189,43,190,29],
    [183,129,188,113,190,99,190,88],gestures[2][2]],
  [[116,158],[80,111,70,95,68,81,72,74],[98,102,91,77,91,62,95,54],
    [117,98,114,71,115,55,120,47],[136,100,138,73,141,61,146,56],
    [145,130,157,116,163,104,164,95],gestures[3][2]]
]

function hands(){
  const finger=`<g class="wk-finger">
    <path class="wk-sleeve"/><path class="wk-lining"/><path class="wk-circuit"/>
    <circle r="3"/><circle r="2.5"/><circle class="wk-tip" r="4.7"/>
  </g>`
  const glove=`<path class="wk-palm"/>
    <path class="wk-wires"/><path class="wk-transfer" pathLength="1"/>
    ${finger.repeat(5)}
    <g class="wk-cuff">
      <rect x="-26" y="-5" width="52" height="28" rx="8"/>
      <rect x="-24" y="-7" width="48" height="26" rx="7"/>
      <rect x="-19" y="-3" width="38" height="18" rx="3"/>
      ${Array.from({length:5},(_,i)=>`<path d="M${i*7-14} 11V1"/>`).join('')}
    </g>`
  return `<svg class="wk-hands" viewBox="0 0 400 198" aria-hidden="true">
    <g>${glove}</g><g transform="translate(400 0) scale(-1 1)">${glove}</g>
  </svg>`
}

function handRig(svg){
  const palm=svg.querySelector('.wk-palm')
  const wires=svg.querySelector('.wk-wires')
  const pulse=svg.querySelector('.wk-transfer')
  const cuff=svg.querySelector('.wk-cuff')
  const levels=cuff.querySelectorAll('path')
  const fingers=[...svg.querySelectorAll('.wk-finger')].map(finger=>({
    strokes:finger.querySelectorAll('path'), joints:finger.querySelectorAll('circle')
  }))
  return pose=>{
    const [wrist,...digits]=pose
    const [x,y]=wrist
    const readings=digits.pop()
    const bases=digits.map(d=>d.slice(0,2))
    palm.setAttribute('d',`M${x-21} ${y} Q${x-37} 132 ${bases[0]} L${bases.slice(1).join(' ')} L${x+21} ${y}Z`)
    cuff.setAttribute('transform',`translate(${x} ${y})`)
    const traces=bases.map(([a,b],j)=>`M${a} ${b} Q${a} 128 ${x+j*7-14} 144V152`).join('')
    wires.setAttribute('d',traces)
    pulse.setAttribute('d',traces)
    fingers.forEach(({strokes,joints},j)=>{
      const d=digits[j]
      strokes.forEach(path=>path.setAttribute('d','M'+d.join(' ')))
      joints.forEach((joint,k)=>joint.setAttribute('transform',`translate(${d[k*2+2]} ${d[k*2+3]})`))
      levels[j].style.transform=`scaleY(${readings[j]})`
    })
  }
}

function poseHands(root){
  const rigs=[...root.querySelectorAll('.wk-hands>g')].map(handRig)
  const pulses=root.querySelectorAll('.wk-transfer')
  let current,animation,selected
  function render(pose){
    current=pose
    rigs.forEach(draw=>draw(pose))
  }
  function stop(){
    animation?.stop()
    pulses.forEach(path=>path.getAnimations().forEach(a=>a.cancel()))
    if(selected&&current!==selected)render(selected)
  }
  function change(i,transition){
    animation?.stop()
    selected=poses[i]
    if(!transition||still())return render(selected)
    const start=current
    animation=animate(0,1,{duration:.39,ease:[.2,.76,.25,1],onUpdate:t=>{
      render(selected.map((row,j)=>row.map((v,k)=>start[j][k]+(v-start[j][k])*t)))
    }})
    pulses.forEach(path=>{
      path.getAnimations().forEach(a=>a.cancel())
      path.animate([{strokeDashoffset:.2,opacity:0},{opacity:1,offset:.35},{strokeDashoffset:0,opacity:0}],
        {duration:310,delay:105,easing:'ease-out'})
    })
  }
  return {change,stop}
}

function exhibit(p){
  switch(p.id){
    case 'flipx':return `<div class="wk-pocket"><span>FlipX <b>Zero</b></span>
      <output><span></span></output><div>${['Up, previous mode','Down, next mode','Left, previous mode','Right, next mode','OK, show mode details','Back to home screen'].map(label=>`<button aria-label="${label}" title="${label}"></button>`).join('')}</div><small>ESP32-S3</small></div>`
    case 'gloves':return `<div class="wk-tracking">${hands()}
      <div class="wk-translation"><span aria-hidden="true"></span><output aria-live="polite"></output></div>
    </div>`
    case 'dopayment':return `<div class="wk-pay"><span>Sale amount</span><strong></strong>
      <div aria-hidden="true">${shares.map(n=>`<i style="flex:${n}"></i>`).join('')}</div><output></output></div>`
    case 'riscv':return `<div class="wk-shell"><div><i></i>riscv64 — QEMU</div>
      <code>$ qemu-system-riscv64</code><ol></ol><output></output></div>`
    case 'camware':return `<figure><div class="wk-photo"><img alt=""></div><figcaption></figcaption></figure>`
    case 'arm':return '<svg aria-hidden="true" viewBox="0 0 200 200" fill="#fff" stroke="#202022" stroke-width="1.7" stroke-linecap="round"></svg>'
  }
}

function demo(p){
  return `<div class="wk-demo" data-id="${p.id}" role="group" aria-label="${p.title} · ${p.demo}">
    <div class="wk-display">${exhibit(p)}</div>
    <div class="wk-controls">
      ${p.actions?.map((a,i)=>`<button data-step="${i}" aria-pressed="false">${a}</button>`).join('')||''}
      ${p.id==='riscv'?'<button class="wk-replay" aria-label="Replay boot sequence" title="Replay boot sequence">↻</button>':''}
      ${p.id==='camware'?'<button class="wk-inspect" aria-pressed="false">Inspect +</button>':''}
    </div>
    ${p.id==='arm'?'<output></output>':''}
  </div>`
}

// A projected chain with local yaw, pitch and roll at the wrist.
function robot(panel,out,state){
  const axes=['Base','Shoulder','Elbow','Roll','Pitch','Tool']
  panel.innerHTML=axes.map((name,i)=>`<label>${name}<input type="range" min="-45" max="45" value="${state.angles?.[i]??0}"></label>`).join('')
  const ranges=[...panel.querySelectorAll('input')]
  const svg=panel.parentElement.querySelector('svg')
  const stem=(joint,x,y,length,node)=>`<g transform="translate(${x} ${y})"><g class="wk-joint" data-axis="${joint}">
    <rect x="-6" y="-${length}" width="12" height="${length}" rx="5" fill="#2140ff"/>
    <path d="M0 -9V-${length-9}" stroke="#91a6ff" stroke-width="2"/>
    <circle r="8" fill="#141414"/><circle r="3"/>${node}</g></g>`
  const tool='<g transform="translate(0 -16)"><g class="wk-joint" data-axis="5"><path d="M-10 -13V0H10V-13M0 0V5"/><circle r="3" fill="#b5e846"/></g></g>'
  const wrist=stem(3,0,-39,21,stem(4,0,-21,16,tool))
  const boom=stem(2,0,-56,39,wrist)
  svg.innerHTML=`<ellipse cx="83" cy="168" rx="58" ry="6" fill="#15287e14" stroke="none"/>
    <path d="M42 164H124M54 164L61 147H105L112 164Z"/>
    <g transform="translate(83 147)"><g class="wk-joint" data-axis="0">${stem(1,0,0,56,boom)}</g></g>`
  svg.setAttribute('viewBox','-90 -12 390 252')
  const joints=svg.querySelectorAll('[data-axis]')
  function render(){
    state.angles=ranges.map(r=>+r.value)
    const [base,shoulder,elbow,roll,pitch,tool]=state.angles
    joints[0].style.transform=`scaleX(${1+base/150}) skewX(${base/3}deg)`
    ;[shoulder-17,elbow+81,roll,pitch,tool].forEach((degrees,i)=>joints[i+1].style.transform='rotate('+degrees+'deg)')
    out.textContent=ranges.map((r,i)=>axes[i]+' '+r.value+'°').join(' · ')
  }
  panel.oninput=render
  render()
}

function enter(target,from,delay=0){
  if(still())return
  target.animate([from,{opacity:1,transform:'none'}],{duration:310,delay,fill:'backwards',easing:'cubic-bezier(.2,.83,.26,1)'})
}

function attachDemo(root,p,state){
  const display=root.querySelector('.wk-display')
  const controls=root.querySelector('.wk-controls')
  const out=root.querySelector('output')
  if(p.id==='arm'){
    robot(controls,out,state)
    return {stop(){}}
  }
  const buttons=[...root.querySelectorAll('[data-step]')]
  const zoom=root.querySelector('.wk-inspect')
  const replay=root.querySelector('.wk-replay')
  const gloves=p.id==='gloves'?poseHands(root):null
  let timer
  const stop=()=>{clearInterval(timer);gloves?.stop()}
  const pocket=root.querySelector('.wk-pocket')
  const details=['UDP packet','20 characters','NFC reader','microSD card']
  function change(i,transition=true,info=false){
    state.step=i
    state.info=info
    buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i))
    if(zoom){
      const img=root.querySelector('img')
      img.src='assets/projects/'+p.output[i]
      img.alt=root.querySelector('figcaption').textContent=i?'KiCad preview of my buck converter layout.':p.caption
      inspect(false)
      if(transition)enter(img,{opacity:.4,transform:'scale(1.07)'})
      return
    }
    if(p.id==='dopayment'){
      root.querySelector('strong').textContent=p.actions[i]
      const amount=p.amounts[i]
      out.innerHTML=parts.map((title,j)=>`<span>${title} · ${shares[j]}% <b>₹${(amount*shares[j]/100).toLocaleString('en-IN')}</b></span>`).join('')
      if(transition&&!still()){
        root.querySelectorAll('.wk-pay i').forEach((bar,j)=>{
          bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:350,delay:j*60,fill:'backwards',easing:'ease-out'})
          enter(out.children[j],{opacity:.3,transform:'translateY(-7px)'},j*60)
        })
      }
    }else if(pocket){
      const text=out.firstElementChild
      text.textContent=info?p.actions[i]+' · INFO'+'\n'+details[i]:p.output[i]
      pocket.querySelector('button:nth-child(5)').setAttribute('aria-pressed',info)
      if(transition)enter(text,{opacity:.1,transform:'translateY(5px)'})
    }else if(gloves){
      gloves.change(i,transition)
      root.querySelector('.wk-translation span').textContent=p.actions[i]
      out.textContent=p.output[i]
      out.getAnimations().forEach(a=>a.cancel())
      if(transition)enter(out,{opacity:0,transform:'translateY(5px) scale(.9)'},160)
    }else {
      out.textContent=p.output[i]
      if(p.id==='riscv')root.querySelector('ol').innerHTML=p.actions.map((a,j)=>`<li class="${j<=i?'ready':''}">${j<=i?'[ OK ]':'[ .. ]'} ${a}</li>`).join('')
      if(transition)enter(out,{opacity:.5,transform:'translateY(5px)'})
    }
  }
  buttons.forEach((btn,i)=>btn.onclick=()=>{clearInterval(timer);change(i)})
  controls.onkeydown=e=>{
    const index=buttons.indexOf(e.target)
    if(index<0||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault()
    const target=e.key==='Home'?buttons[0]:e.key==='End'?buttons.at(-1):
      buttons[(index+buttons.length+(e.key==='ArrowRight'?1:-1))%buttons.length]
    target.focus()
    target.click()
  }
  if(gloves){
    let touch
    display.onpointerdown=e=>{
      if(e.pointerType==='mouse'||!e.isPrimary)return
      touch=e
    }
    display.onpointercancel=()=>{touch=null}
    display.onpointerup=e=>{
      if(e.pointerId!==touch?.pointerId)return
      const dx=e.clientX-touch.clientX,dy=e.clientY-touch.clientY
      touch=null
      if(Math.abs(dx)>44&&Math.abs(dx)>2*Math.abs(dy))
        change((state.step+buttons.length+(dx<0?1:-1))%buttons.length)
    }
  }
  if(pocket){
    pocket.querySelectorAll('button').forEach((key,j)=>key.onclick=()=>{
      const step=state.step
      if(j<4)change((step+(j%2?1:3))%4)
      else if(j===4)change(step,true,!state.info)
      else change(state.info?step:0)
    })
    display.onpointermove=e=>{
      if(e.pointerType!=='mouse'||still())return
      const r=display.getBoundingClientRect()
      pocket.style.setProperty('--pitch',(0.5-(e.clientY-r.top)/r.height)*10+'deg')
      pocket.style.setProperty('--yaw',((e.clientX-r.left)/r.width-.5)*12+'deg')
    }
    display.onpointerleave=()=>pocket.removeAttribute('style')
  }
  function inspect(on){
    zoom.setAttribute('aria-pressed',on)
    zoom.textContent=on?'Inspect −':'Inspect +'
    display.classList.toggle('magnified',on)
    zoomOrigin[0]=50
    zoomOrigin[1]=50
    root.querySelector('img').style.transformOrigin='50% 50%'
  }
  const zoomOrigin=[50,50]
  if(zoom){
    zoom.onclick=()=>inspect(!display.classList.contains('magnified'))
    const img=root.querySelector('img')
    const frame=img.parentElement
    const bound=n=>Math.min(100,Math.max(0,n))
    const pan=(x,y)=>{
      zoomOrigin[0]=bound(x)
      zoomOrigin[1]=bound(y)
      img.style.transformOrigin=zoomOrigin[0]+'% '+zoomOrigin[1]+'%'
    }
    frame.onpointerdown=frame.onpointermove=e=>{
      if(!display.classList.contains('magnified')||(e.pointerType==='touch'&&e.type==='pointermove'))return
      const r=frame.getBoundingClientRect()
      if(!r.width||!r.height)return
      pan(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height)
    }
    zoom.onkeydown=e=>{
      if(!display.classList.contains('magnified')||e.altKey||e.ctrlKey||e.metaKey)return
      const delta={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowDown:[0,10],ArrowUp:[0,-10]}[e.key]
      if(!delta)return
      e.preventDefault()
      pan(zoomOrigin[0]+delta[0],zoomOrigin[1]+delta[1])
    }
  }
  if(replay)replay.onclick=()=>{
    stop()
    if(still())return change(3)
    let i=0
    change(i)
    timer=setInterval(()=>{
      if(!root.isConnected||still()||document.hidden)return stop()
      change(++i)
      if(i===3)stop()
    },850)
  }
  const refresh=()=>change(state.step??(p.id==='dopayment'?1:0),false,state.info)
  refresh()
  return {stop,refresh}
}

export function initWork(){
  const section=document.getElementById('work')
  section.setAttribute('aria-labelledby','work-title')
  section.innerHTML=`<div class="section-head"><h2 id="work-title">Selected <em>work.</em></h2>
    <p>From a breadboard to a payment platform. Try the simulations, then open a case study to see how I built it.</p></div>
    <div class="wk-grid">${projects.slice(0,4).map((p,i)=>`<article>
      <div class="wk-label pill">${p.field}</div>
      ${demo(p)}
      <h3><button data-case="${p.id}" aria-haspopup="dialog">${p.title} ${arrow}
        <small aria-hidden="true"><span>${indexLabel(i)}</span><span>Case study</span></small>
      </button></h3>
      <p>${captions[i]}</p>
    </article>`).join('')}</div>
    <div class="wk-shelf"><h3><img alt="" width="40" height="40" src="assets/ace.svg">All case studies <sup>06</sup></h3>
      <div>${projects.map(p=>`<button data-case="${p.id}" aria-haspopup="dialog" class="pill">${projectIcon(p.id)}${p.title} ${arrow}</button>`).join('')}</div>
    </div>`
  const states=projects.map(()=>({}))
  const previews=[...section.querySelectorAll('.wk-demo')].map((el,i)=>attachDemo(el,projects[i],states[i]))
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      observer.unobserve(entry.target)
      const card=entry.target
      const delay=card.matches(':nth-child(even)')&&card.offsetLeft>0?70:0
      enter(card,{opacity:0,transform:'translateY(26px) scale(.98)'},delay)
      const display=card.querySelector('.wk-display')
      if(display)enter(display,{opacity:0,transform:'translateY(16px) scale(.93)'},delay+80)
    }
  })
  section.querySelectorAll('.wk-grid article,.wk-shelf').forEach(el=>observer.observe(el))
  const dialog=document.createElement('dialog')
  dialog.className='case-modal'
  dialog.setAttribute('aria-labelledby','case-title')
  document.body.append(dialog)
  let current,opener,active,transition,closing=false
  function remember(){
    active?.stop?.()
    active?.dispose?.()
    previews[current]?.refresh()
    active=null
  }
  function origin(){
    const card=opener?.closest('.wk-grid article')||opener
    const box=card?.getBoundingClientRect()
    if(!box?.width||box.bottom<0||box.top>innerHeight||card===document.body)return 'translateY(20px) scale(.97)'
    const x=box.left+box.width/2-innerWidth/2
    const y=box.top+box.height/2-innerHeight/2
    const scale=Math.min(.94,Math.max(.38,box.width/dialog.offsetWidth))
    return `translate(${x}px,${y}px) scale(${scale})`
  }
  function finish(){
    closing=false
    remember()
    dialog.close()
    dialog.replaceChildren()
    opener?.focus({preventScroll:true})
  }
  function dismiss(){
    if(!dialog.open||closing)return
    const {opacity,transform}=getComputedStyle(dialog)
    transition?.cancel()
    if(still())return finish()
    closing=true
    dialog.classList.add('wk-closing')
    transition=dialog.animate([{opacity,transform},{opacity:0,transform:origin()}],{duration:200,easing:'cubic-bezier(.44,0,.6,.4)'})
    transition.onfinish=finish
  }
  const show=i=>{
    const previousHeight=dialog.open?dialog.getBoundingClientRect().height:0
    transition?.cancel()
    closing=false
    dialog.classList.remove('wk-closing')
    const advance=dialog.open
    if(advance)remember()
    else {
      opener=document.activeElement
      previews.forEach(demo=>demo.stop())
    }
    current=i
    const p=projects[i]
    const photo=p.photo&&p.id!=='camware'?`<figure><img width="1280" height="${p.id==='flipx'?944:777}" src="assets/projects/${p.photo}" alt="${p.caption}"><figcaption>${p.caption}</figcaption></figure>`:''
    const next=projects[(i+1)%projects.length]
    const gloves=p.id==='gloves'
    const simulation=gloves?'<section id="glove-lab"></section>':`<h3>${p.demo}</h3>${demo(p)}`
    dialog.innerHTML=`<header><small>Case study ${indexLabel(i)} / 06</small>
      <button class="wk-next" aria-label="Next case study, ${next.title}">${next.title} →</button>
      <button class="wk-close" aria-label="Close case study" autofocus>×</button></header>
      <div class="wk-case${gloves?' wk-gloves':''}"><div class="wk-heading"><small>${p.field}</small><h2 id="case-title">${p.title}</h2>
      <strong>${p.tools}</strong></div>
      <div class="wk-summary"><p>${p.story}</p><p>${p.result}</p>
      ${p.repo?`<a class="pill" href="https://github.com/abishek-c24/${p.repo}" target="_blank" rel="noopener noreferrer">View on GitHub ${arrow}</a>`:''}
      ${gloves?photo:''}</div><div class="wk-interactive">${simulation}${gloves?'':photo}</div></div>`
    active=gloves?initPipeline(dialog.querySelector('#glove-lab'),states[i]):attachDemo(dialog.querySelector('.wk-demo'),p,states[i])
    dialog.querySelector('.wk-close').onclick=dismiss
    dialog.querySelector('.wk-next').onclick=()=>show((i+1)%projects.length)
    if(!dialog.open)dialog.showModal()
    else dialog.querySelector('.wk-next').focus({preventScroll:true})
    dialog.scrollTop=0
    if(still())return
    const start=advance
      ?{opacity:.9,transform:`scaleY(${Math.max(.88,Math.min(1.12,previousHeight/dialog.offsetHeight))})`}
      :{opacity:.3,transform:origin()}
    transition=dialog.animate([start,{opacity:1,transform:'none'}],{duration:advance?245:375,easing:'cubic-bezier(.2,.85,.25,1)'})
    const columns=dialog.querySelectorAll('.wk-case>div')
    const transform=advance?'translateX(38px)':'translateY(14px)'
    columns.forEach((column,j)=>enter(column,{opacity:0,transform},(advance?0:65)+j*42))
  }
  dialog.oncancel=e=>{e.preventDefault();dismiss()}
  dialog.onclose=()=>{
    closing=false
    transition?.cancel()
    transition=null
    dialog.classList.remove('wk-closing')
    if(active)remember()
    if(dialog.childElementCount)dialog.replaceChildren()
    opener?.focus({preventScroll:true})
  }
  dialog.onclick=e=>{
    if(e.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
  }
  window.addEventListener('motionchange',()=>{
    if(!still())return
    previews.forEach(demo=>demo.stop())
    active?.stop?.()
    if(closing)transition?.finish()
    for(const root of [section,dialog])root.getAnimations({subtree:true}).forEach(a=>{
      if(a!==transition||!closing)a.cancel()
    })
  })
  window.openProject=(id,pose)=>{
    const i=projects.findIndex(p=>p.id===id)
    if(id==='gloves'&&Number.isInteger(pose)&&gestures[pose])states[i].step=pose
    if(i!==-1)show(i)
  }
  section.querySelectorAll('[data-case]').forEach(button=>button.onclick=()=>window.openProject(button.dataset.case))
}
