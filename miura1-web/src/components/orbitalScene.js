import {
  Fog, PointLight, Color, Scene, Group, Mesh, BoxGeometry, CylinderGeometry, MeshStandardMaterial,
  ShaderMaterial, AmbientLight, DirectionalLight, PerspectiveCamera,
  WebGLRenderer, CanvasTexture, SRGBColorSpace, DoubleSide,
} from 'three';
import { ramp } from '../utils/orbitalFlight';

import { satelliteMaps } from './satelliteMaps';
import { orbitalEarth } from './orbitalEarth';
import { kourou } from './kourou';
import { framing } from '../utils/orbitalCamera';

function livery(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#edf1f4';
  ctx.fillRect(0,0,512,2048);
  for (let y=80;y<2048;y+=190) {
    ctx.fillStyle = '#b6c1ca';
    ctx.fillRect(0,y,512,3);
    for (let x=0;x<512;x+=12) ctx.fillRect(x,y+5,3,3);
  }
  ctx.fillStyle = '#192c42';
  ctx.fillRect(0,1770,512,95);
  for (let x=0;x<512;x+=64) ctx.fillRect(x,1706,32,64);
  ctx.translate(256,1024);
  ctx.rotate(-Math.PI/2);
  ctx.font = 'bold 117px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(name,0,40);
  ctx.fillStyle = '#ed6228';
  ctx.fillRect(305,-42,190,20);
  ctx.fillStyle = '#c02e28';
  ctx.fillRect(-570,-48,143,96);
  ctx.fillStyle = '#ffcb39';
  ctx.fillRect(-570,-24,143,48);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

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
  tube(first,9.9,2.2,1.01,dark);
  tube(first,-10.26,.52,1,steel);
  for (const y of [-9.9,-8,-2,5,8.7,10.8]) tube(first,y,.08,1.016,y===8.7?amber:steel);
  for (const x of [-1,1]) part(first,new BoxGeometry(.1,17,.14),white,0,x);
  const jets = [];
  const glow = new PointLight(0xff9b54,0,8);
  vehicle.add(glow);
  function engine(parent,x,y,z,r,upper) {
    const base = group(parent,x,y,z);
    for (let i=0;i<8;i++) {
      const bell = u => r*(1-.64*u*u);
      tube(base,(i+.5)*.195*r,.195*r,bell(i/8),i%2?steel:0x506075,bell((i+1)/8));
    }
    tube(base,.025*r,.035*r,.94*r,0x10121a);
    tube(base,1.5*r,.14*r,.49*r,0xb07648);
    tube(base,0,.1*r,r*1.03,dark);
    const jet = group(base);
    for (const [size,color,opacity] of [[1,0x538eff,.18],[.73,0xff963b,.55],[.46,0xfff8d8,.95]]) {
      const length = size*(upper?9:13);
      const plume = new Mesh(new CylinderGeometry(r*size,r*size*(upper?3:1.55),length,32,1,true),
        new ShaderMaterial({
          transparent:true,depthWrite:false,side:DoubleSide,
          uniforms:{ tint:{value:new Color(color)}, strength:{value:opacity} },
          vertexShader:`
            varying float heat;
            void main(){
              heat = uv.y;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
            }`,
          fragmentShader:`
            varying float heat;
            uniform vec3 tint;
            uniform float strength;
            void main(){
              gl_FragColor = vec4(tint, strength * smoothstep(0., .94, heat) * (.84 + .16*cos(42.*heat)));
              #include <colorspace_fragment>
            }`,
        }));
      plume.position.y = -length/2;
      jet.add(plume);
    }
    jets.push({jet,upper});
  }
  engine(first,0,-11,0,.31,false);
  for (const sign of [-1,1]) {
    engine(first,.65*sign,-11,0,.31,false);
    engine(first,0,-11,.65*sign,.31,false);
  }
  engine(vehicle,0,-1.05,0,.675,true);
  const upperPaint = livery('PLD SPACE');
  const upperBody = tube(vehicle,4.1,8.2,1,white);
  upperBody.material.map = upperPaint;
  upperBody.rotation.y = Math.PI;
  for (const y of [.15,.42,5.9,7.8,8.1]) tube(vehicle,y,.13,1.012,y===7.8?amber:dark);
  tube(vehicle,8.55,.7,.87,steel,.48);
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
    for (const [y,h,r,top] of [[-1.6,.4,1,1.25],[0,2.8,1.25,1.25],[2,1.2,1.25,.95],[3.15,1.1,.95,.08]]) {
      part(shell,new CylinderGeometry(top,r,h,32,1,true,sign===1?0:Math.PI,Math.PI),white,y);
    }
    halves.push(shell);
  }
  const pad = kourou(scene,maps.ground);
  const earth = orbitalEarth(scene,maps);

  return {
    draw({t,altitude,angle,tilt,gap,shell,release,booster,vacuum},azimuth,overhead) {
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
      glow.intensity = power*9;
      jets.forEach(({jet,upper},i) => {
        jet.visible = upper?vacuum:booster && t>0;
        jet.scale.y = power*(.97+.03*Math.sin(3*t+i))*(upper?1:Math.min(1,(4+altitude*1000)/13));
      });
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
