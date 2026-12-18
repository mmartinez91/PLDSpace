import { forwardRef, useEffect, useMemo } from 'react';
import { missionData } from '../data/missionData';
import { createFin, createHull } from '../utils/vehicleGeometry';
import { createVehiclePaint } from '../utils/vehiclePaint';
import Airbrakes from './Airbrakes';
import RocketFlame from './RocketFlame';

const Rocket = forwardRef(function Rocket({ children, ...props }, ref) {
  const hull = useMemo(createHull, []);
  const fin = useMemo(createFin, []);
  const paint = useMemo(createVehiclePaint, []);
  useEffect(() => () => paint?.dispose(), [paint]);
  return <group ref={ref} {...props}>
    <group position={[0, -missionData.vehicle.height / 2, 0]}>
      <mesh geometry={hull}>
        <meshStandardMaterial map={paint} roughness={0.43} metalness={0.09} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.14, 0.265, 0.3, 32]} />
        <meshStandardMaterial color="#485260" metalness={0.6} roughness={0.45} />
      </mesh>
      {[0, 1, 2, 3].map(i => <group key={i} rotation={[0, i * Math.PI / 2, 0]}>
        <mesh geometry={fin}><meshStandardMaterial color="#ecebe4" /></mesh>
        <mesh position={[0.555, 1.355, 0]} rotation={[0, 0, 0.572]}>
          <boxGeometry args={[0.053, 0.87, 0.054]} /><meshStandardMaterial color="#f4b51d" />
        </mesh>
        <mesh position={[0.79, 0.735, 0]}>
          <boxGeometry args={[0.054, 0.51, 0.054]} /><meshStandardMaterial color="#f4b51d" />
        </mesh>
      </group>)}
      <Airbrakes />
      <RocketFlame />
      {children}
    </group>
  </group>;
});
export default Rocket;
