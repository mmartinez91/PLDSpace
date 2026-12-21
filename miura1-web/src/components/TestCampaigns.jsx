import { useEffect, useState } from 'react';
import { sources, testCampaigns, reviewed } from '../data/projects';

import BenchViewport from './BenchViewport';
import { benchViews, burnDuration as duration } from '../utils/benchCamera';
const categories = ['Todos', ...new Set(testCampaigns.map(([category]) => category))];

function Bench({ time }) {
  const active = time > 0 && time < duration;
  const length = 170 + 7*Math.sin(time*4) + 4*Math.sin(time*9);
  return <svg viewBox="0 0 480 300" role="img" aria-label="Esquema ilustrativo de un TEPREL-C en un banco vertical">
    <defs>
      <linearGradient id="bell"><stop stopColor="#455263"/><stop offset=".35" stopColor="#cbd2d5"/><stop offset=".7" stopColor="#586575"/><stop offset="1" stopColor="#283345"/></linearGradient>
      <linearGradient id="fire" x2="0" y2="1"><stop stopColor="#fffdec"/><stop offset=".34" stopColor="#ffcd75"/><stop offset="1" stopColor="#ff5c12" stopOpacity="0"/></linearGradient>
      <radialGradient id="heat"><stop stopColor="#ffb261" stopOpacity=".75"/><stop offset="1" stopColor="#fe611b" stopOpacity="0"/></radialGradient>
      <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#92bbdf" opacity=".11"/></pattern>
    </defs>
    <rect width="480" height="300" fill="url(#grid)"/>
    {[0,1].map(side=><g key={side} transform={side ? 'translate(480 0) scale(-1 1)' : undefined}>
      <path d="M107 300V14H240M161 300V14M107 147H177" stroke="#546778" strokeWidth="7" fill="none"/>
      <path d="M108 18L160 80L108 145L160 211L108 280M160 18L108 80L160 145L108 211L160 280" stroke="#334659" strokeWidth="4" fill="none"/>
      <path d="M178 0V64Q178 83 198 83H226M193 0V50H225" stroke="#95a7b3" strokeWidth="5" fill="none"/>
      <circle cx="200" cy="68" r="15" fill="url(#bell)" stroke="#d7e5ef"/>
    </g>)}
    <rect x="216" y="25" width="48" height="60" rx="6" fill="url(#bell)"/>
    {[30,39,48,57,66,75].map(y=><path key={y} d={`M213 ${y}h54`} stroke="#283745" strokeWidth="3"/>)}
    <path d="M216 79Q225 95 201 131H279Q255 95 264 79Z" fill="url(#bell)" stroke="#b3c1ca"/>
    {active && <g>
      <ellipse cx="240" cy="197" rx="152" ry="155" fill="url(#heat)"/>
      <path d={`M203 131Q210 165 166 ${131+length}H314Q270 165 277 131Z`} fill="url(#fire)"/>
      <path d={`M210 131L240 ${80+length}L270 131Z`} fill="url(#fire)"/>
    </g>}
    <path d="M275 105H342L355 92H459" stroke="#ffbc86" fill="none"/>
    <text x="355" y="84" fill="#ffbc86" fontSize="14" fontFamily="monospace">TEPREL-C</text>
  </svg>;
}

