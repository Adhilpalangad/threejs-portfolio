import { useEffect, useState, useRef } from 'react';

// A global mutable object to prevent React re-renders on every scroll pixel change
export const scrollState = {
  progress: 0,       // current lerped progress (0 - 1)
  targetProgress: 0, // actual scroll target progress (0 - 1)
  speed: 0,          // current scroll speed/velocity
  activeScene: 0,    // current scene index (0 - 6)
};

export function useScrollProgress() {
  const [activeScene, setActiveScene] = useState(0);
  const lastScrollTime = useRef(Date.now());
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;

      const currentY = window.scrollY;
      const targetProgress = Math.max(0, Math.min(1, currentY / docHeight));
      scrollState.targetProgress = targetProgress;

      // Calculate raw speed
      const now = Date.now();
      const dt = Math.max(1, now - lastScrollTime.current) / 1000; // in seconds
      const dy = targetProgress - (lastScrollY.current / docHeight);
      
      const rawSpeed = Math.abs(dy) / dt;
      // Smooth/lerp speed slightly
      scrollState.speed = scrollState.speed * 0.8 + rawSpeed * 0.2;

      lastScrollTime.current = now;
      lastScrollY.current = currentY;

      // Determine active scene (divide 0 to 1 into 7 sections)
      // Section boundary layout:
      // Scene 1: 0 - 0.14
      // Scene 2: 0.14 - 0.28
      // Scene 3: 0.28 - 0.42
      // Scene 4: 0.42 - 0.57
      // Scene 5: 0.57 - 0.71
      // Scene 6: 0.71 - 0.85
      // Scene 7: 0.85 - 1.00
      const sceneIndex = Math.min(6, Math.floor(targetProgress * 7));
      if (sceneIndex !== scrollState.activeScene) {
        scrollState.activeScene = sceneIndex;
        setActiveScene(sceneIndex);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Lerp progress loop inside requestAnimationFrame for smooth visuals
    let animId;
    const updateLerp = () => {
      // Lerp progress towards targetProgress
      scrollState.progress += (scrollState.targetProgress - scrollState.progress) * 0.08;
      
      // Decay speed slowly when scrolling stops
      scrollState.speed *= 0.95;
      if (scrollState.speed < 0.001) scrollState.speed = 0;

      animId = requestAnimationFrame(updateLerp);
    };
    animId = requestAnimationFrame(updateLerp);

    // Initial run
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animId);
    };
  }, []);

  return { activeScene, scrollState };
}
