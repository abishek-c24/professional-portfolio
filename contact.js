export function initContact(){
  const trigger=document.querySelector('#contact .message-button')
  const dialog=document.querySelector('#message-dialog')
  const form=dialog.querySelector('form')
  const close=dialog.querySelector('.message-close')
  const submit=form.querySelector('[type=submit]')
  const status=dialog.querySelector('[role=status]')
  const retry=dialog.querySelector('.message-retry')
  const {name,email,message}=form.elements

  trigger.hidden=false
  const still=()=>document.documentElement.classList.contains('still')
  let transition,closing=false
  trigger.onclick=()=>{
    dialog.showModal()
    if(!still())transition=dialog.animate([{opacity:0,transform:'translateY(18px) scale(.95)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.16,.84,.33,1)'})
  }
  function dismiss(){
    if(closing)return
    transition?.cancel()
    if(still())return dialog.close()
    closing=true
    transition=dialog.animate([{opacity:1},{opacity:0,transform:'translateY(10px) scale(.98)'}],{duration:160,easing:'ease-in'})
    transition.onfinish=()=>{closing=false;dialog.close()}
  }
  dialog.oncancel=e=>{e.preventDefault();dismiss()}
  window.addEventListener('motionchange',()=>{
    if(still()&&transition?.playState==='running')transition.finish()
  })
  dialog.onclose=()=>{
    if(form.hidden){
      form.hidden=false
      status.textContent=''
    }
  }
  close.onclick=dismiss
  function offerGmail(reason){
    status.textContent=reason
    retry.hidden=false
    if(dialog.open)retry.focus()
  }
  retry.onclick=()=>{
    const draft=new URL(document.querySelector('#contact .mail-link').href)
    draft.searchParams.set('su',form.elements._subject.value)
    draft.searchParams.set('body',message.value+'\n\n'+name.value+'\n'+email.value)
    window.open(draft,'_blank','noopener,noreferrer')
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
    try{
      const response=await fetch(form.action,{
        method:'POST',body:JSON.stringify(payload),headers:{'Content-Type':'application/json'},redirect:'manual',signal:controller.signal
      })
      if(response.type!=='opaqueredirect'){
        if(response.status===429){
          offerGmail('Too many requests right now. Please try again shortly or send your draft through Gmail.')
          return
        }
        const isJson=/application\/json/i.test(response.headers.get('content-type')||'')
        const result=isJson?await response.json():null
        if(!response.ok||!result||[false,'false'].includes(result.success)||result.ok===false||Boolean(result.error)){
          throw new Error('Submission unconfirmed')
        }
      }
      form.reset()
      form.hidden=true
      status.textContent='Thanks for getting in touch. Your message was submitted.'
      if(dialog.open)close.focus()
    }catch{
      offerGmail('We couldn’t confirm submission. Your draft is still here. Try again or send it through Gmail.')
    }finally{
      clearTimeout(timeout)
      for(const field of [name,email,message])field.readOnly=false
      submit.disabled=false
      submit.querySelector('span').textContent='Send message'
    }
  }
}
