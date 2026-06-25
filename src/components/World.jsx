import React, { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';

import DeveloperAvatar from './DeveloperAvatar';
import RoomEnvironment from './RoomEnvironment';
import Bookshelf from './Bookshelf';
import ProjectDoors from './ProjectDoors';
import TimelineWall from './TimelineWall';
import AchievementsArea from './AchievementsArea';
import ContactCorner from './ContactCorner';

import { useJourney } from '../hooks/useJourney';
import { soundCtrl } from '../utils/SoundController';

export default function World({ 
  onCollectSkill, 
  onActivateProject,
  activeDoor,
  setActiveDoor,
  activeSkill,
  setActiveSkill,
}) {
  const { currentSection } = useJourney();
  const { camera } = useThree();

  // Camera animation targets (tracked as refs for GSAP interpolation)
  const cameraTargetPos = useRef(new THREE.Vector3(0, 3.5, 9.5));
  const cameraLookAt = useRef(new THREE.Vector3(0, 1.2, -1.5));

  // Hinge door rotation tracking
  const [entranceDoorOpen, setEntranceDoorOpen] = useState(false);
  const leftEntranceDoor = useRef();
  const rightEntranceDoor = useRef();

  // Avatar position and state tracking
  const [avatarPos, setAvatarPos] = useState([0, 0, -1.8]);
  const [avatarRot, setAvatarRot] = useState([0, Math.PI, 0]);
  const [avatarAnim, setAvatarAnim] = useState('sitting'); // 'sitting', 'typing', 'walk', 'point', 'wave', 'idle'

  // Define section-specific coordinates
  // Position: [x, y, z] | Target: [x, y, z]
  const sectionCameras = [
    // Section 1: Entry (Outside looking in)
    { pos: [0, 2.0, 8.5], look: [0, 1.2, -1.5] },
    // Section 2: About Me (Close-up desk)
    { pos: [1.1, 1.32, -0.6], look: [-0.4, 1.15, -1.8] },
    // Section 3: Skills Shelf (Zoomed in on left wall shelf)
    { pos: [-3.0, 1.4, 1.1], look: [-5.4, 1.4, 0] },
    // Section 4: Project Doors (Focus on right wall doors)
    { pos: [1.8, 1.35, 1.2], look: [4.6, 1.1, 0] },
    // Section 5: Experience Wall (Zoomed corkboard on left-back)
    { pos: [-1.8, 1.45, -4.2], look: [-2.4, 1.55, -5.8] },
    // Section 6: Achievements Area (Zoomed right-back frames)
    { pos: [1.8, 1.45, -4.2], look: [2.4, 1.55, -5.8] },
    // Section 7: Contact Corner (Close shot of laptop)
    { pos: [2.2, 1.1, 2.5], look: [3.5, 1.05, 3.5] },
  ];

  // Effect to animate camera when section changes
  useEffect(() => {
    // Clean audio context initialization
    soundCtrl.updateAmbient(currentSection, 0.1);

    const config = sectionCameras[currentSection];
    if (!config) return;

    let targetPos = [...config.pos];
    let targetLook = [...config.look];

    // Handle Sci-Fi door triggers & avatar shifts per section
    if (currentSection === 0) {
      setEntranceDoorOpen(false);
      setAvatarPos([0, 0, -1.8]);
      setAvatarRot([0, 0, 0]); // sits facing the desk (forward -Z in avatar space)
      setAvatarAnim('sitting');
    } 
    else if (currentSection === 1) {
      setEntranceDoorOpen(true);
      // Stands up next to desk facing camera
      setAvatarPos([-0.5, 0, -1.6]);
      setAvatarRot([0, Math.PI / 1.1, 0]);
      setAvatarAnim('idle');
    }
    else if (currentSection === 2) {
      setEntranceDoorOpen(true);
      // Walks to bookshelf
      setAvatarPos([-3.8, 0, 0.2]);
      setAvatarRot([0, Math.PI / 2.5, 0]);
      setAvatarAnim('point');
    }
    else if (currentSection === 3) {
      setEntranceDoorOpen(true);
      // Walks to projects doors
      setAvatarPos([3.2, 0, 0.4]);
      setAvatarRot([0, -Math.PI / 2.5, 0]);
      setAvatarAnim('idle');

      // Adjust camera target if a specific project door is active/clicked
      if (activeDoor !== null) {
        const doorZ = -1.8 + activeDoor * 1.8;
        targetPos = [2.2, 1.25, doorZ];
        targetLook = [4.6, 1.25, doorZ];
      }
    }
    else if (currentSection === 4) {
      setEntranceDoorOpen(true);
      // Stands near the timeline wall pointing at corkboard
      setAvatarPos([-1.2, 0, -4.2]);
      setAvatarRot([0, Math.PI / 6, 0]);
      setAvatarAnim('point');
    }
    else if (currentSection === 5) {
      setEntranceDoorOpen(true);
      // Stands near achievements
      setAvatarPos([1.2, 0, -4.2]);
      setAvatarRot([0, -Math.PI / 6, 0]);
      setAvatarAnim('idle');
    }
    else if (currentSection === 6) {
      setEntranceDoorOpen(true);
      // Wave goodbye at Contact desk
      setAvatarPos([3.1, 0, 2.5]);
      setAvatarRot([0, -Math.PI / 4, 0]);
      setAvatarAnim('wave');
    }

    // GSAP Tween Camera Position
    gsap.to(cameraTargetPos.current, {
      x: targetPos[0],
      y: targetPos[1],
      z: targetPos[2],
      duration: 1.6,
      ease: 'power2.inOut',
    });

    // GSAP Tween Camera LookAt Target
    gsap.to(cameraLookAt.current, {
      x: targetLook[0],
      y: targetLook[1],
      z: targetLook[2],
      duration: 1.6,
      ease: 'power2.inOut',
    });

  }, [currentSection, activeDoor]);

  // Frame Loop
  useFrame((state, delta) => {
    // 1. Move camera smoothly to target pos & orientation
    camera.position.copy(cameraTargetPos.current);
    camera.lookAt(cameraLookAt.current);

    // 2. Animate sliding entrance sci-fi door sliders
    const doorSpeed = 4 * delta;
    if (leftEntranceDoor.current && rightEntranceDoor.current) {
      const targetX = entranceDoorOpen ? -1.3 : -0.45;
      leftEntranceDoor.current.position.x = THREE.MathUtils.lerp(
        leftEntranceDoor.current.position.x, 
        targetX, 
        doorSpeed
      );
      
      const targetRightX = entranceDoorOpen ? 1.3 : 0.45;
      rightEntranceDoor.current.position.x = THREE.MathUtils.lerp(
        rightEntranceDoor.current.position.x, 
        targetRightX, 
        doorSpeed
      );
    }
  });

  // Callbacks for HUD elements clicking
  const handleSelectBook = (book) => {
    soundCtrl.playChime();
    if (onCollectSkill) onCollectSkill(book.name);
  };

  const handleSelectDoor = (doorIndex) => {
    soundCtrl.playRepair();
    setActiveDoor(doorIndex);
    if (onActivateProject) onActivateProject(doorIndex);
  };

  return (
    <group>
      {/* 1. ROOM SHELL & CORE ACCENTS */}
      <RoomEnvironment activeSection={currentSection} activeSkill={activeSkill} />

      {/* 2. AUTOMATIC SLIDING ENTRANCE Sci-Fi DOORS (Position Z = 5.2) */}
      <group position={[0, 0, 5.2]}>
        {/* Left Slider panel */}
        <mesh ref={leftEntranceDoor} position={[-0.45, 1.0, 0]} castShadow>
          <boxGeometry args={[0.9, 2.0, 0.05]} />
          <meshStandardMaterial color="#1a1c23" metalness={0.7} roughness={0.4} />
        </mesh>
        {/* Right Slider panel */}
        <mesh ref={rightEntranceDoor} position={[0.45, 1.0, 0]} castShadow>
          <boxGeometry args={[0.9, 2.0, 0.05]} />
          <meshStandardMaterial color="#1a1c23" metalness={0.7} roughness={0.4} />
        </mesh>
        {/* Door frame arches */}
        <mesh position={[0, 2.05, 0]}>
          <boxGeometry args={[1.9, 0.1, 0.12]} />
          <meshStandardMaterial color="#2d3748" />
        </mesh>
      </group>

      {/* 3. WORKSPACE COMPONENT MODULES */}
      {/* Bookshelf */}
      <Bookshelf 
        active={currentSection === 2} 
        activeSkill={activeSkill}
        onSelectBook={handleSelectBook} 
      />

      {/* Project Doors */}
      <ProjectDoors 
        activeDoor={activeDoor} 
        onSelectDoor={handleSelectDoor} 
      />

      {/* Timeline Board */}
      <TimelineWall 
        active={currentSection === 4} 
        onSelectItem={(item) => {
          soundCtrl.playChime();
          // can trigger details overlays
        }} 
      />

      {/* Achievements floating frames */}
      <AchievementsArea 
        active={currentSection === 5} 
        onSelectFrame={(frame) => {
          soundCtrl.playChime();
        }} 
      />

      {/* Contact Corner */}
      <ContactCorner 
        active={currentSection === 6} 
        onSelectLaptop={() => {
          soundCtrl.playRepair();
        }} 
      />

      {/* 4. GUIDING AVATAR */}
      <group position={avatarPos} rotation={avatarRot}>
        <DeveloperAvatar 
          animationState={avatarAnim} 
        />
      </group>
    </group>
  );
}
