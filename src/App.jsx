import React, { useState, useEffect } from 'react';
import CanvasContainer from './components/CanvasContainer';
import OverlayUI from './components/OverlayUI';
import { useJourney } from './hooks/useJourney';

export default function App() {
  const { currentSection } = useJourney();
  
  // Custom interactive tracking states
  const [skillsCollected, setSkillsCollected] = useState([]);
  const [activeSkill, setActiveSkill] = useState(null); // shared active skill
  const [projectsRepaired, setProjectsRepaired] = useState([]);
  const [activeDoor, setActiveDoor] = useState(null); // shared door state
  const [loading, setLoading] = useState(true);

  // Auto close loading screen after 2 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleCollectSkill = (skillName) => {
    setActiveSkill(skillName);
    setSkillsCollected((prev) => {
      if (prev.includes(skillName)) return prev;
      return [...prev, skillName];
    });
  };

  const handleActivateProject = (projIndex) => {
    setProjectsRepaired((prev) => {
      if (prev.includes(projIndex)) return prev;
      return [...prev, projIndex];
    });
  };

  return (
    <div className={`journey-workspace theme-section-${currentSection}`}>
      {/* 1. INITIAL LOADER SCREEN */}
      {loading && (
        <div className="loading-screen">
          <div className="loader-spinner"></div>
          <div className="loading-text">CONNECTING WORKSPACE</div>
          <div className="loading-sub">CREATING ADHIL'S 3D PORTFOLIO</div>
        </div>
      )}

      {/* 2. THREE.JS 3D CANVAS */}
      <CanvasContainer
        onCollectSkill={handleCollectSkill}
        onActivateProject={handleActivateProject}
        activeDoor={activeDoor}
        setActiveDoor={setActiveDoor}
        activeSkill={activeSkill}
        setActiveSkill={setActiveSkill}
      />

      {/* 3. HUD UI OVERLAY */}
      <OverlayUI
        skillsCollected={skillsCollected}
        projectsRepaired={projectsRepaired}
        activeDoor={activeDoor}
        setActiveDoor={setActiveDoor}
        activeSkill={activeSkill}
        setActiveSkill={setActiveSkill}
        onCollectSkill={handleCollectSkill}
      />
    </div>
  );
}
