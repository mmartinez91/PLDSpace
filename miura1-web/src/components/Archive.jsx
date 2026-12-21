import { useState } from 'react';
import { projects, sources, milestones, reviewed } from '../data/projects';
import TestCampaigns, { TeruelSimulator } from './TestCampaigns';
import VehicleArt from './VehicleArt';
import '../archive.css';

function LinkSource({ id, compact = false }) {
  const { publisher, title, url } = sources[id];
  return <a className="source-link" href={url} target="_blank" rel="noreferrer" aria-label={publisher + ' · ' + title}>
    <span>{publisher}</span>{!compact && <strong>{title}</strong>} <span aria-hidden="true">↗</span>
  </a>;
}

function Badge({ children }) {
  return <span className="badge"><i />{children}</span>;
}

function StageDiagram({ project }) {
  const [part, setPart] = useState(0);
  const [, title, description] = project.parts[part];
  return <section className="diagram">
    <div><p className="micro">01 / Arquitectura</p><h2>Dentro de MIURA 5</h2>
      <div className="options">{project.parts.map(([label], i) =>
        <button key={label} aria-pressed={i === part} onClick={() => setPart(i)}>{label}</button>)}</div>
      <div aria-live="polite"><h3>{title}</h3><p>{description}</p></div>
      <LinkSource id="five" compact />
    </div>
    <div className="blueprint"><VehicleArt id={project.id} part={part}/><small>ESQUEMA ILUSTRATIVO · SIN ESCALA</small></div>
  </section>;
}

