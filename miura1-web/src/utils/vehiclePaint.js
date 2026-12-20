import { CanvasTexture, SRGBColorSpace, RepeatWrapping } from 'three';
import { missionData } from '../data/missionData.js';

// Wrap two reading faces around the vehicle. Coordinates refer to metres above the engine.
export function createVehiclePaint() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 4096;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const scale = canvas.height / missionData.vehicle.height;
  const y = metres => canvas.height - metres * scale;
  function band(at, width, color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, y(at + width), canvas.width, width * scale + 1);
  }
  ctx.fillStyle = '#faf9f4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Panel edges, service doors and staggered fasteners, painted at axial scale.
  for(let i=0;i<24;i++) {
    ctx.fillStyle = i%2 ? '#0c203307' : '#f6f7ee12';
    ctx.fillRect(i*32,0,32,canvas.height);
  }
  for(const height of [.74,1.3,3.35,5.25,8.95,10.64,11.19]){
    for(const centre of [96,288,480,672]){
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#87919b';
      ctx.strokeRect(centre-30,y(height),60,68);
      for(const dx of [-24,21]) for(const dy of [6,59]){
        ctx.fillStyle='#414751';
        ctx.fillRect(centre+dx,y(height)+dy,3,3);
      }
    }
  }
  band(.26,.26,'#787271');
  band(9.42,.19,'#162a47');
  band(11.42,1.08,'#b4b1a7');
  for (const joint of [0.55, 1.84, 2.01, 2.54, 4.26, 6.1, 7.94, 9.48, 10.12, 10.95, 11.42]) {
    band(joint, 0.009, '#89949c');
    ctx.fillStyle = '#79818a';
    for (let x = 0; x < canvas.width; x += 16) ctx.fillRect(x, y(joint) + 6, 2, 2);
  }
  for (const at of [2.26, 9.62]) {
    band(at, 0.30, '#c11431');
    band(at + 0.075, 0.15, '#ffb620');
  }
  for (const at of [1.86, 1.97]) band(at, 0.016, '#506577');

  for (const x of [0, 384, 768]) {
    ctx.fillStyle = '#111d30';
    ctx.textAlign = 'center';
    ctx.save();
    ctx.translate(x,y(6.08));
    ctx.rotate(Math.PI/2);
    ctx.font = 'bold 116px Arial, sans-serif';
    ctx.fillText('MIURA 1',0,40);
    ctx.restore();
    for(const at of [3.15,8.38,11.25]){
      ctx.fillStyle='#172334';
      ctx.fillRect(x-53,y(at),106,10);
      ctx.fillStyle='#bb4726';
      ctx.fillRect(x-53,y(at)+12,31,5);
    }
    ctx.fillStyle = '#111d30';
    ctx.font = 'bold 36px Arial, sans-serif';
    ctx.fillText('PLD SPACE', x, y(10.43));
    ctx.font = 'bold 24px monospace';
    ctx.fillText('SN1', x, y(2.08));
    for (const side of [-1, 1]) {
      for (const at of [2.72, 10.07]) {
        ctx.fillRect(x + side * 108, y(at), 24, 24);
        ctx.fillRect(x + side * 108 + 24, y(at) - 24, 24, 24);
      }
    }
    ctx.strokeStyle = '#89949c';
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 49, y(1.59), 98, 166);
  }
  for (const x of [192, 576]) {
    ctx.fillStyle = '#122034';
    ctx.fillRect(x - 13, y(10.92), 26, scale * 8.82);
    ctx.fillStyle = '#334455';
    ctx.fillRect(x - 10, y(10.89), 5, scale * 8.74);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}
