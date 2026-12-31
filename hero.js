import {animate, motionValue, springValue} from 'motion'
import {still,clamp,loadModels,trackProgress,enter,arrive,words} from './movement'

const find=selector=>document.querySelector(selector)
async function drawPortrait(){
  const img=find('.photo img')
  await img.decode()
  const canvas=find('.photo canvas')
  const c=canvas.getContext('2d')
  c.drawImage(img,-710,90,2508,2508)
  const base=c.getImageData(0,0,1200,1200)
  const pixels=base.data
  const chars='10#?x0@01%:;+>{}<>/[]*=!()$&'
  const glyphs=[]
  const strip=document.createElement('canvas')
  strip.width=chars.length*12
  strip.height=14
  const g=strip.getContext('2d')
  g.font='bold 12px monospace'
  for(let i=0;i<chars.length;i++)g.fillText(chars[i],i*12+2,11)
  let seed=5178
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  // A stippled underprint keeps the eyes and hair legible at phone sizes.
  for(let i=0;i<pixels.length;i+=4){
    if(!pixels[i+3])continue
    if((i/4)%1200>1030){pixels[i+3]=0;continue}
    const luma=pixels[i]*.34+pixels[i+1]*.56+pixels[i+2]*.1
    const shade=clamp((luma-18)/183)
    pixels[i]=pixels[i+1]=pixels[i+2]=32+shade*223
    pixels[i+3]*=clamp((1.06-shade)*1.85)*(.45+random()*.7)
  }
  c.putImageData(base,0,0)
  for(let y=4;y<1200;y+=5){
    for(let x=4;x<1200;x+=5){
      const p=(y*1200+x)*4
      if(!pixels[p+3])continue
      const luma=pixels[p]
      const fade=1-clamp((y-997+Math.abs(x-600)*.49)/249)
      const darkness=clamp((264-luma)/215)*fade
      if(random()>darkness*2.6)continue
      c.globalAlpha=clamp(.25+darkness*.7)
      const char=Math.floor(random()*chars.length)
      if(x%30===4&&y%30===4)glyphs.push({x,y,char})
      const spread=(1-fade)*55+1.6
      c.drawImage(strip,char*12,0,12,14,x-5+(random()-.5)*spread,y-6+(random()-.5)*spread,11,13)
    }
  }
  find('.face').classList.add('ready')
  g.globalCompositeOperation='source-in'
  g.fillStyle='#213fff'
  g.fillRect(0,0,strip.width,strip.height)
  return portraitWave(img,strip,glyphs)
}

function portraitWave(img,strip,glyphs){
  const wave=document.createElement('canvas')
  const radius=285
  wave.width=wave.height=radius*2
  wave.className='glyph-wave'
  wave.setAttribute('aria-hidden','true')
  const pen=wave.getContext('2d')
  const spring={stiffness:370,damping:31}
  const x=springValue(600,spring),y=springValue(600,spring),power=motionValue(0)
  let frame=0
  function draw(){
    frame=0
    const t=clamp(power.get())
    if(!t||still()||document.hidden){
      wave.hidden=true
      return
    }
    const cx=x.get(),cy=y.get(),left=cx-radius,top=cy-radius
    wave.hidden=false
    wave.style.transform='translate('+(left/wave.width*100)+'%,'+(top/wave.height*100)+'%)'
    pen.clearRect(0,0,wave.width,wave.height)
    pen.globalAlpha=t*.88
    pen.drawImage(img,-710-left,90-top,2508,2508)
    pen.clearRect(1030-left,0,wave.width,wave.height)
    for(let i=0;i<glyphs.length;i++){
      const point=glyphs[i],dx=point.x-cx,dy=point.y-cy
      const distance=Math.sqrt(dx*dx+dy*dy)
      if(distance>=radius||distance<1)continue
      const force=1-distance/radius
      const scatter=1+t*force*(92+point.char*2)/distance
      const size=12+t*force*24
      pen.globalAlpha=t*force
      pen.drawImage(strip,point.char*12,0,12,14,
        radius+dx*scatter-size/2,radius+dy*scatter-size/2,size,size*14/12)
    }
  }
  function schedule(){
    if(!frame&&!still()&&!document.hidden)frame=requestAnimationFrame(draw)
  }
  for(const value of [x,y,power])value.on('change',schedule)
  return {
    move(u,v){
      if(!wave.isConnected)find('.photo').append(wave)
      if(!power.get()){
        x.jump(1200*u);y.jump(1200*v)
      }else{
        x.set(1200*u);y.set(1200*v)
      }
    },
    reveal(on,instant){
      if(instant){
        x.jump(x.get());y.jump(y.get());power.jump(0)
        cancelAnimationFrame(frame)
        frame=0
        wave.hidden=true
      }else animate(power,+on,{duration:on ? .24 : .4,ease:'easeOut'})
    }
  }
}

