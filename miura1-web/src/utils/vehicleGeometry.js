import { BufferGeometry, Float32BufferAttribute, LatheGeometry, Vector2 } from 'three';
import { missionData } from '../data/missionData.js';

const { height, diameter } = missionData.vehicle;
const radius = diameter / 2;

// Metres from the nozzle exit. The profile and fins are illustrative.
export function createHull() {
  const profile = [
    [0, 0.26], [0.29, 0.26], [0.34, 0.34], [radius, 0.52],
    [radius, 1.85], [radius - 0.006, 1.89], [radius - 0.006, 1.94], [radius, 1.97],
    [radius, 10.96], [radius - 0.003, 10.99], [radius, 11.03], [radius, 11.42],
  ];
  for (let i = 1; i <= 24; i++) {
    const t = i / 24;
    profile.push([radius * (1 - t * t), 11.42 + (height - 11.42) * t]);
  }
  const hull = new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), 64);
  // A uniform axial UV scale keeps painted markings independent of ring spacing.
  const { position, uv } = hull.attributes;
  for (let i = 0; i < position.count; i++) uv.setY(i, position.getY(i) / height);
  return hull;
}

export function createFin() {
  const outline = [[0.32, 0.36], [0.79, 0.48], [0.79, 0.99], [0.32, 1.72]];
  const vertices = [];
  for (const z of [-0.025, 0.025]) for (const [x, y] of outline) vertices.push(x, y, z);
  const fin = new BufferGeometry();
  fin.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  fin.setIndex([
    0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7,
    0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5,
    2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7,
  ]);
  const flat = fin.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}
