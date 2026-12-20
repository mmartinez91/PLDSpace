import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import LightHalo from './LightHalo';
import { missionStore } from '../utils/missionStore';
import { smoothstep } from '../utils/trajectory';
import Steelwork from './Steelwork';

const mast = [], white = '#d7d6cf', steel = '#81929c', cable = '#242833';
for (const side of [-1,1]) {
  const z = side*.26;
  mast.push([white,.29,6.32,z,.11,12.64,.09],[white,-.34,6.32,z,.11,12.64,.09]);
  for(let i=0;i<20;i++) {
    mast.push([steel,-.025,i*.63+.31,z,.88,.047,.05,(i%2?1:-1)*.79]);
  }
  mast.push([cable,side*.1,6.3,0,.085,12.6,.1]);
}
for(let i=0;i<=20;i++) mast.push([white,-.025,i*.63,0,.72,.083,.59]);
for(let i=0;i<39;i++) mast.push([steel,-.4,i*.308,0,.038,.033,.43]);
mast.push([white,.31,11.06,0,.12,3,.54],[steel,0,12.85,0,.033,1.1,.033]);

// Illustrative drooping umbilicals. Both ends are defined in the mast frame.
const hoses = [];
for(const [height,reach,sag] of [[11.3,3.05,.62],[9.4,2.7,.26],[8,2.4,.74]]){
  const lines = [];
  const y = t=>-.47*t-4*sag*t*(1-t);
  for(let i=0;i<16;i++){
    const a=i/16,b=(i+1)/16,dy=y(b)-y(a),dx=reach/16;
    lines.push([height===9.4?steel:cable,reach*(a+b)/2,(y(a)+y(b))/2,0,
      Math.hypot(dx,dy)+.01,.047,.047,Math.atan2(dy,dx)]);
  }
  hoses.push({height,lines});
}

function Umbilical({height,lines}) {
  const pivot = useRef();
  useFrame(()=>{
    const t = missionStore.getSnapshot().time;
    pivot.current.rotation.z = -1.32*smoothstep((t+.6)/1.4);
  });
  return <group ref={pivot} position={[.28,height,.16]}>
    <Steelwork sections={lines}/>
  </group>;
}

export default function LaunchTower(props) {
  return <group {...props} rotation={[0,0,.19]}>
    <Steelwork sections={mast}/>
    <mesh position={[0,13.43,0]}>
      <sphereGeometry args={[.054,12,8]}/><meshBasicMaterial color="#ff5435"/>
    </mesh>
    <LightHalo warm position={[0,13.43,.06]} scale={.65}/>
    {hoses.map(hose=><Umbilical key={hose.height} {...hose}/>)}
  </group>;
}
