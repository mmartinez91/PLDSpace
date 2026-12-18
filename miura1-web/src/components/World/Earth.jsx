import { EARTH_RADIUS_M } from '../../utils/geography';

// The camera follows a local tangent frame. The spherical horizon dips by
// acos(R / (R + h)). Draw it analytically to avoid kilometre-wide facets at sea level.
const vertexShader = `
  varying vec3 ray;
  void main() {
    vec3 eyeRay = vec3(position.x / projectionMatrix[0][0], position.y / projectionMatrix[1][1], -1.);
    ray = eyeRay * mat3(viewMatrix);
    gl_Position = vec4(position.xy, 1., 1.);
  }
`;

const fragmentShader = `
  varying vec3 ray;
  uniform float radius;
  void main() {
    float h = max(cameraPosition.y, 0.);
    float dip = sqrt(h * (2. * radius + h)) / (radius + h);
    float elevation = normalize(ray).y + dip;
    float high = smoothstep(0., 46000., h);
    float haze = exp(-abs(elevation) * mix(18., 45., high));
    vec3 sky = vec3(.0012, .0033, .0065) * (1. - .7 * high);
    vec3 ocean = vec3(.0025, .009, .017);
    vec3 color = mix(ocean, sky, smoothstep(-.001, .001, elevation));
    color += vec3(.008, .028, .046) * haze;
    gl_FragColor = vec4(color, 1.);
    #include <colorspace_fragment>
  }
`;

export default function Earth() {
  return <mesh frustumCulled={false} renderOrder={-1}>
    <planeGeometry args={[2, 2]} />
    <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader}
      uniforms={{ radius: { value: EARTH_RADIUS_M } }} depthWrite={false} />
  </mesh>;
}
