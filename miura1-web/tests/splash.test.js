import test from 'node:test';
import assert from 'node:assert/strict';
import { impactAge, impactYaw, sprayDrop, stillAge } from '../src/utils/splash.js';
import { sampleFlight } from '../src/utils/flightModel.js';

test('El impacto sigue la orientación lateral y se borra al rebobinar', () => {
  const end = sampleFlight(306);
  assert.equal(impactYaw,end.yaw);
  assert.equal(end.tilt,-Math.PI/2);
  assert.equal(impactAge(305.99,stillAge,.04,true),0);
  assert.equal(impactAge(306,0,.03,true),.03);
  assert.equal(impactAge(306,0,.03,false),stillAge);
  assert.equal(impactAge(306,stillAge,.03,true),stillAge);
});

test('El agua sale por ambos lados y las gotas desaparecen al volver al mar', () => {
  assert.equal(sprayDrop(0,0),null);
  assert.ok(sprayDrop(0,.35).z < 0);
  assert.ok(sprayDrop(1,.35).z > 0);
  for(let i=0;i<520;i++){
    assert.equal(sprayDrop(i,2),null);
    const drop = sprayDrop(i,.55);
    if(drop) assert.ok(drop.y>0 && Number.isFinite(drop.angle));
  }
});
