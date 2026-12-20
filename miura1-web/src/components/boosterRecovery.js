import {
  AdditiveBlending, TorusGeometry, BoxGeometry, BufferGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute,
  Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, ShaderMaterial, SphereGeometry, Vector3,
} from 'three';
import { ramp } from '../utils/orbitalEvents';

function parachute(parent,index) {
  const rig = new Group();
  parent.add(rig);
  const canopy = new Group();
  rig.add(canopy);
  const radius = [2,4.7,10][index], length = [10,14,20][index];
  const cords = [];
  const arc = Math.PI/12;
  for(let i=0;i<24;i++) {
    const fabric = new SphereGeometry(1,8,18,i*arc,arc,.09,Math.PI/2-.09);
    const points = fabric.attributes.position;
    for(let j=0;j<points.count;j++) {
      const u = fabric.attributes.uv.getX(j);
      const bulge = Math.sin(Math.PI*u)*(.042+.009*Math.sin(j/9*3));
      const y = points.getY(j);
      points.setXYZ(j,points.getX(j)*(1+bulge),y+bulge*(y-.45),points.getZ(j)*(1+bulge));
    }
    fabric.computeVertexNormals();
    const gore = new Mesh(fabric,new MeshStandardMaterial({
      color:i%2?0x526d92:0xfff9ec,side:DoubleSide,roughness:.94,
    }));
    canopy.add(gore);
    cords.push(0,0,0,-Math.cos(i*arc),1,Math.sin(i*arc));
  }
  const hem = new Mesh(new TorusGeometry(1,.009,5,96),new MeshBasicMaterial({color:0xe8e5d7}));
  hem.rotation.x = Math.PI/2;
  canopy.add(hem);
  const lines = new BufferGeometry();
  lines.setAttribute('position',new Float32BufferAttribute(cords,3));
  const suspension = new LineSegments(lines,new LineBasicMaterial({color:0x493935,transparent:true,opacity:.75}));
  rig.add(suspension);
  return (amount,t,wet)=>{
    rig.visible = amount>0;
    if (!rig.visible) return;
    const stretch = Math.min(1,amount*3);
    const width = radius*(.04+.96*ramp((amount-.15)/.85));
    const height = length*stretch;
    rig.rotation.z = .07*Math.sin(t*.61)+ramp(wet/6)*1.3;
    canopy.position.y = height;
    canopy.scale.set(width,radius*(.68+.03*Math.sin(t*2))*stretch,width);
    suspension.scale.set(width,height,width);
  };
}

// Approach on a shallow curve and straighten alongside before rigging.
function shipPose(approach) {
  const remaining = 1-approach;
  return {x:196*remaining,z:-9-140*remaining**2,yaw:Math.atan(280*remaining/196)};
}

