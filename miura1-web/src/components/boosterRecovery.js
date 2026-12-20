import {
  BoxGeometry, BufferGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute,
  Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, RingGeometry, ShaderMaterial, SphereGeometry, Vector3,
} from 'three';
import { ramp } from '../utils/orbitalEvents';

function parachute(parent,index) {
  const rig = new Group();
  parent.add(rig);
  const canopy = new Group();
  rig.add(canopy);
  const radius = [2,4.7,10][index], length = [10,14,20][index];
  const cords = [];
  for(let i=0;i<16;i++) {
    const arc = Math.PI/8;
    const gore = new Mesh(new SphereGeometry(1,5,12,i*arc,arc,.075,Math.PI/2-.075),
      new MeshStandardMaterial({color:i%4<2?0xf35221:0xfff6df,side:DoubleSide}));
    canopy.add(gore);
    cords.push(0,0,0,Math.sin(i*arc),1,Math.cos(i*arc));
  }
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

function ocean(parent) {
  const uniforms = {clock:{value:0}};
  const sea = new Mesh(new PlaneGeometry(1600,1600),new ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 pos;
      void main(){
        pos=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      varying vec3 pos;
      uniform float clock;
      void main(){
        vec2 p=pos.xz;
        vec3 view=normalize(cameraPosition-pos);
        float swell=sin(dot(p,vec2(.31,.24))+clock*.73)+sin(dot(p,vec2(-.18,.39))-clock*.63);
        float wave=sin(dot(p,vec2(.62,.44))+clock+swell)*.5+sin(p.y*1.6-clock*1.3+swell)*.33;
        float ripples=sin(p.y*5.+sin(2.4*p.x+clock)+wave*4.+clock*2.);
        vec3 n=normalize(vec3(.12*wave,1.,.12*ripples+.15*wave));
        float shine=pow(max(0.,dot(reflect(-view,n),normalize(vec3(-.5,.4,-.7)))),55.);
        vec3 water=mix(vec3(.005,.062,.105),vec3(.035,.28,.35),.48+.38*wave+.12*ripples);
        float dist=length(pos-cameraPosition);
        gl_FragColor=vec4(mix(water+shine*.9,vec3(.34,.58,.735),smoothstep(80.,390.,dist)),1.);
        #include <colorspace_fragment>
      }`,
  }));
  sea.rotation.x = -Math.PI/2;
  parent.add(sea);
  const foam = new Mesh(new RingGeometry(.74,1,80),new MeshBasicMaterial({
    transparent:true,color:0xe9ffff,depthWrite:false,side:DoubleSide,
  }));
  foam.rotation.x = -Math.PI/2;
  foam.position.y = .04;
  parent.add(foam);
  const spray = Array.from({length:64},()=>{
    const drop = new Mesh(new SphereGeometry(1,6,4),new MeshBasicMaterial({color:0xd9f4ff,transparent:true}));
    parent.add(drop);
    return drop;
  });
  return ({t,wet})=>{
    uniforms.clock.value = t;
    foam.scale.setScalar(1+wet*2);
    foam.material.opacity = wet>0?.68*(1-ramp(wet/9)):0;
    spray.forEach((drop,i)=>{
      const u = (wet-(i%7)*.07)/(1.1+(i%11)*.18);
      drop.visible = u>0 && u<1;
      if (!drop.visible) return;
      const r = 1+u*(4+i%6);
      drop.position.set(r*Math.cos(i),u*(1-u)*(12+i%14),r*Math.sin(i));
      drop.scale.set(.18+u*.44,.65+u,.18+u*.44);
      drop.material.opacity = .85*(1-u);
    });
  };
}

function tugboat(parent,{part,group}) {
  const boat = group(parent);
  const orange = 0xff7629, white = 0xf0f0dd, dark = 0x182b3b;
  const box = (x,y,z,w,h,d,c)=>part(boat,new BoxGeometry(w,h,d),c,y,x,z);
  box(-4,.32,0,36,2.7,8,dark);
  box(-4,1.67,0,36,.24,8,0x748688);
  box(-4,.36,0,36.1,.42,8.1,orange);
  box(-16,3.8,0,8,4,7,white);
  box(-16,6.6,0,7,1.65,6,dark);
  box(-16,7.56,0,8,.28,7,white);
  box(-15,9,0,.2,3,.2,white);
  box(-15,10.5,0,3,.24,.28,white);
  for(const z of [-3.1,3.1]) {
    for(let i=0;i<5;i++) box(-19+i*1.5,6.6,z,.11,1.8,.12,white);
    for(let i=0;i<9;i++) box(-20+i*4,.94,z*1.34,.9,1.7,.45,0x101418);
  }
  for(const x of [-6,6]) box(x,1.93,0,1,.28,2.5,orange);
  box(0,7,-2.8,.8,11,.8,orange);
  const arm = box(0,12.5,0,.65,.68,1,orange);
  const up = new Vector3(0,1,0);
  const straps = [-6,6].map(()=>part(boat,new CylinderGeometry(.064,.064,1,8),orange,0));
  return ({approach,bob,sling,transfer,height})=>{
    boat.visible = approach>0;
    boat.position.set(0,bob,-9-240*(1-approach));
    const reach = 9*(1-transfer);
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
  stage.add(suspension);
  suspension.position.y = 11;
  const rigs = [0,1,2].map(i=>parachute(suspension,i));
  const glow = new Mesh(new CylinderGeometry(1.7,1.05,9,32,1,true),new ShaderMaterial({
    uniforms:{heat:{value:0}},transparent:true,depthWrite:false,side:DoubleSide,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float heat;void main(){
      gl_FragColor=vec4(1.,.34+.31*(1.-v.y),.08,heat*.56*pow(1.-v.y,3.));
    }`,
  }));
  glow.position.y = -6.5;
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
    glow.material.uniforms.heat.value = heat;
    rigs.forEach((update,i)=>update(canopies[i],t,wet));
    surface.visible = height<350;
    surface.position.y = -height;
    if(surface.visible) {
      sea(state);
      boat(state);
    }
    const open = ramp((t-484)/9)*(1-ramp(wet/10));
    const marine = ramp((t-623)/18);
    const distance = (62+55*open+43*marine)/Math.min(1,camera.aspect);
    const target = new Vector3(0,15*open+3*marine,-6*marine);
    camera.position.set(distance*Math.sin(azimuth),distance*(.07+.19*ramp((t-485)/105)),distance*Math.cos(azimuth)).add(target);
    camera.lookAt(target);
  };
}
