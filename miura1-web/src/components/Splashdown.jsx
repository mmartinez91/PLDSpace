import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Object3D } from 'three';
import { missionStore } from '../utils/missionStore';
import { missionData } from '../data/missionData';

const count = 320;
const vertex = `
  varying vec2 p;
  void main(){
    p=position.xy;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;
const fragment = `
  varying vec2 p;
  uniform float age;
  void main(){
    vec2 q=vec2(max(0.,abs(p.x)-5.6),p.y);
    float r=length(q);
    float textureWave=sin(p.x*3.+sin(p.y*4.))+sin(p.y*8.-p.x*5.)+.6*sin(17.*p.x+12.*p.y);
    float edge=r+.24*textureWave;
    float front=age*5.;
    float foam=1.-smoothstep(front-.5,front+.7,edge);
    float crest=1.-smoothstep(0.,.45,abs(edge-front));
    float alpha=(.52+.15*textureWave)*foam+.5*crest;
    gl_FragColor=vec4(.74,.9,.98,clamp(alpha,0.,.96));
    #include <colorspace_fragment>
  }
`;

// A short visual accent at T+306. Direct seeks show the same final still.
export default function Splashdown() {
  const group = useRef(), spray = useRef(), foam = useRef();
  const elapsed = useRef(1), fromPlayback = useRef(false);
  const drop = useMemo(()=>new Object3D(),[]);
  useFrame(({invalidate},delta)=>{
    const {time,playing} = missionStore.getSnapshot();
    group.current.visible = time===missionData.duration;
    if (!group.current.visible) {
      fromPlayback.current = playing;
      elapsed.current = 0;
      return;
    }
    const animate = fromPlayback.current && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const age = animate ? Math.min(1,elapsed.current+Math.min(delta,.07)) : 1;
    elapsed.current = age;
    if(age<1) invalidate();
    foam.current.uniforms.age.value = age;
    for(let i=0;i<count;i++){
      const side = i%2 ? 1 : -1;
      const speed = 1.1+3.9*(.5+.5*Math.sin(i*37.091));
      const size = .027+.11*(.5+.5*Math.cos(i*13.47));
      const x = (i*59%317)/26-6;
      const y = Math.max(0,age*(speed*1.65+3*Math.sin(i*15.3)-7*age));
      drop.position.set(x+age*Math.sin(i),y,side*(.35+age*speed*(.65+.35*Math.sin(i))));
      drop.scale.set(size,size*(1.3+speed*.53),size);
      drop.rotation.set(side*age*.72,0,.4*Math.sin(i));
      drop.updateMatrix();
      spray.current.setMatrixAt(i,drop.matrix);
    }
    spray.current.instanceMatrix.needsUpdate = true;
  });
  return <group ref={group} visible={false} rotation={[0,Math.PI/4,0]}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.03,0]}>
      <planeGeometry args={[26,16]}/>
      <shaderMaterial ref={foam} transparent depthWrite={false} uniforms={{age:{value:0}}}
        vertexShader={vertex} fragmentShader={fragment}/>
    </mesh>
    <instancedMesh ref={spray} args={[null,null,count]} frustumCulled={false}>
      <sphereGeometry args={[1,6,5]}/><meshBasicMaterial color="#c6e7ff" transparent opacity={.69} depthWrite={false}/>
    </instancedMesh>
  </group>;
}
