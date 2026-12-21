import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleFlight } from '../src/utils/flightModel.js';
import { combustion, wakePoint, trailLifetime } from '../src/utils/exhaust.js';
import { missionData } from '../src/data/missionData.js';

const { ignition, cutoff } = missionData.animation;
test('La combustión se expande en altura y desaparece al corte', () => {
  assert.equal(combustion(sampleFlight(ignition)).power,0);
  assert.equal(combustion(sampleFlight(0)).power,1);
  assert.ok(combustion(sampleFlight(85)).expansion > combustion(sampleFlight(25)).expansion);
  assert.equal(combustion(sampleFlight(cutoff)).power,0);
  assert.ok(combustion(sampleFlight(cutoff)).heat > combustion(sampleFlight(cutoff+4)).heat);
});

test('La estela se conserva brevemente tras el corte y se reconstruye al rebobinar', () => {
  const point = wakePoint(sampleFlight(20),.5);
  assert.ok(point.y < sampleFlight(20).y);
  assert.equal(wakePoint(sampleFlight(0),.5),null);
  assert.ok(wakePoint(sampleFlight(cutoff+.1),.7).opacity > 0);
  assert.equal(wakePoint(sampleFlight(cutoff+.1),.05),null);
  assert.equal(wakePoint(sampleFlight(60),trailLifetime),null);
  assert.deepEqual(wakePoint(sampleFlight(20),.5),point);
});
