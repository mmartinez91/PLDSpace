import { useSyncExternalStore } from 'react';
import { missionStore } from './missionStore.js';
export function useMission() {
  return useSyncExternalStore(missionStore.subscribe, missionStore.getSnapshot);
}

