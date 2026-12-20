import { AdditiveBlending } from 'three';

// Camera-facing luminous scatter. The depth test keeps it behind solid objects.
const vertex = `
  varying vec2 offset;
  void main(){
    offset=uv*2.-1.;
    vec4 centre=modelViewMatrix*vec4(0.,0.,0.,1.);
    centre.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
    gl_Position=projectionMatrix*centre;
  }
`;
const fragment = `
  varying vec2 offset;
  uniform vec3 tint;
  void main(){
    float r=length(offset);
    float falloff=(exp(-5.*r)*.62+exp(-22.*r))*(1.-smoothstep(.72,1.,r));
    gl_FragColor=vec4(tint,falloff);
  }
`;
export default function LightHalo({ warm=false, ...props }) {
  return <mesh {...props}>
    <planeGeometry args={[2,2]}/>
    <shaderMaterial vertexShader={vertex} fragmentShader={fragment}
      uniforms={{tint:{value:warm?[1,.47,.12]:[.86,.89,1]}}}
      transparent blending={AdditiveBlending} depthWrite={false}/>
  </mesh>;
}
