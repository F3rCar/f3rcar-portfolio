import { useState } from 'react'

export function ProjectIndex(){
  return <nav className="index wrap" aria-label="Projetos em destaque">
    <a href="#portal">
      <img src="/portal-site.webp" alt=""/>
      <span>Node.js · PostgreSQL<strong>Portal de Guarulhos</strong></span>↘
    </a>
    <a href="#bovora">
      <svg viewBox="0 0 80 50" aria-hidden="true">
        <path d="M40 19V25H20V33M40 25H60V33" stroke="currentColor" fill="none"/>
        <path d="M32 8h16v11H32zM12 32h16v11H12zM52 32h16v11H52z"/>
      </svg>
      <span>Java · Spring Boot<strong>Bovora</strong></span>↘
    </a>
    <a href="#rastriva">
      <svg viewBox="0 0 80 50" aria-hidden="true">
        <path d="M12 32h11v9H12zm30-8h11v17H42zm15-6h11v23H57z"/>
        <path fill="#ffcd70" d="M27 10h11v31H27z"/>
      </svg>
      <span>Python · FastAPI<strong>Rastriva</strong></span>↘
    </a>
  </nav>
}

const notices = [
  ['Aberto', 'O patrimônio está aberto para visitação.'],
  ['Acesso parcial', 'Durante a reforma, só o jardim está aberto ao público.'],
  ['Temporariamente fechado', 'Fechado para reforma. Reabertura prevista para 15 de dezembro.'],
  ['Sem visitação pública', 'Este patrimônio não recebe visitas do público.'],
  ['Não informado', 'Ainda não há informações sobre a visitação.'],
]

function VisitSimulator(){
  const [status,setStatus]=useState(2)
  return <div className="visit visual">
    <div className="role">Simulação de visitação</div>
    <dl>
      <div><dt>Conservação</dt><dd>Preservado</dd></div>
      <div><dt>Publicação</dt><dd>Ficha publicada</dd></div>
    </dl>
    <label>Visitação
      <select value={status} onChange={event=>setStatus(Number(event.target.value))}>
        {notices.map(([title],i)=><option value={i} key={title}>{title}</option>)}
      </select>
    </label>
    <div className="notice">
      <span>Exemplo de aviso ao visitante</span>
      <p aria-live="polite">{notices[status][1]}</p>
    </div>
  </div>
}

function BirthDiagram(){
  const [twins,setTwins]=useState(true)
  return <figure className="diagram visual">
    <figcaption>Modelo proposto · Registro de um parto</figcaption>
    <div className="period" role="group" aria-label="Simular nascimento">
      <button aria-pressed={!twins} onClick={()=>setTwins(false)}>Um bezerro</button>
      <button aria-pressed={twins} onClick={()=>setTwins(true)}>Gêmeos</button>
    </div>
    <div className="parent"><code>Birth</code><strong>Parto</strong><span>Mãe, data e complicações</span></div>
    <div className={twins?'branches':'branches single'}>
      <div><code>Animal</code><strong>Bezerro 001</strong><span>Nascido vivo</span></div>
      {twins && <div><code>Animal</code><strong>Bezerro 002</strong><span>Natimorto</span></div>}
    </div>
    <div className="result" aria-live="polite">1 parto · {twins?'2 bezerros · 1 nascido vivo':'1 bezerro · 1 nascido vivo'}</div>
  </figure>
}

// Últimas compras concluídas em data/examples/vendas.csv, calculadas em UTC.
const sales = ['09-05','06-10','09-01','09-07','07-15']
const latest = Date.parse('2026-09-07')
const days = sales.map(date=>(latest-Date.parse('2026-'+date))/86400000)
function SalesChart(){
  const [limit, setLimit] = useState(60)
  const flagged = days.filter(day=>day>limit).length
  return <figure className="chart visual">
    <figcaption>Dias desde a última compra concluída</figcaption>
    <div className="period" role="group" aria-label="Simular prazo de inatividade">
      {[30,60,90].map(period=><button key={period} onClick={()=>setLimit(period)} aria-pressed={limit===period}>{period} dias</button>)}
    </div>
    <div className="bars">
      {days.map((day,i)=><div key={i} className={day>limit?'flag':''}>
        <code>CLI-00{i+1}</code>
        <div className="track"><div style={{width:day+'%'}}/><i style={{left:limit+'%'}}/></div>
        <b>{day}</b>
      </div>)}
    </div>
    <div aria-live="polite" className="result">{flagged} de 5 clientes acima de {limit} dias</div>
    <a href="https://github.com/F3rCar/Rastriva/blob/main/data/examples/vendas.csv">Dados de exemplo · 7 set. 2026 ↗</a>
  </figure>
}

