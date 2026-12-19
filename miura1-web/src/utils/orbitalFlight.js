// Escenario didáctico en el plano orbital. Unidades km, s.
const radius = 6371;
const target = 500;
const circular = Math.sqrt(398600.44 / (radius + target));
export const period = 2 * Math.PI * (radius + target) / circular;
export const end = 720;
export const chapters = [
  [0, 'Despegue', 'Cinco TEPREL-C elevan el vehículo desde Kourou.'],
  [153, 'Separación', 'Tras el corte de los motores, la primera etapa se aleja por inercia.'],
  [158, 'Encendido', 'El TEPREL-C Vacuum acelera la segunda etapa.'],
  [188, 'Cofia', 'Las dos mitades se abren y dejan expuesta la carga útil.'],
  [540, 'Inserción', 'Corte del motor. La velocidad es tangente a la órbita circular de 500 km.'],
  [570, 'Carga útil', 'El satélite se libera y continúa en vuelo libre.'],
];

export function ramp(x) {
  const u = Math.max(0, Math.min(1, x));
  return u*u*(3-2*u);
}

// Hermite altitude and its exact derivative, with prescribed radial speeds.
const knots = [[0,0,0], [60,10,.39], [150,80,1.22], [300,290,1.45], [450,469,.69], [540,target,0]];
function motion(t) {
  if (t >= 540) return { altitude: target, radial: 0, tangent: circular };
  const i = knots.findIndex(([time]) => time > t);
  const [a,h,v] = knots[i-1];
  const [b,k,w] = knots[i];
  const d = b-a, u = (t-a)/d;
  const c = 3*(k-h)-d*(2*v+w), e = 2*(h-k)+d*(v+w);
  const altitude = h + u*(d*v + u*(c + e*u));
  const radial = v + u*(2*c + 3*e*u)/d;
  const tangent = 1.65*ramp((t-12)/138) + (circular-1.65)*ramp((t-158)/382);
  return { altitude, radial, tangent };
}

// Integrate angular velocity once so scrubbing never depends on frame history.
const angles = [0];
for (let i=0; i<end; i++) {
  const { altitude, tangent } = motion(i+.5);
  angles.push(angles[i] + tangent/(radius+altitude));
}

export function sample(seconds) {
  const t = Number.isFinite(seconds) ? Math.min(end, Math.max(0, seconds)) : 0;
  const { altitude, radial, tangent } = motion(t);
  const i = Math.floor(t);
  return {
    t, altitude, radial, speed: Math.hypot(radial,tangent),
    angle: angles[i]+(t-i)*((angles[i+1] ?? angles[i])-angles[i]),
    tilt: Math.atan2(tangent,radial),
    booster: t<150, vacuum: t>=158 && t<540,
    gap: Math.max(0,t-153)*1.45 + .22*Math.max(0,t-158)**2,
    shell: Math.max(0,t-188)*.95,
    release: Math.max(0,t-570)*.32,
    chapter: chapters.findLastIndex(([time]) => t>=time),
  };
}
