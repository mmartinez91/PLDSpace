import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { missionStore } from '../utils/missionStore';
import { sampleFlight, smoothstep } from '../utils/flightModel';

export default function RocketFlame() {
  const flame = useRef(), light = useRef();
  useFrame(() => {
    const { time } = missionStore.getSnapshot();
    const flight = sampleFlight(time);
    const intensity = flight.engineOn ? (0.35 + 0.65 * smoothstep((time + 2) / 2)) : 0;
    flame.current.visible = flight.engineOn;
    // Mission-time flicker freezes on pause and reproduces exactly when seeking.
    flame.current.scale.set(1, intensity * (1 + Math.sin(time * 47) * 0.08), 1);
    light.current.intensity = intensity * 65;
  });
  return <group>
    <group ref={flame} visible={false}>
      <mesh position={[0, -2.8, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.46, 5.8, 24]} /><meshBasicMaterial color="#ff6a19" transparent opacity={0.65} depthWrite={false} /></mesh>
      <mesh position={[0, -1.5, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.28, 3.2, 24]} /><meshBasicMaterial color="#fff1c7" toneMapped={false} /></mesh>
    </group>
    <pointLight ref={light} position={[0, -0.8, 0]} color="#ff8b42" intensity={0} distance={28} decay={2} />
  </group>;
}

