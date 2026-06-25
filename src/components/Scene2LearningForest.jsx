import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundCtrl } from '../utils/SoundController';

const TREE_DATA = [
  { name: 'HTML', color: '#ff6d00', pos: [-1.4, 0, 2.0], crystalColor: '#ffb300' },
  { name: 'CSS', color: '#0288d1', pos: [1.3, 0, 1.2], crystalColor: '#29b6f6' },
  { name: 'JavaScript', color: '#ffd600', pos: [-1.5, 0, 0.2], crystalColor: '#ffeb3b' },
  { name: 'React', color: '#00e5ff', pos: [1.4, 0, -0.6], crystalColor: '#80deea' },
  { name: 'Node.js', color: '#00e676', pos: [-1.3, 0, -1.5], crystalColor: '#a5d6a7' },
  { name: 'MongoDB', color: '#4caf50', pos: [1.2, 0, -2.2], crystalColor: '#81c784' },
  { name: 'Git', color: '#f4511e', pos: [-1.2, 0, -3.2], crystalColor: '#ffab91' },
];

export default function Scene2LearningForest({ active, progress, onCollectSkill }) {
  const groupRef = useRef();
  const crystalsGroupRef = useRef();

  // Track collected states locally to prevent double plays
  const collectedRefs = useRef(TREE_DATA.map(() => false));
  const crystalRefs = useRef([]);

  useFrame((state, delta) => {
    if (!crystalsGroupRef.current || !active) return;

    const t = state.clock.getElapsedTime();
    const crystals = crystalRefs.current;

    // Check collection of crystals based on progress
    TREE_DATA.forEach((tree, idx) => {
      const crystalMesh = crystals[idx];
      if (!crystalMesh) return;

      // Rotate crystal
      crystalMesh.rotation.y += delta * 2;
      
      // Calculate tree scroll activation point
      // Scene 2 is active, progress goes 0 to 1
      const activationProgress = (idx + 1) / (TREE_DATA.length + 1);

      if (progress >= activationProgress && !collectedRefs.current[idx]) {
        // Collect!
        collectedRefs.current[idx] = true;
        soundCtrl.playChime();
        if (onCollectSkill) {
          onCollectSkill(tree.name);
        }
      }

      // If collected, animate crystal flying up and fading out
      if (collectedRefs.current[idx]) {
        // Move towards the explorer (who is walking down the center [0, 0, z])
        // The explorer's relative z in this scene is roughly mapped from progress:
        // starts at 3.0 and walks to -3.0
        const expZ = THREE.MathUtils.lerp(3.0, -3.0, progress);
        
        crystalMesh.position.x = THREE.MathUtils.lerp(crystalMesh.position.x, 0, 0.1);
        crystalMesh.position.y = THREE.MathUtils.lerp(crystalMesh.position.y, 0.9, 0.1); // height of character chest
        crystalMesh.position.z = THREE.MathUtils.lerp(crystalMesh.position.z, expZ, 0.1);
        
        // Shrink to 0
        const currentScale = crystalMesh.scale.x;
        crystalMesh.scale.setScalar(THREE.MathUtils.lerp(currentScale, 0.001, 0.08));
      } else {
        // Float ambiently
        crystalMesh.position.y = 0.8 + Math.sin(t * 3 + idx) * 0.08;
      }
    });
  });

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      {/* Ground Forest Island */}
      <mesh position={[0, -0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.5, 0.6, 8]} />
        <meshStandardMaterial color="#0b1d12" roughness={0.9} flatShading />
      </mesh>

      {/* Path down the center */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.9, 8]} />
        <meshStandardMaterial color="#1a2d21" roughness={0.8} />
      </mesh>

      {/* Forest ambient lighting (greenish glow) */}
      {active && (
        <>
          <directionalLight color="#a7ffeb" intensity={0.5} position={[2, 4, 1]} castShadow />
          <pointLight color="#00e676" intensity={1.0} distance={5} position={[0, 2, 0]} />
        </>
      )}

      {/* Trees and Foliage */}
      {TREE_DATA.map((tree, idx) => {
        const isCollected = collectedRefs.current[idx];
        const foliageEmissive = tree.color;
        const emissiveInt = isCollected ? 1.5 : 0.4;

        return (
          <group key={idx} position={tree.pos}>
            {/* Trunk */}
            <mesh position={[0, 0.4, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.1, 0.8, 6]} />
              <meshStandardMaterial color="#3e2723" roughness={0.9} />
            </mesh>
            
            {/* Foliage (Low-poly) */}
            <mesh position={[0, 0.9, 0]} castShadow>
              <dodecahedronGeometry args={[0.38]} />
              <meshStandardMaterial 
                color={tree.color} 
                roughness={0.6}
                emissive={foliageEmissive}
                emissiveIntensity={emissiveInt}
              />
            </mesh>

            {/* Micro glows around active trees */}
            <pointLight 
              color={tree.color} 
              intensity={isCollected ? 0.8 : 0.2} 
              distance={2.5} 
              position={[0, 0.9, 0]} 
            />
          </group>
        );
      })}

      {/* Floating Crystals to collect */}
      <group ref={crystalsGroupRef}>
        {TREE_DATA.map((tree, idx) => {
          const crystalPos = [tree.pos[0] * 0.5, 0.8, tree.pos[2]]; // slightly closer to the path
          return (
            <mesh
              key={idx}
              ref={(el) => (crystalRefs.current[idx] = el)}
              position={crystalPos}
              castShadow
            >
              <octahedronGeometry args={[0.12]} />
              <meshStandardMaterial
                color={tree.crystalColor}
                emissive={tree.crystalColor}
                emissiveIntensity={1.8}
                metalness={0.9}
                roughness={0.1}
              />
            </mesh>
          );
        })}
      </group>

      {/* Decorative environment elements (small glowing mushrooms) */}
      {Array.from({ length: 14 }).map((_, i) => {
        const mx = (i % 2 === 0 ? 1.5 : -1.5) + Math.sin(i) * 0.3;
        const mz = -3.5 + (i * 0.5);
        const my = 0.05;
        const color = i % 3 === 0 ? '#00e5ff' : (i % 3 === 1 ? '#e040fb' : '#ffd600');
        
        return (
          <group key={i} position={[mx, my, mz]}>
            <mesh position={[0, 0.05, 0]} castShadow>
              <cylinderGeometry args={[0.01, 0.02, 0.1, 4]} />
              <meshStandardMaterial color="#efebe9" />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <sphereGeometry args={[0.04, 6, 6]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
