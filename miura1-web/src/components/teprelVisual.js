import {
  CylinderGeometry, DoubleSide, LatheGeometry, Mesh, MeshStandardMaterial,
  PlaneGeometry, ShaderMaterial, TorusGeometry, Vector2,
} from 'three';
import { ramp } from '../utils/orbitalFlight';

// A camera-facing section through the luminous gas. The axial direction always
// follows the nozzle. Animation uses mission time so it also works in reverse.
const vertexShader = `
  varying vec2 coord;
  uniform float span, radius, spread;
  void main(){
    coord=vec2(uv.x*2.-1.,1.-uv.y);
    vec3 origin=modelViewMatrix[3].xyz;
    vec3 axis=normalize(modelViewMatrix[1].xyz);
    vec3 side=cross(axis,normalize(origin));
    side=length(side)<.001 ? vec3(1.,0.,0.) : normalize(side);
    float width=radius*(1.+spread*coord.y);
    vec3 p=origin-axis*span*coord.y+side*coord.x*width*1.65;
    gl_Position=projectionMatrix*vec4(p,1.);
  }`;
const fragmentShader = `
  varying vec2 coord;
  uniform float phase, rare, power;
  float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*.1031);
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 p){
    vec2 i=floor(p),u=fract(p);
    u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
               mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
  }
  void main(){
    float y=coord.y;
    vec2 flow=vec2(coord.x*5.,y*16.-phase);
    float n=noise(flow)*.65+noise(flow*2.7)*.35;
    float wave=sin(y*65.-phase*.08)*exp(-6.*y);
    float x=abs(coord.x+(n-.5)*(.05+y*.36));
    float edge=.58+.045*wave+(n-.5)*(.14+y*.25)-y*.31;
    float core=1.-smoothstep(edge-.23,edge+.09,x);
    float fringe=exp(-4.8*x*x);
    float emission=(.68+.46*n)*(1.-smoothstep(.06,1.,y));
    float streak=noise(vec2(coord.x*19.,y*3.-phase*.27));
    float white=core*(1.-smoothstep(.04,.44,y))*(.8+.12*wave+.28*streak);
    vec3 fire=mix(vec3(1.,.165,.019),vec3(.27,.42,.98),rare);
    vec3 color=mix(fire,vec3(1.,.93,.79),clamp(white,0.,1.));
    float intensity=(core*.76+fringe*.45)*emission*power;
    intensity*=mix(1.,.58,rare)*(1.-smoothstep(.84,1.,x));
    gl_FragColor=vec4(color,clamp(intensity,0.,1.));
    #include <colorspace_fragment>
  }`;

// Stylised exterior only. The profile and trim are artistic approximations.
export function teprelVisual(base,r,upper,index) {
  function metal(geometry,color,y=0) {
    const mesh = new Mesh(geometry,new MeshStandardMaterial({
      color,metalness:.48,roughness:.43,side:DoubleSide,
    }));
    mesh.position.y = y;
    mesh.castShadow = true;
    base.add(mesh);
    return mesh;
  }
  const profile = [[.953,.01],[1,0],[.98,.12],[.90,.46],[.76,.81],[.55,1.14],[.33,1.37],[.36,1.56]];
  const bell = metal(new LatheGeometry(profile.map(([x,y])=>new Vector2(x*r,y*r)),48),0x554f4e);
  for (const [height,width,color] of [[.03,1,0x89929a],[.61,.86,0xb4a393],[.68,.83,0x707781],[1.37,.37,0x9a7048]]) {
    const ring = metal(new TorusGeometry(width*r,.029*r,6,48),color,height*r);
    ring.rotation.x = Math.PI/2;
  }
  for (const sign of [-1,1]) {
    const line = metal(new CylinderGeometry(.044*r,.044*r,.87*r,8),0xb7a58d,1.11*r);
    line.position.x = sign*.78*r;
    line.rotation.z = sign*.21;
  }
  const throat = metal(new CylinderGeometry(.34*r,.34*r,.03*r,24),0x160f0c,1.39*r);
  const uniforms = {
    radius:{value:r},power:{value:0},phase:{value:0},span:{value:1},rare:{value:0},spread:{value:1},
  };
  const plume = new Mesh(new PlaneGeometry(1,1,1,24),new ShaderMaterial({
    uniforms,vertexShader,fragmentShader,transparent:true,
    side:DoubleSide,depthWrite:false,forceSinglePass:true,
  }));
  plume.frustumCulled = false;
  base.add(plume);
  return (t,altitude,power)=>{
    const rare = upper ? 1 : ramp(altitude/65);
    const phase = t*12+index*3.17;
    plume.visible = power>0;
    uniforms.phase.value = phase;
    uniforms.power.value = power;
    uniforms.rare.value = rare;
    uniforms.spread.value = (upper?5:1.75+rare*9)*power;
    uniforms.span.value = power*(upper?10:Math.min(16,4+altitude*1000))*(1+.024*Math.sin(phase));
    throat.material.emissive.setRGB(3*power,1.25*power,.5*power);
    bell.material.emissive.setRGB(.12*power,.028*power,.008*power);
  };
}
