import {
  Data3DTexture, LinearFilter, Mesh, PlaneGeometry, RedFormat, RepeatWrapping, ShaderMaterial,
} from 'three';

// Analytic spheres in kilometres avoid losing depth precision on the metre-scale vehicle.
export function orbitalEarth(scene) {
  const values = new Uint8Array(64**3);
  let seed = 193;
  for (let i=0;i<values.length;i++) {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    values[i] = seed>>>24;
  }
  const noise = new Data3DTexture(values,64,64,64);
  noise.format = RedFormat;
  noise.wrapS = noise.wrapT = noise.wrapR = RepeatWrapping;
  noise.minFilter = noise.magFilter = LinearFilter;
  noise.needsUpdate = true;

  const uniforms = {
    volume:{value:noise}, altitude:{value:0}, travel:{value:0}, clock:{value:0},
  };
  const backdrop = new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        vec2 screen = position.xy / vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        ray = vec3(screen,-1.) * mat3(viewMatrix);
        gl_Position = vec4(position.xy,1.,1.);
      }`,
    fragmentShader:`
      precision highp sampler3D;
      uniform sampler3D volume;
      uniform float altitude, travel, clock;
      varying vec3 ray;
      const float R = 6371.;
      const vec3 sun = vec3(-.503,.704,.503);
      float noise(vec3 p){return texture(volume,p/64.).r;}
      float field(vec3 p){
        return .53*noise(p)+.27*noise(p*2.15)+.14*noise(p*4.4)+.06*noise(p*9.);
      }
      vec3 globe(vec3 p){
        float c=cos(travel), s=sin(travel);
        return vec3(c*p.x+s*p.y,c*p.y-s*p.x,p.z);
      }
      vec2 roots(float radius, float b, float h){
        float disc=b*b-(h-radius)*(h+radius);
        if(disc<0.) return vec2(1e6,-1e6);
        float q=sqrt(disc);
        return vec2(-b-q,-b+q);
      }
      void main(){
        vec3 d=normalize(ray);
        float h=R+altitude+.022;
        vec3 eye=vec3(0,h,0);
        float b=h*d.y;
        vec2 ground=roots(R,b,h);
        float space=smoothstep(4.,65.,altitude);
        float horizon=d.y+sqrt(max(0.,1.-R*R/(h*h)));
        float haze=exp(-abs(horizon)*12.);
        float star=step(.9988,noise(floor(globe(d)*620.)+.5))*smoothstep(.1,.55,horizon);
        vec3 sky=mix(vec3(.085,.29,.62),vec3(.001,.003,.012)+star*.7,space);
        vec3 air=mix(vec3(.37,.62,.86),vec3(.02,.24,.68),space);
        vec3 color=mix(sky,air,haze);
        if(ground.x>0. && ground.x<1e5){
          vec3 point=eye+d*ground.x;
          vec3 p=globe(point);
          vec3 normal=normalize(point);
          float detail=field(p*.25);
          float coast=p.z*.008+p.x*.0012+field(p*.012)*2.+detail*.18-1.08;
          float land=smoothstep(-.02,.02,coast);
          vec3 ocean=mix(vec3(.003,.038,.105),vec3(.008,.22,.29),exp(-abs(coast)*10.));
          float glint=pow(max(0.,dot(reflect(d,normal),sun)),90.);
          ocean+=glint*vec3(.67,.69,.65)*detail;
          vec3 forest=mix(vec3(.013,.052,.025),vec3(.155,.245,.076),detail*detail);
          color=mix(ocean,forest,land)*(.32+max(0.,dot(normal,sun)));
          color=mix(color,air,.18*haze+.4*exp(-abs(horizon)*60.));
          color=mix(color,air,(1.-space)*exp(-abs(horizon)*16.));
        }
        // Integrate cloud extinction through the near side of a 2–10 km shell.
        vec2 top=roots(R+10.,b,h), base=roots(R+2.,b,h);
        float start=max(0.,top.x);
        float stop=ground.x>0. ? min(top.y,ground.x) : top.y;
        if(h<R+2.) start=max(start,base.y);
        else if(base.x>0.) stop=min(stop,base.x);
        float trans=1.;
        vec3 light=vec3(0.);
        if(stop>start){
          float stride=min(mix(2.,26.,smoothstep(8.,40.,altitude)),(stop-start)/10.);
          for(int i=0;i<10;i++){
            vec3 q=eye+d*(start+(float(i)+.5)*stride);
            float y=(length(q)-R-2.)/8.;
            vec3 p=globe(q)+vec3(0.,0.,clock*.028);
            float envelope=smoothstep(0.,.17,y)*(1.-smoothstep(.38,1.,y));
            float local=1.-smoothstep(8.,85.,altitude);
            float weather=field(p*.008)+local*(field(p*.35)-.5)*.8;
            float density=smoothstep(.45,.69,weather*.65+mix(field(p*.085),field(p*.585),local)*.35)*envelope;
            float alpha=1.-exp(-density*stride*.32);
            float lit=.42+.55*y+.22*noise(p*.08+sun);
            light+=trans*alpha*mix(vec3(.55,.71,.89),vec3(1.),lit)*lit;
            trans*=1.-alpha;
            if(trans<.025) break;
          }
          float visibility=mix(.75,smoothstep(0.,.038,abs(horizon))*.9+.1,smoothstep(8.,22.,altitude));
          color=mix(color,color*trans+light,visibility);
        }
        color+=vec3(.28,.55,.88)*space*exp(-abs(horizon)*165.);
        float mist=(1.-smoothstep(.05,3.,altitude))*(1.-smoothstep(.0,.28,d.y));
        color=mix(color,vec3(.34,.58,.735),mist);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  }));
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -100;
  scene.add(backdrop);
  return {
    update(t,altitude,angle) {
      uniforms.clock.value = t;
      uniforms.altitude.value = altitude;
      uniforms.travel.value = angle;
    },
    dispose() { noise.dispose(); },
  };
}
