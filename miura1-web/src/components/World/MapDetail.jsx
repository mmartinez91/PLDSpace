import { Suspense, useEffect, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { DoubleSide, SRGBColorSpace, Vector3 } from 'three';
import { REGION, createRegionalGeometry, mapPosition } from '../../utils/regionalMap';
import { site, gulf, sentinel, elevation, siteHeight } from '../../utils/arenosillo';
import relief from '../../data/cadizRelief.json';
import { LAUNCH_SITE } from '../../utils/geography';

const launch = new Vector3(...mapPosition(LAUNCH_SITE.lat, LAUNCH_SITE.lon));
function heightAt(lat,lon) {
  return Math.max(0,siteHeight(lat,lon) ?? elevation(relief,gulf,lat,lon) ?? 0);
}
const close = { west: -6.7405, south: 37.0945, east: -6.7355, north: 37.0995 };

function DetailTile({ file, bounds, order }) {
  const texture = useTexture(import.meta.env.BASE_URL + 'textures/' + file);
  const geometry = useMemo(() => {
    const n = bounds===gulf ? 240 : bounds===site ? 160 : 128;
    return createRegionalGeometry(n,n,bounds,bounds===REGION ? undefined : heightAt);
  }, [bounds]);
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
    {level >= 1 && <Suspense fallback={null}><DetailTile file="cadiz.webp" bounds={gulf} order={2} /></Suspense>}
    {level >= 1 && <Suspense fallback={null}><DetailTile file="huelva-s2.webp" bounds={sentinel} order={3} /></Suspense>}
    {level >= 2 && <Suspense fallback={null}><DetailTile file="arenosillo-detail.webp" bounds={site} order={4} /></Suspense>}
    {level >= 3 && <Suspense fallback={null}><DetailTile file="launch-close.webp" bounds={close} order={5} /></Suspense>}
  </>;
}

