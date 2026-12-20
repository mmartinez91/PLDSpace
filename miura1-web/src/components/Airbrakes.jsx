import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { missionStore } from '../utils/missionStore';
import { brakeOpening } from '../utils/trajectory';
import Steelwork from './Steelwork';

// Illustrative surface detail on both faces. Local origin is the hinge axis.
const panel = [
  ['#adb6bb',0,.48,0,.37,.94,.037],
  ['#cd5929',0,.895,0,.38,.085,.044],
  ['#3b4851',0,.95,0,.38,.023,.049],
];
for (const side of [-1,1]) {
  for (const x of [-.155,.155]) {
    panel.push(['#778896',x,.46,side*.025,.021,.82,.018]);
    for(let i=0;i<6;i++) panel.push(['#354351',x,.12+i*.135,side*.036,.013,.013,.005]);
  }
  for(const y of [.13,.48,.81]) panel.push(['#85929b',0,y,side*.024,.3,.017,.013]);
}

function Blade({ angle }) {
  const hinge = useRef();
  useFrame(() => {
    const opening = brakeOpening(missionStore.getSnapshot().time);
    hinge.current.rotation.x = opening*1.24;
  });
  return <group rotation={[0,angle,0]}>
    <group ref={hinge} position={[0,0,.365]}>
      <Steelwork sections={panel}/>
      <mesh rotation={[0,0,Math.PI/2]}>
        <cylinderGeometry args={[.044,.044,.44,16]}/>
        <meshStandardMaterial color="#46515c" metalness={.5}/>
      </mesh>
      {[-.18,.18].map(x=><mesh key={x} position={[x,0,0]} rotation={[0,0,Math.PI/2]}>
        <cylinderGeometry args={[.053,.053,.054,16]}/>
        <meshStandardMaterial color="#b4a07e" metalness={.42}/>
      </mesh>)}
    </group>
  </group>;
}

export default function Airbrakes() {
  return <group position={[0,2.2,0]}>
    {[0,1,2,3].map(i=><Blade key={i} angle={i*Math.PI/2}/>)}
  </group>;
}
