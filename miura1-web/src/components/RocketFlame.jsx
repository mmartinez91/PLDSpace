import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useScroll } from '@react-three/drei';

const fireVertexShader = `
uniform float uTime;
varying vec2 vUv;
varying float vNoise;

// Simplex noise function
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
  const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy) );
  vec3 x0 = v - i + dot(i, C.xxx) ;
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min( g.xyz, l.zxy );
  vec3 i2 = max( g.xyz, l.zxy );
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy; // 2.0*C.x = 1/3 = C.y
  vec3 x3 = x0 - D.yyy;      // -1.0+3.0*C.x = -0.5 = -D.y
  i = mod289(i);
  vec4 p = permute( permute( permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
  float n_ = 0.142857142857; // 1.0/7.0
  vec3  ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);  //  mod(p,7*7)
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)
  vec4 x = x_ *ns.x + ns.yyyy;
  vec4 y = y_ *ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4( x.xy, y.xy );
  vec4 b1 = vec4( x.zw, y.zw );
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
  vec3 p0 = vec3(a0.xy,h.x);
  vec3 p1 = vec3(a0.zw,h.y);
  vec3 p2 = vec3(a1.xy,h.z);
  vec3 p3 = vec3(a1.zw,h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
                                dot(p2,x2), dot(p3,x3) ) );
}

void main() {
  vUv = uv;
  
  // Displacement based on noise
  float noise = snoise(vec3(position.x * 2.0, position.y * 1.5 + uTime * 5.0, position.z * 2.0));
  vNoise = noise;
  
  vec3 newPos = position;
  
  // Bulge out based on Y (make it look like thrust)
  float bulge = 1.0 - uv.y; // 1 at bottom (no, cone is inverted, top point is y=height?)
  // Cone geometry: By default pivot is at bottom. Point is at top. 
  // We will rotate it 180.
  
  newPos += normal * noise * 0.2 * (1.0 - uv.y); 

  gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
}
`;

const fireFragmentShader = `
uniform float uTime;
varying vec2 vUv;
varying float vNoise;

void main() {
  // Color gradient
  vec3 color1 = vec3(1.0, 1.0, 0.0); // Yellow core
  vec3 color2 = vec3(1.0, 0.2, 0.0); // Orange/Red edge
  
  float t = vUv.y + (vNoise * 0.2); // Mix based on height and noise
  vec3 finalColor = mix(color1, color2, t * 2.0);
  
  // Alpha fade at bottom (tip of flame)
  float alpha = 1.0 - smoothstep(0.0, 1.0, vUv.y);
  
  gl_FragColor = vec4(finalColor, alpha);
}
`;

const RocketFlame = () => {
    const meshRef = useRef();
    const scroll = useScroll();

    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.material.uniforms.uTime.value = state.clock.getElapsedTime();

            // Toggle visibility based on scroll
            // Visible during ascent (0.15 to 0.45)
            // And maybe during gravity turn (0.45 to 0.7)
            const isEngineOn = scroll.offset > 0.15 && scroll.offset < 0.65;
            meshRef.current.visible = isEngineOn;

            if (isEngineOn) {
                // Scale flare based on throttle? (Just keep it constant for now or flicker)
                const flicker = 0.9 + Math.random() * 0.2;
                meshRef.current.scale.set(flicker, 1, flicker);
            }
        }
    });

    return (
        <mesh ref={meshRef} position={[0, -3.5, 0]}>
            {/* Cone pointing down. RadiusTop=0.3 (Nozzle), RadiusBottom=1.5 (Spread), Height=7 */}
            <cylinderGeometry args={[0.3, 1.5, 7, 16, 8, true]} />
            <shaderMaterial
                vertexShader={fireVertexShader}
                fragmentShader={fireFragmentShader}
                uniforms={{
                    uTime: { value: 0 }
                }}
                transparent
                side={THREE.DoubleSide}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </mesh>
    );
};

export default RocketFlame;
