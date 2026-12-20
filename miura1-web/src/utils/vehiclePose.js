import { missionData } from '../data/missionData.js';
import { smoothstep } from './trajectory.js';
// Conservative rotated bounding box, including fins: half height 6.25m, half width 0.82m.
export function verticalExtent(tilt) {
  return Math.abs(Math.cos(tilt)) * 6.25 + Math.abs(Math.sin(tilt)) * 0.82;
}
export function bodyCentre(altitudeM, tilt) {
  // The illustrative altitude is the lower envelope clearance above the local sea.
  return Math.max(0, altitudeM) + verticalExtent(tilt);
}
// Yaw about local up that turns the body's lean (+x before yaw) towards the route bearing,
// in the [east, up, south] frame. Rotation order: tilt about z first, then this yaw.
export const trackYaw = bearingDeg => (90 - bearingDeg) * Math.PI / 180;
export function noseOffset(tilt, yaw, halfLength = 6.25) {
  const forward = -Math.sin(tilt) * halfLength;
  return [forward * Math.cos(yaw), Math.cos(tilt) * halfLength, -forward * Math.sin(yaw)];
}
export function cameraPose(flight, mobile = false, wide = false) {
  // Ease out before deployment, keeping both the canopy and the vehicle in frame.
  const { recovery } = missionData.animation;
  const reveal = smoothstep((flight.time - recovery + 6) / (6 + missionData.recovery.inflationSeconds));
  const ascent = smoothstep(flight.altitudeKm / missionData.apogeeKm);
  const base = mobile ? 34 : 25;
  const approach = smoothstep((flight.time - missionData.duration + 9)/9);
  const distance = wide ? 105 : base + (54 - base) * reveal - 17 * approach;
  const takeUp = smoothstep((flight.time - recovery + .5)/2.3);
  const targetY = flight.y + (9 - 3 * approach) * takeUp;
  return {
    position: [distance * (0.65 + 0.23 * ascent), targetY + (wide ? 45 : 6 - 4 * ascent), distance],
    target: [mobile ? 0 : -5, targetY, 0],
  };
}

