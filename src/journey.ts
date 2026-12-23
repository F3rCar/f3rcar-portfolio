import type {studio} from './studio'
import type {startSound} from './sound'

export type CameraPose = {
  angle:number
  zoom:number
  height:number
  focus?:number
  roll?:number
  drift?:number
}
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

export function connectJourney(host:HTMLElement, getStudio:()=>Studio|null,getSound:()=>Sound|null){
  const mobile=matchMedia('(max-width: 760px)')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const sections=Array.from(document.querySelectorAll<HTMLElement>('main > section'))
  const projects=document.getElementById('projetos')!
  const docks=Array.from(document.querySelectorAll<HTMLElement>('.dock'))
  const links=document.querySelectorAll<HTMLAnchorElement>('header nav a')
  const nav=document.querySelector('header')!
  const controls=document.querySelector<HTMLElement>('.controls')!
  const anchors=sections.filter(section=>section.dataset.pose)
  let layer=0
  let previous=''
  let scheduled=0
  let tops:number[]=[]
  let dockCenters:number[]=[]
  let projectStart=0
  let projectEnd=0
  let sectionTops:number[]=[]
  let departure=0
  let arrival=1
  let openingCenter=0
  let openingWidth=0
  let lastFrame=0
  function measure(){
    const top=(element:HTMLElement)=>element.getBoundingClientRect().top+scrollY
    sectionTops=sections.map(top)
    tops=anchors.map(el=>top(el)+el.offsetHeight/2-nav.offsetHeight/2)
    tops[0]=innerHeight/2
    dockCenters=docks.map(el=>top(el)+el.offsetHeight/2)
    openingCenter=docks[0].offsetTop+docks[0].offsetHeight/2
    openingWidth=mobile.matches?innerWidth*.98:Math.min(innerWidth*.76,innerHeight*1.34)
    document.body.style.setProperty('--floor',dockCenters[0]+.092*openingWidth+'px')
    projectStart=top(projects)
    projectEnd=projectStart+projects.offsetHeight
    schedule()
  }
  function pose(index:number){
    const name=anchors[index].dataset.pose!
    return name==='tech' ? details[layer] ?? poses.tech : poses[name]
  }
  function update(now:number){
    scheduled=0
    const center=scrollY+innerHeight/2
    let current=0
    sectionTops.forEach((top,i)=>{if(top<=scrollY+innerHeight*.39) current=i})
    const id=sections[current].id
    const car=getStudio()
    const animated=!!car && !reduced.matches
    if(id!==previous){
      links.forEach(link=>{
        if(link.hash==='#'+id) link.setAttribute('aria-current','location')
        else link.removeAttribute('aria-current')
      })
      if(previous && (id==='contato' || (!animated && id==='sobre'))) getSound()?.accelerate()
      getSound()?.setReading(id!=='inicio'&&id!=='contato')
      previous=id
    }
    nav.classList.toggle('pinned',scrollY>12)
    document.body.classList.toggle('chapter',id!=='inicio')
    const runway=Math.max(1,dockCenters[0]-nav.offsetHeight)
    const active=scrollY<runway
    const clearance=Math.min(runway*.24,openingWidth*.10)
    const goal=Math.min(1,Math.max(0,scrollY/(runway-clearance)))
    // Suaviza apenas o deslocamento lateral. A altura acompanha o documento.
    const dt=Math.min(50,now-lastFrame)
    const limit=animated && active ? car.alignForLaunch(goal,dt) : 1
    if(limit<1)schedule()
    if(!animated || !lastFrame || !active || !goal){
      departure=goal
    }else{
      const delta=goal-departure
      const lag=Math.min(.09,Math.abs(delta)*Math.exp(-dt/65))
      const progress=Math.min(limit,lag<.003?goal:goal-Math.sign(delta)*lag)
      if(departure<.12 && progress>=.12 && progress<1)getSound()?.accelerate(3.75)
      departure=progress
      if(departure!==goal)schedule()
    }
    lastFrame=now
    controls.inert=animated && Math.max(goal,departure)>.16
    const interactive=active && !controls.inert
    host.tabIndex=interactive && car && host.classList.contains('live') ? 0 : -1
    host.style.pointerEvents=interactive?'auto':'none'
    host.style.removeProperty('translate')
    host.toggleAttribute('data-opening',animated && active)
    if(animated && active){
      arrival=0
      host.removeAttribute('data-about')
      const drop=Math.min(42,openingWidth*.04)*smoothProgress(departure/.65)
      host.style.top=(openingCenter+drop)+'px'
      host.style.transform='translate(-50%,-50%)'
      host.style.opacity=String(1-smoothProgress((departure-.91)/.09))
      const angle=poses.start.angle+.14*smoothProgress(departure/.75)
      car.setView({...poses.start,angle},1,false,departure)
      return
    }
    // A rolagem dispara a manobra. O carro termina de se alinhar mesmo
    // quando a pessoa solta o dedo ou para de rolar para ler o texto.
    function enterAbout(progress:number,width:number,fromEdge:number){
      if(progress<=0)arrival=0
      if(progress>=.22 || arrival>0){
        arrival=Math.min(1,arrival+dt/960)
        if(arrival<1)schedule()
      }
      const remaining=Math.max(0,1-arrival/.78)**2
      const retreat=1-smoothProgress(progress/.22)
      const shift=(fromEdge+width*.45)*Math.max(remaining,retreat)
      host.style.translate=shift+'px'
      // Largura projetada da câmera no plano do carro, em metros.
      const roll=-shift/width*5.9
      car?.setView({...poses.about,roll,drift:arrival},0,true)
    }
    if(mobile.matches){
      // O mesmo canvas acompanha o espaço reservado em cada capítulo.
      let nearest=0
      dockCenters.forEach((y,i)=>{
        if(Math.abs(y-center)<Math.abs(dockCenters[nearest]-center)) nearest=i
      })
      const y=dockCenters[nearest]-scrollY
      const distance=Math.abs(y-innerHeight/2)
      // No toque, o canvas rola com o espaço reservado, inclusive entre quadros.
      host.style.transform='translate(-50%,-50%)'
      host.style.top=(dockCenters[nearest]-dockCenters[0]+openingCenter)+'px'
      let opacity=Math.min(1,Math.max(0,(innerHeight*.54-distance)/(innerHeight*.18)))
      if(nearest===0 && active)opacity=1
      if(nearest===0 && animated)opacity=0
      host.style.opacity=String(opacity)
      const key=docks[nearest].closest('section')!.dataset.pose!
      host.toggleAttribute('data-about',key==='about')
      if(!car || !opacity) return
      const target=key==='tech'?details[layer]??poses.tech:poses[key]
      if(key==='about' && animated){
        const end=Math.min(innerHeight*.72,dockCenters[nearest]-sectionTops[1]+nav.offsetHeight)
        const progress=(innerHeight*.96-y)/(innerHeight*.96-end)
        enterAbout(progress,host.clientWidth,innerWidth*.5)
        return
      }
      const sweep=!reduced.matches && key==='tech'?(center-dockCenters[nearest])/innerHeight:0
      car.setView({...target,angle:target.angle+sweep*.55}, key==='start'?1:0, reduced.matches)
      return
    }
    // O mesmo canvas sai com o título e reaparece à direita do retrato.
    // A troca acontece com o carro invisível, sem passar sobre os atalhos.
    const width=openingWidth
    const sideWidth=Math.min(innerWidth*.651,innerHeight*1.38)
    const top=dockCenters[0]-scrollY
    const leaving=top>nav.offsetHeight
    const aboutTop=sectionTops[1]-scrollY
    const inAbout=!leaving && scrollY<projectStart
    const margin=sideWidth*.20+30
    const sideCenter=inAbout
      ? Math.min(projectStart-scrollY-margin,Math.max(innerHeight*.55,aboutTop+margin))
      : innerHeight*.55
    const y=leaving?top:sideCenter
    const fadeOut=(top-nav.offsetHeight)/(.22*width)
    const fadeIn=(nav.offsetHeight-top)/(.22*width)
    host.style.top=y+'px'
    host.style.transform=leaving?'translate(-50%,-50%)':
      'translate(-50%,-50%) translateX(16.45vw) scale('+sideWidth/width+')'
    const beforeProjects=inAbout?smoothProgress((y-nav.offsetHeight)/(sideWidth*.2)):1
    host.style.opacity=String(Math.min(1,leaving?fadeOut:fadeIn,beforeProjects))
    host.toggleAttribute('data-about',inAbout)
    if(!car || (projectStart<scrollY && projectEnd>scrollY+innerHeight))return
    if(inAbout && animated){
      const progress=(innerHeight*.7-aboutTop)/Math.max(1,innerHeight*.7-nav.offsetHeight)
      enterAbout(progress,sideWidth,innerWidth*.3355)
      return
    }
    let index=0
    while(index+1<tops.length && tops[index+1]<=center) index++
    if (scrollY+innerHeight>=document.documentElement.scrollHeight-2) index=anchors.length-1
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
