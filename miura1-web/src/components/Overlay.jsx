import { useRef, useState } from 'react';
import { missionData } from '../data/missionData';
import { useMission } from '../utils/useMission';
import { missionStore } from '../utils/missionStore';
import { sampleFlight, formatTime } from '../utils/flightModel';

function FlightChart({ time }) {
  const points = Array.from({ length: 103 }, (_, i) => {
    const t = i * 3;
    return [(t / 306) * 220 + 5, 75 - sampleFlight(t).altitudeKm / 46 * 65];
  });
  const sample = sampleFlight(time);
  return <svg viewBox="0 0 230 90" role="img" aria-label="Perfil ilustrativo: ascenso hasta 46 kilómetros y descenso al Atlántico">
    <path d="M5 10H225 M5 42H225 M5 75H225" stroke="#263442" fill="none" strokeDasharray="2 5" />
    <polyline points={points.map(p => p.join(',')).join(' ')} fill="none" stroke="#e29c62" strokeWidth="1.5" />
    <circle cx={Math.max(0, time) / 306 * 220 + 5} cy={75 - sample.altitudeKm / 46 * 65} r="3.5" fill="#ffb475" />
  </svg>;
}
export default function Overlay() {
  const { time, view, ready, inspect } = useMission();
  const flight = sampleFlight(time);
  const dialog = useRef();
  const [shareMessage, setShareMessage] = useState('');
  const [shareLink, setShareLink] = useState('');
  async function share() {
    missionStore.pause();
    const url = new URL(window.location.href);
    url.hash = 't=' + Math.round(time);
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
      <a className="brand" href="https://proyingel.es/" target="_blank" rel="noreferrer"><span className="brand-symbol" aria-hidden="true">p/</span><span>PROYINGEL<small>EXPERIENCIAS</small></span></a>
      <span className="header-mission">MIURA 1 <span>/</span> ARCHIVO DE VUELO</span>
      <button className="share-button" onClick={share}>Compartir <span aria-hidden="true">↗</span></button>
    </header>
    <main className="mission-main">
      <section className="story" aria-labelledby="mission-title">
        <div className="eyebrow"><span className="status-dot" />RECREACIÓN INTERACTIVA · VUELO 01</div>
        <div className="flight-id">PLD SPACE / 07.10.2023</div>
        <h1 id="mission-title">MIURA <span>1</span></h1>
        <div className="story-copy" key={flight.chapter.id}>
          <h2>{flight.chapter.title}</h2>
          <p>{flight.chapter.text}</p>
        </div>
        {time < 0 && <button className="launch-cta" disabled={!ready} onClick={() => { missionStore.seek(-10); missionStore.toggle(); }}>Revivir el lanzamiento <span aria-hidden="true">↗</span></button>}
        {flight.finished && <div className="next-mission"><span>EL SIGUIENTE CAPÍTULO</span><h3>MIURA 5 <span>↗</span></h3><p>De la demostración suborbital al vuelo orbital.</p><a href="https://www.pldspace.com/en/miura-5-2.html" target="_blank" rel="noreferrer">Sigue el programa en PLD Space</a></div>}
        <div className="story-footer"><span>EL ARENOSILLO, HUELVA</span><span>02:19 CEST · 00:19 UTC</span></div>
      </section>
      <aside className="telemetry" aria-label="Datos de vuelo">
        <div className="instrument-heading"><span className="status-dot" />{flight.finished ? 'FIN DEL RECORRIDO' : 'RECONSTRUCCIÓN DE VUELO'}</div>
        <div className="altitude"><span>ALTITUD · ESTIMACIÓN VISUAL</span><strong>{flight.altitudeKm.toFixed(1)}<small>km</small></strong></div>
        <FlightChart time={time} />
        <div className="chart-labels"><span>T+00:00</span><span>46 km máx.</span><span>T+05:06</span></div>
        <dl><div><dt>Apogeo publicado</dt><dd>46 km</dd></div><div><dt>Duración publicada</dt><dd>306 s</dd></div><div><dt>Altura del vehículo</dt><dd>12,5 m</dd></div><div><dt>Propelentes</dt><dd>LOX / queroseno</dd></div></dl>
        <p className="model-note">Trayectoria y tiempos intermedios aproximados. Mapa regional a escala real; marcador ampliado. Arrastra para girar y usa la rueda para acercar.</p>
        <button className="sources-button" onClick={() => { missionStore.pause(); dialog.current.showModal(); }}>Datos y fuentes <span aria-hidden="true">↗</span></button>
      </aside>
      <div className="view-selector" role="group" aria-label="Vista de cámara">
        <button aria-pressed={view === 'cinematic'} onClick={() => missionStore.setView('cinematic')}>Cinemática</button>
        <button aria-pressed={view === 'wide'} onClick={() => missionStore.setView('wide')}>Panorámica</button>
        <button aria-pressed={view === 'spain'} onClick={() => missionStore.setView('spain')}>España</button>
        <button aria-pressed={view === 'regional'} onClick={() => missionStore.setView('regional')}>Trayectoria</button>
      </div>
      {['spain', 'regional'].includes(view) && <button className="vehicle-focus" aria-pressed={inspect} onClick={() => missionStore.setInspect(!inspect)}>{inspect ? 'Volver al mapa' : 'Seguir MIURA 1 · escala real'}</button>}
      <div className="fan-credit">Una experiencia fan de <a href="https://proyingel.es/" target="_blank" rel="noreferrer">Proyingel</a>.<br />Proyecto independiente, no afiliado a PLD Space.</div>
    </main>
    {shareMessage && <div className="share-feedback" role="status"><span>{shareMessage}</span><input aria-label="Enlace para compartir" readOnly value={shareLink} onFocus={event => event.target.select()} /><button aria-label="Cerrar enlace para compartir" onClick={() => setShareMessage('')}>Cerrar</button></div>}
    <dialog ref={dialog} className="sources-dialog" aria-labelledby="sources-title">
      <button className="dialog-close" onClick={() => dialog.current.close()} aria-label="Cerrar fuentes">×</button>
      <div className="eyebrow">TRANSPARENCIA DE LA RECREACIÓN</div>
      <h2 id="sources-title">Historia real.<br />Trayectoria ilustrativa.</h2>
      <p>Representamos el vuelo del 7 de octubre de 2023, con un apogeo de 46 km y una duración de 306 segundos publicados por PLD Space.</p>
      <h3>Qué es aproximado</h3>
      <p>El paracaídas de frenado se abrió durante el vuelo según PLD Space (ponencia A-11, simposio ESA 2024). Aquí su despliegue a T+285 s, diámetro de 6 m y orientación son aproximaciones visuales. El recorrido de 40 km hacia el suroeste es un escenario nominal, no la localización medida del amerizaje. La posición de El Arenosillo es aproximada y el mapa conserva la curvatura terrestre esférica.</p>
      <p>La curva de altitud, el instante de apogeo, la ignición, el corte de motor, la orientación, el recorrido horizontal y el entorno son decisiones de reconstrucción visual. No son telemetría medida ni una predicción física. No se escenifica una recuperación exitosa del vehículo.</p>
      <h3>Por qué no son 153 km</h3>
      <p>La guía de cargas útiles v1.3 incluida en el repositorio describe un ejemplo nominal de 153 km y 750 s (tabla 4-2, página 24). Ese perfil no corresponde al vuelo histórico de SN1.</p>
      <h3>Cartografía regional</h3><p>Base NASA Blue Marble y cobertura IGN de España con detalle progresivo de Huelva y El Arenosillo. PNOA máxima actualidad / mosaico Sentinel-2, CC BY 4.0, © Instituto Geográfico Nacional de España y organismos coproductores. Imágenes consultadas el 10 de septiembre de 2026; no corresponden necesariamente al día del lanzamiento ni representan relieve en 3D. <a href="https://www.ign.es/web/politica-datos" target="_blank" rel="noreferrer">Fuente y licencia IGN</a>.</p><h3>Fuentes primarias</h3>
      <ul>{missionData.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a><p>{source.detail}</p></li>)}</ul>
      <h3>El camino hasta Huelva</h3><p>Elche: desarrollo y fabricación. Teruel: ensayos. El Arenosillo: lanzamiento. Esta escena se centra en el vuelo, no en un mapa a escala de las instalaciones.</p>
      <h3>Próximo capítulo: MIURA 5</h3><p>Una futura simulación necesitará su propio vehículo, etapas y perfil orbital. No atribuimos al programa una fecha de lanzamiento confirmada.</p>
      <p className="model-note">Fuentes consultadas el 9 de septiembre de 2026. Creado por Proyingel como homenaje independiente a la ingeniería de PLD Space. Instante seleccionado: {formatTime(time)}.</p>
    </dialog>
  </div>;
}



