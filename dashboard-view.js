export const stages=[
  ['Collect','What does a shopkeeper need to know after a sale?','M3 6h18v13H3zM3 10h18M7 15h4'],
  ['Organize','I grouped approvals, orders and stock alerts in one place.','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
  ['Split','Follow each share from the till to a trading partner.','M3 12h4c5 0 4-7 9-7h5m-3-3 3 3-3 3M7 12c5 0 4 7 9 7h5m-3-3 3 3-3 3'],
  ['Track','Trace daily collections, payments and outstanding bills.','M3 6h12v12H8m-4 0H2V6m13 4h4l3 4v4h-2M6 16a2 2 0 1 0 .01 0M18 16a2 2 0 1 0 .01 0'],
  ['Review','Scroll inside the dashboard or expand it to explore.','M4 20V11h3v9zM11 20V4h3v16zM18 20V8h3v12z']
]
export const alerts=[
  ['Who approves a new split?', 'New split shares to approve','All three partners must accept the proposed shares before they take effect.','M10 14a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 4a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2'],
  ['Has my order shipped?', 'PO-DFM-00023 is on its way','Kaveri Distributors dispatched 102 units. Confirm the order when it arrives.',stages[3][2]],
  ['What do I owe in cash?', '₹1,012.70 in cash shares due','The shop collected cash. These shares are still due to trading partners.','M2 5h20v14H2zM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M5 12h.1m13.8 0h.1'],
  ['What needs restocking?', '2 products running low','Brightwell Dishwash Gel and Brightwell Hand Wash are both running low.','M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5']
]
export const shares=[
  ['Manufacturers',71668.49,'#f0822c'],
  ['Super stockist',1121.42,'#45b4f5'],
  ['Distributor',7044.39,'#8973ec'],
  ['Kept by you',69021.70,'#17ad8d']
]
export const total=148856
export const money=n=>'₹'+n.toLocaleString('en-IN')
export const icon=path=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
export const logo=`<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke-width="3.6" stroke-linecap="round"><path stroke="white" d="M4 20H12C20 20 19 9 27 9H35M12 20C20 20 19 31 27 31H35"/><path stroke="#ff9854" d="M31 5L35 9 31 13"/><path stroke="#27ddb4" d="M31 27L35 31 31 35"/></svg>`

export const live='https://dopayment.up.railway.app/app/login'
export const exact=n=>'₹'+n.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})
const kept=shares[3][1], shared=total-kept
const qr='M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 21v-7h7m-3 4v3h3'
const box='M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 5l9 5'
const receipt='M5 2v20l4-2 3 2 3-2 4 2V2zM9 7h6M9 11h6M9 15h3'
const arrow='M9 6l6 6-6 6'
const paths=[
  stages[1][2],qr,receipt,stages[2][2],box,'M5 2h10l5 5v15H5zM14 2v6h6M9 12h6M9 16h4',
  'M12 3a9 9 0 1 0 .01 0M12 7v5l4 2',alerts[3][3],
  'M12 2a3 3 0 1 0 .01 0M5 16a3 3 0 1 0 .01 0M19 16a3 3 0 1 0 .01 0M6 16l5-8m2 0 5 8M8 19h8',
  alerts[0][3],'M12 2l9 4c0 9-3 13-9 16-6-3-9-7-9-16zM8 12l3 3 5-6',
  'M2 12h5l3-9 4 18 3-9h5','M12 3a9 9 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0M12 1v3m0 16v3M1 12h3m16 0h3'
]
export const nav=['Home','Collect payment','Payments','Shares sent','Orders','Invoices','Dues','Stock','Partners','Agreements','Data sharing','Activity','Settings']
export const descriptions=[
  'Return to the retailer overview','Preview a UPI or cash sale','Inspect the latest receipts','See how each sale is divided','Track the incoming shipment',
  'Check supplier balances','Review unpaid cash shares','Check low inventory','Review trading partners','Review a proposed split',
  'Partners see sales of their products. Customer details stay private.','Inspect daily collections','Manage dashboard appearance'
]
export const actions={
  'Place order':['Restock from Kaveri Distributors','Brightwell Dishwash Gel · 24 units','Brightwell Hand Wash · 12 units','Suggested quantities for the two low-stock items.'],
  'Collect payment':['Sample basket · ₹240.00','2 × Brightwell Hand Wash · ₹120.00 each','UPI splits the payment immediately. For cash, the shop sends partner shares later.'],
  'Partners':['Brightwell · Manufacturer','Kaveri Distributors · Distributor','Review the split chart for the monthly breakdown.'],
  'Data sharing':[descriptions[10],'Only aggregate product sales are shared.']
}
export const kpis=[
  ['Collected',total,126000,'856 payments in 30 days','UPI and cash received at the counter'],
  ['Sent to partners',shared,68000,'Shares paid as you sold','Manufacturer, stockist and distributor shares'],
  ['Stayed with you',kept,58000,'Retailer’s share','Collections after partner shares'],
  ['Cash shares to remit',1012.7,null,'Cash owed to partners','Cash is still at the till. These shares are due by UPI.']
]
export const payments=[
  ['UPI',240,'2 min'],['Cash',178,'14 min'],['UPI',356,'21 min'],['UPI',118,'35 min'],['Cash',432,'48 min'],['UPI',185,'1 hr']
]
export const invoices=[
  ['Brightwell',8400,6552,5],['Evergrain',12200,7198,9],['Greenfield',9600,3072,14]
]
const outstanding=invoices.reduce((sum,[,bill,paid])=>sum+bill-paid,0)
export const products=[
  ['Brightwell Hand Wash',182,21840],['Evergrain Rice',94,17484],['Greenfield Tea',138,12420],
  ['Brightwell Dishwash Gel',122,10980],['Evergrain Flour',98,8820],['Greenfield Coffee',76,7904]
]
const amounts=[3800,5650,4620,3350,5890,6280,4800,3180,5090,4900,4730,5800,6510,4120,3620,5430,5040,6260,3700,5960,5340,4170,5810,5240,4420,6060,5830,3840,4710]
amounts.push(total-amounts.reduce((a,b)=>a+b))
const sharedPaise=Math.round(shared*100)
let allocatedPaise=0
export const days=amounts.map((value,i)=>{
  const upi=Math.round(value*[.68,.77,.64,.74,.72][i%5])
  const sharePaise=i===29?sharedPaise-allocatedPaise:Math.round(value*sharedPaise/total)
  allocatedPaise+=sharePaise
  return {label:(i+1)+' Dec',value,upi,cash:value-upi,share:sharePaise/100}
})
const roundedShares=(()=>{
  const floored=shares.map(([,n])=>Math.floor(n))
  let remainder=total-floored.reduce((a,b)=>a+b,0)
  const order=shares.map(([,n],i)=>[n-floored[i],i]).sort((a,b)=>b[0]-a[0])
  for(let k=0;k<remainder;k++)floored[order[k][1]]++
  return floored
})()
const upiShare=Math.round(days.reduce((sum,d)=>sum+d.upi,0)*100/total)

