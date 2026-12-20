import { advanceTime, sanitizeTime, timeFromHash } from './flightModel.js';
import { missionData } from '../data/missionData.js';

export const VIEWS = ['cinematic', 'wide', 'spain', 'regional', 'cine'];
export const isGeographic = view => view === 'spain' || view === 'regional';
const { start } = missionData.animation;

export function createMissionStore(initialTime = start) {
  let snapshot = { time: sanitizeTime(initialTime), playing: false, rate: 5, view: 'cinematic', inspect: false, ready: false };
  const listeners = new Set();
  const update = patch => {
    if (Object.keys(patch).every(key => snapshot[key] === patch[key])) return;
    snapshot = { ...snapshot, ...patch };
    listeners.forEach(listener => listener());
  };
  return {
    getSnapshot: () => snapshot,
    subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener); },
    seek: time => update({ time: sanitizeTime(time), playing: false }),
    setReady: ready => update({ ready }),
    setInspect: inspect => update({ inspect: Boolean(inspect) }),
    setView: view => { if (VIEWS.includes(view)) update({ view }); },
    setRate: rate => { if ([1, 5, 10].includes(rate)) update({ rate }); },
    pause: () => update({ playing: false }),
    toggle: () => {
      if (!snapshot.ready) return;
      update({ playing: !snapshot.playing, time: snapshot.time >= missionData.duration ? start : snapshot.time });
    },
    tick: delta => {
      if (!snapshot.playing || !snapshot.ready || !Number.isFinite(delta)) return;
      const time = advanceTime(snapshot.time, delta, snapshot.rate);
      update({ time, playing: time < missionData.duration });
    },
  };
}
export const missionStore = createMissionStore(typeof window === 'undefined' ? start : timeFromHash(window.location.hash));


