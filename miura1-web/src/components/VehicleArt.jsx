import { useId } from 'react';

// Original, illustrative profiles. The drawing is not a scale comparison.
export default function VehicleArt({ id, part = -1 }) {
  const key = useId().replaceAll(':', '');
  const fill = name => 'url(#' + key + name + ')';
  const single = id === 'miura-1';
  const next = id === 'miura-next';
  const wide = id === 'miura-9';
  const dark = '#142336';
  const band = (x, y, w, h) => <g>
    <rect x={x} y={y} width={w} height={h} fill="#b82326" />
    <rect x={x+w/4} y={y} width={w/2} height={h} fill="#f3b13d" />
    <rect x={x} y={y} width={w} height={h} fill={fill('shadow')} />
  </g>;
  const engine = offset => <g key={offset} transform={`translate(0 ${offset})`}>
    <path d="M25 -3 Q13 -3 0 -7 V7 Q13 3 25 3Z" fill={fill('steel')} stroke="#54647a" />
    <path d="M3 -6V6M7 -5V5M12 -4V4M18 -3V3" stroke="#101c29" />
    <ellipse rx="2" ry="6" fill={part < 0 ? '#fff4cc' : dark} />
  </g>;
  const booster = side => <g key={side} transform={`translate(25 ${side * 32}) scale(.9 .82)`}>
    <path d="M0 -17H360Q406 -15 425 0Q406 15 360 17H0Z" fill={fill('body')} />
    <path d="M27 -17V17M323 -17V17" stroke={dark} strokeWidth="9" />
    {band(295,-17,9,34)}
  </g>;
  return <svg className="vehicle-art" viewBox="0 0 800 580" aria-hidden="true">
    <defs>
      <filter id={key+'blur'} x="-50%" y="-150%" width="200%" height="400%">
        <feGaussianBlur stdDeviation="5"/>
      </filter>
      <linearGradient id={key+'body'} x2="0" y2="1">
        <stop stopColor="#92acbf"/><stop offset=".09" stopColor="#e4ecf1"/><stop offset=".26" stopColor="#fffef5"/>
        <stop offset=".48" stopColor="#cbd3d9"/><stop offset=".72" stopColor="#8495a8"/><stop offset=".94" stopColor="#37485f"/><stop offset="1" stopColor="#7091b4"/>
      </linearGradient>
      <linearGradient id={key+'steel'} x2="0" y2="1">
        <stop stopColor="#172336"/><stop offset=".3" stopColor="#8695a3"/><stop offset=".56" stopColor="#263849"/><stop offset="1" stopColor="#101827"/>
      </linearGradient>
      <linearGradient id={key+'shadow'} x2="0" y2="1">
        <stop stopColor="white" stopOpacity=".16"/><stop offset=".38" stopOpacity="0"/><stop offset="1" stopColor="#000e27" stopOpacity=".68"/>
      </linearGradient>
      <linearGradient id={key+'fire'}>
        <stop stopColor="#ff652e" stopOpacity="0"/><stop offset=".45" stopColor="#ff671f" stopOpacity=".32"/><stop offset=".8" stopColor="#ffad54"/><stop offset="1" stopColor="#fffdeb"/>
      </linearGradient>
      <radialGradient id={key+'halo'}><stop stopColor="#fff0b3"/><stop offset=".33" stopColor="#ff782d" stopOpacity=".58"/><stop offset="1" stopColor="#ff7329" stopOpacity="0"/></radialGradient>
      <pattern id={key+'cells'} width="28" height="22" patternUnits="userSpaceOnUse"><rect width="27" height="21" fill="#284777"/><path d="M14 0V22" stroke="#adc7da" opacity=".45"/></pattern>
    </defs>
    {id === 'lince' ? <g transform="translate(405 300) rotate(24)">
      <ellipse cy="114" rx="176" ry="58" fill={fill('steel')} />
      <path d="M-174 116L-115 -70Q-100 -123 0 -130Q100 -123 115 -70L174 116Q0 198 -174 116" fill={fill('body')}/>
      <ellipse cy="-104" rx="87" ry="28" fill={fill('steel')}/>
      <ellipse cy="-110" rx="63" ry="20" fill="#0c1a2a" stroke="#c6d6d8" strokeWidth="6"/>
      <path d="M-122 -42Q0 -2 122 -42L138 8Q0 56 -138 8Z" fill="#13243a"/>
      {[-85,-30,30,85].map(x=><rect key={x} x={x-16} y={-13-Math.abs(x)*.1} width="32" height="29" rx="9" fill="#376585" stroke="#829dad" strokeWidth="3"/>)}
      <text y="95" textAnchor="middle" fill={dark} fontSize="27" fontWeight="bold" letterSpacing="7">LINCE</text>
      <path d="M-170 108Q0 180 170 108" stroke="#ed8c46" strokeWidth="9" fill="none"/>
    </g> : id === 'spark' ? <g transform="translate(400 285) rotate(-30)">
      <rect x="-330" y="-62" width="660" height="124" fill={fill('cells')} stroke="#8097ab" strokeWidth="6"/>
      <rect x="-78" y="-94" width="156" height="188" fill={fill('steel')} stroke="#99adbc" strokeWidth="5"/>
      <rect x="-61" y="-78" width="122" height="156" fill="#c78942" stroke="#ffd28d" strokeWidth="3"/>
      <circle r="50" fill={dark} stroke="#e0e6ea" strokeWidth="6"/><circle r="34" fill="#2b5677"/>
      <path d="M-65 -84L-155 -178M65 -84L155 -178M0 94V161" stroke="#d8e6e9" strokeWidth="4"/>
    </g> : <g transform="translate(181 486) rotate(-39)">
      {part < 0 && <g>
        <ellipse cx="-18" rx="153" ry="98" fill={fill('halo')}/>
        <path filter={fill('blur')} d="M0 -16L-280 -31L-250 28L0 16Z" fill={fill('fire')}/>
        {(single ? [0] : [-1,0,1]).map(n=><path key={n} d={`M0 ${n*12-6}L-160 ${n*21}L0 ${n*12+6}Z`} fill={fill('fire')}/>)}
        <path d="M0 -10L-142 0L0 10Z" fill={fill('fire')}/>
      </g>}
      <g transform={`scale(1 ${wide ? 1.48 : 1})`}>
        <g opacity={part < 1 ? 1 : .35}>
          {(single ? [0] : [-12,12,0]).map(engine)}
          <rect x="20" y="-19" width="362" height="38" fill={fill('body')}/>
          <rect x="20" y="-19" width="27" height="38" fill={fill('steel')}/>
          {band(56,-19,10,38)}
          {Array.from({length:11},(_,i)=><path key={i} d={`M${71+i*30} -19v38`} stroke="#273344" strokeWidth=".8" opacity=".32"/>)}
          <path d="M45 10H351M45 -15H354" stroke="#405262" strokeWidth="2"/>
          <path d="M58 12H351" stroke="#c3ccce" strokeWidth="1"/>
          <text x="192" y="4" textAnchor="middle" fontSize="15" fontWeight="bold" fill="#122033" letterSpacing="5">{single?'MIURA 1':wide?'MIURA 9':next?'MIURA NEXT':'MIURA 5'}</text>
          {!single && <rect x="336" y="-19" width="35" height="38" fill={fill('steel')}/>}
          {!single && band(324,-19,9,38)}
          {single && <path d="M44 -18V-43L108 -18M44 18V43L108 18" fill="#c6d2e0" stroke="#ffba58" strokeWidth="3"/>}
        </g>
        <g opacity={part < 0 || part === 1 ? 1 : .35}>
          <rect x="371" y="-19" width="112" height="38" fill={fill('body')}/>
          <path d="M383 -19V19M431 -19V19M470 -19V19" stroke="#657283" opacity=".62"/>
          {band(454,-19,9,38)}
        </g>
        <g opacity={part < 0 || part === 2 ? 1 : .35}>
          {single ? <path d="M483 -19H560 Q598 -19 631 0 Q598 19 560 19H483Z" fill={fill('body')}/> : <>
          <path d="M483 -19L500 -26H555Q594 -26 631 0Q594 26 555 26H500L483 19Z" fill={fill('body')}/>
          <path d="M502 -26V26M555 -26V26" stroke="#718195" opacity=".68"/></>}
          <text x="537" y="2" fontSize="8" textAnchor="middle" fontWeight="bold" fill={dark}>PLD SPACE</text>
        </g>
        {next && [-1,1].map(booster)}
      </g>
    </g>}
  </svg>;
}
