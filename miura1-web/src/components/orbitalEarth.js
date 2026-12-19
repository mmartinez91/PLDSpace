import { latitude, longitude, closeTile, districtTile, regionalTile } from '../utils/guianaMap';
import {
  Data3DTexture, LinearFilter, Mesh, PlaneGeometry, RedFormat, RepeatWrapping, ShaderMaterial,
} from 'three';

// Analytic spheres in kilometres avoid losing depth precision on the metre-scale vehicle.
export function orbitalEarth(scene,maps) {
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
    worldMap:{value:maps.world},regionMap:{value:maps.region},siteMap:{value:maps.local},
    origin:{value:[longitude*Math.PI/180,latitude*Math.PI/180]},
    regionTile:{value:regionalTile},siteTile:{value:closeTile},districtTile:{value:districtTile},districtMap:{value:maps.district},overhead:{value:false},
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
      uniform sampler2D worldMap, regionMap, districtMap, siteMap;
      uniform vec2 origin, regionTile, districtTile, siteTile;
      uniform bool overhead;

      float weight(vec2 uv) {
        vec2 edge=min(uv,1.-uv);
        return smoothstep(.0,.075,min(edge.x,edge.y));
      }
      vec3 satellite(vec3 point){
        // Rotate east/up/south into Earth-fixed coordinates at ELM-Diamant.
        vec3 n=normalize(point);
        float c=cos(origin.y), s=sin(origin.y);
        float lon=origin.x+atan(n.x,c*n.y+s*n.z);
        float lat=asin(clamp(s*n.y-c*n.z,-1.,1.));
        vec2 uv=vec2(.5+lon/6.283185307,.5-lat/3.141592654);
        vec3 rgb=texture2D(worldMap,uv).rgb;
        vec2 merc=vec2(uv.x,.5-asinh(tan(lat))/6.283185307);
        vec2 region=(merc*1024.-regionTile)*.5;
        vec2 district=(merc*4096.-districtTile)*.5;
        vec2 local=(merc*16384.-siteTile)/vec2(2.,3.);
        rgb=mix(rgb,texture2D(regionMap,region).rgb,weight(region));
        rgb=mix(rgb,texture2D(districtMap,district).rgb,weight(district));
        return mix(rgb,texture2D(siteMap,local).rgb,weight(local));
      }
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
        // Satellite mode is a map overview, independent of the vehicle camera scale.
        float viewHeight=2.+altitude*6.+23000.*smoothstep(10.,500.,altitude);
        float h=R+(overhead ? viewHeight : altitude+.022);
        vec3 eye=vec3(0,h,0);
        float b=h*d.y;
        vec2 ground=roots(R,b,h);
        float space=overhead ? 1. : smoothstep(4.,65.,altitude);
        float horizon=acos(R/h)-asin(clamp(-d.y,-1.,1.));
        float haze=exp(-abs(horizon)*(overhead ? 125. : 12.));
        float star=step(.9988,noise(floor(globe(d)*620.)+.5))*smoothstep(.1,.55,horizon);
        vec3 sky=mix(vec3(.085,.29,.62),vec3(.001,.003,.012)+star*.7,space);
        vec3 air=mix(vec3(.37,.62,.86),vec3(.02,.24,.68),space);
        vec3 color=mix(sky,air,haze);
        if(ground.x>0. && ground.x<1e5){
          vec3 point=eye+d*ground.x;
          vec3 p=globe(point);
          vec3 normal=normalize(point);
          vec3 surface=satellite(p);
          color=surface*(.55+max(0.,dot(normal,sun)));
          color+=vec3(.002,.026,.072)*(1.-smoothstep(.0,.046,surface.g));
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
        if(stop>start && !overhead){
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
        float mist=overhead ? 0. : (1.-smoothstep(.05,3.,altitude))*(1.-smoothstep(.0,.28,d.y));
        color=mix(color,vec3(.34,.58,.735),mist);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  }));
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -100;
  scene.add(backdrop);
  return {
    update(t,altitude,angle,overhead) {
      uniforms.overhead.value = overhead;
      uniforms.clock.value = t;
      uniforms.altitude.value = altitude;
      uniforms.travel.value = angle;
    },
    dispose() { noise.dispose(); },
  };
}
