import { missionData } from '../data/missionData.js';
import { smoothstep } from './trajectory.js';

export function nightLighting({ time, altitudeM }) {
  const { ignition, cutoff } = missionData.animation;
  const burn = smoothstep((time-ignition)/-ignition) * smoothstep((cutoff-time)/.45);
  const pad = 1-smoothstep(altitudeM/95);
  const high = smoothstep(altitudeM/26000);
  return {
    ambient: .54 + .23*pad - .19*high,
    key: 1.65 + .95*pad,
    warm: .12 + .36*pad + burn*(1.1 + .06*Math.sin(time*23)),
    glow: pad*burn,
  };
}
