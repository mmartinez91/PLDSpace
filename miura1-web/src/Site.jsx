import { lazy, Suspense, useEffect, useSyncExternalStore } from 'react';
import Archive from './components/Archive';
import { projects } from './data/projects';

const Flight = lazy(() => import('./App.jsx'));
function subscribe(listener) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

export default function Site() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1));
  const flight = new URLSearchParams(hash).has('t');
  const project = projects.find(p => p.id === hash);
  const route = (project || ['cronologia', 'fuentes', 'proyectos'].includes(hash)) ? hash : 'inicio';
  useEffect(() => {
    document.title = flight ? 'MIURA 1 · Simulador de vuelo' : (project ? project.name + ' · ' : '') + 'Órbita · Proyectos de PLD Space';
    window.scrollTo(0, 0);
  }, [flight, project, route]);
  if (flight) return <Suspense fallback={<div className="loading-notice">Preparando el vuelo…</div>}><Flight /></Suspense>;
  return <Archive key={route} route={route}/>;
}
