import {
  CanvasTexture, Color, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh,
  MeshStandardMaterial, PlaneGeometry, SRGBColorSpace,
} from 'three';

import { terrainOffset } from '../utils/kourouElevation';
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
  const surface = ctx.getImageData(0,0,1024,1024).data;
  ctx.translate(512,512);
  ctx.scale(2,2);
  // The civil works footage shows ochre shoulders, wet ground and a forest edge.
  // Paint these details on the scene only, keeping the satellite layer intact.
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = '#c69578';
  ctx.fillRect(-256,-256,512,512);
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#be8963';
  ctx.beginPath();
  ctx.roundRect(-59,-58,121,99,19);
  ctx.stroke();
  ctx.lineWidth = .55;
  ctx.strokeStyle = '#86553788';
  for (const margin of [-1,1]) {
    ctx.beginPath();
    ctx.roundRect(-59-margin,-58-margin,121+2*margin,99+2*margin,19);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.roundRect(-44,-52,57,20,7);
  ctx.fillStyle = '#917455';
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-42,-50,53,16,6);
  ctx.fillStyle = '#787961';
  ctx.fill();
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
    coords.setZ(i,terrainOffset(x,z));
  }
  ground.geometry.computeVertexNormals();
  ground.rotation.x = -Math.PI/2;
  ground.position.y = -5.5;
  ground.receiveShadow = true;
  parent.add(ground);

  const foliage = new IcosahedronGeometry(1,1);
  const points = foliage.attributes.position;
  for (let i=0;i<points.count;i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
    const scale = 1+.17*Math.sin(13*x+19*y+17*z);
    points.setXYZ(i,x*scale,y*scale,z*scale);
  }
  const leaves = new MeshStandardMaterial({roughness:1});
  leaves.onBeforeCompile = shader=>{
    shader.vertexShader = 'varying vec3 crown;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n crown = position;');
    shader.fragmentShader = 'varying vec3 crown;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
      vec3 fleck = sin(crown*vec3(43.,37.,51.));
      diffuseColor.rgb *= .82+.21*fleck.y+.19*fleck.z*fleck.x+.13*sin(dot(crown,vec3(89.,74.,91.)));
      `);
  };
  const canopy = new InstancedMesh(foliage,leaves,12000);
  const matrix = new Matrix4();
  let count = 0;
  for (let i=0;i<3000;i++) {
    const x = (random()-.5)*290, z = (random()-.5)*270;
    if ((Math.abs(x)<46 && Math.abs(z)<29) || (z>0 && Math.abs(x)<11)) continue;
    // Keep tree crowns away from bright clearings in the optical image.
    const pixel = 4*(Math.floor(512+z*2)*1024+Math.floor(512+x*2));
    if (surface[pixel+1]<=surface[pixel] || surface[pixel+1]>140) continue;
    if (Math.abs(x)<65 && z< -25 && z> -64) continue;
    const r = 1.6+random()*3.2;
    const y = -5.8+terrainOffset(x,z);
    ctx.fillStyle = '#0c211ab0';
    ctx.beginPath();
    ctx.ellipse(x+r*.6,z-r*.6,r*1.6,r,0,0,7);
    ctx.fill();
    for (let k=0;k<4;k++) {
      const size = k===0?r:r*(.48+random()*.4);
      matrix.makeScale(size,size*(1.55+random()*.9),size);
      matrix.setPosition(x+(k?Math.sin(2*k)*r*.75:0),y+size*(.6+random()*.5),z+(k?Math.cos(2*k)*r*.75:0));
      canopy.setMatrixAt(count,matrix);
      canopy.setColorAt(count++,new Color().setHSL(.23+random()*.12,.34+random()*.32,.065+random()*.09));
    }
  }
  canopy.count = count;
  parent.add(canopy);
  return map;
}
