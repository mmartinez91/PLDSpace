import { missionData, chapters } from '../data/missionData.js';
import { destination, surfacePosition, trackOffset } from './geography.js';
import { bodyCentre, trackYaw } from './vehiclePose.js';

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const smoothstep = value => { const p = clamp(value, 0, 1); return p * p * (3 - 2 * p); };
export function sanitizeTime(value) {
  return Number.isFinite(value) ? clamp(value, missionData.animation.start, missionData.duration) : missionData.animation.start;
}
// Monotone Hermite segments preserve position and vertical velocity at the knots.
// Interior knots and attitude are illustrative, not measured flight telemetry.
const knots = [
  [0, 0, 0], [30, 1.5, 0.12], [missionData.animation.cutoff, 29, 0.40],
  [missionData.animation.apogee, missionData.apogeeKm, 0], [240, 15, -0.55],
  [missionData.animation.recovery, 1.5, -0.12], [missionData.duration, 0, 0],
];
function altitudeAt(t) {
  if (t <= 0 || t >= missionData.duration) return 0;
  const end = knots.findIndex(k => k[0] > t);
  const [t0, h0, v0] = knots[end - 1];
  const [t1, h1, v1] = knots[end];
  const dt = t1 - t0, u = (t - t0) / dt;
  return (2*u**3 - 3*u**2 + 1)*h0 + (u**3 - 2*u**2 + u)*dt*v0
    + (-2*u**3 + 3*u**2)*h1 + (u**3 - u**2)*dt*v1;
}
export function sampleFlight(value) {
  const time = sanitizeTime(value);
  const { ignition, cutoff, apogee, recovery } = missionData.animation;
  const altitudeKm = Math.max(0, altitudeAt(time));
  const chapter = [...chapters].reverse().find(c => time >= c.time) ?? chapters[0];
  const parachute = smoothstep((time - recovery) / missionData.recovery.inflationSeconds);
  const ballisticTilt = time < apogee ? -0.30 * smoothstep(time / cutoff)
    : -0.30 - 2.45 * smoothstep((time - apogee) / (recovery - apogee));
  const tilt = ballisticTilt * (1 - parachute) - 0.2 * parachute;
  // 40km downrange is a nominal scenario, not a measured SN1 impact location.
  const downrangeM = missionData.route.downrangeM * smoothstep(time / missionData.duration);
  const { bearingDeg } = missionData.route;
  const { lat, lon } = destination(downrangeM, bearingDeg);
  return {
    time, altitudeKm, chapter, progress: (time - missionData.animation.start) / (missionData.duration - missionData.animation.start),
    engineOn: time >= ignition && time < cutoff,
    finished: time >= missionData.duration,
    altitudeM: altitudeKm * 1000, downrangeM, lat, lon, parachute, tilt,
    ecef: surfacePosition(lat, lon, altitudeKm * 1000),
    // Route displacement from the pad and body yaw, both in the [east, up, south] local frame.
    track: trackOffset(downrangeM, bearingDeg), yaw: trackYaw(bearingDeg),
    // Camera-relative local frame: vehicle, rig and terrain all use metres.
    x: 0, y: bodyCentre(altitudeKm * 1000, tilt), z: 0,
  };
}
export function formatTime(value) {
  const t = sanitizeTime(value);
  const seconds = Math.floor(Math.abs(t) + 1e-7);
  return 'T' + (t < 0 ? '−' : '+') + String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}
export function timeFromHash(hash) {
  const value = new URLSearchParams(hash.replace(/^#/, '')).get('t');
  return value !== null && value.trim() !== '' ? sanitizeTime(Number(value)) : missionData.animation.start;
}
export function advanceTime(time, delta, rate) {
  return sanitizeTime(time + Math.max(0, delta) * rate);
}

