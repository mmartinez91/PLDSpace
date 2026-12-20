import { RepeatWrapping, SRGBColorSpace, Texture } from 'three';
import { closeTile, districtTile, regionalTile } from '../utils/guianaMap';

async function image(name) {
  const img = new Image();
  img.src = import.meta.env.BASE_URL+'textures/miura5/'+name+'.jpg';
  await img.decode();
  return img;
}

async function mosaic(level,[x,y],rows) {
  const tiles = await Promise.all(Array.from({length:rows*2},(_,i)=>
    image(`sat-${level}-${y+Math.floor(i/2)}-${x+i%2}`)));
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = rows*256;
  const ctx = canvas.getContext('2d');
  tiles.forEach((tile,i)=>ctx.drawImage(tile,(i%2)*256,Math.floor(i/2)*256));
  return {canvas};
}

export async function satelliteMaps() {
  const [world,region,district,local] = await Promise.all([
    image('world-200407'),mosaic(10,regionalTile,2),mosaic(12,districtTile,2),
    image('kourou-20261007').catch(async()=> (await mosaic(14,closeTile,3)).canvas),
  ]);
  const ground = document.createElement('canvas');
  ground.width = ground.height = 256;
  ground.getContext('2d').drawImage(local,256,256,256,256,0,0,256,256);
  const maps = [world,region.canvas,district.canvas,local].map(source=>{
    const texture = new Texture(source);
    texture.flipY = false; // row zero is north in both projections
    texture.colorSpace = SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  });
  maps[0].wrapS = RepeatWrapping;
  return {
    world:maps[0],region:maps[1],district:maps[2],local:maps[3],ground,
    dispose() { maps.forEach(map=>map.dispose()); },
  };
}
