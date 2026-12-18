import { useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Object3D } from 'three';
import { missionData } from '../data/missionData';
import { missionStore } from '../utils/missionStore';
import { smoothstep } from '../utils/trajectory';

// Build the tapered mast from rectangular sections in one instanced draw.
const sections = [];
for (const side of [-1, 1]) {
  sections.push([0.3, 6.35, side * 0.21, 0.12, 12.7, 0.1, 0]);
  sections.push([-0.38, 2.8, side * 0.21, 0.13, 5.6, 0.1, 0]);
  sections.push([-0.1, 7.65, side * 0.21, 0.12, 4.15, 0.1, -0.136]);
}
for (let i = 0; i <= 16; i++) {
  const y = 0.12 + i * 0.58;
  const width = 0.75 - Math.max(0, y - 5.6) * 0.136;
  sections.push([0.32 - width / 2, y, 0, width, 0.105, 0.5, 0]);
}

export default function LaunchTower(props) {
  const frame = useRef(), arm = useRef();
  useLayoutEffect(() => {
    const beam = new Object3D();
    sections.forEach(([x, y, z, width, height, depth, angle], i) => {
      beam.position.set(x, y, z);
      beam.scale.set(width, height, depth);
      beam.rotation.z = angle;
      beam.updateMatrix();
      frame.current.setMatrixAt(i, beam.matrix);
    });
    frame.current.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame(() => {
    const { ignition, liftoff } = missionData.animation;
    const t = missionStore.getSnapshot().time;
    arm.current.rotation.z = 1.15 * smoothstep((t - ignition) / (liftoff - ignition));
  });
  return <group {...props}>
    <instancedMesh ref={frame} args={[null, null, sections.length]}>
      <boxGeometry /><meshStandardMaterial color="#c0c6c8" metalness={0.32} roughness={0.58} />
    </instancedMesh>
    <mesh position={[0.24, 11.15, 0]}>
      <boxGeometry args={[0.21, 3.08, 0.5]} /><meshStandardMaterial color="#dadad4" />
    </mesh>
    <mesh position={[0, 4.8, 0]}>
      <cylinderGeometry args={[0.07, 0.07, 9.6, 12]} /><meshStandardMaterial color="#172633" />
    </mesh>
    <mesh position={[0.24, 12.74, 0]}>
      <sphereGeometry args={[0.065, 12, 8]} /><meshBasicMaterial color="#ff5435" />
    </mesh>
    <group ref={arm} position={[0.32, 9.22, 0]}>
      <mesh position={[0.49, 0, 0]}>
        <boxGeometry args={[0.98, 0.13, 0.29]} /><meshStandardMaterial color="#e4b451" />
      </mesh>
      <mesh position={[0.44, -0.22, 0]} rotation={[0, 0, 0.46]}>
        <boxGeometry args={[0.98, 0.08, 0.12]} /><meshStandardMaterial color="#afb6bb" />
      </mesh>
    </group>
  </group>;
}
