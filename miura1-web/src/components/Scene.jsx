import { Suspense, useEffect, useRef } from 'react';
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

export default function Scene({ onFailure }) {
  const canvas = useRef(null);
  useEffect(() => {
    const element = canvas.current;
    // Some GPU configurations reject multisampling but still support WebGL 2.
    const context = element.getContext('webgl2', { antialias: true, alpha: false })
      || element.getContext('webgl2');
    if (!context) {
      onFailure(new Error('WebGL 2 unavailable'));
      return;
    }
    const root = createRoot(element);
    const lost = () => onFailure(new Error('WebGL context lost'));
    element.addEventListener('webglcontextlost', lost);
    let disposed = false;
    const observer = new ResizeObserver(() => {
      if (disposed) return;
      const { width, height, top, left } = element.parentElement.getBoundingClientRect();
      const size = { width, height, top, left };
      if (!size.width || !size.height) return;
      root.configure({
        size, frameloop: 'demand', dpr: [1, 1.5],
        camera: { fov: 42, near: 0.1, far: 4000, position: [17, 11, 25] },
        gl: { context },
      }).then(() => {
        if (!disposed) root.render(
          <SceneBoundary onFailure={onFailure}>
            <Suspense fallback={null}><Experience /></Suspense>
          </SceneBoundary>
        );
      }).catch(error => { if (!disposed) onFailure(error); });
    });
    observer.observe(element.parentElement);
    return () => {
      disposed = true;
      observer.disconnect();
      element.removeEventListener('webglcontextlost', lost);
      root.unmount();
    };
  }, [onFailure]);
  return <>
    <canvas ref={canvas} style={{ display: 'block' }}>Activa WebGL para ver la misión.</canvas>
    <Loader />
  </>;
}
