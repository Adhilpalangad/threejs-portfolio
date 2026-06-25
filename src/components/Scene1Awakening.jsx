import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function Scene1Awakening({ active, progress }) {
  const islandRef = useRef();
  const campfireRef = useRef();
  
  // Array of refs for objects that will rise as scroll progresses
  const risingGroupRef = useRef();

  useFrame((state, delta) => {
    if (!risingGroupRef.current) return;
    
    // progress ranges from 0 to 1 for this specific scene (mapped from scrollState)
    // Scene 1 occupies scrollState.progress 0.0 to 0.14, which translates to this local progress.
    // Let's make items rise and scale up based on progress.
    const children = risingGroupRef.current.children;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      // Delay each child's entry slightly based on index
      const delay = (i / children.length) * 0.4;
      const t = Math.max(0, Math.min(1, (progress - delay) / (1 - delay - 0.2)));
      
      // Target Y is set in the child's userData, scale is lerped
      const targetY = child.userData.baseY || 0;
      child.position.y = THREE.MathUtils.lerp(-4, targetY, t);
      child.scale.setScalar(THREE.MathUtils.lerp(0.001, child.userData.baseScale || 1, t));
    }

    // Spin campfire flames/particles slightly
    if (campfireRef.current) {
      campfireRef.current.rotation.y += delta * 0.5;
    }
  });

  return (
    <group ref={islandRef} position={[0, -0.5, 0]}>
      {/* Dark Void Ambient Light just for this scene */}
      {active && (
        <directionalLight 
          color="#9575cd" 
          intensity={0.4} 
          position={[-2, 4, 3]} 
          castShadow 
        />
      )}

      {/* RISING ELEMENTS */}
      <group ref={risingGroupRef}>
        {/* Main Floating Island Center */}
        <mesh position={[0, -0.2, 0]} castShadow receiveShadow userData={{ baseY: -0.2, baseScale: 1 }}>
          <cylinderGeometry args={[2.5, 3.2, 0.4, 8]} />
          <meshStandardMaterial color="#121214" roughness={0.9} flatShading />
        </mesh>

        {/* Outer rocky columns */}
        <mesh position={[-1.8, -0.4, 1.2]} castShadow receiveShadow userData={{ baseY: -0.4, baseScale: 0.8 }}>
          <boxGeometry args={[0.6, 0.8, 0.6]} />
          <meshStandardMaterial color="#1a1a1c" roughness={0.9} flatShading />
        </mesh>

        <mesh position={[1.9, -0.5, -1.0]} castShadow receiveShadow userData={{ baseY: -0.5, baseScale: 0.9 }}>
          <boxGeometry args={[0.7, 1.0, 0.7]} />
          <meshStandardMaterial color="#1a1a1c" roughness={0.9} flatShading />
        </mesh>

        <mesh position={[-1.2, -0.6, -1.9]} castShadow receiveShadow userData={{ baseY: -0.6, baseScale: 0.7 }}>
          <boxGeometry args={[0.5, 1.2, 0.5]} />
          <meshStandardMaterial color="#131315" roughness={0.9} flatShading />
        </mesh>

        {/* A tiny pedestal for the lantern */}
        <mesh position={[0, 0.1, 0.4]} castShadow userData={{ baseY: 0.1, baseScale: 0.5 }}>
          <cylinderGeometry args={[0.2, 0.25, 0.3, 6]} />
          <meshStandardMaterial color="#212124" roughness={0.8} />
        </mesh>

        {/* Campfire / lantern stand with particles */}
        <group ref={campfireRef} position={[0, 0.3, 0.4]} userData={{ baseY: 0.3, baseScale: 1 }}>
          {/* Logs */}
          <mesh rotation={[0, 0, Math.PI / 4]} castShadow>
            <cylinderGeometry args={[0.03, 0.03, 0.3, 4]} />
            <meshStandardMaterial color="#3e2723" />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, Math.PI / 4]} castShadow>
            <cylinderGeometry args={[0.03, 0.03, 0.3, 4]} />
            <meshStandardMaterial color="#3e2723" />
          </mesh>

          {/* Ember glow (point light source) */}
          <pointLight color="#ffe082" intensity={active ? progress * 1.5 : 0} distance={4} />

          {/* Little floating ash particles */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i / 12) * Math.PI * 2;
            const radius = 0.1 + Math.random() * 0.15;
            const px = Math.cos(angle) * radius;
            const pz = Math.sin(angle) * radius;
            const py = Math.random() * 0.4;
            
            return (
              <mesh key={i} position={[px, py, pz]}>
                <sphereGeometry args={[0.015 + Math.random() * 0.01, 4, 4]} />
                <meshBasicMaterial color="#ffe082" transparent opacity={0.6} />
              </mesh>
            );
          })}
        </group>

        {/* Floating background details (little meteoroids) */}
        {Array.from({ length: 6 }).map((_, i) => {
          const x = Math.sin(i * 1.5) * 3.5;
          const y = 1.0 + Math.cos(i * 0.9) * 0.6;
          const z = Math.cos(i * 1.5) * 3.5;
          const size = 0.1 + Math.random() * 0.15;
          
          return (
            <mesh 
              key={i} 
              position={[x, y, z]} 
              userData={{ baseY: y, baseScale: 1 }}
              castShadow
            >
              <dodecahedronGeometry args={[size]} />
              <meshStandardMaterial color="#1a1a1c" roughness={0.9} flatShading />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
