import {
  Fog, PointLight, LatheGeometry, Vector2, Vector3, Scene, Group, Mesh, BoxGeometry, CylinderGeometry, MeshStandardMaterial,
  AmbientLight, DirectionalLight, PerspectiveCamera,
  WebGLRenderer, DoubleSide,
} from 'three';
import { ramp } from '../utils/orbitalFlight';

import { satelliteMaps } from './satelliteMaps';
import { orbitalEarth } from './orbitalEarth';
import { kourou } from './kourou';
import { framing } from '../utils/orbitalCamera';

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
  const satellite = group(vehicle,0,9.8);
  part(satellite,new BoxGeometry(1.16,1.8,1.16),0xe5a947,0);
  tube(satellite,1,.26,.45,white);
  const halves = [];
  const wings = [];
  for (const sign of [-1,1]) {
    const wing = group(satellite,.62*sign,0);
    for (let i=0;i<5;i++) {
      part(wing,new BoxGeometry(.57,1.27,.06),0x255eac,0,sign*(.31+i*.6));
    }
    wings.push(wing);
    const shell = group(vehicle,0,10);
    const profile = [[1,-1.8],[1.25,-1.4],[1.25,1.2],[1.22,1.62],[1.12,2.05],
      [.94,2.53],[.68,3.03],[.36,3.46],[.13,3.66],[0,3.7]];
    const start = sign===1 ? 0 : Math.PI;
    part(shell,new LatheGeometry(profile.map(p=>new Vector2(...p)),40,start,Math.PI),white,0);
    part(shell,new CylinderGeometry(1.254,1.254,.075,40,1,true,start,Math.PI),steel,-1.35);
    for(const z of [-1.25,1.25]) part(shell,new BoxGeometry(.018,2.6,.02),steel,-.1,.01*sign,z);
    halves.push(shell);
  }
  const pad = kourou(scene,maps.ground);
  const earth = orbitalEarth(scene,maps);

  return {
    draw({t,altitude,angle,tilt,gap,shell,release,booster,vacuum},azimuth,overhead,engines) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      if (camera.userData.width !== w || camera.userData.height !== h) {
        renderer.setSize(w,h,false);
        camera.userData = {width:w, height:h};
      }
      camera.aspect = w/h;
      const { distance, focus } = framing({ t,gap,release,tilt },camera.aspect);
      earth.update(t,altitude,angle,overhead);
      const pitch = Math.acos(6371/(6371+altitude))-.068;
      const elevation = Math.tan(.29+(pitch-.29)*ramp(t/28));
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
      pad.update(t,altitude,overhead);
      scene.fog.near = distance+12;
      scene.fog.far = distance+205;
      vehicle.rotation.z = -tilt;
      const offset = -focus;
      vehicle.position.set(offset*Math.sin(tilt),offset*Math.cos(tilt),0);
      first.position.y = -11-gap;
      first.rotation.z = .012*gap;
      first.visible = gap<100;
      halves.forEach((half,i) => {
        const sign = i?1:-1;
        half.position.set(sign*shell,10-.08*shell**2,0);
        half.rotation.z = -sign*shell*.13;
        half.visible = shell<40;
        wings[i].scale.x = ramp((t-580)/16);
      });
      satellite.position.y = 9.8+release;
      const power = booster ? ramp(t/.65)*(1-ramp((t-149)/1)) :
        vacuum ? ramp((t-158)/1.5)*(1-ramp(t-539)) : 0;
      glow.position.y = booster ? -22.6 : -1.8;
      glow.intensity = power*(vacuum?2:6);
      for(const jet of jets) jet.draw(t,altitude,(jet.upper?vacuum:booster)?power:0);
      renderer.render(scene,camera);
    },
    dispose() {
      scene.traverse(node => {
        if (node.isInstancedMesh) node.dispose();
        node.geometry?.dispose();
        node.material?.dispose();
      });
      maps.dispose();
      earth.dispose();
      pad.dispose();
      upperPaint.dispose();
      paint.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
