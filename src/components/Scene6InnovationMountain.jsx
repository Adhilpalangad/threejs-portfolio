import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundCtrl } from '../utils/SoundController';

const CRYSTALS_DATA = [
  { name: 'Problem Solving', color: '#ffb300', pos: [-0.6, 0.4, 2.0], activeTrigger: 0.2 },
  { name: 'Product Thinking', color: '#e040fb', pos: [0.6, 0.9, 0.4], activeTrigger: 0.45 },
  { name: 'Feature Design', color: '#00e5ff', pos: [-0.6, 1.4, -1.2], activeTrigger: 0.7 },
  { name: 'Continuous Improvement', color: '#69f0ae', pos: [0.5, 1.9, -2.8], activeTrigger: 0.9 },
];

export default function Scene6InnovationMountain({ active, progress }) {
  const groupRef = useRef();
  const crystalsRefs = useRef([]);
  const triggeredRefs = useRef(CRYSTALS_DATA.map(() => false));

  useFrame((state, delta) => {
    if (!active) return;
    const t = state.clock.getElapsedTime();

    CRYSTALS_DATA.forEach((cryst, idx) => {
      const mesh = crystalsRefs.current[idx];
      if (!mesh) return;

      // Spin
      mesh.rotation.y += delta * 1.5;
      
      const isTriggered = progress >= cryst.activeTrigger;
      
      if (isTriggered && !triggeredRefs.current[idx]) {
        triggeredRefs.current[idx] = true;
        soundCtrl.playChime();
      }

      // Animate scale and glow based on trigger state
      const targetScale = isTriggered ? 1.0 : 0.4;
      const currentScale = mesh.scale.x;
      mesh.scale.setScalar(THREE.MathUtils.lerp(currentScale, targetScale, 0.1));

      // Emissive light pulse when active
      if (mesh.material) {
        mesh.material.emissiveIntensity = isTriggered 
          ? (2.0 + Math.sin(t * 8) * 0.4) 
          : 0.2;
      }
    });
  });

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      {/* Mountain Climb Sloped base (Low poly wedge/steps) */}
      <group position={[0, -0.3, 0]}>
        {/* Step 1 */}
        <mesh position={[0, 0, 3.0]} castShadow receiveShadow>
          <boxGeometry args={[4.5, 0.6, 2.0]} />
          <meshStandardMaterial color="#1c252c" roughness={0.9} flatShading />
        </mesh>
        
        {/* Step 2 */}
        <mesh position={[0, 0.4, 1.0]} castShadow receiveShadow>
          <boxGeometry args={[4.5, 1.4, 2.0]} />
          <meshStandardMaterial color="#222c35" roughness={0.9} flatShading />
        </mesh>

        {/* Step 3 */}
        <mesh position={[0, 0.9, -1.0]} castShadow receiveShadow>
          <boxGeometry args={[4.5, 2.4, 2.0]} />
          <meshStandardMaterial color="#283540" roughness={0.9} flatShading />
        </mesh>

        {/* Step 4 (Summit edge) */}
        <mesh position={[0, 1.4, -3.0]} castShadow receiveShadow>
          <boxGeometry args={[4.5, 3.4, 2.0]} />
          <meshStandardMaterial color="#303f4f" roughness={0.9} flatShading />
        </mesh>
      </group>

      {/* Mountain ascending pathway center lines */}
      <group position={[0, 0.01, 0]}>
        {/* Ramp 1 */}
        <mesh position={[0, 0.01, 3.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.9, 2.0]} />
          <meshStandardMaterial color="#2c3e50" roughness={0.9} />
        </mesh>
        {/* Ramp 2 */}
        <mesh position={[0, 0.41, 1.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.9, 2.0]} />
          <meshStandardMaterial color="#34495e" roughness={0.9} />
        </mesh>
        {/* Ramp 3 */}
        <mesh position={[0, 0.91, -1.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.9, 2.0]} />
          <meshStandardMaterial color="#3a536b" roughness={0.9} />
        </mesh>
        {/* Ramp 4 */}
        <mesh position={[0, 1.41, -3.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.9, 2.0]} />
          <meshStandardMaterial color="#476582" roughness={0.9} />
        </mesh>
      </group>

      {/* Mountain lighting */}
      {active && (
        <>
          <directionalLight color="#90caf9" intensity={0.6} position={[-2, 6, 1]} castShadow />
          <pointLight color="#64b5f6" intensity={1.0} distance={5} position={[0, 2.5, -1.0]} />
        </>
      )}

      {/* Innovation Crystals along the path */}
      {CRYSTALS_DATA.map((cryst, idx) => {
        const isTriggered = triggeredRefs.current[idx];
        const color = isTriggered ? cryst.color : '#546e7a';
        
        return (
          <group key={idx} position={cryst.pos}>
            <mesh
              ref={(el) => (crystalsRefs.current[idx] = el)}
              castShadow
            >
              <dodecahedronGeometry args={[0.15]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={0.2}
                metalness={0.8}
                roughness={0.1}
              />
            </mesh>

            {/* Glowing crystal pedestal */}
            <mesh position={[0, -0.22, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.1, 0.15, 6]} />
              <meshStandardMaterial color="#37474f" />
            </mesh>

            {/* Micro Glow */}
            <pointLight 
              color={cryst.color} 
              intensity={isTriggered ? 1.0 : 0.05} 
              distance={2.5} 
              position={[0, 0, 0]} 
            />
          </group>
        );
      })}

      {/* Clouds below the mountain peak */}
      {Array.from({ length: 10 }).map((_, i) => {
        const cx = (i % 2 === 0 ? 2.4 : -2.4) + Math.sin(i) * 0.3;
        const cz = -3.8 + (i * 0.8);
        const cy = 0.5 + Math.cos(i) * 0.2;
        const scale = 0.6 + Math.random() * 0.5;

        return (
          <mesh key={i} position={[cx, cy, cz]} castShadow>
            <sphereGeometry args={[scale, 6, 6]} />
            <meshStandardMaterial color="#eceff1" roughness={0.9} flatShading transparent opacity={0.85} />
          </mesh>
        );
      })}
    </group>
  );
}
