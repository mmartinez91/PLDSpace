import {
  CanvasTexture, Color, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh,
  MeshStandardMaterial, PlaneGeometry, SRGBColorSpace,
} from 'three';

import { localCrop } from '../utils/guianaMap';

// Stylised coastal forest. Keep the apron and the southern access road clear.
export function guianaTerrain(parent,local) {
  let seed = 6181;
  function random() {
    seed = Math.imul(seed,16807)>>>0;
    return seed/4294967296;
  }
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(local,...localCrop(512),0,0,1024,1024);
  ctx.translate(512,512);
  ctx.scale(2,2);
  for (let i=0;i<32000;i++) {
    ctx.fillStyle = random()<.5?'#182e201a':'#d6b9691c';
    ctx.fillRect(random()*512-256,random()*512-256,random()*4,random()*3);
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  const ground = new Mesh(new PlaneGeometry(512,512,100,100),new MeshStandardMaterial({map}));
  const coords = ground.geometry.attributes.position;
  for (let i=0;i<coords.count;i++) {
    const x = coords.getX(i), z = -coords.getY(i);
    const clearance = Math.max(Math.abs(x)-43,Math.abs(z)-25);
    if (clearance>0 && Math.abs(x)>8) {
      coords.setZ(i,Math.min(1,clearance/24)*(1.6*Math.sin(.08*x)*Math.cos(.11*z)+random()*.6));
    }
  }
  ground.geometry.computeVertexNormals();
  ground.rotation.x = -Math.PI/2;
  ground.position.y = -5.5;
  parent.add(ground);

  const canopy = new InstancedMesh(new IcosahedronGeometry(1,0),new MeshStandardMaterial({roughness:1}),12000);
  const matrix = new Matrix4();
  let count = 0;
  for (let i=0;i<3000;i++) {
    const x = (random()-.5)*290, z = (random()-.5)*270;
    if ((Math.abs(x)<46 && Math.abs(z)<29) || (z>0 && Math.abs(x)<11)) continue;
    const r = 1.4+random()*2.9;
    const y = r-5+random()*2;
    ctx.fillStyle = '#0c211ab0';
    ctx.beginPath();
    ctx.ellipse(x+r*.6,z-r*.6,r*1.6,r,0,0,7);
    ctx.fill();
    for (let k=0;k<4;k++) {
      const size = k===0?r:r*(.48+random()*.4);
      matrix.makeScale(size,size*(1+random()*.7),size);
      matrix.setPosition(x+(k?Math.sin(2*k)*r*.75:0),y+random()*1.7,z+(k?Math.cos(2*k)*r*.75:0));
      canopy.setMatrixAt(count,matrix);
      canopy.setColorAt(count++,new Color().setHSL(.23+random()*.12,.34+random()*.32,.085+random()*.14));
    }
  }
  canopy.count = count;
  parent.add(canopy);
  return map;
}
