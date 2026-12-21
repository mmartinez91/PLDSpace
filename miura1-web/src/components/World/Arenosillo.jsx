import { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import { BufferAttribute, PlaneGeometry, SRGBColorSpace } from 'three';
import { site, siteHeight, deckHeight } from '../../utils/arenosillo';
import { surfacePosition, toLocal } from '../../utils/geography';

function terrain() {
  const mesh = new PlaneGeometry(1,1,160,160);
  const { position, uv } = mesh.attributes;
  const tint = new BufferAttribute(new Float32Array(position.count*4),4);
  mesh.setAttribute("color",tint);
  for(let i=0;i<position.count;i++){
    const edge = Math.max(Math.abs(2*uv.getX(i)-1),Math.abs(2*uv.getY(i)-1));
    const fade = Math.min(1,(1-edge)/.55);
    tint.setXYZW(i,1,1,1,fade*fade*(3-2*fade));
    const lat = site.south+uv.getY(i)*(site.north-site.south);
    const lon = site.west+uv.getX(i)*(site.east-site.west);
    const [x,y,z] = toLocal(surfacePosition(lat,lon,siteHeight(lat,lon)));
    const blend = Math.min(1,Math.max(0,(Math.hypot(x,z)-70)/120));
    position.setXYZ(i,x,-3.22+(y-deckHeight+3.22)*blend,z);
  }
  mesh.computeVertexNormals();
  return mesh;
}

export default function Arenosillo() {
  const map = useTexture(import.meta.env.BASE_URL+'textures/arenosillo-detail.webp');
  const geometry = useMemo(()=>terrain(),[]);
  return <mesh geometry={geometry}>
    <meshStandardMaterial map={map} map-colorSpace={SRGBColorSpace} color="#445569"
      roughness={.96} transparent vertexColors depthWrite={false}/>
  </mesh>;
}
