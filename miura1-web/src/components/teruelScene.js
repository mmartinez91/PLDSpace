import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight,
  FogExp2, Group, HemisphereLight, Mesh, MeshStandardMaterial, PerspectiveCamera, PointLight,
  Scene, Sprite, SpriteMaterial, SRGBColorSpace, TubeGeometry, Vector3, WebGLRenderer,
} from 'three';
import { teprelVisual } from './teprelVisual';
import { benchCamera, burnDuration } from '../utils/benchCamera';

function texture(size, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  paint(canvas.getContext('2d'));
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

// Visual reconstruction only. The room, machinery and lighting are illustrative.
export function createTeruel(canvas, context) {
  const renderer = new WebGLRenderer({canvas,context});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const scene = new Scene();
  scene.background = new Color(0x141c27);
  scene.fog = new FogExp2(0x202939,.036);
  const camera = new PerspectiveCamera(38,1,.04,45);
  const metal = (color,metalness=.48)=>new MeshStandardMaterial({color,metalness,roughness:.48});
  const steel = metal(0x8895a4), dark = metal(0x26303c), blue = metal(0x1c5482);
  const copper = metal(0xb16c42), orange = metal(0xeb671a), silver = metal(0xd0d5d9);
  const black = metal(0x13181c), concrete = metal(0x73767a,0);
  const boxGeo = new BoxGeometry(), round = new CylinderGeometry(1,1,1,32);
  function shape(geo,material,x,y,z,w,h,d) {
    const mesh = new Mesh(geo,material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.scale.set(w,h,d);
    mesh.position.set(x,y,z);
    scene.add(mesh);
    return mesh;
  }
  const box = (m,x,y,z,w,h,d)=>shape(boxGeo,m,x,y,z,w,h,d);
  const cyl = (m,x,y,z,r,h)=>shape(round,m,x,y,z,r,h,r);
  function pipe(material,r,points) {
    const curve = new CatmullRomCurve3(points.map(p=>new Vector3(...p)));
    scene.add(new Mesh(new TubeGeometry(curve,24,r,8),material));
  }
  const wall = texture(512,c=>{
    c.fillStyle='#8c8a83'; c.fillRect(0,0,512,512);
    for(let i=0;i<22000;i++){
      c.fillStyle=i%2?'#ffffff10':'#11182714';
      c.fillRect(i*71.37%512,i*i*3.97%512,2,2);
    }
    c.fillStyle='#4b4e51';
    for(let i=0;i<512;i+=128) c.fillRect(i,0,2,512);
    for(let i=0;i<512;i+=64) c.fillRect(0,i,512,1);
    c.font='bold 22px monospace'; c.fillText('TEPREL-C',282,235);
    c.font='11px monospace'; c.fillText('MIURA 5    /    TERUEL',282,251);
  });
  box(new MeshStandardMaterial({map:wall}),0,.4,-3.3,14,10,.3);
  box(black,0,-3.35,0,18,.2,16);
  box(blue,0,2.52,0,8,.35,1.6);
  box(dark,0,2.26,0,3,.18,1.2);
  for(const s of [-1,1]){
    box(concrete,s*4.68,.7,0,.4,10,14);
    box(concrete,s*3.05,-1.92,0,3.8,.55,10);
    box(steel,s*1.16,-1.61,0,.14,.12,9);
    box(blue,s*2.83,.41,-1.26,.31,4.7,.35);
    box(orange,s*2.83,.41,-1.05,.085,4.7,.045);
    for(let j=0;j<7;j++){
      box(dark,s*4.44,.32,j*1.25-2.6,.09,5,.075);
      box(steel,s*2.85,-1.642,j*1.25-2.6,2.38,.014,.025);
    }
    for(const z of [-2.4,-1.2,0,1.2,2.4,3.6]){
      box(orange,s*3.42,-1.18,z,.055,.95,.055);
      box(dark,s*3.42,-1.59,z,.16,.12,.16);
    }
    for(const y of [-.72,-1.12]) box(orange,s*3.42,y,.6,.055,.055,6.1);
    for(let j=0;j<4;j++){
      box(dark,s*3.4,.32+j*.29,-2.62,2.2,.045,.11);
      box(steel,s*(1.55+j*.22),.32,-2.85,.055,4,.075);
    }
    for(let j=0;j<9;j++){
      box(j%2?dark:orange,s*1.42,-1.625,j*.41-1.6,.32,.05,.22).rotation.y=.34;
    }
    box(steel,s*1.45,2,-.28,1.72,.085,.12).rotation.z=s*.35;
    box(orange,s*.68,1.59,0,.085,1.35,.085);
    cyl(steel,s*.46,1.41,.03,.19,.53);
    for(const y of [1.19,1.46,1.64]) cyl(dark,s*.46,y,.03,.212,.04);
    cyl(copper,s*.46,1.45,.19,.145,.23).rotation.x=Math.PI/2;
    cyl(steel,s*.46,1.45,.31,.095,.03).rotation.x=Math.PI/2;
    pipe(silver,.075,[[s*1.29,2.35,-.3],[s*1.17,1.82,-.3],[s*.86,1.45,-.27],[s*.51,1.48,-.1]]);
    pipe(copper,.042,[[s*.41,1.3,.14],[s*.52,1,.36],[s*.35,.7,.31],[s*.19,.61,.09]]);
    for(let i=0;i<6;i++) {
      const z = .08*i;
      pipe([steel,black,copper][i%3],.014,[[s*(1.8+i*.13),2.28,-.48],[s*(1.6+i*.11),1.69,-.32],[s*(.95+i*.06),1.17,z],[s*.52,1.08,z],[s*.28,1.39,z*.6]]);
    }
  }
  const engine = new Group();
  scene.add(engine);
  const fire = teprelVisual(engine,.39,false,0);
  cyl(steel,0,1.38,0,.23,1.6);
  for(let i=0;i<18;i++) cyl(i%4?copper:steel,0,.65+i*.034,0,.247,.023);
  for(const y of [1.25,1.72,1.98,2.17]) cyl(dark,0,y,0,.4,.1);
  for(let i=0;i<12;i++){
    const a = i*Math.PI/6;
    cyl(silver,.33*Math.cos(a),1.79,.33*Math.sin(a),.024,.18);
  }
  const lamp = new PointLight(0xff8234,0,9);
  lamp.position.set(0,-.55,.17);
  const sky = new HemisphereLight(0xc4e0ff,0x646780,1.4);
  const key = new DirectionalLight(0xffefcf,2.45);
  key.position.set(3.2,4.1,4.8);
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.012;
  const edge = new DirectionalLight(0xb9ddff,1.35);
  edge.position.set(-4,1,-2);
  scene.add(edge);
  scene.add(lamp,sky,key);
  const mist = texture(128,c=>{
    const g = c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#fff'); g.addColorStop(.52,'#ffffff67'); g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const vapor = Array.from({length:64},()=>{
    const puff = new Sprite(new SpriteMaterial({map:mist,transparent:true,depthWrite:false}));
    scene.add(puff);
    return puff;
  });
  function draw(time, view, reduced) {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if(!w || !h) return;
    const density=Math.min(window.devicePixelRatio,1.6,1600/w);
    if(canvas.width!==Math.floor(w*density)||canvas.height!==Math.floor(h*density))
      renderer.setSize(w*density,h*density,false);
    camera.aspect=w/h;
    const pose=benchCamera(time,view,w/h,reduced);
    camera.position.set(...pose.position);
    camera.lookAt(...pose.target);
    camera.updateProjectionMatrix();
    const power=Math.min(1,time*2,(burnDuration-time)*2);
    const phase=reduced?0:time;
    fire(phase,0,power);
    lamp.intensity=power*(36+1.6*Math.sin(phase*7));
    vapor.forEach((puff,i)=>{
      const u=(i*.618+phase*.28)%1;
      const side=i%2?1:-1;
      puff.position.set(side*(.4+u*(1.8+i%6*.42)), -1.65+u*u*(1+i%4*.52), .25+Math.sin(i*29)*1.25);
      puff.scale.setScalar(.42+u*2.6);
      puff.material.color.setRGB(.4+.6*power*(1-u),.48,.5);
      puff.material.opacity=.205*Math.sin(Math.PI*u)*Math.min(1,time*.7);
    });
    renderer.render(scene,camera);
  }
  function dispose() {
    const resources=new Set([wall,mist]);
    scene.traverse(obj=>{
      if(obj.geometry&&!obj.isSprite) resources.add(obj.geometry);
      if(obj.material) resources.add(obj.material);
    });
    for(const resource of resources) resource.dispose();
    key.shadow.dispose();
    renderer.dispose();
  }
  return {draw,dispose};
}
