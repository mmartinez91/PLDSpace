// Local, stylized coastal set. No remote map or texture is required to start.
export default function LaunchSite() {
  return <group>
    <mesh position={[35, -1.01, -38]}><boxGeometry args={[115, 2, 150]} /><meshStandardMaterial color="#151e22" roughness={0.95} /></mesh>
    <mesh position={[0, 0, 0]}><cylinderGeometry args={[4.8, 5.5, 0.35, 48]} /><meshStandardMaterial color="#34393c" roughness={0.8} /></mesh>
    <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[4.5, 4.58, 64]} /><meshBasicMaterial color="#ffa567" /></mesh>
    <mesh position={[0, 0.19, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.75, 1.65, 48]} /><meshStandardMaterial color="#19191d" />
    </mesh>
    {Array.from({ length: 12 }, (_, i) => <group key={i} rotation={[0, i * Math.PI / 6, 0]}>
      <mesh position={[0, 0.2, 3.95]}>
        <boxGeometry args={[0.08, 0.015, 0.65]} /><meshBasicMaterial color="#d1bc88" />
      </mesh>
      <mesh position={[0, 0.28, 4.7]}>
        <cylinderGeometry args={[0.055, 0.08, 0.18, 8]} /><meshBasicMaterial color="#ffa34b" />
      </mesh>
    </group>)}
    {[-1, 1].map(side => <group key={side} position={[side * 7, 0, -6]}>
      <mesh position={[0, 1.7, 0]}>
        <cylinderGeometry args={[0.92, 0.92, 3.4, 24]} />
        <meshStandardMaterial color="#82929d" metalness={0.45} roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.4, 0]} scale={[1, 0.55, 1]}>
        <sphereGeometry args={[0.92, 24, 12]} /><meshStandardMaterial color="#a6b0bd" />
      </mesh>
      {[0.7, 2.8].map(y => <mesh key={y} position={[0, y, 0]}>
        <cylinderGeometry args={[0.94, 0.94, 0.13, 24]} /><meshStandardMaterial color="#cf742f" />
      </mesh>)}
      <mesh position={[-side * 2.9, 0.36, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.12, 0.12, 5.8, 12]} /><meshStandardMaterial color="#9dabb8" />
      </mesh>
      <mesh position={[-side * 5.8, 0.36, 2.4]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 4.8, 12]} /><meshStandardMaterial color="#9dabb8" />
      </mesh>
    </group>)}
    <pointLight position={[-5, 6, 2]} color="#c5e1ff" intensity={90} distance={20} decay={2} />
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

