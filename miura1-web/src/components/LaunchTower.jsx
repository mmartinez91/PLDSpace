import { forwardRef } from 'react';
import { useLoader } from '@react-three/fiber';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader';
import { Center } from '@react-three/drei';

const LaunchTower = forwardRef((props, ref) => {
    const geometry = useLoader(STLLoader, '/Miura-1_Tower.stl');

    return (
        <group ref={ref} {...props} dispose={null}>
            <Center bottom>
                <mesh
                    geometry={geometry}
                    rotation={[-Math.PI / 2, 0, 0]}
                    scale={[0.5, 0.5, 0.5]}
                >
                    <meshStandardMaterial
                        color="#444444"
                        metalness={0.7}
                        roughness={0.5}
                    />
                </mesh>
            </Center>
        </group >
    );
});

export default LaunchTower;
