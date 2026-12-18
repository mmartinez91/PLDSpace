import { missionData, chapters } from '../data/missionData.js';
import { destination, surfacePosition, trackOffset } from './geography.js';
import { bodyCentre, trackYaw } from './vehiclePose.js';
import { altitudeAt, downrangeAt, attitudeAt, inflation, brakeOpening } from './trajectory.js';
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export { smoothstep } from './trajectory.js';
export function sanitizeTime(value) {
  return Number.isFinite(value) ? clamp(value, missionData.animation.start, missionData.duration) : missionData.animation.start;
}
// Share one snapshot across the HUD, camera, model and effects per mission time.
let lastFlight;
export function sampleFlight(value) {
  const time = sanitizeTime(value);
  if (lastFlight?.time === time) return lastFlight;
  const { ignition, cutoff } = missionData.animation;
  const altitudeKm = altitudeAt(time) / 1000;
  const chapter = chapters.findLast(c => time >= c.time) ?? chapters[0];
  const parachute = inflation(time);
  const tilt = attitudeAt(time);
  const downrangeM = downrangeAt(time);
  const { bearingDeg } = missionData.route;
  const { lat, lon } = destination(downrangeM, bearingDeg);
  lastFlight = {
    time, altitudeKm, chapter, progress: (time - missionData.animation.start) / (missionData.duration - missionData.animation.start),
    engineOn: time >= ignition && time < cutoff,
    finished: time >= missionData.duration,
    altitudeM: altitudeKm * 1000, downrangeM, lat, lon, parachute, tilt, airbrakes: brakeOpening(time),
    ecef: surfacePosition(lat, lon, altitudeKm * 1000),
    // Route displacement from the pad and body yaw, both in the [east, up, south] local frame.
    track: trackOffset(downrangeM, bearingDeg), yaw: trackYaw(bearingDeg),
    // Camera-relative local frame: vehicle, rig and terrain all use metres.
    x: 0, y: bodyCentre(altitudeKm * 1000, tilt), z: 0,
  };
  return lastFlight;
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

