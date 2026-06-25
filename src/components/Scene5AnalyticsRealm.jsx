import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundCtrl } from '../utils/SoundController';

export default function Scene5AnalyticsRealm({ active, progress, onTransformData }) {
  const groupRef = useRef();
  
  // Diorama references
  const bar1 = useRef();
  const bar2 = useRef();
  const bar3 = useRef();
  const donutRef = useRef();
  const dbRingRef = useRef();
  const lineChartRef = useRef();

  const [transformed, setTransformed] = useState(false);
  const transformedRef = useRef(false);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Donut chart rotation & scale pulse
    if (donutRef.current) {
      donutRef.current.rotation.x += delta * 0.5;
      donutRef.current.rotation.y += delta * 0.8;
      
      const donutScale = transformed ? 1.0 : (0.8 + Math.sin(t * 4) * 0.08);
      donutRef.current.scale.setScalar(donutScale);
    }

    // Spin database tower status rings
    if (dbRingRef.current) {
      dbRingRef.current.rotation.y += delta * 1.5;
    }

    // Animate 3D line chart node wave
    if (lineChartRef.current) {
      const nodes = lineChartRef.current.children;
      nodes.forEach((node, idx) => {
        // sinusoidal waves represent updating datastreams
        const waveSpeed = transformed ? 3.0 : 7.0;
        const waveAmp = transformed ? 0.12 : 0.28;
        const yVal = Math.sin(t * waveSpeed + idx * 1.2) * waveAmp;
        
        node.position.y = yVal;
        
        // Pulse color intensity
        const sphereMesh = node.children[0];
        if (sphereMesh && sphereMesh.material) {
          sphereMesh.material.emissiveIntensity = 1.0 + Math.sin(t * 8 + idx) * 0.5;
        }
      });
    }

    // Animate bar charts
    if (bar1.current && bar2.current && bar3.current) {
      if (!transformed) {
        // Chaotic state: bars jump erratically representing raw unstructured data
        bar1.current.scale.y = 0.5 + Math.sin(t * 12) * 0.4;
        bar2.current.scale.y = 0.6 + Math.cos(t * 15) * 0.5;
        bar3.current.scale.y = 0.4 + Math.sin(t * 18) * 0.3;

        bar1.current.position.y = (bar1.current.scale.y * 1.2) / 2;
        bar2.current.position.y = (bar2.current.scale.y * 1.6) / 2;
        bar3.current.position.y = (bar3.current.scale.y * 2.0) / 2;
      } else {
        // Orderly state: clean, stable heights representing processed data insights
        const targetH1 = 1.2;
        const targetH2 = 2.0;
        const targetH3 = 2.8;

        bar1.current.scale.y = THREE.MathUtils.lerp(bar1.current.scale.y, 1.0, 0.1);
        bar2.current.scale.y = THREE.MathUtils.lerp(bar2.current.scale.y, 1.0, 0.1);
        bar3.current.scale.y = THREE.MathUtils.lerp(bar3.current.scale.y, 1.0, 0.1);

        bar1.current.position.y = THREE.MathUtils.lerp(bar1.current.position.y, targetH1 / 2, 0.1);
        bar2.current.position.y = THREE.MathUtils.lerp(bar2.current.position.y, targetH2 / 2, 0.1);
        bar3.current.position.y = THREE.MathUtils.lerp(bar3.current.position.y, targetH3 / 2, 0.1);
      }
    }

    if (!active) return;

    // Trigger transformation at progress 0.55
    if (progress >= 0.55 && !transformedRef.current) {
      transformedRef.current = true;
      setTransformed(true);
      soundCtrl.playRepair();
      if (onTransformData) onTransformData();
    }
  });

  const barColor = transformed ? '#00e676' : '#ff1744';
  const emissiveColor = transformed ? '#00e676' : '#d50000';
  const gridColor = transformed ? '#00b0ff' : '#37474f';

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      {/* Cyberpunk Grid Floor */}
      <mesh position={[0, -0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.5, 0.6, 8]} />
        <meshStandardMaterial color="#0a0a0c" roughness={0.7} />
      </mesh>

      {/* Grid Lines Overlay */}
      <gridHelper args={[8, 8, gridColor, gridColor]} position={[0, 0.01, 0]} />

      {/* Neon Road Strip down the center */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.9, 8]} />
        <meshStandardMaterial 
          color={transformed ? '#00e5ff' : '#ff007f'} 
          emissive={transformed ? '#00e5ff' : '#ff007f'} 
          emissiveIntensity={1.8} 
        />
      </mesh>

      {/* Ambient scene glows */}
      {active && (
        <>
          <pointLight color={transformed ? '#00e5ff' : '#ff0055'} intensity={1.5} distance={6} position={[0, 1.5, 0]} />
        </>
      )}

      {/* RISING BAR CHARTS (Left side, Z = 0.5) */}
      <group position={[-1.3, 0, 0.5]}>
        {/* Bar 1 */}
        <mesh ref={bar1} position={[-0.4, 0, 0]} castShadow>
          <boxGeometry args={[0.22, 1.2, 0.22]} />
          <meshStandardMaterial color={barColor} emissive={emissiveColor} emissiveIntensity={0.8} />
        </mesh>
        
        {/* Bar 2 */}
        <mesh ref={bar2} position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.22, 1.6, 0.22]} />
          <meshStandardMaterial color={barColor} emissive={emissiveColor} emissiveIntensity={0.8} />
        </mesh>

        {/* Bar 3 */}
        <mesh ref={bar3} position={[0.4, 0, 0]} castShadow>
          <boxGeometry args={[0.22, 2.0, 0.22]} />
          <meshStandardMaterial color={barColor} emissive={emissiveColor} emissiveIntensity={0.8} />
        </mesh>

        {/* Chart Base Board */}
        <mesh position={[0, 0.05, 0]} castShadow>
          <boxGeometry args={[1.2, 0.1, 0.4]} />
          <meshStandardMaterial color="#212121" metalness={0.9} />
        </mesh>
      </group>

      {/* FLOATING DONUT CHART (Right side, Z = -1.5) */}
      <group position={[1.3, 0.9, -1.5]}>
        <mesh ref={donutRef} castShadow>
          <torusGeometry args={[0.35, 0.12, 8, 24]} />
          <meshStandardMaterial 
            color={transformed ? '#00b0ff' : '#ffd600'} 
            emissive={transformed ? '#00b0ff' : '#ffab00'} 
            emissiveIntensity={1.5} 
            roughness={0.2}
          />
        </mesh>
        
        {/* Donut Stand */}
        <mesh position={[0, -0.6, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.1, 0.6, 6]} />
          <meshStandardMaterial color="#37474f" metalness={0.8} />
        </mesh>
      </group>

      {/* CYBER DATABASE TOWER DIORAMA (Right side, Z = 1.2) */}
      <group position={[1.3, 0, 1.2]}>
        {/* Tower Main Base */}
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.26, 0.9, 10]} />
          <meshStandardMaterial color="#212121" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Spinning Status Indicator Rings */}
        <group ref={dbRingRef}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.04, 10]} />
            <meshStandardMaterial 
              color={transformed ? '#00e676' : '#ff1744'} 
              emissive={transformed ? '#00e676' : '#ff1744'} 
              emissiveIntensity={2.0} 
            />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.04, 10]} />
            <meshStandardMaterial 
              color={transformed ? '#00e676' : '#ff1744'} 
              emissive={transformed ? '#00e676' : '#ff1744'} 
              emissiveIntensity={2.0} 
            />
          </mesh>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.04, 10]} />
            <meshStandardMaterial 
              color={transformed ? '#00e676' : '#ff1744'} 
              emissive={transformed ? '#00e676' : '#ff1744'} 
              emissiveIntensity={2.0} 
            />
          </mesh>
        </group>
        {/* Cap top */}
        <mesh position={[0, 0.93, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.24, 0.06, 10]} />
          <meshStandardMaterial color="#424242" metalness={0.7} />
        </mesh>
        <pointLight color="#00e5ff" intensity={transformed ? 1.0 : 0.15} distance={2.5} position={[0, 0.9, 0]} />
      </group>

      {/* DYNAMIC 3D LINE CHART WAVE (Left side, Z = -1.5) */}
      <group ref={lineChartRef} position={[-1.3, 0.7, -1.5]}>
        {Array.from({ length: 5 }).map((_, idx) => (
          <group key={idx} position={[(idx - 2) * 0.26, 0, 0]}>
            {/* Glowing Node Sphere */}
            <mesh castShadow>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial 
                color={transformed ? '#00e5ff' : '#ff007f'} 
                emissive={transformed ? '#00e5ff' : '#ff007f'} 
                emissiveIntensity={1.8} 
              />
            </mesh>
            {/* Vertical data-stream conduit support */}
            <mesh position={[0, -0.35, 0]} castShadow>
              <cylinderGeometry args={[0.01, 0.01, 0.7, 6]} />
              <meshStandardMaterial color="#37474f" roughness={0.9} />
            </mesh>
          </group>
        ))}
      </group>

      {/* FLOATING DATA HOLOGRAPHS (Cyberpunk Dashboards) */}
      <mesh position={[-1.2, 1.6, -1.8]} rotation={[0.2, 0.4, 0.1]}>
        <planeGeometry args={[0.8, 0.5]} />
        <meshStandardMaterial 
          color="#00e5ff" 
          emissive="#00e5ff" 
          emissiveIntensity={transformed ? 1.5 : 0.2} 
          transparent 
          opacity={0.6} 
          wireframe
        />
      </mesh>

      <mesh position={[1.2, 1.7, 1.2]} rotation={[0.1, -0.4, -0.1]}>
        <planeGeometry args={[0.6, 0.4]} />
        <meshStandardMaterial 
          color="#ff007f" 
          emissive="#ff007f" 
          emissiveIntensity={transformed ? 1.5 : 0.2} 
          transparent 
          opacity={0.6} 
          wireframe
        />
      </mesh>

      {/* Glowing data particles floating around */}
      {Array.from({ length: 10 }).map((_, i) => {
        const px = Math.sin(i * 1.5) * 1.6;
        const py = 0.5 + Math.abs(Math.sin(i * 2)) * 1.2;
        const pz = -3.0 + i * 0.7;
        const size = 0.02 + Math.random() * 0.03;
        const color = i % 2 === 0 ? '#00e5ff' : '#ff007f';

        return (
          <mesh key={i} position={[px, py, pz]}>
            <sphereGeometry args={[size, 4, 4]} />
            <meshBasicMaterial color={color} transparent opacity={0.8} />
          </mesh>
        );
      })}
    </group>
  );
}
