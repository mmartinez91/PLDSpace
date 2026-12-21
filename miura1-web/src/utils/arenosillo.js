import heights from '../data/arenosilloSurface.json' with { type: 'json' };
import { LAUNCH_SITE } from './geography.js';

export const site = { west:-6.76, south:37.075, east:-6.716, north:37.119 };
export const gulf = { west:-8, south:35.8, east:-5.5, north:38.3 };
export const sentinel = { west:-7.15, south:36.99, east:-6.67, north:37.3 };

// North-first geographic node grids. Interpolate between sample centres.
export function elevation(grid, bounds, lat, lon) {
  const x = (lon-bounds.west)/(bounds.east-bounds.west)*(grid[0].length-1);
  const y = (bounds.north-lat)/(bounds.north-bounds.south)*(grid.length-1);
  if(x<0 || y<0 || x>grid[0].length-1 || y>grid.length-1) return null;
  const i = Math.min(Math.floor(x),grid[0].length-2);
  const j = Math.min(Math.floor(y),grid.length-2);
  const row = k => grid[k][i]+(grid[k][i+1]-grid[k][i])*(x-i);
  return row(j)+(row(j+1)-row(j))*(y-j);
}
export const siteHeight = (lat,lon)=>elevation(heights,site,lat,lon);
export const padHeight = Math.round(siteHeight(LAUNCH_SITE.lat,LAUNCH_SITE.lon));
export const deckHeight = padHeight+3.12;

// Keep the local origin on the deck at launch and at sea level offshore.
export function datumOffset(downrange) {
  const u = Math.min(1, Math.max(0,downrange/2000));
  return deckHeight*(1-u*u*(3-2*u));
}
