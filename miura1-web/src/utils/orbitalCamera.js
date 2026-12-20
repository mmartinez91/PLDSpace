import { ramp } from './orbitalFlight.js';

// Track the centre of the joined stack, upper stage, then free payload.
export function framing({ t, gap, release, tilt }, aspect) {
  const follow = ramp((t-155)/12);
  const open = ramp((t-188)/9);
  const free = ramp((t-570)/18);
  const centre = (-4.15-gap/2)*(1-follow) + follow*(6.325-1.5*open);
  const focus = centre*(1-free) + (9.8+release)*free;
  const span = (35.7+gap)*(1-follow) + follow*(14.75-3*open);
  const length = span*(1-free)+9*free;
  const breadth = 5+7*free+11*ramp((t-186)/6)*(1-ramp((t-193)/10));
  const vertical = length*Math.cos(tilt)+breadth*Math.sin(tilt);
  const horizontal = length*Math.sin(tilt)+breadth*Math.cos(tilt);
  const height = Math.max(vertical*1.38,horizontal*1.48/aspect,length*1.12,16,56*(1-ramp(t/16)));
  return { focus, distance:height/(2*Math.tan(16*Math.PI/180)) };
}
