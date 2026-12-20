import { DoubleSide } from 'three';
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
      <mesh position={[0,.135,0]}>
        <cylinderGeometry args={[.114,.227,.27,48,1,true]} />
        <meshStandardMaterial color="#574f4d" metalness={.6} roughness={.36} side={DoubleSide}/>
      </mesh>
      <mesh position={[0,.224,0]}>
        <cylinderGeometry args={[.142,.142,.025,32]}/><meshStandardMaterial color="#1c1718"/>
      </mesh>
      {[[.014,.23],[.16,.172],[.255,.16],[.34,.344],[.49,.355],[1.94,.352],[9.42,.354],[11.41,.353]].map(([y,r])=>
        <mesh key={y} position={[0,y,0]}>
          <cylinderGeometry args={[r,r,.024,48]}/><meshStandardMaterial color="#989891" metalness={.6} roughness={.45}/>
        </mesh>)}
      {[0,Math.PI].map(angle=><group key={angle} rotation={[0,angle,0]}>
        <mesh position={[.35,6.51,0]}>
          <boxGeometry args={[.034,8.75,.066]}/><meshStandardMaterial color="#293342"/>
        </mesh>
        {[2.7,4.27,6.1,7.94,9.49,10.75].map(y=><mesh key={y} position={[.368,y,0]}>
          <boxGeometry args={[.02,.067,.084]}/><meshStandardMaterial color="#7c8183"/>
        </mesh>)}
      </group>)}
      {[0, 1, 2, 3].map(i => <group key={i} rotation={[0, i * Math.PI / 2, 0]}>
        <mesh geometry={fin}><meshStandardMaterial color="#ecebe4" /></mesh>
        <mesh position={[0.555, 1.355, 0]} rotation={[0, 0, 0.572]}>
          <boxGeometry args={[0.053, 0.87, 0.054]} /><meshStandardMaterial color="#939697" />
        </mesh>
        <mesh position={[0.79, 0.735, 0]}>
          <boxGeometry args={[0.054, 0.51, 0.054]} /><meshStandardMaterial color="#939697" />
        </mesh>
      </group>)}
      <Airbrakes />
      <RocketFlame />
      {children}
    </group>
  </group>;
});
export default Rocket;
