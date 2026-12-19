// Reference point for ELM-Diamant, not a surveyed position of the launch table.
export const latitude = 5+14/60;
export const longitude = -(52+45/60+8/3600);
export const localTile = [5791,7953];
export const regionalTile = [361,496];
export const districtTile = [1447,1987];
export const closeTile = [5790,7952];

export function tilePosition(lat,lon,level) {
  const size = 2**level;
  return [
    size*(180+lon)/360,
    size*(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2,
  ];
}

// The ground plane has east along +X and south along +Z.
export function localCrop(metres) {
  const [col,row] = tilePosition(latitude,longitude,14);
  const resolution = 2*Math.PI*6378137*Math.cos(latitude*Math.PI/180)/(256*2**14);
  const span = metres/resolution;
  return [(col-localTile[0])*256-span/2,(row-localTile[1])*256-span/2,span,span];
}
