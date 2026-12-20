import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleFlight, sanitizeTime, formatTime, timeFromHash } from '../src/utils/flightModel.js';
import { createMissionStore } from '../src/utils/missionStore.js';
import { missionData } from '../src/data/missionData.js';

test('historical outcomes stay distinct from the nominal payload guide', () => {
  assert.equal(missionData.apogeeKm, 46);
  assert.equal(missionData.duration, 306);
  assert.equal(sampleFlight(170).altitudeKm, 46);
  assert.equal(sampleFlight(306).altitudeKm, 0);
  assert.equal(sampleFlight(missionData.animation.start).progress, 0);
  assert.equal(sampleFlight(missionData.duration).progress, 1);
});
test('profile is finite, bounded, ascending then descending over its entire domain', () => {
  let previous = 0;
  for (let time = -10; time <= 306; time += 0.125) {
    const flight = sampleFlight(time);
    assert.ok(Number.isFinite(flight.altitudeKm));
    assert.ok(flight.altitudeKm >= 0 && flight.altitudeKm <= 46);
    assert.ok(flight.progress >= 0 && flight.progress <= 1);
    if (time <= 170) assert.ok(flight.altitudeKm >= previous - 1e-8);
    else assert.ok(flight.altitudeKm <= previous + 1e-8);
    previous = flight.altitudeKm;
  }
});
test('position and vertical velocity are continuous before water contact', () => {
  const epsilon = 0.0001;
  for (const time of [0, 30, 103, 170, 240, 285, 287, 289, 305.95]) {
    const left = sampleFlight(time - epsilon), middle = sampleFlight(time), right = sampleFlight(time + epsilon);
    assert.ok(Math.abs(right.altitudeKm - left.altitudeKm) < 0.001);
    const before = (middle.altitudeKm - left.altitudeKm) / epsilon;
    const after = (right.altitudeKm - middle.altitudeKm) / epsilon;
    assert.ok(Math.abs(before - after) < 0.001, 'velocity jump at ' + time);
    // Position now uses metres: at 550m/s a 0.2ms interval spans 0.11m.
    for (const axis of ['x', 'y', 'z']) assert.ok(Math.abs(right[axis] - left[axis]) < 0.2);
    assert.ok(Math.abs(right.tilt - left.tilt) < 0.01);
  }
});
test('seeking backwards yields identical state and restores engine/pad', () => {
  const ascent = sampleFlight(50);
  sampleFlight(306);
  assert.deepEqual(sampleFlight(50), ascent);
  assert.equal(sampleFlight(-10).engineOn, false);
  assert.equal(sampleFlight(-2).engineOn, true);
  assert.equal(sampleFlight(102.99).engineOn, true);
  assert.equal(sampleFlight(103).engineOn, false);
  assert.equal(sampleFlight(306).finished, true);
  assert.equal(sampleFlight(0).finished, false);
});
test('shared links clamp invalid, empty, non-finite and out-of-range values', () => {
  for (const hash of ['', '#t=', '#t=NaN', '#t=Infinity', '#t=nope']) assert.equal(timeFromHash(hash), -10);
  assert.equal(timeFromHash('#t=170'), 170);
  assert.equal(timeFromHash('#t=9999'), 306);
  assert.equal(timeFromHash('#t=-100'), -10);
  assert.equal(sanitizeTime(NaN), -10);
  assert.equal(formatTime(-10), 'T−00:10');
  assert.equal(formatTime(306), 'T+05:06');
  assert.equal(formatTime(0), 'T+00:00');
});
test('playback waits for models, pauses, ends and restarts', () => {
  const store = createMissionStore();
  store.toggle(); store.tick(2);
  assert.equal(store.getSnapshot().time, -10);
  store.setReady(true); store.toggle(); store.tick(2);
  assert.equal(store.getSnapshot().time, 0);
  store.pause(); store.tick(2);
  assert.equal(store.getSnapshot().time, 0);
  store.seek(305); store.toggle(); store.tick(1);
  assert.equal(store.getSnapshot().time, 306);
  assert.equal(store.getSnapshot().playing, false);
  store.toggle();
  assert.equal(store.getSnapshot().time, -10);
  assert.equal(store.getSnapshot().playing, true);
});
test('clock advances consistently at 30, 60 and 120 FPS at every speed', () => {
  for (const rate of [1, 5, 10]) for (const fps of [30, 60, 120]) {
    const store = createMissionStore(0);
    store.setReady(true); store.setRate(rate); store.toggle();
    for (let frame = 0; frame < fps * 5; frame++) store.tick(1 / fps);
    assert.ok(Math.abs(store.getSnapshot().time - 5 * rate) < 1e-7);
  }
});
test('seeking pauses, subscribers detach and invalid controls are ignored', () => {
  const store = createMissionStore();
  let calls = 0;
  const unsubscribe = store.subscribe(() => calls++);
  store.setReady(true); store.toggle(); store.seek(170);
  assert.equal(store.getSnapshot().playing, false);
  assert.equal(store.getSnapshot().time, 170);
  store.setRate(100); store.setView('unknown');
  assert.equal(store.getSnapshot().rate, 5);
  assert.equal(store.getSnapshot().view, 'cinematic');
  const previous = calls;
  unsubscribe(); store.seek(0);
  assert.equal(calls, previous);
});