function chart(){
  let top=12
  const paths=shares.map(([,amount,color],i)=>{
    const a=top,b=a+amount/total*140,c=[1,75,82,96][i],d=c+b-a
    top=b
    return `<linearGradient id="dp-fill-${i}"><stop stop-color="#5099ee"/><stop offset="1" stop-color="${color}"/></linearGradient>
      <g data-stream="${i}"><path d="M5 ${a}C128 ${a} 170 ${c} 296 ${c}V${d}C170 ${d} 128 ${b} 5 ${b}Z" fill="url(#dp-fill-${i})" opacity=".73"/>
      <rect x="294" y="${c}" width="6" height="${d-c}" rx="1" fill="${color}"/></g>`
  }).join('')
  return `<svg aria-hidden="true" class="dp-flow" viewBox="0 0 300 164" preserveAspectRatio="none">${paths}<rect x="0" y="12" width="6" height="140" rx="2" fill="#3189f0"/></svg>
    <div class="dp-legend">${shares.map(([label,,color],i)=>`<button data-stream="${i}" style="--dot:${color}" aria-pressed="false"><span>${label}</span><b>${money(roundedShares[i])}</b></button>`).join('')}</div>`
}

function panels(){
  return `<div class="dp-kpis dp-card">${kpis.map(([label,value,prev,hint,detail],i)=>`
    <button data-kpi="${i}" data-tip="${detail}${prev?' · Previous 30 days '+exact(prev):''}">
      ${label}<b data-figure="${value}">${exact(value)}</b><small>${prev?`<b>↑ ${((value/prev-1)*100).toFixed(1)}%</b> `:''}${hint}</small>
    </button>`).join('')}</div>
    <div class="dp-pair">
      <div class="dp-card dp-daily">
        <div class="dp-title"><strong>Collections by day</strong><button data-go="Payments">All payments</button></div>
        <small>UPI and cash, last 30 days</small>
        <div class="dp-plot">
          <div class="dp-axis"><span>₹8k</span><span>₹6k</span><span>₹4k</span><span>₹2k</span><span>0</span></div>
          <div class="dp-bars" role="group" aria-label="Daily collections, use arrow keys to explore">${days.map(({label,value,upi,cash,share},i)=>`
            <button data-day="${i}" tabindex="${i===29?0:-1}" aria-label="${label}, ${money(value)}, UPI ${money(upi)}, cash ${money(cash)}, shared ${exact(share)}" style="--day:${i}">
              <span style="height:${value/80}%"><i style="height:${upi/value*100}%"></i></span>
            </button>`).join('')}</div>
        </div>
        <div class="dp-dates"><span>1 Dec</span><span>8 Dec</span><span>15 Dec</span><span>22 Dec</span><span>30 Dec</span></div>
        <div class="dp-keys"><i></i>UPI <i></i>Cash</div>
      </div>
      <div class="dp-card dp-payments">
        <div class="dp-title"><strong>Latest payments</strong><button data-go="All payments">See all</button></div>
        ${payments.map(([method,value,age],i)=>`<button class="dp-row" data-payment="${i}">
          <i>${icon(method==='UPI'?qr:alerts[2][3])}</i><span>PAY-DFM-00${856-i}<small>${method} · ${age} ago</small></span><b>${exact(value)}</b>${icon(arrow)}
        </button>`).join('')}
      </div>
    </div>
    <div class="dp-pair dp-bottom">
      <div class="dp-card dp-bills">
        <div class="dp-title"><strong>Bills from your supplier</strong><button data-go="Invoices">Invoices</button></div>
        <small>${money(outstanding)} open across ${invoices.length} invoices</small>
        ${invoices.map(([name,bill,paid,due],i)=>`<button class="dp-row" data-bill="${i}" data-tip="${exact(paid)} paid of ${exact(bill)}">
          <span>INV-KD-000${47+i}<small>${name} goods · due ${due} Jan</small><i class="dp-meter"><i style="width:${paid/bill*100}%"></i></i></span>
          <span>${exact(bill-paid)}<small>${Math.round(100*paid/bill)}% settled</small></span>
        </button>`).join('')}
      </div>
      <div class="dp-card dp-products">
        <div class="dp-title"><strong>Best sellers</strong></div><small>Units sold in 30 days, by value</small>
        ${products.map(([name,units,value],i)=>`<button class="dp-row" data-product="${i}" data-tip="${units} units · ${exact(value/units)} each">
          <i style="width:${value/products[0][2]*100}%"></i><span>${name} <small>${units} units</small></span><b>${money(value)}</b>
        </button>`).join('')}
      </div>
    </div>`
}


