import {
  BoxGeometry, CanvasTexture, CylinderGeometry, Group, Mesh, MeshStandardMaterial,
  Sprite, SpriteMaterial, IcosahedronGeometry, InstancedMesh, Matrix4, Color,
} from 'three';
import { ramp } from '../utils/orbitalFlight';

// Artistic reconstruction of the ELM-Diamant setting, not a site plan.
export function kourou(scene) {
  const pad = new Group();
  scene.add(pad);
  const steel = 0x708597, concrete = 0xadb4b5, rust = 0xcb4926;
  const cube = new BoxGeometry();
  const materials = new Map();
  function box(x,y,z,w,h,d,color,angle=0) {
    if (!materials.has(color)) materials.set(color,new MeshStandardMaterial({color}));
    const node = new Mesh(cube,materials.get(color));
    node.position.set(x,y,z);
    node.scale.set(w,h,d);
    node.rotation.z = angle;
    pad.add(node);
  }
  box(0,-6,0,660,1,440,0x457053);
  box(0,-5.45,0,84,.2,48,concrete);
  box(0,-5.45,42,12,.24,100,steel);
  const trees = new InstancedMesh(new IcosahedronGeometry(1,1),new MeshStandardMaterial(),2400);
  const matrix = new Matrix4();
  for (let i=0;i<2400;i++) {
    const size = 2+Math.sin(i*9);
    matrix.makeScale(size*1.8,size*1.65,size*1.8);
    matrix.setPosition((i*37%311)-155,-4,-27-i*53%92);
    trees.setMatrixAt(i,matrix);
    trees.setColorAt(i,new Color().setHSL(.37,.45,.11+.045*Math.sin(i)));
  }
  pad.add(trees);
  for (const sign of [-1,1]) {
    box(sign*4,-2.8,0,5,5,10,concrete);
    box(sign*2.7,-.23,0,3.8,.46,7,steel);
    box(sign*4.4,.15,0,.1,.75,7,rust);
    const x = sign*22;
    box(x,15,-9,.29,41,.29,steel);
    box(x,36,-9,.35,1,.35,rust);
    for (const side of [-1,1]) box(x+side*2,8,-9,.16,27,.16,steel,side*.15);
  }
  for (const x of [-7,-4]) {
    for (const z of [-2,1]) box(x,13,z,.32,37,.32,steel);
  }
  for (let i=0;i<12;i++) {
    const y = -4+i*3;
    box(-5.5,y,-.5,3.8,.21,3.8,i%3?steel:rust);
    for (const sign of [-1,1]) box(-5.5,y+1.5,1,.15,4.2,.15,concrete,sign*.785);
    box(-5.5,y+.8,1.35,3.8,.08,.08,rust);
  }
  for (const y of [6,17,26]) box(-2.85,y,-.4,3.6,.47,.86,steel);
  for (let i=0;i<3;i++) {
    box(-7.3-i*.24,11,0,.17,32,.17,i?concrete:rust);
    const tank = new Mesh(new CylinderGeometry(1.7,1.7,8,24),materials.get(concrete));
    tank.position.set(12+4*i,-1.3,-13);
    pad.add(tank);
    box(10+2*i,-4.7,-6,12,.34,.34,steel);
  }
  const mist = document.createElement('canvas');
  mist.width = mist.height = 96;
  const ctx = mist.getContext('2d');
  const gradient = ctx.createRadialGradient(48,48,0,48,48,48);
  gradient.addColorStop(0,'#fff');
  gradient.addColorStop(1,'#ffffff00');
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,96,96);
  const map = new CanvasTexture(mist);
  const clouds = Array.from({length:64},()=>{
    const puff = new Sprite(new SpriteMaterial({map,depthWrite:false}));
    pad.add(puff);
    return puff;
  });
  return {
    map,
    update(t,altitude) {
      pad.position.y = -17.85-altitude*1000;
      pad.visible = altitude<.22;
      if (!pad.visible) return;
      clouds.forEach((puff,i)=>{
        const age = (t/5+i/64)%1;
        const size = 3+age*18;
        puff.position.set((i%2?1:-1)*age*23,-2+age*(5+4*Math.sin(i)),4+4*Math.cos(i));
        puff.scale.setScalar(size);
        puff.material.opacity = .76*ramp(t/1.6)*(1-ramp((t-4)/6))*Math.sin(age*Math.PI);
      });
    },
  };
}
