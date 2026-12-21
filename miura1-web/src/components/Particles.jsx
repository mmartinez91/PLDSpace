import { wakePoint, trailLifetime } from '../utils/exhaust';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Object3D } from 'three';
import { missionStore } from '../utils/missionStore';
import { sampleFlight, smoothstep } from '../utils/flightModel';
import { missionData } from '../data/missionData';

const { ignition, cutoff } = missionData.animation;
// Camera-facing turbulent puffs work in both cinema viewports.
const vertex = `
  varying vec2 v;
  varying float seed, weight;
  void main(){
    v=uv*2.-1.;
    seed=float(gl_InstanceID);
    weight=instanceMatrix[2].z;
    vec4 centre=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    centre.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
    gl_Position=projectionMatrix*centre;
  }
`;
const fragment = `
  varying vec2 v;
  varying float seed, weight;
  uniform float age;
  uniform bool wake;
  void main(){
    vec2 p=v+seed;
    float eddy=sin(7.*p.x+age)*cos(8.*p.y-age)+.55*sin(16.*p.y+9.*p.x-age*2.);
    float density=1.-smoothstep(.05,1.,length(v)+eddy*.095);
    density *= 1.+.13*sin(21.*p.x+sin(17.*p.y+age)+age*2.);
    if(wake){
      float heat=exp(-seed*.15);
      vec3 color=mix(vec3(.16,.18,.21),vec3(1.,.51,.18),heat);
      gl_FragColor=vec4(color,density*weight*(.085+.15*heat));
    } else {
      float hot=(1.-smoothstep(1.,6.,age))*(.6+.4*sin(seed));
      vec3 tint=mix(vec3(.18,.21,.25),vec3(1.,.52,.17),hot);
      gl_FragColor=vec4(tint*(.87+.28*v.y+.1*eddy),density*.54*smoothstep(0.,.6,age)*(1.-smoothstep(5.,24.,age)));
    }
    #include <colorspace_fragment>
  }
`;

export default function SmokeParticles({ count = 112 }) {
  const mesh = useRef();
  const dummy = useMemo(() => new Object3D(), []);
  const uniforms = useMemo(()=>({age:{value:0},wake:{value:false}}),[]);
  useFrame(() => {
    const age = missionStore.getSnapshot().time - ignition;
    mesh.current.visible = age>0 && age<24;
    if (!mesh.current.visible) return;
    mesh.current.material.uniforms.age.value = age;
    for (let i=0;i<count;i++) {
      const t = Math.max(0,age-3*i/count);
      const angle = i*2.39996;
      const scale = smoothstep(t*3)*(.48+Math.sqrt(t)*(.34+(i%7)/7));
      const spread = Math.sqrt(t)*(1.45+i%6);
      dummy.position.set(Math.cos(angle)*spread-t*.95,-1.6+t*(.18+(i%8)*.086),Math.sin(angle)*spread*.65+t*.38);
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

export function ExhaustTrail() {
  const mesh = useRef();
  const dummy = useMemo(() => new Object3D(), []);
  const uniforms = useMemo(()=>({age:{value:0},wake:{value:true}}),[]);
  const count = 128;
  useFrame(() => {
    const { time } = missionStore.getSnapshot();
    mesh.current.visible = time>0 && time<cutoff+trailLifetime;
    if (!mesh.current.visible) return;
    mesh.current.material.uniforms.age.value = time;
    const flight = sampleFlight(time);
    for(let i=0;i<count;i++){
      const point = wakePoint(flight,trailLifetime*(i/count)**1.5);
      if(point){
        dummy.position.set(point.x,point.y,point.z);
        dummy.scale.set(point.size,point.size,point.opacity);
      } else {
        dummy.scale.set(0,0,0);
      }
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
