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
  for (const joint of [0.55, 1.84, 2.01, 2.54, 4.26, 6.1, 7.94, 9.48, 10.12, 10.95, 11.42]) {
    band(joint, 0.009, '#89949c');
    ctx.fillStyle = '#79818a';
    for (let x = 0; x < canvas.width; x += 16) ctx.fillRect(x, y(joint) + 6, 2, 2);
  }
  for (const at of [2.26, 9.62]) {
    band(at, 0.39, '#c11431');
    band(at + 0.1, 0.19, '#ffb620');
  }
  for (const at of [1.86, 1.97]) band(at, 0.028, '#138ca6');

  for (const x of [0, 384, 768]) {
    ctx.fillStyle = '#111d30';
    ctx.textAlign = 'center';
    ctx.font = 'bold 103px Arial, sans-serif';
    for (const [i, letter] of [...'MIURA1'].entries()) {
      ctx.fillText(letter, x, y(8.67 - i * 0.88 - (i === 5 ? 0.16 : 0)));
    }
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
    ctx.fillRect(x - 21, y(10.92), 42, scale * 8.82);
    ctx.fillStyle = '#334455';
    ctx.fillRect(x - 17, y(10.89), 5, scale * 8.74);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}
