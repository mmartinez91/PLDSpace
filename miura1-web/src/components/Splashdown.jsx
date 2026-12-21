import { missionStore } from '../utils/missionStore';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Object3D } from 'three';
import { impactYaw, sprayDrop } from '../utils/splash';

const count = 520;

export default function Splashdown({ elapsed }) {
  const spray = useRef();
  const drop = useMemo(()=>new Object3D(),[]);
  useFrame(()=>{
    const age = elapsed.current+missionStore.getSnapshot().sinking;
    spray.current.visible = age>0 && age<2;
    if (!spray.current.visible) return;
    let active = 0;
    for(let i=0;i<count;i++){
      const point = sprayDrop(i,age);
      if(!point) continue;
      const {x,y,z,size,angle} = point;
      drop.position.set(x,y,z);
      drop.scale.set(size,size*2.7,size);
      drop.rotation.set(angle,0,.24*Math.sin(i));
      drop.updateMatrix();
      spray.current.setMatrixAt(active++,drop.matrix);
    }
    spray.current.count = active;
    spray.current.instanceMatrix.needsUpdate = true;
  },-.5);
  return <instancedMesh ref={spray} args={[null,null,count]} rotation={[0,impactYaw,0]}
    visible={false} frustumCulled={false}>
    <sphereGeometry args={[1,6,5]}/>
    <meshBasicMaterial color="#b4d6eb" transparent opacity={.65} depthWrite={false}/>
  </instancedMesh>;
}