function PortalVideo(){
  const [unavailable, setUnavailable] = useState(false)
  return <figure className="demo visual">
    {unavailable ? <img src="/portal.jpg" alt="Cadastro do Complexo do Lago dos Patos no painel do Portal" /> :
      <video src="/portal.mp4" poster="/portal.jpg" controls muted playsInline preload="none" onError={()=>setUnavailable(true)} aria-label="Demonstração sem áudio do cadastro do Complexo do Lago dos Patos" />}
    <figcaption>Cadastro no painel administrativo · 14 s · Sem áudio</figcaption>
  </figure>
}

export function Projects(){
  return <section id="projetos" className="projects" aria-labelledby="project-title">
    <div className="wrap">
      <div className="project-head"><h2 id="project-title">Projetos selecionados</h2><nav aria-label="Estudos de caso"><a href="#portal">Portal</a><a href="#bovora">Bovora</a><a href="#rastriva">Rastriva</a></nav></div>
      <article id="portal" className="case">
        <div>
          <div className="role">Portal do Patrimônio Cultural de Guarulhos · 2026</div>
          <h3>A ficha está no ar.<br/><em>Posso visitar?</em></h3>
          <p className="lead">Um lugar pode estar preservado, ter uma ficha publicada e ainda assim estar fechado para reforma.</p>
          <h4>Minha contribuição</h4>
          <p>No último projeto do meu estágio, trabalhei com a equipe do Portal em colaboração com a Prefeitura de Guarulhos. Ajudei a definir, implementar e validar um campo exclusivo para a visitação.</p>
          <p>Agora a equipe pode registrar o motivo do fechamento e a previsão de reabertura sem tirar a ficha do ar. Experimente mudar a visitação e veja o que continua igual.</p>
          <p className="tools">Node.js · Express · Prisma · PostgreSQL · Zod</p>
          <a className="link" href="https://github.com/Rafa-A-Brito/portal-PrefGuarulhos">Ver repositório ↗</a>
        </div>
        <VisitSimulator/>
        <div className="portal-media">
          <PortalVideo/>
          <div>
            <h4>Por dentro do painel</h4>
            <p>Neste trecho, você acompanha o cadastro do Complexo do Lago dos Patos. O vídeo mostra a interface usada pela equipe para registrar um patrimônio.</p>
            <a className="link" href="https://github.com/Rafa-A-Brito/portal-PrefGuarulhos/pull/8">Integração do back-end no GitHub ↗</a>
          </div>
        </div>
      </article>
      <article id="bovora" className="case">
        <div>
          <div className="role">Gestão pecuária · Em desenvolvimento</div>
          <h3>Bovora</h3>
          <p className="lead">Como registrar um parto de gêmeos quando só um bezerro nasce vivo?</p>
          <p>Essa dúvida surgiu enquanto eu desenvolvia a API. Se eu registrasse um parto por animal, a mesma mãe apareceria em dois partos na mesma data.</p>
          <h4>Minha decisão</h4>
          <p>Com apoio de IA, defini um modelo em que mãe, data e complicações pertencem ao parto. Cada bezerro tem identificação, sexo, raça, pelagem e resultado do nascimento próprios.</p>
          <p>Com essa estrutura, um relatório poderá contar um parto e dois bezerros, com o desfecho de cada nascimento.</p>
          <p className="tools">Java 21 · Spring Boot · Spring Data JPA · PostgreSQL</p>
        </div>
        <BirthDiagram/>
      </article>
      <article id="rastriva" className="case">
        <div>
          <div className="role">Retenção de clientes · API</div>
          <h3>Rastriva</h3>
          <p className="lead">Uma venda cancelada pode esconder meses sem uma compra concluída.</p>
          <p>Trabalhei no recebimento de planilhas pela API e na gravação das análises no PostgreSQL. O sistema relaciona clientes e vendas para identificar sinais de inatividade.</p>
          <h4>O que muda com o prazo?</h4>
          <p>O exemplo do projeto usa 60 dias. Experimente mudar o prazo no gráfico para ver como ele afeta a análise dos mesmos cinco clientes.</p>
          <p className="tools">Python · FastAPI · SQLAlchemy · PostgreSQL</p>
          <a className="link" href="https://github.com/F3rCar/Rastriva">Ver repositório ↗</a>
        </div>
        <SalesChart/>
      </article>
      <div className="others">
        <h3>Outros projetos</h3>
        <a href="https://github.com/vpredeus/DashboardESG-atividade"><strong>Dashboard ESG</strong><span>API de indicadores · NestJS e TypeScript</span>↗</a>
        <a href="https://github.com/F3rCar/LibrasProject"><strong>Reconhecimento de Libras</strong><span>Visão computacional · Python e MediaPipe</span>↗</a>
        <a href="https://github.com/F3rCar/Marev"><strong>Marev</strong><span>Educação ambiental · Kotlin e Firebase</span>↗</a>
      </div>
    </div>
  </section>
}