test('vertical clearance, ballistic coast and aerodynamic braking', () => {
  const { cutoff, apogee, recovery } = missionData.animation;
  const height = t => sampleFlight(t).altitudeM;
  const descentSpeed = t => (height(t - 0.1) - height(t)) * 10;
  assert.equal(sampleFlight(5).downrangeM, 0);
  assert.ok(height(5) > missionData.vehicle.height);
  for (const t of [cutoff + 1, apogee - 1]) {
    const acceleration = height(t + 1) - 2 * height(t) + height(t - 1);
    assert.ok(Math.abs(acceleration + missionData.dynamics.gravity) < 1e-6);
  }
  assert.ok(descentSpeed(270) < descentSpeed(245));
  assert.ok(descentSpeed(recovery + 5) < descentSpeed(recovery) / 2);
  assert.ok(descentSpeed(306) > 0 && descentSpeed(306) < descentSpeed(290));
  assert.ok(height(305.999) > 0 && height(305.999) < 0.1);
  assert.equal(height(306), 0);
  assert.equal(sampleFlight(306).downrangeM, missionData.route.downrangeM);
});

test('illustrative airbrakes open progressively on reentry and rewind with mission time', () => {
  const { start, openingSeconds } = missionData.airbrakes;
  assert.ok(start > missionData.animation.apogee);
  assert.ok(start + openingSeconds < missionData.animation.recovery);
  assert.equal(sampleFlight(start).airbrakes, 0);
  const mid = start + openingSeconds / 2;
  assert.equal(sampleFlight(mid).airbrakes, 0.5);
  assert.equal(sampleFlight(start + openingSeconds).airbrakes, 1);
  assert.equal(sampleFlight(306).airbrakes, 1);
  assert.equal(sampleFlight(mid).airbrakes, 0.5);
  assert.equal(sampleFlight(0).airbrakes, 0);
});

test('MIURA 1 cinema cuts follow the flight clock in both directions', async () => {
  const { suborbitalShot } = await import('../src/utils/suborbitalCinema.js');
  const store = createMissionStore(timeFromHash('#t=170&cam=cine'));
  store.setView('cine');
  assert.equal(store.getSnapshot().view, 'cine');
  for (const [t, main] of [[170,'horizon'], [212,'brakes'], [295,'canopy'], [306,'follow'], [16,'aft'], [-1,'engine']]) {
    store.seek(t);
    const shot = suborbitalShot(store.getSnapshot().time);
    assert.equal(shot.main, main);
    assert.notEqual(shot.main, shot.inset);
  }
});
