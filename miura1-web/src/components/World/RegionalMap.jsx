import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line, useTexture, Html } from '@react-three/drei';
import { SRGBColorSpace, DoubleSide, Vector3 } from 'three';
import Rocket from '../Rocket';
import Parachute from '../Parachute';
import MapDetail from './MapDetail';
import { createRegionalGeometry } from '../../utils/regionalMap';
import { sampleFlight } from '../../utils/flightModel';
import { surfacePosition, LAUNCH_SITE, EARTH_RADIUS_M } from '../../utils/geography';
import { missionStore } from '../../utils/missionStore';
import { useMission } from '../../utils/useMission';
import { missionData } from '../../data/missionData';

const SCALE = 100 / EARTH_RADIUS_M;
const toMap = vector => vector.map(value => value * SCALE);
const launch = toMap(surfacePosition(LAUNCH_SITE.lat, LAUNCH_SITE.lon));
const karman = toMap(surfacePosition(LAUNCH_SITE.lat, LAUNCH_SITE.lon, 100000));
export default function RegionalMap() {
  const texture = useTexture(import.meta.env.BASE_URL + 'textures/iberia.jpg');
  const geometry = useMemo(() => createRegionalGeometry(), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const marker = useRef(), earth = useRef(), vehicleFrame = useRef(), rocket = useRef(), label = useRef();
  const { view, inspect } = useMission();
  const paths = useMemo(() => {
    const flight = [], surface = [];
    for (let tick = 0; tick <= missionData.duration * 10; tick++) {
      const state = sampleFlight(tick / 10);
      flight.push(toMap(surfacePosition(state.lat, state.lon, state.y)));
      if (tick % 10 === 0) surface.push(toMap(surfacePosition(state.lat, state.lon, 40)));
    }
    return { flight, surface };
  }, []);
  useFrame(({ camera }) => {
    const state = sampleFlight(missionStore.getSnapshot().time);
    marker.current.position.set(...toMap(state.ecef));
    const regional = missionStore.getSnapshot().view === 'regional';
    marker.current.scale.setScalar(regional ? 0.014 : 0.08);
    const ground = new Vector3(...toMap(surfacePosition(state.lat, state.lon)));
    vehicleFrame.current.position.copy(ground);
    vehicleFrame.current.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), ground.clone().normalize());
    rocket.current.position.set(0, state.y, 0);
    rocket.current.rotation.z = state.tilt;
    rocket.current.visible = !state.finished;
    const distant = camera.position.distanceTo(new Vector3(...toMap(state.ecef))) > 0.03;
    marker.current.visible = distant;
    if (label.current) label.current.style.display = distant ? 'block' : 'none';
  });
  return <group>
    <mesh ref={earth} geometry={geometry}><meshBasicMaterial map={texture} map-colorSpace={SRGBColorSpace} map-anisotropy={8} side={DoubleSide} /></mesh>
    <MapDetail />
    <Line points={paths.flight} color="#ffa05b" lineWidth={inspect ? 1.2 : 2.5} />
    <Line points={paths.surface} color="#69cde3" lineWidth={1} dashed dashSize={0.03} gapSize={0.02} />
    <mesh ref={marker}><sphereGeometry args={[1, 12, 12]} /><meshBasicMaterial color="#fff4da" /></mesh>
    <group position={toMap(sampleFlight(missionStore.getSnapshot().time).ecef)}>
      <Html center><div ref={label} className="map-vehicle-label">↑ MIURA 1</div></Html>
    </group>
    <group ref={vehicleFrame} scale={SCALE}><Rocket ref={rocket} /><Parachute /></group>
    {view === 'regional' && !inspect && <group>
      <Line points={[launch, karman]} color="#8baec8" lineWidth={1} dashed dashSize={0.06} gapSize={0.03} />
      <Html position={karman} occlude={[earth]} center style={{ pointerEvents:'none', color:'#c8d7e5', fontSize:10, whiteSpace:'nowrap' }}>100 km · Kármán</Html>
      <Html position={launch} center style={{ pointerEvents:'none', color:'#c8d7e5', fontSize:10, whiteSpace:'nowrap' }}>El Arenosillo · origen aproximado</Html>
      <Html position={toMap(sampleFlight(missionData.animation.apogee).ecef)} occlude={[earth]} center style={{ pointerEvents:'none', color:'#ffa05b', fontSize:11, whiteSpace:'nowrap', transform:'translateY(-20px)' }}>46 km · apogeo</Html>
    </group>}
  </group>;
}



