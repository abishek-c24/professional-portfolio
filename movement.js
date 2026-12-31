import {animate, scroll, stagger} from 'motion'

export const still=()=>document.documentElement.classList.contains('still')
export const clamp=n=>Math.max(0,Math.min(1,n))
export function trackProgress(target, render, offset=['start start','end end']){
  return scroll(progress=>{if(!still())render(progress)},{target, offset})
}

const playing=new Set()
window.addEventListener('motionchange',()=>{
  if(still())for(const control of playing)control.complete()
})
export function enter(targets, frames, options={}){
  if(still()||targets.length===0)return
  const control=animate(targets,frames,{duration:.46,ease:[.2,.75,.26,1],...options})
  playing.add(control)
  control.then(()=>playing.delete(control))
  return control
}

export function words(element){
  const nodes=[]
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT)
  while(walker.nextNode())if(!walker.currentNode.parentElement.closest('a'))nodes.push(walker.currentNode)
  for(const node of nodes){
    const pieces=node.data.split(/(\s+)/).map(s=>{
      if(!s.trim())return s
      const word=document.createElement('span')
      word.className='reveal-word'
      word.textContent=s
      return word
    })
    node.replaceWith(...pieces)
  }
  return [...element.querySelectorAll('.reveal-word,a')]
}
export function arrive(elements,interval=.042){
  return enter(elements,{opacity:[0,1],transform:['translateY(.32em)','translateY(0)'],filter:['blur(6px)','blur(0px)']},{delay:stagger(interval)})
}

const moduleURL='./chip.min.js'
export const loadModels=()=>import(moduleURL)
