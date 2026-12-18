// Conservative rotated bounding box, including fins: half height 6.25m, half width 0.82m.
export function verticalExtent(tilt) {
  return Math.abs(Math.cos(tilt)) * 6.25 + Math.abs(Math.sin(tilt)) * 0.82;
}
export function bodyCentre(altitudeM, tilt) {
  // The illustrative altitude is the lower envelope clearance above the local sea.
  return Math.max(0, altitudeM) + verticalExtent(tilt);
}
// Yaw about local up that turns the body's lean (+x before yaw) towards the route bearing,
// in the [east, up, south] frame. Rotation order: tilt about z first, then this yaw.
export const trackYaw = bearingDeg => (90 - bearingDeg) * Math.PI / 180;
export function noseOffset(tilt, yaw, halfLength = 6.25) {
  const forward = -Math.sin(tilt) * halfLength;
  return [forward * Math.cos(yaw), Math.cos(tilt) * halfLength, -forward * Math.sin(yaw)];
}
export function cameraPose(flight, mobile = false, wide = false) {
  const distance = wide ? 105 : flight.parachute > 0 ? 60 : mobile ? 34 : 25;
  const targetY = flight.y + (flight.parachute > 0 ? 9 : 0);
  return {
    position: [distance * 0.65, Math.max(4, targetY + (wide ? 45 : 6)), distance],
    target: [mobile ? 0 : -5, targetY, 0],
  };
}

