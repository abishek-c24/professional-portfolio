import {projects} from './work'

const symbols={
  search:'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
  cross:'M6 6l12 12M18 6 6 18',
  about:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 21v-2q0-5 7-5t7 5v2',
  process:'M4 4h6v6H4zM14 14h6v6h-6zM10 7h7v7M7 10v7h7',
  skills:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
  work:'M3 6h7l2 3h9v10H3z',
  archive:'M4 7l4-3h8l4 3v12H4zM4 8h16M9 12h6',
  experience:'M3 7h18v13H3zM8 7V4h8v3M3 12q9 4 18 0M12 12v3',
  education:'M2 10l10-6 10 6-10 5zM6 13v5q6 4 12 0v-5M22 10v7',
  leadership:'M5 21V3q4-2 8 0t7 0v10q-4 2-7 0t-8 0',
  achievements:'M17 9a5 5 0 1 1-10 0 5 5 0 1 1 10 0M8 13l-2 8 6-3 6 3-2-8',
  workshops:'M3 4h18v13H3zM12 17v4M8 21h8M7 13l4-4 3 3 4-5',
  contact:'M2 5h20v14H2zM2 6l10 8L22 6',
  lab:'M2 5h20v14H2zM2 6l10 8L22 6',
  project:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  enter:'M20 5v10H4m5-5-5 5 5 5'
}
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${symbols[name]}"/></svg>`

