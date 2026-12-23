import { Analytics } from '@vercel/analytics/react'
import {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/space-grotesk/index.css'
import '@fontsource-variable/inter/index.css'
import {ProjectIndex} from './Projects'
import {Story} from './Story'
import {connectJourney, type Studio, type Sound} from './journey'
import {startSound} from './sound'
import './style.css'

const navigation = [
  ['sobre','Sobre mim'], ['projetos','Projetos'], ['experiencia','Experiência'],
  ['tecnologias','Tecnologias'], ['conquistas','Conquistas'], ['contato','Contato']
]

function App(){
  const stage=useRef<HTMLDivElement>(null)
  const scene=useRef<Studio|null>(null)
  const journey=useRef<ReturnType<typeof connectJourney>|null>(null)
  const modal=useRef<HTMLDialogElement>(null)
  const sound=useRef<Sound|null>(null)
  const [enabled,setEnabled]=useState(false)
  const [mode,setMode]=useState('loading')
  const [intro,setIntro]=useState(false)
  const [menu,setMenu]=useState(false)
  const menuButton=useRef<HTMLButtonElement>(null)

  useEffect(()=>{
    const host=stage.current!
    const path=connectJourney(host,()=>scene.current,()=>sound.current)
    journey.current=path
    const device=navigator as Navigator & {connection?:{saveData:boolean},deviceMemory?:number}
    function fallback(){
      setMode('static')
      setIntro(false)
      scene.current=null
    }
    if(device.connection?.saveData || (device.deviceMemory??4)<=2 || !window.WebGL2RenderingContext) fallback()
    else import('./studio').then(async ({studio})=>{
      scene.current=await studio(host,setIntro,fallback)
      setMode('live')
      path.measure()
    }).catch(error=>{console.warn(error);fallback()})
    return ()=>{path.dispose();sound.current?.stop()}
  },[])

  function toggleSound(){
    if(sound.current){
      sound.current.stop()
      sound.current=null
    } else {
      sound.current=startSound()
      if(scrollY>innerHeight*.6)sound.current.setReading(true)
    }
    setEnabled(!!sound.current)
  }

  return <>
    <a className="jump" href="#projetos">Ir para os projetos</a>
    <header onKeyDown={event=>{
      if(menu && event.key==='Escape'){
        setMenu(false)
        menuButton.current?.focus()
      }
    }} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setMenu(false)}}>
      <div className="wrap bar">
        <a href="#inicio" aria-label="F3rCar · Início" onClick={()=>setMenu(false)}><img src="/marca.webp" alt="F3rCar" width="122" height="20"/></a>
        <button className="menu" ref={menuButton} aria-controls="nav" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?'Fechar':'Menu'}</button>
        <nav id="nav" className={menu?'open':''} aria-label="Principal">
          {navigation.map(([id,title])=><a href={'#'+id} key={id} onClick={()=>setMenu(false)}>{title}</a>)}
        </nav>
        <button className="audio" aria-pressed={enabled} onClick={toggleSound}>♪ Som {enabled?'ligado':'desligado'}</button>
      </div>
    </header>
    <main>
      <section id="inicio" className="hero wrap" data-pose="start">
        <div className="opening">
          <div className="byline">Fernando de Carvalho Cardoso <i/> Guarulhos, SP</div>
          <h1 aria-label="Desenvolvimento back-end">BACK<span>-</span>END</h1>
          <div className="dock"/>
          <div className={'stage '+mode} ref={stage} role="group" aria-label={'Porsche 911 GT3 RS roxa.'+(mode==='live'?' Use as setas para girar.':'')} tabIndex={mode==='live'?0:-1}/>
        </div>
        <div className="controls">
          {intro && <button className="skip" onClick={()=>scene.current?.skip()}>Pular abertura</button>}
          {mode==='live'?<div className="rotate">
            <button aria-label="Girar para a esquerda" onClick={()=>scene.current?.turn(-1)}>←</button>
            Arraste para girar 360°
            <button aria-label="Girar para a direita" onClick={()=>scene.current?.turn(1)}>→</button>
          </div>:<span role="status">{mode==='loading'?'Carregando 3D…':'Porsche 911 GT3 RS'}</span>}
        </div>
        <div className="intro-row">
          <p>Desenvolvo APIs e modelo dados. No estágio, <strong>conduzi o desenvolvimento back-end</strong> do Portal do Patrimônio Cultural de Guarulhos.</p>
          <div className="actions">
            <a className="primary" href="#projetos">Ver projetos <span aria-hidden="true">↓</span></a>
            <a className="link" href="/Fernando-Cardoso.pdf">Currículo ↗</a>
          </div>
        </div>
      </section>
      <ProjectIndex/>
      <Story onLayer={index=>journey.current?.focusLayer(index)}/>
    </main>
    <div className="credit wrap">
      <button onClick={()=>modal.current?.showModal()}>Créditos do modelo 3D e do áudio</button>
    </div>
    <dialog ref={modal} aria-labelledby="credits" onClick={event=>{if(event.target===modal.current)modal.current.close()}}>
      <article><button className="close" aria-label="Fechar" onClick={()=>modal.current?.close()}>×</button>
      <h2 id="credits">Créditos</h2>
      <p>Modelo <a href="https://sketchfab.com/3d-models/porsche-gt3-rs-e738eae819c34d19a31dd066c45e0f3d">Porsche GT3 RS</a> de Black Snow, sob <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Geometria e texturas otimizadas, sombreamento calculado na malha, materiais e placa personalizados.</p>
      <p>Aceleração de <a href="https://commons.wikimedia.org/wiki/File:Porsche_911_GT3_RS_-_engine_and_exhaust_sound_(YouTube_1t2wz1iLHJ4).opus">Porsche 911 GT3 RS – engine and exhaust sound</a>, de <a href="https://www.youtube.com/watch?v=1t2wz1iLHJ4">Supercars67</a>, sob <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Trecho recortado, convertido e mixado com sons sintetizados.</p>
      <a href="/fontes.txt">Licenças das fontes ↗</a>
      </article>
    </dialog>
  </>
}
createRoot(document.getElementById('root')!).render(<><App/><Analytics/></>)
