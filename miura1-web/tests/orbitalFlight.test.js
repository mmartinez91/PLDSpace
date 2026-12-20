import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recoveryAt } from '../src/utils/recovery.js';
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

test('the booster clears the bell before rotating and the fairing clears the adapter',()=>{
  for (let n=0;n<1200;n++) {
    const booster = sample(153+n/100);
    if (booster.gap<=1.05) {
      assert.equal(booster.boosterRoll,0);
      assert.equal(booster.boosterDrift,0);
    }
    const {shell,shellHeight,shellAngle} = sample(188+n/100);
    const innerEdge = shell-1.8*Math.sin(shellAngle);
    assert.ok(shellHeight>=0 || innerEdge>1);
  }
});

test('folded payload drifts clear, stabilises and unfolds in order on every seek',()=>{
  const deployed = sample(604);
  assert.equal(deployed.shoulder,0);
  assert.equal(deployed.elbow,0);
  assert.equal(deployed.panelTurn,1.28);
  assert.equal(sample(580).shoulder,Math.PI/2);
  assert.ok(sample(580).release>3);
  assert.equal(sample(580).attitude,deployed.attitude);
  assert.equal(sample(587).elbow,-Math.PI);
  assert.equal(sample(587).shoulder,0);
  assert.equal(sample(596).panelTurn,0);
  assert.equal(sample(570).release,0);
  assert.deepEqual(sample(604),deployed);
});

test('return shares separation and descends continuously to Atlantic contact',()=>{
  assert.equal(recoveryAt(153).altitude,sample(153).altitude);
  for(let t=276;t<=610;t++){
    const state = recoveryAt(t);
    assert.ok(state.altitude>=0 && state.altitude<recoveryAt(t-1).altitude);
  }
  assert.ok(Math.abs(recoveryAt(609).radial+.01)<1e-8);
  assert.equal(recoveryAt(610).altitude,0);
});

test('three parachutes, splashdown and lift are reversible on seek',()=>{
  const deployed = recoveryAt(545);
  assert.deepEqual(recoveryAt(495).canopies,[1,0,0]);
  assert.deepEqual(recoveryAt(510).canopies,[0,1,0]);
  assert.deepEqual(deployed.canopies,[0,0,1]);
  assert.deepEqual(recoveryAt(620).canopies,[0,0,0]);
  assert.equal(recoveryAt(687).sling,1);
  assert.equal(recoveryAt(720).settle,1);
  assert.deepEqual(recoveryAt(545),deployed);
});

test('main canopy levels the stage before broadside splashdown',()=>{
  assert.ok(Math.abs(recoveryAt(530).pitch)<.1);
  assert.equal(recoveryAt(550).pitch,Math.PI/2);
  assert.ok(Math.abs(recoveryAt(610).height-1)<1e-6);
  assert.equal(recoveryAt(657).approach,1);
  for(let t=609;t<=625;t+=.05){
    assert.ok(Math.abs(recoveryAt(t).height-recoveryAt(t-.05).height)<.51);
  }
});

test('tracking holds the second stage after release and camera arcs are reversible',async ()=>{
  const {stageFrame,cameraArc} = await import('../src/utils/orbitalCamera.js');
  for(const aspect of [.52,1.8]){
    const at = t=>stageFrame(sample(t),aspect);
    assert.deepEqual(at(540),at(720));
    for(let i=1500;i<=1660;i++){
      const t = i/10;
      assert.ok(Math.abs(at(t).focus-at(t-.1).focus)<.12);
      assert.ok(Math.abs(cameraArc(t)-cameraArc(t-.1))<.01);
    }
  }
});

test('cinema switches at mission events and keeps the companion feed after separation',async ()=>{
  const { cinemaShot } = await import('../src/utils/cinema.js');
  assert.equal(cinemaShot(152.99).dual,false);
  for(let t=153;t<=720;t++) assert.equal(cinemaShot(t).dual,true);
  for(const [t,stage,view] of [[157,1,'forward'],[161,2,'aft'],[192,2,'vehicle'],
    [428,1,'vehicle'],[540,2,'track'],[552,1,'vehicle'],[580,2,'forward'],[611,1,'vehicle'],[157,1,'forward']]){
    assert.equal(cinemaShot(t).stage,stage);
    assert.equal(cinemaShot(t).view,view);
  }
});
