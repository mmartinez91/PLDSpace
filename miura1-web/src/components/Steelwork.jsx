import { useLayoutEffect, useRef } from 'react';
import { Color, Object3D } from 'three';

// Static painted sections share geometry and material, including the handrails.
export default function Steelwork({ sections }) {
  const mesh = useRef();
  useLayoutEffect(() => {
    const beam = new Object3D(), tint = new Color();
    sections.forEach(([color,x,y,z,w,h,d,angle=0],i) => {
      beam.position.set(x,y,z);
      beam.scale.set(w,h,d);
      beam.rotation.z = angle;
      beam.updateMatrix();
      mesh.current.setMatrixAt(i,beam.matrix);
      mesh.current.setColorAt(i,tint.set(color));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  },[sections]);
  return <instancedMesh ref={mesh} args={[null,null,sections.length]}>
    <boxGeometry /><meshStandardMaterial metalness={.28} roughness={.64} />
  </instancedMesh>;
}
