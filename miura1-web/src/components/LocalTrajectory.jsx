import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { sampleFlight } from '../utils/flightModel';
import { missionStore } from '../utils/missionStore';
import { missionData } from '../data/missionData';

// Prescribed route in the moving local metre frame, not an exhaust trail.
export default function LocalTrajectory() {
  const route = useRef();
  const points = useMemo(() => Array.from({ length: missionData.duration * 10 + 1 }, (_, tick) => {
    const f = sampleFlight(tick / 10);
    return [f.track[0], f.y, f.track[2]];
  }), []);
  useFrame(() => {
    const f = sampleFlight(missionStore.getSnapshot().time);
    route.current.position.set(-f.track[0], 0, -f.track[2]);
  });
  return <group ref={route}><Line points={points} color="#ffac70" lineWidth={1.3} transparent opacity={0.65} /></group>;
}
