import { sinkingPose } from '../utils/sinking';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, DoubleSide, SphereGeometry } from 'three';
import { missionStore } from '../utils/missionStore';
import { sampleFlight } from '../utils/flightModel';
import { missionData } from '../data/missionData';
import { noseOffset } from '../utils/vehiclePose';
import { canopyPose } from '../utils/descentVisuals';

const radius = missionData.recovery.canopyDiameterM / 2;
const panels = 16;
const angle = i => i*2*Math.PI/panels;

// One vented mesh with scalloped fabric between the radial seam lines.
function makeCanopy() {
  const fabric = new SphereGeometry(radius,panels*10,26,0,Math.PI*2,.115,Math.PI/2-.115);
  const { position, uv } = fabric.attributes;
  const colors = [], tint = new Color();
  for(let i=0;i<position.count;i++){
    const u = uv.getX(i)*panels, v = uv.getY(i);
    const fold = Math.abs(Math.sin(Math.PI*u));
    const swell = 1+.106*fold*(1-v);
    position.setXYZ(i,position.getX(i)*swell,position.getY(i)*.78+.22*fold*(1-v),position.getZ(i)*swell);
    tint.set(Math.floor(u)%2 ? '#f6f1dc' : '#dbd8cb');
    tint.multiplyScalar((.62+.38*Math.min(1,fold*3))*(v<.04 || v>.95 ? .65 : 1));
    colors.push(tint.r,tint.g,tint.b);
  }
  const color = position.clone();
  color.array.set(colors);
  fabric.setAttribute('color',color);
  fabric.computeVertexNormals();
  return fabric;
}

export default function Parachute() {
  const rig = useRef(), canopy = useRef(), lines = useRef();
  const geometry = useMemo(()=>makeCanopy(),[]);
  useFrame(() => {
    const {time,sinking} = missionStore.getSnapshot();
    const flight = sampleFlight(time);
    rig.current.visible = flight.parachute>0;
    if (!rig.current.visible) return;
    const {pitch,heave,drift,collapse} = sinkingPose(sinking);
    const [x,y,z] = noseOffset(flight.tilt+pitch,flight.yaw);
    const {spread,length,lean,depth} = canopyPose(flight.time);
    rig.current.position.set(x+drift,flight.y+y+heave,z);
    rig.current.scale.set(1-.48*collapse,1-.997*collapse,1-.28*collapse);
    rig.current.rotation.set(lean*.53,0,lean+.72*collapse);
    canopy.current.position.y = length;
    canopy.current.scale.set(spread,depth,spread);
    const reach = radius*spread;
    for(const mount of lines.current.children) {
      const cord = mount.children[0];
      cord.position.set(0,length/2,reach/2);
      cord.rotation.x = Math.atan2(reach,length);
      cord.scale.y = Math.hypot(length,reach);
    }
  });
  return <group ref={rig} visible={false}>
    <mesh ref={canopy} geometry={geometry}>
      <meshStandardMaterial vertexColors side={DoubleSide} roughness={.93}/>
    </mesh>
    <group ref={lines}>
      {Array.from({length:panels},(_,i)=>
        <group key={i} rotation={[0,angle(i)-Math.PI/2,0]}>
          <mesh>
            <cylinderGeometry args={[.012,.012,1,5]}/>
            <meshBasicMaterial color="#c6c1ac"/>
          </mesh>
        </group>)}
    </group>
  </group>;
}