export const closeIcon=icon('M6 6l12 12M18 6L6 18')
const groups={1:'Money',4:'Trade',8:'Network',11:'Business'}
const control=(name,label,graphic)=>`<button class="dp-${name}" aria-label="${label}" data-tip="${label}">${graphic}</button>`
const business=`<button class="dp-business" data-menu="Business" aria-expanded="false" aria-label="Daily Fresh Mart, business selector">
  <b>DF</b><span>Daily Fresh Mart<small>Retailer</small></span>${icon('M6 9l6 6 6-6')}</button>`
function rail(){
  return `<div class="dp-rail dp-card">
    <div class="dp-brand"><i>${logo}</i><strong>Dopayment</strong>${control('collapse','Collapse navigation',icon('M15 6l-6 6 6 6'))}</div>
    ${business}
    <div class="dp-nav"><i></i>${nav.map((name,i)=>`${groups[i]?`<small>${groups[i]}</small>`:''}
      <button data-go="${name}" aria-label="${name}" data-tip="${name} · ${descriptions[i]}">${icon(paths[i])}<span>${name}</span>${[4,9].includes(i)?'<b>1</b>':''}</button>`).join('')}
    </div>
    <a href="${live}" target="_blank" rel="noopener noreferrer">${icon('M14 3h7v7m0-7L10 14M9 4H4v16h16v-5')}<span>Open live demo</span></a>
  </div>`
}
export function screen(){
  return `<div class="dp-screen" data-theme="light">
    <div class="dp-chrome">
      <i aria-hidden="true"></i><span>${icon('M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3')} dopayment.up.railway.app</span>
      <button class="dp-expand" aria-label="Expand dashboard">${icon('M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6')}<span>Expand</span></button>
    </div>
    ${rail()}
    <div class="dp-top">
      ${control('menu','Open navigation',icon('M3 6h18M3 12h18M3 18h18'))}
      <span>Daily Fresh Mart</span><small>Demo</small>
      <div class="dp-tools">
        <button data-menu="Search" aria-label="Search dashboard" aria-expanded="false">${icon('M10 3a7 7 0 1 0 .01 0M15 15l6 6')}<span>Search or jump to</span><kbd>Ctrl K</kbd></button>
        <button data-menu="Notifications" aria-expanded="false" aria-label="Notifications, 4 alerts" data-tip="Notifications">${icon('M4 18c5-7-1-13 8-14 9 1 3 7 8 14zM10 21h4M12 2v2')}<b>4</b></button>
        <button class="dp-theme" role="switch" aria-label="Dark mode" aria-checked="false" data-tip="Switch appearance">
          ${icon('M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4')}
          ${icon('M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z')}
        </button>
        <button data-menu="Profile" aria-expanded="false" aria-label="Profile menu" data-tip="Priya · Retailer">PR</button>
      </div>
    </div>
    <div class="dp-main" tabindex="0" role="region" aria-label="Retailer overview">
      <div class="dp-greet"><div><small>Wed, 30 Dec 2026 · Daily Fresh Mart</small><strong>Good evening, Priya</strong></div>
        <button data-go="Place order">${icon(box)}Place order</button><button data-go="Collect payment">${icon(qr)}Collect payment</button>
      </div>
      <div class="dp-alerts">${alerts.map(([question,title,detail,path],i)=>`
        <button class="dp-card" data-alert="${i}" aria-expanded="false" style="--tilt:${[-4,3,3,-4][i]}deg;--shift:${[-7,6,-3,7][i]}%">
          <i>${icon(path)}</i><span>${title}<small>${detail}</small></span>${icon(arrow)}
        </button>`).join('')}
      </div>
      <div class="dp-summary dp-card">
        <div class="dp-volume">Collected in the last 30 days<strong>${money(total)}</strong>856 payments in 30 days
          <span>Today <b>${money(days.at(-1).value)}</b> from 27 payments</span><span>UPI <b>${upiShare}%</b> of the month</span></div>
        <div class="dp-split"><strong>Where it went, automatically</strong>${chart()}</div>
        <div class="dp-info" aria-live="polite"></div>
      </div>
      ${panels()}
    </div>
    <div class="dp-questions" aria-hidden="true">${alerts.map(([question,,,path],i)=>`<div class="dp-card" style="--angle:${[-6,4,4,-4][i]}deg"><i>${icon(path)}</i>${question}</div>`).join('')}</div>
    <div class="dp-detail" role="region" aria-label="Dashboard details" hidden></div>
    <div class="dp-tip" aria-hidden="true" hidden></div>
  </div>`
}
