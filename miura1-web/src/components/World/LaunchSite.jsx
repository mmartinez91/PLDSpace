import LightHalo from '../LightHalo';
import Steelwork from '../Steelwork';

const beams = [];
const blue = '#254876', safety = '#efb830', steel = '#697887', deck = '#50545a';
const box = (...part)=>beams.push(part);
function railing(x,y,z,length) {
  for(const height of [.5,.94]) box(safety,x,y+height,z,length,.047,.047);
  const count = Math.ceil(length/1.2);
  for(let i=0;i<=count;i++) box(safety,x+length*(i/count-.5),y+.48,z,.052,.96,.052);
}
// Rectangular blue platform, central exhaust opening and access bridge.
for(const s of [-1,1]) {
  box(deck,2.05*s,-.33,0,2.5,.18,5.6);
  box(deck,0,-.33,1.8*s,1.6,.18,2);
  box(blue,0,-.63,2.7*s,6.75,.48,.21);
  box(blue,0,-.87,2.7*s,6.75,.07,.37);
  box(blue,3.15*s,-.62,0,.24,.46,5.55);
  railing(0,-.24,s*2.72,6.6);
  for(const h of [.26,.7]) box(safety,3.22,h,0,.05,.05,5.45);
  for(let i=-2;i<=2;i++) box(safety,3.22,.24,i*1.04,.05,.96,.05);
  for(const x of [-2.94,2.94]) {
    box(blue,x,-1.89,s*2.53,.32,2.3,.32);
    box(steel,x,-2.91,s*2.53,.9,.42,.9);
    box(blue,x*.79,-1.39,s*2.53,1.75,.16,.17,Math.sign(x)*-.87);
  }
  box(blue,-8,-.52,s*1.25,9.5,.44,.17);
  railing(-8,-.24,s*1.25,9.5);
  for(const x of [-11,-7]) box(blue,x,-1.83,s*1.25,.25,2.54,.22);
  for(let i=0;i<6;i++) box(steel,-8,-.52,s*(.63+i*.075),9.5,.04,.04);
  for(const end of [-1,1]) box(blue,s*9+end*1.4,-2.83,-4,.42,.64,1.58);
  for(let i=0;i<5;i++) {
    box(steel,s*5.2,-2.7+i*.16,-4,7.6,.09,.09);
    box(steel,s*1.4,-2.7+i*.16,-2,.09,.09,4);
  }
  for(let i=0;i<22;i++) box('#32393e',0,-.238,s*(.84+i*.09),6.4,.01,.018);
  for(let i=0;i<12;i++) box('#272e36',s*2.08,-.238,-.74+i*.13,2.38,.01,.02);
  box('#6d7074',s*1.8,-2.4,3.4,.32,1.34,9);
  for(const z of [-.49,.49]) {
    box(steel,s*.5,-.05,z,.2,.4,.21);
    box('#252732',s*.44,.2,z,.24,.13,.22);
  }
}
box(deck,-8,-.34,0,9.5,.2,2.5);
for(let i=0;i<15;i++) box(steel,-12.8-.26*i,-.32-.19*i,0,.28,.09,2.5);
for(const s of [-1,1]) box(safety,-14.65,-.65,1.22*s,4.85,.055,.055,.63);
for(let i=0;i<4;i++){
  const x = -17+i*4.4;
  box(steel,x,-1.65,-12,4,3,7);
  for(let j=0;j<20;j++) box('#485363',x-1.9+j*.2,-1.65,-8.46,.04,2.94,.09);
  box('#697987',x,-.12,-12,4.14,.12,7.14);
  for(let j=0;j<12;j++) box('#47525b',x-1.94+j*.35,-.04,-12,.055,.05,7);
  box('#262b32',x,.04,-13,1.86,.2,2.3);
  box('#9da4a5',x,.19,-13,1.73,.14,2.15);
}
const floods = [[-11,6],[9,-7],[-13,-8],[13,9]];
for(const [x,z] of floods){
  box(steel,x,1,z,.11,8.2,.11);
  box(steel,x,4.8,z,1.36,.1,.15);
  for(const dx of [-.34,.34]) for(const dy of [-.22,.22])
    box('#faf9ee',x+dx,4.8+dy,z,.54,.32,.18);
}

export default function LaunchSite() {
  return <group>
    <Steelwork sections={beams}/>
    {floods.map(([x,z])=><LightHalo key={x} position={[x,4.8,z+.11]} scale={3.6}/>)}
    <mesh position={[0,-3.22,0]}><boxGeometry args={[60,.2,46]}/><meshStandardMaterial color="#383b40" roughness={.96}/></mesh>
    {[-1,1].map(side=><group key={side} position={[side*9,-1.89,-4]}>
      <mesh rotation={[0,0,Math.PI/2]}>
        <cylinderGeometry args={[.93,.93,4.6,32]}/><meshStandardMaterial color="#babdbb"/>
      </mesh>
      {[-1,1].map(end=><group key={end}>
        <mesh position={[end*2.29,0,0]} scale={[.52,1,1]}>
          <sphereGeometry args={[.93,24,12]}/><meshStandardMaterial color="#babdbb"/>
        </mesh>
        <mesh position={[end*1.4,0,0]} rotation={[0,0,Math.PI/2]}>
          <cylinderGeometry args={[.96,.96,.14,24]}/><meshStandardMaterial color="#606a74"/>
        </mesh>
      </group>)}
    </group>)}
    <pointLight position={[-5,6,2]} color="#fff4d6" intensity={140} distance={22}/>
    <pointLight position={[5,3,-4]} color="#dceaff" intensity={115} distance={19}/>
  </group>;
}
