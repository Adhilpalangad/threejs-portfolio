import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function Scene7FuturePortal({ active, progress }) {
  const groupRef = useRef();
  
  // Refs for portal rings
  const ring1 = useRef();
  const ring2 = useRef();
  const coreRef = useRef();

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Rotate portal rings
    if (ring1.current) ring1.current.rotation.z += delta * 1.0;
    if (ring2.current) ring2.current.rotation.z -= delta * 1.5;

    // Pulse core
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.4;
      const coreScale = 0.5 + Math.sin(t * 5) * 0.05 + progress * 0.2;
      coreRef.current.scale.setScalar(coreScale);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      {/* circular summit platform */}
      <mesh position={[0, -0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.5, 3.0, 0.6, 12]} />
        <meshStandardMaterial color="#1a0f2e" roughness={0.8} flatShading />
      </mesh>

      {/* Pathway to portal */}
      <mesh position={[0, 0.01, 1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.8, 3.0]} />
        <meshStandardMaterial color="#2c1a4d" roughness={0.7} />
      </mesh>

      {/* Celestial Gateway Portal (Z = -1.8) */}
      <group position={[0, 1.3, -1.5]}>
        {/* Outer Ring 1 */}
        <mesh ref={ring1} castShadow>
          <torusGeometry args={[0.9, 0.08, 8, 32]} />
          <meshStandardMaterial color="#ab47bc" emissive="#ab47bc" emissiveIntensity={2.0} roughness={0.2} />
        </mesh>
        
        {/* Inner Ring 2 */}
        <mesh ref={ring2} castShadow rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[0.7, 0.05, 6, 24]} />
          <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={2.5} roughness={0.2} />
        </mesh>

        {/* Portal Core (Glowing Orb) */}
        <mesh ref={coreRef}>
          <sphereGeometry args={[0.48, 16, 16]} />
          <meshStandardMaterial 
            color="#d500f9" 
            emissive="#d500f9" 
            emissiveIntensity={3.0 + progress * 2} 
            transparent 
            opacity={0.9} 
          />
        </mesh>

        {/* Stand columns */}
        <mesh position={[-1.1, -0.8, 0]} rotation={[0, 0, -0.1]} castShadow>
          <boxGeometry args={[0.15, 1.4, 0.15]} />
          <meshStandardMaterial color="#21103b" metalness={0.7} />
        </mesh>
        <mesh position={[1.1, -0.8, 0]} rotation={[0, 0, 0.1]} castShadow>
          <boxGeometry args={[0.15, 1.4, 0.15]} />
          <meshStandardMaterial color="#21103b" metalness={0.7} />
        </mesh>

        {/* Portal Light Glow */}
        {active && (
          <pointLight color="#d500f9" intensity={2.0 + progress * 3.0} distance={8} position={[0, 0, 0.5]} />
        )}
      </group>

      {/* Previous Worlds Floating Miniature Tokens */}
      {/* 1. Campfire (Scene 1) */}
      <group position={[-1.6, 0.4, 1.5]}>
        <mesh castShadow>
          <coneGeometry args={[0.1, 0.15, 4]} />
          <meshStandardMaterial color="#ff3d00" emissive="#ff3d00" emissiveIntensity={1.0} />
        </mesh>
        <pointLight color="#ff3d00" intensity={0.4} distance={1.5} />
      </group>
      
      {/* 2. Forest Tree (Scene 2) */}
      <group position={[-1.8, 0.5, 0.2]}>
        <mesh castShadow position={[0, 0.1, 0]}>
          <dodecahedronGeometry args={[0.12]} />
          <meshStandardMaterial color="#00e676" emissive="#00e676" emissiveIntensity={1.0} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.02, 0.03, 0.2, 4]} />
          <meshStandardMaterial color="#3e2723" />
        </mesh>
      </group>

      {/* 3. Gear (Scene 3) */}
      <group position={[-1.5, 0.6, -1.0]} rotation={[Math.PI / 4, Math.PI / 4, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.12, 0.12, 0.04, 6]} />
          <meshStandardMaterial color="#ffb74d" emissive="#ffb74d" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {/* 4. Crystal Tower (Scene 4) */}
      <group position={[1.5, 0.6, -1.0]}>
        <mesh castShadow>
          <boxGeometry args={[0.12, 0.6, 0.12]} />
          <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1.0} transparent opacity={0.7} />
        </mesh>
      </group>

      {/* 5. Bar Graph (Scene 5) */}
      <group position={[1.8, 0.5, 0.2]}>
        <mesh position={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.06, 0.2, 0.06]} />
          <meshStandardMaterial color="#e040fb" emissive="#e040fb" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0.1, 0.1, 0]} castShadow>
          <boxGeometry args={[0.06, 0.4, 0.06]} />
          <meshStandardMaterial color="#e040fb" emissive="#e040fb" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {/* 6. Mountain Crystal (Scene 6) */}
      <group position={[1.6, 0.4, 1.5]}>
        <mesh castShadow>
          <octahedronGeometry args={[0.08]} />
          <meshStandardMaterial color="#69f0ae" emissive="#69f0ae" emissiveIntensity={1.0} />
        </mesh>
      </group>

      {/* Stars particles floating above the summit */}
      {Array.from({ length: 15 }).map((_, i) => {
        const px = Math.sin(i * 1.8) * 2.2;
        const py = 1.0 + Math.abs(Math.cos(i * 1.5)) * 1.5;
        const pz = -2.0 + Math.sin(i * 0.8) * 2.0;
        const size = 0.015 + Math.random() * 0.02;

        return (
          <mesh key={i} position={[px, py, pz]}>
            <sphereGeometry args={[size, 4, 4]} />
            <meshBasicMaterial color="#e040fb" transparent opacity={0.7} />
          </mesh>
        );
      })}
    </group>
  );
}
