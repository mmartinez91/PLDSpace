import { useSyncExternalStore } from 'react';
import { missionStore } from './missionStore.js';
const whole = snapshot => snapshot;
// Selectors must return primitives or stable references; the component
// re-renders only when the selected value changes, not on every clock tick.
export function useMission(selector = whole) {
  return useSyncExternalStore(missionStore.subscribe, () => selector(missionStore.getSnapshot()));
}

