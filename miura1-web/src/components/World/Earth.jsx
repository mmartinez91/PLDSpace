import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { missionStore } from '../../utils/missionStore';
import { sampleFlight } from '../../utils/flightModel';
import { useTexture } from '@react-three/drei';
import { SRGBColorSpace } from 'three';
import { datumOffset, gulf, sentinel } from '../../utils/arenosillo';
import { EARTH_RADIUS_M, LAUNCH_SITE } from '../../utils/geography';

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
  uniform float seconds, datum;
  uniform sampler2D gulfMap, coastMap;
  uniform vec4 gulfBox, coastBox;
  uniform vec2 origin;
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
    float h = max(cameraPosition.y+datum, 0.);
    float dip = sqrt(h * (2. * radius + h)) / (radius + h);
    float elevation = normalize(ray).y + dip;
    float high = smoothstep(0., 46000., h);
    float haze = exp(-abs(elevation) * mix(18., 45., high));
    vec3 sky = vec3(.0012, .0033, .0065) * (1. - .7 * high);
    vec3 ocean = vec3(.0025, .009, .017);
    vec3 d = normalize(ray);
    float distanceToSea = h / max(.002, -d.y);
    vec2 p = cameraPosition.xz + track + distanceToSea * d.xz;
    // Ray/sphere intersection, converted from east/south into geographic UVs.
    float b = -(radius+h)*d.y;
    float c = h*(2.*radius+h);
    float hit = c/max(1.,b+sqrt(max(0.,b*b-c)));
    vec2 offset = cameraPosition.xz+track+hit*d.xz;
    float north = -offset.y/radius;
    float east = offset.x/radius;
    float up = sqrt(max(0.,1.-east*east-north*north));
    float latitude = radians(origin.y);
    vec2 geo = vec2(origin.x+degrees(atan(east,up*cos(latitude)-north*sin(latitude))),
      degrees(asin(clamp(north*cos(latitude)+up*sin(latitude),-1.,1.))));
    vec2 uv = (geo-gulfBox.xy)/gulfBox.zw;
    vec2 border = min(uv,1.-uv);
    float inside = smoothstep(0.,.08,min(border.x,border.y));
    vec4 coast = texture2D(coastMap,(geo-coastBox.xy)/coastBox.zw);
    vec3 surface = mix(texture2D(gulfMap,uv).rgb,coast.rgb,coast.a);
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
    if (elevation<0. && distanceToSea<650.) {
      float detail = noise(p*vec2(.34,1.31)+seconds*.31);
      float chop = noise(p*vec2(1.5,4.7)-seconds*.55+detail);
      float sheen = pow(max(0.,dot(d,normalize(vec3(-.44,-.24,-.87)))),22.);
      ocean += vec3(.024,.068,.107)*(.4+detail+chop*chop+sheen*chop*4.)*
        (1.-smoothstep(55.,650.,distanceToSea));
    }
    vec3 night = surface*vec3(.16,.22,.33)+vec3(.001,.002,.006);
    ocean = mix(ocean,night,inside*smoothstep(150.,1300.,hit));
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
  const [gulfMap,coastMap] = useTexture(['cadiz.webp','huelva-s2.webp'].map(file=>import.meta.env.BASE_URL+'textures/'+file), maps=>{
    for(const map of maps) map.colorSpace = SRGBColorSpace;
  });
  const box = b=>[b.west,b.south,b.east-b.west,b.north-b.south];
  useFrame(() => {
    const { time, track, downrangeM } = sampleFlight(missionStore.getSnapshot().time);
    const uniforms = sea.current.uniforms;
    uniforms.seconds.value = time;
    uniforms.datum.value = datumOffset(downrangeM);
    uniforms.track.value[0] = track[0];
    uniforms.track.value[1] = track[2];
  });
  return <mesh frustumCulled={false} renderOrder={-1}>
    <planeGeometry args={[2, 2]} />
    <shaderMaterial ref={sea} vertexShader={vertexShader} fragmentShader={fragmentShader}
      uniforms={{ gulfMap:{value:gulfMap}, coastMap:{value:coastMap}, datum:{value:0},
        origin:{value:[LAUNCH_SITE.lon,LAUNCH_SITE.lat]}, gulfBox:{value:box(gulf)}, coastBox:{value:box(sentinel)},
        seconds: { value: 0 }, track: { value: [0, 0] }, radius: { value: EARTH_RADIUS_M } }} depthWrite={false} />
  </mesh>;
}
