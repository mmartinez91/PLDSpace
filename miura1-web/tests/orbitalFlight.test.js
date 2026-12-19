import { test } from 'node:test';
import assert from 'node:assert/strict';
import { end, period, sample } from '../src/utils/orbitalFlight.js';

test('MECO, staging, vacuum ignition, fairing, SECO and payload stay ordered on seek', () => {
  const intact = sample(149);
  assert.ok(intact.booster && !intact.vacuum);
  assert.equal(sample(150).booster,false);
  assert.equal(sample(153).gap,0);
  assert.ok(sample(157).gap>0 && !sample(157).vacuum);
  assert.ok(sample(158).vacuum && sample(158).gap>1.05);
  assert.equal(sample(188).shell,0);
  assert.ok(sample(192).shell>2);
  assert.equal(sample(540).vacuum,false);
  assert.equal(sample(570).release,0);
  assert.ok(sample(end).release>0);
  assert.deepEqual(sample(149),intact);
});

test('continuous ascent and circular coast at 500 km', () => {
  let prev = sample(0);
  for (let i=1;i<=end*10;i++) {
    const current = sample(i/10);
    assert.ok(current.altitude>=prev.altitude && current.altitude-prev.altitude<.2);
    assert.ok(Math.abs(current.speed-prev.speed)<.01);
    assert.ok(current.angle>=prev.angle);
    prev = current;
  }
  assert.equal(prev.altitude,500);
  assert.equal(prev.radial,0);
  assert.ok(Math.abs(prev.speed-7.617)<.001);
  assert.ok(Math.abs((prev.angle-sample(540).angle)*period/(2*Math.PI)-180)<1e-8);
});

test('camera tracks the stack, upper stage and satellite without jumps', async () => {
  const { framing } = await import('../src/utils/orbitalCamera.js');
  for (const aspect of [.6, 1, 2.4]) {
    const at = t => framing(sample(t),aspect);
    assert.equal(at(0).focus,-4.15);
    assert.equal(at(180).focus,6.325);
    assert.equal(at(540).focus,4.825);
    assert.equal(at(600).focus,9.8+sample(600).release);
    for (let t=0;t<720;t+=.1) {
      const current = at(t);
      const next = at(t+.01);
      assert.ok(Math.abs(current.focus-next.focus)<.1);
      assert.ok(Math.abs(next.distance/current.distance-1)<.01);
    }
  }
});
