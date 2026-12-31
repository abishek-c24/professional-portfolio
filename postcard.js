const artwork=[
  ['Headphones',[
    '     ######     ',
    '   ##oooooo##   ',
    '  #oo######oo#  ',
    ' #oo#      #oo# ',
    ' #o#        #o# ',
    '#o#          #o#',
    '#o#          #o#',
    '## ##      ## ##',
    '###oo#    #oo###',
    '#o#oo#    #oo#o#',
    '#o#oo#    #oo#o#',
    '#o#oo#    #oo#o#',
    '###oo#    #oo###',
    '  #oo#    #oo#  ',
    '   ##      ##   '
  ]],
  ['Ace',[
    '       ##       ',
    '      #oo#      ',
    '     #oooo#     ',
    '    #oooooo#    ',
    '   #ooo##ooo#   ',
    '  #ooo#oo#ooo#  ',
    ' #oooo#oo#oooo# ',
    '#oooo######oooo#',
    '#oooo#oooo#oooo#',
    '#oooo#oooo#oooo#',
    ' #ooooo##ooooo# ',
    '  #####oo#####  ',
    '      #oo#      ',
    '     #oooo#     ',
    '    ########    '
  ]],
  ['Glove',[
    '       ##       ',
    '    ###oo###    ',
    '   #oo#oo#oo#   ',
    '   #oo#oo#oo### ',
    '   #oo#oo#oo#oo#',
    '   #oo#oo#oo#oo#',
    '## #oo#oo#oo#oo#',
    '#o##ooooooooooo#',
    '#oooooooooooooo#',
    ' #ooo####ooooo# ',
    '  #ooooooooooo# ',
    '   #ooooooooo#  ',
    '    #########   ',
    '    #ooooooo#   ',
    '    #########   '
  ]]
]
const inks=[['Cobalt','#2544ff'],['Lime','#b5e846'],['Pink','#ff65aa']]
const keys=[
  ['left','Previous artwork','◀'],['up','Previous ink','▲'],
  ['right','Next artwork','▶'],['down','Next ink','▼'],
  ['ok','OK, send to postcard','OK'],['back','Back to editing','Back']
]
const defaultText='Hello from Chennai!'
const still=()=>document.documentElement.classList.contains('still')

function drawPixels(ctx,rows,outline,fill,unit){
  rows.forEach((line,y)=>{
    for(let x=0;x<line.length;x++){
      if(line[x]===' ')continue
      ctx.fillStyle=line[x]==='#'?outline:fill
      ctx.fillRect(x*unit,y*unit,unit,unit)
    }
  })
}

function printCard(canvas,rows,color,message){
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fffefa'
  ctx.fillRect(0,0,800,1120)
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.arc(400,515,293,0,Math.PI*2)
  ctx.fill()
  ctx.fillStyle='#141414'
  ctx.textAlign='center'
  ctx.save()
  for(let i=0;i<2;i++){
    ctx.font='bold 95px sans-serif'
    ctx.fillText('A',80,112)
    ctx.fill(new Path2D('M80 129C72 145 51 150 51 166Q53 187 76 174L69 190H91L84 174Q107 187 109 166C109 150 88 145 80 129Z'))
    ctx.translate(800,1120)
    ctx.rotate(Math.PI)
  }
  ctx.restore()
  ctx.font='bold 29px JetBrains,monospace'
  ctx.fillText('FLIPX  /  ZERO',400,128)
  ctx.fillText('ABISHEK C   ·   CHENNAI',400,1028)
  ctx.font='bold 52px JetBrains,monospace'
  ctx.fillText(message,400,908,675)
  ctx.save()
  ctx.translate(192,320)
  drawPixels(ctx,rows,'#141414','#fff',26)
  ctx.restore()
  ctx.fillStyle=color
  for(const [x,y] of [[655,221],[103,704],[703,665],[172,245]]){
    ctx.fillRect(x-25,y-6,50,12)
    ctx.fillRect(x-6,y-25,12,50)
  }
}

