import {
  CanvasTexture, Group,
  Sprite, SpriteMaterial,
} from 'three';
import { launchComplex } from './launchComplex';
import { guianaTerrain } from './guianaTerrain';
import { ramp } from '../utils/orbitalFlight';

// Artistic reconstruction of the ELM-Diamant setting, not a site plan.
export function kourou(scene,local) {
  const pad = new Group();
  scene.add(pad);
  const terrain = guianaTerrain(pad,local);
  const moveSupport = launchComplex(pad);
  const mist = document.createElement('canvas');
  mist.width = mist.height = 96;
  const ctx = mist.getContext('2d');
  const gradient = ctx.createRadialGradient(48,48,0,48,48,48);
  gradient.addColorStop(0,'#fff');
  gradient.addColorStop(1,'#ffffff00');
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,96,96);
  const map = new CanvasTexture(mist);
  const clouds = Array.from({length:64},(_,i)=>{
    const shade = .54+.39*Math.sin(i*37)**2;
    const material = new SpriteMaterial({map,depthWrite:false});
    material.color.setRGB(shade*.94,shade*.97,shade);
    const puff = new Sprite(material);
    pad.add(puff);
    return puff;
  });
  return {
    dispose() { map.dispose(); terrain.dispose(); },
    update(t,altitude,overhead) {
      pad.position.y = -17.85-altitude*1000;
      pad.visible = !overhead && altitude<.22;
      if (!pad.visible) return;
      moveSupport(t);
      clouds.forEach((puff,i)=>{
        const age = (t/4+i/64)%1;
        const size = 3+age*(9+6*Math.cos(i*13)**2);
        puff.position.set(-age*32,-2+age*(7+4*Math.sin(i)),(2+age*6)*Math.cos(i));
        puff.scale.setScalar(size);
        puff.material.opacity = .54*ramp(t/.8)*(1-ramp((t-4)/6))*Math.sin(age*Math.PI);
      });
    },
  };
}
