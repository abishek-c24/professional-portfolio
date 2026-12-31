import {animate,scroll,stagger} from 'motion'
import {initPostcard} from './postcard'
import {still} from './movement'

const groups=[
  ['Electronics',[
    ['PCB design','Route copper traces between components on a board.','pcb','camware'],
    ['KiCad','Draw schematics and check the physical layout in 3D.','cube','camware','3D'],
    ['Soldering','Join component leads to copper pads.','Soldering iron','camware'],
    ['Circuit design','Choose how sensors, power and control signals connect.','Breadboard','flipx'],
    ['Multimeter testing','Check voltage or continuity between two points.','Multimeter','camware'],
    ['Buck converters','Step a DC supply down to a lower voltage.','coil','camware'],
    ['SMT','Mount components directly on the board surface.','chip','camware','SMT'],
    ['Through-hole assembly','Fit leads through drilled holes before soldering.','Resistor','camware']
  ]],
  ['Embedded systems',[
    ['ESP32','Connect a sensor to a wireless controller.','ESP32','gloves'],
    ['ESP32-S3','Handle the display, controls and radio on a handheld.','chip','flipx','S3'],
    ['STM32','Run firmware on an Arm microcontroller.','STM32'],
    ['Arduino','Prototype a circuit and test a sketch on a board.','pcb','flipx'],
    ['Arduino C++','Write a setup routine and a repeating control loop.','screen','flipx','C++'],
    ['Embedded C','Control device registers and pins directly.','chip','flipx','C'],
    ['Firmware debugging','Trace device state with serial messages.','lens','flipx'],
    ['BLE','Send small updates over a low-energy wireless connection.','radio','gloves','BLE'],
    ['NFC','Read a tag at short range.','card','flipx','NFC'],
    ['Infrared','Send a command as pulses of light.','LED','flipx'],
    ['I²C','Address several devices over two shared lines.','cable','flipx','I²C'],
    ['SPI','Clock data between a controller and peripherals.','cable','flipx','SPI'],
    ['UART','Exchange serial data over transmit and receive lines.','Jumper wires','flipx'],
    ['microSD','Store files locally on removable memory.','microSD','flipx'],
    ['OLED','Render a short message on a small display.','OLED','flipx'],
    ['MPU6050','Measure acceleration and angular velocity.','Motion sensor','gloves'],
    ['Flex sensors','Turn a bend into a change in resistance.','flex','gloves']
  ]],
  ['Software development',[
    ['Python','Process records and generate reports with scripts.','screen','sqlite','py'],
    ['C','Work directly with memory and binary data.','chip','riscv','C'],
    ['JavaScript','Update a shopping cart as items change.','web','shop','JS'],
    ['Git','Track changes and compare revisions.','fork','archive'],
    ['GitHub','Share source code and project notes.','folder','archive','git'],
    ['Debugging','Isolate the step where actual and expected results diverge.','lens','riscv'],
    ['CustomTkinter','Build desktop forms and display results in Python.','web','scanner','Tk']
  ]],
  ['Web development',[
    ['HTML','Give headings, links and forms a meaningful structure.','file','shop','&lt;/&gt;'],
    ['CSS','Adapt layouts and typography to different screens.','web','shop','CSS'],
    ['React','Build reusable components for an interactive interface.','atom','dopayment'],
    ['Node.js','Run JavaScript outside the browser.','screen','dopayment','JS'],
    ['Django','Build data-driven pages with Python templates.','folder','dopayment','dj'],
    ['Three.js','Light and render interactive 3D objects in the browser.','cube','home'],
    ['Motion','Coordinate scroll transitions and interruptible springs.','spring','home'],
    ['esbuild','Bundle JavaScript modules for delivery to the browser.','box','home','⚡']
  ]],
  ['AI & agentic development',[
    ['Agentic AI','Explore how a model can plan, act and check its progress.','bot',null,'AI'],
    ['AI-assisted development','Compare a suggested code change against its requirements.','screen',null,'+_'],
    ['Vibe coding','Prototype an interface through prompts, then inspect and test it.','web',null,'✦'],
    ['AI agents','Study how an agent selects tools and when to ask for review.','bot',null,'01'],
    ['MCP','Explore how the Model Context Protocol connects tools to an assistant.','cable',null,'MCP'],
    ['Workflow automation','Connect repeated tasks and review the result at each step.','fork',null]
  ],true],
  ['Machine learning',[
    ['TensorFlow','Train a neural network on labelled sensor data.','cube','gloves'],
    ['scikit-learn','Fit and compare classification models.','screen','gloves','sk'],
    ['NumPy','Arrange batches of sensor readings into arrays.','grid','gloves'],
    ['Neural networks','Combine features across layers to recognize a pose.','neural','gloves'],
    ['Random forests','Combine the votes of many decision trees.','fork','gloves'],
    ['Classification','Assign a label to each set of observations.','folder','gloves','A/B'],
    ['Feature engineering','Turn raw readings into model inputs.','chip','gloves','f(x)'],
    ['Model evaluation','Compare predictions with known labels.','chart','gloves'],
    ['Sensor calibration','Establish a baseline for each sensor.','Multimeter','gloves'],
    ['Text to speech','Turn a recognized phrase into spoken output.','radio','gloves','TTS']
  ]],
  ['Cybersecurity',[
    ['Ethical hacking','Practise security testing in authorized workshop environments.','shield','training','✓'],
    ['Vulnerability assessment','Learn to prioritize and document security risks.','lens','review'],
    ['CTF challenges','Solve capture-the-flag puzzles in a training environment.','flag','training'],
    ['Phishing analysis','Look for signs of impersonation in messages.','mail','phishing'],
    ['Malware analysis','Study suspicious program behavior in an isolated environment.','shield','malware','!']
  ]],
  ['Computer networks',[
    ['Network fundamentals','Study how connected devices exchange information.','neural','review'],
    ['Wi-Fi','Join devices on a local wireless network.','radio','flipx','Wi-Fi'],
    ['UDP','Exchange individual datagrams without establishing a connection.','mail','flipx'],
    ['Network security','Review which services a network exposes.','shield','review','✓'],
    ['Network+ preparation','Prepare for the CompTIA networking exam.','file','training','N+'],
    ['TCP/IP','Explore how data reaches its destination in order over TCP.','cable','training','TCP'],
    ['DNS','Learn how domain names resolve to addresses.','web','training','DNS'],
    ['Routing','Follow packets between separate networks.','fork','training'],
    ['Switching','Learn how Ethernet frames move within a local network.','box','training','LAN'],
    ['Subnetting','Practise dividing an address range into smaller networks.','grid','training']
  ],true],
  ['Data & analytics',[
    ['SQL','Query orders and group results by customer.','db','sql','SQL'],
    ['PostgreSQL','Organize related records with tables and constraints.','db','dopayment','pg'],
    ['MySQL','Store and query structured records.','box',null,'my'],
    ['MongoDB','Organize related fields in documents.','folder',null,'{}'],
    ['SQLite','Query a local database from a Python script.','db','sqlite','lite'],
    ['pandas','Clean and reshape tabular datasets.','grid','cleaning'],
    ['Matplotlib','Plot revenue and quantity from query results.','chart','sqlite'],
    ['Power BI','Build interactive sales and profit reports.','web','bi','BI'],
    ['Data cleaning','Handle duplicates and missing values.','lens','cleaning'],
    ['Exploratory analysis','Investigate patterns in passenger records.','screen','eda','EDA'],
    ['Data visualization','Compare trends using charts and dashboards.','chart','bi']
  ]],
  ['Linux & systems',[
    ['Linux','Manage processes, files and system services.','screen','riscv','~$'],
    ['Embedded Linux','Assemble a bootable image for a target machine.','microSD','riscv'],
    ['RISC-V','Explore an open instruction set architecture.','chip','riscv','RV'],
    ['Linux kernel','Manage hardware resources and start userspace.','pcb','riscv'],
    ['QEMU','Boot a guest system on emulated hardware.','cube','riscv'],
    ['Debian','Provide tools and libraries in the root filesystem.','folder','riscv','/'],
    ['OpenSBI','Connect supervisor software with RISC-V firmware.','box','riscv','SBI'],
    ['U-Boot','Load the kernel and hand over control.','file','riscv','U'],
    ['Shell scripting','Automate repeatable command-line tasks.','screen','riscv','#!']
  ]]
]

