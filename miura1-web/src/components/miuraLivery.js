import { CanvasTexture, SRGBColorSpace } from 'three';

export function livery(name,upper=false) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = upper?1536:3072;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#eceeee';
  ctx.fillRect(0,0,1024,h);
  for(let y=0;y<h;y++) {
    ctx.fillStyle = 'rgba(80,94,105,'+(.02+.018*Math.sin(y*73))+')';
    ctx.fillRect(0,y,1024,1);
  }
  for (const y of [15,h*.13,h*.36,h*.64,h*.83,h-25]) {
    ctx.fillStyle = '#929b9f';
    ctx.fillRect(0,y,1024,2);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,y+2,1024,2);
    for(let x=0;x<1024;x+=12) {
      ctx.fillStyle = '#7b8289';
      ctx.fillRect(x,y+5,2,2);
    }
  }
  for(const x of [70,323,670,895]) {
    for(const y of [h*.09,h*.73,h*.9]) {
      ctx.strokeStyle = '#66717a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x,y,38,53);
      ctx.fillStyle = '#404952';
      ctx.fillRect(x+6,y+7,15,4);
      ctx.fillStyle = '#e19c23';
      ctx.fillRect(x+6,y+38,25,7);
    }
  }
  for (const x of [0,512,1024]) {
    ctx.save();
    ctx.translate(x,h*.47);
    ctx.rotate(-Math.PI/2);
    ctx.font = upper?'bold 100px Arial':'bold 144px Arial';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1c2736';
    ctx.fillText(name,0,44);
    ctx.fillStyle = '#cc262a';
    ctx.fillRect(-h*.29,-49,147,98);
    ctx.fillStyle = '#ffcb39';
    ctx.fillRect(-h*.29,-24,147,49);
    ctx.restore();
  }
  ctx.fillStyle = '#262e33';
  ctx.fillRect(0,h-82,1024,82);
  ctx.fillStyle = '#a8afb4';
  ctx.fillRect(0,h-64,1024,5);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
