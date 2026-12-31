export function initContact(){
  const trigger=document.querySelector('#contact .message-button')
  const dialog=document.querySelector('#message-dialog')
  const form=dialog.querySelector('form')
  const close=dialog.querySelector('.message-close')
  const submit=form.querySelector('[type=submit]')
  const status=dialog.querySelector('[role=status]')
  const retry=dialog.querySelector('.message-retry')
  const {name,email,message}=form.elements

  const GMAIL_COMPOSE='https://mail.google.com/mail/?view=cm&fs=1&to=born2shineyt2021%40gmail.com'
  trigger.hidden=false
  const still=()=>document.documentElement.classList.contains('still')
  let transition,closing=false,runId=0
  trigger.onclick=()=>{
    if(dialog.open||closing)return
    transition?.cancel()
    dialog.showModal()
    if(!still())transition=dialog.animate([{opacity:0,transform:'translateY(18px) scale(.95)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.16,.84,.33,1)'})
  }
  function dismiss(){
    if(!dialog.open||closing)return
    transition?.cancel()
    if(still())return dialog.close()
    closing=true
    const anim=transition=dialog.animate([{opacity:1},{opacity:0,transform:'translateY(10px) scale(.98)'}],{duration:160,easing:'ease-in'})
    anim.onfinish=()=>{
      if(transition!==anim)return
      closing=false
      dialog.close()
    }
  }
  dialog.oncancel=e=>{e.preventDefault();dismiss()}
  window.addEventListener('motionchange',()=>{
    if(still()&&transition?.playState==='running')transition.finish()
  })
  dialog.onclose=()=>{
    closing=false
    transition?.cancel()
    transition=null
    runId++
    if(form.hidden){
      form.hidden=false
      status.textContent=''
      retry.hidden=true
    }
  }
  close.onclick=dismiss
  function offerGmail(reason){
    status.textContent=reason
    retry.hidden=false
    if(dialog.open)retry.focus()
  }
  retry.onclick=()=>{
    const mailLink=document.querySelector('#contact .mail-link')
    const draft=new URL(mailLink?.href||GMAIL_COMPOSE)
    if(draft.origin!=='https://mail.google.com')draft.href=GMAIL_COMPOSE
    draft.searchParams.set('su',form.elements._subject?.value||'New message from your portfolio')
    draft.searchParams.set('body',`${message.value.trim()}\n\n${name.value.trim()}\n${email.value.trim()}`)
    if(draft.href.length>7500){
      status.textContent='This message is too long for a Gmail link. Copy your draft and paste it in Gmail.'
      return
    }
    const tab=window.open(draft,'_blank','noopener,noreferrer')
    if(!tab)status.textContent='Your browser blocked the Gmail tab. Allow pop-ups or copy the email address below.'
  }
  for(const field of [name,message]){
    field.oninput=()=>field.setCustomValidity('')
  }
  form.onsubmit=async event=>{
    event.preventDefault()
    if(submit.disabled)return
    name.setCustomValidity(name.value.trim()?'':'Enter your name.')
    message.setCustomValidity(message.value.trim()?'':'Write a message before sending.')
    if(!form.reportValidity())return
    if(location.protocol==='file:'){
      offerGmail('Direct sending requires the hosted website. You can send this draft through Gmail.')
      return
    }

    if(form.elements._honey?.value){
      form.reset()
      form.hidden=true
      status.textContent='Thanks for getting in touch. Your message was submitted.'
      if(dialog.open)close.focus()
      return
    }
    const payload={
      name:name.value.trim(),
      email:email.value.trim(),
      message:message.value.trim(),
      _subject:form.elements._subject?.value||'New message from your portfolio'
    }
    for(const field of [name,email,message]){
      field.readOnly=true
    }
    submit.disabled=true
    submit.querySelector('span').textContent='Sending…'
    status.textContent=''
    retry.hidden=true
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),15000)
    const activeRun=++runId
    try{
      const response=await fetch(form.action,{
        method:'POST',body:JSON.stringify(payload),headers:{'Content-Type':'application/json'},redirect:'manual',signal:controller.signal
      })
      if(response.type!=='opaqueredirect'){
        if(response.status===429){
          console.warn('Contact form rate-limited (HTTP 429)')
          if(dialog.open&&activeRun===runId)offerGmail('Too many requests right now. Please try again shortly or send your draft through Gmail.')
          return
        }
        const isJson=/application\/json/i.test(response.headers.get('content-type')||'')
        const result=isJson?await response.json():null
        if(!response.ok||!result||[false,'false'].includes(result.success)||result.ok===false||Boolean(result.error)){
          throw new Error(`Submission unconfirmed (HTTP ${response.status})`)
        }
      }
      form.reset()
      if(dialog.open&&activeRun===runId){
        form.hidden=true
        status.textContent='Thanks for getting in touch. Your message was submitted.'
        close.focus()
      }else{
        form.hidden=false
        status.textContent=''
        retry.hidden=true
      }
    }catch(err){
      console.warn('Contact form submission failed:',err?.name||'Error',err?.message||'')
      if(dialog.open&&activeRun===runId)offerGmail('We couldn’t confirm submission. Your draft is still here. Try again or send it through Gmail.')
    }finally{
      clearTimeout(timeout)
      for(const field of [name,email,message])field.readOnly=false
      submit.disabled=false
      submit.querySelector('span').textContent='Send message'
    }
  }
}
