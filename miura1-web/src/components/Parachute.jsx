import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { DoubleSide } from 'three';
import { missionStore } from '../utils/missionStore';
import { sampleFlight } from '../utils/flightModel';
import { missionData } from '../data/missionData';
import { noseOffset } from '../utils/vehiclePose';

const radius = missionData.recovery.canopyDiameterM / 2;

export default function Parachute() {
  const rig = useRef(), canopy = useRef();
  useFrame(() => {
    const flight = sampleFlight(missionStore.getSnapshot().time);
    rig.current.visible = flight.parachute > 0 && !flight.finished;
    // Prescribed nose attachment, not a measured recovery harness position.
    const [x, y, z] = noseOffset(flight.tilt, flight.yaw);
    rig.current.position.set(x, flight.y + y, z);
    canopy.current.scale.set(flight.parachute, Math.max(0.08, flight.parachute), flight.parachute);
  });
  return <group ref={rig} visible={false}>
    <group ref={canopy}>
      <mesh position={[0, 15, 0]}>
        <sphereGeometry args={[radius, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#e9e0ca" side={DoubleSide} roughness={0.95} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const angle = i * Math.PI / 6;
        return <Line key={i} points={[[0, 0, 0], [Math.cos(angle)*radius, 15, Math.sin(angle)*radius]]} color="#bcc4c7" lineWidth={0.7} />;
      })}
    </group>
  </group>;
}

