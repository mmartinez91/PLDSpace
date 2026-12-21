import { flightEvents as events } from '../data/missionData.js';

// Editorial cuts only. Neither the camera mounts nor the timing are telemetry.
const cuts = [
  [events.start, 'follow', 'engine'],
  [events.ignition, 'engine', 'follow'],
  [events.liftoff, 'follow', 'aft'],
  [12, 'aft', 'follow'],
  [27, 'follow', 'engine'],
  [48, 'engine', 'follow'],
  [63, 'aft', 'follow'],
  [81, 'follow', 'aft'],
  [events.cutoff-6, 'engine', 'follow'],
  [events.cutoff+4, 'follow', 'aft'],
  [132, 'aft', 'follow'],
  [events.apogee-16, 'horizon', 'aft'],
  [events.apogee+16, 'aft', 'follow'],
  [events.descent-5, 'brakes', 'follow'],
  [events.descent+14, 'follow', 'aft'],
  [245, 'aft', 'follow'],
  [267, 'follow', 'brakes'],
  [events.recovery-4, 'follow', 'canopy'],
  [events.recovery+6, 'canopy', 'follow'],
  [events.end-8, 'follow', 'aft'],
  [events.end, 'follow', 'waterline'],
];

export const shotNames = {
  waterline: 'Superficie', follow: 'Seguimiento', horizon: 'Apogeo', engine: 'Motor',
  brakes: 'Aerofrenos', aft: 'A bordo · Popa', canopy: 'A bordo · Paracaídas',
};

export function suborbitalShot(time) {
  const [, main, inset] = cuts.findLast(([start]) => time >= start) ?? cuts[0];
  return { main, inset };
}

// Clear the full width of the sea for the final broadside shot on phones.
export const impactShot = time => time >= events.end-8;
