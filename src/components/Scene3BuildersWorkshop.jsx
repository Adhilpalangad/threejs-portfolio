import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundCtrl } from '../utils/SoundController';

export default function Scene3BuildersWorkshop({ active, progress, onActivateProject }) {
  const groupRef = useRef();
  
  // Rotating gear refs
  const gear1Ref = useRef();
  const gear2Ref = useRef();
  const gear3Ref = useRef();
  
  // Conveyor books
  const booksRef = useRef([]);

  // Activation states
  const [machine1Active, setMachine1Active] = useState(false);
  const [machine2Active, setMachine2Active] = useState(false);

  const m1Activated = useRef(false);
  const m2Activated = useRef(false);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Rotate gears and elements
    if (gear1Ref.current) gear1Ref.current.rotation.z += delta * 0.8;
    if (gear2Ref.current) gear2Ref.current.rotation.z -= delta * 1.2;
    if (gear3Ref.current) gear3Ref.current.rotation.y += delta * 0.5;

    // Move books on conveyor belt loop
    booksRef.current.forEach((book, idx) => {
      if (!book) return;
      
      // Speed changes if machine is operational
      const speedMult = machine1Active ? 2.5 : 0.8;
      const progressOffset = (idx / 5) * Math.PI * 2;
      const loopTime = (t * speedMult + progressOffset) % 6;
      
      // Interpolate along a conveyor path: starts at feeder (-1.2, 0.4, 1.5) to cart (-0.4, 0.2, 0.5)
      const feedX = -1.3;
      const feedY = 0.5;
      const feedZ = 1.8;
      
      const dropX = -0.5;
      const dropY = 0.2;
      const dropZ = 0.7;

      const factor = loopTime / 6; // 0 to 1

      if (factor < 0.8) {
        // Sliding along conveyor
        const subFactor = factor / 0.8;
        book.position.x = THREE.MathUtils.lerp(feedX, dropX, subFactor);
        book.position.z = THREE.MathUtils.lerp(feedZ, dropZ, subFactor);
        book.position.y = feedY;
        book.scale.setScalar(0.7);
        book.rotation.y = 0;
      } else {
        // Dropping into shopping cart
        const subFactor = (factor - 0.8) / 0.2;
        // Parabolic drop path
        book.position.x = THREE.MathUtils.lerp(dropX, dropX + 0.1, subFactor);
        book.position.z = THREE.MathUtils.lerp(dropZ, dropZ - 0.1, subFactor);
        book.position.y = dropY - Math.pow(subFactor, 2) * 0.25;
        book.scale.setScalar(0.7 * (1 - subFactor)); // shrink as it lands in cart
        book.rotation.x = subFactor * Math.PI;
      }

      // Flapping page animation (child 1 and 2 of the group)
      const leftPage = book.children[1];
      const rightPage = book.children[2];
      if (leftPage && rightPage) {
        const flap = Math.sin(t * 18 + idx) * 0.18;
        leftPage.rotation.z = 0.1 + flap;
        rightPage.rotation.z = -0.1 - flap;
      }
    });

    if (!active) return;

    // Proximity triggers inside scene
    // Local progress 0 to 1
    // Machine 1: Online Book Store activates at progress = 0.35
    if (progress >= 0.35 && !m1Activated.current) {
      m1Activated.current = true;
      setMachine1Active(true);
      soundCtrl.playRepair();
      if (onActivateProject) onActivateProject('Online Book Store');
    }

    // Machine 2: Focus Five Academic Platform activates at progress = 0.75
    if (progress >= 0.75 && !m2Activated.current) {
      m2Activated.current = true;
      setMachine2Active(true);
      soundCtrl.playRepair();
      if (onActivateProject) onActivateProject('Focus Five');
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      {/* Heavy metallic workshop base */}
      <mesh position={[0, -0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.5, 0.6, 8]} />
        <meshStandardMaterial color="#1e2022" roughness={0.7} metalness={0.4} flatShading />
      </mesh>

      {/* Center Pathway */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.0, 8]} />
        <meshStandardMaterial color="#2d3135" roughness={0.9} />
      </mesh>

      {/* Workshop ambient lighting (warm orange and mechanical teal) */}
      {active && (
        <>
          <directionalLight color="#ff8a65" intensity={0.6} position={[-2, 4, 2]} castShadow />
          <pointLight color={machine1Active ? '#00e676' : '#ff3d00'} intensity={0.8} distance={4} position={[-1.2, 1.2, 1.0]} />
          <pointLight color={machine2Active ? '#00e676' : '#ff3d00'} intensity={0.8} distance={4} position={[1.2, 1.2, -1.5]} />
        </>
      )}

      {/* --- DIORAMA 1: MINI ONLINE BOOK STORE (Left, Z = 1.0) --- */}
      <group position={[-1.2, 0, 1.0]}>
        {/* Bookstore Storefront Building */}
        <mesh position={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.9, 0.7, 1.2]} />
          <meshStandardMaterial color="#5d4037" roughness={0.8} /> {/* Dark wood siding */}
        </mesh>
        
        {/* Slanted Shingle Roof */}
        <mesh position={[0, 0.75, 0]} castShadow>
          <coneGeometry args={[0.72, 0.35, 4]} rotation={[0, Math.PI / 4, 0]} />
          <meshStandardMaterial color="#a73a3a" roughness={0.8} flatShading />
        </mesh>

        {/* Display Glass Window */}
        <mesh position={[0.46, 0.35, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.6, 0.4]} />
          <meshStandardMaterial 
            color="#00e5ff" 
            emissive="#00e5ff" 
            emissiveIntensity={machine1Active ? 1.0 : 0.15} 
            transparent 
            opacity={0.5} 
          />
        </mesh>

        {/* Cozy Reading Lamp Post outside */}
        <group position={[0.45, 0, 0.5]}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
            <meshStandardMaterial color="#212121" />
          </mesh>
          <mesh position={[0, 0.5, 0]} castShadow>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color="#ffe082" emissive="#ffb300" emissiveIntensity={machine1Active ? 2.0 : 0.2} />
          </mesh>
          <pointLight color="#ffb300" intensity={machine1Active ? 0.8 : 0.1} distance={2} position={[0, 0.5, 0]} />
        </group>

        {/* Conveyor slide */}
        <mesh position={[0.2, 0.45, 0.4]} rotation={[0.1, 0, -0.1]} castShadow>
          <boxGeometry args={[0.3, 0.05, 1.2]} />
          <meshStandardMaterial color="#212121" metalness={0.8} />
        </mesh>

        {/* Floating Gear 1 (large) */}
        <group position={[-0.4, 0.6, -0.1]} ref={gear1Ref}>
          <mesh castShadow rotation={[0, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.06, 8]} />
            <meshStandardMaterial color="#cfd8dc" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Tooth nodes */}
          {Array.from({ length: 8 }).map((_, i) => (
            <mesh key={i} rotation={[0, 0, (i / 8) * Math.PI * 2]} position={[0, 0, 0]}>
              <boxGeometry args={[0.1, 0.3, 0.04]} />
              <meshStandardMaterial color="#90a4ae" metalness={0.9} />
            </mesh>
          ))}
        </group>

        {/* Floating Gear 2 (small) */}
        <group position={[-0.4, 0.95, -0.1]} ref={gear2Ref}>
          <mesh castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.05, 6]} />
            <meshStandardMaterial color="#80cbc4" metalness={0.9} roughness={0.2} />
          </mesh>
          {Array.from({ length: 6 }).map((_, i) => (
            <mesh key={i} rotation={[0, 0, (i / 6) * Math.PI * 2]} position={[0, 0, 0]}>
              <boxGeometry args={[0.06, 0.18, 0.04]} />
              <meshStandardMaterial color="#4db6ac" metalness={0.9} />
            </mesh>
          ))}
        </group>

        {/* Delivery Crate receiver */}
        <group position={[0.7, 0.1, -0.3]}>
          <mesh castShadow>
            <boxGeometry args={[0.45, 0.3, 0.45]} />
            <meshStandardMaterial color="#8d6e63" roughness={0.9} />
          </mesh>
          {/* Steel corner supports */}
          <mesh position={[0.22, 0, 0.22]}>
            <boxGeometry args={[0.02, 0.32, 0.02]} />
            <meshStandardMaterial color="#b0bec5" metalness={0.7} />
          </mesh>
          <mesh position={[-0.22, 0, 0.22]}>
            <boxGeometry args={[0.02, 0.32, 0.02]} />
            <meshStandardMaterial color="#b0bec5" metalness={0.7} />
          </mesh>
          <mesh position={[0.22, 0, -0.22]}>
            <boxGeometry args={[0.02, 0.32, 0.02]} />
            <meshStandardMaterial color="#b0bec5" metalness={0.7} />
          </mesh>
          <mesh position={[-0.22, 0, -0.22]}>
            <boxGeometry args={[0.02, 0.32, 0.02]} />
            <meshStandardMaterial color="#b0bec5" metalness={0.7} />
          </mesh>
        </group>

        {/* Expressive Flapping Books */}
        {Array.from({ length: 5 }).map((_, i) => {
          const colors = ['#e53935', '#1e88e5', '#43a047', '#ffb300', '#8e24aa'];
          return (
            <group
              key={i}
              ref={(el) => (booksRef.current[i] = el)}
              position={[-0.4, 0.5, 0.5]}
            >
              {/* Cover (rotated like an open book) */}
              <mesh castShadow>
                <boxGeometry args={[0.22, 0.015, 0.32]} />
                <meshStandardMaterial color={colors[i]} roughness={0.6} />
              </mesh>
              {/* Pages Left */}
              <mesh position={[-0.055, 0.01, 0]} rotation={[0, 0, 0.1]} castShadow>
                <boxGeometry args={[0.1, 0.01, 0.3]} />
                <meshStandardMaterial color="#fafafa" roughness={0.5} />
              </mesh>
              {/* Pages Right */}
              <mesh position={[0.055, 0.01, 0]} rotation={[0, 0, -0.1]} castShadow>
                <boxGeometry args={[0.1, 0.01, 0.3]} />
                <meshStandardMaterial color="#fafafa" roughness={0.5} />
              </mesh>
            </group>
          );
        })}

        {/* Holographic screen */}
        <mesh position={[0, 0.8, -0.2]} rotation={[0.1, 0, 0]}>
          <planeGeometry args={[0.6, 0.4]} />
          <meshStandardMaterial 
            color="#00e5ff" 
            emissive="#00e5ff" 
            emissiveIntensity={machine1Active ? 1.5 : 0.2} 
            transparent 
            opacity={0.7} 
          />
        </mesh>
      </group>

      {/* --- DIORAMA 2: FOCUS FIVE PLATFORM (Right, Z = -1.5) --- */}
      <group position={[1.2, 0, -1.5]}>
        {/* Academy Building Base */}
        <mesh position={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.9, 0.5, 1.2]} />
          <meshStandardMaterial color="#eceff1" roughness={0.7} />
        </mesh>
        
        {/* Academy Library Blue Dome */}
        <mesh position={[0, 0.5, 0]} castShadow>
          <sphereGeometry args={[0.35, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#1e88e5" roughness={0.5} />
        </mesh>

        {/* Blackboard displaying academic logs */}
        <mesh position={[-0.46, 0.35, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow>
          <boxGeometry args={[0.6, 0.4, 0.04]} />
          <meshStandardMaterial color="#263238" roughness={0.9} />
        </mesh>
        <mesh position={[-0.43, 0.35, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.55, 0.35]} />
          <meshStandardMaterial 
            color="#81c784" 
            emissive="#81c784" 
            emissiveIntensity={machine2Active ? 0.8 : 0.1} 
          />
        </mesh>

        {/* Floating Rotating Graduation Hat */}
        <group position={[0, 1.2, 0]} ref={gear3Ref}>
          {/* Mortarboard flat top */}
          <mesh position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[0.35, 0.02, 0.35]} />
            <meshStandardMaterial color="#212121" roughness={0.9} />
          </mesh>
          {/* Cap skull base */}
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.13, 0.1, 8]} />
            <meshStandardMaterial color="#212121" roughness={0.9} />
          </mesh>
          {/* Tassel */}
          <mesh position={[0.16, 0.02, 0]} castShadow>
            <boxGeometry args={[0.015, 0.1, 0.015]} />
            <meshStandardMaterial color="#ffd54f" />
          </mesh>
        </group>

        {/* Holographic Mentor-Student Nodes */}
        {/* Mentor Figure Node (Purple) */}
        <group position={[-0.2, 0.7, -0.3]}>
          <mesh castShadow>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color="#ab47bc" emissive="#ab47bc" emissiveIntensity={machine2Active ? 1.2 : 0.15} />
          </mesh>
          {/* Figure base pedestal */}
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 0.08, 6]} />
            <meshStandardMaterial color="#37474f" />
          </mesh>
        </group>

        {/* Student Figure Node (Blue) */}
        <group position={[0.2, 0.7, 0.3]}>
          <mesh castShadow>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color="#29b6f6" emissive="#29b6f6" emissiveIntensity={machine2Active ? 1.2 : 0.15} />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 0.08, 6]} />
            <meshStandardMaterial color="#37474f" />
          </mesh>
        </group>

        {/* Interactive connection laser pathway lines */}
        {machine2Active && (
          <>
            <mesh position={[0, 0.7, 0]} rotation={[0, Math.PI / 4, Math.PI / 2]}>
              <cylinderGeometry args={[0.012, 0.012, 0.7, 4]} />
              <meshBasicMaterial color="#00e5ff" />
            </mesh>
            <mesh position={[0, 0.7, 0]} rotation={[0, -Math.PI / 4, Math.PI / 2]}>
              <cylinderGeometry args={[0.012, 0.012, 0.7, 4]} />
              <meshBasicMaterial color="#b2ff59" />
            </mesh>
          </>
        )}

        {/* Holographic screen */}
        <mesh position={[0, 0.9, -0.1]} rotation={[0, -0.3, 0]}>
          <planeGeometry args={[0.7, 0.4]} />
          <meshStandardMaterial 
            color="#b2ff59" 
            emissive="#b2ff59" 
            emissiveIntensity={machine2Active ? 1.5 : 0.1} 
            transparent 
            opacity={0.7} 
          />
        </mesh>
      </group>

      {/* Decorative pipes running along the ground */}
      <mesh position={[-1.7, 0.04, -1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 5, 8]} />
        <meshStandardMaterial color="#37474f" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[1.7, 0.04, 1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 5, 8]} />
        <meshStandardMaterial color="#455a64" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}
