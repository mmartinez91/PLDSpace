import { useRef } from 'react';
import { AdditiveBlending } from 'three';
import { useFrame } from '@react-three/fiber';
import { missionStore } from '../utils/missionStore';
import { sampleFlight } from '../utils/flightModel';

import LightHalo from './LightHalo';
import { combustion } from '../utils/exhaust';

// Axial temperature gradient, soft edges and travelling pressure bands.
const vertexShader = `
  varying vec2 coord;
  varying float facing;
  uniform float seconds, expansion;
  void main() {
    coord = uv;
    vec3 pos = position;
    float x = uv.y;
    float ripple = sin(uv.x*31.416+18.*x-seconds*14.)*.075 + sin(x*42.-seconds*21.)*.05;
    pos.xz *= 1.+x*(2.6*expansion+ripple);
    pos.xz += x*x*vec2(sin(x*9.-seconds*4.),cos(x*12.-seconds*7.))*.19;
    vec4 view = modelViewMatrix * vec4(pos, 1.);
    facing = abs(dot(normalize(normalMatrix * normal), normalize(view.xyz)));
    gl_Position = projectionMatrix * view;
  }
`;
const fragmentShader = `
  varying vec2 coord;
  varying float facing;
  uniform float seconds, expansion;
  void main() {
    float x = coord.y;
    float a = coord.x*6.283185;
    float threads = .5+.5*sin(a*13.+x*9.-seconds*5.)*cos(a*7.-x*25.+seconds*13.);
    float cells = pow(.5+.5*cos(42.*x/(1.+expansion)+.3*threads),3.)*exp(-4.*x);
    float flow = sin(19. * x - seconds * 11.) * sin(43. * x - seconds * 17.);
    float edge = smoothstep(.02, .87, facing);
    float heat = clamp(1.05 - x + .27 * cells + .09 * flow + .11 * threads, 0., 1.);
    vec3 glow = mix(vec3(1., .32, .052), vec3(1., .92, .68), heat * edge);
    gl_FragColor = vec4(glow, edge * (1. - smoothstep(.17, .93+.07*flow, x)) * (1.-.52*expansion*x) * (.69 + .19 * flow + .22 * threads));
  }
`;


export default function RocketFlame() {
  const rim = useRef(), flame = useRef(), light = useRef(), plume = useRef();
  useFrame(() => {
    const { time } = missionStore.getSnapshot();
    const flight = sampleFlight(time);
    const { power: intensity, expansion, heat } = combustion(flight);
    rim.current.emissiveIntensity = heat*.65;
    plume.current.uniforms.expansion.value = expansion;
    plume.current.uniforms.seconds.value = time;
    flame.current.visible = intensity > 0;
    // Mission-time flicker freezes on pause and reproduces exactly when seeking.
    const width = Math.sqrt(intensity);
    const pulse = 1 + 0.025 * Math.sin(time * 13) + 0.018 * Math.sin(time * 7);
    flame.current.scale.set(width, intensity * pulse * (1+.32*expansion), width);
    light.current.intensity = intensity * 210 * pulse;
  });
  return <group>
    <mesh position={[0,.006,0]}>
      <cylinderGeometry args={[.229,.229,.012,48,1,true]}/>
      <meshStandardMaterial ref={rim} color="#786456" emissive="#ff5316" emissiveIntensity={0} metalness={.6} roughness={.42}/>
    </mesh>
    <group ref={flame} visible={false}>
      <LightHalo warm position={[0,-.27,0]} scale={[4.5,4.7,1]}/>
      <LightHalo warm position={[0,-1.7,0]} scale={[3.7,6.8,1]}/>
      <mesh position={[0, -3.4, 0]} rotation={[0, 0, Math.PI]}>
        <cylinderGeometry args={[0.83, 0.218, 6.8, 32, 44, true]} />
        <shaderMaterial ref={plume} uniforms={{ expansion: { value: 0 }, seconds: { value: 0 } }}
          vertexShader={vertexShader} fragmentShader={fragmentShader}
          transparent blending={AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh position={[0,-.8,0]}>
        <cylinderGeometry args={[.19,.28,1.6,32,1,true]}/>
        <meshBasicMaterial color="#ffcc84" blending={AdditiveBlending} transparent opacity={.62} depthWrite={false}/>
      </mesh>
      <mesh position={[0, -1.35, 0]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.205, 2.7, 32]} />
        <meshBasicMaterial color="#fff4d6" toneMapped={false} />
      </mesh>
    </group>
    <pointLight ref={light} position={[0, -0.48, 0]} color="#ff8b42" intensity={0} distance={28} decay={2} />
  </group>;
}

