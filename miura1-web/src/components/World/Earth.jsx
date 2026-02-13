import React, { useRef, useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { getRotationForLocation } from '../../utils/coordinates';

// High-Res Textures (Public Domain / Creative Commons sources)
// High-Res Textures (Stable 2k from Three.js examples)
// Note: For 4k/8k, please download files locally to /public/ folder to avoid 404s.
const EARTH_TEXTURES = {
    map: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg',
    bump: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_normal_2048.jpg',
    specular: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_specular_2048.jpg',
};

const Earth = ({ radius = 1500000, targetLat = 37.1, targetLon = -6.7 }) => {
    const meshRef = useRef();

    // Load Textures
    const [colorMap, bumpMap, specularMap] = useTexture([
        EARTH_TEXTURES.map,
        EARTH_TEXTURES.bump,
        EARTH_TEXTURES.specular
    ]);

    // Calculate Rotation to put Launch Site (Huelva) at top (0, radius, 0)
    // Note: If the rocket is at (0,0,0) and flies +Y, the Earth surface should be at (0,0,0).
    // So the Earth CENTER should be at (0, -radius, 0).
    const rotationQuaternion = useMemo(() => {
        return getRotationForLocation(targetLat, targetLon);
    }, [targetLat, targetLon]);

    return (
        <group position={[0, -radius, 0]}>
            <mesh ref={meshRef} quaternion={rotationQuaternion}>
                <sphereGeometry args={[radius, 128, 128]} />
                <meshPhongMaterial
                    map={colorMap}
                    bumpMap={bumpMap}
                    bumpScale={radius * 0.005} // Exaggerate terrain slightly
                    specularMap={specularMap}
                    specular={new THREE.Color('grey')}
                    shininess={5}
                />
            </mesh>

            {/* Atmosphere Glow (Simplified) */}
            <mesh scale={[1.01, 1.01, 1.01]} position={[0, 0, 0]}>
                <sphereGeometry args={[radius, 64, 64]} />
                <meshBasicMaterial
                    color="#4488ff"
                    transparent
                    opacity={0.1}
                    side={THREE.BackSide}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>
        </group>
    );
};

export default Earth;
