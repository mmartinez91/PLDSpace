import { missionData } from '../data/missionData.js';
import { altitudeAt, downrangeAt, attitudeAt, smoothstep } from './trajectory.js';
import { bodyCentre, noseOffset } from './vehiclePose.js';

const { ignition, cutoff } = missionData.animation;
export const trailLifetime = 1.6;

export function combustion({ time, altitudeKm }) {
  const power = smoothstep((time-ignition)/-ignition)*smoothstep((cutoff-time)/.45);
  const heat = smoothstep((time-ignition)/5)*Math.exp(-Math.max(0,time-cutoff)/2.5);
  return { power, heat, expansion: 1-Math.exp(-altitudeKm/9) };
}

// Sample past nozzle locations in the moving camera frame. The widening,
// drift and fading of the exhaust are artistic, not measured flight data.
export function wakePoint(flight, age) {
  const emitted = flight.time-age;
  if (emitted<=0 || emitted>=cutoff || age>=trailLifetime) return null;
  const altitude = altitudeAt(emitted);
  const tilt = attitudeAt(emitted);
  const delta = downrangeAt(emitted)-flight.downrangeM;
  const [x,y,z] = noseOffset(tilt,flight.yaw,missionData.vehicle.height/2+4+age*18);
  const spread = age*(2+(altitude/1000)*.22);
  return {
    x: delta*Math.cos(flight.yaw)-x+age*2.4,
    y: bodyCentre(altitude,tilt)-y+age*.6,
    z: -delta*Math.sin(flight.yaw)-z+age*.7,
    size: .64+spread+(altitude/1000)*.14,
    opacity: smoothstep(emitted/4)*smoothstep((cutoff-emitted)/.45)*
      (1-smoothstep(age/trailLifetime))*Math.exp(-(altitude/1000)/12),
  };
}
