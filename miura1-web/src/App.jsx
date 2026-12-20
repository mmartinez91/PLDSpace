import { lazy, Suspense, useEffect, useState } from 'react';
import FlightProfile from './components/FlightProfile';
import Timeline from './components/Timeline';
import Overlay from './components/Overlay';
import SceneBoundary from './components/SceneBoundary';
import { missionStore } from './utils/missionStore';
import { useMission } from './utils/useMission';
import { impactShot, shotNames, suborbitalShot } from './utils/suborbitalCinema';
import { timeFromHash } from './utils/flightModel';

const Scene = lazy(() => import('./components/Scene'));

function CameraLabels() {
  const main = useMission(s => suborbitalShot(s.time).main);
  const inset = useMission(s => suborbitalShot(s.time).inset);
  const impact = useMission(s => impactShot(s.time));
  return <>
    <span className="sn1-shot">CINE · {shotNames[main]}</span>
    <div className="sn1-preview" data-impact={impact}><span>{shotNames[inset]}</span></div>
  </>;
}

export default function App() {
  const cinema = useMission(s => s.view==='cine');
  const [failure, setFailure] = useState(null);
  useEffect(() => {
    const onKey = event => {
      if (event.target.closest('button, input, select, textarea, a, dialog') || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.code === 'Space') { event.preventDefault(); missionStore.toggle(); }
      if (event.code === 'ArrowRight' || event.code === 'ArrowLeft') {
        event.preventDefault(); missionStore.seek(missionStore.getSnapshot().time + (event.code === 'ArrowRight' ? 5 : -5));
      }
    };
    const onVisibility = () => { if (document.hidden) missionStore.pause(); };
    const onHash = () => {
      missionStore.seek(timeFromHash(window.location.hash));
      missionStore.setView(new URLSearchParams(location.hash.slice(1)).get('cam')==='cine' ? 'cine' : 'cinematic');
    };
    onHash();
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('hashchange', onHash);
    return () => {
      missionStore.pause();
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);
  return <div className={cinema && !failure ? "app sn1-cinema" : "app"}>
    <div className="scene">
      {failure ? <FlightProfile /> : (
        <SceneBoundary onFailure={setFailure}>
          <Suspense fallback={<div className="loading-notice" role="status">Preparando la escena · 0%</div>}>
            <Scene onFailure={setFailure} />
          </Suspense>
        </SceneBoundary>
      )}
      {cinema && !failure && <CameraLabels />}
    </div>
    <div className="scene-shade" aria-hidden="true" />
    <Overlay failure={failure} />
    <Timeline />
  </div>;
}

