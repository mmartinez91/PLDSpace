import { DoubleSide, LatheGeometry, Vector2 } from 'three';
import { forwardRef, useEffect, useMemo } from 'react';
import { missionData } from '../data/missionData';
import { createFin, createHull } from '../utils/vehicleGeometry';
import { createVehiclePaint } from '../utils/vehiclePaint';
import Airbrakes from './Airbrakes';
import RocketFlame from './RocketFlame';

const Rocket = forwardRef(function Rocket({ children, ...props }, ref) {
  const bell = useMemo(() => new LatheGeometry([
    [.227,0],[.221,.038],[.204,.095],[.179,.15],[.14,.21],[.113,.24],[.111,.26],
  ].map(([r,y])=>new Vector2(r,y)),48),[]);
  const hull = useMemo(createHull, []);
  const fin = useMemo(createFin, []);
  const paint = useMemo(createVehiclePaint, []);
  useEffect(() => () => paint?.dispose(), [paint]);
  return <group ref={ref} {...props}>
    <group position={[0, -missionData.vehicle.height / 2, 0]}>
      <mesh geometry={hull}>
        <meshStandardMaterial map={paint} roughness={0.43} metalness={0.09} />
      </mesh>
      <mesh geometry={bell}>
        <meshStandardMaterial color="#786456" metalness={.68} roughness={.42} side={DoubleSide}/>
      </mesh>
      <mesh position={[0,.251,0]}>
        <cylinderGeometry args={[.11,.11,.012,32]}/><meshStandardMaterial color="#161315"/>
      </mesh>
      {[[.042,.222],[.1,.205],[.15,.181],[.21,.143]].map(([y,r])=>
        <mesh key={y} position={[0,y,0]}>
          <cylinderGeometry args={[r,r,.009,48,1,true]}/>
          <meshStandardMaterial color="#94847b" roughness={.37} metalness={.72}/>
        </mesh>)}
      {[[.255,.16],[.34,.344],[.49,.355],[1.94,.352],[9.42,.354],[11.41,.353]].map(([y,r])=>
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
