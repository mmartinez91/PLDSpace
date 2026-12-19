import {
  Color, Scene, Group, Mesh, BoxGeometry, CylinderGeometry, MeshStandardMaterial,
  ShaderMaterial, AmbientLight, DirectionalLight, PerspectiveCamera,
  WebGLRenderer, CanvasTexture, SRGBColorSpace, DoubleSide,
} from 'three';
import { ramp } from '../utils/orbitalFlight';

function livery() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#edf1f4';
  ctx.fillRect(0,0,512,2048);
  ctx.translate(256,1024);
  ctx.rotate(-Math.PI/2);
  ctx.fillStyle = '#162537';
  ctx.font = 'bold 100px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('MIURA 5',0,35);
  ctx.fillStyle = '#ed6228';
  ctx.fillRect(270,-38,220,16);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createVehicle(canvas, context) {
  const renderer = new WebGLRenderer({ canvas, context, alpha:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(32,1,.1,500);
  const sun = new DirectionalLight(0xfff1dc,3.8);
  sun.position.set(-5,7,5);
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
  const paint = livery();
  const hull = tube(first,-.6,18.8,1,white);
  hull.material.map = paint;
  hull.rotation.y = Math.PI;
  tube(first,9.9,2.2,1.01,dark);
  tube(first,-10.26,.52,1,steel);
  for (const y of [-9.9,-8,-2,5,8.7,10.8]) tube(first,y,.08,1.016,y===8.7?amber:steel);
  for (const x of [-1,1]) part(first,new BoxGeometry(.1,17,.14),white,0,x);
  const jets = [];
  function engine(parent,x,y,z,r,upper) {
    const base = group(parent,x,y,z);
    tube(base,.78*r,1.56*r,r,steel,r*.4);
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
              gl_FragColor = vec4(tint, strength * smoothstep(0., .86, heat));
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
  tube(vehicle,4.1,8.2,1,white);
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
  const pad = group(scene,0,-22.3);
  part(pad,new BoxGeometry(17,1,12),steel,-.5);
  for (const x of [-5,-3]) part(pad,new BoxGeometry(.3,29,.5),steel,14,x);
  for (let i=0;i<14;i++) {
    part(pad,new BoxGeometry(2.85,.16,.3),white,i*2+1,-4).rotation.z = i%2?.78:-.78;
  }

  return {
    draw({t,altitude,tilt,gap,shell,release,booster,vacuum},azimuth) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      if (camera.userData.width !== w || camera.userData.height !== h) {
        renderer.setSize(w,h,false);
        camera.userData = {width:w, height:h};
      }
      camera.aspect = w/h;
      const zoom = ramp((t-161)/22);
      const close = ramp((t-575)/27);
      const distance = (91-47*zoom-22*close)/Math.min(1,camera.aspect);
      camera.position.set(distance*Math.sin(azimuth),-distance*.16,distance*Math.cos(azimuth));
      camera.lookAt(0,0,0);
      camera.updateProjectionMatrix();
      pad.position.y = -22.3-altitude*1000+4;
      vehicle.rotation.z = -tilt;
      const offset = 4-9*zoom-4.8*close-release;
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
      jets.forEach(({jet,upper},i) => {
        jet.visible = upper?vacuum:booster && t>0;
        jet.scale.y = (.92+.08*Math.sin(9*t+i))*(upper?ramp((t-158)/2):Math.min(1,altitude*1000/13));
      });
      renderer.render(scene,camera);
    },
    dispose() {
      scene.traverse(node => {
        node.geometry?.dispose();
        node.material?.dispose();
      });
      paint.dispose();
      renderer.dispose();
    },
  };
}
