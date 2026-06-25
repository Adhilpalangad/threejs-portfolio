import React, { useState } from 'react';
import * as THREE from 'three';

const TIMELINE_DATA = [
  { year: '2025', role: 'Software Developer', org: 'Freelance & Projects', desc: 'Building responsive React frameworks, ThreeJS systems, and client dashboards.' },
  { year: '2024', role: 'Full Stack Intern', org: 'Tech Solutions Corp', desc: 'Managed SQL schemas, Python scrapers, and Express REST microservices.' },
  { year: '2023', role: 'Computer Science Graduate', org: 'AWH Engineering', desc: 'Focused on algorithms, software architecture, and graphics programming.' },
];

export default function TimelineWall({ active = false, onSelectItem }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);

  const handleItemClick = (item, index) => {
    setSelectedIndex(index);
    if (onSelectItem) onSelectItem(item);
  };

  return (
    <group position={[-2.4, 1.6, -5.8]} rotation={[0, 0, 0]}>
      {/* 1. TIMELINE BOARD BACKGROUND */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.0, 1.4, 0.03]} />
        <meshStandardMaterial color="#14141a" roughness={0.8} />
      </mesh>
      {/* Board frame */}
      <mesh castShadow>
        <boxGeometry args={[2.04, 1.44, 0.05]} />
        <meshStandardMaterial color="#2d1d14" roughness={0.7} />
      </mesh>

      {/* Board Header LED Accent */}
      <mesh position={[0, 0.7, 0.03]}>
        <boxGeometry args={[1.9, 0.015, 0.01]} />
        <meshStandardMaterial 
          color={active ? "#a78bfa" : "#2d2d3a"} 
          emissive={active ? "#a78bfa" : "#2d2d3a"} 
          emissiveIntensity={active ? 1.5 : 0.1} 
        />
      </mesh>

      {/* 2. CHRONOLOGICAL CARDS */}
      <group position={[0, 0, 0.02]}>
        {TIMELINE_DATA.map((item, idx) => {
          const isHovered = hoveredIndex === idx;
          const isSelected = selectedIndex === idx;

          // Spatial layout: step downward and to the right
          const xPos = -0.6 + idx * 0.6;
          const yPos = 0.3 - idx * 0.3;
          
          const zOffset = isHovered || isSelected ? 0.04 : 0;

          return (
            <group 
              key={item.year}
              position={[xPos, yPos, zOffset]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredIndex(idx);
              }}
              onPointerOut={(e) => {
                setHoveredIndex(null);
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleItemClick(item, idx);
              }}
            >
              {/* Timeline Card */}
              <mesh castShadow>
                <boxGeometry args={[0.5, 0.28, 0.02]} />
                <meshStandardMaterial 
                  color={isSelected ? "#818cf8" : (isHovered ? "#2d3748" : "#1a202c")} 
                  roughness={0.7}
                  emissive={isHovered || isSelected ? "#818cf8" : "#000000"}
                  emissiveIntensity={isHovered || isSelected ? 0.3 : 0}
                />
              </mesh>
              
              {/* Pin detailing */}
              <mesh position={[0, 0.12, 0.012]} castShadow>
                <sphereGeometry args={[0.015, 6, 6]} />
                <meshStandardMaterial color="#f87171" roughness={0.4} />
              </mesh>

              {/* Text Plate / Year sticker */}
              <mesh position={[-0.14, 0.04, 0.012]}>
                <planeGeometry args={[0.15, 0.08]} />
                <meshStandardMaterial color="#a78bfa" />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Chronological connecting wire thread */}
      <group position={[-0.6, 0.3, 0.02]}>
        <mesh position={[0.6, -0.3, 0]} rotation={[0, 0, -Math.PI / 6]}>
          <cylinderGeometry args={[0.004, 0.004, 1.2]} />
          <meshBasicMaterial color="#a78bfa" transparent opacity={0.4} />
        </mesh>
      </group>
    </group>
  );
}