function ocean(parent) {
  const uniforms = {clock:{value:0},wet:{value:0},ship:{value:new Vector3()},lift:{value:0}};
  const sea = new Mesh(new PlaneGeometry(800,800,240,240),new ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 pos;
      uniform float clock;
      void main(){
        pos=(modelMatrix*vec4(position,1.)).xyz;
        pos.y+=.13*sin(dot(pos.xz,vec2(.31,.24))+clock*.73)+.08*sin(dot(pos.xz,vec2(-.18,.39))-clock*.63);
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      varying vec3 pos;
      uniform float clock, wet, lift;
      uniform vec3 ship;
      float hash(vec2 p){
        vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float noise2(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec2 p=pos.xz;
        vec3 view=normalize(cameraPosition-pos);
        float dist=length(pos-cameraPosition);
        vec2 drift=vec2(clock*.36,-clock*.17);
        float swell=noise2(p*.19+drift*.33);
        float chop=noise2(p*vec2(.55,1.3)+drift+swell*2.);
        float fine=noise2(p*vec2(1.7,4.1)-drift+chop);
        vec3 n=normalize(vec3(.24*(chop-.5),1.,.24*(swell-.5)+.31*(fine-.5)));
        float shine=pow(max(0.,dot(reflect(-view,n),normalize(vec3(-.44,.32,-.84)))),95.);
        float sky=pow(1.-clamp(dot(view,n),0.,1.),4.);
        vec3 water=mix(vec3(.003,.043,.088),vec3(.018,.19,.24),.58*swell+.42*chop);
        water=mix(water,vec3(.28,.49,.68),sky*.65)+shine*.92;
        float c=cos(ship.z), s=sin(ship.z);
        vec2 deck=mat2(c,s,-s,c)*(p-ship.xy);
        float hull=length(vec2(max(abs(deck.x+4.)-14.,0.),deck.y));
        float body=length(vec2(max(abs(p.x)-10.,0.),p.y));
        water*=1.-.6*(1.-smoothstep(3.,7.,hull));
        float spray=abs(body-wet*2.+chop*1.6);
        float foam=(1.-smoothstep(.1,1.8,spray))*(1.-smoothstep(1.,9.,wet))*step(.001,wet);
        foam+=.65*(1.-smoothstep(.4,2.,body))*(1.-lift)*smoothstep(0.,2.,wet);
        foam+=.7*(1.-smoothstep(3.9,5.6,hull));
        water=mix(water,vec3(.8,.96,1.),clamp(foam*(fine+chop),0.,1.));
        gl_FragColor=vec4(mix(water,vec3(.34,.58,.735),smoothstep(90.,380.,dist)),1.);
        #include <colorspace_fragment>
      }`,
  }));
  sea.rotation.x = -Math.PI/2;
  parent.add(sea);
  const spray = Array.from({length:64},()=>{
    const drop = new Mesh(new SphereGeometry(1,6,4),new MeshBasicMaterial({color:0xd9f4ff,transparent:true}));
    parent.add(drop);
    return drop;
  });
  return ({t,wet,approach,lift})=>{
    uniforms.clock.value = t;
    const {x,z,yaw} = shipPose(approach);
    uniforms.ship.value.set(x,z,yaw);
    uniforms.wet.value = wet;
    uniforms.lift.value = lift;
    spray.forEach((drop,i)=>{
      const u = (wet-(i%7)*.07)/(1.1+(i%11)*.18);
      drop.visible = u>0 && u<1;
      if (!drop.visible) return;
      const r = 1+u*(4+i%6);
      drop.position.set(r*Math.cos(i)+(i%15-7)*1.4,u*(1-u)*(12+i%14),r*Math.sin(i));
      drop.scale.set(.18+u*.44,.65+u,.18+u*.44);
      drop.material.opacity = .85*(1-u);
    });
  };
}

function tugboat(parent,{part,group}) {
  const boat = group(parent);
  const orange = 0xff7629, white = 0xf0f0dd, dark = 0x182b3b;
  const box = (x,y,z,w,h,d,c)=>part(boat,new BoxGeometry(w,h,d),c,y,x,z);
  function hull(y,h,width,color) {
    const shape = new BoxGeometry(36,h,width,36,1,1);
    const points = shape.attributes.position;
    for(let i=0;i<points.count;i++){
      const taper = ramp((-points.getX(i)-11)/7);
      points.setZ(i,points.getZ(i)*(1-.91*taper));
      points.setY(i,points.getY(i)+.9*taper);
    }
    shape.computeVertexNormals();
    part(boat,shape,color,y,-4);
  }
  hull(.32,2.7,8,dark);
  hull(1.67,.24,8.1,0x557973);
  hull(.36,.42,8.1,0xc94720);
  box(-15,3.8,0,6,4,6,white);
  box(-15,6.6,0,7,1.65,6,0x133348);
  box(-15,7.56,0,8,.28,7,white);
  box(-15,9,0,.2,3,.2,white);
  box(-15,10.5,0,3,.24,.28,white);
  box(-15,11.3,0,.07,2,.07,dark);
  for(const sign of [-1,1]) {
    const z = sign*3.08;
    box(-13,8.6,z,.09,2,.09,dark);
    box(-17,7.85,z,.38,.35,.37,sign>0?0xff3932:0x00b672);
    box(-15,5.75,z,7.8,.22,.85,orange);
    box(-12.2,5,-sign*2.35,.86,6.5,.85,dark);
    for(let i=0;i<6;i++) box(-18.45+i*1.38,6.6,z,.11,1.8,.12,white);
    for(let i=0;i<4;i++) box(-17.4+i*1.5,4.35,z,.88,.8,.15,dark);
    for(let i=0;i<8;i++){
      part(boat,new TorusGeometry(.51,.19,8,18),0x11151a,1,-15+i*4,sign*4.03);
    }
    for(let i=0;i<16;i++) box(-16+i*1.95,2.28,sign*3.85,.065,1,.065,white);
    for(const y of [2.28,2.78]) box(-1.35,y,sign*3.85,29.4,.065,.065,white);
    part(boat,new TorusGeometry(.44,.12,8,24),orange,3.2,-14,z);
  }
  // Inflatable support craft alongside the bow.
  const tender = group(boat);
  part(tender,new BoxGeometry(5,.48,1.9),dark,.29);
  for(const z of [-1,1]){
    part(tender,new CylinderGeometry(.34,.34,5.6,16),0xc93618,.59,0,z).rotation.z=Math.PI/2;
  }
  part(tender,new BoxGeometry(.65,1,.85),white,.95);
  part(tender,new BoxGeometry(.62,1.25,.72),dark,.6,2.9);
  part(tender,new CylinderGeometry(.34,.34,2,16),0xc93618,.59,-2.62).rotation.x=Math.PI/2;
  for(const x of [-6,6]) box(x,1.93,0,1,.28,2.5,orange);
  part(boat,new CylinderGeometry(.52,.92,10,16),white,6.8,0,-2.8);
  box(0,12,-2.8,1.3,1.8,1.3,dark);
  box(0,11,-2.8,1.4,.38,1.4,orange);
  const ram = box(0,10,0,.32,1,.32,dark);
  const pulley = box(0,12,0,.6,.87,.55,orange);
  const arm = box(0,12.5,0,.75,.82,1,white);
  const up = new Vector3(0,1,0);
  const straps = [-6,6].map(()=>part(boat,new CylinderGeometry(.064,.064,1,8),orange,0));
  return ({approach,bob,sling,transfer,height})=>{
    boat.visible = approach>0;
    const {x,z,yaw} = shipPose(approach);
    boat.position.set(x,bob,z);
    boat.rotation.y = yaw;
    tender.position.set(-18,bob*.56,6+1.5*(1-approach));
    tender.rotation.y = -.34;
    tender.rotation.z = .18*bob;
    const reach = 9*(1-transfer);
    pulley.position.z = reach;
    const extension = (reach+2.8)*.55;
    ram.position.z = -2.8+extension/2;
    ram.rotation.x = Math.atan2(extension,4.6);
    ram.scale.y = Math.hypot(extension,4.6);
    arm.position.z = (reach-2.8)/2;
    arm.scale.z = reach+3.3;
    straps.forEach((strap,i)=>{
      strap.visible = sling>0;
      const span = new Vector3(i?6:-6,height-bob-12.5,0);
      strap.scale.y = span.length()*sling;
      strap.quaternion.setFromUnitVectors(up,span.clone().normalize());
      strap.position.set(0,12.5,reach).addScaledVector(span,sling/2);
    });
  };
}

export function boosterRecovery(scene,first,parts) {
  const root = new Group();
  scene.add(root);
  const stage = new Group();
  root.add(stage);
  const suspension = new Group();
  root.add(suspension);
  const bridle = new LineSegments(new BufferGeometry(),new LineBasicMaterial({color:0x283140}));
  const anchors = new Float32BufferAttribute(new Float32Array(12),3);
  bridle.geometry.setAttribute('position',anchors);
  bridle.frustumCulled = false;
  root.add(bridle);
  suspension.position.y = 11;
  const rigs = [0,1,2].map(i=>parachute(suspension,i));
  const glow = new Mesh(new CylinderGeometry(2.6,1.13,13,64,16,true),new ShaderMaterial({
    uniforms:{heat:{value:0},clock:{value:0}},blending:AdditiveBlending,transparent:true,depthWrite:false,side:DoubleSide,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float heat,clock;void main(){
      float a=v.x*6.283185;
      float streak=.65+.22*sin(17.*a+v.y*5.-clock*4.)+.13*cos(29.*a-v.y*12.+clock*7.);
      float intensity=heat*pow(1.-v.y,2.4)*streak*smoothstep(0.,.045,v.y);
      gl_FragColor=vec4(1.,.18+.53*exp(-v.y*18.),.06,intensity*.84);
    }`,
  }));
  glow.position.y = -4.85;
  stage.add(glow);
  const surface = new Group();
  root.add(surface);
  const sea = ocean(surface);
  const boat = tugboat(surface,parts);
  return (state,vehicle,camera,azimuth)=>{
    root.visible = !!state && state.t>=165;
    if (!root.visible) {
      if(first.parent!==vehicle) vehicle.add(first);
      return;
    }
    const {t,height,wet,pitch,transfer,canopies,heat} = state;
    if(first.parent!==stage) stage.add(first);
    vehicle.visible = false;
    first.visible = true;
    first.position.set(0,0,0);
    first.rotation.set(0,.35*Math.sin((t-165)*.04),0);
    stage.rotation.z = -pitch;
    stage.position.z = -9*transfer;
    glow.visible = heat>0;
    glow.material.uniforms.clock.value = t;
    glow.material.uniforms.heat.value = heat;
    bridle.visible = canopies.some(amount=>amount>0);
    for(let i=0;i<2;i++){
      const offset = i?7:-7;
      anchors.setXYZ(i*2,offset*Math.sin(pitch),offset*Math.cos(pitch),0);
      anchors.setXYZ(i*2+1,0,11,0);
    }
    anchors.needsUpdate = true;
    rigs.forEach((update,i)=>update(canopies[i],t,wet));
    surface.visible = height<350;
    surface.position.y = -height;
    if(surface.visible) {
      sea(state);
      boat(state);
    }
    const open = ramp((t-484)/9)*(1-ramp(wet/10));
    const marine = ramp((t-623)/18);
    const distance = (62+40*open+25*marine)/Math.min(1,camera.aspect);
    const target = new Vector3(-4*marine,16*open+4*marine,-6*marine);
    camera.position.set(distance*Math.sin(azimuth),distance*(.07+.19*ramp((t-485)/105)),distance*Math.cos(azimuth)).add(target);
    camera.lookAt(target);
  };
}
