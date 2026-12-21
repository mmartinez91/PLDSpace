// Height and horizontal derivatives of directional deep-water waves.
export const nightSea = `
  uniform float impactAge;
  uniform vec2 impactAxis;
  vec3 swell(vec2 p, vec2 k, float amplitude, float pixel) {
    float phase = dot(p,k)-sqrt(9.81*length(k))*(seconds+impactAge);
    float filterWeight = 1.-smoothstep(.45,2.4,pixel*length(k));
    return vec3(sin(phase),k*cos(phase))*amplitude*filterWeight;
  }
  vec3 waves(vec2 p,float pixel) {
    return swell(p,vec2(.24,.17),.25,pixel)
         + swell(p,vec2(-.35,.49),.13,pixel)
         + swell(p,vec2(.95,.64),.067,pixel)
         + swell(p,vec2(1.34,-2.16),.026,pixel)
         + swell(p,vec2(4.6,3.8),.011,pixel)
         + swell(p,vec2(-9.8,7.1),.006,pixel);
  }
  vec3 seaLight(vec3 d,vec2 p,float pixel,float distanceM) {
    // Refine the flat intersection along the viewing ray for near-wave parallax.
    float slope = max(.16,-d.y);
    vec2 sampleAt = p+d.xz*waves(p,pixel).x/slope;
    vec2 drift = sampleAt*.084-vec2(.031,.065)*(seconds+impactAge);
    vec2 variation = vec2(noise(drift),noise(drift+12.7))-.5;
    vec3 surface = waves(sampleAt+variation*3.,pixel);
    vec2 local = sampleAt-track;
    vec2 q = vec2(dot(local,impactAxis),dot(local,vec2(-impactAxis.y,impactAxis.x)));
    float t = seconds+impactAge;
    float grain = noise(sampleAt*2.7+t*.42);
    float chop = noise(sampleAt*6.4-t*.73);
    vec2 ripple = variation*.13+(vec2(grain,chop)-.5)*.24*(1.-smoothstep(.09,.65,pixel));
    vec3 normal = normalize(vec3(-surface.y+ripple.x,1.,-surface.z+ripple.y));
    vec3 reflected = reflect(d,normal);
    float fresnel = .02+.98*pow(1.-clamp(dot(-d,normal),0.,1.),5.);
    float shine = max(0.,dot(reflected,normalize(vec3(-.44,.36,-.87))));
    vec3 water = vec3(.002,.012,.022)*(.95+surface.x+.36*grain);
    water += vec3(.018,.04,.067)*fresnel;
    water += vec3(.48,.65,.84)*(.09*pow(shine,14.)+.62*pow(shine,165.))*(.3+fresnel);
    water += vec3(.055,.105,.125)*smoothstep(.31,.52,surface.x+.1*(chop-.5));
    if(impactAge>0. && length(local)<19.){
      // A broken reflection along the broadside of the fuselage.
      vec2 mirror = local+reflected.xz*.82/max(.07,reflected.y);
      float streak = length(vec2(max(0.,abs(dot(mirror,impactAxis))-5.9),
        dot(mirror,vec2(-impactAxis.y,impactAxis.x))));
      water += vec3(.17,.21,.24)*(1.-smoothstep(3.,8.,impactAge))*exp(-streak*1.6)*smoothstep(0.,.18,reflected.y);
      float r = length(vec2(max(0.,abs(q.x)-5.65),q.y));
      float eddy = noise(q*.86+t*.14)+.46*grain+.22*chop;
      float edge = r+(eddy-.84)*1.6;
      float age = max(0.,impactAge-.1*clamp((q.x+6.)/12.,0.,1.));
      float front = 5.2*sqrt(min(age,6.));
      float ring = 1.-smoothstep(.03,.54,abs(edge-front));
      float bubbles = smoothstep(.47,1.26,eddy);
      float foam = (1.-smoothstep(front*.52,front+.55,edge))*(.14+.79*bubbles);
      float wake = .54*ring+.15*exp(-abs(r-front-1.15)*4.);
      water = mix(water,vec3(.39,.55,.65)*(.44+.56*grain),
        smoothstep(0.,.15,age)*min(.97,(foam+wake)*exp(-.51*max(0.,age-1.35))
          +smoothstep(2.,5.,age)*(1.-smoothstep(8.,11.,age))*bubbles*exp(-r*.76)));
    }
    return mix(water,vec3(.0025,.009,.017),smoothstep(135.,850.,distanceM));
  }
`;