const related={
  flipx:['FlipX Zero'],gloves:['Gesture Gloves'],camware:['Camware'],riscv:['RISC-V Linux'],dopayment:['DoPayment'],
  home:['Portfolio demo','#home'],archive:['GitHub archive','#archive'],training:['Training','#training'],
  phishing:['Email analysis','Phishing-Email-Analysis'],malware:['Malware detection','Malware_Detection'],
  scanner:['Link scanner','Phishing_Link_Scanner'],review:['Network review','Scan-Your-Local-Network-for-Open-Ports'],
  shop:['Storefront','E-Commerce_Website'],sqlite:['SQLite report','Sales_Summary_from_SQLite_DB_using_Python'],
  sql:['SQL analysis','SQL_for_Data_Analysis'],bi:['Superstore','Data-Visualization-and-Storytelling'],
  cleaning:['Netflix data','Data_Cleaning_and_Preprocessing'],eda:['Titanic data','Exploratory_Data_Analysis_EDA']
}

const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
const ink='url(#bench-ink)',metal='url(#bench-metal)',gold='url(#bench-gold)',blue='url(#bench-blue)',amber='url(#bench-amber)'
function finishes(){
  const gradients={
    ink:['#52545b','#29292c','#161619','#323238','#08080b'],
    metal:['#888993','#fdfdff','#a3a7ac','#f4f4fa','#707279'],
    gold:['#b97d24','#ffda82','#f7c762','#ffde9f','#a96403'],
    blue:['#3675ff','#0f41ce','#0032af','#1235ba','#111466'],
    amber:['#ffdc24','#ffbc00','#ffa000','#ffa711','#eb8903']
  }
  return '<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>'+
    Object.entries(gradients).map(([name,colors])=>`<linearGradient id="bench-${name}" x2="100%" y2="25%">${colors.map((c,i)=>`<stop stop-color="${c}" offset="${25*i}%"/>`).join('')}</linearGradient>`).join('')+'</defs></svg>'
}
const box=(x,y,w,h,r,color)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" />`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const line=(d,color,width)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`
const label=(x,y,t,size,c='#eee')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-family="monospace" font-size="${size}" font-weight="bold">${t}</text>`
function board(){
  return box(29,6,62,110,5,'#071610')+box(29,4,62,109,5,'#1a443c')+
    repeat(2,k=>repeat(15,i=>dot(34+k*52,10+i*6.8,2.6,gold)+dot(34+k*52,10+i*6.8,1.55,'#131314')+
    line(`M${37+k*46} ${10+i*6.8} h${6-k*12}l${8-k*16} 5`,'#6c946c',.8)))+
    box(40,7,40,54,1,ink)+line('M43 16V9h5v6h4V9h4v6h4V9h15v6',gold,1.7)+
    box(41,19,38,40,2,metal)+label(60,36,'ESP32',9,'#434647')+label(60,45,'WROOM',5,'#434647')+
    repeat(8,i=>box(44+i*4.5,60,2.6,3,0,metal)+box(40+i*5.2,68,3,5,1,i===0?'#ff5650':metal))+
    box(51,77,18,16,1,ink)+box(49,98,22,21,3,metal)+box(51,113,18,4,2,ink)+
    repeat(2,i=>box(38+i*33,94,11,13,1,metal)+dot(43.5+i*33,100,4,ink))
}
function chip(mark='STM32'){
  return repeat(4,k=>`<g transform="rotate(${k*90} 60 60)">${repeat(15,i=>box(26+i*4.7,11,2.8,15,1,metal))}</g>`)+
    box(21,22,78,79,3,'#070709')+box(21,20,78,78,3,'#454545')+box(23,22,74,74,2,ink)+
    dot(30,29,3,'#131313')+label(60,mark==='STM32'?54:65,mark,14,'#c6c6c6')+
    (mark==='STM32'?label(60,66,'F103C8T6',7,'#aaa')+label(60,77,'ARM',6,'#999'):'')
}
function meter(){
  return box(24,5,72,111,10,'#b66309')+box(24,3,72,110,10,amber)+box(29,10,62,95,7,ink)+
    box(33,16,54,24,3,'#bac6ae')+label(61,35,'3.30',20,'#172215')+
    dot(60,70,24,'#161619')+repeat(18,i=>`<g transform="rotate(${i*18-153} 60 70)">${line('M60 46v4',i%3?'#bbb':'#ffca2c',1.8)}</g>`)+
    dot(60,70,17,ink)+'<g transform="rotate(34 60 70)">'+box(54,52,12,37,5,'#07070a')+box(54,50,12,37,5,'#44464b')+line('M60 53v7','#fff',2)+'</g>'+
    repeat(3,i=>dot(41+i*19,98,5,i===1?'#777':'#ff4130')+dot(41+i*19,98,3,'#111'))
}
function breadboard(){
  return box(2,21,116,81,5,'#b4b2ad')+box(2,18,116,80,5,'#f4f2ed')+box(7,54,106,6,2,'#d3d2cf')+
    repeat(2,k=>line(`M8 ${23+k*66}h104`,'#ec685a',1.4)+line(`M8 ${27+k*66}h104`,'#5380f4',1.4))+
    repeat(8,i=>repeat(19,j=>box(9+j*5.5,31+i*5.5+(i>3?12:0),2.5,2.5,.4,'#97968e')))+
    box(43,44,34,27,2,ink)+repeat(6,i=>box(45+i*5.4,41,3,5,1,metal)+box(45+i*5.4,69,3,5,1,metal))+
    line('M15 36Q24 17 37 46','#ee4231',3)+line('M86 72Q115 82 98 36','#274eff',3)
}
function terminal(){
  return box(6,23,108,84,6,'#12173e')+box(6,20,108,83,5,blue)+box(16,28,88,66,3,ink)+
    box(19,31,82,60,2,'#071429')+repeat(4,i=>dot(11+(i%2)*98,25+Math.floor(i/2)*72,3,metal))+
    label(60,56,'Hello,',17,'#54efff')+label(60,76,'world!',17,'#54efff')+
    repeat(4,i=>box(42+i*10,97,6,15,1,gold))
}
function tools(){
  return [
    ['ESP32','Wireless microcontroller', board()],
    ['Breadboard','Circuit prototyping',breadboard()],
    ['Multimeter','Voltage and continuity testing',meter()],
    ['microSD','Local storage',`<path d="M24 9H95V109H24V74L32 66V40L24 32Z" fill="${ink}"/>`+
      box(34,12,58,33,2,'#f33b23')+label(63,34,'microSD',11)+label(61,72,'32',24)+label(61,84,'GB',8)+repeat(8,i=>box(35+i*7,95,5,12,1,gold))],
    ['Resistor','Current limiting',box(3,58,114,5,2,metal)+box(27,46,66,29,9,amber)+
      box(24,44,16,33,7,amber)+box(80,44,16,33,7,amber)+
      ['#833f19','#121211','#d32828',gold].map((c,i)=>box(33+16*i,46,6,29,1,c)).join('')+box(30,49,60,6,3,'#ffffff55')],
    ['OLED','Displaying text and graphics',terminal()],
    ['Soldering iron','Through-hole assembly',`<g transform="rotate(-44 60 60)"><path d="M-10 60L8 56H28V64H8Z" fill="${metal}"/>`+
      box(16,52,48,16,3,metal)+repeat(4,i=>dot(20+i*7,60,2,ink))+
      box(52,39,9,42,4,blue)+box(60,45,62,30,12,blue)+box(122,54,14,12,3,ink)+repeat(9,i=>box(60+i*4,45,4,30,2,ink))+'</g>'],
    ['STM32','Microcontroller',chip()],
    ['LED','Status indicator',box(50,66,4,45,1,metal)+box(66,66,4,50,1,metal)+
      box(35,7,50,71,25,'#ff2929')+box(35,39,50,36,2,'#ec1c19')+box(30,67,60,11,3,'#b21019')+
      box(41,24,9,38,5,'#fff9')+box(73,32,5,31,3,'#85000055')+dot(58,16,4,'#fff9')],
    ['Jumper wires','Connecting components', ['#f0254b','#fcc625','#2753ff','#222'].map((color,i)=>
      line(`M${17+10*i} 86C${-22+10*i} ${-17+i*7} ${121-6*i} ${-8+10*i} ${105-i*10} 84`,color,6)+
      repeat(2,k=>box(k?101-i*10:13+10*i,81,8,20,1,ink)+box(k?104-i*10:16+10*i,101,2,11,0,metal))).join('')],
    ['Capacitor','Energy storage',box(45,66,4,39,1,metal)+box(71,66,4,49,1,metal)+box(33,6,54,73,9,blue)+
      box(72,10,7,67,2,'#dbdcf2')+box(35,5,50,9,5,metal)+label(54,40,'100µF',10)+label(54,54,'16V',10)],
    ['Motion sensor','Tracking orientation',box(17,15,86,94,4,'#131d6c')+box(17,12,86,94,4,blue)+
      repeat(8,i=>dot(24+i*10,19,4,gold)+dot(24+i*10,19,2,ink)+line(`M${24+i*10} 24v10L60 64`,'#93a0e4',1))+
      box(42,41,36,36,2,ink)+label(60,62,'MPU',11)+label(60,91,'GY-521',9)+
      repeat(2,k=>dot(27+66*k,96,5,metal)+dot(27+66*k,96,3,ink)+repeat(4,i=>box(25+63*k,44+i*10,7,5,0,metal)))]
  ]
}

function illustrate(type,mark,accent){
  const white='#fafbff',dark='#202232',lime='#bdff60',violet='#7355ff'
  const path=(d,fill)=>`<path d="${d}" fill="${fill}"/>`
  const oval=(cx,cy,rx,ry,fill)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`
  const rivets=repeat(2,k=>repeat(2,i=>dot(20+80*k,23+i*74,4,metal)+dot(20+80*k,23+i*74,2,ink)))
  const screen=box(6,17,108,88,11,ink)+box(8,16,104,83,10,accent)+box(14,23,92,69,6,dark)
  const nodes=(points)=>points.map(([x,y],i)=>dot(x,y,11,ink)+dot(x,y-2,9,[accent,lime,'#ff668c'][i%3])).join('')
  switch(type){
    case 'pcb':return box(9,15,102,94,7,ink)+box(9,11,102,94,7,'#18845f')+rivets+
      repeat(6,i=>line(`M${31+i*11} 21v15L60 63L${31+i*11} 82v12`,gold,2)+dot(31+i*11,21,3,gold)+dot(31+i*11,94,3,gold))+
      box(39,39,42,40,3,ink)+label(60,64,'PCB',13)
    case 'chip':return chip(mark)
    case 'coil':return box(22,14,76,95,10,ink)+box(22,10,76,94,10,blue)+
      repeat(2,i=>box(28,17+i*65,64,15,3,metal)+dot(39,24+i*65,5,ink)+dot(80,24+i*65,5,ink))+
      dot(60,57,27,ink)+repeat(14,i=>`<g transform="rotate(${i*360/14} 60 57)">${box(56,27,8,19,4,gold)}</g>`)+dot(60,57,11,'#13191e')
    case 'screen':return screen+repeat(3,i=>box(22,32+i*9,[50,20,35][i],4,2,[accent,lime,white][i]))+
      label(60,80,mark,26,white)+box(90,77,12,3,0,lime)
    case 'web':return box(5,20,110,86,10,ink)+box(5,15,110,86,9,accent)+
      repeat(3,i=>dot(16+10*i,26,3,white))+box(11,36,98,58,6,white)+label(60,79,mark,36,dark)
    case 'cable':return line('M31 61V33C31 7 89 7 89 33V61',ink,13)+line('M31 61V33C31 7 89 7 89 33V61',accent,9)+
      repeat(2,i=>box(17+i*58,70,28,34,3,metal)+box(12+i*58,47,38,37,5,ink)+repeat(4,j=>box(20+i*58+j*6,90,4,12,0,gold)))+
      box(25,33,70,35,8,accent)+label(60,58,mark,21)
    case 'radio':return repeat(3,i=>line(`M${14+i*14} ${34+i*12}Q60 ${-3+i*22} ${106-i*14} ${34+i*12}`,accent,9))+
      dot(60,69,6,ink)+box(11,78,98,31,9,ink)+dot(24,91,4,lime)+label(67,100,mark,19)
    case 'card':return box(21,9,78,104,8,ink)+box(21,5,78,104,8,accent)+box(42,12,36,6,3,dark)+box(32,29,26,21,5,gold)+
      repeat(3,i=>line(`M${68+i*7} 31q${i*3+4} 8 0 17`,white,3))+label(60,85,mark,25)
    case 'flex':return line('M28 98Q18 16 92 16',ink,25)+line('M28 98Q18 16 92 16',gold,20)+
      line('M28 98Q18 16 92 16',ink,12).replace('<path','<path stroke-dasharray="3 19"')+box(13,83,30,20,3,ink)+repeat(2,i=>box(18+i*15,102,5,14,0,metal))
    case 'lens':return line('M71 70L103 104',ink,23)+line('M74 73L103 102',accent,16)+
      dot(47,47,42,ink)+dot(47,45,38,metal)+dot(47,45,32,'#a4ebff')+line('M25 45Q26 28 42 24',white,6)+
      line('M40 50h20M50 40v20',dark,4)
    case 'fork':return line('M34 15V100M34 73Q36 55 61 54T85 25',ink,11)+line('M34 15V100M34 73Q36 55 61 54T85 25',accent,7)+nodes([[34,17],[34,96],[85,25]])
    case 'folder':return path('M5 91V18H49L61 31H105V93Z','#bd7507')+box(16,27,80,64,4,white)+
      path('M5 102L13 42H115L107 102Z',amber)+label(60,80,mark,26,dark)
    case 'file':return path('M20 8H74L101 35V112H20Z',ink)+path('M20 4H74L101 31V108H20Z',accent)+
      path('M73 4V32H101Z','#ffffffa8')+label(60,75,mark,29)+line('M34 89H80',white,4)
    case 'atom':return dot(60,60,12,ink)+repeat(3,i=>`<ellipse cx="60" cy="60" rx="55" ry="21" transform="rotate(${60*i} 60 60)" stroke="${accent}" stroke-width="6" fill="none"/>`)+dot(60,58,9,accent)
    case 'cube':return path('M60 4L110 31V88L60 116L10 88V31Z',accent)+path('M60 4L110 31L60 59L10 31Z','#ffffff66')+path('M60 59L110 31V88L60 116Z','#11153b66')+line('M10 31L60 59L110 31M60 59V115',white,3)+line('M35 18L85 45V102M85 18L35 45V102',white,2)
    case 'spring':return repeat(5,i=>line(`M19 ${32+i*18}Q44 ${1+i*18} 101 ${24+i*18}Q77 ${40+i*18} 19 ${32+i*18}`,ink,9)+line(`M19 ${31+i*18}Q44 ${i*18} 101 ${23+i*18}`,accent,8))
    case 'box':return path('M7 41L25 16H94L113 41Z',metal)+box(7,40,106,63,6,ink)+box(12,44,96,50,4,accent)+label(60,78,mark,29)+repeat(3,i=>dot(20+8*i,51,2,lime))
    case 'bot':return line('M60 18V42',ink,7)+dot(60,15,9,accent)+box(3,49,114,32,10,ink)+box(12,31,96,73,20,metal)+box(20,40,80,46,15,dark)+repeat(2,i=>box(36+i*36,52,10,22,5,lime))+label(60,100,mark,13,dark)
    case 'neural':return line('M19 28L60 15L102 60L60 104L19 28V91L60 15M19 91L60 104M19 28L102 60L19 91',violet,5)+nodes([[19,28],[19,91],[60,15],[60,104],[102,60]])
    case 'grid':return repeat(9,i=>box(10+i%3*34,11+Math.floor(i/3)*34,31,31,6,[accent,blue,amber,ink,metal][i%5]))
    case 'chart':return repeat(4,i=>box(8+27*i,93-[20,46,34,65][i],21,[20,46,34,65][i],4,[amber,accent,blue,ink][i]))+line('M11 50L42 22L65 33L98 9M81 9H98V21',ink,6)
    case 'shield':return path('M60 4L106 19Q109 92 60 116Q11 92 14 19Z',metal)+path('M60 12L98 25Q100 84 60 107Q20 84 22 25Z',accent)+path('M60 12L98 25Q100 84 60 107Z','#0003')+label(60,76,mark,54)
    case 'flag':return line('M27 12V106',ink,7)+path('M31 18Q49 4 65 18T105 12V65Q87 80 66 66T31 69Z',accent)+line('M12 108h30',ink,6)
    case 'mail':return box(5,25,110,77,8,ink)+box(5,20,110,77,8,accent)+path('M6 24L60 72L114 24Z','#14141477')+path('M6 21L60 63L114 21Z',metal)+dot(97,86,20,'#ef3251')+label(97,96,'!',29)
    case 'db':return repeat(3,i=>`<g transform="translate(0 ${i*30})">`+box(18,19,84,26,0,accent)+oval(60,44,42,12,accent)+oval(60,19,42,12,metal)+dot(29,38,3,lime)+'</g>')+box(33,43,64,34,8,ink)+label(65,67,mark,21)
  }
}

