import { smoothstep } from './trajectory.js';

// Cinematic time after splashdown, independent of SN1's published flight clock.
export const sinkingDuration = 10;

export function sinkingPose(seconds) {
  const settle = smoothstep(seconds/2.5);
  const flood = smoothstep((seconds-2)/7);
  const pitch = .29*Math.sin(Math.PI*flood);
  return {
    heave: seconds===0 ? 0 : settle*(.13*Math.sin(seconds*2.7)-.56)-4.5*flood**2,
    pitch,
    collapse: smoothstep(seconds/4.5),
    drift: 1.65*smoothstep(seconds/8),
  };
}
