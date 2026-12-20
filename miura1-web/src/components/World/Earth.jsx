import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { missionStore } from '../../utils/missionStore';
import { sampleFlight } from '../../utils/flightModel';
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
  uniform float seconds;
  uniform vec2 track;
  float hash(vec2 p) {
    vec3 v = fract(p.xyx * vec3(.1031, .1030, .0973));
    v += dot(v, v.yzx + 33.33);
    return fract((v.x + v.y) * v.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
               mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
  }
  // Filter ripples smaller than a pixel as the camera climbs.
  float wave(vec2 p, vec2 k, float frequency, float footprint) {
    return sin(dot(p, k) - seconds * frequency) * (1. - smoothstep(.3, 2., footprint * length(k)));
  }
  void main() {
    float h = max(cameraPosition.y, 0.);
    float dip = sqrt(h * (2. * radius + h)) / (radius + h);
    float elevation = normalize(ray).y + dip;
    float high = smoothstep(0., 46000., h);
    float haze = exp(-abs(elevation) * mix(18., 45., high));
    vec3 sky = vec3(.0012, .0033, .0065) * (1. - .7 * high);
    vec3 ocean = vec3(.0025, .009, .017);
    vec3 d = normalize(ray);
    float distanceToSea = h / max(.002, -d.y);
    vec2 p = cameraPosition.xz + track + distanceToSea * d.xz;
    // Illustrative coastline and scrub behind the launch deck, in the pad frame.
    vec2 land = cameraPosition.xz + track + (h+3.12)/max(.002,-d.y)*d.xz;
    float shore = 205.+dot(land,vec2(.71,-.71))+45.*noise(land*.002)+1800.*(noise(land*.00008)-noise(vec2(0.)));
    float footprint = max(length(dFdx(p)), length(dFdy(p)));
    if (elevation < 0. && distanceToSea < 850.) {
      vec2 drift = p * vec2(.15, .29) - seconds * vec2(.14, .26);
      p += 4. * vec2(noise(drift), noise(drift + 18.3));
      float swell = wave(p, vec2(.36, .51), 2.46, footprint)
                  + wave(p, vec2(-.83, .31), 2.93, footprint)
                  + .75 * wave(p, vec2(1.21, 2.53), 5.2, footprint)
                  + .45 * wave(p, vec2(-3.74, 4.12), 7.38, footprint);
      float glint = pow(clamp(.38 + .23 * swell, 0., 1.), 5.);
      ocean += vec3(.044, .093, .13) * glint * (1. - smoothstep(60., 850., distanceToSea));
    }
    if (shore<0. && elevation<0.) {
      float detail = noise(p*vec2(.34,1.31)+seconds*.31);
      float chop = noise(p*vec2(1.5,4.7)-seconds*.55+detail);
      float sheen = pow(max(0.,dot(d,normalize(vec3(-.44,-.24,-.87)))),22.);
      ocean += vec3(.024,.068,.107)*(.4+detail+chop*chop+sheen*chop*4.)*
        (1.-smoothstep(55.,650.,distanceToSea));
    }
    if (elevation<0. && shore>0.) {
      float brush = noise(land*.075)*.65+noise(land*.32)*.35;
      float sand = 1.-smoothstep(20.,75.,shore);
      vec3 soil = mix(vec3(.002,.006,.004),vec3(.018,.021,.015),brush);
      soil = mix(soil,vec3(.047,.036,.023),sand);
      float yard = max(abs(land.x)/30.,abs(land.y)/23.);
      soil = mix(vec3(.029,.032,.039),soil,smoothstep(.86,1.52,yard));
      float lamps = smoothstep(.994,1.,hash(floor(land/38.)))*smoothstep(150.,400.,shore);
      soil += lamps*vec3(.58,.29,.085)*(1.-smoothstep(.01,.12,length(fract(land/38.)-.5)));
      ocean = mix(ocean,soil,smoothstep(0.,max(9.,footprint*2.),shore)*(1.-smoothstep(60000.,220000.,distanceToSea)));
    }
    vec3 color = mix(ocean, sky, smoothstep(-.001, .001, elevation));
    color += vec3(.008, .028, .046) * haze;
    // Broken cloud banks seen from above, fading at the horizon and below the layer.
    if(h>3600. && d.y<-.01){
      vec2 uv=(track+cameraPosition.xz+(h-3500.)/(-d.y)*d.xz)*.00023;
      float bank=noise(uv)+.46*noise(uv*3.1)+.21*noise(uv*9.3)+.09*noise(uv*22.);
      float cloud=smoothstep(.91,1.42,bank)*smoothstep(.01,.21,-d.y)*smoothstep(3600.,6400.,h);
      color=mix(color,vec3(.09,.125,.17)*bank,cloud*.65);
    }
    gl_FragColor = vec4(color, 1.);
    #include <colorspace_fragment>
  }
`;

export default function Earth() {
  const sea = useRef();
  useFrame(() => {
    const { time, track } = sampleFlight(missionStore.getSnapshot().time);
    const uniforms = sea.current.uniforms;
    uniforms.seconds.value = time;
    uniforms.track.value[0] = track[0];
    uniforms.track.value[1] = track[2];
  });
  return <mesh frustumCulled={false} renderOrder={-1}>
    <planeGeometry args={[2, 2]} />
    <shaderMaterial ref={sea} vertexShader={vertexShader} fragmentShader={fragmentShader}
      uniforms={{ seconds: { value: 0 }, track: { value: [0, 0] }, radius: { value: EARTH_RADIUS_M } }} depthWrite={false} />
  </mesh>;
}
