import { useRef, useState } from 'react';
import { sinkingDuration } from '../utils/sinking';
import { missionData } from '../data/missionData';
import { useMission } from '../utils/useMission';
import { missionStore, VIEWS, isGeographic } from '../utils/missionStore';
import { sampleFlight, formatTime } from '../utils/flightModel';

const { apogeeKm, duration, vehicle, animation } = missionData;
const VIEW_LABELS = { cinematic: 'Seguimiento', cine: 'Cine', wide: 'Panorámica', spain: 'España', regional: 'Trayectoria' };
const decimal = value => String(value).replace('.', ',');
const chartX = t => Math.max(0, t) / duration * 220 + 5;
const chartY = km => 75 - km / apogeeKm * 65;
// The illustrative profile is constant; only the marker follows the mission clock.
const chartPoints = Array.from({ length: 103 }, (_, i) => {
  const t = i * duration / 102;
  return chartX(t) + ',' + chartY(sampleFlight(t).altitudeKm);
}).join(' ');

function FlightChart() {
  const time = useMission(s => s.time);
  return <svg viewBox="0 0 230 90" role="img" aria-label={`Perfil ilustrativo: ascenso hasta ${apogeeKm} kilómetros y descenso al Atlántico`}>
    <path d="M5 10H225 M5 42H225 M5 75H225" stroke="#263442" fill="none" strokeDasharray="2 5" />
    <polyline points={chartPoints} fill="none" stroke="#e29c62" strokeWidth="1.5" />
    <circle cx={chartX(time)} cy={chartY(sampleFlight(time).altitudeKm)} r="3.5" fill="#ffb475" />
  </svg>;
}
function Altitude() {
  const metres = useMission(s => Math.ceil(sampleFlight(s.time).altitudeM));
  const low = metres < 1000;
  return <div className="altitude"><span>ALTITUD · ESTIMACIÓN VISUAL</span><strong>{low ? metres : (metres/1000).toFixed(1)}<small>{low ? 'm' : 'km'}</small></strong></div>;
}
function SelectedInstant() {
  return useMission(s => formatTime(s.time));
}
function retryScene() {
  const { time } = missionStore.getSnapshot();
  window.history.replaceState(null, '', '#t=' + time.toFixed(1));
  window.location.reload();
}

function failureDescription(error) {
  if (error.message === 'WebGL 2 unavailable') return 'WebGL 2 no disponible';
  if (error.message === 'WebGL context lost') return 'Se perdió la conexión con la GPU';
  if (/import|module|fetch|network|load/i.test(error.message)) return 'Falló la descarga 3D';
  return 'No se pudo iniciar el 3D';
}

