import type {studio} from './studio'
import type {startSound} from './sound'

export type CameraPose = {angle:number; zoom:number; height:number; focus?:number}
export type Studio = Awaited<ReturnType<typeof studio>>
export type Sound = ReturnType<typeof startSound>

const poses: Record<string,CameraPose> = {
  start: {angle:1.34,zoom:1.02,height:1.17},
  about: {angle:-1.34,zoom:.91,height:1.34},
  work: {angle:1.98,zoom:.9,height:1.86},
  tech: {angle:.35,zoom:1.32,height:1.37},
  award: {angle:2.28,zoom:.94,height:1.25},
  contact: {angle:Math.PI,zoom:1.24,height:1.3}
}
const details = [
  poses.tech,
  {angle:1.08,zoom:1.04,height:2.7},
  {angle:1.49,zoom:1.85,height:.93,focus:1.14},
  {angle:2.68,zoom:1.21,height:3.6},
  {angle:2.14,zoom:.88,height:1.73},
  {angle:-.46,zoom:1.19,height:1.22}
]

function smoothProgress(value:number){
  const t=Math.min(1,Math.max(0,value))
  return t*t*(3-2*t)
}

// Passa pela vista frontal (zero) e termina com a dianteira à esquerda.
function aboutAngle(progress:number){
  const entry=.86
  return entry+(poses.about.angle-entry)*smoothProgress(progress)
}