function categoryPicker(root,onChange){
  const icons=[
    meter(),chip(),illustrate('fork','','#2049f2'),illustrate('web','&lt;/&gt;','#2049f2'),
    illustrate('bot','','#2049f2'),illustrate('neural','','#2049f2'),illustrate('shield','✓','#068257'),
    illustrate('radio','','#2049f2'),illustrate('chart','','#ea3267'),illustrate('screen','~$','#7b50d8')
  ]
  const item=i=>`<svg aria-hidden="true" viewBox="0 0 120 120"><use href="#skill-icon-${i}"/></svg><span>${groups[i][0]}</span>`
  root.innerHTML=`<svg width="0" height="0" aria-hidden="true" style="position:absolute">
      <defs>${icons.map((icon,i)=>`<g id="skill-icon-${i}">${icon}</g>`).join('')}</defs>
    </svg>
    <div class="bench-category" role="combobox" tabindex="0" aria-label="Skill category"
      aria-expanded="false" aria-controls="bench-categories"></div>
    <div class="bench-options" role="listbox" id="bench-categories" aria-label="Skill category" inert>
      ${groups.map((_,i)=>`<div id="skill-group-${i}" role="option">${item(i)}</div>`).join('')}
    </div>`
  const trigger=root.querySelector('.bench-category'),list=root.querySelector('.bench-options')
  const rows=[...list.children]
  let selected,active,query='',lastKey=0
  function select(i){
    if(!Number.isInteger(i)||i<0||i>=groups.length)return
    close()
    trigger.dataset.value=i
    trigger.innerHTML=item(i)
    rows.forEach((row,j)=>row.setAttribute('aria-selected',i===j))
    selected=i
    active=i
  }
  function highlight(i){
    active=i
    const row=rows[i]
    trigger.setAttribute('aria-activedescendant',row.id)
    rows.forEach(el=>el.classList.toggle('active',el===row))
    const top=row.offsetTop-6,bottom=row.offsetTop+row.offsetHeight+6
    if(top<list.scrollTop)list.scrollTop=top
    else if(bottom>list.scrollTop+list.clientHeight)list.scrollTop=bottom-list.clientHeight
  }
  function position(){
    const {top,bottom}=trigger.getBoundingClientRect()
    const below=innerHeight-bottom-26,above=top-110
    if(bottom<0||top>innerHeight)return close()
    const flip=below<list.scrollHeight+4&&above>below
    list.classList.toggle('above',flip)
    list.style.maxHeight=Math.max(60,flip?above:below)+'px'
  }
  function open(){
    trigger.focus({preventScroll:true})
    list.inert=false
    trigger.setAttribute('aria-expanded',true)
    position()
    if(list.inert)return
    list.scrollTop=rows[selected].offsetTop+(rows[selected].offsetHeight-list.clientHeight)/2
    highlight(selected)
    window.addEventListener('resize',position)
    window.addEventListener('scroll',position,{passive:true})
  }
  function close(){
    query=''
    trigger.setAttribute('aria-expanded',false)
    trigger.removeAttribute('aria-activedescendant')
    list.inert=true
    window.removeEventListener('resize',position)
    window.removeEventListener('scroll',position)
  }
  function commit(i){
    if(i!==selected){
      select(i)
      onChange()
    }else close()
    trigger.focus({preventScroll:true})
  }
  trigger.onclick=()=>list.inert?open():close()
  trigger.onblur=close
  list.onmousedown=e=>e.preventDefault()
  rows.forEach((row,i)=>row.onclick=()=>commit(i))
  document.addEventListener('pointerdown',e=>{
    if(!list.inert&&!root.contains(e.target))close()
  })
  trigger.onkeydown=e=>{
    if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return
    const key=e.key
    if(key==='Tab')return close()
    if(key==='Escape'&&!list.inert){e.preventDefault();close();return}
    if(key==='Enter'||key===' '){
      e.preventDefault()
      if(!e.repeat)list.inert?open():commit(active)
      return
    }
    if(key.length!==1&&!['ArrowDown','ArrowUp','Home','End'].includes(key))return
    e.preventDefault()
    if(list.inert)open()
    if(list.inert)return
    const last=rows.length-1
    if(key.length===1){
      const char=key.toLowerCase()
      query=e.timeStamp-lastKey>650||query===char?char:query+char
      lastKey=e.timeStamp
      const start=active+Number(query.length===1)
      for(let j=0;j<rows.length;j++){
        const i=(start+j)%rows.length
        if(groups[i][0].toLowerCase().startsWith(query))return highlight(i)
      }
    }else{
      query=''
      highlight({ArrowDown:Math.min(last,active+1),ArrowUp:Math.max(0,active-1),Home:0,End:last}[key])
    }
  }
  select(0)
  return {select,close,get value(){return selected}}
}

