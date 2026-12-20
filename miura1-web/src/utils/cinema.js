// Editorial cuts in mission seconds. The second feed always uses the same clock.
const shots = [
  [0,1,'vehicle'], [6,1,'engines'], [14,1,'aft'], [28,1,'vehicle'],
  [64,1,'forward'], [82,1,'aft'], [102,1,'vehicle'], [129,1,'engines'],
  [144,2,'vehicle'], [153,2,'vehicle'], [156,1,'forward'], [160,2,'aft'],
  [169,2,'engines'], [181,2,'vehicle'], [194,2,'forward'], [208,2,'track'],
  [242,1,'vehicle'], [274,1,'aft'], [296,2,'engines'], [327,2,'track'],
  [362,2,'aft'], [390,1,'vehicle'], [438,1,'aft'], [460,2,'track'],
  [485,1,'vehicle'], [512,2,'engines'], [527,1,'vehicle'], [539,2,'track'],
  [549,1,'vehicle'], [564,2,'vehicle'], [575,2,'forward'], [581,2,'vehicle'],
  [605,1,'vehicle'], [631,2,'track'], [647,1,'vehicle'], [678,1,'aft'],
  [684,1,'vehicle'],
];

export function cinemaShot(t) {
  const [start,stage,view] = shots.findLast(([at])=>t>=at);
  return {start,stage,view,dual:t>=153};
}
