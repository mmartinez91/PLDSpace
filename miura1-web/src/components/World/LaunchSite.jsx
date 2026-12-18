// Local, stylized coastal set. No remote map or texture is required to start.
export default function LaunchSite() {
  return <group>
    <mesh position={[35, -1.1, -38]}><boxGeometry args={[115, 2, 150]} /><meshStandardMaterial color="#151e22" roughness={0.95} /></mesh>
    <mesh position={[0, 0, 0]}><cylinderGeometry args={[4.8, 5.5, 0.35, 48]} /><meshStandardMaterial color="#34393c" roughness={0.8} /></mesh>
    <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[4.5, 4.58, 64]} /><meshBasicMaterial color="#ffa567" /></mesh>
    <mesh position={[25, 0.01, -3]}><boxGeometry args={[46, 0.06, 3]} /><meshStandardMaterial color="#313b3f" /></mesh>
    {[-16, -9, 9, 16].map((x, i) => <group key={x} position={[x, 0, -9 - i * 4]}>
      <mesh position={[0, 4, 0]}><cylinderGeometry args={[0.10, 0.14, 8, 8]} /><meshStandardMaterial color="#667078" /></mesh>
      <mesh position={[0, 8, 0]}><boxGeometry args={[0.8, 0.3, 0.4]} /><meshBasicMaterial color="#fff5ce" /></mesh>
    </group>)}
    {[0, 1, 2].map(i => <mesh key={i} position={[14 + i * 6, 1.2, -18]}>
      <boxGeometry args={[4, 2.4, 7]} /><meshStandardMaterial color="#49535a" />
    </mesh>)}
    {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[i * 3, 0.15, -5]}>
      <sphereGeometry args={[0.07, 6, 6]} /><meshBasicMaterial color="#ffb367" toneMapped={false} />
    </mesh>)}
  </group>;
}

