import { useLoader } from '@react-three/fiber';
import { useMemo } from 'react';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
export default function LaunchTower(props) {
  const original = useLoader(STLLoader, import.meta.env.BASE_URL + 'Miura-1_Tower.stl');
  const geometry = useMemo(() => {
    const model = original.clone();
    model.rotateX(-Math.PI / 2);
    model.computeBoundingBox();
    const box = model.boundingBox;
    model.translate(-(box.max.x + box.min.x) / 2, -box.min.y, -(box.max.z + box.min.z) / 2);
    model.scale(0.050106, 0.050106, 0.050106);
    model.computeVertexNormals();
    return model;
  }, [original]);
  return <mesh geometry={geometry} {...props}><meshStandardMaterial color="#65707b" metalness={0.65} roughness={0.6} /></mesh>;
}