export function initHero(){
  const hero=find('.hero'),face=find('.face'),phones=find('.phones'),hello=find('.hello')
  let portrait
  drawPortrait().then(effect=>{
    portrait=effect
    if(face.classList.contains('revealing')&&!still()&&!document.hidden){
      portrait.move(u,v)
      portrait.reveal(true)
    }
  }).catch(err=>{
    console.warn('Portrait canvas fallback active:',err?.name||err)
    find('.photo canvas').hidden=true
  })
  const cloud=find('.code-cloud'),autograph=find('.autograph'),lead=find('.lead'),second=find('.second')
  const labels=['#include','3.3 V','ESP32','0xFF','I²C','BLE','0101','V = IR','GPIO','< / >','f(x)','UART','200 OK','{}','Wi-Fi','int main()','ADC','SPI']
  const computing=['printf()','O(log n)','TCP/IP','def main():','BFS','Linux','return 0;','DFS','localhost','git push','binary tree','127.0.0.1','const','stack','SSH','SELECT *','queue','HTTP 200']
  const coords=[[-59,8],[-19,15],[-72,55],[-27,74],[-4,85],[9,95],[88,6],[144,13],[105,24],[157,48],[130,64],[95,77],[77,90],[8,4],[-53,91],[119,95],[-43,57],[111,53]]
  computing.forEach((term,i)=>{
    const el=document.createElement('i')
    const [x,y]=coords[i]
    const pair=[labels[i],term]
    if(i%3===1)pair.reverse()
    el.dataset.symbol=pair[0]
    el.dataset.next=pair[1]
    const depth=[.7,1.25,.46,1][i%4]
    el.style.cssText=`left:${x}%;top:${y}%;--depth:${depth};--phase:-${i*3.7%16}s;rotate:${i%5*4-9}deg;
      filter:blur(${[.8,.2,1.3,.4][i%4]}px);--dx:${(i%2?1:-1)*(1.4+i%5*.45)}em;
      --dy:${2.7+i%3*.8}em;animation-duration:${10+(i*7)%9}s;
      animation-delay:-${i*2.13}s;animation-direction:${i%3?'normal':'reverse'}`
    cloud.append(el)
  })
  const messages=['Hi, I’m Abishek','Hello from Chennai!','I speak Python, too.','Try the headphones!']
  const preview=find('.disciplines'),photo=find('.photo'),art=find('.headset-art'),cue=find('.hero-cue')
  const specialties=lead.querySelectorAll('a')
  const lift=motionValue(0)
  const x=springValue(0,{stiffness:210,damping:26}),y=springValue(0,{stiffness:210,damping:26})
  const compact=matchMedia('(max-height:590px)')
  const spring={type:'spring',stiffness:265,damping:23}
  let greeting=0,wave,detach,draw,active=false,loaded=false,progress=0,size=art.offsetWidth
  const ease=n=>{n=clamp(n);return n*n*(3-2*n)}
  let frame=0
  function paint(){
    frame=0
    if(active&&!still()&&!document.hidden)draw?.(turn,x.get()*.046,y.get()*.025,size,rise)
  }
  let turn=0,rise=0
  function position(){
    const peel=ease((progress-.04)/.46),settle=ease((progress-.46)/.38)
    const manual=lift.get()*(1-peel)
    turn=ease((progress-.39)/.36)+.055*ease((manual-.55)/.45)
    rise=manual*.105+peel*.5+ease((progress-.31)/.19)*.21
    const scale=1-peel*.12-settle*.12
    const transform='translate('+(-peel*2+settle*2)+'%,'+(-manual*10.5-peel*45+settle*44)+'%) rotate('+(-turn*13+settle*18)+'deg) scale('+scale+')'
    art.style.transform=transform
    art.style.setProperty("--settle",settle)
    art.style.setProperty('--turn',ease((turn-.24)/.54))
    phones.style.transform='translateY('+((-manual*10.5-peel*45)/.69)+'%) scale('+scale+')'
    if(draw&&active&&!frame&&!still()&&!document.hidden)frame=requestAnimationFrame(paint)
  }
  for(const value of [lift,x,y])value.on('change',position)
  function parallax(){
    cloud.style.setProperty('--mx',x.get()*-32+'px')
    cloud.style.setProperty('--my',y.get()*-22+'px')
    photo.style.setProperty('--look',x.get()*3+'px '+y.get()*2+'px')
  }
  x.on('change',parallax)
  y.on('change',parallax)
  function cloudState(){
    cloud.classList.toggle('running',active&&!document.hidden&&!still()&&progress<.21)
  }
  function model(){
    cloudState()
    if(!active||document.hidden)resetHover()
    position()
    if(!active||still()||loaded||document.hidden)return
    loaded=true
    loadModels().then(({mountStudio})=>{
      if(!active||still()||document.hidden){
        loaded=false
        return
      }
      draw=mountStudio(art)||null
      if(draw)position()
      else art.classList.remove('rendered')
    }).catch(err=>{
      loaded=false
      console.warn('Could not load 3D headphones:',err)
      art.classList.remove('rendered')
    })
  }
  new ResizeObserver(()=>{size=art.offsetWidth;position()}).observe(art)
  new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting
    model()
  }).observe(hero)
  document.addEventListener('visibilitychange',model)
  hero.onpointermove=e=>{
    if(still()||e.pointerType==='touch'||progress>.1)return
    const box=face.getBoundingClientRect()
    if(!box.width||!box.height)return
    const dx=(e.clientX-box.left)/box.width,dy=(e.clientY-box.top)/box.height
    x.set(Math.tanh(dx-.5))
    y.set(Math.tanh(dy-.5))
    if(face.contains(e.target)){
      u=clamp(dx);v=clamp(dy)
      hovered=true
      reveal()
    }
  }
  hero.onpointerleave=()=>{
    if(still())return
    x.set(0)
    y.set(0)
  }
  for(const demo of preview.children)demo.onclick=()=>window.openProject(demo.dataset.demo)
  hello.onclick=()=>{
    greeting=(greeting+1)%messages.length
    hello.firstChild.textContent=messages[greeting]
    wave?.cancel()
    if(!still()){
      wave=animate(hello.lastChild,{rotate:[0,-23,13,-18,10,0]},{duration:.72})
      enter(hello.firstChild,{opacity:[0,1],y:[3,0]},{duration:.22})
    }
  }
  function toggle(on){
    phones.setAttribute('aria-pressed',on)
    phones.setAttribute('aria-label',on?'Lower headphones':'Lift headphones')
    if(still())lift.jump(+on)
    else animate(lift,+on,spring)
  }
  phones.onclick=()=>toggle(phones.getAttribute('aria-pressed')!=='true')
  let u=.6,v=.56,hovered=false,focused=false
  function reveal(){
    const on=hovered||focused
    if(on)portrait?.move(u,v)
    if(face.classList.contains('revealing')===on)return
    face.classList.toggle('revealing',on)
    portrait?.reveal(on)
    if(phones.getAttribute('aria-pressed')!=='true')animate(lift,on ? .34 : 0,spring)
  }
  face.onpointerleave=face.onpointercancel=()=>{
    hovered=false
    if(!still())reveal()
  }
  phones.onfocus=()=>{
    if(still()||!phones.matches(':focus-visible')||progress>.1)return
    focused=true
    u=.6;v=.56
    reveal()
  }
  phones.onblur=()=>{
    focused=false
    if(!still())reveal()
  }
  function resetHover(){
    hovered=focused=false
    face.classList.remove('revealing')
    portrait?.reveal(false,true)
    x.jump(0);y.jump(0)
    lift.jump(phones.getAttribute('aria-pressed')==='true'?1:0)
  }
  function render(p){
    if(p>.1&&progress<=.1){
      hovered=focused=false
      reveal()
      x.set(0);y.set(0)
    }
    progress=p
    cloudState()
    const exit=ease(p/.21),next=ease((p-.66)/.19),fade=ease((p-.26)/.27)
    lead.style.opacity=autograph.style.opacity=hello.style.opacity=cloud.style.opacity=cue.style.opacity=1-exit
    lead.style.transform='translateY('+(-exit*70)+'px)'
    const flat=still()||compact.matches
    preview.style.setProperty('--seen',flat?1:ease((p-.68)/.24))
    preview.inert=!flat&&p<.81
    for(const link of specialties){
      link.tabIndex=exit>.45?-1:0
      link.style.pointerEvents=exit>.45?'none':'auto'
    }
    second.style.opacity=next
    second.style.transform='translateY('+((1-next)*-23)+'px)'
    photo.style.transform='scale('+(1-fade*.06)+')'
    photo.style.opacity=1-fade
    photo.style.filter=fade&&fade<1?'blur('+fade*8+'px)':'none'
    phones.inert=p>.15
    hello.inert=cue.inert=exit>.8
    if(p>.55&&phones.getAttribute('aria-pressed')==='true')toggle(false)
    position()
  }
  function sync(){
    detach?.()
    cancelAnimationFrame(frame)
    frame=0
    wave?.cancel()
    resetHover()
    hero.classList.toggle("flat",still()||compact.matches)
    render(0)
    model()
    if(!still()&&!compact.matches)detach=trackProgress(find('#home'),render)
  }
  compact.onchange=sync
  sync()
  window.addEventListener('motionchange',sync)
  if(!still()&&!location.hash){
    arrive(words(find('h1')),.055)
    enter(find('.lead p'),{opacity:[0,1],y:[7,0]},{delay:.31})
    enter(find('.face'),{opacity:[0,1],transform:['translateY(10px)','translateY(0)']},{duration:.42})
    enter(art,{opacity:[0,1],translate:['0 -16px','0 0']},{delay:.09,duration:.48})
    enter(autograph.querySelector('path'),{pathLength:[0,1]},{delay:.45,duration:.55})
    enter(hello,{scale:[.7,1]},{delay:.4,type:'spring',bounce:.42})
  }
}
