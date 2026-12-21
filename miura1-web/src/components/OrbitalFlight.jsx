import { flushSync } from 'react-dom';
import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { chapters, end, period, ramp, sample } from '../utils/orbitalFlight';
import { eventCaption, replays } from '../utils/orbitalEvents';
import { sources } from '../data/projects';
import { recoveryAt, recoveryChapters } from '../utils/recovery';
import { cinemaShot } from '../utils/cinema';
import RecoveryProfile from './RecoveryProfile';
import OrbitalProfile from './OrbitalProfile';
import '../orbital.css';

// Rapid cuts may supersede a snapshot before its animation starts.
function dissolveCamera(update) {
  document.startViewTransition(update).ready.catch(error=>{
    if (error.name!=='AbortError') throw error;
  });
}

function Vehicle({ state, onFailure, view, firstStage, secondary }) {
  const canvas = useRef(null);
  const scene = useRef(null);
  const lastX = useRef(0);
  const [rotation,setRotation] = useState(.24);
  const [revision,refresh] = useState(0);
  useEffect(() => {
    const node = canvas.current;
    const context = node.getContext('webgl2',{alpha:true,antialias:true}) || node.getContext('webgl2',{alpha:true});
    if (!context) {
      onFailure(true);
      return;
    }
    let disposed = false;
    const lost = () => onFailure(true);
    node.addEventListener('webglcontextlost',lost);
    const observer = new ResizeObserver(() => refresh(n=>n+1));
    observer.observe(node);
    import('./orbitalScene').then(async ({createVehicle}) => {
      if (disposed) return;
      const vehicle = await createVehicle(node,context,()=>disposed);
      if (disposed) return;
      scene.current = vehicle;
      refresh(n=>n+1);
    }).catch(() => { if (!disposed) lost(); });
    return () => {
      disposed = true;
      observer.disconnect();
      node.removeEventListener('webglcontextlost',lost);
      scene.current?.dispose();
      scene.current = null;
    };
  },[onFailure]);
  useLayoutEffect(() => {
    scene.current?.draw(state,rotation,view,firstStage,secondary);
  },[state,rotation,revision,view,firstStage,secondary]);
  return <canvas aria-label="MIURA 5 en 3D · arrastra para girar" ref={canvas}
    onPointerDown={e=>{
      lastX.current = e.clientX;
      e.currentTarget.setPointerCapture(e.pointerId);
    }}
    onPointerMove={e=>{
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const delta = (e.clientX-lastX.current)*Math.PI*2/Math.min(900,e.currentTarget.clientWidth);
      lastX.current = e.clientX;
      setRotation(a=>a+delta);
    }}/>;
}

function point({altitude,angle}) {
  const r = 130*(1+altitude/6371);
  return [r*Math.sin(angle-.38),-r*Math.cos(angle-.38)];
}
const path = Array.from({length:181},(_,i)=>point(sample(i*4)).join(',')).join(' ');

function Orbit({state}) {
  const [x,y] = point(state);
  return <svg viewBox="-180 -175 360 350" aria-label="Trayectoria en el plano orbital">
    <defs><radialGradient id="ocean" cx=".35" cy=".2" r=".75">
      <stop stopColor="#297ca7"/><stop offset="1" stopColor="#031427"/>
    </radialGradient></defs>
    <circle r="130" fill="url(#ocean)" stroke="#99dfff"/>
    <circle r={130*6871/6371} fill="none" stroke="#bdd9ee" strokeDasharray="2 3"/>
    <polyline points={path} fill="none" stroke="#ffa466" strokeWidth="2"/>
    <circle cx={x} cy={y} r="5" fill="#fff" stroke="#ec853b" strokeWidth="2"/>
    <g fill="#fff" textAnchor="middle" fontSize="11">
      <text y="-30">ÓRBITA OBJETIVO</text><text fontSize="24">500 km</text>
      <text y="23">Periodo · {(period/60).toFixed(1)} min</text>
      <text y="48" fill="#ffa466">Arco previsto en naranja</text>
    </g>
  </svg>;
}

