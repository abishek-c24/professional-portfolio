import {
  WebGLRenderer, Scene, OrthographicCamera, Group, Mesh, MeshStandardMaterial,
  MeshBasicMaterial, DirectionalLight, HemisphereLight, LatheGeometry, Vector2, TorusGeometry,
  CanvasTexture, CircleGeometry, BufferGeometry, Float32BufferAttribute, Shape, ShapeGeometry,
  SRGBColorSpace, DoubleSide
} from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export function disposeScene(scene,renderer){
  const geometries=new Set(),materials=new Set(),textures=new Set()
  scene?.traverse(obj=>{
    if(obj.geometry)geometries.add(obj.geometry)
    if(!obj.material)return
    const list=Array.isArray(obj.material)?obj.material:[obj.material]
    for(const mat of list){
      materials.add(mat)
      for(const val of Object.values(mat))if(val?.isTexture)textures.add(val)
    }
  })
  for(const tex of textures)tex.dispose()
  for(const mat of materials)mat.dispose()
  for(const geo of geometries)geo.dispose()
  renderer?.dispose()
}

export function aceTexture(){
  const surface=document.createElement('canvas')
  surface.width=surface.height=256
  const c=surface.getContext('2d')
  if(!c)throw new Error('2D canvas context unavailable')
  c.scale(4,4)
  c.fillStyle='white'
  c.fill(new Path2D('M32 6C26 17 10 22 10 34C10 45 22 49 29 42Q28 50 21 55H43Q36 50 35 42C42 49 54 45 54 34C54 22 38 17 32 6ZM22 39L30 20H34L42 39H37L35.6 35H28.4L27 39ZM30 31H34L32 25Z'),'evenodd')
  const texture=new CanvasTexture(surface)
  texture.colorSpace=SRGBColorSpace
  return texture
}

