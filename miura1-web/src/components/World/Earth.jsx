export default function Earth() {
  return <group>
    <mesh position={[0, -6371000, 0]}>
      <sphereGeometry args={[6371000, 256, 128]} /><meshBasicMaterial color="#091b29" />
    </mesh>
  </group>;
}

