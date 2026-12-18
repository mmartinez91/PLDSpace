import Airbrakes from './Airbrakes';
import { forwardRef, useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { CanvasTexture, SRGBColorSpace } from 'three';
import RocketFlame from './RocketFlame';

const Rocket = forwardRef(function Rocket({ children, ...props }, ref) {
  const original = useLoader(STLLoader, import.meta.env.BASE_URL + 'Miura-1_v53.stl');
  const geometry = useMemo(() => {
    const model = original.clone();
    model.rotateX(-Math.PI / 2);
    model.computeBoundingBox();
    const box = model.boundingBox;
    const scale = 12.5 / (box.max.y - box.min.y);
    model.translate(-(box.max.x + box.min.x) / 2, -box.min.y, -(box.max.z + box.min.z) / 2);
    model.scale(scale, scale, scale);
    model.computeVertexNormals();
    return model;
  }, [original]);
  const label = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e9eceb'; ctx.fillRect(0, 0, 256, 1024);
    ctx.translate(128, 510); ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#111820'; ctx.font = 'bold 64px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MIURA 1', 0, 22);
    const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace;
    return texture;
  }, []);
  return (
    <group ref={ref} {...props}>
      <group position={[0, -6.25, 0]}>
      <mesh geometry={geometry}><meshStandardMaterial color="#e9eceb" metalness={0.35} roughness={0.42} /></mesh>
      <mesh position={[0, 6.8, 0.365]}><planeGeometry args={[0.38, 3.0]} /><meshStandardMaterial map={label} roughness={0.65} /></mesh>
      <Airbrakes />
      <RocketFlame />
      {children}
      </group>
    </group>
  );
});
export default Rocket;

