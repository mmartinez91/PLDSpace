// Cinematic cues only. Offsets are relative to the upper stage, in scene metres.
export function ramp(x) {
  const u = Math.max(0, Math.min(1, x));
  return u*u*(3-2*u);
}

// Ease into constant relative motion without a velocity jump at release.
function drift(elapsed, duration) {
  if (elapsed<=0) return 0;
  if (elapsed>=duration) return elapsed-duration/2;
  const u = elapsed/duration;
  return duration*u*u*u*(1-u/2);
}

export function events(t) {
  const clear = drift(t-154.4,1.2);
  const opening = drift(t-188,.45);
  const shell = .96*opening;
  const release = .32*drift(t-570,.8);
  const turn = ramp((t-572)/7);
  return {
    gap: 1.45*drift(t-153,.45)+.22*Math.max(0,t-158)**2,
    boosterRoll: .022*clear,
    boosterDrift: clear ? -.09*clear : 0,
    shell,
    shellAngle: .24*drift(t-188.35,.8),
    shellHeight: .18*ramp((t-188)/.45)-.082*Math.max(0,opening-1)**2,
    release,
    attitude: .17*turn+.065*Math.sin((t-572)*1.7)*turn*(1-ramp((t-575)/5)),
    shoulder: Math.PI/2*(1-ramp((t-580)/7)),
    elbow: Math.PI*(ramp((t-587)/9)-1),
    panelTurn: 1.28*ramp((t-596)/8),
  };
}

export const replays = [
  [149,'Separación de etapas'],
  [186,'Apertura de la cofia'],
  [568,'Liberación del satélite'],
  [579,'Paneles solares'],
];

export function eventCaption(t) {
  if (t>=604) return ['Vuelo libre','Los dos conjuntos solares quedan extendidos.'];
  if (t>=596) return ['Orientación','Los paneles giran sobre sus ejes.'];
  if (t>=587) return ['Despliegue','Se abren las bisagras exteriores de cada ala.'];
  if (t>=580) return ['Paneles solares','Las dos alas se separan del cuerpo del satélite.'];
  if (t>=572) return ['Estabilización','El satélite se aleja del adaptador con las alas plegadas.'];
  if (t>=570) return ['Carga útil','El satélite se libera del adaptador.'];
  if (t>=197 && t<540) return ['Segunda etapa','El motor de vacío sigue acelerando la carga ya descubierta.'];
  if (t>=150 && t<153) return ['Corte de motores','Finaliza el impulso de los cinco TEPREL-C.'];
  return null;
}
