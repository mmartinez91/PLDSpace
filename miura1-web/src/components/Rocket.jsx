import { forwardRef } from 'react';
import { useLoader } from '@react-three/fiber';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader';
import { Center } from '@react-three/drei';
import RocketFlame from './RocketFlame';

const Rocket = forwardRef((props, ref) => {
    const geometry = useLoader(STLLoader, '/Miura-1_v53.stl');

    // Debug logging
    if (geometry) {
        console.log("Rocket Geometry Loaded", geometry);
        geometry.computeBoundingBox();
        console.log("Bounds:", geometry.boundingBox);
    }

    return (
        <group ref={ref} {...props} dispose={null}>
            <Center bottom>
                <mesh
                    geometry={geometry}
                    rotation={[-Math.PI / 2, 0, 0]}
                    scale={[0.5, 0.5, 0.5]}
                >
                    <meshStandardMaterial
                        color="#eeeeee"
                        metalness={0.6}
                        roughness={0.2}
                    />
                </mesh>
            </Center>
            <RocketFlame />
        </group >
    );
});

export default Rocket;
