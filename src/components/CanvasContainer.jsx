import React, { Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';
import World from './World';
import { useJourney } from '../hooks/useJourney';

const THEME_COLORS = [
  new THREE.Color('#0b0816'), // Section 0: Indigo
  new THREE.Color('#060713'), // Section 1: Navy
  new THREE.Color('#040f13'), // Section 2: Dark Teal
  new THREE.Color('#040f16'), // Section 3: Dark Blue
  new THREE.Color('#0f0516'), // Section 4: Dark Purple
  new THREE.Color('#130d04'), // Section 5: Dark Amber
  new THREE.Color('#0c0616'), // Section 6: Deep Purple
];

function DynamicTheme() {
  const { currentSection } = useJourney();
  
  useFrame((state, delta) => {
    const targetColor = THEME_COLORS[currentSection] || THEME_COLORS[0];
    const lerpSpeed = 4 * delta;

    if (state.scene.background) {
      state.scene.background.lerp(targetColor, lerpSpeed);
    }
    if (state.scene.fog) {
      state.scene.fog.color.lerp(targetColor, lerpSpeed);
    }
  });

  return null;
}

export default function CanvasContainer({ 
  onCollectSkill, 
  onActivateProject,
  activeDoor,
  setActiveDoor,
  activeSkill,
  setActiveSkill,
}) {
  return (
    <div className="canvas-wrapper">
      <Canvas
        shadows
        camera={{ position: [0, 2, 8], fov: 42, near: 0.1, far: 50 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        onCreated={({ gl }) => {
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        {/* Atmosphere Background and Fog */}
        <color attach="background" args={['#0b0816']} />
        <fog attach="fog" args={['#0b0816', 3.5, 18]} />

        {/* Dynamic State Theme Updater */}
        <DynamicTheme />

        {/* Soft Global Illumination */}
        <ambientLight intensity={0.4} />
        
        {/* Soft Moon/Sky fill light */}
        <directionalLight
          position={[4, 8, 3]}
          intensity={0.4}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.002}
        />

        {/* Main 3D World */}
        <Suspense fallback={null}>
          <World
            onCollectSkill={onCollectSkill}
            onActivateProject={onActivateProject}
            activeDoor={activeDoor}
            setActiveDoor={setActiveDoor}
            activeSkill={activeSkill}
            setActiveSkill={setActiveSkill}
          />
        </Suspense>

        {/* Cinematic Post-Processing Effects */}
        <EffectComposer disableNormalPass>
          <Bloom 
            luminanceThreshold={0.25} 
            luminanceSmoothing={0.9} 
            intensity={1.05} 
            mipmapBlur
          />
          <ChromaticAberration 
            offset={new THREE.Vector2(0.0012, 0.0012)} 
          />
          <Vignette 
            eskil={false} 
            offset={0.2} 
            darkness={1.05} 
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
