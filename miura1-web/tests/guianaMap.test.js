import { test } from 'node:test';
import assert from 'node:assert/strict';
import { closeTile, districtTile, latitude, longitude, localCrop, localTile, regionalTile, tilePosition } from '../src/utils/guianaMap.js';

test('ELM-Diamant is inside every mosaic with north up and east right',()=>{
  for (const [level,[x,y],rows] of [[10,regionalTile,2],[12,districtTile,2],[14,closeTile,3]]) {
    const [u,v] = tilePosition(latitude,longitude,level);
    assert.ok(u>x && u<x+2 && v>y && v<y+rows);
    assert.ok(tilePosition(latitude+.01,longitude,level)[1]<v);
    assert.ok(tilePosition(latitude,longitude+.01,level)[0]>u);
  }
  assert.deepEqual(localTile,[closeTile[0]+1,closeTile[1]+1]);
  const [x,y,w,h] = localCrop(512);
  assert.ok(x>0 && y>0 && x+w<256 && y+h<256);
  assert.ok(w>53 && w<54 && w===h);
});
