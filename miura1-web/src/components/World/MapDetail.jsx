import { Suspense, useEffect, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { DoubleSide, SRGBColorSpace, Vector3 } from 'three';
import { REGION, createRegionalGeometry, mapPosition } from '../../utils/regionalMap';
import { LAUNCH_SITE } from '../../utils/geography';

const launch = new Vector3(...mapPosition(LAUNCH_SITE.lat, LAUNCH_SITE.lon));
const coast = { west: -8, south: 35.8, east: -5.5, north: 38.3 };
const site = { west: -6.76, south: 37.075, east: -6.716, north: 37.119 };
const close = { west: -6.7405, south: 37.0945, east: -6.7355, north: 37.0995 };

function DetailTile({ file, bounds, order }) {
  const texture = useTexture(import.meta.env.BASE_URL + 'textures/' + file);
  const geometry = useMemo(() => createRegionalGeometry(128, 128, bounds), [bounds]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} renderOrder={order}>
    <meshBasicMaterial map={texture} map-colorSpace={SRGBColorSpace} map-anisotropy={16}
      side={DoubleSide} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-order} polygonOffsetUnits={-order} />
  </mesh>;
}

export default function MapDetail() {
  const [level, setLevel] = useState(0);
  useFrame(({ camera }) => {
    const distance = camera.position.distanceTo(launch);
    const next = distance < 0.012 ? 3 : distance < 0.5 ? 2 : distance < 24 ? 1 : 0;
    if (next !== level) setLevel(next);
  });
  return <>
    <Suspense fallback={null}><DetailTile file="spain-detail.webp" bounds={REGION} order={1} /></Suspense>
    {level >= 1 && <Suspense fallback={null}><DetailTile file="huelva-detail.webp" bounds={coast} order={2} /></Suspense>}
    {level >= 2 && <Suspense fallback={null}><DetailTile file="arenosillo-detail.webp" bounds={site} order={3} /></Suspense>}
    {level >= 3 && <Suspense fallback={null}><DetailTile file="launch-close.webp" bounds={close} order={4} /></Suspense>}
  </>;
}

