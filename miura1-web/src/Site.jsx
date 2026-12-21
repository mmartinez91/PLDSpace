import { lazy, Suspense, useEffect, useSyncExternalStore } from 'react';
import Archive from './components/Archive';
import { projects } from './data/projects';

const OrbitalFlight = lazy(() => import('./components/OrbitalFlight.jsx'));
const Flight = lazy(() => import('./App.jsx'));
function subscribe(listener) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

export default function Site() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1));
  const orbital = hash.split('?')[0] === 'vuelo-5';
  const flight = new URLSearchParams(hash).has('t');
  const project = projects.find(p => p.id === hash);
  const route = (project || ['banco-5', 'ensayos-5', 'cronologia', 'fuentes', 'proyectos'].includes(hash)) ? hash : 'inicio';
  useEffect(() => {
    const section = orbital ? 'MIURA 5 · Simulador orbital' : flight ? 'MIURA 1 · Simulador de vuelo' : route === 'banco-5' ? 'TEPREL-C · Teruel' : route === 'ensayos-5' ? 'MIURA 5 · Ensayos' : project?.name;
    document.title = [section, 'PLD Space en foco · Manuel Martínez | Proyingel'].filter(Boolean).join(' · ');
    window.scrollTo(0, 0);
  }, [orbital, flight, project, route]);
  if (orbital) return <Suspense fallback={<div className="loading-notice">Preparando el vuelo…</div>}><OrbitalFlight key={hash} /></Suspense>;
  if (flight) return <Suspense fallback={<div className="loading-notice">Preparando el vuelo…</div>}><Flight /></Suspense>;
  return <Archive key={route} route={route}/>;
}
