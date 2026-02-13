import { useRef, Suspense, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { ScrollControls, useScroll, Stars, Html, OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Rocket from './Rocket';
import LaunchTower from './LaunchTower';
import Earth from './World/Earth';
import Overlay from './Overlay';
import SmokeParticles from './Particles';
import { scrollStore } from '../utils/scrollStore';

// Register GSAP plugin
gsap.registerPlugin(useGSAP);

const DebugPanel = ({ rocketRef }) => {
    const [info, setInfo] = useState("Initializing...");
    const { camera } = useThree();

    useFrame(() => {
        if (!rocketRef.current) {
            setInfo("Rocket Ref: NULL");
            return;
        }

        const rPos = rocketRef.current.position;
        const cPos = camera.position;
        setInfo(`
            Rocket: [${rPos.x.toFixed(2)}, ${rPos.y.toFixed(2)}, ${rPos.z.toFixed(2)}]
            Camera: [${cPos.x.toFixed(2)}, ${cPos.y.toFixed(2)}, ${cPos.z.toFixed(2)}]
            Scroll: ${window.scrollY}
        `);
    });

    return (
        <Html position={[0, 0, 0]} style={{ pointerEvents: 'none' }}>
            <div className="fixed top-20 left-4 bg-black/80 text-green-500 font-mono p-4 rounded border border-green-500 w-64 text-xs whitespace-pre-wrap z-[100000]">
                {info}
            </div>
        </Html>
    );
};

const SceneContent = () => {
    const scroll = useScroll();
    const rocketRef = useRef();
    const earthRef = useRef();
    const towerRef = useRef();
    const { camera } = useThree();

    // VISUAL DEBUGGERS REMOVED


    useFrame(() => {
        // Current scroll progress (0 to 1)
        const progress = scroll.offset;

        // --- TIMELINE UDPATE (VIA STORE) ---
        // --- TIMELINE UDPATE (VIA STORE) ---
        // Launch happens at scroll = 0.15 (Phase 2 Start)
        // User requested T-00:33:10 as start? Or Launch AT -33:10? Assuming T-0 is launch.
        // Let's set Start of page (0.0) to -33:10 (-1990s).
        // And Launch (0.15) to 0s.

        let seconds = 0;
        const LAUNCH_OFFSET = 0.15;

        if (progress < LAUNCH_OFFSET) {
            // Count down from -1990 to 0
            const p = progress / LAUNCH_OFFSET;
            seconds = -1990 * (1 - p);
        } else {
            // Flight time (0 to ~800s)
            const p = (progress - LAUNCH_OFFSET) / (1 - LAUNCH_OFFSET);
            seconds = p * 800; // 800 seconds flight time
        }

        const sign = seconds < 0 ? "-" : "+";
        const absSeconds = Math.abs(seconds);
        const h = Math.floor(absSeconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((absSeconds % 3600) / 60).toString().padStart(2, '0');
        const s = Math.floor(absSeconds % 60).toString().padStart(2, '0');

        const timeLabel = `T${sign}${h}:${m}:${s}`;

        // Broadcast update
        scrollStore.update(progress, timeLabel);


        // --- FLIGHT ANIMATION ---
        // Global Flight Constants
        const BASE_Y = -4;
        const MAX_ALTITUDE = 12000;
        const DOWNRANGE_DIST = 4000;

        if (rocketRef.current) {

            // PHASE 1: PRE-LAUNCH (0% - 15%)
            if (scroll.offset < 0.15) {
                rocketRef.current.position.set(0, BASE_Y, 0);
                rocketRef.current.rotation.set(0, 0, 0);
            }

            // PHASE 2: POWERED ASCENT (15% - 45%)
            // Go from BASE_Y to MAX_ALTITUDE * 0.8
            else if (scroll.offset < 0.45) {
                const p = (scroll.offset - 0.15) / 0.30; // Normalized 0-1

                // Parabolic Ascent (Fast start, slows down) or Linear? Linear is safer for scroll.
                rocketRef.current.position.y = BASE_Y + (p * p * MAX_ALTITUDE * 0.8);
                rocketRef.current.position.x = 0; // Vertical rise first
                rocketRef.current.position.z = 0;

                // Tilt slightly near end
                rocketRef.current.rotation.z = -p * (Math.PI / 6);
                rocketRef.current.rotation.x = 0;
            }

            // PHASE 3: COAST / APOGEE (45% - 70%)
            // Reach MAX_ALTITUDE, Pitch over, Move Downrange
            else if (scroll.offset < 0.70) {
                const p = (scroll.offset - 0.45) / 0.25; // Normalized 0-1

                // Altitude: 80% to 100% then starts dropping slightly
                // Sine wave for arc?
                // Simple: Linear rise to max then flat.
                const relativeY = 0.8 + (p * 0.2);
                rocketRef.current.position.y = BASE_Y + (relativeY * MAX_ALTITUDE);

                // Downrange: Move from 0 to 50% distance
                rocketRef.current.position.x = p * (DOWNRANGE_DIST * 0.5);
                rocketRef.current.position.z = p * (DOWNRANGE_DIST * 0.2); // Slight Z

                // Rotation: Pitch flat
                rocketRef.current.rotation.z = -(Math.PI / 6) - (p * (Math.PI / 3)); // -30 to -90
            }

            // PHASE 4: RE-ENTRY / DESCENT (70% - 100%)
            // Fall from MAX_ALTITUDE to 0
            else {
                const p = (scroll.offset - 0.70) / 0.30;

                // Altitude: Drop from Max to 0
                rocketRef.current.position.y = BASE_Y + (MAX_ALTITUDE * (1 - p));

                // Downrange: 50% to 100%
                rocketRef.current.position.x = (DOWNRANGE_DIST * 0.5) + (p * DOWNRANGE_DIST * 0.5);
                rocketRef.current.position.z = (DOWNRANGE_DIST * 0.2) + (p * DOWNRANGE_DIST * 0.2);

                // Rotation: Nose down dive
                // Rotate from -90 (flat) to -180 (nose down)
                rocketRef.current.rotation.z = -(Math.PI / 2) - (p * (Math.PI / 2));
            }
        }

        // --- CAMERA LOGIC ---
        // Camera must follow Rocket Y loosely
        const targetX = rocketRef.current ? rocketRef.current.position.x : 0;
        const targetY = rocketRef.current ? rocketRef.current.position.y : BASE_Y;
        const targetZ = rocketRef.current ? rocketRef.current.position.z : 0;

        if (scroll.offset < 0.15) {
            // Pad View
            camera.position.set(0, 50, 400); // 0.5 Scale Pad View
            camera.lookAt(0, 60, 0);
        }
        else {
            // Flight View
            // Camera Height: Follow rocket but lag slightly? No, direct follow for stability.
            // Offset: Z=1600 (User liked this distance).

            // As we go higher, pull back even more?
            const heightFactor = Math.min(targetY / 2000, 1); // 0 at ground, 1 at 2000+
            const camDist = 400 + (heightFactor * 1200); // 400 -> 1600

            camera.position.set(
                targetX + 200, // Offset X
                targetY + 100, // Offset Y (Above)
                targetZ + camDist // Offset Z
            );

            camera.lookAt(targetX, targetY, targetZ);
        }
    });

    return (
        <>
            <ambientLight intensity={1} />
            <directionalLight position={[100, 100, 50]} intensity={2} />

            <DebugPanel rocketRef={rocketRef} />

            {/* Launch Pad (Static Base) */}
            <Suspense fallback={<mesh position={[0, -4, 0]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="red" /></mesh>}>
                <LaunchTower ref={towerRef} position={[0, -4, 0]} />
                <Rocket ref={rocketRef} position={[0, -4, 0]} />
            </Suspense>

            {/* World: Earth positioned with Launch Site (Huelva) at (0,0,0) */}
            <Earth radius={1500000} targetLat={37.0969} targetLon={-6.7380} />

            <group position={[0, -5, 0]}>
                <SmokeParticles count={100} />
            </group>

            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
            <Overlay />
        </>
    );
};

export default function Experience() {
    return (
        <ScrollControls pages={5} damping={0.3}>
            <SceneContent />
        </ScrollControls>
    );
}
