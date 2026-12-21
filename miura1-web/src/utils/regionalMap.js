import { BufferGeometry, Float32BufferAttribute } from 'three';
import { surfacePosition, EARTH_RADIUS_M } from './geography.js';

export const REGION = { west: -10, east: 5, south: 34, north: 45 };
export const MAP_SCALE = 100 / EARTH_RADIUS_M;
export const mapPosition = (lat, lon, altitudeM = 0) => surfacePosition(lat, lon, altitudeM).map(v => v * MAP_SCALE);

// Geographic WMS image: west/east map to U; south/north map to V.
// Only this spherical patch is allocated, never the rest of the planet.
export function createRegionalGeometry(columns = 128, rows = 96, bounds = REGION, heightAt = () => 0) {
  const positions = [], uv = [], indices = [];
  for (let y = 0; y <= rows; y++) for (let x = 0; x <= columns; x++) {
    const u = x / columns, v = y / rows;
    const lat = bounds.south + v * (bounds.north - bounds.south);
    const lon = bounds.west + u * (bounds.east - bounds.west);
    positions.push(...mapPosition(lat,lon,heightAt(lat,lon)));
    uv.push(u, v);
  }
  for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
    const a = y * (columns + 1) + x, b = a + 1, c = a + columns + 1, d = c + 1;
    indices.push(a, b, c, b, d, c);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
