import test from 'node:test';
import assert from 'node:assert/strict';
import { sinkingDuration, sinkingPose } from '../src/utils/sinking.js';
import { createMissionStore } from '../src/utils/missionStore.js';

test('La inmersión pasa de contacto lateral a inmersión completa', () => {
  const end = sinkingPose(sinkingDuration);
  assert.equal(sinkingPose(0).heave,0);
  assert.ok(sinkingPose(5).pitch>0);
  assert.equal(end.collapse,1);
  assert.ok(end.heave < -3);
});

test('El epílogo se pausa y se repite sin avanzar el reloj de misión', () => {
  const store = createMissionStore(306);
  store.setReady(true);
  store.toggleSinking();
  store.tickSinking(.1);
  store.pause();
  store.tickSinking(.1);
  assert.equal(store.getSnapshot().sinking,.1);
  store.toggleSinking();
  for(let i=0;i<110;i++) store.tickSinking(.1);
  assert.equal(store.getSnapshot().time,306);
  assert.equal(store.getSnapshot().sinking,sinkingDuration);
  assert.equal(store.getSnapshot().sinkingPlaying,false);
  store.toggleSinking();
  assert.equal(store.getSnapshot().sinking,0);
  store.seek(305);
  store.toggleSinking();
  assert.equal(store.getSnapshot().sinkingPlaying,false);
});
