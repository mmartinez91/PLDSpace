import { framing } from '../utils/orbitalCamera';
import { ramp } from '../utils/orbitalFlight';

// Lightweight side view when the browser cannot create a WebGL context.
export default function OrbitalProfile({ state }) {
  const { t, tilt, gap, shell, release, booster, vacuum } = state;
  const { focus, distance } = framing(state,1);
  const size = distance*2*Math.tan(16*Math.PI/180);
  const { shoulder, elbow, shellHeight, shellAngle, boosterDrift, boosterRoll, attitude } = state;
  const degrees = 180/Math.PI;
  return <svg className="profile-five" aria-label="Perfil de MIURA 5" viewBox={[-size/2,-size/2,size,size].join(' ')}>
    <defs>
      <linearGradient id="skin">
        <stop stopColor="#829cb2"/><stop offset=".35" stopColor="#fff"/><stop offset="1" stopColor="#61748a"/>
      </linearGradient>
      <linearGradient id="jet" x2="0" y2="1">
        <stop stopColor="white"/><stop offset=".35" stopColor="#ffba58"/><stop offset="1" stopColor="#ff6526" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="vacuum-jet" x2="0" y2="1">
        <stop stopColor="#fff3dc"/><stop offset=".25" stopColor="#c6d6ff" stopOpacity=".5"/>
        <stop offset="1" stopColor="#94b7ff" stopOpacity="0"/>
      </linearGradient>
    </defs>
    {state.altitude<.05 && <g transform={`translate(0 ${22+focus+state.altitude*1000})`}>
      <path d="M-50 5H50V12H-50Z" fill="#946849"/>
      <path d="M-23 5H23M-3 5V0H3V5" fill="#505b65" stroke="#afb7bd" strokeWidth=".5"/>
      <path d="M-17 5L-15 -27L-13 5M-15 -27V-34" stroke="#606e78" fill="none" strokeWidth=".35"/>
      <path d="M10 5V-4H28V5" fill="#bbc6d0" stroke="#ba2b40" strokeWidth=".5"/>
      <g transform={`rotate(${9*ramp(t/2.5)} 2.4 5)`} stroke="#647384" fill="none" strokeWidth=".22">
        <rect x="1.6" y="-34" width="1.6" height="39"/>
        {Array.from({length:13},(_,i)=><path key={i} d={`M1.6 ${5-3*i}l1.6 -3h-1.6l1.6 3`}/>)}
      </g>
    </g>}
    <g transform={`rotate(${tilt*180/Math.PI}) translate(0 ${focus})`} fill="url(#skin)">
      <g transform={`translate(${boosterDrift} ${gap}) rotate(${-boosterRoll*degrees} 0 11)`}>
        <rect x="-1" width="2" height="21.5"/>
        <rect x="-1" width="2" height="2" fill="#192737"/>
        <rect x="-1" y="2" width="2" height=".25" fill="#ef702c"/>
        <text transform="rotate(-90)" textAnchor="middle" x="-11" y=".26" fontSize=".9" fill="#162435">MIURA 5</text>
        {[-.65,0,.65].map(x=><g key={x} transform={`translate(${x} 21.5)`}>
          <path d="M-.12 0H.12L.31 .5H-.31Z" fill="#484347"/>
          {booster && t>0 && <path transform={`translate(0 .5) scale(1 ${ramp(t/.65)*(1-ramp(t-149))})`}
            d="M-.31 0H.31L.76 11H-.76Z" fill="url(#jet)"/>}
        </g>)}

      </g>
      <rect x="-1" y="-8.2" width="2" height="8.2"/>
      <rect x="-1" y="-7.9" width="2" height=".32" fill="#ef702c"/>
      {gap>0 && <path d="M-.3 0H.3L.67 1H-.67Z" fill="#75889a"/>}
      {vacuum && <path transform={`translate(0 1) scale(1 ${ramp((t-158)/1.5)*(1-ramp(t-539))})`} d="M-.67 0H.67L3 10H-3Z" fill="url(#vacuum-jet)"/>}
      <path d="M-.87 -8.2H.87L.48 -8.9H-.48Z" fill="#80909e"/>
      <g transform={`translate(0 ${-9.8-release}) rotate(${-attitude*degrees})`}>
        <rect x="-.58" y="-.9" width="1.16" height="1.8" fill="#e1a84f"/>
        {[-1,1].map(sign=><g key={sign} transform={`scale(${sign} 1) translate(.66 .73) rotate(${-shoulder*degrees})`} fill="#346ba7" stroke="#bad6ff" strokeWidth=".025">
          <rect x=".02" y="-.05" width="1.42" height=".1"/>
          <rect transform={`translate(1.46 .055) rotate(${-elbow*degrees}) translate(0 -.055)`} x=".02" y="-.05" width="1.42" height=".1"/>
        </g>)}
      </g>
      {[-1,1].map(sign=><path key={sign} transform={`scale(${sign} 1) translate(${shell} ${-shellHeight}) rotate(${shellAngle*degrees} 0 -10)`}
        d="M0 -8.2H1.2V-11Q1.2 -12.6 0 -13.7Z"/>)}
    </g>
  </svg>;
}
