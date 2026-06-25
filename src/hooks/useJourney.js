import { useState, useEffect } from 'react';

// Global mutable object for high-performance access in useFrame loops
export const journeyState = {
  currentSection: 0,     // 0 = Entry, 1 = About Me, 2 = Skills, 3 = Projects, 4 = Timeline, 5 = Achievements, 6 = Contact
  targetSection: 0,
  transitionProgress: 0, // 0 to 1, used for GSAP interpolations
  isTransitioning: false,
};

const listeners = new Set();

const updateListeners = () => {
  listeners.forEach((listener) => listener({ ...journeyState }));
};

export const goToSection = (sectionIndex) => {
  if (sectionIndex < 0 || sectionIndex > 6) return;
  if (journeyState.currentSection === sectionIndex) return;

  journeyState.targetSection = sectionIndex;
  journeyState.isTransitioning = true;
  journeyState.transitionProgress = 0;
  updateListeners();

  // Reset transitioning state after transition completes (typically 1.5s for camera travel)
  setTimeout(() => {
    journeyState.currentSection = sectionIndex;
    journeyState.isTransitioning = false;
    journeyState.transitionProgress = 1;
    updateListeners();
  }, 1600);
};

export function useJourney() {
  const [state, setState] = useState({ ...journeyState });

  useEffect(() => {
    const handleChange = (newState) => setState(newState);
    listeners.add(handleChange);
    return () => {
      listeners.delete(handleChange);
    };
  }, []);

  return {
    currentSection: state.currentSection,
    targetSection: state.targetSection,
    isTransitioning: state.isTransitioning,
    goToSection,
  };
}
