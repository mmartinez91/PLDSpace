import { ramp } from '../utils/orbitalEvents';

export default function RecoveryProfile({state}) {
  const {t,height,wet,pitch,transfer,canopies,heat,bob,approach,sling} = state;
  const open = ramp((t-484)/9)*(1-ramp(wet/10));
  const marine = ramp((t-623)/18);
  const size = 38+33*open+24*marine;
  return <svg className="profile-five" aria-label="Perfil de recuperación de la primera etapa"
    viewBox={[-size/2,-size/2-14*open-3*marine,size,size].join(' ')}>
    <defs><linearGradient id="return-hull"><stop stopColor="#829cb2"/><stop offset=".35" stopColor="white"/><stop offset="1" stopColor="#788999"/></linearGradient></defs>
    <g transform={`translate(0 ${height})`}>
      <path d="M-60 0H60V55H-60Z" fill="#115776"/>
      <path d="M-60 0H60" stroke="#90cedb" strokeWidth=".2"/>
      <g transform={`translate(${-70*(1-approach)} ${-bob})`}>
        <path d="M-24 -2H16L14 0H-21Z" fill="#192839"/>
        <path d="M-20 -2V-8H-13V-2Z" fill="#e1eaef"/>
        <path d="M-20 -6H-13" stroke="#132b46"/>
        <path d="M-10 -2V-13H2" stroke="#ff842c" fill="none"/>
        {sling>0 && <path d={`M-6 ${-height+bob}L0 -13L6 ${-height+bob}`} stroke="#ffb24c" strokeWidth=".2" opacity={sling} fill="none"/>}
      </g>
    </g>
    <g transform={`translate(0 ${transfer*.25}) rotate(${pitch*180/Math.PI})`}>
      <rect x="-1" y="-11" width="2" height="22" fill="url(#return-hull)"/>
      <rect x="-1" y="-11" width="2" height="2" fill="#303941"/>
      <text transform="rotate(-90)" textAnchor="middle" y=".26" fontSize=".9" fill="#162435">MIURA 5</text>
      <path d="M-1.6 7L-1 11H1L1.6 7" fill="#ff812f" opacity={heat*.65}/>
    </g>
    {canopies.some(Boolean) && <path d={`M${-7*Math.sin(pitch)} ${7*Math.cos(pitch)}L0 -11L${7*Math.sin(pitch)} ${-7*Math.cos(pitch)}`} stroke="#364658" strokeWidth=".15" fill="none"/>}
    <g>
      {canopies.map((amount,i)=>amount>0 && <g key={i} transform={`translate(0 -11) scale(${amount})`}>
        <path d={`M0 0L-${[2,4.7,10][i]} -${[10,14,20][i]}h${[4,9.4,20][i]}Z`} fill="none" stroke="#364658" strokeWidth=".14"/>
        <g transform={`translate(0 -${[10,14,20][i]}) scale(${[2,4.7,10][i]})`}>
          <path d="M-1 0A1 .7 0 0 1 1 0Z" fill="#526d92"/>
          <path d="M-.35 0A.35 .7 0 0 1 .35 0Z" fill="white"/>
        </g>
      </g>)}
    </g>
    {wet>0 && wet<6 && <ellipse rx={wet*2} ry={wet*.42} opacity={1-wet/6} stroke="white" fill="none"/>}
  </svg>;
}
