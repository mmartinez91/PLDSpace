import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Object3D } from 'three';
import { missionStore } from '../utils/missionStore';
import { smoothstep } from '../utils/flightModel';
import { missionData } from '../data/missionData';

const { ignition } = missionData.animation;
export default function SmokeParticles({ count = 60 }) {
  const mesh = useRef();
  const dummy = useMemo(() => new Object3D(), []);
  useFrame(() => {
    const { time } = missionStore.getSnapshot();
    mesh.current.visible = time > ignition && time < 28;
    if (!mesh.current.visible) return;
    const p = (time - ignition) / (28 - ignition);
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996;
      const spread = 0.4 + p * (5 + i % 9);
      dummy.position.set(Math.cos(angle) * spread, 0.3 + p * (i % 5), Math.sin(angle) * spread);
      dummy.scale.setScalar((0.3 + p * 2) * (0.6 + (i % 7) / 7));
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.material.opacity = 0.30 * smoothstep(p * 12) * (1 - smoothstep(p));
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[null, null, count]} visible={false} frustumCulled={false}>
    <icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#aaa9b3" transparent opacity={0.2} depthWrite={false} />
  </instancedMesh>;
}

