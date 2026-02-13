export const missionData = {
  vehicleSpecs: {
    height: "12.5 m",
    diameter: "0.7 m",
    mass: "2550 kg",
    payload: "100 kg"
  },
  countdown: [
    { time: "-02:30:00", event: "Helium tank pressurization" },
    { time: "-00:45:00", event: "Propellant loading" },
    { time: "-00:10:00", event: "Payload power on" },
    { time: "-00:00:02", event: "Engine ignition" }
  ],
  ascent: {
    liftoff: { time: 0, alt: 0, label: "Lift-off" },
    meco: { time: 122, alt: 51, label: "MECO (Main Engine Cut-Off)" },
    pitch: { time: 127, alt: 58, label: "Begin of alignment pitch maneuver" }
  },
  space: {
    microgravity: { 
      start: { time: 145, alt: 80, label: "Begin of Microgravity" },
      end: { time: 396, alt: 80, label: "End of Microgravity" },
      quality: "< 10^-4 g"
    },
    apogee: { time: 270, alt: 153, label: "Apogee" }
  },
  recovery: {
    parachutes: { 
      main: { time: 526, alt: 3, label: "Main parachutes open" }
    },
    splashdown: { time: 750, label: "Splashdown" },
    recovery: { time: "00:30:00", label: "Recovery ships reach MIURA 1" }
  }
};
