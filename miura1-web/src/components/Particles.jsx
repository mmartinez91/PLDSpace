
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScroll } from '@react-three/drei';
import * as THREE from 'three';

const SmokeParticles = ({ count = 200, position = [0, -4, 0] }) => {
    const mesh = useRef();
    const scroll = useScroll();

    const particles = useMemo(() => {
        const temp = [];
        for (let i = 0; i < count; i++) {
            const speed = 0.05 + Math.random() * 0.1;
            const angle = Math.random() * Math.PI * 2;
            const radius = Math.random() * 3;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const y = Math.random() * 2;
            temp.push({
                initialX: x, initialY: y, initialZ: z,
                x, y, z,
                speed,
                angle,
                scale: 1
            });
        }
        return temp;
    }, [count]);

    const dummy = useMemo(() => new THREE.Object3D(), []);

    useFrame((state) => {
        // Trigger Smoke between 0.15 and 0.25 (Launch)
        const isLaunch = scroll.offset > 0.14 && scroll.offset < 0.3;
        const launchTime = (scroll.offset - 0.14) / 0.16; // 0 to 1 during launch

        if (!isLaunch) {
            mesh.current.visible = false;
            return;
        }
        mesh.current.visible = true;

        particles.forEach((particle, i) => {
            // Animate outwards and upwards
            // Reset logic removed, just expand based on launchTime

            // X/Z Expansion (Blast wave)
            let expand = particle.speed * (launchTime * 600); // Expand wider

            particle.x = particle.initialX + (Math.cos(particle.angle) * expand);
            particle.z = particle.initialZ + (Math.sin(particle.angle) * expand);

            // Y Rise (Thermal rise) - KEEP LOW
            // Max rise 5 units
            particle.y = particle.initialY + (launchTime * 5);

            dummy.position.set(
                position[0] + particle.x,
                position[1] + particle.y,
                position[2] + particle.z
            );

            // Grow then fade
            const scale = 1 + (launchTime * 20);
            dummy.scale.set(scale, scale, scale);

            dummy.rotation.set(launchTime, launchTime, launchTime);
            dummy.updateMatrix();

            mesh.current.setMatrixAt(i, dummy.matrix);
        });
        mesh.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh ref={mesh} args={[null, null, count]}>
            <dodecahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial
                color="#888888"
                transparent
                opacity={0.3}
                depthWrite={false}
            />
        </instancedMesh>
    );
};

export default SmokeParticles;

