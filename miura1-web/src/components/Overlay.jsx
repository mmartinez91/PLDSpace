import { Scroll, useScroll } from '@react-three/drei';
import { missionData } from '../data/missionData';

const Section = ({ children, className = "" }) => {
    return (
        <section className={`h-screen w-full flex flex-col justify-center p-10 ${className}`}>
            {children}
        </section>
    );
};

export default function Overlay() {
    const scroll = useScroll();

    return (
        <Scroll html>
            <div className="w-screen text-white font-mono">

                {/* SECTION 1: HERO & VEHICLE */}
                <Section className="items-start">
                    <h1 className="text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
                        MIURA 1
                    </h1>
                    <h2 className="text-2xl text-pld-orange mt-2">PAYLOAD MISSION</h2>

                    <div className="mt-10 border-l-2 border-pld-orange pl-4 bg-pld-dark/50 backdrop-blur-sm p-4 rounded max-w-md">
                        <h3 className="text-xl mb-4 border-b border-gray-700 pb-2">BASELINE DATA</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="text-gray-400">LENGTH</div>
                            <div>{missionData.vehicleSpecs.height}</div>

                            <div className="text-gray-400">DIAMETER</div>
                            <div>{missionData.vehicleSpecs.diameter}</div>

                            <div className="text-gray-400">LIFT-OFF MASS</div>
                            <div>{missionData.vehicleSpecs.mass}</div>

                            <div className="text-gray-400">PAYLOAD</div>
                            <div>{missionData.vehicleSpecs.payload}</div>
                        </div>
                    </div>
                </Section>

                {/* SECTION 2: COUNTDOWN */}
                <Section className="items-end text-right">
                    <h2 className="text-4xl font-bold mb-8">COUNTDOWN EVENTS</h2>
                    <div className="space-y-6">
                        {missionData.countdown.map((item, idx) => (
                            <div key={idx} className="flex flex-col items-end group">
                                <span className="text-lg font-bold group-hover:text-pld-orange transition-colors">
                                    {item.event}
                                </span>
                                <span className="text-xs text-gray-500 uppercase tracking-widest">
                                    {item.time}
                                </span>
                            </div>
                        ))}
                    </div>
                </Section>

                {/* SECTION 3: ASCENT */}
                <Section className="items-center justify-start pt-20">
                    <div className="text-center bg-black/30 p-6 rounded-xl backdrop-blur-md border border-gray-800">
                        <h2 className="text-3xl text-pld-orange mb-2">ASCENT PHASE</h2>
                        <div className="text-2xl font-bold mb-4">MECO & ALIGNMENT</div>
                        <div className="text-sm text-gray-400 mt-2">Target Altitude: {missionData.ascent.meco.alt} km</div>
                    </div>
                </Section>

                {/* SECTION 4: MICROGRAVITY */}
                <Section className="items-center text-center">
                    <h2 className="text-5xl font-bold mb-4">MICROGRAVITY</h2>
                    <div className="text-6xl text-pld-orange mb-8">
                        {missionData.space.microgravity.quality}
                    </div>
                    <div className="grid grid-cols-2 gap-8 text-left max-w-2xl mx-auto">
                        <div>
                            <div className="text-gray-500 text-xs">APOGEE</div>
                            <div className="text-2xl">{missionData.space.apogee.alt} km</div>
                        </div>
                        <div>
                            <div className="text-gray-500 text-xs">DURATION</div>
                            <div className="text-2xl">~4 min</div>
                        </div>
                    </div>
                </Section>

                {/* SECTION 5: RECOVERY */}
                <Section className="items-center justify-end pb-20">
                    <div className="text-center">
                        <h2 className="text-4xl font-bold mb-8">RECOVERY</h2>
                        <div className="flex space-x-8">
                            <div className="bg-pld-dark p-6 border-t-4 border-pld-orange">
                                <div className="text-3xl font-bold">SPLASHDOWN</div>
                                <div className="text-sm text-gray-400 mt-2">Gulf of Cádiz</div>
                            </div>
                        </div>
                    </div>
                </Section>

            </div>
        </Scroll>
    );
}
