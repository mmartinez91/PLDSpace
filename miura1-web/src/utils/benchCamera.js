export const benchViews = ['Cine','General','Motor','Tobera','Foso'];
export const burnDuration = 120;

const shots = [
  [0, 'General'], [16, 'Motor'], [34, 'Tobera'], [50, 'Foso'],
  [66, 'General'], [82, 'Motor'], [99, 'Tobera'], [111, 'General'],
];
const frames = {
  General: [7.6, .18, .38, -.42],
  Motor: [3.65, .76, 1.03, .57],
  Tobera: [2.4, -.21, .22, -.53],
  Foso: [4.85, -.6, -.69, .17],
};

export function benchCamera(time, view, aspect, reduced = false) {
  const [start, auto] = shots.findLast(([at])=>time>=at) ?? shots[0];
  const name = view==='Cine' ? (reduced ? 'General' : auto) : view;
  const [distance, focus, lift, angle] = frames[name];
  const phase = reduced ? 0 : Math.sin((time-(view==='Cine'?start:0))*.13);
  const orbit = angle+(name==='Foso'?.12:.33)*phase;
  const radius = distance*(1-.09*phase)*Math.max(1,.83/aspect);
  return {
    name, target:[0,focus,0],
    position:[Math.max(-3.1,Math.min(3.1,Math.sin(orbit)*radius)),focus+lift+.18*phase,Math.cos(orbit)*radius],
  };
}
