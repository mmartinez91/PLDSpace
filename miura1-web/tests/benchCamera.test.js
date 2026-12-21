import test from 'node:test';
import assert from 'node:assert/strict';
import { benchCamera, benchViews, burnDuration } from '../src/utils/benchCamera.js';

test('El montaje muestra los cuatro planos y se reproduce igual al retroceder',()=>{
  const names = new Set();
  for(let time=0;time<=burnDuration;time++){
    const pose=benchCamera(time,'Cine',.64);
    names.add(pose.name);
    assert.ok(pose.position.every(Number.isFinite));
    assert.ok(Math.abs(pose.position[0])<3.42);
    assert.deepEqual(pose,benchCamera(time, 'Cine',.64));
  }
  assert.deepEqual([...names],benchViews.slice(1));
});

test('El movimiento reducido mantiene el plano general y permite seleccionar el motor',()=>{
  assert.deepEqual(benchCamera(0,'Cine',2,true),benchCamera(27,'Cine',2,true));
  assert.equal(benchCamera(24,'Motor',1,true).name,'Motor');
});
