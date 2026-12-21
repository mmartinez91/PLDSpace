import { advanceTime, sanitizeTime, timeFromHash } from './flightModel.js';
import { missionData } from '../data/missionData.js';
import { sinkingDuration } from './sinking.js';

export const VIEWS = ['cinematic', 'wide', 'spain', 'regional', 'cine'];
export const isGeographic = view => view === 'spain' || view === 'regional';
const initialEpilogue = { sinking: 0, sinkingPlaying: false };
const { start } = missionData.animation;

export function createMissionStore(initialTime = start) {
  let snapshot = { ...initialEpilogue, time: sanitizeTime(initialTime), playing: false, rate: 5, view: 'cinematic', inspect: false, ready: false };
  const listeners = new Set();
  const update = patch => {
    if (Object.keys(patch).every(key => snapshot[key] === patch[key])) return;
    snapshot = { ...snapshot, ...patch };
    listeners.forEach(listener => listener());
  };
  return {
    getSnapshot: () => snapshot,
    subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener); },
    seek: time => update({ ...initialEpilogue, time: sanitizeTime(time), playing: false }),
    setReady: ready => update({ ready }),
    setInspect: inspect => update({ inspect: Boolean(inspect) }),
    setView: view => { if (VIEWS.includes(view)) update({ view, ...(isGeographic(view) ? initialEpilogue : {}) }); },
    setRate: rate => { if ([1, 5, 10].includes(rate)) update({ rate }); },
    pause: () => update({ playing: false, sinkingPlaying: false }),
    toggleSinking: () => {
      if (!snapshot.ready || snapshot.time !== missionData.duration || isGeographic(snapshot.view)) return;
      update({
        sinking: snapshot.sinking >= sinkingDuration ? 0 : snapshot.sinking,
        sinkingPlaying: !snapshot.sinkingPlaying,
      });
    },
    tickSinking: delta => {
      if (!snapshot.sinkingPlaying || !snapshot.ready || !Number.isFinite(delta)) return;
      const sinking = Math.min(sinkingDuration,snapshot.sinking+Math.max(0,Math.min(delta,.12)));
      update({ sinking, sinkingPlaying: sinking<sinkingDuration });
    },
    toggle: () => {
      if (!snapshot.ready) return;
      update({ ...initialEpilogue, playing: !snapshot.playing, time: snapshot.time >= missionData.duration ? start : snapshot.time });
    },
    tick: delta => {
      if (!snapshot.playing || !snapshot.ready || !Number.isFinite(delta)) return;
      const time = advanceTime(snapshot.time, delta, snapshot.rate);
      update({ time, playing: time < missionData.duration });
    },
  };
}
export const missionStore = createMissionStore(typeof window === 'undefined' ? start : timeFromHash(window.location.hash));