function HotFire({simulator = false}) {
  const [view,setView] = useState('Cine');
  const [failed,setFailed] = useState(false);
  const active3D = simulator && !failed;
  const [time,setTime] = useState(0);
  const [playing,setPlaying] = useState(false);
  const [speed,setSpeed] = useState(10);
  const ended = time>=duration;
  useEffect(()=>{
    if(!playing || ended) return;
    let last = performance.now(), frame;
    function advance(now) {
      const elapsed = Math.min(.25,(now-last)/1000);
      last = now;
      setTime(t=>Math.min(duration,t+elapsed*speed));
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return ()=>cancelAnimationFrame(frame);
  },[playing,speed,ended]);

  function toggle() {
    if(ended) setTime(0);
    setPlaying(!playing || ended);
  }
  useEffect(()=>{
    if(!playing || ended) return;
    const pause = ()=>{ if(document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange',pause);
    return ()=>document.removeEventListener('visibilitychange',pause);
  },[playing,ended]);
  return <section className={simulator ? "teruel" : "bench"}>
    {!simulator && <>
    <div><p className="micro">Teruel · Primera etapa</p>
      <h2>120 segundos de encendido</h2>
      <p>El 16 de diciembre de 2026, PLD Space publicó la prueba de un TEPREL-C. Es uno de los pasos para calificar el motor que impulsará la primera etapa de MIURA 5.</p>
      <div className="hero-actions"><a className="solid" href="#banco-5">Simular banco 3D ▶</a>
      <a className="play-link" href={sources.hotFire.url} target="_blank" rel="noreferrer">Ver vídeo oficial ↗</a></div>
    </div></>}
    <div className="bench-screen">
      {active3D ? <BenchViewport time={time} view={view} onFailure={setFailed}/> : <Bench time={time}/>}
      {failed && <p role="status">Vista 2D activa. El navegador no ha podido iniciar la escena 3D.</p>}
      {active3D && <div className="options" aria-label="Cámaras del banco">{benchViews.map(name=>
        <button key={name} onClick={()=>setView(name)} aria-pressed={name===view}>{name}</button>)}</div>}
      <div className="bench-panel">
        <small>RECREACIÓN · SIN TELEMETRÍA</small>
        <input type="range" min="0" max={duration} step=".1" value={time} aria-label="Tiempo de encendido en segundos"
          onChange={event=>{setPlaying(false);setTime(Number(event.target.value));}}/>
        <div><button onClick={toggle}>{ended ? 'Repetir ensayo' : playing ? 'Pausar ensayo' : time ? 'Continuar ensayo' : 'Reproducir ensayo'}</button>
          <select aria-label="Velocidad del ensayo" value={speed} onChange={event=>setSpeed(Number(event.target.value))}>
            <option value="1">1×</option><option value="10">10×</option>
          </select>
          <output>{Math.floor(time)} / 120 s</output>
        </div>
      </div>
    </div>
  </section>;
}

export function TeruelSimulator() {
  return <div className="orbit-inner test-room">
    <a className="micro" href="#ensayos-5">← Ensayos de MIURA 5</a>
    <h1>TEPREL-C <span>·</span> Teruel</h1>
    <HotFire simulator/>
    <p>Recreación fan del <a href={sources.hotFire.url} target="_blank" rel="noreferrer">encendido de 120 segundos ↗</a> publicado por PLD Space en diciembre de 2026.
      El montaje vertical se inspira en la portada del vídeo. El aspecto del motor se apoya en una <a href={sources.enginePhoto.url} target="_blank" rel="noreferrer">fotografía de las dos variantes ↗</a>. Las cámaras, el recinto, la llama y el vapor son ilustrativos.
      La <a href={sources.throttle.url} target="_blank" rel="noreferrer">prueba de modulación publicada por la ESA ↗</a> muestra otro montaje horizontal.</p>
  </div>;
}

export default function TestCampaigns() {
  const [filter,setFilter] = useState('Todos');
  return <div className="orbit-inner records campaigns">
    <a className="micro" href="#miura-5">← MIURA 5</a>
    <h1>Ensayos de MIURA 5</h1>
    <HotFire/>
    <h2>Campañas de ensayo</h2>
    <p>Las fechas indican cuándo se publicó cada avance. Una campaña iniciada puede tener pruebas pendientes. Última revisión del archivo el {reviewed}.</p>
    <div className="options">{categories.map(name=><button key={name} aria-pressed={name===filter} onClick={()=>setFilter(name)}>{name}</button>)}</div>
    <div className="campaign-list" aria-live="polite">
      {testCampaigns.filter(([category])=>filter==='Todos'||category===filter).map(([category,date,status,title,body,id])=>
        <article key={title}>
          <div className="micro">{category} · {date}</div>
          <h3>{title}</h3><strong>{status}</strong><p>{body}</p>
          <a href={sources[id].url} target="_blank" rel="noreferrer">Fuente · {sources[id].publisher} ↗</a>
        </article>)}
    </div>
    <a className="next-project" href="#vuelo-5">Explorar el vuelo simulado <strong>MIURA 5 →</strong></a>
  </div>;
}
