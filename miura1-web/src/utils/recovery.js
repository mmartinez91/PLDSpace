import { ramp } from './orbitalEvents.js';
import { sample } from './orbitalFlight.js';

// Storyboard, not a reconstruction of a measured MIURA 5 trajectory.
export const recoveryChapters = [
  [153,'Separación','La primera etapa se aleja y sigue ascendiendo por inercia.'],
  [275,'Apogeo','La etapa comienza a caer y cambia de orientación.'],
  [390,'Reentrada','La atmósfera frena la etapa. El resplandor es ilustrativo.'],
  [490,'Paracaídas','Tres aperturas sucesivas reducen el descenso.'],
  [610,'Amerizaje','La etapa toca el Atlántico y queda a flote.'],
  [627,'Recuperación','El remolcador se aproxima. La operación marítima se muestra acelerada.'],
];
const separation = sample(153);
const frames = [
  [153,separation.altitude,separation.radial],[275,158,0],[390,87,-1.2],
  [450,20,-.77],[490,4,-.14],[505,2.6,-.064],[530,1.3,-.041],
  [550,.6,-.01],[610,0,-.01],
];

function altitudeAt(t) {
  if (t>=610) return { altitude:0, radial:0 };
  const i = frames.findIndex(([time])=>time>t);
  const [a,h,v] = frames[i-1], [b,k,w] = frames[i];
  const d = b-a, u = (t-a)/d;
  const c = 3*(k-h)-d*(2*v+w), e = 2*(h-k)+d*(v+w);
  return {altitude:h+u*(d*v+u*(c+u*e)),radial:v+u*(2*c+3*u*e)/d};
}

export function recoveryAt(seconds) {
  const t = Math.max(153,sample(seconds).t);
  const {altitude,radial} = altitudeAt(t);
  const wet = Math.max(0,t-610);
  const floating = ramp(wet/14);
  const lift = ramp((t-667)/15);
  const settle = ramp((t-699)/12);
  const transfer = ramp((t-682)/17);
  const swing = Math.sin(t*.57)*.075*(1-ramp((t-530)/80));
  const tilt = separation.tilt*(1-ramp((t-165)/208)) +
    (.23*Math.sin((t-165)*.083)+.06)*ramp((t-165)/35)*(1-ramp((t-395)/90)) +
    swing*ramp((t-470)/30);
  const level = ramp((t-531)/18);
  const pitch = tilt*(1-level) + level*(Math.PI/2+.026*Math.sin(wet*1.6)*(1-lift));
  const bob = .18*Math.sin(wet*1.6)*ramp(wet/4);
  const height = altitude*1000 + (1+10*Math.cos(pitch))*(1-floating) -
    1.14*Math.sin(Math.min(1,wet/3)*Math.PI) + floating*(.16+bob) + lift*(6-3.1*settle);
  const canopies = [[490,499],[499,531],[531,610]].map(([start,stop])=>
    ramp((t-start)/4)*(1-ramp((t-stop)/(stop===610?6:3))));
  const chapter = recoveryChapters.findLastIndex(([start])=>start<=t);
  let [title,description] = recoveryChapters[chapter].slice(1);
  if (chapter===3) {
    title = t<499?'Piloto':t<531?'Estabilización':'Paracaídas principal';
    description = t<499?'Se extiende el primer paracaídas.':t<531?
      'La segunda vela estabiliza el descenso.':'La vela principal se infla y frena la caída.';
  }
  if (t>=657) description = 'El equipo asegura la etapa con eslingas. Tiempo acelerado.';
  if (t>=667) description = 'La grúa eleva la etapa y la desplaza hacia cubierta.';
  if (t>=711) [title,description] = ['En cubierta','El remolcador transporta la etapa para su inspección.'];
  return {
    t, altitude, radial, pitch, height, bob, wet, lift, transfer, settle,
    chapter,title,description,canopies,
    heat:ramp((t-390)/38)*(1-ramp((t-428)/46)),
    angle:separation.angle+.065*(1-(1-Math.min(1,(t-153)/350))**2),
    approach:ramp((t-627)/30), sling:ramp((t-657)/10)*(1-ramp((t-711)/6)),
  };
}
