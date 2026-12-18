import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { missionStore } from '../utils/missionStore';
import { brakeOpening } from '../utils/trajectory';

// Illustrative hinged panels, in metres relative to the base of the vehicle.
export default function Airbrakes() {
  const ring = useRef();
  useFrame(() => {
    const opening = brakeOpening(missionStore.getSnapshot().time);
    ring.current.visible = opening > 0;
    for (const mount of ring.current.children) {
      mount.children[0].rotation.x = opening * 1.24;
    }
  });
  return <group ref={ring} visible={false} position={[0, 2.2, 0]}>
    {[0, 1, 2, 3].map(i => <group key={i} rotation={[0, i * Math.PI / 2, 0]}>
      <group position={[0, 0, 0.35]}>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[0.38, 0.96, 0.045]} />
          <meshStandardMaterial color="#b4bbc1" metalness={0.45} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.88, 0]}>
          <boxGeometry args={[0.39, 0.09, 0.05]} />
          <meshStandardMaterial color="#d55c24" />
        </mesh>
      </group>
    </group>)}
  </group>;
}
