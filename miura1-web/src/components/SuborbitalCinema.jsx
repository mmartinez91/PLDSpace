import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PerspectiveCamera, Vector3 } from 'three';
import { missionStore } from '../utils/missionStore';
import { sampleFlight } from '../utils/flightModel';
import { canopyPose } from '../utils/descentVisuals';
import { cameraPose } from '../utils/vehiclePose';
import { impactShot, suborbitalShot } from '../utils/suborbitalCinema';

function aim(camera, shot, flight, vehicle, aspect, reduced) {
  const local = (x,y,z) => vehicle.localToWorld(new Vector3(x,y,z));
  const arc = reduced ? 0 : .38*Math.sin(flight.time/19);
  camera.aspect = aspect;
  camera.fov = 42;
  camera.up.set(0,1,0);
  if (shot==='waterline') {
    camera.position.set(9,2.4,11);
    camera.lookAt(0,.65,0);
  } else if (shot==='aft' || shot==='canopy') {
    const aft = shot==='aft';
    camera.fov = aft ? 74 : 52;
    camera.position.copy(local(.67,aft ? -1 : 4,.67));
    camera.up.set(1,0,1).transformDirection(vehicle.matrixWorld);
    const {lean} = canopyPose(flight.time);
    const target = aft ? local(.84,-7,.84) : local(0,6.25,0).add(new Vector3(-15*lean,14,8*lean));
    camera.lookAt(target);
  } else if (shot==='brakes' || shot==='engine') {
    const brakes = shot==='brakes';
    const target = local(0,brakes ? -3.8 : -6.45,0);
    const distance = (brakes ? 5 : 8)/Math.min(1,aspect);
    const angle = .76+arc;
    camera.position.copy(target).add(new Vector3(Math.sin(angle),.19,Math.cos(angle)).multiplyScalar(distance));
    camera.position.y = Math.max(1.6,camera.position.y);
    camera.lookAt(target);
  } else {
    const pose = cameraPose(flight,aspect<1);
    const target = new Vector3(0,pose.target[1],0);
    const angle = (shot==='horizon' ? -.74 : .52)+arc;
    const distance = pose.position[2]*(shot==='horizon' ? 1.38 : 1.13);
    camera.position.set(distance*Math.sin(angle),pose.position[1],distance*Math.cos(angle));
    camera.lookAt(target);
  }
  camera.updateProjectionMatrix();
}

// Take over the final render only while cinema is selected. Both shots share
// one scene, one flight tick and one WebGL context, including on mobile.
export default function SuborbitalCinema({ rocket }) {
  const lens = useMemo(()=>new PerspectiveCamera(42,1,.05,100000),[]);
  const previous = useRef('');
  useFrame(({gl,scene,size})=>{
    const {time,playing} = missionStore.getSnapshot();
    const flight = sampleFlight(time);
    const {main,inset} = suborbitalShot(time);
    const {width:w,height:h} = size;
    const mobile = matchMedia('(max-width:760px)').matches;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = w*(mobile ? .34 : .22), height = h*(mobile ? .23 : .28);
    const impact = mobile && impactShot(time);
    const x = w*(impact ? .62 : mobile ? .04 : .74);
    const y = h*(impact ? .52 : mobile ? .21 : .17);
    if (previous.current && previous.current!==main && playing && !reduced) {
      gl.domElement.animate([{filter:'brightness(.5)'},{filter:'brightness(1)'}],{duration:280,easing:'ease-out'});
    }
    previous.current = main;
    aim(lens,main,flight,rocket.current,w/h,reduced);
    gl.render(scene,lens);
    aim(lens,inset,flight,rocket.current,width/height,reduced);
    gl.setViewport(x,y,width,height);
    gl.setScissor(x,y,width,height);
    gl.setScissorTest(true);
    gl.render(scene,lens);
    gl.setScissorTest(false);
    gl.setViewport(0,0,w,h);
  },1);
  return null;
}
