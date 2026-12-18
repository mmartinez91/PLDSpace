import { Suspense, useEffect, useRef, useState } from 'react';
import { createRoot, extend } from '@react-three/fiber';
import {
  AmbientLight, BoxGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight,
  Group, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, PointLight, RingGeometry, ShaderMaterial, SphereGeometry,
} from 'three';
import Experience from './Experience';
import Loader from './Loader';
import SceneBoundary from './SceneBoundary';

// Register only the JSX primitives used by the mission so unused Three modules can be dropped.
extend({
  AmbientLight, BoxGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight,
  Group, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, PointLight, RingGeometry, ShaderMaterial, SphereGeometry,
});

export default function Scene() {
  const canvas = useRef(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    const element = canvas.current;
    const root = createRoot(element);
    let disposed = false;
    const observer = new ResizeObserver(() => {
      const size = element.parentElement.getBoundingClientRect().toJSON();
      if (!size.width || !size.height) return;
      root.configure({
        size, frameloop: 'demand', dpr: [1, 1.5],
        camera: { fov: 42, near: 0.1, far: 4000, position: [17, 11, 25] },
        gl: { antialias: true, alpha: false },
      }).then(() => {
        if (!disposed) root.render(
          <SceneBoundary onFailure={setError}>
            <Suspense fallback={null}><Experience /></Suspense>
          </SceneBoundary>
        );
      }).catch(setError);
    });
    observer.observe(element.parentElement);
    return () => {
      disposed = true;
      observer.disconnect();
      root.unmount();
    };
  }, []);
  if (error) throw error;
  return <>
    <canvas ref={canvas} style={{ display: 'block' }}>Activa WebGL para ver la misión.</canvas>
    <Loader />
  </>;
}
