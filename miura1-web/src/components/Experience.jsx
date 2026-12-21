import { lazy, Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Vector3 } from 'three';
import SuborbitalCinema from './SuborbitalCinema';
import { sinkingPose } from '../utils/sinking';
import { impactAge, stillAge } from '../utils/splash';
import Splashdown from './Splashdown';
import { nightLighting } from '../utils/nightLighting';
import Rocket from './Rocket';
import LocalTrajectory from './LocalTrajectory';
import { mapPosition, MAP_SCALE } from '../utils/regionalMap';
import LaunchTower from './LaunchTower';
import Arenosillo from './World/Arenosillo';
import { datumOffset, deckHeight } from '../utils/arenosillo';
import Earth from './World/Earth';
import { useMission } from '../utils/useMission';
import LaunchSite from './World/LaunchSite';
import SmokeParticles, { ExhaustTrail } from './Particles';
import Parachute from './Parachute';
import { missionStore, isGeographic } from '../utils/missionStore';
import { sampleFlight } from '../utils/flightModel';
import { cameraPose } from '../utils/vehiclePose';
import { surfacePosition, LAUNCH_SITE } from '../utils/geography';

const RegionalMap = lazy(() => import('./World/RegionalMap'));

export default function Experience() {
  const selectedView = useMission(s => s.view);
  const rocket = useRef(), ground = useRef();
  const local = useRef(), map = useRef(), controls = useRef();
  const ambient = useRef(), key = useRef(), warm = useRef();
  const impact = useRef(0);
  const lastView = useRef('');
  const invalidate = useThree(state => state.invalidate);
  const direction = useMemo(() => new Vector3(...surfacePosition(LAUNCH_SITE.lat, LAUNCH_SITE.lon)).normalize(), []);
  useEffect(() => {
    const unsubscribe = missionStore.subscribe(invalidate);
    missionStore.setReady(true);
    return () => { unsubscribe(); missionStore.setReady(false); };
  }, [invalidate]);
  const wasPlaying = useRef(false);
  useFrame((_, delta) => {
    const playing = missionStore.getSnapshot().playing;
    if (playing && wasPlaying.current) missionStore.tick(delta);
    const {time,view,sinkingPlaying} = missionStore.getSnapshot();
    const animate = (playing || impact.current>0) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    impact.current = impactAge(time,impact.current,delta,animate);
    if (playing && impact.current>0 && animate && !isGeographic(view)) missionStore.toggleSinking();
    if (sinkingPlaying && impact.current>=stillAge) missionStore.tickSinking(delta);
    if ((impact.current>0 && impact.current<stillAge) || sinkingPlaying) invalidate();
    wasPlaying.current = playing;
    if (playing) invalidate();
  }, -2);
  useFrame(({ camera, size }) => {
    const { time, view, inspect, sinking } = missionStore.getSnapshot();
    const flight = sampleFlight(time);
    const geographic = isGeographic(view);
    const lighting = nightLighting(flight);
    ambient.current.intensity = geographic ? .8 : lighting.ambient;
    key.current.intensity = geographic ? 2.5 : lighting.key;
    warm.current.intensity = geographic ? 1.8 : lighting.warm;
    local.current.visible = !geographic;
    map.current.visible = geographic;
    controls.current.enabled = geographic;
    const pose = sinkingPose(sinking);
    rocket.current.position.set(pose.drift, flight.y+pose.heave, 0);
    rocket.current.rotation.set(0, flight.yaw, flight.tilt+pose.pitch);
    const offset = datumOffset(flight.downrangeM);
    ground.current.position.set(-flight.track[0], deckHeight-offset, -flight.track[2]);
    const cameraKey = view + ':' + inspect;
    const vehicleTarget = geographic && inspect && new Vector3(...mapPosition(flight.lat, flight.lon, flight.y + offset + 9 * flight.parachute));
    if (lastView.current !== cameraKey) {
      camera.near = geographic ? (inspect ? 0.000001 : 0.01) : 0.5;
      camera.far = geographic ? 1000 : 100000;
      camera.updateProjectionMatrix();
      if (geographic) {
        const regional = view === 'regional';
        // Both geographic views orbit the launch site, never the map bounds' centre.
        const target = direction.clone().multiplyScalar(regional ? 100.7 : 100);
        camera.up.set(0, 1, 0);
        camera.position.copy(target).addScaledVector(direction, size.width < 760 ? 22 : 18);
        if (regional) {
          const east = new Vector3().crossVectors(new Vector3(0, 1, 0), direction).normalize().negate();
          const north = new Vector3().crossVectors(direction, east).normalize().negate();
          camera.up.copy(direction);
          camera.position.copy(target).addScaledVector(east, 2.8).addScaledVector(north, 2.4).addScaledVector(direction, 0.85);
        }
        controls.current.target.copy(target);
        controls.current.minDistance = 1.8;
        controls.current.maxDistance = regional ? 7 : 48;
        if (inspect) {
          target.copy(vehicleTarget);
          const up = vehicleTarget.clone().normalize();
          const side = new Vector3().crossVectors(new Vector3(0, 1, 0), up).normalize();
          camera.up.copy(up);
          camera.position.copy(target).addScaledVector(side, 70 * MAP_SCALE).addScaledVector(up, 15 * MAP_SCALE);
          controls.current.target.copy(target);
          controls.current.minDistance = 18 * MAP_SCALE;
        }
        camera.lookAt(target);
        controls.current.update();
      }
      lastView.current = cameraKey;
    }
    if (geographic && inspect) {
      camera.position.add(vehicleTarget.clone().sub(controls.current.target));
      controls.current.target.copy(vehicleTarget);
      camera.lookAt(vehicleTarget);
    }
    if (geographic && camera.position.length() < 100 + 2 * MAP_SCALE) {
      camera.position.setLength(100 + 2 * MAP_SCALE);
      camera.lookAt(controls.current.target);
    }
    if (!geographic) {
      camera.up.set(0, 1, 0);
      const pose = cameraPose(flight, size.width < 760, view === 'wide');
      camera.position.set(...pose.position);
      camera.lookAt(...pose.target);
    }
  }, -1.5);
  return <>
    <color attach="background" args={['#040b13']} />
    <ambientLight ref={ambient} intensity={0.8} color="#9ab6db" />
    <directionalLight ref={key} position={[30, 60, 40]} intensity={2.5} color="#d7e6ff" />
    <directionalLight ref={warm} position={[-20, 8, -20]} intensity={1.8} color="#ff884a" />
    <group ref={local}>
      <group ref={ground}><Arenosillo /><LaunchSite /><LaunchTower position={[-1.38, -0.24, 0]} /><SmokeParticles /></group>
      <Rocket ref={rocket} />
      <ExhaustTrail />
      <group visible={selectedView !== 'cine'}><LocalTrajectory /></group>
      <Parachute />
      <Earth impact={impact} />
      <Splashdown elapsed={impact} />
    </group>
    <group ref={map} visible={false}><Suspense fallback={null}>{isGeographic(selectedView) && <RegionalMap />}</Suspense></group>
    {selectedView === 'cine' && <SuborbitalCinema rocket={rocket} />}
    <OrbitControls ref={controls} enablePan={false} enableDamping={false} />
  </>;
}


