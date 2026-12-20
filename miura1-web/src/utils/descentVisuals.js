import { missionData } from '../data/missionData.js';
import { smoothstep } from './trajectory.js';

// Cinematic timing only. Pay out lines before the fabric takes its full width.
export function canopyPose(time) {
  const elapsed = Math.max(0,time-missionData.animation.recovery);
  const u = elapsed/missionData.recovery.inflationSeconds;
  const stretch = smoothstep(u/.4);
  const fill = smoothstep((u-.24)/.76);
  return {
    length: 15*stretch,
    spread: .065*stretch+.935*fill,
    depth: stretch*(1+.34*(1-fill)+.025*fill*Math.sin(elapsed*3)),
    lean: stretch*(.075*Math.sin(elapsed*.77)+.035),
  };
}
