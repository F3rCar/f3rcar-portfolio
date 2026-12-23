import {useState} from 'react'
import {Projects} from './Projects'

const layers = [
  {
    name:'Linguagens',
    tools:'JavaScript, TypeScript, Java, Python, SQL e Kotlin',
    text:'Utilizo JavaScript e TypeScript no desenvolvimento de APIs REST e aprofundo meus conhecimentos em Java com o Bovora, aplicando orientação a objetos e modelagem de regras de negócio.',
    link:'#bovora', project:'Bovora'
  },
  {
    name:'Back-end e APIs',
    tools:'Node.js, Express, NestJS, Spring Boot, Flask e FastAPI',
    text:'Conduzi o desenvolvimento back-end do Portal do Patrimônio Cultural de Guarulhos, trabalhando na construção de APIs REST, implementação de regras de negócio e integração entre sistemas.',
    link:'#portal', project:'Portal de Guarulhos'
  },
  {
    name:'Dados e persistência',
    tools:'PostgreSQL, Prisma, Spring Data JPA, MySQL, MongoDB e Firebase',
    text:'Trabalho com modelagem relacional, relacionamentos entre entidades, restrições de integridade e persistência de dados. No Bovora, aplico esses conceitos à gestão de animais, fazendas e registros de nascimento.',
    link:'#bovora', project:'Bovora'
  },
  {
    name:'Arquitetura e segurança',
    tools:'Fundamentos de DDD, JWT, bcrypt, RBAC, rate limiting, Zod e testes',
    text:'No Portal Cultural, implementei mecanismos de autenticação, controle de acesso por perfis, proteção contra tentativas excessivas de login e revogação de tokens. No Bovora, aplico uma arquitetura inspirada em DDD, separando domínio, aplicação e infraestrutura.',
    link:'#portal', project:'Portal de Guarulhos'
  },
  {
    name:'Ferramentas',
    tools:'Git, GitHub, Docker, Postman, Swagger/OpenAPI e Maven',
    text:'Utilizo controle de versão, ambientes containerizados, documentação de APIs e ferramentas de validação de endpoints para organizar, testar e integrar aplicações back-end.',
    link:'https://github.com/Rafa-A-Brito/portal-PrefGuarulhos/pull/8', project:'Integração do Portal'
  },
  {
    name:'Inteligência artificial e visão computacional',
    tools:'MediaPipe, TensorFlow, Keras e Python',
    text:'Desenvolvi um sistema de reconhecimento de sinais de Libras em tempo real, utilizando visão computacional e modelos de aprendizado de máquina integrados a uma aplicação web.',
    link:'https://github.com/F3rCar/LibrasProject', project:'Reconhecimento de Libras'
  }
]

function Technologies({onLayer}:{onLayer:(index:number)=>void}){
  const [active,setActive]=useState(0)
  return <section id="tecnologias" className="scene wrap" data-pose="tech">
    <div className="text">
      <h2>Tecnologias</h2>
      <div className="layers">
        {layers.map(({name,tools,text,link,project},i)=><div className="layer" key={name}>
          <h3><button aria-expanded={active===i} aria-controls={'layer'+i} onClick={()=>{
            const next = active===i?-1:i
            setActive(next)
            onLayer(next)
          }}>{name}<span aria-hidden="true">{active===i?'−':'+'}</span></button></h3>
          <div id={'layer'+i} hidden={active!==i}>
            <strong>{tools}</strong>
            <p>{text}</p>
            <a className="link" href={link}>{project} {link.startsWith('#')?'↑':'↗'}</a>
          </div>
        </div>)}
      </div>
    </div>
    <div className="dock"/>
  </section>
}

