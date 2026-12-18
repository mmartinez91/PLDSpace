// Spherical Earth approximation; metres throughout. Survey-grade WGS84 is pending.
export const EARTH_RADIUS_M = 6371000;
export const LAUNCH_SITE = { lat: 37.097, lon: -6.738, status: 'approximate' };
const radians = degrees => degrees * Math.PI / 180;
export function surfacePosition(lat, lon, altitudeM = 0) {
  const latitude = radians(lat), longitude = radians(lon);
  const radius = EARTH_RADIUS_M + altitudeM;
  return [radius * Math.cos(latitude) * Math.cos(longitude),
    radius * Math.sin(latitude), -radius * Math.cos(latitude) * Math.sin(longitude)];
}
export function destination(distanceM, bearingDeg = 225) {
  const latitude = radians(LAUNCH_SITE.lat), longitude = radians(LAUNCH_SITE.lon);
  const arc = distanceM / EARTH_RADIUS_M, bearing = radians(bearingDeg);
  const lat = Math.asin(Math.sin(latitude) * Math.cos(arc) + Math.cos(latitude) * Math.sin(arc) * Math.cos(bearing));
  const lon = longitude + Math.atan2(Math.sin(bearing) * Math.sin(arc) * Math.cos(latitude), Math.cos(arc) - Math.sin(latitude) * Math.sin(lat));
  return { lat: lat * 180 / Math.PI, lon: lon * 180 / Math.PI };
}
// Flat local displacement along a bearing, in the same [east, up, south] frame as toLocal.
export function trackOffset(distanceM, bearingDeg) {
  const bearing = radians(bearingDeg);
  return [distanceM * Math.sin(bearing), 0, -distanceM * Math.cos(bearing)];
}
export function toLocal(position) {
  const origin = surfacePosition(LAUNCH_SITE.lat, LAUNCH_SITE.lon);
  const lat = radians(LAUNCH_SITE.lat), lon = radians(LAUNCH_SITE.lon);
  const d = position.map((value, i) => value - origin[i]);
  const east = [-Math.sin(lon), 0, -Math.cos(lon)];
  const up = [Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)];
  const south = [Math.sin(lat) * Math.cos(lon), -Math.cos(lat), -Math.sin(lat) * Math.sin(lon)];
  return [east, up, south].map(axis => axis.reduce((sum, value, i) => sum + value * d[i], 0));
}

