import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { sampleFlight } from '../src/utils/flightModel.js';

test('actual rocket STL fits the contact envelope after metre normalization', () => {
  const bytes = readFileSync(new URL('../public/Miura-1_v53.stl', import.meta.url));
  const geometry = new STLLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  geometry.rotateX(-Math.PI / 2);
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  const scale = 12.5 / (box.max.y - box.min.y);
  geometry.translate(-(box.max.x + box.min.x) / 2, -(box.max.y + box.min.y) / 2, -(box.max.z + box.min.z) / 2);
  geometry.scale(scale, scale, scale);
  geometry.computeBoundingBox();
  assert.ok(Math.abs(geometry.boundingBox.max.y - geometry.boundingBox.min.y - 12.5) < 1e-5);
  assert.ok(Math.max(Math.abs(geometry.boundingBox.min.x), Math.abs(geometry.boundingBox.max.x)) <= 0.82);
  const vertices = geometry.getAttribute('position');
  for (const time of [170, 240, 285, 286, 287, 289, 300, 305.9, 306]) {
    const flight = sampleFlight(time);
    for (let i = 0; i < vertices.count; i++) {
      const y = vertices.getX(i) * Math.sin(flight.tilt) + vertices.getY(i) * Math.cos(flight.tilt) + flight.y;
      assert.ok(y >= -1e-5, `STL vertex below sea at ${time}`);
    }
  }
  geometry.dispose();
});
