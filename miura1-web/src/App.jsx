import { Canvas } from '@react-three/fiber';
import Experience from './components/Experience';
import Timeline from './components/Timeline';

function App() {
  return (
    <div className="h-screen w-screen bg-black relative">
      <Canvas
        camera={{
          fov: 45,
          near: 0.1,
          far: 2000000,
          position: [0, 0, 10]
        }}
      >
        <Experience />
      </Canvas>
      <Timeline />
    </div>
  );
}

export default App;
