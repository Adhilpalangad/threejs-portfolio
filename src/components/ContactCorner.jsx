import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function ContactCorner({ active = false, onSelectLaptop }) {
  const socialGroupRef = useRef();

  useFrame((state) => {
    if (!socialGroupRef.current) return;
    const t = state.clock.getElapsedTime();

    // Rotate and float the icons above the laptop
    socialGroupRef.current.rotation.y = t * 0.4;
    socialGroupRef.current.position.y = 1.05 + Math.sin(t * 2) * 0.03;
  });

  return (
    <group position={[3.5, 0, 3.5]} rotation={[0, -Math.PI / 4, 0]}>
      {/* 1. CORNER TABLE */}
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 0.76, 0.6]} />
        <meshStandardMaterial color="#1a120c" roughness={0.5} />
      </mesh>
      {/* Table rim */}
      <mesh position={[0, 0.77, 0]} castShadow>
        <boxGeometry args={[1.04, 0.02, 0.64]} />
        <meshStandardMaterial color="#2d1b14" roughness={0.4} />
      </mesh>

      {/* 2. OPEN LAPTOP */}
      <group position={[0, 0.78, 0]} rotation={[0, Math.PI / 12, 0]}>
        {/* Keyboard base */}
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.012, 0.2]} />
          <meshStandardMaterial color="#2d3748" metalness={0.7} />
        </mesh>
        
        {/* Opened Screen Lid (pivoted at back Z=-0.1) */}
        <group position={[0, 0.006, -0.1]} rotation={[-Math.PI / 3.2, 0, 0]}>
          <mesh castShadow position={[0, 0.1, 0]}>
            <boxGeometry args={[0.3, 0.2, 0.01]} />
            <meshStandardMaterial color="#2d3748" metalness={0.7} />
          </mesh>
          {/* Glowing display */}
          <mesh position={[0, 0.1, 0.006]} onClick={onSelectLaptop}>
            <planeGeometry args={[0.28, 0.18]} />
            <meshStandardMaterial 
              color="#a78bfa" 
              emissive="#a78bfa" 
              emissiveIntensity={active ? 2.5 : 0.6} 
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {/* 3. RESUME PAPER CLIP */}
      <group position={[0.3, 0.78, 0.1]} rotation={[0, -Math.PI / 8, 0]}>
        {/* Sheet of paper */}
        <mesh castShadow>
          <boxGeometry args={[0.16, 0.002, 0.22]} />
          <meshStandardMaterial color="#fffef0" roughness={0.8} />
        </mesh>
        {/* Glowing metal clip */}
        <mesh position={[0, 0.005, -0.1]} castShadow>
          <boxGeometry args={[0.04, 0.01, 0.02]} />
          <meshStandardMaterial color="#ffd700" metalness={0.9} />
        </mesh>
      </group>

      {/* 4. FLOATING 3D SOCIAL ICONS ANCHOR */}
      <group ref={socialGroupRef} position={[0, 1.1, 0]}>
        {/* Floating Github Box */}
        <mesh position={[-0.22, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 0.08, 0.08]} />
          <meshStandardMaterial color="#1a202c" roughness={0.3} metalness={0.8} />
        </mesh>
        {/* Floating LinkedIn Box */}
        <mesh position={[0.22, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 0.08, 0.08]} />
          <meshStandardMaterial color="#0077b5" roughness={0.3} />
        </mesh>
        {/* Center glowing orb */}
        <mesh>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshBasicMaterial color="#a78bfa" />
        </mesh>
      </group>
    </group>
  );
}
