import {aceTexture,disposeScene} from './studio'
export {mountStudio} from './studio'
import {Scene,WebGLRenderer,Mesh,Group,MeshStandardMaterial,MeshBasicMaterial,DirectionalLight,HemisphereLight,OrthographicCamera,PlaneGeometry,CylinderGeometry} from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const still=()=>document.documentElement.classList.contains('still')
export function mountChip(host){
  const fallback=host.querySelector('img')
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(context)mount(host,canvas,context,fallback)
  else host.classList.add('vault-flat')
}
function mount(host,canvas,context,fallback){
  let renderer,scene,observer,frame
  const ac=new AbortController()
  try{
    renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true})
    renderer.setSize(320,320,false)
    scene=new Scene()
    const chip=new Group()
    const camera=new OrthographicCamera(-1.54,1.54,1.54,-1.54,.1,20)
    camera.position.z=8
    scene.add(chip,new HemisphereLight(0xdce7ff,0x6d729b,1.6))
    for(const [x,y,z,color,power] of [[-4,5,5,0xffffff,3],[5,-3,2,0xacc3ff,2],[1,5,-4,0xddddff,3]]){
      const key=new DirectionalLight(color,power)
      key.position.set(x,y,z)
      scene.add(key)
    }
    function add(parent,geometry,material,x=0,y=0,z=0){
      const mesh=new Mesh(geometry,material)
      mesh.position.set(x,y,z)
      parent.add(mesh)
      return mesh
    }
    const resin=new MeshStandardMaterial({color:0x25262a,roughness:.57})
    const steel=new MeshStandardMaterial({color:0xbac4d7,metalness:.44,roughness:.23})
    const lime=new MeshBasicMaterial({color:0xb5ee48,map:aceTexture(),transparent:true})
    add(chip,new RoundedBoxGeometry(2,2,.39,4,.095),resin)
    add(chip,new RoundedBoxGeometry(1.79,1.79,.16,4,.06),resin,0,0,.17)
    add(chip,new CylinderGeometry(.07,.07,.012,20),steel,-.68,.68,.25).rotation.x=Math.PI/2
    const lead=new RoundedBoxGeometry(.105,.39,.09,1,.03)
    for(let i=0;i<4;i++){
      const row=new Group()
      row.rotation.z=i*Math.PI/2
      chip.add(row)
      for(let j=0;j<9;j++)add(row,lead,steel,(j-4)*.18,1.08)
    }
    add(chip,new PlaneGeometry(1.25,1.25),lime,0,0,.255)
    canvas.setAttribute('aria-hidden','true')
    fallback.after(canvas)
    let visible=false,rendered=false,x=0,y=0,rx=-.25,ry=-.2
    const draw=()=>{
      frame=0
      if(!visible||document.hidden||still())return
      rx+=(-.25-y-rx)*.14
      ry+=(-.2+x-ry)*.14
      chip.rotation.set(rx,ry,.19)
      renderer.render(scene,camera)
      if(!rendered){
        rendered=true
        fallback.hidden=true
        canvas.hidden=false
      }
      if(Math.abs(rx+.25+y)+Math.abs(ry+.2-x)>.001)frame=requestAnimationFrame(draw)
    }
    function refresh(){
      cancelAnimationFrame(frame)
      frame=0
      if(still()){
        fallback.hidden=false
        canvas.hidden=true
        return
      }
      if(rendered){
        fallback.hidden=true
        canvas.hidden=false
      }
      draw()
    }
    observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()})
    observer.observe(host)
    const options={signal:ac.signal}
    function aim(u,v){
      x=u
      y=v
      if(!frame&&!still())frame=requestAnimationFrame(draw)
    }
    host.addEventListener('pointermove',event=>{
      if(still())return
      const r=host.getBoundingClientRect()
      if(!r.width||!r.height)return
      aim((event.clientX-r.left)/r.width-.5,(event.clientY-r.top)/r.height-.5)
    },options)
    host.addEventListener('pointerleave',()=>aim(0,0),options)
    host.addEventListener('pointercancel',()=>aim(0,0),options)
    window.addEventListener('motionchange',refresh,options)
    document.addEventListener('visibilitychange',refresh,options)
    canvas.addEventListener('webglcontextlost',()=>{
      console.warn('Chip WebGL2 context lost; falling back to SVG.')
      ac.abort()
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.remove()
      disposeScene(scene,renderer)
      fallback.hidden=false
      host.classList.add('vault-flat')
    },{once:true})
  }catch(err){
    console.warn('Failed to initialize 3D chip:',err)
    ac.abort()
    cancelAnimationFrame(frame)
    observer?.disconnect()
    canvas.remove()
    disposeScene(scene,renderer)
    fallback.hidden=false
    host.classList.add('vault-flat')
  }
}
