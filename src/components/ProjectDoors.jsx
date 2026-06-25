import React, { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const DOORS_DATA = [
  { id: 0, title: 'E-Commerce Platform', color: '#818cf8', position: [4.6, 0, -1.8], rot: [0, -Math.PI / 2, 0] },
  { id: 1, title: 'Analytics & Power BI', color: '#00e5ff', position: [4.6, 0, 0.0], rot: [0, -Math.PI / 2, 0] },
  { id: 2, title: 'AI & Experimental', color: '#fbbf24', position: [4.6, 0, 1.8], rot: [0, -Math.PI / 2, 0] },
];

export default function ProjectDoors({ activeDoor = null, onSelectDoor }) {
  const [hoveredDoor, setHoveredDoor] = useState(null);
  
  // Track open rotations for each door pane
  const door1Hinge = useRef();
  const door2Hinge = useRef();
  const door3Hinge = useRef();

  const hingeRefs = [door1Hinge, door2Hinge, door3Hinge];

  useFrame((state, delta) => {
    const lerpSpeed = 5 * delta;

    hingeRefs.forEach((hinge, idx) => {
      if (!hinge.current) return;
      
      const isOpen = activeDoor === idx;
      // When open, swing inward (Y rotation goes to positive value like Math.PI / 1.6)
      const targetRotY = isOpen ? Math.PI / 1.8 : 0;
      hinge.current.rotation.y = THREE.MathUtils.lerp(
        hinge.current.rotation.y, 
        targetRotY, 
        lerpSpeed
      );
    });
  });

  return (
    <group>
      {DOORS_DATA.map((door, idx) => {
        const isHovered = hoveredDoor === idx;
        const isOpen = activeDoor === idx;
        
        return (
          <group 
            key={door.id} 
            position={door.position} 
            rotation={door.rot}
          >
            {/* 1. DOORFRAME (Chunky futuristic styling) */}
            <mesh position={[-0.45, 1.0, 0]} castShadow>
              <boxGeometry args={[0.08, 2.05, 0.16]} />
              <meshStandardMaterial color="#22222a" roughness={0.7} />
            </mesh>
            <mesh position={[0.45, 1.0, 0]} castShadow>
              <boxGeometry args={[0.08, 2.05, 0.16]} />
              <meshStandardMaterial color="#22222a" roughness={0.7} />
            </mesh>
            <mesh position={[0, 2.02, 0]} castShadow>
              <boxGeometry args={[0.98, 0.08, 0.16]} />
              <meshStandardMaterial color="#22222a" roughness={0.7} />
            </mesh>

            {/* Glowing neon door outline */}
            <mesh position={[0, 1.0, -0.01]}>
              <planeGeometry args={[0.84, 1.96]} />
              <meshStandardMaterial 
                color={door.color} 
                emissive={door.color}
                emissiveIntensity={isHovered || isOpen ? 1.0 : 0.1}
                transparent
                opacity={0.15}
              />
            </mesh>

            {/* 2. GLOWING PORTAL BACKDROP (Revealed when door opens) */}
            <mesh position={[0, 1.0, -0.05]}>
              <planeGeometry args={[0.82, 1.94]} />
              <meshStandardMaterial 
                color={door.color} 
                emissive={door.color} 
                emissiveIntensity={2.5} 
                toneMapped={false}
              />
            </mesh>

            {/* Local spotLight shining through doorway when open */}
            {isOpen && (
              <spotLight 
                color={door.color} 
                intensity={3.0} 
                distance={5} 
                angle={0.8}
                position={[0, 1.0, -0.1]}
                target-position={[-2.0, 0.5, 0]}
                castShadow
              />
            )}

            {/* 3. DOOR SLAB (Pivots around left hinge at X = -0.4) */}
            <group ref={hingeRefs[idx]} position={[-0.4, 1.0, 0]}>
              <group position={[0.4, 0, 0.02]}>
                {/* Main panel */}
                <mesh 
                  castShadow 
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    setHoveredDoor(idx);
                  }}
                  onPointerOut={(e) => {
                    setHoveredDoor(null);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDoor(idx);
                  }}
                >
                  <boxGeometry args={[0.8, 1.94, 0.06]} />
                  <meshStandardMaterial 
                    color="#111116" 
                    roughness={0.5} 
                    metalness={0.2}
                  />
                </mesh>

                {/* Cyber LED patterns on door face */}
                <mesh position={[0, 0.4, 0.035]}>
                  <boxGeometry args={[0.4, 0.015, 0.005]} />
                  <meshBasicMaterial color={isHovered ? door.color : '#2d2d3d'} />
                </mesh>
                <mesh position={[0, -0.4, 0.035]}>
                  <boxGeometry args={[0.4, 0.015, 0.005]} />
                  <meshBasicMaterial color={isHovered ? door.color : '#2d2d3d'} />
                </mesh>
                <mesh position={[0.2, 0, 0.035]}>
                  <boxGeometry args={[0.015, 0.4, 0.005]} />
                  <meshBasicMaterial color={isHovered ? door.color : '#2d2d3d'} />
                </mesh>

                {/* Door Handle */}
                <mesh position={[0.3, 0, 0.05]} castShadow>
                  <boxGeometry args={[0.02, 0.16, 0.02]} />
                  <meshStandardMaterial color="#4a5568" metalness={0.8} />
                </mesh>
              </group>
            </group>
          </group>
        );
      })}
    </group>
  );
}
