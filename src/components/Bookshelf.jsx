import React, { useState } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

const SKILLS_DATA = [
  { name: 'React', color: '#181b22', iconKey: 'react', position: [-0.3, 0.45, 0], rot: [0, 0, 0], desc: 'Front-end development, hooks, state design systems, responsive architectures.' },
  { name: 'Node.js', color: '#111812', iconKey: 'node', position: [-0.15, 0.45, 0], rot: [0, 0, -0.05], desc: 'REST APIs, server architecture, Express backend logic.' },
  { name: 'MongoDB', color: '#0e1610', iconKey: 'mongodb', position: [0, 0.45, 0], rot: [0, 0, 0.08], desc: 'Document schemas, clustering, queries optimization.' },
  { name: 'JavaScript', color: '#1c1b12', iconKey: 'javascript', position: [0.15, 0.45, 0], rot: [0, 0, -0.1], desc: 'ES6+ core algorithms, asynchronous structures, performance.' },
  { name: 'Python', color: '#101318', iconKey: 'python', position: [-0.2, -0.15, 0], rot: [0, 0, 0], desc: 'Scripting, backend web microservices, data scraping scripts.' },
  { name: 'Power BI', color: '#ffd600', iconKey: null, position: [0, -0.15, 0], rot: [0, 0, -0.04], desc: 'Business analytics dashboards, DAX queries, SQL data pipelines.' },
  { name: 'Three.js / R3F', color: '#ff007f', iconKey: null, position: [0.2, -0.15, 0], rot: [0, 0, 0.12], desc: '3D WebGL experiences, shader materials, custom rigging, GSAP pathing.' },
];

export default function Bookshelf({ active = false, activeSkill = null, onSelectBook }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [localSelectedIndex, setLocalSelectedIndex] = useState(null);

  // Load the logo textures
  const textures = useTexture({
    react: '/react.png',
    node: '/node.png',
    mongodb: '/mongodb.png',
    javascript: '/javascript.png',
    python: '/python.jpg',
  });

  // Derive selectedIndex from either activeSkill prop or local click state
  const selectedIndex = activeSkill !== null
    ? SKILLS_DATA.findIndex(b => {
        const bn = b.name.toLowerCase();
        const an = activeSkill.toLowerCase();
        return bn.includes(an) || an.includes(bn);
      })
    : localSelectedIndex;

  const handleBookClick = (book, index) => {
    setLocalSelectedIndex(index);
    if (onSelectBook) {
      onSelectBook(book);
    }
  };

  return (
    <group position={[-5.4, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}>
      {/* 1. BOOKSHELF WOOD CASING */}
      {/* Back board */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.2, 1.8, 0.04]} />
        <meshStandardMaterial color="#22150f" roughness={0.7} />
      </mesh>
      {/* Outer frames */}
      <mesh position={[-0.6, 0, 0.15]} castShadow>
        <boxGeometry args={[0.04, 1.8, 0.3]} />
        <meshStandardMaterial color="#2d1b14" roughness={0.6} />
      </mesh>
      <mesh position={[0.6, 0, 0.15]} castShadow>
        <boxGeometry args={[0.04, 1.8, 0.3]} />
        <meshStandardMaterial color="#2d1b14" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.9, 0.15]} castShadow>
        <boxGeometry args={[1.24, 0.04, 0.3]} />
        <meshStandardMaterial color="#2d1b14" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.9, 0.15]} castShadow>
        <boxGeometry args={[1.24, 0.04, 0.3]} />
        <meshStandardMaterial color="#2d1b14" roughness={0.6} />
      </mesh>

      {/* Shelves boards */}
      {/* Middle Shelf */}
      <mesh position={[0, 0.3, 0.14]} castShadow receiveShadow>
        <boxGeometry args={[1.16, 0.03, 0.28]} />
        <meshStandardMaterial color="#2d1b14" roughness={0.6} />
      </mesh>
      {/* Lower Shelf */}
      <mesh position={[0, -0.3, 0.14]} castShadow receiveShadow>
        <boxGeometry args={[1.16, 0.03, 0.28]} />
        <meshStandardMaterial color="#2d1b14" roughness={0.6} />
      </mesh>

      {/* 2. LED SHELF GLOW PIPING */}
      {/* Middle LED strip */}
      <mesh position={[0, 0.315, 0.27]}>
        <boxGeometry args={[1.14, 0.01, 0.01]} />
        <meshStandardMaterial 
          color={active ? "#00ffcc" : "#1f1f2e"} 
          emissive={active ? "#00ffcc" : "#1f1f2e"} 
          emissiveIntensity={active ? 1.5 : 0.1} 
        />
      </mesh>
      {/* Lower LED strip */}
      <mesh position={[0, -0.285, 0.27]}>
        <boxGeometry args={[1.14, 0.01, 0.01]} />
        <meshStandardMaterial 
          color={active ? "#00ffcc" : "#1f1f2e"} 
          emissive={active ? "#00ffcc" : "#1f1f2e"} 
          emissiveIntensity={active ? 1.5 : 0.1} 
        />
      </mesh>

      {/* 3. INDIVIDUAL BOOKS */}
      <group position={[0, 0, 0.12]}>
        {SKILLS_DATA.map((book, idx) => {
          const isHovered = hoveredIndex === idx;
          const isSelected = selectedIndex === idx;
          
          // Animate position on hover/click
          const currentPos = [...book.position];
          if (isHovered) currentPos[2] += 0.04; // pull book outward slightly
          if (isSelected) currentPos[2] += 0.08;

          return (
            <group 
              key={book.name} 
              position={currentPos} 
              rotation={book.rot}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredIndex(idx);
              }}
              onPointerOut={(e) => {
                setHoveredIndex(null);
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleBookClick(book, idx);
              }}
            >
              {/* Book Spine */}
              <mesh castShadow>
                <boxGeometry args={[0.07, 0.48, 0.18]} />
                <meshStandardMaterial 
                  color={book.color} 
                  roughness={0.4} 
                  emissive={isHovered || isSelected ? book.color : '#000000'}
                  emissiveIntensity={isHovered || isSelected ? 0.4 : 0}
                />
              </mesh>
              {/* Gold lettering strip on spine */}
              <mesh position={[0, 0.14, 0.092]}>
                <planeGeometry args={[0.04, 0.05]} />
                <meshStandardMaterial color="#ffd700" roughness={0.1} metalness={0.9} />
              </mesh>
              
              {/* Small logo sticker decals on spine */}
              {book.iconKey && textures[book.iconKey] && (
                <mesh position={[0, -0.06, 0.092]}>
                  <planeGeometry args={[0.05, 0.05]} />
                  <meshBasicMaterial 
                    map={textures[book.iconKey]} 
                    transparent={true} 
                  />
                </mesh>
              )}

              {/* Pages edge detail */}
              <mesh position={[0, 0, -0.091]}>
                <planeGeometry args={[0.068, 0.46]} />
                <meshStandardMaterial color="#fffef0" roughness={0.8} />
              </mesh>

              {/* Point Light for selected book */}
              {isSelected && (
                <pointLight 
                  color={book.color} 
                  intensity={1.2} 
                  distance={0.8} 
                  position={[0, 0, 0.15]} 
                />
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
}
