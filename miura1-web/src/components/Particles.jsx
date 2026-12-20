import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Object3D } from 'three';
import { missionStore } from '../utils/missionStore';
import { smoothstep } from '../utils/flightModel';
import { missionData } from '../data/missionData';

const { ignition } = missionData.animation;
// Camera-facing turbulent puffs work in both cinema viewports.
const vertex = `
  varying vec2 v;
  varying float seed;
  void main(){
    v=uv*2.-1.;
    seed=float(gl_InstanceID);
    vec4 centre=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    centre.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
    gl_Position=projectionMatrix*centre;
  }
`;
const fragment = `
  varying vec2 v;
  varying float seed;
  uniform float age;
  void main(){
    vec2 p=v+seed;
    float eddy=sin(7.*p.x+age)*cos(8.*p.y-age)+.55*sin(16.*p.y+9.*p.x-age*2.);
    float density=1.-smoothstep(.05,1.,length(v)+eddy*.095);
    float hot=(1.-smoothstep(1.,6.,age))*(.6+.4*sin(seed));
    vec3 tint=mix(vec3(.18,.21,.25),vec3(1.,.43,.09),hot);
    gl_FragColor=vec4(tint*(.87+.28*v.y+.1*eddy),density*.48*smoothstep(0.,.6,age)*(1.-smoothstep(5.,24.,age)));
    #include <colorspace_fragment>
  }
`;

export default function SmokeParticles({ count = 112 }) {
  const mesh = useRef();
  const dummy = useMemo(() => new Object3D(), []);
  const uniforms = useMemo(()=>({age:{value:0}}),[]);
  useFrame(() => {
    const age = missionStore.getSnapshot().time - ignition;
    mesh.current.visible = age>0 && age<24;
    if (!mesh.current.visible) return;
    mesh.current.material.uniforms.age.value = age;
    for (let i=0;i<count;i++) {
      const t = Math.max(0,age-3*i/count);
      const angle = i*2.39996;
      const scale = smoothstep(t*3)*(.48+Math.sqrt(t)*(.34+(i%7)/7));
      const spread = Math.sqrt(t)*(1.1+i%5);
      dummy.position.set(Math.cos(angle)*spread-t*.95,-1.45+t*(.18+(i%8)*.086),Math.sin(angle)*spread*.65+t*.38);
      dummy.scale.set(2*scale,1.35*scale,1);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i,dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[null,null,count]} visible={false} frustumCulled={false}>
    <planeGeometry args={[2,2]}/>
    <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false}/>
  </instancedMesh>;
}
