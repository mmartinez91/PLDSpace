import { lazy, Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import Timeline from './components/Timeline';
import Loader from './components/Loader';
import Overlay from './components/Overlay';
import SceneBoundary from './components/SceneBoundary';
import { missionStore } from './utils/missionStore';
import { timeFromHash } from './utils/flightModel';

const Experience = lazy(() => import('./components/Experience'));

export default function App() {
  useEffect(() => {
    const onKey = event => {
      if (event.target.closest('button, input, select, textarea, a, dialog') || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.code === 'Space') { event.preventDefault(); missionStore.toggle(); }
      if (event.code === 'ArrowRight' || event.code === 'ArrowLeft') {
        event.preventDefault(); missionStore.seek(missionStore.getSnapshot().time + (event.code === 'ArrowRight' ? 5 : -5));
      }
    };
    const onVisibility = () => { if (document.hidden) missionStore.pause(); };
    const onHash = () => missionStore.seek(timeFromHash(window.location.hash));
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('hashchange', onHash);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);
  return <div className="app">
    <div className="scene">
      <SceneBoundary>
        <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ fov: 42, near: 0.1, far: 4000, position: [17, 11, 25] }} gl={{ antialias: true, alpha: false }} fallback={<div className="scene-error" role="alert">Tu navegador no dispone de WebGL. Activa la aceleración gráfica para ver la misión.</div>}>
          <Suspense fallback={null}><Experience /></Suspense>
        </Canvas>
      </SceneBoundary>
    </div>
    <div className="scene-shade" aria-hidden="true" />
    <Overlay />
    <Timeline />
    <Loader />
  </div>;
}

