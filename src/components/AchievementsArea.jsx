import React, { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const CREDENTIALS = [
  { id: 0, title: 'Three.js & WebGL Certification', org: 'ThreeJS Journey', icon: '🎨', offset: [-0.5, 0.2, 0] },
  { id: 1, title: 'Power BI Data Analytics', org: 'Microsoft', icon: '📊', offset: [0.5, 0.2, 0] },
  { id: 2, title: 'AI & Machine Learning Workshop', org: 'DeepLearning.AI', icon: '🤖', offset: [-0.4, -0.3, 0] },
  { id: 3, title: 'Hackathon Outstanding Award', org: 'IEDC Hack', icon: '🏆', offset: [0.4, -0.3, 0] },
];

export default function AchievementsArea({ active = false, onSelectFrame }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);

  const framesGroupRef = useRef();

  useFrame((state) => {
    if (!framesGroupRef.current) return;
    const t = state.clock.getElapsedTime();

    // Gentle floating bobbing animation for each frame
    framesGroupRef.current.children.forEach((child, idx) => {
      // Bob up and down out of phase
      const bob = Math.sin(t * 1.5 + idx) * 0.025;
      child.position.y = child.userData.baseY + bob;
    });
  });

  const handleFrameClick = (frame, index) => {
    setSelectedIndex(index);
    if (onSelectFrame) onSelectFrame(frame);
  };

  return (
    <group position={[2.4, 1.6, -5.8]}>
      {/* Wall Panel board frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.0, 1.4, 0.03]} />
        <meshStandardMaterial color="#111115" roughness={0.8} />
      </mesh>
      <mesh castShadow>
        <boxGeometry args={[2.04, 1.44, 0.05]} />
        <meshStandardMaterial color="#22222a" roughness={0.7} />
      </mesh>

      {/* Board Header LED Accent */}
      <mesh position={[0, 0.7, 0.03]}>
        <boxGeometry args={[1.9, 0.015, 0.01]} />
        <meshStandardMaterial 
          color={active ? "#fbbf24" : "#2d2d3a"} 
          emissive={active ? "#fbbf24" : "#2d2d3a"} 
          emissiveIntensity={active ? 1.5 : 0.1} 
        />
      </mesh>

      {/* 2. FLOATING CERTIFICATE FRAMES */}
      <group ref={framesGroupRef}>
        {CREDENTIALS.map((frame, idx) => {
          const isHovered = hoveredIndex === idx;
          const isSelected = selectedIndex === idx;

          return (
            <group 
              key={frame.id}
              position={[frame.offset[0], frame.offset[1], 0.03]}
              userData={{ baseY: frame.offset[1] }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredIndex(idx);
              }}
              onPointerOut={(e) => {
                setHoveredIndex(null);
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleFrameClick(frame, idx);
              }}
            >
              {/* Frame outer casing */}
              <mesh castShadow>
                <boxGeometry args={[0.42, 0.28, 0.026]} />
                <meshStandardMaterial 
                  color={isSelected ? "#fbbf24" : (isHovered ? "#2d2d3d" : "#1a1a24")} 
                  roughness={0.5}
                  emissive={isHovered || isSelected ? "#fbbf24" : "#000000"}
                  emissiveIntensity={isHovered || isSelected ? 0.35 : 0}
                />
              </mesh>
              
              {/* Inside screen glow */}
              <mesh position={[0, 0, 0.014]}>
                <planeGeometry args={[0.38, 0.24]} />
                <meshStandardMaterial 
                  color={frame.id % 2 === 0 ? "#818cf8" : "#00e5ff"}
                  emissive={frame.id % 2 === 0 ? "#818cf8" : "#00e5ff"}
                  emissiveIntensity={isHovered || isSelected ? 1.4 : 0.35}
                  transparent
                  opacity={0.8}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}
