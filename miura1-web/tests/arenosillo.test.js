import test from 'node:test';
import assert from 'node:assert/strict';
import relief from '../src/data/cadizRelief.json' with { type: 'json' };
import { elevation, gulf, padHeight, datumOffset, siteHeight } from '../src/utils/arenosillo.js';

test('La referencia de la rampa desaparece sobre el golfo', () => {
  assert.equal(padHeight, 34);
  assert.equal(datumOffset(0), 37.12);
  assert.equal(datumOffset(2000), 0);
  assert.equal(siteHeight(36.5, -7), null);
  assert.ok(elevation(relief, gulf, 36.5, -7) < 0);
  assert.ok(elevation(relief, gulf, 37.7, -7) > 0);
});

test('El muestreo interpola desde el noroeste e incluye el límite sureste', () => {
  const grid = [[2, 4], [6, 8]];
  assert.equal(elevation(grid, gulf, 37.05, -6.75), 5);
  assert.equal(elevation(grid, gulf, gulf.south, gulf.east), 8);
});
