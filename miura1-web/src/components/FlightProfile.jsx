import { useEffect } from 'react';
import { missionData } from '../data/missionData';
import { sampleFlight } from '../utils/flightModel';
import { missionStore } from '../utils/missionStore';
import { useMission } from '../utils/useMission';

const x = f => 40 + 320 * f.downrangeM / missionData.route.downrangeM;
const y = f => 365 - 310 * f.altitudeKm / missionData.apogeeKm;
const route = Array.from({ length: missionData.duration + 1 }, (_, second) => {
  const f = sampleFlight(second);
  return x(f) + ',' + y(f);
}).join(' ');

// The 3D root normally owns the mission clock. Keep it running without Three.js.
export default function FlightProfile() {
  const playing = useMission(s => s.playing);
  const flight = sampleFlight(useMission(s => s.time));
  useEffect(() => {
    missionStore.setReady(true);
    return () => missionStore.setReady(false);
  }, []);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame;
    function advance(now) {
      missionStore.tick((now - last) / 1000);
      last = now;
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  return <svg className="flight-profile" viewBox="0 0 400 410" role="img" aria-label="Trayectoria ilustrativa en 2D">
    <g stroke="#28425a" strokeDasharray="4 6">
      {[55, 132.5, 210, 287.5, 365].map(h => <path key={h} d={`M18 ${h} H382`} />)}
    </g>
    <path d="M18 365H382" stroke="#62a0c9" />
    <g fontSize="13" fill="#b9cddd" fontFamily="monospace">
      <text x="20" y="46">46 km</text>
      <text x="20" y="398">El Arenosillo</text>
      <text x="380" textAnchor="end" y="398">Atlántico</text>
    </g>
    <polyline points={route} fill="none" stroke="#fc995f" strokeWidth="2" />
    <g transform={`translate(${x(flight)} ${y(flight)})`}>
      <circle r="23" fill="#ff954a" opacity=".14" />
      {flight.parachute > 0 && <g transform={`translate(${-16*Math.sin(flight.tilt)} ${-16*Math.cos(flight.tilt)}) scale(${flight.parachute})`}>
        <path d="M-12 -21 Q-10 -31 -6 -29 Q0 -33 6 -29 Q10 -31 12 -21Z" fill="#e1ddce"/>
        <path d="M-12 -21L0 0L12 -21M-5 -21L0 0L5 -21" fill="none" stroke="#b9cddd" strokeWidth=".7"/>
      </g>}
      {flight.finished && <path d="M-19 3Q-15 -6 -10 3T0 3T10 3T20 3" fill="none" stroke="#92d7ed"/>}
      <g transform={`rotate(${-flight.tilt * 180 / Math.PI})`}>
        {flight.engineOn && <path fill="#fa933d" d="M-3 10 L0 21 L3 10Z" />}
        <path fill="#f3f6f7" d="M0 -16 Q4 -12 3 4 L7 11 L-7 11 L-3 4 Q-4 -12 0 -16" />
        <path stroke="#db491b" strokeWidth="2" d="M-3 -5H3 M-3 5H3" />
      </g>
    </g>
  </svg>;
}
