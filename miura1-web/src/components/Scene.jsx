import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Experience from './Experience';
import Loader from './Loader';

// Lazily loaded with three.js, R3F and drei, so the story and controls paint first.
export default function Scene() {
  return <>
    <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ fov: 42, near: 0.1, far: 4000, position: [17, 11, 25] }} gl={{ antialias: true, alpha: false }} fallback={<div className="scene-error" role="alert">Tu navegador no dispone de WebGL. Activa la aceleración gráfica para ver la misión.</div>}>
      <Suspense fallback={null}><Experience /></Suspense>
    </Canvas>
    <Loader />
  </>;
}
