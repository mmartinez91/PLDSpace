import grid from '../data/kourouSurface.json' with { type: 'json' };
import { latitude } from './guianaMap.js';

// WGS84 lengths of one arcsecond at the reference latitude.
const lat = latitude*Math.PI/180;
const d = 1-0.00669437999*Math.sin(lat)**2;
const step = 6378137*Math.PI/(180*3600);
const east = step*Math.cos(lat)/Math.sqrt(d);
const south = step*(1-0.00669437999)/d**1.5;
export const referenceHeight = grid[10][10]/100;

export function surfaceHeight(x,z) {
  const u = 10+x/east, v = 10+z/south;
  const i = Math.floor(u), j = Math.floor(v);
  if (i<0 || j<0 || i>=20 || j>=20) throw new RangeError('Outside Kourou DSM');
  const row = k => grid[k][i]*(1-(u-i)) + grid[k][i+1]*(u-i);
  return (row(j)*(1-(v-j))+row(j+1)*(v-j))/100;
}

// Retain the nominal flat apron and road, blending into the measured surface.
export function terrainOffset(x,z) {
  const apron = Math.max(Math.abs(x)-47,Math.abs(z)-29);
  const road = Math.max(Math.abs(x)-11,Math.abs(z-42)-55);
  const t = Math.max(0,Math.min(1,Math.min(apron,road)/22));
  if (t===0) return 0;
  return (surfaceHeight(x,z)-referenceHeight)*t*t*(3-2*t);
}
