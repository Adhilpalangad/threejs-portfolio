import React, { Component, useRef, useState, useEffect, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

// public Ready Player Me avatar GLB URL
const RPM_AVATAR_URL = 'https://models.readyplayer.me/661feb3563b4a87a148eb0df.glb?textureSizeLimit=1024';

// React Error Boundary to catch network/GLTF load failures
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    console.warn("ReadyPlayerMe avatar failed to load, switching to fallback:", error);
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Custom hook to animate avatar bones procedurally
function useAvatarAnimation(bonesRef, animationState, rpmLoaded) {
  useFrame((state, delta) => {
    const bones = bonesRef.current;
    if (!bones.hips) return;

    const t = state.clock.getElapsedTime();
    const lerpSpeed = 8 * delta;

    // Reset default rotations
    let targetHipsY = rpmLoaded ? 0.95 : 0.95;
    let targetHipsRotX = 0;
    let targetSpineRotX = 0;
    let targetNeckRotX = 0;
    let targetHeadRotY = 0;
    let targetLeftUpLegX = 0;
    let targetLeftLegX = 0;
    let targetRightUpLegX = 0;
    let targetRightLegX = 0;
    let targetLeftArmX = 0.1;
    let targetLeftArmZ = 0.1;
    let targetLeftForeArmX = 0;
    let targetRightArmX = -0.1;
    let targetRightArmZ = -0.1;
    let targetRightForeArmX = 0;

    // Evaluate active state animations
    if (animationState === 'sitting') {
      targetHipsY = rpmLoaded ? 0.55 : 0.55;
      targetHipsRotX = 0.05;
      targetSpineRotX = 0.12;
      targetLeftUpLegX = -Math.PI / 2;
      targetLeftLegX = Math.PI / 2.2;
      targetRightUpLegX = -Math.PI / 2;
      targetRightLegX = Math.PI / 2.2;
      
      // Arms resting on desk
      targetLeftArmX = -Math.PI / 4;
      targetLeftArmZ = 0.2;
      targetLeftForeArmX = -Math.PI / 5;
      targetRightArmX = -Math.PI / 4;
      targetRightArmZ = -0.2;
      targetRightForeArmX = -Math.PI / 5;

      // Slow head tracking
      targetHeadRotY = Math.sin(t * 0.4) * 0.15;
    } 
    else if (animationState === 'typing') {
      targetHipsY = rpmLoaded ? 0.55 : 0.55;
      targetHipsRotX = 0.08;
      targetSpineRotX = 0.15;
      targetLeftUpLegX = -Math.PI / 2;
      targetLeftLegX = Math.PI / 2.2;
      targetRightUpLegX = -Math.PI / 2;
      targetRightLegX = Math.PI / 2.2;

      // Hands typing on keyboard
      targetLeftArmX = -Math.PI / 3 + Math.sin(t * 15) * 0.03;
      targetLeftArmZ = 0.1 + Math.cos(t * 15) * 0.02;
      targetLeftForeArmX = -Math.PI / 6;

      targetRightArmX = -Math.PI / 3 + Math.cos(t * 17) * 0.03;
      targetRightArmZ = -0.1 + Math.sin(t * 17) * 0.02;
      targetRightForeArmX = -Math.PI / 6;

      targetHeadRotY = Math.sin(t * 0.3) * 0.08;
    }
    else if (animationState === 'walk') {
      const walkSpeed = 12.0;
      const walkAmp = 0.45;
      
      // Swing legs
      targetLeftUpLegX = Math.sin(t * walkSpeed) * walkAmp;
      targetLeftLegX = Math.max(0, -Math.sin(t * walkSpeed - 1.2)) * walkAmp;
      targetRightUpLegX = -Math.sin(t * walkSpeed) * walkAmp;
      targetRightLegX = Math.max(0, Math.sin(t * walkSpeed - 1.2)) * walkAmp;

      // Swing arms
      targetLeftArmX = -Math.sin(t * walkSpeed) * walkAmp * 0.8;
      targetRightArmX = Math.sin(t * walkSpeed) * walkAmp * 0.8;
      targetLeftArmZ = 0.15;
      targetRightArmZ = -0.15;

      // Body bob
      targetHipsY = (rpmLoaded ? 0.95 : 0.95) + Math.abs(Math.sin(t * walkSpeed)) * 0.06;
      targetHipsRotX = 0.05;
      targetSpineRotX = 0.03;
    }
    else if (animationState === 'point') {
      targetHipsY = rpmLoaded ? 0.95 : 0.95;
      
      // Point with right arm
      targetRightArmX = -Math.PI / 1.8;
      targetRightArmZ = -Math.PI / 6;
      targetRightForeArmX = -Math.PI / 8;

      // Left arm rests
      targetLeftArmX = Math.sin(t * 1.5) * 0.05;
      targetLeftArmZ = 0.1;

      // Neck bends towards target
      targetNeckRotX = 0.05;
      targetHeadRotY = -Math.PI / 8 + Math.sin(t * 0.5) * 0.05;
    }
    else if (animationState === 'wave') {
      targetHipsY = rpmLoaded ? 0.95 : 0.95;
      
      // Raise right arm and wave
      targetRightArmX = -Math.PI / 1.1;
      targetRightArmZ = -Math.PI / 4 + Math.sin(t * 12) * 0.25;
      targetRightForeArmX = -Math.PI / 8;

      // Left arm rests
      targetLeftArmX = 0.1;
      targetLeftArmZ = 0.1;

      // Smile / head tilt
      targetNeckRotX = -0.05;
      targetHeadRotY = Math.sin(t * 0.8) * 0.08;
    }
    else {
      // Idle Breathing
      targetHipsY = (rpmLoaded ? 0.95 : 0.95) + Math.sin(t * 1.5) * 0.015;
      targetSpineRotX = 0.02 + Math.sin(t * 1.5) * 0.01;
      targetLeftArmX = 0.08 + Math.sin(t * 1.2) * 0.04;
      targetRightArmX = -0.08 - Math.sin(t * 1.2) * 0.04;
      targetHeadRotY = Math.sin(t * 0.3) * 0.12;
    }

    // Apply procedural lerp to bones safely
    if (bones.hips) {
      bones.hips.position.y = THREE.MathUtils.lerp(bones.hips.position.y, targetHipsY, lerpSpeed);
      bones.hips.rotation.x = THREE.MathUtils.lerp(bones.hips.rotation.x, targetHipsRotX, lerpSpeed);
    }
    if (bones.spine) {
      bones.spine.rotation.x = THREE.MathUtils.lerp(bones.spine.rotation.x, targetSpineRotX, lerpSpeed);
    }
    if (bones.neck) {
      bones.neck.rotation.x = THREE.MathUtils.lerp(bones.neck.rotation.x, targetNeckRotX, lerpSpeed);
    }
    if (bones.head) {
      bones.head.rotation.y = THREE.MathUtils.lerp(bones.head.rotation.y, targetHeadRotY, lerpSpeed);
    }
    if (bones.leftUpLeg) {
      bones.leftUpLeg.rotation.x = THREE.MathUtils.lerp(bones.leftUpLeg.rotation.x, targetLeftUpLegX, lerpSpeed);
    }
    if (bones.leftLeg) {
      bones.leftLeg.rotation.x = THREE.MathUtils.lerp(bones.leftLeg.rotation.x, targetLeftLegX, lerpSpeed);
    }
    if (bones.rightUpLeg) {
      bones.rightUpLeg.rotation.x = THREE.MathUtils.lerp(bones.rightUpLeg.rotation.x, targetRightUpLegX, lerpSpeed);
    }
    if (bones.rightLeg) {
      bones.rightLeg.rotation.x = THREE.MathUtils.lerp(bones.rightLeg.rotation.x, targetRightLegX, lerpSpeed);
    }
    if (bones.leftArm) {
      bones.leftArm.rotation.x = THREE.MathUtils.lerp(bones.leftArm.rotation.x, targetLeftArmX, lerpSpeed);
      bones.leftArm.rotation.z = THREE.MathUtils.lerp(bones.leftArm.rotation.z, targetLeftArmZ, lerpSpeed);
    }
    if (bones.leftForeArm) {
      bones.leftForeArm.rotation.x = THREE.MathUtils.lerp(bones.leftForeArm.rotation.x, targetLeftForeArmX, lerpSpeed);
    }
    if (bones.rightArm) {
      bones.rightArm.rotation.x = THREE.MathUtils.lerp(bones.rightArm.rotation.x, targetRightArmX, lerpSpeed);
      bones.rightArm.rotation.z = THREE.MathUtils.lerp(bones.rightArm.rotation.z, targetRightArmZ, lerpSpeed);
    }
    if (bones.rightForeArm) {
      bones.rightForeArm.rotation.x = THREE.MathUtils.lerp(bones.rightForeArm.rotation.x, targetRightForeArmX, lerpSpeed);
    }
  });
}

function FallbackAvatar({ animationState }) {
  const bonesRef = useRef({
    hips: null, spine: null, neck: null, head: null,
    leftUpLeg: null, leftLeg: null, rightUpLeg: null, rightLeg: null,
    leftArm: null, leftForeArm: null, rightArm: null, rightForeArm: null
  });

  const pRefs = {
    hips: useRef(), spine: useRef(), neck: useRef(), head: useRef(),
    leftUpLeg: useRef(), leftLeg: useRef(), rightUpLeg: useRef(), rightLeg: useRef(),
    leftArm: useRef(), leftForeArm: useRef(), rightArm: useRef(), rightForeArm: useRef()
  };

  useEffect(() => {
    bonesRef.current.hips = pRefs.hips.current;
    bonesRef.current.spine = pRefs.spine.current;
    bonesRef.current.neck = pRefs.neck.current;
    bonesRef.current.head = pRefs.head.current;
    bonesRef.current.leftUpLeg = pRefs.leftUpLeg.current;
    bonesRef.current.leftLeg = pRefs.leftLeg.current;
    bonesRef.current.rightUpLeg = pRefs.rightUpLeg.current;
    bonesRef.current.rightLeg = pRefs.rightLeg.current;
    bonesRef.current.leftArm = pRefs.leftArm.current;
    bonesRef.current.leftForeArm = pRefs.leftForeArm.current;
    bonesRef.current.rightArm = pRefs.rightArm.current;
    bonesRef.current.rightForeArm = pRefs.rightForeArm.current;
  }, []);

  useAvatarAnimation(bonesRef, animationState, false);

  return (
    <group dispose={null}>
      <group ref={pRefs.hips} position={[0, 0.95, 0]}>
        {/* HIPS MESH */}
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.16, 8, 8]} />
          <meshStandardMaterial color="#272730" roughness={0.8} />
        </mesh>

        {/* LEFT LEG HIERARCHY */}
        <group ref={pRefs.leftUpLeg} position={[-0.14, -0.05, 0]}>
          <mesh castShadow position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.07, 0.06, 0.4, 6]} />
            <meshStandardMaterial color="#2d3748" roughness={0.7} />
          </mesh>
          <group ref={pRefs.leftLeg} position={[0, -0.4, 0]}>
            <mesh castShadow position={[0, -0.2, 0]}>
              <cylinderGeometry args={[0.06, 0.05, 0.4, 6]} />
              <meshStandardMaterial color="#2d3748" roughness={0.7} />
            </mesh>
            <mesh castShadow position={[0, -0.42, 0.06]}>
              <boxGeometry args={[0.08, 0.06, 0.16]} />
              <meshStandardMaterial color="#f7fafc" roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* RIGHT LEG HIERARCHY */}
        <group ref={pRefs.rightUpLeg} position={[0.14, -0.05, 0]}>
          <mesh castShadow position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.07, 0.06, 0.4, 6]} />
            <meshStandardMaterial color="#2d3748" roughness={0.7} />
          </mesh>
          <group ref={pRefs.rightLeg} position={[0, -0.4, 0]}>
            <mesh castShadow position={[0, -0.2, 0]}>
              <cylinderGeometry args={[0.06, 0.05, 0.4, 6]} />
              <meshStandardMaterial color="#2d3748" roughness={0.7} />
            </mesh>
            <mesh castShadow position={[0, -0.42, 0.06]}>
              <boxGeometry args={[0.08, 0.06, 0.16]} />
              <meshStandardMaterial color="#f7fafc" roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* SPINE / TORSO */}
        <group ref={pRefs.spine} position={[0, 0.12, 0]}>
          <mesh castShadow receiveShadow position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.18, 0.14, 0.38, 8]} />
            <meshStandardMaterial color="#4a5568" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.38, 0.02]}>
            <torusGeometry args={[0.08, 0.015, 6, 8]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>

          {/* LEFT ARM HIERARCHY */}
          <group ref={pRefs.leftArm} position={[-0.22, 0.32, 0]}>
            <mesh castShadow position={[0, -0.15, 0]}>
              <cylinderGeometry args={[0.05, 0.045, 0.3, 6]} />
              <meshStandardMaterial color="#4a5568" />
            </mesh>
            <group ref={pRefs.leftForeArm} position={[0, -0.3, 0]}>
              <mesh castShadow position={[0, -0.12, 0]}>
                <cylinderGeometry args={[0.045, 0.04, 0.24, 6]} />
                <meshStandardMaterial color="#ffe082" />
              </mesh>
              <mesh position={[0, -0.24, 0]}>
                <sphereGeometry args={[0.04, 6, 6]} />
                <meshStandardMaterial color="#ffe082" roughness={0.8} />
              </mesh>
            </group>
          </group>

          {/* RIGHT ARM HIERARCHY */}
          <group ref={pRefs.rightArm} position={[0.22, 0.32, 0]}>
            <mesh castShadow position={[0, -0.15, 0]}>
              <cylinderGeometry args={[0.05, 0.045, 0.3, 6]} />
              <meshStandardMaterial color="#4a5568" />
            </mesh>
            <group ref={pRefs.rightForeArm} position={[0, -0.3, 0]}>
              <mesh castShadow position={[0, -0.12, 0]}>
                <cylinderGeometry args={[0.045, 0.04, 0.24, 6]} />
                <meshStandardMaterial color="#ffe082" />
              </mesh>
              <mesh position={[0, -0.24, 0]}>
                <sphereGeometry args={[0.04, 6, 6]} />
                <meshStandardMaterial color="#ffe082" roughness={0.8} />
              </mesh>
            </group>
          </group>

          {/* NECK & HEAD */}
          <group ref={pRefs.neck} position={[0, 0.39, 0]}>
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.04, 0.045, 0.08, 6]} />
              <meshStandardMaterial color="#ffe082" />
            </mesh>
            <group ref={pRefs.head} position={[0, 0.18, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.14, 12, 12]} />
                <meshStandardMaterial color="#ffe082" roughness={0.8} />
              </mesh>

              {/* Stylish Hair */}
              <group position={[0, 0.06, -0.02]}>
                <mesh castShadow position={[0, 0.06, -0.02]}>
                  <sphereGeometry args={[0.145, 10, 10]} />
                  <meshStandardMaterial color="#1a202c" roughness={0.9} />
                </mesh>
                <mesh castShadow position={[0, 0.13, 0.05]} rotation={[0.2, 0, 0]}>
                  <coneGeometry args={[0.08, 0.12, 4]} />
                  <meshStandardMaterial color="#1a202c" roughness={0.9} />
                </mesh>
                <mesh castShadow position={[-0.06, 0.11, 0.07]} rotation={[0.2, 0.1, -0.2]}>
                  <coneGeometry args={[0.06, 0.1, 4]} />
                  <meshStandardMaterial color="#1a202c" roughness={0.9} />
                </mesh>
                <mesh castShadow position={[0.06, 0.11, 0.07]} rotation={[0.2, -0.1, 0.2]}>
                  <coneGeometry args={[0.06, 0.1, 4]} />
                  <meshStandardMaterial color="#1a202c" roughness={0.9} />
                </mesh>
              </group>

              {/* Stylish Beard */}
              <mesh position={[0, -0.06, 0.04]} rotation={[0.1, 0, 0]}>
                <torusGeometry args={[0.1, 0.03, 6, 10, Math.PI]} />
                <meshStandardMaterial color="#2d3748" roughness={0.95} />
              </mesh>
              <mesh position={[0, -0.12, 0.06]} castShadow>
                <boxGeometry args={[0.05, 0.04, 0.04]} />
                <meshStandardMaterial color="#2d3748" roughness={0.95} />
              </mesh>

              {/* Expressive Face: Glasses */}
              <group position={[0, 0.02, 0.1]}>
                <mesh position={[-0.05, 0, 0.02]}>
                  <torusGeometry args={[0.03, 0.005, 4, 8]} />
                  <meshBasicMaterial color="#000000" />
                </mesh>
                <mesh position={[0.05, 0, 0.02]}>
                  <torusGeometry args={[0.03, 0.005, 4, 8]} />
                  <meshBasicMaterial color="#000000" />
                </mesh>
                <mesh position={[0, 0.01, 0.02]}>
                  <boxGeometry args={[0.04, 0.006, 0.006]} />
                  <meshBasicMaterial color="#000000" />
                </mesh>
              </group>

              {/* Eyes */}
              <mesh position={[-0.045, 0.01, 0.11]}>
                <sphereGeometry args={[0.012, 6, 6]} />
                <meshBasicMaterial color="#1a202c" />
              </mesh>
              <mesh position={[0.045, 0.01, 0.11]}>
                <sphereGeometry args={[0.012, 6, 6]} />
                <meshBasicMaterial color="#1a202c" />
              </mesh>

              {/* Smile */}
              <mesh position={[0, -0.05, 0.115]} rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.02, 0.004, 4, 8, Math.PI]} />
                <meshBasicMaterial color="#2d3748" />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

