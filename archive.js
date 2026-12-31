const catalog=[
["Phishing_Link_Scanner","Phishing link scanner","Security","Python · CustomTkinter","Review URL checks and reputation data in a desktop interface."],
["Data_Cleaning_and_Preprocessing","Netflix data cleaning","Data","Python · pandas","Prepare 8,807 movie and TV records for analysis."],
["Data-Visualization-and-Storytelling","Superstore analytics","Data","Power BI","Compare sales, profit and returns in an interactive dashboard."],
["Supermarket_Sales_Dashboard","Supermarket sales","Data","Power BI","Compare sales and profit across product categories over time."],
["SQL_for_Data_Analysis","SQL data analysis","Data","SQL","Query customer and order records from an e-commerce dataset."],
["Exploratory_Data_Analysis_EDA","Titanic passenger data","Data","Python","Investigate passenger data through charts and summary statistics."],
["Sales_Trend_Analysis_Using_Aggregations","Monthly sales trends","Data","SQL","Compare revenue and order volume month by month."],
["Sales_Summary_from_SQLite_DB_using_Python","SQLite sales report","Data","Python · SQLite","Query sales records and plot revenue and quantity."],
["Malware_Detection","Malware detection","Security","Python","Analyze potentially malicious Windows executables in a sandbox."],
["E-Commerce_Website","Online storefront","Web","HTML · CSS · JavaScript","Browse products and keep a shopping cart across page refreshes."],
["Scan-Your-Local-Network-for-Open-Ports","Network exposure review","Security","Network security","Document exposed services on a local network and their security implications."],
["Phishing-Email-Analysis","Phishing email analysis","Security","Email security","Examine a suspicious email for signs of impersonation."]
].map(([repo,title,category,tech,description],i)=>({url:'https://github.com/abishek-c24/'+repo,title,category,tech,description,number:String(i+1).padStart(2,'0')}))

// Symbols are drawn on the same 48-unit plate as the small skill medallions.
const plates=[
 'M27 8H6V37H27M6 15H26M37 32L44 39M39 24A10 10 0 1 1 19 24A10 10 0 1 1 39 24M24 24L28 28L35 20',
 'M4 9H44V39H4ZM10 9V39M38 9V39M5 15H10M5 22H10M5 30H10M38 15H44M38 22H44M38 30H44M20 17L30 24L20 31Z',
 'M5 5H43V43H5ZM5 16H43M22 16V43M10 37V29H16V37ZM26 32L32 24L36 27L40 20',
 'M3 9H9L14 31H37L44 15H11M17 36A3 3 0 1 0 17 42A3 3 0 1 0 17 36M35 36A3 3 0 1 0 35 42A3 3 0 1 0 35 36M21 16V30M32 16V30M13 23H41',
 'M6 11A18 6 0 1 0 42 11A18 6 0 1 0 6 11V37A18 6 0 0 0 42 37V11M6 24A18 6 0 0 0 42 24',
 'M4 25L24 18L44 25L36 37H12ZM11 22V13H37V22M16 13V6H21V13M27 13V6H32V13M24 18V33M4 40Q9 36 14 40T24 40T34 40T44 40',
 'M5 7V41H44M10 32L19 21L27 26L41 10M31 10H41V20',
 'M6 5H42V43H6ZM12 35V25H17V35ZM22 35V13H27V35ZM32 35V20H37V35Z',
 'M24 4L41 10V24Q40 36 24 44Q8 36 7 24V10ZM17 16L31 30M17 30L31 16',
 'M4 18L10 6H38L44 18Q39 25 34 18Q29 25 24 18Q19 25 14 18Q9 25 4 18ZM8 21V41H40V21M19 41V28H29V41',
 'M18 4H30V16H18ZM24 16V24M10 31V24H38V31M4 31H16V43H4ZM32 31H44V43H32Z',
 'M4 11H44V38H4ZM4 11L24 26L44 11M4 38L18 22M44 38L30 22'
]
function engraving(number){
  return '<svg viewBox="0 0 64 64" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="31" stroke-dasharray="1 3"/><path pathLength="1" transform="translate(8 8)" d="'+plates[number-1]+'"/></svg>'
}

