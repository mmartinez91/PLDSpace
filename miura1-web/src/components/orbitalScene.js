import {
  Fog, PointLight, Vector3, Scene, Group, Mesh, BoxGeometry, CylinderGeometry, MeshStandardMaterial,
  AmbientLight, DirectionalLight, PerspectiveCamera,
  WebGLRenderer, DoubleSide,
} from 'three';
import { ramp } from '../utils/orbitalFlight';

import { satelliteMaps } from './satelliteMaps';
import { orbitalEarth } from './orbitalEarth';
import { boosterRecovery } from './boosterRecovery';
import { kourou } from './kourou';
import { framing, cameraArc, stageFrame } from '../utils/orbitalCamera';

import { orbitalPayload } from './orbitalPayload';
import { livery } from './miuraLivery';
import { teprelVisual } from './teprelVisual';

export async function createVehicle(canvas, context, cancelled) {
  const maps = await satelliteMaps();
  if (cancelled()) {
    maps.dispose();
    return null;
  }
  const renderer = new WebGLRenderer({ canvas, context, alpha:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  const scene = new Scene();
  scene.fog = new Fog(0x9ec8df,100,230);
  const camera = new PerspectiveCamera(32,1,.1,500);
  const sun = new DirectionalLight(0xfff1dc,3.8);
  sun.position.set(-50,70,50);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera,{left:-48,right:48,bottom:-48,top:48,near:1,far:200});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.normalBias = .045;
  sun.shadow.bias = -.0002;
  const rim = new DirectionalLight(0x74bbff,3);
  rim.position.set(3,-4,-3);
  scene.add(sun,rim,new AmbientLight(0xbedaff,.72));

  const white = 0xe9eff5, dark = 0x192737, steel = 0x7d8b98, amber = 0xf67730;
  function group(parent,x=0,y=0,z=0) {
    const node = new Group();
    parent.add(node);
    node.position.set(x,y,z);
    return node;
  }
  function part(parent,geometry,color,y,x=0,z=0) {
    const mesh = new Mesh(geometry,new MeshStandardMaterial({
      color, roughness:.52, metalness:color===steel?.72:.12, side:DoubleSide,
    }));
    mesh.castShadow = true;
    parent.add(mesh);
    mesh.position.set(x,y,z);
    return mesh;
  }
  function tube(parent,y,h,r,color,top=r) {
    return part(parent,new CylinderGeometry(top,r,h,48),color,y);
  }
  const vehicle = group(scene);
  // Origin at the interstage joint. The vacuum bell nests inside the skirt.
  const first = group(vehicle,0,-11);
  const paint = livery('MIURA 5');
  const hull = tube(first,-.6,18.8,1,white);
  hull.material.map = paint;
  hull.rotation.y = Math.PI;
  part(first,new CylinderGeometry(1.01,1.01,2.2,48,1,true),0x42484e,9.9);
  for(const y of [8.86,10.94]) part(first,new CylinderGeometry(1.025,1.025,.044,48,1,true),steel,y);
  for(let i=0;i<24;i++) {
    const a = i*Math.PI/12;
    part(first,new BoxGeometry(.045,.28,.045),steel,10.75,1.01*Math.sin(a),1.01*Math.cos(a));
  }
  tube(first,-10.26,.52,1,steel);
  for (const y of [-9.9,-8,-2,5,8.7]) tube(first,y,.08,1.016,y===8.7?amber:steel);
  for (const x of [-1,1]) part(first,new BoxGeometry(.1,17,.14),white,0,x);
  const jets = [];
  const glow = new PointLight(0xff9b54,0,8);
  vehicle.add(glow);
  function engine(parent,x,y,z,r,upper) {
    const base = group(parent,x,y,z);
    jets.push({upper,draw:teprelVisual(base,r,upper,jets.length)});
  }
  engine(first,0,-11,0,.31,false);
  for (const sign of [-1,1]) {
    engine(first,.65*sign,-11,0,.31,false);
    engine(first,0,-11,.65*sign,.31,false);
  }
  engine(vehicle,0,-1.05,0,.675,true);
  const upperPaint = livery('PLD SPACE',true);
  const upperBody = tube(vehicle,4.1,8.2,1,white);
  upperBody.material.map = upperPaint;
  upperBody.rotation.y = Math.PI;
  for (const y of [.15,.42,5.9,7.8,8.1]) tube(vehicle,y,.13,1.012,y===7.8?amber:dark);
  tube(vehicle,8.55,.7,.87,steel,.48);
  for(const sign of [-1,1]) {
    part(vehicle,new BoxGeometry(.065,7.3,.1),steel,4.1,sign*1.01);
    for(const y of [1.4,4.6,7.1]) part(vehicle,new BoxGeometry(.14,.11,.21),dark,y,sign*1.01);
  }
  const payload = orbitalPayload(vehicle,{group,part,tube});
  const pad = kourou(scene,maps.ground);
  const earth = orbitalEarth(scene,maps);
  const recovery = boosterRecovery(scene,first,{group,part});

  return {
    draw(state,azimuth,view,firstStage,secondary) {
      this.renderView(state,azimuth,view,firstStage,false);
      if (secondary) {
        const companion = firstStage ? 'track' : state.t<156 ? 'forward' : 'vehicle';
        this.renderView(secondary,azimuth,companion,!firstStage,true);
      }
    },
    renderView(state,azimuth,view,firstStage,inset) {
      const overhead = view==='satellite', engines = view==='engines';
      const aboard = view==='forward' || view==='aft';
      camera.fov = aboard ? 72 : 32;
      const {t,altitude,angle,tilt,gap,booster,vacuum,boosterRoll,boosterDrift} = state;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      if (camera.userData.width !== w || camera.userData.height !== h) {
        renderer.setSize(w,h,false);
        camera.userData = {width:w, height:h};
      }
      // Reuse the renderer, maps and geometry for both synchronized views.
      const narrow = matchMedia('(max-width:800px)').matches;
      const width = inset ? w*(narrow ? .38 : .265) : w;
      const height = inset ? h*(narrow ? .25 : .30) : h;
      const x = inset ? w*.97-width : 0;
      const y = inset ? (narrow?h*.97-height:h*.15) : 0;
      renderer.setViewport(x,y,width,height);
      renderer.setScissorTest(inset);
      if (inset) renderer.setScissor(x,y,width,height);
      camera.aspect = width/height;
      const returning = state.recovery;
      const follow = returning ? ramp((t-153)/12) : 0;
      if(view==='vehicle' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        azimuth += cameraArc(t);
      }
      const frame = view==='track' && !firstStage ? stageFrame(state,camera.aspect) : framing(state,camera.aspect);
      const distance = frame.distance*(1-follow)+62*follow/Math.min(1,camera.aspect);
      const focus = frame.focus*(1-follow)+(-11-gap)*follow;
      earth.update(t,altitude,angle,overhead);
      const pitch = Math.acos(6371/(6371+altitude))-.068;
      const elevation = Math.tan(.29+(pitch-.29)*ramp(t/28))*(1-follow)+.07*follow;
      camera.position.set(distance*Math.sin(azimuth),distance*elevation,distance*Math.cos(azimuth));
      camera.up.set(0,1,0);
      if (overhead) {
        camera.position.set(0,distance,0);
        camera.up.set(-Math.sin(azimuth),0,-Math.cos(azimuth));
      }
      vehicle.visible = !overhead;
      camera.lookAt(0,0,0);
      if (engines) {
        const transition = ramp((t-153)/5);
        const zoom = Math.sin(Math.PI*transition);
        const axis = new Vector3(Math.sin(tilt),Math.cos(tilt),0);
        const target = axis.clone().multiplyScalar(-focus-22+20.95*transition-.43);
        const range = (7.4+26*zoom+3*ramp(t/6)*(1-ramp((t-145)/5)))/Math.min(1,camera.aspect);
        const under = .21-.74*ramp(t/7);
        camera.up.copy(axis);
        camera.position.set(Math.sin(azimuth),under,Math.cos(azimuth))
          .applyAxisAngle(new Vector3(0,0,1),-tilt).multiplyScalar(range).add(target);
        camera.lookAt(target);
      }
      camera.updateProjectionMatrix();
      renderer.shadowMap.enabled = !overhead && altitude<.22;
      pad.update(t,altitude,overhead || !!returning);
      scene.fog.near = distance+12;
      scene.fog.far = distance+205;
      vehicle.rotation.z = -tilt;
      const offset = -focus;
      vehicle.position.set(offset*Math.sin(tilt),offset*Math.cos(tilt),0);
      first.position.set(boosterDrift*(1-follow),-11-gap,0);
      const roll = boosterRoll*(1-follow);
      first.rotation.set(roll*.32,roll*.6,roll+follow*(tilt-(returning?.pitch ?? tilt)));
      first.visible = gap<100;
      payload.update(state);
      const power = booster ? ramp(t/.65)*(1-ramp((t-149)/1)) :
        vacuum ? ramp((t-158)/1.5)*(1-ramp(t-539)) : 0;
      glow.position.y = booster ? -22.6 : -1.8;
      glow.intensity = power*(vacuum?2:6);
      for(const jet of jets) jet.draw(t,altitude,(jet.upper?vacuum:booster)?power:0);
      recovery(returning,vehicle,camera,azimuth);
      if (aboard) {
        // Mount in stage coordinates so the lens follows roll, separation and recovery.
        const carrier = firstStage ? first : vehicle;
        const sign = view==='forward'?1:-1;
        const y = firstStage ? (sign>0 ? 9.35 : -9) : (sign>0 ? 6.95 : 1.35);
        // Keep the marine lens above the waterline as the booster floats.
        const marine = returning ? ramp((t-550)/55) : 0;
        const bearing = azimuth-marine*(Math.atan2(Math.sin(azimuth),Math.cos(azimuth))+1.35+first.rotation.y);
        const radial = new Vector3(Math.sin(bearing),0,Math.cos(bearing));
        const mount = radial.clone().multiplyScalar(1.94);
        mount.y = y;
        const aim = radial.clone().multiplyScalar(2.24);
        aim.y = y+sign*9;
        camera.position.copy(carrier.localToWorld(mount));
        camera.up.copy(radial).transformDirection(carrier.matrixWorld);
        camera.lookAt(carrier.localToWorld(aim));
      }
      renderer.render(scene,camera);
    },
    dispose() {
      scene.traverse(node => {
        if (node.isInstancedMesh) node.dispose();
        node.geometry?.dispose();
        node.material?.dispose();
      });
      maps.dispose();
      payload.dispose();
      earth.dispose();
      pad.dispose();
      upperPaint.dispose();
      paint.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