export default function OrbitalFlight() {
  const params = new URLSearchParams(location.hash.split('?')[1]);
  const [firstStage,setFirstStage] = useState(params.get('view')==='recovery' && params.get('cam')!=='cine');
  const start = firstStage && !params.has('t') ? 153 : 0;
  const [time,setTime] = useState(()=>Math.max(start,sample(Number(params.get('t'))).t));
  const [playing,setPlaying] = useState(false);
  const [rate,setRate] = useState(2);
  const [fallback,setFallback] = useState(false);
  const [view,setView] = useState(()=>['forward','aft','track','cine'].includes(params.get('cam')) ? params.get('cam') : 'vehicle');
  const cinema = view==='cine' && !fallback;
  const shot = cinema ? cinemaShot(time) : null;
  const showFirst = cinema ? shot.stage===1 : firstStage;
  const returning = showFirst && time>=153;
  const onboard = view==='forward' || view==='aft';
  // A deferred snapshot must never overwrite a later replay or camera choice.
  const pendingCut = useRef(0);
  function cut(change) {
    const id = ++pendingCut.current;
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      change();
      return;
    }
    dissolveCamera(()=>{
      if (id===pendingCut.current) flushSync(change);
    });
  }
  function switchStage() {
    cut(()=>{
      setFirstStage(!firstStage);
      if (!onboard && view!=='track') setView('vehicle');
      if (!firstStage && time<153) setTime(153);
    });
  }
  const overhead = view==='satellite';
  const engines = view==='engines';
  const orbit = view==='orbit';
  const dialog = useRef(null);
  const flight = sample(time);
  const recovery = returning || shot?.dual ? recoveryAt(time) : null;
  const boosterState = recovery && {...flight,...recovery,recovery};
  const state = returning ? boosterState : flight;
  const secondary = shot?.dual ? (returning ? flight : boosterState) : null;
  const steps = firstStage ? recoveryChapters : chapters;
  const options = firstStage ? [[153,'Separación'],[385,'Reentrada'],[488,'Paracaídas'],[606,'Amerizaje'],[625,'Recuperación'],[664,'Izado']] : replays;
  const done = time>=end;
  const clock = useRef(time);
  useLayoutEffect(()=>{clock.current = time;},[time]);
  const activeShot = shot?.start;
  useEffect(()=>{
    if (!playing || done) return;
    let previous = performance.now(), frame;
    let stopped = false;
    const dissolve = cinema && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(now) {
      const dt = Math.max(0,Math.min(now-previous,66))*rate/1000;
      previous = now;
      if (dissolve && cinemaShot(clock.current+dt).start!==activeShot) {
        const next = Math.min(end,clock.current+dt);
        dissolveCamera(()=>{
          if (!stopped) flushSync(()=>setTime(next));
        });
        return;
      }
      setTime(t=>Math.min(end,t+dt));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return ()=>{stopped = true;cancelAnimationFrame(frame);};
  },[playing,rate,done,cinema,activeShot]);

  function seek(t) {
    setPlaying(false);
    setTime(t);
  }
  const [title,description] = returning ? [recovery.title,recovery.description] : eventCaption(time) ?? chapters[state.chapter].slice(1);
  return <main className="orbital">
    <header><a href="#miura-5">← MIURA 5</a>
      <button className="track-toggle" aria-pressed={firstStage} onClick={switchStage}>{firstStage?'Vuelo orbital':'Recuperación'}</button>
      <button onClick={()=>{setPlaying(false);dialog.current.showModal();}}>Fuentes y método ↗</button>
    </header>
    <section>
      {fallback && <div className="sky-five" style={{opacity:ramp(state.altitude/40),
        transform:'translate3d('+(-state.angle*12)+'%, '+(8-8*ramp(state.altitude/500))+'%, 0)'}}/>}
      <div className="vehicle-five">
        {orbit ? <Orbit state={state}/> : fallback ? (recovery ? <RecoveryProfile state={recovery}/> : <OrbitalProfile state={state}/>) : <Vehicle view={shot?.view ?? view} firstStage={showFirst} secondary={secondary} state={state} onFailure={setFallback}/>}
        {secondary && <div className="cine-preview">
          <span>{returning?'E2 · Vuelo':'E1 · Retorno'} · {secondary.altitude.toFixed(1)} km</span>
        </div>}
      </div>
      {overhead && !orbit && !fallback && <span className="map-pin" aria-label="Posición simulada en superficie"/>}
      <article><small>{cinema ? `CINE · ${time<153?'MIURA 5':returning?'E1 · RETORNO':time<540?'E2 · ASCENSO':'E2 · ÓRBITA'} · ${{forward:'PROA',aft:'POPA',engines:'MOTORES',track:'SEGUIMIENTO',vehicle:'EXTERIOR'}[shot.view]}` : returning?'ETAPA 1 · RETORNO ILUSTRATIVO':'SIMULACIÓN FAN · TIEMPOS ESTIMADOS'}</small>
        <h2>{title}</h2>
        <p>{description}</p>
      </article>
      <aside><small>ALTITUD</small>{state.altitude.toFixed(1)} km
        {returning ? <><small>VELOCIDAD VERTICAL</small>{(1000*recovery.radial).toFixed(0)} m/s</> :
          <><small>VELOCIDAD</small>{state.speed.toFixed(3)} km/s</>}</aside>
      {!orbit && !fallback && <button className="map-credit" onClick={()=>{setPlaying(false);dialog.current.showModal();}}>
        NASA · EOX · Copernicus ↗
      </button>}
      {!fallback && <select className="flight-camera" aria-label="Cámara de vuelo"
        value={cinema ? 'cine' : onboard || view==='track' ? view+(firstStage?'1':'2') : firstStage?'track1':view==='vehicle'?'auto':view}
        onChange={e=>{
          const mode = e.target.value;
          cut(()=>{
            setFirstStage(mode.endsWith('1'));
            setView(mode==='auto'?'vehicle':mode==='cine'?'cine':mode.slice(0,-1));
          });
        }}>
        {['engines','satellite','orbit'].includes(view) && <option value={view} disabled>{engines?'Motores':orbit?'Órbita':'Satélite'}</option>}
        <option value="cine">Modo cine</option>
        <option value="auto">Cámara automática</option>
        {[1,2].map(n=><optgroup key={n} label={'Etapa '+n}>
          <option value={'track'+n}>Seguimiento · E{n}</option>
          <option value={'forward'+n}>A bordo · E{n} ↑ Proa</option>
          <option value={'aft'+n}>A bordo · E{n} ↓ Popa</option>
        </optgroup>)}
      </select>}
      {!firstStage && <div className="five-view">
        <button aria-pressed={view==='vehicle' || (fallback && !orbit)} onClick={()=>cut(()=>setView('vehicle'))}>{fallback?'Vista 2D · Sin WebGL':'Vehículo 3D'}</button>
        {!fallback && <button aria-pressed={cinema} onClick={()=>cut(()=>setView('cine'))}>Cine</button>}
        {!fallback && <button aria-pressed={engines} onClick={()=>cut(()=>setView('engines'))}>Motores</button>}
        {!fallback && <button aria-pressed={overhead} onClick={()=>cut(()=>setView('satellite'))}>Satélite</button>}
        <button aria-pressed={orbit} onClick={()=>{pendingCut.current++;setView('orbit');}}>Órbita</button>
      </div>}
    </section>
    <footer>
      <div><button onClick={()=>{if(done) setTime(firstStage?153:0);setPlaying(done || !playing);}}>
        {done?'↻ Repetir':playing?'Ⅱ Pausar':'▶ Reproducir'}</button>
        <select aria-label="Ritmo" value={rate} onChange={e=>setRate(Number(e.target.value))}>
          {[.25,1,2,5,10,20].map(v=><option key={v} value={v}>{v}×</option>)}
        </select>
        <select aria-label="Repetir maniobra" value="" onChange={e=>{
          pendingCut.current++;
          if (!cinema && !onboard && view!=='track') setView('vehicle');
          setTime(Number(e.target.value));
          setPlaying(true);
        }}>
          <option value="" disabled>Maniobras</option>
          {options.map(([start,name])=><option key={start} value={start}>{name}</option>)}
        </select>
        <output>T+{String(Math.floor(time/60)).padStart(2,'0')}:{String(Math.floor(time%60)).padStart(2,'0')}</output>
      </div>
      <input type="range" min={0} max={end} step=".1" value={time} aria-label="Tiempo de vuelo" onChange={e=>seek(Number(e.target.value))}/>
      <nav>{steps.map(([t,label],i)=><button key={t} aria-current={(!firstStage || returning) && (cinema?flight:state).chapter===i?'step':undefined}
        onClick={()=>seek(firstStage ? [153,275,428,545,611,686][i] : t+([1,3,5].includes(i)?4:0))}>{label}</button>)}</nav>
    </footer>
    <dialog ref={dialog} className="sources-dialog">
      <button className="dialog-close" aria-label="Cerrar" onClick={()=>dialog.current.close()}>×</button>
      <h2>Un vuelo posible</h2>
      <p>En modo cine, pulsa Reproducir para seguir el montaje desde el instante elegido. Tras la separación, E1 sigue el retorno ilustrativo y E2 el vuelo orbital. La ventana secundaria muestra la otra etapa al mismo tiempo. Las alturas y los tiempos son estimaciones.</p>
      <p>PLD Space publica la altura de 35,7 m, el diámetro de 2 m, los cinco TEPREL-C y el motor de vacío. El modelo 3D es propio. La torre, los depósitos y la vegetación son una interpretación del <a href="https://www.pldspace.com/en/news/pld-space-the-first-private-european-company-to-sign-the-development-contract-of-its-launch-complex-at-elm-diamant-in-csg.html" target="_blank" rel="noreferrer">complejo ELM-Diamant en Kourou</a>.</p>
      <p>El selector de cámara permite seguir cada etapa o mirar desde ella hacia la proa o la popa. Las posiciones son ilustrativas. Arrastra en horizontal para girar. Satélite muestra el punto bajo el vehículo a escala variable, sin las nubes simuladas. El rumbo hacia el este es ilustrativo. La vegetación y las instalaciones son recreaciones. Las imágenes son históricas.</p>
      <h3>Recuperación · Escenario alternativo</h3>
      <p>En el <a href="https://www.pldspace.com/en/news/successful-drop-test-of-the-demonstrator-of-the-first-stage-of-miura-5.html" target="_blank" rel="noreferrer">ensayo de 2019</a>, un helicóptero soltó un demostrador desde 5 km. Se desplegaron tres paracaídas y el demostrador amerizó a unos 10 m/s. La <a href="https://www.esa.int/ESA_Multimedia/Videos/2019/04/Reusability_Drop_test_of_microlauncher_s_demonstration_first_stage" target="_blank" rel="noreferrer">ESA documenta la intervención de buzos y el izado al remolcador</a>.</p>
      <p>El vídeo inspira el descenso casi horizontal bajo la vela principal. La grúa blanca y la lancha se basan en la <a href="https://www.esa.int/ESA_Multimedia/Images/2019/04/Recovering_the_first_stage_demonstrator" target="_blank" rel="noreferrer">fotografía del izado</a>. La simulación extrapola ese ensayo a un vuelo ficticio. La reentrada, las velas, la flotación y los tiempos son ilustrativos. Se abrevia la operación marítima y se omite el trabajo subacuático. PLD Space ha <a href="https://www.pldspace.com/news/pld-space-completa-proyecto-flpp-lpsr2-esa-avanzar-recuperacion-primera-etapa-miura5.html" target="_blank" rel="noreferrer">estudiado otras opciones de retorno</a>.</p>
      <h3>Vehículo y combustión</h3>
      <p><a href="#ensayos-5">Explorar los ensayos de MIURA 5</a> · El encendido de 120 segundos corresponde a un motor en banco. La duración del ascenso en esta simulación es ilustrativa.</p>
      <p>La vista Motores sigue las cinco toberas de la primera etapa y pasa al motor de vacío tras la separación. Arrastra para girar la cámara.</p>
      <p>El acabado se inspira en las <a href={sources.tests.url} target="_blank" rel="noreferrer">fotografías de integración</a> y el <a href={sources.hotFire.url} target="_blank" rel="noreferrer">ensayo TEPREL-C de 120 segundos</a> de PLD Space. La rotulación, la expansión del escape en altura y la llama en vacío son interpretaciones visuales.</p>
      <h3>Separación y despliegue</h3>
      <p>PLD Space documenta los <a href={sources.tests.url} target="_blank" rel="noreferrer">ensayos de separación y de la cofia en Teruel</a>. Los tiempos, los giros y la separación en dos mitades son ilustrativos.</p>
      <p>El satélite es ficticio. La secuencia de estabilización y despliegue toma como referencias generales <a href="https://www.esa.int/esatv/Videos/2015/06/Solar_array_deployment" target="_blank" rel="noreferrer">Sentinel-2</a> y <a href="https://www.esa.int/Applications/Observing_the_Earth/Sentinel-1B_spreads_its_wings" target="_blank" rel="noreferrer">Sentinel-1B</a> de la ESA.</p>
      <h3>Kourou · Obras y diseño previsto</h3>
      <p>El <a href="https://www.youtube.com/watch?v=Z7H-mxDOEHg&t=946s" target="_blank" rel="noreferrer">vídeo de PLD Space (15:46)</a> y la <a href="https://www.pldspace.com/en/news/pld-space-increases-investment-in-its-launch-complex-at-the-guiana-space-centre-csg-to-35-million-euros.html" target="_blank" rel="noreferrer">fotografía aérea de las obras</a> orientan los caminos, el suelo y el límite del bosque.</p>
      <p>El mástil, la nave y los pórticos se inspiran en una <a href="https://cdn.futura-sciences.com/sources/images/CSG_Diamant_Miura5_PLDspace_01.jpg" target="_blank" rel="noreferrer">ilustración del proyecto</a>. La distribución, las dimensiones y la retirada del soporte al despegar son interpretaciones del simulador.</p>
      <h3>Cartografía satelital</h3>
      <p>Tierra · <a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/">NASA Earth Observatory</a>, Blue Marble Next Generation, julio de 2004. Reto Stöckli.</p>
      <p>Kourou · Sentinel-2C, 7 de octubre de 2026, 10 m por píxel. Contains modified Copernicus Sentinel data 2026. <a href="https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice">Condiciones de uso</a>.</p>
      <p>Relieve local · <a href="https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM">Copernicus DEM GLO-30</a>. La superficie incluye vegetación y edificios, con muestras cada 30 m aproximadamente. La plataforma y el acceso se han nivelado para el modelo.</p>
      <p>produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</p>
      <p>Región y respaldo local · <a href="https://cloudless.eox.at/">EOxCloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016). Mosaico recortado y reproyectado bajo <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
      <p>Escenario ilustrativo desde Kourou sin etapa adicional. Los tiempos, la trayectoria interpolada, la separación, la cofia y el satélite son supuestos de esta simulación. No hay telemetría real.</p>
      <p>La inserción a 500 km se define con velocidad radial nula y velocidad circular √(μ/r), con μ = 398600,44 km³/s² y radio terrestre de 6371 km. La vista orbital muestra el plano de vuelo, sin rotación terrestre ni perturbaciones.</p>
      <ul>{['five','tests'].map(id=><li key={id}><a target="_blank" rel="noreferrer" href={sources[id].url}>PLD Space · {sources[id].title}</a></li>)}</ul>
    </dialog>
  </main>;
}