export function initArchive(){
 const section=document.querySelector('#archive')
 const star='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l3 6.3 7 .9-5.1 4.9 1.3 6.9-6.2-3.4-6.2 3.4 1.3-6.9L2 9.7l7-.9Z"/></svg>'
 section.insertAdjacentHTML('beforeend',`<div class="archive-index">
   <div class="archive-controls">
     <h2>GitHub <em>archive.</em></h2>
     <div class="repo-tools">
       <label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L21 21"/></svg>
         <input type="search" placeholder="Search repositories" aria-label="Search repositories"></label>
       <button class="saved" aria-pressed="false">${star} Saved <span></span></button>
     </div>
     <div class="filters" role="group" aria-label="Filter repositories">
       ${['All','Data','Security','Web'].map(s=>`<button data-filter="${s}">${s} <sup></sup></button>`).join('')}
     </div>
   </div>
   <div class="archive-results">
     <div class="archive-summary">
       <span class="archive-count"></span>
       <div class="drawer-pages" role="group" aria-label="Repository pages"></div>
     </div>
     <div class="empty-results" hidden><p></p><button>Clear filters</button></div>
     <ol aria-label="Repository index"></ol>
     <span class="repo-live" role="status"></span>
   </div>
 </div>`)
 const list=section.querySelector('ol')
 const rail=section.querySelector('.filters')
 const filters=[...rail.querySelectorAll('button')]
 const pages=section.querySelector('.drawer-pages')
 const summary=section.querySelector('.archive-count')
 const live=section.querySelector('.repo-live')
 const size=4
 const query=section.querySelector('input[type=search]')
 const saved=section.querySelector('.saved')
 const empty=section.querySelector('.empty-results')
 const storageKey='portfolio.saved'
 const favorites=new Set()
 try{
   const raw=localStorage.getItem(storageKey)
   if(raw&&raw.length<=4096){
     const stored=JSON.parse(raw)
     if(Array.isArray(stored)){
       const allowed=new Set(stored)
       for(const item of catalog)if(allowed.has(item.url))favorites.add(item.url)
     }
   }
 }catch(err){
   if(err instanceof SyntaxError){
     console.warn('Clearing corrupted archive bookmarks:',err.message)
     try{localStorage.removeItem(storageKey)}catch{/* Storage unavailable */}
   }
 }
 function updateCount(){saved.querySelector('span').textContent=favorites.size}
 updateCount()
 let projects,page,current=filters[0],onlySaved=false

 function positionFilter(){
   rail.style.setProperty('--x',current.offsetLeft+'px')
   rail.style.setProperty('--width',current.offsetWidth+'px')
 }
 new ResizeObserver(positionFilter).observe(rail)

 function toggleSaved(item,mark,index){
   const added=!favorites.has(item.url)
   if(added)favorites.add(item.url)
   else favorites.delete(item.url)
   try{localStorage.setItem(storageKey,JSON.stringify([...favorites]))}catch(err){console.warn('Archive bookmarks kept in memory:',err?.name||err)}
   updateCount()
   if(onlySaved){
     filter(current,index)
     const next=list.querySelector('[aria-expanded=true]+.repo-preview .bookmark')
     ;(next||saved).focus({preventScroll:true})
   }else{
     mark.setAttribute('aria-pressed',added)
     mark.querySelector('span').textContent=added?'Saved':'Save'
     mark.closest('li').classList.toggle('is-saved',added)
   }
   live.textContent=item.title+(added?' saved.':' removed from saved repositories.')
 }
 function showPage(next){
   list.style.setProperty('--travel',page===-1?'0,9px':next>page?'22px,0':'-22px,0')
   page=next
   const first=page*size
   const items=projects.slice(first,first+size)
   summary.textContent=projects.length>size
     ? `${first+1}–${first+items.length} of ${projects.length} repositories`
     : projects.length+(projects.length===1?' repository':' repositories')
   Array.from(pages.children).forEach((el,i)=>el.setAttribute('aria-pressed',i===page))
   list.innerHTML=items.map((p,i)=>{
     const pinned=favorites.has(p.url)
     return `
     <li style="--order:${i}" class="${pinned?'is-saved':''}">
       <button aria-expanded="false" aria-controls="repo-${p.number}">
         <span class="repo-number">${p.number}</span>
         <span class="repo-label">${p.title}</span>
         ${star}<span class="drawer-toggle" aria-hidden="true"></span>
       </button>
       <div id="repo-${p.number}" class="repo-preview" inert><div>
         ${engraving(p.number)}
         <div class="drawer-copy"><small>${p.tech}</small><p>${p.description}</p>
           <div class="drawer-actions">
             <a href="${p.url}" target="_blank" rel="noopener noreferrer" aria-label="View repository ↗ · ${p.title} on GitHub">View repository ↗</a>
             <button class="bookmark" aria-pressed="${pinned}">${star}<span>${pinned?'Saved':'Save'}</span></button>
           </div>
         </div>
       </div></div>
     </li>`
   }).join('')
   list.querySelectorAll('[aria-expanded]').forEach((button,i)=>{
     const mark=button.nextElementSibling.querySelector('.bookmark')
     mark.onclick=()=>toggleSaved(items[i],mark,first+i)
     button.onclick=()=>{
       if(button.getAttribute('aria-expanded')==='true'){
         button.setAttribute('aria-expanded','false')
         button.nextElementSibling.inert=true
       }else select(first+i)
     }
   })
 }
 function select(index){
   const p=projects[index]
   if(!p)return
   const next=Math.floor(index/size)
   const changed=page!==next
   if(changed)showPage(next)
   list.querySelectorAll('[aria-expanded]').forEach((el,i)=>{
     const selected=index%size===i
     el.setAttribute('aria-expanded',selected)
     el.nextElementSibling.inert=!selected
   })
   live.textContent=(changed?summary.textContent+'. ':'')+p.title+'. '+p.description
   section.dispatchEvent(new CustomEvent('selection',{detail:{index,projects}}))
 }
 function filter(button,index=0){
   current=button
   const term=query.value.trim().toLowerCase()
   const matches=catalog.filter(p=>(!onlySaved||favorites.has(p.url))
     &&[p.tech,p.description,p.title,p.category].join(' ').toLowerCase().includes(term))
   const category=b=>b.dataset.filter==='All'?matches:matches.filter(p=>p.category===b.dataset.filter)
   projects=category(button)
   filters.forEach(b=>{
     b.setAttribute('aria-pressed',button===b)
     b.querySelector('sup').textContent=category(b).length
   })
   positionFilter()
   empty.hidden=!!projects.length
   list.hidden=!projects.length
   pages.innerHTML=Array.from({length:Math.ceil(projects.length/size)},(_,i)=>
     `<button aria-label="Repository page ${i+1}">${i+1}</button>`).join('')
   pages.hidden=pages.children.length<2
   Array.from(pages.children).forEach((b,i)=>b.onclick=()=>select(i*size))
   page=-1
   if(projects.length)select(Math.min(index,projects.length-1))
   else{
     list.replaceChildren()
     summary.textContent='0 repositories'
     const message=onlySaved&&!favorites.size?'Save a repository to find it here.':'No matches. Try another search or category.'
     empty.querySelector('p').textContent=live.textContent=message
   }
 }
 query.oninput=()=>filter(current)
 saved.onclick=()=>{
   onlySaved=!onlySaved
   saved.setAttribute('aria-pressed',onlySaved)
   filter(current)
 }
 empty.querySelector('button').onclick=()=>{
   query.value=''
   onlySaved=false
   saved.setAttribute('aria-pressed','false')
   filter(filters[0])
   query.focus()
 }
 for(const group of [rail,pages])group.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return
   const buttons=[...group.querySelectorAll('button')]
   const i=buttons.indexOf(e.target)
   if(i<0||!buttons.length)return
   const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:buttons.length-1}[e.key]
   if(typeof next!=='number')return
   e.preventDefault()
   const button=buttons[(next+buttons.length)%buttons.length]
   button.focus()
   button.click()
 })
 list.addEventListener('keydown',e=>{
   const active=e.target.closest('li')
   if(!active)return
   if(e.key==='Escape'){
     const header=active.querySelector('[aria-expanded=true]')
     if(header){header.focus();header.click()}
     return
   }
   if(!e.target.matches('li > button')||e.altKey||e.ctrlKey||e.metaKey)return
   const i=page*size+Array.from(list.children).indexOf(active)
   const target={ArrowUp:i-1,ArrowDown:i+1,Home:0,End:projects.length-1}[e.key]
   if(typeof target!=='number'||!projects[target])return
   e.preventDefault()
   select(target)
   list.children[target%size].querySelector('button').focus()
 })
 window.addEventListener('motionchange',()=>{
   if(document.documentElement.classList.contains('still'))section.getAnimations({subtree:true}).forEach(a=>a.cancel())
 })
 section.addEventListener('choose',e=>select(e.detail))
 filters.forEach(b=>b.onclick=()=>filter(b))
 filter(filters[0])
}
