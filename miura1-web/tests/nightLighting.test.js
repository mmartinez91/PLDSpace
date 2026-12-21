import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleFlight } from '../src/utils/flightModel.js';
import { nightLighting } from '../src/utils/nightLighting.js';
import { missionData } from '../src/data/missionData.js';

const at = time => nightLighting(sampleFlight(time));

test('El halo de ignición se queda en la plataforma y la luz de motor termina al corte', () => {
  const { ignition, cutoff } = missionData.animation;
  assert.equal(at(ignition).glow, 0);
  assert.ok(at(0).glow > at(ignition/2).glow);
  assert.equal(at(20).glow, 0);
  assert.ok(at(cutoff-1).warm > at(cutoff).warm);
  assert.equal(at(cutoff).warm, at(170).warm);
});

test('El descenso recupera la luz ambiental y rebobinar reproduce la misma iluminación', () => {
  const ascent = at(3);
  assert.ok(at(290).ambient > at(170).ambient);
  assert.deepEqual(at(3), ascent);
});