function RPMAvatarLoader({ animationState }) {
  const gltf = useGLTF(RPM_AVATAR_URL, true);
  
  const bonesRef = useRef({
    hips: null, spine: null, neck: null, head: null,
    leftUpLeg: null, leftLeg: null, rightUpLeg: null, rightLeg: null,
    leftArm: null, leftForeArm: null, rightArm: null, rightForeArm: null
  });

  useEffect(() => {
    if (gltf && gltf.scene) {
      const scene = gltf.scene;
      bonesRef.current.hips = scene.getObjectByName('Hips');
      bonesRef.current.spine = scene.getObjectByName('Spine1') || scene.getObjectByName('Spine');
      bonesRef.current.neck = scene.getObjectByName('Neck');
      bonesRef.current.head = scene.getObjectByName('Head');
      bonesRef.current.leftUpLeg = scene.getObjectByName('LeftUpLeg');
      bonesRef.current.leftLeg = scene.getObjectByName('LeftLeg');
      bonesRef.current.rightUpLeg = scene.getObjectByName('RightUpLeg');
      bonesRef.current.rightLeg = scene.getObjectByName('RightLeg');
      bonesRef.current.leftArm = scene.getObjectByName('LeftArm');
      bonesRef.current.leftForeArm = scene.getObjectByName('LeftForeArm');
      bonesRef.current.rightArm = scene.getObjectByName('RightArm');
      bonesRef.current.rightForeArm = scene.getObjectByName('RightForeArm');

      scene.scale.setScalar(0.95);
      scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    }
  }, [gltf]);

  useAvatarAnimation(bonesRef, animationState, true);

  return (
    <group dispose={null}>
      <primitive object={gltf.scene} />
    </group>
  );
}

export default function DeveloperAvatar({ 
  animationState = 'idle',
  transitionProgress = 1.0,
}) {
  return (
    <ErrorBoundary fallback={<FallbackAvatar animationState={animationState} />}>
      <Suspense fallback={<FallbackAvatar animationState={animationState} />}>
        <RPMAvatarLoader animationState={animationState} />
      </Suspense>
    </ErrorBoundary>
  );
}
