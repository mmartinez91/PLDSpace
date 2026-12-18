import test from 'node:test';
import assert from 'node:assert/strict';
import { createFin, createHull } from '../src/utils/vehicleGeometry.js';
import { sampleFlight } from '../src/utils/flightModel.js';
import { missionData } from '../src/data/missionData.js';

test('paint wraps around the hull and keeps the same axial scale along the nose', () => {
  const hull = createHull();
  const { position, uv } = hull.attributes;
  const { height, diameter } = missionData.vehicle;
  hull.computeBoundingBox();
  assert.equal(hull.boundingBox.max.y, height);
  assert.ok(Math.abs(hull.boundingBox.max.x * 2 - diameter) < 1e-6);
  assert.equal(uv.getX(0), 0);
  assert.equal(uv.getX(uv.count - 1), 1);
  for (let i = 0; i < position.count; i++) {
    assert.ok(Math.abs(uv.getY(i) * height - position.getY(i)) < 1e-5);
  }
  hull.dispose();
});

test('generated hull and fins stay inside the contact envelope during descent', () => {
  for (const geometry of [createHull(), createFin()]) {
    const vertices = geometry.attributes.position;
    for (const time of [170, 205, 240, 285, 286, 287, 289, 300, 305.9, 306]) {
      const flight = sampleFlight(time);
      for (let i = 0; i < vertices.count; i++) {
        const radius = Math.hypot(vertices.getX(i), vertices.getZ(i));
        const axial = vertices.getY(i) - missionData.vehicle.height / 2;
        const clearance = flight.y + axial * Math.cos(flight.tilt) - radius * Math.abs(Math.sin(flight.tilt));
        assert.ok(clearance >= -1e-5, 'vehicle below sea at ' + time);
      }
    }
    geometry.dispose();
  }
});
