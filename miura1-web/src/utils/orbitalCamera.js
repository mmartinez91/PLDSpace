import { ramp } from './orbitalEvents.js';

// Track the centre of the joined stack, upper stage, then free payload.
export function framing({ t, gap, release, tilt }, aspect) {
  const follow = ramp((t-155)/12);
  const open = ramp((t-188)/9);
  const free = ramp((t-570)/18);
  const centre = (-4.15-gap/2)*(1-follow) + follow*(6.325-1.5*open);
  const centreFocus = centre*(1-free) + (9.8+release)*free;
  const span = (35.7+gap)*(1-follow) + follow*(14.75-3*open);
  const length = span*(1-free)+9*free;
  const breadth = 5+7*free+11*ramp((t-186)/6)*(1-ramp((t-193)/10));
  const vertical = length*Math.cos(tilt)+breadth*Math.sin(tilt);
  const horizontal = length*Math.sin(tilt)+breadth*Math.cos(tilt);
  const height = Math.max(vertical*1.38,horizontal*1.48/aspect,length*1.12,16,56*(1-ramp(t/16)));
  // Move in before each event and let the discarded hardware leave the frame.
  const staging = ramp((t-144)/8)*(1-ramp((t-158)/8));
  const fairing = ramp((t-181)/6)*(1-ramp((t-193)/8));
  const payload = ramp((t-560)/10);
  const close = staging+fairing+payload;
  const focus = centreFocus*(1-close) - staging*gap*.36 + fairing*9.85 +
    payload*(9.8+release*(.45+.55*ramp((t-575)/9)));
  const fit = Math.min(1,aspect);
  const detail = (staging*(9+Math.min(gap,10)*1.25) +
    fairing*(10+8*ramp((t-188)/6)) +
    payload*(6.8+3.6*ramp((t-577)/12)))/fit;
  const distance = (height*(1-close)+detail)/(2*Math.tan(16*Math.PI/180));
  return { focus, distance };
}

// Small, time-based dolly arcs avoid accumulating drift when seeking backwards.
export function cameraArc(t) {
  return .34*ramp(t/35)-.54*ramp((t-95)/55)+.42*ramp((t-155)/34)
    -.38*ramp((t-220)/140)+.52*ramp((t-485)/80)-.36*ramp((t-576)/35);
}

export function stageFrame(state,aspect) {
  const {t} = state;
  const separate = ramp((t-151)/14);
  const stack = framing({...state,t:Math.min(t,140),gap:0},aspect);
  return {
    focus:stack.focus*(1-separate)+4.8*separate,
    distance:stack.distance*(1-separate)+37*separate/Math.min(1,aspect),
  };
}
