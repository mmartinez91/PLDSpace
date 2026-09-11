import test from 'node:test';
import assert from 'node:assert/strict';
import { REGION, MAP_SCALE, createRegionalGeometry, mapPosition } from '../src/utils/regionalMap.js';
import { createMissionStore } from '../src/utils/missionStore.js';
import { sampleFlight } from '../src/utils/flightModel.js';

test('metres on the regional map retain vehicle dimensions at every sampled position', () => {
  for (const time of [0, 103, 170, 285, 300]) {
    const f = sampleFlight(time);
    const base = mapPosition(f.lat, f.lon, f.y - 6.25);
    const nose = mapPosition(f.lat, f.lon, f.y + 6.25);
    const metres = Math.hypot(...nose.map((v, i) => v - base[i])) / MAP_SCALE;
    assert.ok(Math.abs(metres - 12.5) < 1e-6);
  }
});

test('vehicle inspection preserves time and playback across geographic views', () => {
  const store = createMissionStore(170);
  store.setReady(true); store.toggle();
  store.setView('spain'); store.setInspect(true);
  store.setView('regional');
  assert.equal(store.getSnapshot().time, 170);
  assert.equal(store.getSnapshot().playing, true);
  assert.equal(store.getSnapshot().inspect, true);
  store.setInspect(false);
  assert.equal(store.getSnapshot().time, 170);
});

test('regional mesh contains only Iberian bounds and correctly maps image corners', () => {
  const geometry = createRegionalGeometry(8, 6);
  const position = geometry.getAttribute('position'), uv = geometry.getAttribute('uv');
  assert.equal(position.count, 63);
  for (const [i, lat, lon, u, v] of [[0,34,-10,0,0],[8,34,5,1,0],[54,45,-10,0,1],[62,45,5,1,1]]) {
    const expected = mapPosition(lat, lon);
    expected.forEach((value, axis) => assert.ok(Math.abs(position.array[i*3+axis]-value)<1e-5));
    assert.equal(uv.getX(i),u); assert.equal(uv.getY(i),v);
  }
  for (let time = 0; time <= 306; time++) {
    const f = sampleFlight(time);
    assert.ok(f.lon > REGION.west && f.lon < REGION.east);
    assert.ok(f.lat > REGION.south && f.lat < REGION.north);
  }
  geometry.dispose();
});

test('detail imagery remains georeferenced to its own bounds, not the whole country', () => {
  const bounds = { west: -6.7405, south: 37.0945, east: -6.7355, north: 37.0995 };
  const geometry = createRegionalGeometry(2, 2, bounds);
  const positions = geometry.getAttribute('position');
  for (const [index, lat, lon] of [[0, bounds.south, bounds.west], [4, 37.097, -6.738], [8, bounds.north, bounds.east]]) {
    mapPosition(lat, lon).forEach((value, axis) => assert.ok(Math.abs(positions.array[index * 3 + axis] - value) < 1e-5));
  }
  geometry.dispose();
});