export function Story({onLayer}:{onLayer:(index:number)=>void}){
  return <>
    <section id="sobre" className="scene wrap" data-pose="about">
      <div className="text">
        <div className="identity">
          <img className="portrait" loading="lazy" src="/fernando.webp" alt="Fernando de Carvalho Cardoso" width="96" height="96"/>
          <div>Fernando Cardoso<span>F3rCar · Sobre mim</span></div>
        </div>
        <h2>O que acontece depois de clicar em <em>“salvar”?</em></h2>
        <div className="dock" aria-hidden="true"/>
        <p className="lead">Gosto de seguir o caminho de um dado, da pergunta de quem usa o sistema até a regra que decide o que vai para o banco.</p>
        <p>No Bovora, por exemplo, precisei decidir o que pertence ao parto e o que pertence a cada bezerro. Foi pensando em gêmeos que percebi a diferença.</p>
        <p>Concluí o técnico em Informática no Colégio ENIAC em 2026. Tenho pré-matrícula em Engenharia de Software pelo programa de aceleração do ENIAC e estou aprofundando meus estudos em Java e Spring Boot.</p>
        <p>Quero crescer como engenheiro de software e, no futuro, empreender em tecnologia.</p>
        <nav className="years" aria-label="Minha trajetória">
          <a href="#conquistas"><b>2024</b> 2º lugar na FECEG ↘</a>
          <a href="#experiencia"><b>2025</b> Estágio na ENIAC Academy ↘</a>
          <a href="#portal"><b>2026</b> Portal de Guarulhos ↘</a>
        </nav>
      </div>
    </section>
    <Projects/>
    <section id="experiencia" className="scene wrap" data-pose="work">
      <div className="text">
        <div className="role">Experiência profissional</div>
        <h2>ENIAC Academy</h2>
        <p className="lead">Estagiário de TI</p>
        <p className="tools">Ago. 2025 — dez. 2026 · Estágio integrado ao técnico</p>
        <p>Desenvolvi e mantive APIs REST, testei integrações e documentei o trabalho com a equipe. Em 2025, ajudei a conectar um modelo de reconhecimento de sinais de Libras a uma API Flask e a uma interface web.</p>
        <p>Em 2026, encerramos o estágio com o Portal do Patrimônio Cultural, em colaboração com a Prefeitura de Guarulhos. Atuei como referência técnica da equipe de back-end.</p>
        <a className="link" href="#portal">Como definimos a visitação dos patrimônios ↑</a>
      </div>
    </section>
    <Technologies onLayer={onLayer}/>
    <section id="conquistas" className="scene wrap" data-pose="award">
      <div className="text">
        <div className="role">Conquistas · FECEG 2024</div>
        <h2><span className="prize">2º lugar</span>Surfing Underwater</h2>
        <p className="lead">Meu primeiro projeto de TI começou com uma lontra tentando escapar da poluição dos rios brasileiros.</p>
        <p>Desenvolvi o jogo com dois colegas. Criamos três fases em rios diferentes para abordar a poluição da água. O projeto conquistou o segundo lugar na categoria na FECEG.</p>
        <a className="link" href="https://fernando-cardoso.itch.io/surfing-underwater">Conhecer o jogo ↗</a>
      </div>
    </section>
    <section id="contato" className="scene wrap" data-pose="contact">
      <div className="text">
        <div className="role">Contato · Guarulhos, SP</div>
        <h2>Vamos conversar?</h2>
        <p className="lead">Busco uma oportunidade de estágio em desenvolvimento back-end.</p>
        <a className="email" href="mailto:fercar.code@gmail.com">fercar.code@gmail.com ↗</a>
        <div className="links">
          <a href="https://www.linkedin.com/in/fercar/">LinkedIn ↗</a>
          <a href="https://github.com/F3rCar">GitHub ↗</a>
          <a href="/Fernando-Cardoso.pdf" download="Fernando-Cardoso.pdf">Currículo PDF ↓</a>
        </div>
      </div>
      <div className="dock"/>
    </section>
    <footer className="end wrap"><a href="#inicio">Voltar ao início ↑</a><a href="/Fernando-Cardoso.pdf">Abrir currículo ↗</a></footer>
  </>
}