export function quickFind(){
  const nav=document.querySelector('#mainnav')
  const trigger=document.createElement('button')
  trigger.className='quick-trigger'
  trigger.setAttribute('aria-label','Search portfolio')
  trigger.setAttribute('aria-haspopup','dialog')
  trigger.setAttribute('aria-keyshortcuts','Control+k Meta+k')
  trigger.title='Search portfolio (Ctrl / ⌘ K)'
  trigger.innerHTML=icon('search')
  nav.append(trigger)
  const dialog=document.createElement('dialog')
  dialog.className='quick'
  dialog.setAttribute('aria-label','Find a section or project')
  dialog.innerHTML=`
    <button class="perch" aria-label="Pick a random project">
      <img alt="" src="assets/headset.svg" draggable="false"><span aria-hidden="true">Pick a project</span>
    </button>
    <header>${icon('search')}
      <input type="search" role="combobox" aria-controls="matches" aria-autocomplete="list" aria-expanded="true" aria-label="Search portfolio" placeholder="Search portfolio…" autocomplete="off" autofocus>
      <button aria-label="Close search">${icon('cross')}</button>
    </header>
    <div class="scopes" role="group" aria-label="Filter results">
      <button>All</button><button>Sections</button><button>Projects</button>
    </div>
    <div id="matches" role="listbox" aria-label="Results"></div>
    <p hidden>Try another name or category.</p>
    <footer><small role="status"></small>
      <span><kbd>↑</kbd><kbd>↓</kbd> Browse</span><span><kbd>↵</kbd> Open</span><span><kbd>Esc</kbd> Close</span>
    </footer>`
  document.body.append(dialog)
  const input=dialog.querySelector('input'),list=dialog.querySelector('#matches')
  const scopes=[...dialog.querySelectorAll('.scopes button')]
  const sections={about:'About',process:'Process · Gesture Gloves','dopayment-demo':'DoPayment dashboard',experience:'Experience',education:'Education',leadership:'Leadership',achievements:'Achievements',workshops:'Workshops',work:'Projects',archive:'GitHub archive',skills:'Technical skills',lab:'FlipX Postcard',contact:'Contact'}
  const entries=[...Object.entries(sections).map(([id,title])=>[title,'Section',id,()=>{
    location.hash=id
    document.getElementById(id)?.scrollIntoView()
  }]),
    ...projects.map(p=>[p.title,p.field,'project',()=>window.openProject(p.id)])]
  let scope=0,active,returnTo,closing=false,transition
  const still=()=>document.documentElement.classList.contains('still')
  function select(row,scroll=false){
    active?.setAttribute('aria-selected','false')
    active=row
    if(!row)return input.removeAttribute('aria-activedescendant')
    input.setAttribute('aria-activedescendant',row.id)
    row.setAttribute('aria-selected','true')
    if(scroll)row.scrollIntoView({block:'nearest'})
  }
  function filter(){
    const query=input.value.trim().toLowerCase()
    scopes.forEach((button,i)=>button.setAttribute('aria-pressed',i===scope))
    list.replaceChildren()
    for(const [title,group,name,run] of entries){
      if(scope&&scope!==(name==='project'?2:1))continue
      if(!(title+' '+group).toLowerCase().includes(query))continue
      const row=document.createElement('div')
      row.id='match-'+list.childElementCount
      row.setAttribute('role','option')
      row.setAttribute('aria-selected','false')
      row.innerHTML=icon(name==='dopayment-demo'?'process':name)+'<span></span><small></small>'+icon('enter')
      row.querySelector('span').textContent=title
      row.querySelector('small').textContent=group
      row.onpointermove=e=>{if(e.pointerType==='mouse'&&active!==row)select(row)}
      row.onclick=()=>close(run)
      list.append(row)
    }
    list.scrollTop=0
    select(list.firstElementChild)
    const count=list.childElementCount
    dialog.querySelector('p').hidden=!!count
    dialog.querySelector('[role=status]').textContent=count?count+' result'+(count===1?'':'s'):'No results'
  }
  const perch=dialog.querySelector('.perch')
  let nod
  function resetPerch(){
    nod?.cancel()
    perch.style.removeProperty('--lean')
  }
  dialog.onpointermove=e=>{
    if(still()||e.pointerType!=='mouse')return
    const box=dialog.getBoundingClientRect()
    if(!box.width)return
    const offset=(e.clientX-box.left)/box.width-.5
    perch.style.setProperty('--lean',Math.max(-1,Math.min(1,offset*2))*7+'deg')
  }
  dialog.onpointerleave=resetPerch
  perch.onclick=()=>{
    const previous=active?.textContent
    input.value=''
    scope=2
    filter()
    const choices=[...list.children].filter(row=>row.textContent!==previous)
    const pick=choices[Math.floor(Math.random()*choices.length)]||list.firstElementChild
    if(pick){
      select(pick,true)
      dialog.querySelector('[role=status]').textContent='Picked '+pick.querySelector('span').textContent
    }
    input.focus({preventScroll:true})
    if(still())return
    nod?.cancel()
    nod=perch.querySelector('img').animate([
      {transform:'none'},{transform:'translateY(-10%) rotate(-7deg)'},
      {transform:'translateY(2%) rotate(4deg)'},{transform:'none'}
    ],{duration:430,easing:'ease-out'})
  }
  function open(){
    if(document.querySelector('dialog[open]'))return
    returnTo=document.activeElement
    input.value=''
    scope=0
    filter()
    dialog.showModal()
    input.focus({preventScroll:true})
    if(!still())transition=dialog.animate([{opacity:0,transform:'translateY(-12px) scale(.985)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'})
  }
  function close(run){
    if(closing)return
    closing=true
    resetPerch()
    transition?.cancel()
    function finish(){
      dialog.close()
      closing=false
      returnTo?.focus({preventScroll:true})
      run?.()
    }
    if(still())return finish()
    transition=dialog.animate([{opacity:1},{opacity:0,transform:'translateY(6px)'}],{duration:130,easing:'ease-in'})
    transition.onfinish=finish
  }
  window.addEventListener('motionchange',()=>{if(still()){resetPerch();if(transition?.playState==='running')transition.finish()}})
  trigger.onclick=open
  document.querySelector('.mobile-find').onclick=open
  input.oninput=filter
  scopes.forEach((button,i)=>button.onclick=()=>{scope=i;filter();input.focus()})
  dialog.querySelector('header button').onclick=()=>close()
  dialog.onclose=()=>{
    closing=false
    resetPerch()
    transition?.cancel()
    transition=null
  }
  dialog.oncancel=e=>{e.preventDefault();close()}
  dialog.onclick=e=>{
    if(e.target!==dialog)return
    const box=dialog.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)close()
  }
  dialog.onkeydown=e=>{
    if(e.isComposing)return
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
    if(e.target!==input)return
    if(e.key==='Enter'){e.preventDefault();active?.click();return}
    if(!['ArrowDown','ArrowUp'].includes(e.key)||!active)return
    e.preventDefault()
    select(e.key==='ArrowDown'?active.nextElementSibling||list.firstElementChild:
      active.previousElementSibling||list.lastElementChild,true)
  }
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'){
      if(document.querySelector('dialog[open]'))return
      e.preventDefault()
      open()
    }
  })
}