export function initPostcard(lab){
  lab.setAttribute('aria-labelledby','post-title')
  lab.innerHTML=`
    <div class="post-copy">
      <h3 id="post-title">FlipX <em>Postcard.</em></h3>
      <p>My FlipX Zero fits 20 characters on one OLED line. Turn yours into a pocket-sized Ace.</p>
      <label for="post-note">Your message <small></small></label>
      <input id="post-note" maxlength="20" autocomplete="off" spellcheck="false" aria-describedby="post-note-hint">
      <p id="post-note-hint">Use the pad to change the art and ink. Press OK to make your card.</p>
      <div class="post-actions">
        <button class="post-save blue" hidden>Save PNG ↓</button>
        <button class="post-reset">Reset</button>
        <button class="post-case">Explore FlipX ↗</button>
      </div>
    </div>
    <div class="post-stage">
      <div class="post-device" role="group" aria-label="Simulated FlipX Zero">
        <div class="post-brand">FlipX <b>Zero</b><i></i></div>
        <div class="post-oled">
          <canvas class="post-icon" width="64" height="60" aria-hidden="true"></canvas>
          <span></span>
        </div>
        <div class="post-keys">${keys.map(([id,label,caption])=>`
          <button data-key="${id}" aria-label="${label}" title="${label}">${caption}</button>`).join('')}
        </div>
        <div class="post-info" role="status"></div>
      </div>
      <div class="post-print">
        <canvas class="post-card" width="800" height="1120" role="img"></canvas>
        <button class="post-edit pill">Edit</button>
      </div>
    </div>`
  const get=s=>lab.querySelector(s)
  const input=get('input'),card=get('.post-card'),save=get('.post-save')
  const screen=get('.post-icon').getContext('2d'),info=get('.post-info')
  const compact=matchMedia('(max-width: 580px)')
  let art=0,ink=0,timer
  function refresh(){
    const [name,rows]=artwork[art],[shade,color]=inks[ink]
    const message=input.value
    get('small').textContent=message.length+' / 20'
    get('.post-oled span').textContent=message
    screen.clearRect(0,0,64,60)
    drawPixels(screen,rows,'#fff',art===0?'#999':ink===0?'#789aff':color,4)
    info.textContent=name+' · '+shade
    card.setAttribute('aria-label',`${shade} Ace postcard with ${name}. ${message}`)
    printCard(card,rows,color,message)
  }
  function edit(){
    clearTimeout(timer)
    lab.dataset.state='edit'
    save.hidden=true
    input.setCustomValidity('')
    refresh()
  }
  function finish(){
    clearTimeout(timer)
    lab.dataset.state='ready'
    save.hidden=false
    info.textContent='Card ready'
    if(compact.matches&&get('.post-device').contains(document.activeElement))save.focus()
  }
  function send(){
    if(!input.value.trim()){
      input.setCustomValidity('Enter a message first.')
      input.reportValidity()
      return
    }
    if(lab.dataset.state==='sending')return
    if(still())return finish()
    lab.dataset.state='sending'
    info.textContent='Sending…'
    timer=setTimeout(finish,700)
  }
  function press(key){
    if(key==='ok')return send()
    if(key==='left'||key==='right')art=(art+(key==='left'?-1:1)+artwork.length)%artwork.length
    if(key==='up'||key==='down')ink=(ink+(key==='up'?-1:1)+inks.length)%inks.length
    edit()
    if(key==='back')input.focus()
  }
  lab.querySelectorAll('[data-key]').forEach(button=>{
    button.onclick=()=>press(button.dataset.key)
  })
  get('.post-device').onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    const key={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Escape:'back'}[e.key]
    if(!key)return
    e.preventDefault()
    press(key)
  }
  input.oninput=e=>{
    if(e?.isComposing)return
    const raw=input.value
    const start=input.selectionStart??raw.length
    const clean=raw.replace(/[^ -~]/g,'').slice(0,20)
    const filtered=clean!==raw
    if(filtered){
      const nextPos=Math.min(clean.length,raw.slice(0,start).replace(/[^ -~]/g,'').length)
      input.value=clean
      input.setSelectionRange(nextPos,nextPos)
    }
    edit()
    if(filtered)info.textContent='ASCII only'
  }
  input.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing)send()
  }
  save.onclick=()=>{
    try{
      const link=document.createElement('a')
      link.href=card.toDataURL('image/png')
      link.download='flipx-postcard.png'
      link.click()
    }catch(err){
      console.warn('Could not export postcard PNG:',err?.name||err)
      info.textContent='PNG export failed'
    }
  }
  get('.post-edit').onclick=()=>press('back')
  get('.post-case').onclick=()=>window.openProject('flipx')
  function reset(){
    art=ink=0
    input.value=defaultText
    edit()
  }
  get('.post-reset').onclick=reset
  reset()
  document.fonts.ready.then(refresh)
  window.addEventListener('motionchange',()=>{
    if(still()&&lab.dataset.state==='sending')finish()
  })
}
