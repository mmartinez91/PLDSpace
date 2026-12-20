import { useRef } from 'react';
import { AdditiveBlending } from 'three';
import { useFrame } from '@react-three/fiber';
import { missionStore } from '../utils/missionStore';
import { sampleFlight, smoothstep } from '../utils/flightModel';

import LightHalo from './LightHalo';
import { missionData } from '../data/missionData';

// Axial temperature gradient, soft edges and travelling pressure bands.
const vertexShader = `
  varying vec2 coord;
  varying float facing;
  void main() {
    coord = uv;
    vec4 view = modelViewMatrix * vec4(position, 1.);
    facing = abs(dot(normalize(normalMatrix * normal), normalize(view.xyz)));
    gl_Position = projectionMatrix * view;
  }
`;
const fragmentShader = `
  varying vec2 coord;
  varying float facing;
  uniform float seconds;
  void main() {
    float x = coord.y;
    float a = coord.x*6.283185;
    float threads = .5+.5*sin(a*13.+x*9.-seconds*5.)*cos(a*7.-x*25.+seconds*13.);
    float bands = sin(34. * x - 7. * seconds + sin(coord.x * 31.416));
    float flow = sin(19. * x - seconds * 11.) * sin(43. * x - seconds * 17.);
    float edge = smoothstep(.02, .87, facing);
    float heat = clamp(1.05 - x + .13 * bands + .09 * flow + .11 * threads, 0., 1.);
    vec3 glow = mix(vec3(1., .25, .038), vec3(1., .92, .68), heat * edge);
    gl_FragColor = vec4(glow, edge * (1. - smoothstep(.23, 1., x)) * (.69 + .19 * flow + .22 * threads));
  }
`;

const { ignition, cutoff } = missionData.animation;
export default function RocketFlame() {
  const flame = useRef(), light = useRef(), plume = useRef();
  useFrame(() => {
    const { time } = missionStore.getSnapshot();
    const flight = sampleFlight(time);
    const intensity = smoothstep((time - ignition) / -ignition) * smoothstep((cutoff - time) / 0.45);
    plume.current.uniforms.seconds.value = time;
    flame.current.visible = flight.engineOn;
    // Mission-time flicker freezes on pause and reproduces exactly when seeking.
    const width = Math.sqrt(intensity) * (1 + 0.45 * smoothstep(flight.altitudeKm / 24));
    const pulse = 1 + 0.025 * Math.sin(time * 13) + 0.018 * Math.sin(time * 7);
    flame.current.scale.set(width, intensity * pulse, width);
    light.current.intensity = intensity * 210 * pulse;
  });
  return <group>
    <group ref={flame} visible={false}>
      <LightHalo warm position={[0,-.27,0]} scale={[3.6,3.8,1]}/>
      <LightHalo warm position={[0,-1.7,0]} scale={[2.8,5.6,1]}/>
      <mesh position={[0, -3.4, 0]} rotation={[0, 0, Math.PI]}>
        <cylinderGeometry args={[0.83, 0.218, 6.8, 32, 1, true]} />
        <shaderMaterial ref={plume} uniforms={{ seconds: { value: 0 } }}
          vertexShader={vertexShader} fragmentShader={fragmentShader}
          transparent blending={AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh position={[0,-.8,0]}>
        <cylinderGeometry args={[.19,.28,1.6,32,1,true]}/>
        <meshBasicMaterial color="#ffcc84" blending={AdditiveBlending} transparent opacity={.62} depthWrite={false}/>
      </mesh>
      <mesh position={[0, -1.35, 0]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.22, 2.7, 24]} />
        <meshBasicMaterial color="#fff4d6" toneMapped={false} />
      </mesh>
    </group>
    <pointLight ref={light} position={[0, -0.48, 0]} color="#ff8b42" intensity={0} distance={28} decay={2} />
  </group>;
}

