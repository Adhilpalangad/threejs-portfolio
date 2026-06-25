import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundCtrl } from '../utils/SoundController';

export default function Scene4HealthcareCity({ active, progress, onRepairCore }) {
  const groupRef = useRef();
  const coreRef = useRef();
  const particleGroupRef = useRef();
  
  // Custom diorama refs
  const ekgGroupRef = useRef();
  const pill1Ref = useRef();
  const pill2Ref = useRef();
  const droneRef = useRef();
  const prop1Ref = useRef();
  const prop2Ref = useRef();
  const prop3Ref = useRef();
  const prop4Ref = useRef();

  const [coreRepaired, setCoreRepaired] = useState(false);
  const coreRepairedRef = useRef(false);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Spin core
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 1.5;
      coreRef.current.rotation.z += delta * 0.7;
      if (coreRepaired) {
        const scaleVal = 1.0 + Math.sin(t * 8) * 0.08;
        coreRef.current.scale.setScalar(scaleVal);
      }
    }

    // Move data record particles
    if (particleGroupRef.current) {
      const particles = particleGroupRef.current.children;
      const speed = coreRepaired ? 3.0 : 0.8;
      
      particles.forEach((part, idx) => {
        const offset = idx * 1.5;
        const timeFactor = (t * speed + offset) % 8;
        const subFactor = timeFactor / 8;

        const startPos = part.userData.startPos;
        const endPos = part.userData.endPos;

        part.position.x = THREE.MathUtils.lerp(startPos[0], endPos[0], subFactor);
        part.position.y = THREE.MathUtils.lerp(startPos[1], endPos[1], subFactor) + Math.sin(subFactor * Math.PI) * 0.4;
        part.position.z = THREE.MathUtils.lerp(startPos[2], endPos[2], subFactor);
        
        part.scale.setScalar(0.04 + Math.sin(t * 10 + idx) * 0.015);
      });
    }

    // Animate 3D EKG Pulse
    if (ekgGroupRef.current) {
      const points = ekgGroupRef.current.children;
      const pulseSpeed = coreRepaired ? 8.0 : 2.5;
      points.forEach((pt, idx) => {
        // Heartbeat waveform (P-Q-R-S-T sequence)
        const phase = (idx - t * pulseSpeed) % 20;
        let waveVal = 0;
        const normPhase = phase < 0 ? phase + 20 : phase;

        if (normPhase > 3 && normPhase < 5) {
          // P wave (atrium contract)
          waveVal = 0.08 * Math.sin((normPhase - 3) * Math.PI / 2);
        } else if (normPhase >= 5.5 && normPhase < 5.8) {
          // Q dip
          waveVal = -0.06;
        } else if (normPhase >= 5.8 && normPhase < 6.3) {
          // R peak (ventricle contract)
          waveVal = 0.4 * Math.sin((normPhase - 5.8) * Math.PI / 0.5);
        } else if (normPhase >= 6.3 && normPhase < 6.6) {
          // S dip
          waveVal = -0.12;
        } else if (normPhase >= 7.0 && normPhase < 9.0) {
          // T wave (recovery)
          waveVal = 0.14 * Math.sin((normPhase - 7.0) * Math.PI / 2.0);
        }

        pt.position.y = waveVal;
        pt.scale.setScalar(coreRepaired ? 1.0 : 0.5);
      });
    }

    // Spin and float pills
    if (pill1Ref.current) {
      pill1Ref.current.rotation.x += delta * 1.0;
      pill1Ref.current.rotation.y += delta * 1.5;
      pill1Ref.current.position.y = 1.35 + Math.sin(t * 2) * 0.08;
    }
    if (pill2Ref.current) {
      pill2Ref.current.rotation.x += delta * 1.2;
      pill2Ref.current.rotation.z += delta * 0.8;
      pill2Ref.current.position.y = 1.05 + Math.cos(t * 2.3) * 0.08;
    }

    // Hover Drone & spin blades
    if (droneRef.current) {
      // Bob up and down + small tilt
      droneRef.current.position.y = 1.3 + Math.sin(t * 3.5) * 0.06;
      droneRef.current.rotation.x = Math.sin(t * 3.5) * 0.03;
      droneRef.current.rotation.z = Math.cos(t * 2.0) * 0.02;
      droneRef.current.rotation.y += delta * 0.2; // slow orbit orientation
    }
    // Propeller spinning
    const propSpeed = coreRepaired ? 30 : 12;
    if (prop1Ref.current) prop1Ref.current.rotation.y += propSpeed * delta;
    if (prop2Ref.current) prop2Ref.current.rotation.y -= propSpeed * delta;
    if (prop3Ref.current) prop3Ref.current.rotation.y += propSpeed * delta;
    if (prop4Ref.current) prop4Ref.current.rotation.y -= propSpeed * delta;

    if (!active) return;

    if (progress >= 0.55 && !coreRepairedRef.current) {
      coreRepairedRef.current = true;
      setCoreRepaired(true);
      soundCtrl.playRepair();
      if (onRepairCore) onRepairCore();
    }
  });

  const towers = [
    { pos: [-1.4, 0.9, 2.0], size: [0.35, 1.8, 0.35], color: '#80deea' },
    { pos: [1.4, 0.6, 0.5], size: [0.3, 1.2, 0.3], color: '#4dd0e1' },
    { pos: [-1.3, 1.2, -1.0], size: [0.4, 2.4, 0.4], color: '#26c6da' },
    { pos: [1.2, 0.8, -2.2], size: [0.3, 1.6, 0.3], color: '#00bcd4' },
  ];

  const pathways = [
    { start: towers[0].pos, end: towers[2].pos },
    { start: towers[1].pos, end: towers[2].pos },
    { start: towers[2].pos, end: towers[3].pos },
    { start: towers[3].pos, end: [0, 0.9, -3.0] },
    { start: towers[0].pos, end: [0, 0.9, -3.0] },
  ];

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      {/* Floating City platform base */}
      <mesh position={[0, -0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.5, 0.6, 8]} />
        <meshStandardMaterial color="#37474f" roughness={0.8} flatShading />
      </mesh>

      {/* Cloud surrounds */}
      {Array.from({ length: 16 }).map((_, i) => {
        const cx = (i % 2 === 0 ? 2.5 : -2.5) + Math.sin(i) * 0.4;
        const cz = -3.8 + (i * 0.5);
        const cy = -0.4 + Math.cos(i) * 0.15;
        const scale = 0.5 + Math.random() * 0.6;
        
        return (
          <mesh key={i} position={[cx, cy, cz]} castShadow>
            <sphereGeometry args={[scale, 6, 6]} />
            <meshStandardMaterial color="#eceff1" roughness={0.9} flatShading />
          </mesh>
        );
      })}

      {/* Center Glassy Pathway */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.9, 8]} />
        <meshStandardMaterial color="#455a64" roughness={0.5} transparent opacity={0.8} />
      </mesh>

      {/* City ambient lighting */}
      {active && (
        <>
          <directionalLight color="#b2ebf2" intensity={0.5} position={[2, 5, 2]} castShadow />
          <pointLight color={coreRepaired ? '#80deea' : '#37474f'} intensity={1.5} distance={5} position={[0, 1.2, -3.0]} />
        </>
      )}

      {/* Futuristic Hospital Building (Left Tower redesign) */}
      <group position={[-1.3, 0, -1.0]}>
        {/* Main Hospital Structure */}
        <mesh position={[0, 0.6, 0]} castShadow>
          <boxGeometry args={[0.75, 1.2, 0.75]} />
          <meshStandardMaterial color="#eceff1" roughness={0.5} />
        </mesh>
        {/* Glowing Medical Cross */}
        <group position={[0, 1.35, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.08, 0.28, 0.08]} />
            <meshStandardMaterial 
              color="#ff1744" 
              emissive="#ff1744" 
              emissiveIntensity={coreRepaired ? 3.0 : 0.3} 
            />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[0.28, 0.08, 0.08]} />
            <meshStandardMaterial 
              color="#ff1744" 
              emissive="#ff1744" 
              emissiveIntensity={coreRepaired ? 3.0 : 0.3} 
            />
          </mesh>
        </group>
        {/* Helipad on roof */}
        <mesh position={[0, 1.21, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.01, 8]} />
          <meshStandardMaterial color="#37474f" />
        </mesh>
      </group>

      {/* Other crystal towers representing network nodes */}
      {towers.filter((_, idx) => idx !== 2).map((tower, idx) => {
        const emissiveInt = coreRepaired ? 1.5 : 0.1;
        const color = coreRepaired ? tower.color : '#455a64';

        return (
          <mesh 
            key={idx} 
            position={tower.pos} 
            castShadow
          >
            <boxGeometry args={tower.size} />
            <meshStandardMaterial 
              color={color} 
              emissive={color} 
              emissiveIntensity={emissiveInt}
              roughness={0.1}
              metalness={0.8}
              transparent
              opacity={0.65}
            />
          </mesh>
        );
      })}

      {/* Pulsing 3D EKG/ECG Monitor Graph Display */}
      <group position={[1.2, 0.6, 1.8]}>
        {/* Monitor backplate */}
        <mesh position={[0, 0.2, 0]} rotation={[0, -0.4, 0]} castShadow>
          <boxGeometry args={[1.5, 0.65, 0.04]} />
          <meshStandardMaterial color="#212121" metalness={0.7} roughness={0.4} />
        </mesh>
        
        {/* EKG pulse line group */}
        <group ref={ekgGroupRef} position={[0, 0.2, 0.025]} rotation={[0, -0.4, 0]}>
          {Array.from({ length: 20 }).map((_, i) => (
            <mesh key={i} position={[(i - 10) * 0.065, 0, 0.01]}>
              <boxGeometry args={[0.045, 0.018, 0.018]} />
              <meshBasicMaterial color="#00e676" />
            </mesh>
          ))}
        </group>
      </group>

      {/* Floating Medicine Capsules (Pills) */}
      <group position={[-1.2, 1.25, 0.8]} ref={pill1Ref}>
        {/* Red Half */}
        <mesh position={[0, 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.12, 8]} />
          <meshStandardMaterial color="#ff1744" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#ff1744" roughness={0.3} />
        </mesh>
        {/* White Half */}
        <mesh position={[0, -0.06, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.12, 8]} />
          <meshStandardMaterial color="#fafafa" roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.12, 0]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#fafafa" roughness={0.3} />
        </mesh>
      </group>

      <group position={[-0.8, 1.0, 2.2]} ref={pill2Ref}>
        {/* Teal Half */}
        <mesh position={[0, 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.1, 8]} />
          <meshStandardMaterial color="#00e5ff" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#00e5ff" roughness={0.3} />
        </mesh>
        {/* White Half */}
        <mesh position={[0, -0.06, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.1, 8]} />
          <meshStandardMaterial color="#fafafa" roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.11, 0]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#fafafa" roughness={0.3} />
        </mesh>
      </group>

      {/* Autonomous Ambulance drone */}
      <group position={[1.2, 1.3, -0.8]} ref={droneRef}>
        {/* Main white frame */}
        <mesh castShadow>
          <boxGeometry args={[0.22, 0.1, 0.22]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        {/* Medical Cross mark */}
        <mesh position={[0, 0, 0.11]}>
          <boxGeometry args={[0.06, 0.06, 0.015]} />
          <meshStandardMaterial color="#ff1744" />
        </mesh>
        {/* Rotor rods */}
        <mesh rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[0.38, 0.02, 0.03]} />
          <meshStandardMaterial color="#212121" />
        </mesh>
        <mesh rotation={[0, -Math.PI / 4, 0]}>
          <boxGeometry args={[0.38, 0.02, 0.03]} />
          <meshStandardMaterial color="#212121" />
        </mesh>
        {/* Propeller blades */}
        <group position={[0.13, 0.03, 0.13]} ref={prop1Ref}>
          <mesh><boxGeometry args={[0.14, 0.005, 0.016]} /><meshStandardMaterial color="#212121" /></mesh>
        </group>
        <group position={[-0.13, 0.03, 0.13]} ref={prop2Ref}>
          <mesh><boxGeometry args={[0.14, 0.005, 0.016]} /><meshStandardMaterial color="#212121" /></mesh>
        </group>
        <group position={[0.13, 0.03, -0.13]} ref={prop3Ref}>
          <mesh><boxGeometry args={[0.14, 0.005, 0.016]} /><meshStandardMaterial color="#212121" /></mesh>
        </group>
        <group position={[-0.13, 0.03, -0.13]} ref={prop4Ref}>
          <mesh><boxGeometry args={[0.14, 0.005, 0.016]} /><meshStandardMaterial color="#212121" /></mesh>
        </group>
      </group>

      {/* CENTRAL CORE (Z = -3.0) */}
      <group position={[0, 0.9, -3.0]}>
        {/* Core Base Pedestal */}
        <mesh position={[0, -0.6, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.5, 0.6, 6]} />
          <meshStandardMaterial color="#263238" metalness={0.7} />
        </mesh>

        {/* Central Core Octahedron */}
        <mesh ref={coreRef} position={[0, 0.1, 0]} castShadow>
          <octahedronGeometry args={[0.26]} />
          <meshStandardMaterial 
            color={coreRepaired ? '#00e5ff' : '#cfd8dc'} 
            emissive={coreRepaired ? '#00e5ff' : '#37474f'} 
            emissiveIntensity={coreRepaired ? 2.5 : 0.2}
            roughness={0.1}
            metalness={0.9}
          />
        </mesh>

        {/* Core cage rings */}
        <mesh rotation={[Math.PI / 4, 0, 0]}>
          <torusGeometry args={[0.38, 0.02, 6, 12]} />
          <meshStandardMaterial color="#455a64" metalness={0.9} />
        </mesh>
        <mesh rotation={[-Math.PI / 4, 0, 0]}>
          <torusGeometry args={[0.38, 0.02, 6, 12]} />
          <meshStandardMaterial color="#455a64" metalness={0.9} />
        </mesh>
      </group>

      {/* Data streams / Medical Records flying between towers */}
      <group ref={particleGroupRef}>
        {Array.from({ length: 8 }).map((_, i) => {
          const path = pathways[i % pathways.length];
          return (
            <mesh
              key={i}
              position={[0, 0.8, 0]}
              userData={{ startPos: path.start, endPos: path.end }}
            >
              <sphereGeometry args={[1, 4, 4]} />
              <meshBasicMaterial 
                color={coreRepaired ? '#00e5ff' : '#eceff1'} 
                transparent 
                opacity={0.8} 
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
