import test from 'node:test';
import assert from 'node:assert/strict';
import { surfacePosition, destination, toLocal, trackOffset, EARTH_RADIUS_M, LAUNCH_SITE } from '../src/utils/geography.js';
import { sampleFlight } from '../src/utils/flightModel.js';
import { verticalExtent, cameraPose, noseOffset } from '../src/utils/vehiclePose.js';
import { missionData } from '../src/data/missionData.js';
import { createMissionStore } from '../src/utils/missionStore.js';

test('geographic coordinate axes and altitude have independent geometric oracles', () => {
  assert.deepEqual(surfacePosition(0, 0), [EARTH_RADIUS_M, 0, -0]);
  const pole = surfacePosition(90, 0);
  assert.ok(Math.abs(pole[1] - EARTH_RADIUS_M) < 1e-8);
  assert.ok(Math.abs(pole[0]) < 1e-8);
  for (const t of [0, 103, 170, 285, 306]) {
    const f = sampleFlight(t);
    assert.ok(Math.abs(Math.hypot(...f.ecef) - EARTH_RADIUS_M - f.altitudeM) < 1e-6);
  }
  const origin = toLocal(surfacePosition(LAUNCH_SITE.lat, LAUNCH_SITE.lon));
  assert.ok(origin.every(x => Math.abs(x) < 1e-8));
  const up = toLocal(surfacePosition(LAUNCH_SITE.lat, LAUNCH_SITE.lon, 1000));
  assert.ok(Math.abs(up[1] - 1000) < 1e-6);
});
test('southwest scenario remains southwest and covers the intended great-circle distance', () => {
  const end = destination(40000);
  assert.ok(end.lat < LAUNCH_SITE.lat && end.lon < LAUNCH_SITE.lon);
  const a = surfacePosition(LAUNCH_SITE.lat, LAUNCH_SITE.lon);
  const b = surfacePosition(end.lat, end.lon);
  const angle = Math.acos(a.reduce((sum, x, i) => sum + x*b[i], 0) / EARTH_RADIUS_M**2);
  assert.ok(Math.abs(angle*EARTH_RADIUS_M - 40000) < 1e-5);
});
test('vehicle envelope and cameras stay above sea throughout descent', () => {
  for (let t = 170; t <= 306; t += 0.05) {
    const f = sampleFlight(t);
    assert.ok(f.y - verticalExtent(f.tilt) >= -1e-8);
    for (const mobile of [false, true]) for (const wide of [false, true]) {
      assert.ok(cameraPose(f, mobile, wide).position[1] >= 4);
    }
  }
});
test('parachute inflation is reversible, bounded and independent of playback history', () => {
  assert.equal(sampleFlight(284).parachute, 0);
  assert.equal(sampleFlight(287).parachute, 0.5);
  assert.equal(sampleFlight(290).parachute, 1);
  const state = sampleFlight(287);
  sampleFlight(306);
  assert.deepEqual(sampleFlight(287), state);
  assert.equal(sampleFlight(0).parachute, 0);
});
test('clock preserves wall time at low frame rate and views preserve mission time', () => {
  const store = createMissionStore(0);
  store.setReady(true); store.setRate(1); store.toggle();
  for (let i = 0; i < 20; i++) store.tick(0.5);
  assert.equal(store.getSnapshot().time, 10);
  store.setView('spain'); store.setView('regional');
  assert.equal(store.getSnapshot().time, 10);
  assert.equal(store.getSnapshot().view, 'regional');
});
test('local scene route follows the configured bearing, matching the geographic frame', () => {
  for (const bearing of [0, 90, 225, missionData.route.bearingDeg]) {
    const end = destination(1000, bearing);
    const geographic = toLocal(surfacePosition(end.lat, end.lon));
    const local = trackOffset(1000, bearing);
    assert.ok(Math.abs(geographic[0] - local[0]) < 0.5 && Math.abs(geographic[2] - local[2]) < 0.5, `bearing ${bearing}`);
  }
});
test('vehicle leans along its route, not across it', () => {
  const f = sampleFlight(missionData.animation.cutoff);
  const [x, y, z] = noseOffset(f.tilt, f.yaw);
  assert.ok(Math.abs(Math.hypot(x, y, z) - 6.25) < 1e-9);
  const lean = Math.hypot(x, z), track = Math.hypot(f.track[0], f.track[2]);
  assert.ok(lean > 1 && (x * f.track[0] + z * f.track[2]) / (lean * track) > 0.999999);
});

test('camera framing stays continuous through canopy deployment in every local view', () => {
  for (const mobile of [false, true]) for (const wide of [false, true]) {
    let previous;
    for (let t = 278; t < 291; t += 0.01) {
      const flight = sampleFlight(t);
      const { position, target } = cameraPose(flight, mobile, wide);
      const framing = [position[0], position[1] - flight.y, position[2], target[1] - flight.y];
      if (previous) assert.ok(framing.every((v, i) => Math.abs(v - previous[i]) < 0.1));
      previous = framing;
    }
  }
});

test('the drogue extends its lines before filling and ends in a lateral contact', async () => {
  const { canopyPose } = await import('../src/utils/descentVisuals.js');
  const start = missionData.animation.recovery;
  const end = missionData.duration;
  assert.equal(canopyPose(start).length,0);
  assert.ok(canopyPose(start+1).length>8);
  assert.ok(canopyPose(start+1).spread<.1);
  assert.equal(canopyPose(start+4).spread,1);
  const contact = sampleFlight(end);
  assert.ok(Math.abs(noseOffset(contact.tilt,contact.yaw)[1])<1e-6);
  assert.equal(contact.altitudeM,0);
  assert.equal(sampleFlight(start-1).parachute,0);
  assert.deepEqual(sampleFlight(end),contact);
});
