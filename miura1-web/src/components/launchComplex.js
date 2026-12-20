import {
  BoxGeometry, Color, CylinderGeometry, Group, InstancedMesh, MeshStandardMaterial,
  Object3D, SphereGeometry, Vector3,
} from 'three';
import { ramp } from '../utils/orbitalFlight';

// Visual interpretation of the published concept. Coordinates are local to the model.
const zinc = 0xa2acb0, steel = 0x56636a, white = 0xe7e6dc, red = 0xc92236;
const concrete = 0xb7afa4, dark = 0x272d31, gold = 0xf2bd47;
const up = new Vector3(0,1,0);

// Group repeated members by geometry instead of submitting each truss separately.
function assembly(parent) {
  const batches = new Map();
  function add(shape,color,position,size,direction) {
    const node = new Object3D();
    node.position.set(...position);
    node.scale.set(...size);
    if (direction) node.quaternion.setFromUnitVectors(up,direction);
    node.updateMatrix();
    if (!batches.has(shape)) batches.set(shape,[]);
    batches.get(shape).push([node.matrix,color]);
  }
  function box(x,y,z,w,h,d,color) {
    add('box',color,[x,y,z],[w,h,d]);
  }
  function beam(a,b,width,color,round=false) {
    const start = new Vector3(...a), end = new Vector3(...b);
    const axis = end.clone().sub(start);
    add(round?'tube':'box',color,start.lerp(end,.5).toArray(),
      [width,axis.length(),width],axis.normalize());
  }
  function finish() {
    for (const [shape,parts] of batches) {
      const geometry = shape==='box' ? new BoxGeometry() :
        shape==='tube' ? new CylinderGeometry(.5,.5,1,20) : new SphereGeometry(.5,20,10);
      const mesh = new InstancedMesh(geometry,new MeshStandardMaterial({roughness:.72}),parts.length);
      parts.forEach(([matrix,color],i)=>{
        mesh.setMatrixAt(i,matrix);
        mesh.setColorAt(i,new Color(color));
      });
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
    }
  }
  return {add,box,beam,finish};
}

function lattice({beam},x,z,y,height,foot,head,levels) {
  const corner = (i,k)=>{
    const r = (foot+(head-foot)*i/levels)/2;
    return [x+[-r,r,r,-r][k],y+height*i/levels,z+[-r,-r,r,r][k]];
  };
  for (let i=0;i<levels;i++) {
    for (let k=0;k<4;k++) {
      const next = (k+1)%4;
      beam(corner(i,k),corner(i+1,k),.155,zinc);
      beam(corner(i+1,k),corner(i+1,next),.115,steel);
      beam(corner(i,k),corner(i+1,next),.085,zinc);
      beam(corner(i,next),corner(i+1,k),.075,zinc);
    }
  }
}

export function launchComplex(pad) {
  const fixed = assembly(pad);
  const {box,beam,add} = fixed;
  // Jointed apron, service lane and recessed exhaust channel.
  for (let x=-40;x<=40;x+=4) {
    for (let z=-22;z<=22;z+=4) {
      if (x>=-20 && x<=0 && Math.abs(z)<4) continue;
      const tone = Math.round(169+7*Math.sin(x*21+z*13));
      box(x,-5.43,z,3.966,.22,3.966,(tone+7)*65536+tone*256+tone-6);
    }
  }
  box(0,-5.44,58,12,.25,68,steel);
  for (let i=0;i<13;i++) box(0,-5.30,27+i*5,.15,.02,2,white);
  for (const s of [-1,1]) {
    box(0,-5.30,21*s,78,.02,.16,gold);
    box(39*s,-5.30,0,.16,.02,42,gold);
    box(-10,-3.15,s*4,24,4.7,.45,concrete);
    box(-10,-.77,s*4,24,.13,.55,steel);
    box(0,-2.67,2.7*s,5.6,5.3,1.55,concrete);
    box(0,-.18,1.92*s,5.8,.4,1.25,steel);
    for(let i=0;i<5;i++) box(i-2,-.92,1.93*s,.25,1.4,.2,dark);
    for (const x of [-1,1]) {
      beam([x*1.6,0,s*1.95],[x*.75,.59,s*.75],.32,steel);
      box(x*.82,.51,s*.82,.42,.3,.4,gold);
    }
  }
  box(-10,-5.35,0,24,.2,7.6,dark);
  box(2,-2.7,0,.4,5.4,8,concrete);
  // Tapered lattice mast and low auxiliary shelters.
  lattice(fixed,-17,-9,-5.3,32,5,.62,11);
  beam([-17,26.7,-9],[-17,32,-9],.31,red,true);
  beam([-17,32,-9],[-17,35,-9],.09,steel,true);
  for(const [x,z] of [[-11,-16],[8,8],[32,-14]]) {
    box(x,-3.5,z,6,3.6,4,0x697077);
    box(x,-1.62,z,6.4,.2,4.4,white);
    box(x+1,-3.97,z+2.01,1.42,2.7,.05,zinc);
  }
  // Ribbed hall and exposed red portal frames from the concept illustration.
  box(30,-.85,-5,22,9,12,zinc);
  box(30,3.78,-5,22.4,.35,12.4,white);
  box(18.96,-1,-5,.1,8.5,10.5,dark);
  for(let i=0;i<44;i++) box(19.25+i*.5,-.85,1,.085,8.95,.18,white);
  for(const x of [11,14,17,19]) {
    for(const z of [-11,1]) box(x,-.78,z,.31,9.1,.31,red);
    box(x,3.8,-5,.38,.42,12.4,red);
  }
  for(const z of [-11,1]) box(15,3.6,z,8,.35,.3,red);
  for(const z of [-1,1]) box(10,-5.23,z,16,.14,.12,steel);
  for(let i=0;i<3;i++) {
    const x = 12.6+2.55*i;
    beam([x,-4.88,7],[x,.38,7],2.08,white,true);
    for(const y of [-4.85,.38]) add('cap',zinc,[x,y,7],[2.08,1.02,2.08]);
    for(const y of [-4.3,-.25]) beam([x,y,7],[x,y+.11,7],2.14,steel,true);
    beam([x,-4.8,8.14],[x,.55,8.14],.09,steel,true);
    beam([x,-4.8,7],[x,-4.8,3],.19,zinc,true);
  }
  for (let i=0;i<3;i++) beam([2,-4.8,3+i*.3],[19,-4.8,3+i*.3],.2,zinc,true);
  fixed.finish();

  const support = new Group();
  support.position.set(2.35,-5.3,0);
  pad.add(support);
  const frame = assembly(support);
  lattice(frame,0,0,0,39.6,1.65,1.22,15);
  for (const z of [-.42,0,.42]) frame.beam([.82,0,z],[.82,37,z],.17,zinc,true);
  for (const y of [6,14,24,32]) {
    frame.box(0,y,0,2.1,.16,2.2,steel);
    frame.box(-1.1,y+.22,0,.73,.28,.45,zinc);
    for (const z of [-1,1]) {
      frame.box(0,y+.89,z,2,.055,.055,gold);
      for(const x of [-.96,0,.96]) frame.box(x,y+.45,z,.05,.91,.05,steel);
    }
  }
  frame.finish();
  return t=>{ support.rotation.z = -.16*ramp(t/2.5); };
}
