import { framing } from '../utils/orbitalCamera';
import { ramp } from '../utils/orbitalFlight';

// Lightweight side view when the browser cannot create a WebGL context.
export default function OrbitalProfile({ state }) {
  const { t, tilt, gap, shell, release, booster, vacuum } = state;
  const { focus, distance } = framing(state,1);
  const size = distance*2*Math.tan(16*Math.PI/180);
  const wings = 3*ramp((t-580)/16);
  return <svg className="profile-five" aria-label="Perfil de MIURA 5" viewBox={[-size/2,-size/2,size,size].join(' ')}>
    <defs>
      <linearGradient id="skin">
        <stop stopColor="#829cb2"/><stop offset=".35" stopColor="#fff"/><stop offset="1" stopColor="#61748a"/>
      </linearGradient>
      <linearGradient id="jet" x2="0" y2="1">
        <stop stopColor="white"/><stop offset=".35" stopColor="#ffba58"/><stop offset="1" stopColor="#ff6526" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <g transform={`rotate(${tilt*180/Math.PI}) translate(0 ${focus})`} fill="url(#skin)">
      <g transform={`translate(0 ${gap}) rotate(${-gap*.68} 0 11)`}>
        <rect x="-1" width="2" height="21.5"/>
        <rect x="-1" width="2" height="2" fill="#192737"/>
        <rect x="-1" y="2" width="2" height=".25" fill="#ef702c"/>
        <text transform="rotate(-90)" textAnchor="middle" x="-11" y=".26" fontSize=".9" fill="#162435">MIURA 5</text>
        <rect x="-1" y="21.5" width="2" height=".5" fill="#536374"/>
        {booster && t>0 && <path d="M-1 22H1L0 33Z" fill="url(#jet)"/>}
      </g>
      <rect x="-1" y="-8.2" width="2" height="8.2"/>
      <rect x="-1" y="-7.9" width="2" height=".32" fill="#ef702c"/>
      {gap>0 && <path d="M-.3 0H.3L.67 1H-.67Z" fill="#75889a"/>}
      {vacuum && <path d="M-.67 1H.67L1.3 10H-1.3Z" fill="url(#jet)"/>}
      <g transform={`translate(0 ${-9.8-release})`}>
        <rect x={-wings-.6} y="-.6" width={2*wings+1.2} height="1.2" fill="#346ba7"/>
        <rect x="-.6" y="-.9" width="1.2" height="1.8" fill="#e1a84f"/>
      </g>
      {[-1,1].map(sign=><path key={sign} transform={`scale(${sign} 1) translate(${shell} ${.08*shell**2}) rotate(${shell*7} 0 -10)`}
        d="M0 -8.2H1.2V-11Q1.2 -12.6 0 -13.7Z"/>)}
    </g>
  </svg>;
}