function Hero({ project }) {
  const [slide, setSlide] = useState(0);
  const item = project || projects[slide];
  const [name, ...suffix] = item.name.split(' ');
  const move = direction => setSlide(i => (i + direction + projects.length) % projects.length);
  return <section className="orbit-hero">
    <div className="orbit-inner">
      <div className="hero-visual" key={item.id}><VehicleArt id={item.id}/></div>
      <div className="hero-copy" aria-live="polite">
        {project && <a className="return-link" href="#proyectos">← Todos los proyectos</a>}
        <div className="micro"><Badge>{item.status}</Badge> <span>/</span> {item.category}</div>
        <h1>{name}{suffix.length > 0 && <> <span>{suffix.join(' ')}</span></>}</h1>
        <p>{item.summary}</p>
        {!project && <div className="hero-actions"><a className="solid" href={'#'+item.id}>Explorar proyecto <span>↗</span></a>
          <a className="play-link" href="#t=-10"><span>▶</span> Revivir MIURA 1</a></div>}
        {project?.id === 'miura-5' && <div className="hero-actions"><a className="solid" href="#vuelo-5">Simular vuelo 3D <span>▶</span></a>
          <a className="play-link" href="#ensayos-5">Ver ensayos <span>→</span></a></div>}
        {project?.id === 'miura-1' && <a className="solid" href="#t=-10">Revivir el vuelo <span>▶</span></a>}
        {project && <dl className="facts">{item.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      </div>
      {!project && <div className="hero-controls">
        <span className="counter">0{slide+1} <b>/ 0{projects.length}</b></span>
        <button aria-label="Proyecto anterior" onClick={()=>move(-1)}>←</button>
        <button aria-label="Proyecto siguiente" onClick={()=>move(1)}>→</button>
      </div>}
      <span className="art-credit">ILUSTRACIÓN CONCEPTUAL</span>
    </div>
  </section>;
}

function Catalog() {
  const [category, setCategory] = useState('Todos');
  const groups = ['Todos', 'Lanzadores', 'Cápsulas', 'Programas'];
  const filtered = projects.filter(({id}) => category === 'Todos' ||
    category === (id === 'spark' ? 'Programas' : id === 'lince' ? 'Cápsulas' : 'Lanzadores'));
  return <section className="catalog orbit-inner">
    <div className="catalog-heading">
      <h2>Proyectos de PLD Space</h2>
      <div className="options">{groups.map(group =>
        <button key={group} aria-pressed={category === group} onClick={()=> setCategory(group)}>{group}</button>)}</div>
    </div>
    <div className="project-grid">
      {filtered.map(item => <a key={item.id} className={'project-card '+item.id} href={'#'+item.id}>
        <div className="mini-art"><VehicleArt id={item.id}/></div>
        <div className="card-caption"><Badge>{item.status}</Badge><h3>{item.name} <span>↗</span></h3><p>{item.category}</p></div>
      </a>)}
    </div>
  </section>;
}

function Bibliography({ ids = Object.keys(sources) }) {
  return <div className="bibliography">{ids.map(id => <LinkSource key={id} id={id}/>)}</div>;
}

function Project({ project }) {
  const next = projects[(projects.indexOf(project)+1) % projects.length];
  return <>
    <Hero project={project}/>
    <div className="orbit-inner">
      {project.parts && <StageDiagram project={project}/>}
      <section className="dossier">
        <div><p className="micro">{project.parts ? '02' : '01'} / Archivo</p><h2>Claves del proyecto</h2></div>
        <div>{project.sections.map(([title, body, source]) => <article key={title}>
          <h3>{title}</h3><p>{body}</p><LinkSource compact id={source}/>
        </article>)}</div>
      </section>
      <section className="references"><h2>Fuentes públicas</h2><Bibliography ids={project.sources}/></section>
      <a className="next-project" href={'#'+next.id}>Siguiente proyecto <strong>{next.name} →</strong></a>
    </div>
  </>;
}

function Records({ timeline }) {
  return <section className="records orbit-inner">
    <p className="micro">Archivo independiente · {reviewed}</p>
    <h1>{timeline ? 'Cronología' : 'Fuentes abiertas'}</h1>
    <p>{timeline ? 'Hitos documentados por fecha. Un anuncio de lanzamiento figura en la fecha del anuncio, no como un vuelo realizado.' :
      'Usamos información de acceso público (OSINT). Contrastamos las fichas del fabricante con documentos institucionales y entrevistas. Las cifras de vehículos en desarrollo son objetivos de diseño. Revisamos los datos a mano y damos prioridad a los comunicados más recientes para los calendarios.'}</p>
    {timeline ? <ol>{milestones.map(([date, headline, source, project]) =>
      <li key={date}><span>{date}</span><a href={['hotFire','throttle'].includes(source) ? '#ensayos-5' : '#'+project}>{headline} →</a><LinkSource id={source} compact/></li>)}</ol>
      : <Bibliography/>}
  </section>;
}

export default function Archive({ route }) {
  const project = projects.find(item => item.id === route);
  const records = ['cronologia', 'fuentes'].includes(route);
  return <div className="archive">
    <header className="archive-header orbit-inner">
      <a className="orbit-logo" href="#inicio" aria-label="PLD Space en foco · Inicio">
        <svg viewBox="0 0 48 48" width="43" height="43" aria-hidden="true">
          <circle cx="24" cy="24" r="15" stroke="currentColor" strokeWidth="3" fill="none"/>
          <ellipse cx="24" cy="24" rx="26" ry="7" stroke="#ffa463" strokeWidth="2.5" transform="rotate(-36 24 24)" fill="none"/>
          <circle cx="42" cy="10" r="3" fill="#ffa463"/>
        </svg><span>PLD Space <em>en foco</em><small>Manuel Martínez · Proyingel</small></span>
      </a>
      <nav aria-label="Archivo">
        {[['inicio','Inicio'],['proyectos','Proyectos'],['cronologia','Cronología'],['fuentes','Fuentes']].map(([key,title]) =>
          <a key={key} href={'#'+key} aria-current={(project?'proyectos':route)===key?'page':undefined}>{title}</a>)}
      </nav>
      <span className="fan-label">WEB FAN<span> <b>/</b> INDEPENDIENTE</span></span>
    </header>
    <main>
      {route==='banco-5' ? <TeruelSimulator/> : route==='ensayos-5' ? <TestCampaigns/> : project ? <Project project={project}/> : records ? <Records timeline={route==='cronologia'}/> :
        <>{route !== 'proyectos' && <Hero/>}<Catalog/></>}
    </main>
    <footer className="orbit-inner">
      <span>Proyecto fan de Manuel Martínez · <a href="https://proyingel.es/">Proyingel</a> · Sin afiliación con PLD Space</span>
      <a href="#fuentes">Revisión de fuentes · {reviewed} ↗</a>
    </footer>
  </div>;
}
