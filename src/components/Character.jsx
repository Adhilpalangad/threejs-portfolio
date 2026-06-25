import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState } from '../hooks/useScrollProgress';

export default function Character({ celebrationTrigger = false, pointingTrigger = false }) {
  const characterRef = useRef();
  
  // Joint refs for procedural animation
  const headRef = useRef();
  const bodyRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const lanternRef = useRef();
  const scarfSegment1 = useRef();
  const scarfSegment2 = useRef();
  const scarfSegment3 = useRef();

  // Face refs for expression and blinking
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  const leftEyebrowRef = useRef();
  const rightEyebrowRef = useRef();
  const mouthRef = useRef();

  // Keep track of internal animation variables for smooth transitions (lerping)
  const animState = useRef({
    legRotation: 0,
    armRotation: 0,
    bodyBob: 0,
    celebrateProgress: 0,
    pointProgress: 0,
    currentAnimation: 'idle', // 'idle', 'walk', 'run', 'celebrate', 'point'
  });

  useFrame((state, delta) => {
    if (!characterRef.current) return;

    const t = state.clock.getElapsedTime();
    const speed = scrollState.speed;
    
    // 1. Determine target animation state
    let targetAnimation = 'idle';
    if (celebrationTrigger) {
      targetAnimation = 'celebrate';
    } else if (pointingTrigger) {
      targetAnimation = 'point';
    } else if (speed > 0.02 && speed < 0.2) {
      targetAnimation = 'walk';
    } else if (speed >= 0.2) {
      targetAnimation = 'run';
    }
    
    animState.current.currentAnimation = targetAnimation;

    // Smooth transition values using lerp
    const lerpSpeed = 10 * delta;
    
    // Target joint values
    let targetLeftLegRotX = 0;
    let targetRightLegRotX = 0;
    let targetLeftArmRotX = 0;
    let targetRightArmRotX = 0;
    let targetLeftArmRotZ = 0;
    let targetRightArmRotZ = 0;
    let targetBodyY = 0.9; // Base height
    let targetBodyRotX = 0;
    let targetHeadRotY = 0;

    // Face targets
    let targetLeyeScaleY = 1.0;
    let targetReyeScaleY = 1.0;
    let targetLeyeScaleX = 1.0;
    let targetReyeScaleX = 1.0;
    let targetLbrowY = 0.07;
    let targetRbrowY = 0.07;
    let targetLbrowRotZ = 0;
    let targetRbrowRotZ = 0;
    let targetMouthScaleX = 1.0;
    let targetMouthScaleY = 1.0;
    let targetMouthRotZ = Math.PI; // Smile direction
    let targetMouthY = -0.048;

    // 2. Compute procedural joint angles based on active animation
    if (targetAnimation === 'idle') {
      // Idle breathing bobbing
      targetBodyY = 0.9 + Math.sin(t * 2.0) * 0.03;
      targetLeftArmRotX = Math.sin(t * 1.5) * 0.08;
      targetRightArmRotX = -Math.sin(t * 1.5) * 0.08;
      targetHeadRotY = Math.sin(t * 0.5) * 0.15; // looking around slowly
      
      // Arm resting rotation
      targetLeftArmRotZ = 0.1;
      targetRightArmRotZ = -0.1;
      
    } else if (targetAnimation === 'walk') {
      const freq = 12;
      const amp = 0.45;
      
      // Swinging legs
      targetLeftLegRotX = Math.sin(t * freq) * amp;
      targetRightLegRotX = -Math.sin(t * freq) * amp;
      
      // Swinging arms (opposite to legs)
      targetLeftArmRotX = -Math.sin(t * freq) * amp;
      targetRightArmRotX = Math.sin(t * freq) * (amp * 0.5); // Right arm holding lantern swings less
      
      targetLeftArmRotZ = 0.15;
      targetRightArmRotZ = -0.15;

      // Torso bobbing and slight tilt
      targetBodyY = 0.9 + Math.abs(Math.sin(t * freq)) * 0.07;
      targetBodyRotX = 0.05; // slight forward lean

      // Face: Focused expression
      targetLbrowRotZ = -0.12;
      targetRbrowRotZ = 0.12;
      targetLbrowY = 0.062;
      targetRbrowY = 0.062;
      targetMouthScaleY = 0.2; // neutral line mouth
      
    } else if (targetAnimation === 'run') {
      const freq = 18;
      const amp = 0.75;
      
      // Running legs (high swing)
      targetLeftLegRotX = Math.sin(t * freq) * amp;
      targetRightLegRotX = -Math.sin(t * freq) * amp;
      
      // Swinging arms
      targetLeftArmRotX = -Math.sin(t * freq) * amp;
      targetRightArmRotX = Math.sin(t * freq) * (amp * 0.4);
      
      targetLeftArmRotZ = 0.25;
      targetRightArmRotZ = -0.25;

      // Deep torso bobbing and forward lean
      targetBodyY = 0.9 + Math.abs(Math.sin(t * freq)) * 0.12;
      targetBodyRotX = 0.15; // deeper forward lean

      // Face: Highly determined expression
      targetLbrowRotZ = -0.22;
      targetRbrowRotZ = 0.22;
      targetLbrowY = 0.058;
      targetRbrowY = 0.058;
      targetMouthScaleX = 0.7;
      targetMouthScaleY = 0.7;
      targetMouthRotZ = 0; // open circular mouth breathing
      
    } else if (targetAnimation === 'celebrate') {
      // Raise arms in the air and jump!
      targetLeftArmRotZ = 2.4;
      targetRightArmRotZ = -2.4;
      targetLeftArmRotX = -0.2;
      targetRightArmRotX = -0.2;
      
      // Jump oscillation
      targetBodyY = 0.9 + Math.max(0, Math.sin(t * 12)) * 0.35;
      
      // Leg bending in air
      targetLeftLegRotX = -0.2;
      targetRightLegRotX = -0.2;

      // Face: Extreme joy expression
      targetLbrowRotZ = 0.18;
      targetRbrowRotZ = -0.18;
      targetLbrowY = 0.088;
      targetRbrowY = 0.088;
      targetMouthScaleX = 1.8;
      targetMouthScaleY = 1.8;
      targetMouthRotZ = Math.PI; // big smile
      targetLeyeScaleY = 0.25; // happy squint
      targetReyeScaleY = 0.25;
      
    } else if (targetAnimation === 'point') {
      // Point left arm forward
      targetLeftArmRotX = -Math.PI / 2; // point forward
      targetLeftArmRotZ = 0.2;
      
      // Right arm rests
      targetRightArmRotX = Math.sin(t * 1.5) * 0.05;
      targetRightArmRotZ = -0.1;
      
      targetBodyY = 0.9 + Math.sin(t * 1.8) * 0.02;

      // Face: Surprise / interest expression
      targetLbrowY = 0.092;
      targetLbrowRotZ = 0.15;
      targetRbrowY = 0.06;
      targetRbrowRotZ = -0.05;
      targetMouthScaleX = 0.8;
      targetMouthScaleY = 0.8;
      targetMouthRotZ = 0; // surprised 'O'
      targetLeyeScaleY = 1.25;
      targetReyeScaleY = 1.25;
      targetLeyeScaleX = 1.25;
      targetReyeScaleX = 1.25;
    }

    // Blinking logic (independent of animation states except happy squint)
    if (targetAnimation !== 'celebrate') {
      if (!characterRef.current.userData.blinkTimer) {
        characterRef.current.userData.blinkTimer = t + Math.random() * 4 + 2;
        characterRef.current.userData.isBlinking = false;
        characterRef.current.userData.blinkDuration = 0.12;
      }

      if (t > characterRef.current.userData.blinkTimer) {
        characterRef.current.userData.isBlinking = true;
        if (t > characterRef.current.userData.blinkTimer + characterRef.current.userData.blinkDuration) {
          characterRef.current.userData.isBlinking = false;
          characterRef.current.userData.blinkTimer = t + Math.random() * 4 + 2;
        }
      }

      if (characterRef.current.userData.isBlinking) {
        targetLeyeScaleY = 0.1;
        targetReyeScaleY = 0.1;
      }
    }

    // 3. Apply smooth interpolation (lerp) to refs
    if (bodyRef.current) {
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, targetBodyY, lerpSpeed);
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, targetBodyRotX, lerpSpeed);
    }
    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetHeadRotY, lerpSpeed);
    }
    if (leftLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, targetLeftLegRotX, lerpSpeed);
    }
    if (rightLegRef.current) {
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, targetRightLegRotX, lerpSpeed);
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, targetLeftArmRotX, lerpSpeed);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, targetLeftArmRotZ, lerpSpeed);
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, targetRightArmRotX, lerpSpeed);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, targetRightArmRotZ, lerpSpeed);
    }

    // Lerp Face Components
    if (leftEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, targetLeyeScaleY, lerpSpeed);
      leftEyeRef.current.scale.x = THREE.MathUtils.lerp(leftEyeRef.current.scale.x, targetLeyeScaleX, lerpSpeed);
    }
    if (rightEyeRef.current) {
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, targetReyeScaleY, lerpSpeed);
      rightEyeRef.current.scale.x = THREE.MathUtils.lerp(rightEyeRef.current.scale.x, targetReyeScaleX, lerpSpeed);
    }
    if (leftEyebrowRef.current) {
      leftEyebrowRef.current.position.y = THREE.MathUtils.lerp(leftEyebrowRef.current.position.y, targetLbrowY, lerpSpeed);
      leftEyebrowRef.current.rotation.z = THREE.MathUtils.lerp(leftEyebrowRef.current.rotation.z, targetLbrowRotZ, lerpSpeed);
    }
    if (rightEyebrowRef.current) {
      rightEyebrowRef.current.position.y = THREE.MathUtils.lerp(rightEyebrowRef.current.position.y, targetRbrowY, lerpSpeed);
      rightEyebrowRef.current.rotation.z = THREE.MathUtils.lerp(rightEyebrowRef.current.rotation.z, targetRbrowRotZ, lerpSpeed);
    }
    if (mouthRef.current) {
      mouthRef.current.position.y = THREE.MathUtils.lerp(mouthRef.current.position.y, targetMouthY, lerpSpeed);
      mouthRef.current.scale.x = THREE.MathUtils.lerp(mouthRef.current.scale.x, targetMouthScaleX, lerpSpeed);
      mouthRef.current.scale.y = THREE.MathUtils.lerp(mouthRef.current.scale.y, targetMouthScaleY, lerpSpeed);
      mouthRef.current.rotation.z = THREE.MathUtils.lerp(mouthRef.current.rotation.z, targetMouthRotZ, lerpSpeed);
    }

    // 4. Animate Scarf segments with wave physics
    const waveFreq = targetAnimation === 'run' ? 15 : (targetAnimation === 'walk' ? 9 : 4);
    const waveAmp = targetAnimation === 'run' ? 0.35 : (targetAnimation === 'walk' ? 0.2 : 0.08);

    if (scarfSegment1.current) {
      scarfSegment1.current.rotation.z = Math.sin(t * waveFreq) * waveAmp;
      scarfSegment1.current.rotation.x = Math.cos(t * waveFreq * 0.5) * waveAmp * 0.5;
    }
    if (scarfSegment2.current) {
      scarfSegment2.current.rotation.z = Math.sin(t * waveFreq - 0.8) * waveAmp;
      scarfSegment2.current.rotation.x = Math.cos(t * waveFreq * 0.5 - 0.4) * waveAmp * 0.5;
    }
    if (scarfSegment3.current) {
      scarfSegment3.current.rotation.z = Math.sin(t * waveFreq - 1.6) * waveAmp;
    }

    // 5. Sway lantern gently
    if (lanternRef.current) {
      const lanternSway = targetAnimation === 'run' ? 0.35 : (targetAnimation === 'walk' ? 0.15 : 0.04);
      lanternRef.current.rotation.x = Math.sin(t * (waveFreq - 1)) * lanternSway;
      lanternRef.current.rotation.z = Math.cos(t * (waveFreq - 1) * 0.5) * lanternSway;
    }
  });

  return (
    <group ref={characterRef} position={[0, 0, 0]} castShadow receiveShadow>
      {/* 
        HIERARCHICAL STRUCTURING:
        Main coordinate center is on the ground between the character's feet.
      */}

      {/* LEFT LEG */}
      <group ref={leftLegRef} position={[-0.18, 0.45, 0]}>
        <mesh castShadow receiveShadow>
          <capsuleGeometry args={[0.08, 0.4, 4, 8]} />
          <meshStandardMaterial color="#2d2d30" roughness={0.8} />
        </mesh>
        {/* Foot shoe */}
        <mesh position={[0, -0.22, 0.05]} castShadow>
          <boxGeometry args={[0.12, 0.08, 0.18]} />
          <meshStandardMaterial color="#4a3e3d" roughness={0.7} />
        </mesh>
      </group>

      {/* RIGHT LEG */}
      <group ref={rightLegRef} position={[0.18, 0.45, 0]}>
        <mesh castShadow receiveShadow>
          <capsuleGeometry args={[0.08, 0.4, 4, 8]} />
          <meshStandardMaterial color="#2d2d30" roughness={0.8} />
        </mesh>
        {/* Foot shoe */}
        <mesh position={[0, -0.22, 0.05]} castShadow>
          <boxGeometry args={[0.12, 0.08, 0.18]} />
          <meshStandardMaterial color="#4a3e3d" roughness={0.7} />
        </mesh>
      </group>

      {/* TORSO & UPPER BODY */}
      <group ref={bodyRef} position={[0, 0.9, 0]}>
        {/* Torso jacket */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.22, 0.18, 0.5, 8]} />
          <meshStandardMaterial color="#f06292" roughness={0.6} /> {/* Bright Ghibli-esque pink-orange coat */}
        </mesh>

        {/* BACKPACK */}
        <mesh position={[0, 0.05, -0.18]} castShadow>
          <boxGeometry args={[0.28, 0.35, 0.14]} />
          <meshStandardMaterial color="#8d6e63" roughness={0.8} />
        </mesh>
        {/* Backpack straps */}
        <mesh position={[0.12, 0.05, 0.03]} castShadow>
          <boxGeometry args={[0.03, 0.3, 0.1]} />
          <meshStandardMaterial color="#5d4037" />
        </mesh>
        <mesh position={[-0.12, 0.05, 0.03]} castShadow>
          <boxGeometry args={[0.03, 0.3, 0.1]} />
          <meshStandardMaterial color="#5d4037" />
        </mesh>

        {/* SCARF COLLAR (Around neck) */}
        <mesh position={[0, 0.28, 0]} castShadow>
          <torusGeometry args={[0.14, 0.05, 8, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#fdd835" roughness={0.5} /> {/* Golden scarf */}
        </mesh>

        {/* SCARF TAILS (Procedurally waving) */}
        <group position={[0.08, 0.24, -0.1]} ref={scarfSegment1}>
          <mesh castShadow position={[0, 0, -0.05]}>
            <boxGeometry args={[0.05, 0.04, 0.12]} />
            <meshStandardMaterial color="#fdd835" roughness={0.5} />
          </mesh>
          <group position={[0, 0, -0.1]} ref={scarfSegment2}>
            <mesh castShadow position={[0, 0, -0.05]}>
              <boxGeometry args={[0.045, 0.035, 0.1]} />
              <meshStandardMaterial color="#fbc02d" roughness={0.5} />
            </mesh>
            <group position={[0, 0, -0.09]} ref={scarfSegment3}>
              <mesh castShadow position={[0, 0, -0.05]}>
                <boxGeometry args={[0.04, 0.03, 0.08]} />
                <meshStandardMaterial color="#f9a825" roughness={0.5} />
              </mesh>
            </group>
          </group>
        </group>

        {/* HEAD */}
        <group ref={headRef} position={[0, 0.44, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.18, 12, 12]} />
            <meshStandardMaterial color="#ffe082" roughness={0.8} /> {/* Stylized skin/face */}
          </mesh>
          
          {/* Eyes (Cute expressive eyes with scaling for blinking and emotion) */}
          <group ref={leftEyeRef} position={[-0.07, 0.02, 0.14]}>
            <mesh>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshBasicMaterial color="#212121" />
            </mesh>
          </group>
          <group ref={rightEyeRef} position={[0.07, 0.02, 0.14]}>
            <mesh>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshBasicMaterial color="#212121" />
            </mesh>
          </group>

          {/* Eyebrows */}
          <group ref={leftEyebrowRef} position={[-0.07, 0.07, 0.145]}>
            <mesh>
              <boxGeometry args={[0.045, 0.012, 0.01]} />
              <meshBasicMaterial color="#4e342e" />
            </mesh>
          </group>
          <group ref={rightEyebrowRef} position={[0.07, 0.07, 0.145]}>
            <mesh>
              <boxGeometry args={[0.045, 0.012, 0.01]} />
              <meshBasicMaterial color="#4e342e" />
            </mesh>
          </group>

          {/* Rosy Cheeks */}
          <mesh position={[-0.11, -0.03, 0.125]}>
            <sphereGeometry args={[0.024, 6, 6]} />
            <meshStandardMaterial color="#ff8a80" roughness={0.9} transparent opacity={0.65} emissive="#ff8a80" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0.11, -0.03, 0.125]}>
            <sphereGeometry args={[0.024, 6, 6]} />
            <meshStandardMaterial color="#ff8a80" roughness={0.9} transparent opacity={0.65} emissive="#ff8a80" emissiveIntensity={0.25} />
          </mesh>

          {/* Mouth */}
          <group ref={mouthRef} position={[0, -0.048, 0.145]} rotation={[0, 0, Math.PI]}>
            <mesh>
              <torusGeometry args={[0.022, 0.006, 6, 12, Math.PI]} />
              <meshBasicMaterial color="#d84315" />
            </mesh>
          </group>

          {/* Explorer Hat */}
          <group position={[0, 0.14, -0.02]} rotation={[-0.05, 0, 0]}>
            {/* Hat brim */}
            <mesh castShadow>
              <cylinderGeometry args={[0.28, 0.28, 0.02, 12]} />
              <meshStandardMaterial color="#4e342e" roughness={0.9} />
            </mesh>
            {/* Hat dome */}
            <mesh position={[0, 0.08, 0]} castShadow>
              <cylinderGeometry args={[0.15, 0.17, 0.15, 12]} />
              <meshStandardMaterial color="#4e342e" roughness={0.9} />
            </mesh>
            {/* Hat Ribbon */}
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.155, 0.175, 0.03, 12]} />
              <meshStandardMaterial color="#fdd835" />
            </mesh>
          </group>
        </group>

        {/* LEFT ARM */}
        <group ref={leftArmRef} position={[-0.26, 0.18, 0]}>
          <mesh castShadow position={[0, -0.15, 0]}>
            <capsuleGeometry args={[0.06, 0.26, 4, 8]} />
            <meshStandardMaterial color="#f06292" roughness={0.6} />
          </mesh>
          {/* Hand */}
          <mesh position={[0, -0.28, 0]} castShadow>
            <sphereGeometry args={[0.045, 6, 6]} />
            <meshStandardMaterial color="#ffe082" />
          </mesh>
        </group>

        {/* RIGHT ARM & LANTERN */}
        <group ref={rightArmRef} position={[0.26, 0.18, 0]}>
          <mesh castShadow position={[0, -0.15, 0]}>
            <capsuleGeometry args={[0.06, 0.26, 4, 8]} />
            <meshStandardMaterial color="#f06292" roughness={0.6} />
          </mesh>
          
          {/* Hand holding lantern */}
          <mesh position={[0, -0.28, 0]} castShadow>
            <sphereGeometry args={[0.045, 6, 6]} />
            <meshStandardMaterial color="#ffe082" />
          </mesh>

          {/* LANTERN SYSTEM */}
          <group position={[0.05, -0.32, 0.12]} ref={lanternRef}>
            {/* Chain/handle hook */}
            <mesh castShadow position={[0, 0.12, 0]}>
              <torusGeometry args={[0.025, 0.006, 6, 8]} rotation={[Math.PI / 2, 0, 0]} />
              <meshStandardMaterial color="#3e2723" roughness={0.4} metalness={0.7} />
            </mesh>
            
            {/* Lantern Cap */}
            <mesh castShadow position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.01, 0.05, 0.02, 8]} />
              <meshStandardMaterial color="#3e2723" roughness={0.4} metalness={0.7} />
            </mesh>

            {/* Glowing Glass Core */}
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.032, 0.032, 0.08, 8]} />
              <meshStandardMaterial 
                color="#ffe082" 
                emissive="#ffb300" 
                emissiveIntensity={2.5} 
                transparent 
                opacity={0.85} 
              />
            </mesh>

            {/* Lantern Base */}
            <mesh castShadow position={[0, -0.04, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.02, 8]} />
              <meshStandardMaterial color="#3e2723" roughness={0.4} metalness={0.7} />
            </mesh>

            {/* REAL LIGHT SOURCE inside lantern */}
            <pointLight 
              color="#ffb300" 
              intensity={1.8} 
              distance={6} 
              decay={1.5} 
              castShadow 
              shadow-mapSize-width={512}
              shadow-mapSize-height={512}
              shadow-bias={-0.005}
            />
          </group>
        </group>
      </group>
    </group>
  );
}