export function connectJourney(host:HTMLElement, getStudio:()=>Studio|null,getSound:()=>Sound|null){
  const mobile=matchMedia('(max-width: 760px)')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const sections=Array.from(document.querySelectorAll<HTMLElement>('main > section'))
  const projects=document.getElementById('projetos')!
  const docks=Array.from(document.querySelectorAll<HTMLElement>('.dock'))
  const links=document.querySelectorAll<HTMLAnchorElement>('header nav a')
  const nav=document.querySelector('header')!
  const anchors=sections.filter(section=>section.dataset.pose)
  let layer=0
  let previous=''
  let scheduled=0
  let tops:number[]=[]
  let dockCenters:number[]=[]
  let projectStart=0
  let projectEnd=0
  let sectionTops:number[]=[]
  function measure(){
    const top=(element:HTMLElement)=>element.getBoundingClientRect().top+scrollY
    sectionTops=sections.map(top)
    tops=anchors.map(el=>top(el)+el.offsetHeight/2-nav.offsetHeight/2)
    tops[0]=innerHeight/2
    dockCenters=docks.map(el=>top(el)+el.offsetHeight/2)
    const span=mobile.matches?innerWidth*.98:Math.min(innerWidth*.76,innerHeight*1.34)
    document.body.style.setProperty('--floor',dockCenters[0]+.092*span+'px')
    projectStart=top(projects)
    projectEnd=projectStart+projects.offsetHeight
    schedule()
  }
  function pose(index:number){
    const name=anchors[index].dataset.pose!
    return name==='tech' ? details[layer] ?? poses.tech : poses[name]
  }
  function update(){
    scheduled=0
    const center=scrollY+innerHeight/2
    let current=0
    sectionTops.forEach((top,i)=>{if(top<=scrollY+innerHeight*.39) current=i})
    const id=sections[current].id
    if(id!==previous){
      links.forEach(link=>{
        if(link.hash==='#'+id) link.setAttribute('aria-current','location')
        else link.removeAttribute('aria-current')
      })
      if(previous && (id==='sobre'||id==='contato')) getSound()?.accelerate()
      getSound()?.setReading(id!=='inicio'&&id!=='contato')
      previous=id
    }
    nav.classList.toggle('pinned',scrollY>12)
    document.body.classList.toggle('chapter',id!=='inicio')
    const active=scrollY<dockCenters[0]-nav.offsetHeight
    const car=getStudio()
    host.tabIndex=active && car && host.classList.contains('live') ? 0 : -1
    host.style.pointerEvents=active?'auto':'none'
    if(mobile.matches){
      // O mesmo canvas acompanha o espaço reservado em cada capítulo.
      let nearest=0
      dockCenters.forEach((y,i)=>{
        if(Math.abs(y-center)<Math.abs(dockCenters[nearest]-center)) nearest=i
      })
      const y=dockCenters[nearest]-scrollY
      const distance=Math.abs(y-innerHeight/2)
      host.style.removeProperty('transform')
      host.style.top=y+'px'
      const opacity=nearest===0 && active?1:Math.min(1,Math.max(0,(innerHeight*.54-distance)/(innerHeight*.18)))
      host.style.opacity=String(opacity)
      const key=docks[nearest].closest('section')!.dataset.pose!
      host.toggleAttribute('data-about',key==='about')
      if(!car || !opacity) return
      const target=key==='tech'?details[layer]??poses.tech:poses[key]
      if(key==='about'){
        const end=Math.min(innerHeight*.72,dockCenters[nearest]-sectionTops[1]+nav.offsetHeight)
        const progress=(innerHeight*.96-y)/(innerHeight*.96-end)
        const angle=reduced.matches?target.angle:aboutAngle(progress)
        car.setView({...target,angle},0,reduced.matches)
        return
      }
      let sweep=0
      if (!reduced.matches && key==='start') sweep=-Math.min(scrollY/innerHeight,.6)
      if (!reduced.matches && key==='tech') sweep=(center-dockCenters[nearest])/innerHeight
      car.setView({...target,angle:target.angle+sweep*.55}, key==='start'?1:0, reduced.matches)
      return
    }
    // O mesmo canvas sai com o título e reaparece à direita do retrato.
    // A troca acontece com o carro invisível, sem passar sobre os atalhos.
    const width=Math.min(innerWidth*.76,innerHeight*1.34)
    const sideWidth=Math.min(innerWidth*.651,innerHeight*1.38)
    const top=dockCenters[0]-scrollY
    const leaving=top>nav.offsetHeight
    const aboutTop=sectionTops[1]-scrollY
    const sideCenter=Math.max(innerHeight*.55,aboutTop+sideWidth*.2+30)
    const y=leaving?top:sideCenter
    const fadeOut=(top-nav.offsetHeight)/(.22*width)
    const fadeIn=(nav.offsetHeight-top)/(.22*width)
    host.style.top=y+'px'
    host.style.transform=leaving?'translate(-50%,-50%)':
      'translate(-50%,-50%) translateX(16.45vw) scale('+sideWidth/width+')'
    host.style.opacity=String(Math.min(1,leaving?fadeOut:fadeIn))
    host.toggleAttribute('data-about',!leaving && scrollY<projectStart)
    if(!car || (projectStart<scrollY && projectEnd>scrollY+innerHeight))return
    let index=0
    while(index+1<tops.length && tops[index+1]<=center) index++
    if (scrollY+innerHeight>=document.documentElement.scrollHeight-2) index=anchors.length-1
    if(index===0 && !reduced.matches){
      const exit=smoothProgress(scrollY/Math.max(1,dockCenters[0]-nav.offsetHeight))
      const progress=(innerHeight*.62-aboutTop)/Math.max(1,innerHeight*.62-nav.offsetHeight)
      const angle=leaving
        ? poses.start.angle+(aboutAngle(0)-poses.start.angle)*exit
        : aboutAngle(progress)
      const start=poses.start, end=poses.about
      car.setView({
        angle,
        zoom:start.zoom+(end.zoom-start.zoom)*exit,
        height:start.height+(end.height-start.height)*exit
      },1-exit,false)
      return
    }
    const next=Math.min(index+1,tops.length-1)
    let amount=next===index?0:Math.max(0,(center-tops[index])/(tops[next]-tops[index]))
    if(reduced.matches)amount=Math.round(amount)
    amount=smoothProgress(amount)
    const from=pose(index)
    const to=pose(next)
    const mix=(a:number,b:number)=>a+(b-a)*amount
    const approach=Math.max(0,1-Math.abs(center-projectStart)/(innerHeight*.55))
    car.setView({
      angle:mix(from.angle,to.angle),
      focus:mix(from.focus??0,to.focus??0),
      height:mix(from.height,to.height),
      zoom:mix(from.zoom,to.zoom)+(reduced.matches?0:approach*.35)
    },index===0?1-amount:0,reduced.matches)
  }
  function schedule(){
    if(!scheduled)scheduled=requestAnimationFrame(update)
  }
  const observer=new ResizeObserver(measure)
  sections.forEach(section=>observer.observe(section))
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',measure)
  reduced.addEventListener('change',measure)
  measure()
  return {
    measure,
    focusLayer(index:number){ layer=index; schedule() },
    dispose(){
      observer.disconnect()
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',measure)
      reduced.removeEventListener('change',measure)
      cancelAnimationFrame(scheduled)
    }
  }
}