function band(rx,ry,depth,thickness,end,taper=0){
  const positions=[],indices=[],segments=80,rings=24
  const rounded=x=>Math.sign(x)*Math.pow(Math.abs(x),.5)
  for(let i=0;i<=segments;i++){
    const a=end*(2*i/segments-1)
    const t=Math.min(1,Math.min(i,segments-i)/(taper||1))
    const bevel=taper?Math.sqrt(t*(2-t)):1
    for(let j=0;j<rings;j++){
      const phi=Math.PI*2*j/rings
      const r=thickness*bevel*rounded(Math.cos(phi))
      positions.push((rx+r)*Math.sin(a),(ry+r)*Math.cos(a)+58,depth*bevel*rounded(Math.sin(phi)))
      if(i===segments)continue
      const u=i*rings+j,v=i*rings+(j+1)%rings
      indices.push(u,v,u+rings,v,v+rings,u+rings)
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function buildSet(){
  const root=new Group(),cups=[]
  function add(parent,shape,material,x=0,y=0,z=0){
    const mesh=new Mesh(shape,material)
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  const surface=(color,roughness,metalness=0)=>new MeshStandardMaterial({color,roughness,metalness,side:DoubleSide})
  const graphite=surface(0x343434,.53,.22), edge=surface(0x161616,.31,.23)
  const silver=surface(0xe3e3e3,.34,.46),enamel=surface(0x101010,.6,.17)
  const leather=surface(0x212121,.6),grille=surface(0x393939,.6,.14)
  const lining=surface(0x0c0c0c,.8)
  const badge=new MeshBasicMaterial({map:aceTexture(),transparent:true})
  const glow=new MeshBasicMaterial({color:0xf4f4f4})
  const pattern=document.createElement('canvas')
  pattern.width=pattern.height=512
  const ctx=pattern.getContext('2d')
  const shade=ctx.createRadialGradient(200,180,80,256,256,256)
  shade.addColorStop(0,'#fff')
  shade.addColorStop(.82,'#b5b5b5')
  shade.addColorStop(1,'#565656')
  ctx.fillStyle=shade
  ctx.fillRect(0,0,512,512)
  ctx.fillStyle='#0c0c0c'
  for(let y=0;y<512;y+=14)for(let x=(y%28?8:0);x<512;x+=16){
    ctx.beginPath();ctx.arc(x,y,4.8,0,Math.PI*2);ctx.fill()
  }
  grille.map=new CanvasTexture(pattern)
  const leatherMap=pattern.cloneNode()
  const grain=ctx.createImageData(512,512)
  let seed=81
  for(let i=0;i<grain.data.length;i+=4){
    seed=seed*16807%2147483647
    grain.data[i]=grain.data[i+1]=grain.data[i+2]=seed%256
    grain.data[i+3]=255
  }
  leatherMap.getContext('2d').putImageData(grain,0,0)
  leather.bumpMap=new CanvasTexture(leatherMap)
  leather.bumpScale=.6
  add(root,band(218,185,41,12,1.52),graphite)
  add(root,band(203,170,38,13,1.36,4),leather)
  for(const side of [-1,1]){
    add(root,band(216,183,1.6,1.2,1.49),edge,0,0,41*side)
  }

  // Turn one cross section around the acoustic axis and share it across both sides.
  function profile(points){
    const shape=new LatheGeometry(points.map(([r,z])=>new Vector2(r,z)),80)
    shape.rotateX(Math.PI/2)
    shape.scale(1,1.17,1)
    return shape
  }
  const padding=profile([[38,-8],[34,-15],[34,-33],[37,-43],[44,-48],[56,-50],[66,-49],[74,-44],[78,-36],[78,-24],[76,-15],[71,-10],[61,-7],[38,-8]])
  const skin=padding.getAttribute('position')
  for(let i=0;i<skin.count;i++){
    const x=skin.getX(i),y=skin.getY(i),z=skin.getZ(i)
    const a=Math.atan2(y,x)
    const fold=(.53*Math.cos(a*27)+.27*Math.sin(a*19)+.3*Math.sin(a*34))*Math.max(0,(-z-20)/30)
    skin.setZ(i,z+fold)
  }
  padding.computeVertexNormals()
  const enclosure=profile([[0,-13],[66,-13],[73,-12],[76,-8],[77,-3],[77,6],[74,12],[74,16],[72,22],[67,29],[62,33],[58,35],[56,34],[54,31],[0,31]])
  const medallion=profile([[0,31],[31,31],[32,34],[31,37],[29,38],[0,38]])
  const collar=new RoundedBoxGeometry(26,28,82,3,8)
  const slider=new RoundedBoxGeometry(18,40,48,3,6)
  const socket=new RoundedBoxGeometry(29,20,52,3,8)
  const crest=new CircleGeometry(29,48)
  for(const side of [-1,1]){
    add(root,collar,edge,217*side,75)
    add(root,slider,silver,216*side,54).rotation.z=-side*.09
    add(root,socket,edge,211*side,43).rotation.z=-side*.12
    const cup=new Group()
    cups.push(cup)
    cup.position.set(193*side,-32,0)
    root.add(cup)
    function ring(radius,tube,z,mat,stretch=1.17){
      const rim=add(cup,new TorusGeometry(radius,tube,10,80),mat,0,0,z)
      rim.scale.y=stretch
    }
    add(cup,padding,leather)
    ring(77.6,.95,-25,edge)
    add(cup,new CircleGeometry(45,56),lining,0,0,-14).scale.y=1.17
    ring(30,1.2,-15,edge)
    add(cup,new CircleGeometry(29,48),grille,0,0,-15).scale.y=1.17
    add(cup,enclosure,graphite)
    ring(76,1.6,-7,edge)
    ring(75,1.6,11,silver)
    ring(56,.9,34,edge)
    add(cup,new CircleGeometry(56,64),grille,0,0,32).scale.y=1.17
    add(cup,medallion,enamel).scale.y=1/1.17
    ring(30,1.25,38,silver,1)
    add(cup,crest,badge,0,0,38.5)
    add(cup,new RoundedBoxGeometry(14,2.5,2,2,1),glow,0,-57,33)
  }
  return {root,cups}
}

export function mountStudio(host){
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(!context)return
  let renderer,scene
  try{
    renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true})
    scene=new Scene()
    const camera=new OrthographicCamera(-300,300,300,-300,1,2400)
    camera.position.z=1200
    const {root,cups}=buildSet()
    scene.add(root,new HemisphereLight(0xffffff,0x999999,1.65))
    for(const [x,y,z,power,color] of [[-4,6,3,2.7,0xffffff],[5,3,2,1.6,0xeeeeee],[1,4,-5,3.4,0xffffff]]){
      const light=new DirectionalLight(color,power)
      light.position.set(x,y,z)
      scene.add(light)
    }
    // Trace the far hairline in the same 600-unit space as the portrait.
    // Depth keeps the near cup in front while the far cushion passes behind it.
    const head=new Shape()
    head.moveTo(-95,152)
    head.bezierCurveTo(-45,201,91,227,133,184)
    head.bezierCurveTo(221,167,181,80,154,14)
    head.lineTo(139,-70)
    head.lineTo(136,-160)
    head.lineTo(-95,-160)
    head.closePath()
    const mask=new Mesh(new ShapeGeometry(head),new MeshBasicMaterial({colorWrite:false,side:DoubleSide}))
    mask.renderOrder=-1
    scene.add(mask)
    host.append(canvas)
    let lastSize=0,lost=false,lastTurn,lastRise,lastYaw,lastPitch
    canvas.addEventListener('webglcontextlost',()=>{
      lost=true
      console.warn('Headphones WebGL2 context lost; falling back to SVG.')
      host.classList.remove('rendered')
      canvas.remove()
      disposeScene(scene,renderer)
    },{once:true})
    return (turn,yaw,pitch,size,rise)=>{
      if(lost||!size||document.hidden||document.documentElement.classList.contains('still'))return
      if(lastSize===size&&lastTurn===turn&&lastRise===rise&&Math.abs(yaw-lastYaw)<.001&&Math.abs(pitch-lastPitch)<.001)return
      lastTurn=turn
      lastRise=rise
      lastYaw=yaw
      lastPitch=pitch
      if(lastSize!==size){
        const resolution=Math.min(960,Math.round(size*Math.max(1.35,devicePixelRatio)))
        renderer.setSize(resolution,resolution,false)
        lastSize=size
      }
      root.position.set(-3+4*turn,11-54*turn,0)
      root.scale.set(.907+.093*turn,.969+.031*turn,1)
      root.rotation.set(.16+pitch+.1*turn,.68+yaw-turn*1.47,.025+turn*.12,'XYZ')
      for(let i=0;i<2;i++){
        const sign=i*2-1
        cups[i].rotation.set(0,sign*(1.35+turn*.22),-sign*.21,'ZXY')
      }
      mask.position.set(-Math.min(10,rise*76),-rise*600,44)
      mask.visible=rise<.68
      renderer.render(scene,camera)
      host.classList.add('rendered')
    }
  }catch(err){
    console.warn('Failed to initialize 3D headphones:',err)
    host.classList.remove('rendered')
    canvas.remove()
    disposeScene(scene,renderer)
    return undefined
  }
}
