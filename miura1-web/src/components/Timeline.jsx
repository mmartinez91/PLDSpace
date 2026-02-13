import { useRef, useEffect } from 'react';
import { scrollStore } from '../utils/scrollStore';

export default function Timeline() {
    const timeRef = useRef();
    const progressRef = useRef();

    useEffect(() => {
        // Subscribe to store updates
        const unsubscribe = scrollStore.subscribe((progress, label) => {
            if (progressRef.current) {
                progressRef.current.style.width = `${progress * 100}%`;
            }
            if (timeRef.current) {
                timeRef.current.innerText = label;
            }
        });
        return unsubscribe;
    }, []);

    return (
        <div className="fixed bottom-0 left-0 right-0 h-16 bg-black/80 border-t border-gray-800 flex flex-col justify-center px-4 backdrop-blur-md z-[99999]">
            {/* Progress Bar Container */}
            <div className="w-full h-2 bg-gray-800 rounded-full mt-8 relative">
                {/* Moving Indicator/Fill */}
                <div
                    ref={progressRef}
                    className="h-full bg-pld-orange rounded-l-full relative"
                    style={{ width: '0%' }}
                >
                    {/* Glowing Tip */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_rgba(255,90,0,0.8)] translate-x-1/2" />

                    {/* Time Label (Moving) */}
                    <div
                        ref={timeRef}
                        className="absolute right-0 bottom-6 translate-x-1/2 text-pld-orange font-mono text-xl font-bold whitespace-nowrap"
                    >
                        T-00:00:00
                    </div>
                </div>
            </div>

            {/* Labels / Ticks */}
            <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1 px-1">
                <span>PRE-LAUNCH</span>
                <span>LIFT-OFF</span>
                <span>MECO</span>
                <span>APOGEE</span>
                <span>RECOVERY</span>
            </div>
        </div>
    );
}
