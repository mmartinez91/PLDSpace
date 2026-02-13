import { forwardRef } from 'react';

const Earth = forwardRef((props, ref) => {
    return (
        <mesh ref={ref} {...props}>
            <sphereGeometry args={[1500000, 128, 128]} />
            <meshStandardMaterial
                color="#1a2b3c" // Deep blue/space color
                emissive="#000000"
                roughness={0.8}
                metalness={0.1}
            />
        </mesh>
    );
});

export default Earth;
