import { missionData } from '../data/missionData.js';

const { animation, dynamics, duration, recovery, route } = missionData;
const { gravity, scaleHeight, drag, chuteDrag, pitchStart } = dynamics;
const { cutoff, apogee } = animation;
const peak = missionData.apogeeKm * 1000;
const coastTime = apogee - cutoff;
const cutoffSpeed = gravity * coastTime;
const cutoffHeight = peak - gravity * coastTime ** 2 / 2;

export function smoothstep(value) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

const brakes = missionData.airbrakes;
export const brakeOpening = t => smoothstep((t - brakes.start) / brakes.openingSeconds);
export const inflation = t => smoothstep((t - animation.recovery) / recovery.inflationSeconds);

// Downward speed is positive. Drag increases with air density and canopy area.
function acceleration(t, height, speed) {
  const resistance = drag + brakes.drag * brakeOpening(t) + chuteDrag * inflation(t) ** 2;
  return gravity - resistance * Math.exp(-height / scaleHeight) * speed ** 2;
}

// Fixed midpoint integration once per page, independent of render FPS and seek order.
const hz = 20;
const heights = new Float64Array((duration - apogee) * hz + 1);
heights[0] = peak;
const speeds = new Float64Array(heights.length);
for (let i = 0; i < heights.length - 1; i++) {
  const t = apogee + i / hz;
  const speed = speeds[i];
  const midSpeed = speed + acceleration(t, heights[i], speed) / (2 * hz);
  const midHeight = heights[i] - speed / (2 * hz);
  heights[i + 1] = heights[i] - midSpeed / hz;
  speeds[i + 1] = speed + acceleration(t + 0.5 / hz, midHeight, midSpeed) / hz;
}

export function altitudeAt(t) {
  if (t <= 0 || t >= duration) return 0;
  if (t < cutoff) {
    // Smooth powered climb with zero initial speed and a tangent ballistic coast.
    const u = t / cutoff;
    return u ** 2 * (cutoffHeight * (3 - 2 * u) + cutoffSpeed * cutoff * (u - 1));
  }
  if (t <= apogee) return peak - gravity * (apogee - t) ** 2 / 2;
  const index = (t - apogee) * hz;
  const i = Math.floor(index);
  const u = index - i;
  const delta = heights[i + 1] - heights[i];
  // Cubic interpolation matches both endpoint velocities across integration steps.
  return heights[i] + delta * smoothstep(u)
    + u * (1 - u) * (u * speeds[i + 1] - (1 - u) * speeds[i]) / hz;
}

// Integrate a smooth velocity ramp, a coast and progressive atmospheric braking.
const rampArea = u => u ** 3 * (1 - u / 2);
const climb = cutoff - pitchStart;
const braking = animation.recovery - apogee;
const cruiseSpeed = route.downrangeM / (climb / 2 + coastTime + braking / 2);
export function downrangeAt(t) {
  if (t <= pitchStart) return 0;
  if (t < cutoff) return cruiseSpeed * climb * rampArea((t - pitchStart) / climb);
  if (t < apogee) return cruiseSpeed * (climb / 2 + t - cutoff);
  const remaining = Math.max(0, (animation.recovery - t) / braking);
  return route.downrangeM - cruiseSpeed * braking * rampArea(remaining);
}

export function attitudeAt(t) {
  const lean = Math.atan2(cruiseSpeed, cutoffSpeed);
  if (t < cutoff) return -lean * smoothstep((t - pitchStart) / climb);
  const arc = -Math.atan2(cruiseSpeed, gravity * (apogee - t));
  // Gradually turn toward the suspension point before the lines tighten.
  const settle = smoothstep((t - animation.recovery + 30) / (30 + recovery.inflationSeconds));
  const elapsed = Math.max(0, t - animation.recovery);
  const swing = 0.16 * Math.exp(-elapsed / 12) * Math.cos(elapsed * 0.8);
  // The reported side impact constrains only the final pose, not the turn history.
  const roll = smoothstep((t - duration + 12) / 12);
  return (arc * (1 - settle) - swing * settle) * (1 - roll) - roll * Math.PI / 2;
}
