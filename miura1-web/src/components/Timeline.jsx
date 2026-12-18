import { chapters, missionData } from '../data/missionData';
import { missionStore } from '../utils/missionStore';
import { useMission } from '../utils/useMission';
import { formatTime, sampleFlight } from '../utils/flightModel';

export default function Timeline() {
  const { time, playing, rate, ready } = useMission();
  const flight = sampleFlight(time);
  return <footer className="mission-controls">
    <div className="transport">
      <button className="play-button" onClick={missionStore.toggle} disabled={!ready} aria-label={playing ? 'Pausar misión' : flight.finished ? 'Repetir misión' : 'Reproducir misión'}>
        <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span><span>{playing ? 'Pausar' : flight.finished ? 'Repetir' : 'Reproducir'}</span>
      </button>
      <button className="restart-button" onClick={() => missionStore.seek(missionData.animation.start)} aria-label="Volver al inicio">↺</button>
      <label className="speed-label">Velocidad
        <select aria-label="Velocidad de reproducción" value={rate} onChange={event => missionStore.setRate(Number(event.target.value))}>
          <option value={1}>1×</option><option value={5}>5×</option><option value={10}>10×</option>
        </select>
      </label>
      <div className="mission-clock"><span>{formatTime(time)}</span><small>/ {formatTime(missionData.duration)}</small></div>
      <span className="control-hint">ESPACIO pausa · ← → explora</span>
    </div>
    <input className="mission-range" type="range" aria-label="Tiempo de misión" aria-valuetext={formatTime(time)} min={missionData.animation.start} max={missionData.duration} step={0.1} value={time} onChange={event => missionStore.seek(Number(event.target.value))} style={{ '--progress': flight.progress * 100 + '%' }} />
    <nav className="chapter-nav" aria-label="Fases de la misión">
      {chapters.map((chapter, index) => <button key={chapter.id} onClick={() => missionStore.seek(chapter.time)} aria-current={flight.chapter.id === chapter.id ? 'step' : undefined}>
        <span className="chapter-number">0{index + 1}</span>{chapter.label}
      </button>)}
    </nav>
  </footer>;
}

