import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { missionStore } from '../utils/missionStore';
import { sampleFlight, smoothstep } from '../utils/flightModel';

import { missionData } from '../data/missionData';

const { ignition, cutoff } = missionData.animation;
export default function RocketFlame() {
  const flame = useRef(), light = useRef();
  useFrame(() => {
    const { time } = missionStore.getSnapshot();
    const flight = sampleFlight(time);
    const intensity = smoothstep((time - ignition) / -ignition) * smoothstep((cutoff - time) / 0.45);
    flame.current.visible = flight.engineOn;
    // Mission-time flicker freezes on pause and reproduces exactly when seeking.
    const width = Math.sqrt(intensity) * (1 + 0.45 * smoothstep(flight.altitudeKm / 24));
    const pulse = 1 + 0.035 * Math.sin(time * 13) + 0.018 * Math.sin(time * 7);
    flame.current.scale.set(width, intensity * pulse, width);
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

