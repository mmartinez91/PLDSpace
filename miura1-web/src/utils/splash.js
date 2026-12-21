import { missionData } from '../data/missionData.js';
import { trackYaw } from './vehiclePose.js';

export const impactYaw = trackYaw(missionData.route.bearingDeg);
export const stillAge = 1.35;

// A short visual coda with the mission clock fixed at the published duration.
export function impactAge(time, previous, delta, replay) {
  if (time < missionData.duration) return 0;
  return replay ? Math.min(stillAge,previous+Math.min(delta,.07)) : stillAge;
}

export function sprayDrop(i, age) {
  const x = (i*59%521)/43-6;
  const t = age-.1*(x+6)/12-.09*(i%13)/13;
  const speed = 2.4+5.9*(.5+.5*Math.sin(i*37.091));
  const y = t*(speed-4.905*t);
  if (t<=0 || y<=0) return null;
  const side = i%2 ? 1 : -1;
  return {
    x: x+t*(.65+Math.sin(i)),
    y,
    z: side*(.27+t*(1.3+2.9*(.5+.5*Math.cos(i*13.47)))),
    size: .017+.062*(i%11)/10,
    angle: side*Math.atan2(3,speed-9.81*t),
  };
}