export default function Overlay({ failure }) {
  const view = useMission(s => s.view), ready = useMission(s => s.ready), inspect = useMission(s => s.inspect);
  const chapter = useMission(s => sampleFlight(s.time).chapter);
  const sinkingPlaying = useMission(s => s.sinkingPlaying);
  const sinkingLabel = useMission(s => s.sinking >= sinkingDuration ? 'Repetir hundimiento' : s.sinking > 0 ? 'Continuar hundimiento' : 'Ver hundimiento');
  const finished = useMission(s => s.time >= duration);
  const beforeLaunch = useMission(s => s.time < 0);
  const dialog = useRef();
  const [shareMessage, setShareMessage] = useState('');
  const [shareLink, setShareLink] = useState('');
  async function share() {
    missionStore.pause();
    const url = new URL(window.location.href);
    url.hash = 't=' + Math.round(missionStore.getSnapshot().time * 10) / 10 + (view==='cine' ? '&cam=cine' : '');
    setShareLink(url.href);
    try {
      if (navigator.share) {
        await navigator.share({ title: 'MIURA 1 · La noche que miramos arriba', text: 'Revive el vuelo de MIURA 1. Una experiencia fan creada por Proyingel.', url: url.href });
        setShareMessage('Instante compartido.');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url.href);
        setShareMessage('Enlace al instante copiado.');
      } else setShareMessage('Copia este enlace para compartir el instante.');
    } catch (error) {
      setShareMessage(error.name === 'AbortError' ? 'Puedes compartirlo cuando quieras.' : 'Copia este enlace para compartir el instante.');
    }
  }
  return <div className="interface">
    <header className="site-header">
      <a className="brand" href="#inicio" aria-label="Volver a PLD Space en foco"><span className="brand-symbol" aria-hidden="true">←</span><span>PLD SPACE EN FOCO<small>PROYINGEL</small></span></a>
      <span className="header-mission">MIURA 1 <span>/</span> ARCHIVO DE VUELO</span>
      <button className="share-button" onClick={share}>Compartir <span aria-hidden="true">↗</span></button>
    </header>
    <main className="mission-main">
      <section className="story" aria-labelledby="mission-title">
        <div className="eyebrow"><span className="status-dot" />RECREACIÓN INTERACTIVA · VUELO 01</div>
        <div className="flight-id">PLD SPACE / 07.10.2023</div>
        <h1 id="mission-title">MIURA <span>1</span></h1>
        <div className="story-copy" key={chapter.id}>
          <h2>{chapter.title}</h2>
          <p>{chapter.text}</p>
        </div>
        {beforeLaunch && <button className="launch-cta" disabled={!ready} onClick={() => { missionStore.seek(animation.start); missionStore.toggle(); }} aria-label="Revivir el lanzamiento"><span>Revivir<span className="launch-detail"> el lanzamiento</span></span><span aria-hidden="true">↗</span></button>}
        {finished && !failure && !isGeographic(view) && <div className="sinking-controls">
          <span>HIPÓTESIS · TIEMPO COMPRIMIDO</span>
          <button disabled={!ready} onClick={missionStore.toggleSinking}>{sinkingPlaying ? 'Pausar hundimiento' : sinkingLabel}</button>
        </div>}
        {finished && <div className="next-mission"><span>EL SIGUIENTE CAPÍTULO</span><h3>MIURA 5 <span>↗</span></h3><p>De la demostración suborbital al vuelo orbital.</p><a href="https://www.pldspace.com/en/miura-5-2.html" target="_blank" rel="noreferrer">Sigue el programa en PLD Space</a></div>}
        <div className="story-footer"><span>EL ARENOSILLO, HUELVA</span><span>02:19 CEST · 00:19 UTC</span></div>
      </section>
      <aside className="telemetry" aria-label="Datos de vuelo">
        <div className="instrument-heading"><span className="status-dot" />{finished ? 'FIN DEL RECORRIDO' : 'RECONSTRUCCIÓN DE VUELO'}</div>
        <Altitude />
        <FlightChart />
        <div className="chart-labels"><span>{formatTime(0)}</span><span>{apogeeKm} km máx.</span><span>{formatTime(duration)}</span></div>
        <dl><div><dt>Apogeo publicado</dt><dd>{apogeeKm} km</dd></div><div><dt>Duración publicada</dt><dd>{duration} s</dd></div><div><dt>Altura del vehículo</dt><dd>{decimal(vehicle.height)} m</dd></div><div><dt>Propelentes</dt><dd>{vehicle.propellant}</dd></div></dl>
        <p className="model-note">Trayectoria y tiempos intermedios aproximados. {failure ? 'La vista 2D conserva los controles de reproducción.' : 'Mapa regional a escala real. Arrastra para girar y usa la rueda para acercar.'}</p>
        <button className="sources-button" onClick={() => { missionStore.pause(); dialog.current.showModal(); }}>Datos y fuentes <span aria-hidden="true">↗</span></button>
      </aside>
      {failure ? <div className="view-selector recovery-controls">
        <span role="status">Vista 2D · {failureDescription(failure)}</span>
        <button onClick={retryScene}>Reintentar 3D</button>
      </div> : <div className="view-selector" role="group" aria-label="Vista de cámara">
        {VIEWS.map(id => <button key={id} aria-pressed={view === id} onClick={() => missionStore.setView(id)}>{VIEW_LABELS[id]}</button>)}
      </div>}
      {!failure && isGeographic(view) && <button className="vehicle-focus" aria-pressed={inspect} onClick={() => missionStore.setInspect(!inspect)}>{inspect ? 'Volver al mapa' : 'Seguir MIURA 1 · escala real'}</button>}
      <div className="fan-credit">Una experiencia fan de <a href="https://proyingel.es/" target="_blank" rel="noreferrer">Proyingel</a>.<br />Proyecto independiente, no afiliado a PLD Space.</div>
    </main>
    {shareMessage && <div className="share-feedback" role="status"><span>{shareMessage}</span><input aria-label="Enlace para compartir" readOnly value={shareLink} onFocus={event => event.target.select()} /><button aria-label="Cerrar enlace para compartir" onClick={() => setShareMessage('')}>Cerrar</button></div>}
    <dialog ref={dialog} className="sources-dialog" aria-labelledby="sources-title">
      <button className="dialog-close" onClick={() => dialog.current.close()} aria-label="Cerrar fuentes">×</button>
      <div className="eyebrow">TRANSPARENCIA DE LA RECREACIÓN</div>
      <h2 id="sources-title">Historia real.<br />Trayectoria ilustrativa.</h2>
      <p>Representamos el vuelo del 7 de octubre de 2023, con un apogeo de {apogeeKm} km y una duración de {duration} segundos publicados por PLD Space.</p>
      <h3>Qué es aproximado</h3>
      <p>El modo cine combina dos perspectivas simuladas del mismo vehículo. Las cámaras y sus posiciones son ilustrativas.</p>
      <p>El paracaídas de frenado se abrió durante el vuelo según PLD Space (ponencia A-11, simposio ESA 2024). Aquí su despliegue a T+285 s, diámetro de 6 m y orientación son aproximaciones visuales. El recorrido de 40 km hacia el suroeste es un escenario nominal, no la localización medida del amerizaje. La posición de El Arenosillo es aproximada y el mapa conserva la curvatura terrestre esférica.</p>
      <p>La curva de altitud, el instante de apogeo, la ignición, el corte de motor, la orientación, el recorrido horizontal y el entorno son decisiones de reconstrucción visual. No son telemetría medida ni una predicción física. Se representa el impacto lateral descrito por Raúl Torres. La expansión de la llama del TEPREL-B, la estela, el humo, la nubosidad, el viento, la iluminación nocturna, el giro final y la espuma son ilustrativos. El epílogo representa una posible inmersión completa. Raúl Torres planteó que pudo entrar agua y que el vehículo pudo hundirse total o parcialmente. Se desconocen el tiempo, la orientación y el destino del paracaídas. Los diez segundos del epílogo son una elección narrativa.</p>
      <h3>Por qué no son 153 km</h3>
      <p>La guía de cargas útiles v1.3 incluida en el repositorio describe un ejemplo nominal de 153 km y 750 s (tabla 4-2, página 24). Ese perfil no corresponde al vuelo histórico de SN1.</p>
      <h3>Cartografía regional</h3><p>Base NASA Blue Marble y cobertura IGN de España con detalle progresivo de Huelva y El Arenosillo. PNOA máxima actualidad / mosaico Sentinel-2, CC BY 4.0, © Instituto Geográfico Nacional de España y organismos coproductores. Las imágenes del IGN se consultaron el 10 de septiembre de 2026 y pueden diferir del paisaje del día del lanzamiento. <a href="https://www.ign.es/web/politica-datos" target="_blank" rel="noreferrer">Fuente y licencia IGN</a>.</p><p>La costa de Huelva combina una escena Sentinel-2 del 3 de agosto de 2025 y el relieve del golfo. Los azules representan profundidades de NOAA ETOPO 2022. El agua permanece al nivel del mar. Las cotas del marcador corresponden al recorrido ilustrativo. No son mediciones del vehículo ni datos de navegación.</p>
      <p>En El Arenosillo usamos Copernicus DEM GLO-30, un modelo de superficie que incluye vegetación y edificios. La referencia de la rampa se encuentra a unos 34 m. Se ha nivelado el recinto para colocar el modelo 3D.</p>
      <p>Contains modified Copernicus Sentinel data 2025. <a href={import.meta.env.BASE_URL+'textures/README.md'} target="_blank" rel="noreferrer">Fuentes, transformaciones, licencias y avisos de Copernicus, NOAA e IGN</a>.</p>
      <h3>Fuentes primarias</h3>
      <ul>{missionData.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a><p>{source.detail}</p></li>)}</ul>
      <h3>El camino hasta Huelva</h3><p>Elche: desarrollo y fabricación. Teruel: ensayos. El Arenosillo: lanzamiento. Esta escena se centra en el vuelo, no en un mapa a escala de las instalaciones.</p>
      <h3>Próximo capítulo: MIURA 5</h3><p>El <a href="#vuelo-5?cam=cine">modo cine de MIURA 5</a> sigue las dos etapas en un escenario orbital ilustrativo.</p>
      <p className="model-note">Fuentes consultadas el 9 de septiembre de 2026. Creado por Proyingel como homenaje independiente a la ingeniería de PLD Space. Instante seleccionado: <SelectedInstant />.</p>
    </dialog>
  </div>;
}