export function initBench(){
  const root=document.querySelector('#skills')
  const get=selector=>root.querySelector(selector)
  root.setAttribute('aria-labelledby','bench-heading')
  root.innerHTML=`<div class="bench-intro">
    <span class="pill">Play</span>
    <h2 id="bench-heading">My engineering <em>workbench.</em></h2>
    <p>Drag the parts around, tap to explore, or switch to my skills.</p>
    <a href="#lab"><img alt="" src="assets/headset.svg">Make a FlipX Postcard ↓</a>
  </div>
  <div class="bench-surface">
    ${finishes()}
    <div class="bench-toolbar">
      <div class="bench-view pill" role="group" aria-label="Workbench view">
        <button aria-pressed="true">Parts</button><button aria-pressed="false">Skills</button>
      </div>
      <div class="bench-picker" hidden></div>
      <button class="bench-layout pill" aria-pressed="false">Auto layout <i></i></button>
    </div>
    <div class="bench-grid" role="group"></div>
    <div class="bench-bar">
      <div class="bench-readout"><p role="status"></p><span class="bench-related"></span></div>
      <button class="bench-scatter pill">Mix it up</button>
    </div>
  </div>
  <section id="lab"></section>`
  const grid=get('.bench-grid'),layout=get('.bench-layout'),mix=get('.bench-scatter')
  const [parts,skills]=root.querySelectorAll('.bench-view button')
  const picker=get('.bench-picker'),description=get('.bench-bar p')
  const category=categoryPicker(picker,()=>{takeControl();render(true)})
  const kit=tools()
  const link=get('.bench-related')
  const art=new Map(kit.map(([title,,graphic])=>[title,graphic]))
  const colors=['#2049f2','#068257','#e3542a','#7b50d8','#ea3267','#13749c']
  function relatedLink(id){
    link.replaceChildren()
    if(!id)return
    const [name,url]=related[id]
    const el=document.createElement(url?'a':'button')
    if(!url){
      el.setAttribute('aria-haspopup','dialog')
      el.onclick=()=>window.openProject(id)
    }else if(url.startsWith('#'))el.href=url
    else{
      el.href='https://github.com/abishek-c24/'+url
      el.target='_blank'
      el.rel='noopener noreferrer'
    }
    el.textContent=name+(el.target?' ↗':' →')
    link.append(el)
  }
  function guides(x,y){
    grid.classList.toggle('guide-x',x!=null)
    grid.classList.toggle('guide-y',y!=null)
    if(x!=null)grid.style.setProperty('--snap-x',x+'px')
    if(y!=null)grid.style.setProperty('--snap-y',y+'px')
  }
  let sorted=still(),manual=false,front=1,items=[],detach,entrance
  function randomPositions(){
    const slots=items.map(({button})=>[button.offsetLeft,button.offsetTop])
    const shuffled=slots.slice()
    for(let i=slots.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[shuffled[j],shuffled[i]]=[shuffled[i],shuffled[j]]
    }
    const spread=picker.hidden ? .3 : .11
    return slots.map(([left,top],i)=>{
      const button=items[i].button
      const x=shuffled[i][0]-left+(Math.random()-.5)*button.offsetWidth*spread
      const y=shuffled[i][1]-top+(Math.random()-.5)*button.offsetHeight*spread
      return [x,y,(Math.random()-.5)*(picker.hidden?75:12)]
    })
  }
  function takeControl(){
    manual=true
    detach?.()
    detach=undefined
  }
  function state(auto){
    sorted=auto
    grid.classList.toggle('arranged',auto)
    layout.setAttribute('aria-pressed',auto)
    mix.textContent=auto?'Scatter':'Clean up'
  }
  function place(item,x,y,rotation,instant=false,delay=0){
    item.animation?.stop()
    item.animation=undefined
    const {button}=item
    item.x=x;item.y=y
    const transform=`translate3d(${x}px,${y}px,0px) rotate(${rotation}deg)`
    if(instant||still())button.style.transform=transform
    else item.animation=animate(button,{transform},{type:'spring',stiffness:185,damping:21,delay})
  }
  function arrange(auto,instant=false){
    guides()
    state(auto)
    const mix=auto?null:randomPositions()
    items.forEach((item,i)=>place(item,...(auto?[0,0,0]:mix[i]),instant,.023*i))
  }
  function introduce(){
    detach?.()
    if(still()||manual)return
    const positions=randomPositions()
    detach=scroll(progress=>{
      if(still()||manual)return
      const ready=progress>=.999
      if(sorted!==ready)state(ready)
      for(let i=0;i<items.length;i++){
        const t=Math.min(1,Math.max(0,(progress-i*.024)/.73))
        const factor=1-t*t*(3-2*t)
        const [x,y,r]=positions[i]
        place(items[i],x*factor,y*factor,r*factor,true)
      }
    },{target:grid,offset:['start end','0.72 end']})
  }
  function react(button){
    if(button.dataset.art==='bot'){
      const readout=button.querySelector('text')
      readout.textContent=readout.textContent==='OK'?button.dataset.mark:'OK'
    }
    if(button.dataset.art==='screen'){
      const readout=button.querySelector('text')
      readout.textContent=readout.textContent==='run'?button.dataset.mark:'run'
    }
    if(button.dataset.art==='Multimeter'){
      const reading=button.querySelector('text')
      reading.textContent=reading.textContent==='3.30'?'5.00':'3.30'
    }
    if(button.dataset.art==='OLED'){
      const [first,second]=button.querySelectorAll('text')
      const greeting=first.textContent==='Hello,'
      first.textContent=greeting?'Hi from':'Hello,'
      second.textContent=greeting?'Chennai':'world!'
    }
  }
  function wireItem(button,text,project){
    const item={button,x:0,y:0}
    let drag=null,moved=false
    button.onclick=e=>{
      if(e.detail&&moved)return
      if(!manual)takeControl()
      for(const other of items)other.button.setAttribute('aria-pressed',false)
      button.setAttribute('aria-pressed',true)
      button.style.zIndex=++front
      description.textContent=text
      relatedLink(project)
      react(button)
    }
    function move(x,y,rotation=0,snap=false){
      if(!manual)takeControl()
      if(sorted)state(false)
      let gx,gy
      if(snap){
        for(const [left,top] of drag.slots){
          if(Math.abs(left-x)<10){x=left;gx=x+button.offsetLeft+button.offsetWidth/2}
          if(Math.abs(top-y)<10){y=top;gy=y+button.offsetTop+button.offsetHeight/2}
        }
      }
      const clamp=(v,max)=>Math.max(0,Math.min(max,v))
      const clampedX=clamp(x+button.offsetLeft,grid.clientWidth-button.offsetWidth)-button.offsetLeft
      const clampedY=clamp(y+button.offsetTop,grid.clientHeight-button.offsetHeight)-button.offsetTop
      if(clampedX!==x)gx=undefined
      if(clampedY!==y)gy=undefined
      x=clampedX;y=clampedY
      guides(gx,gy)
      button.style.zIndex=++front
      place(item,x,y,rotation,true)
    }
    button.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      takeControl()
      const m=new DOMMatrixReadOnly(getComputedStyle(button).transform)
      if(item.animation){
        item.animation.stop()
        place(item,m.m41,m.m42,0,true)
      }
      const slots=items.map(({button:b})=>[b.offsetLeft-button.offsetLeft,b.offsetTop-button.offsetTop])
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:m.m41,dy:m.m42,slots}
      moved=false
      try{button.setPointerCapture(e.pointerId)}catch{/* synthetic pointer */}
    }
    button.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return
      const x=e.clientX-drag.x,y=e.clientY-drag.y
      if(!moved&&Math.hypot(x,y)<6)return
      moved=true
      move(drag.dx+x,drag.dy+y,still()?0:Math.max(-9,Math.min(9,x*.08)),true)
    }
    button.onlostpointercapture=()=>{
      drag=null
      guides()
      if(moved&&button.isConnected)place(item,item.x,item.y,0)
    }
    button.onkeydown=e=>{
      const vector={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
      if(!vector)return
      e.preventDefault()
      move(item.x+vector[0]*12,item.y+vector[1]*12)
    }
    return item
  }
  function render(showSkills,auto=true){
    entrance?.cancel()
    for(const item of items)item.animation?.stop()
    parts.setAttribute('aria-pressed',!showSkills)
    skills.setAttribute('aria-pressed',showSkills)
    if(!showSkills)category.close()
    picker.hidden=!showSkills
    grid.classList.toggle('bench-keys',showSkills)
    const group=category.value
    const list=showSkills?groups[group][1].map(([title,caption,type,project,mark],i)=>
      [title,caption,art.get(type)||illustrate(type,mark,colors[i%colors.length]),project,type,mark]):kit
    const learning=showSkills&&groups[group][2]
    grid.setAttribute('aria-label',(learning?'Learning interests. ':'')+'Move items with arrow keys or drag them. Press Enter for details.')
    grid.style.setProperty('--cols',list.length===6?3:list.length<=8?4:5)
    grid.innerHTML=list.map(([title,caption,illustration,,type=title,mark=''])=>
      `<button type="button" data-part="${title}" data-art="${type}" data-mark="${mark}" aria-pressed="false" aria-description="${caption}">
        <svg viewBox="0 0 120 120" aria-hidden="true">${illustration}</svg>
        <span>${title}</span>
      </button>`).join('')
    relatedLink()
    description.textContent=showSkills?(learning?'Learning interests · Select a topic to explore.':'Select a skill to see how it works.'):'Select a part to see what it does.'
    items=[...grid.children].map((button,i)=>wireItem(button,(learning?'Learning · ':'')+list[i][0]+' · '+list[i][1],list[i][3]))
    arrange(auto,true)
    if(manual&&!still()){
      entrance=animate([...grid.children],{opacity:[0,1],translate:['0 22px','0 0'],scale:[.76,1]},{type:'spring',stiffness:260,damping:20,delay:stagger(.018)})
    }
  }
  parts.onclick=()=>{takeControl();render(false)}
  skills.onclick=()=>{takeControl();render(true)}
  for(const anchor of document.querySelectorAll('[data-skill-group]')){
    anchor.addEventListener('click',e=>{
      if(e.ctrlKey||e.altKey||e.shiftKey||e.metaKey)return
      category.select(Number(anchor.dataset.skillGroup))
      takeControl()
      render(true)
    })
  }
  layout.onclick=mix.onclick=()=>{takeControl();arrange(!sorted)}
  render(false,sorted)
  introduce()
  let width=grid.clientWidth
  new ResizeObserver(()=>{
    if(width===grid.clientWidth)return
    width=grid.clientWidth
    if(manual||still())arrange(sorted,true)
    else introduce()
  }).observe(grid)
  window.addEventListener('motionchange',()=>{
    if(still()){
      detach?.()
      detach=undefined
      entrance?.complete()
      if(manual){
        guides()
        items.forEach(item=>place(item,item.x,item.y,0,true))
      }else arrange(true,true)
    }else if(!manual)introduce()
  })
  initPostcard(get('#lab'))
}
