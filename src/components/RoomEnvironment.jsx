import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function RoomEnvironment({ activeSection = 0, activeSkill = null }) {
  const codeScreenCanvasRef = useRef(null);
  const steamRef = useRef();

  const logoImageRef = useRef(null);

  // Map skill names to logo paths
  const skillLogoPaths = {
    'React': '/react.png',
    'Node.js': '/node.png',
    'MongoDB': '/mongodb.png',
    'JavaScript': '/javascript.png',
    'Python': '/python.jpg',
  };

  // Pre-load active skill logo image
  React.useEffect(() => {
    const logoPath = skillLogoPaths[activeSkill];
    if (logoPath) {
      const img = new Image();
      img.src = logoPath;
      img.onload = () => {
        logoImageRef.current = img;
      };
      img.onerror = () => {
        logoImageRef.current = null;
      };
    } else {
      logoImageRef.current = null;
    }
  }, [activeSkill]);

  // Create a canvas texture dynamically for code text scrolling
  const canvasRef = useRef(document.createElement('canvas'));
  const textureRef = useRef(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#06060a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Set up texture
    const tex = new THREE.CanvasTexture(canvas);
    textureRef.current = tex;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Scroll code text on screen canvas
    if (canvasRef.current && textureRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'rgba(6, 6, 10, 0.15)'; // trails
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#00ffcc';
      ctx.font = '14px monospace';
      
      const lines = [
        `const dev = { name: "Adhil", role: "Developer" };`,
        `import { ThreeJS, React } from 'portfolio';`,
        `function buildRoom() { return <Workspace /> }`,
        `const status = "Initializing Story Portfolio...";`,
        `System.status: 60 FPS // activeSection: ${activeSection}`,
        `Camera.position.set([${state.camera.position.x.toFixed(2)}, ${state.camera.position.y.toFixed(2)}, ${state.camera.position.z.toFixed(2)}]);`,
        `GSAP.tweening: true; // render_loop: OK`,
        `const skills = ["React", "Three.js", "Node.js", "BI"];`
      ];

      // Draw random lines
      const activeLineIdx = Math.floor((t * 2) % lines.length);
      ctx.fillText(lines[activeLineIdx], 20, 40 + (activeLineIdx * 20));
      ctx.fillText(`console.log("Welcome to my workspace!");`, 20, 220);

      // Draw active logo on the right side of the screen
      if (logoImageRef.current) {
        ctx.fillStyle = 'rgba(6, 6, 10, 0.95)';
        ctx.fillRect(360, 20, 130, 130);
        ctx.strokeStyle = '#00ffcc';
        ctx.lineWidth = 2;
        ctx.strokeRect(360, 20, 130, 130);
        ctx.drawImage(logoImageRef.current, 370, 30, 110, 110);
      }
      
      textureRef.current.needsUpdate = true;
    }

    // Animate steam particles rising from coffee mug
    if (steamRef.current) {
      steamRef.current.children.forEach((particle, idx) => {
        const speed = 0.15 + (idx % 3) * 0.05;
        particle.position.y += speed * delta;
        // Bob side to side
        particle.position.x = Math.sin(t * 2 + idx) * 0.015;
        
        // Reset when too high
        if (particle.position.y > 0.4) {
          particle.position.y = 0;
        }
      });
    }
  });

  return (
    <group>
      {/* 1. ROOM STRUCTURE */}
      {/* Floor - Dark Polished Wood */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#0f0f15" roughness={0.5} metalness={0.1} />
      </mesh>
      
      {/* Flooring tile lines (adds rich detail) */}
      {Array.from({ length: 13 }).map((_, i) => {
        const offset = -6 + i;
        return (
          <group key={i}>
            {/* Horizontal grids */}
            <mesh position={[0, 0.001, offset]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[12, 0.012]} />
              <meshBasicMaterial color="#1f1f2e" transparent opacity={0.15} />
            </mesh>
            {/* Vertical grids */}
            <mesh position={[offset, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.012, 12]} />
              <meshBasicMaterial color="#1f1f2e" transparent opacity={0.15} />
            </mesh>
          </group>
        );
      })}

      {/* Back Wall */}
      <mesh position={[0, 3, -6]} receiveShadow>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial color="#0b0b0f" roughness={0.9} />
      </mesh>

      {/* Left Wall */}
      <mesh position={[-6, 3, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial color="#0a0a0e" roughness={0.9} />
      </mesh>

      {/* Right Wall */}
      <mesh position={[6, 3, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial color="#0a0a0e" roughness={0.9} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#040406" roughness={1.0} />
      </mesh>

      {/* 2. LED CORNER GLOW ACCENTS (AAA Game look) */}
      {/* Corner LED poles */}
      <mesh position={[-5.9, 3, -5.9]}>
        <cylinderGeometry args={[0.03, 0.03, 6, 4]} />
        <meshStandardMaterial 
          color="#a78bfa" 
          emissive="#a78bfa" 
          emissiveIntensity={1.2} 
        />
      </mesh>
      <mesh position={[5.9, 3, -5.9]}>
        <cylinderGeometry args={[0.03, 0.03, 6, 4]} />
        <meshStandardMaterial 
          color="#00e5ff" 
          emissive="#00e5ff" 
          emissiveIntensity={1.2} 
        />
      </mesh>

      {/* 3. MAIN WORKSPACE DESK SETUP */}
      <group position={[0, 0, -2.5]}>
        {/* Table top */}
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.06, 1.2]} />
          <meshStandardMaterial color="#1a120c" roughness={0.4} /> {/* Rich Mahogany */}
        </mesh>
        
        {/* Metal legs */}
        <mesh position={[-1.3, 0.36, 0.4]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.72, 8]} />
          <meshStandardMaterial color="#2d3748" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[1.3, 0.36, 0.4]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.72, 8]} />
          <meshStandardMaterial color="#2d3748" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[-1.3, 0.36, -0.4]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.72, 8]} />
          <meshStandardMaterial color="#2d3748" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[1.3, 0.36, -0.4]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.72, 8]} />
          <meshStandardMaterial color="#2d3748" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Dual Monitor Setup */}
        {/* Stand */}
        <mesh position={[0, 0.85, -0.3]} castShadow>
          <boxGeometry args={[0.4, 0.2, 0.2]} />
          <meshStandardMaterial color="#2d3748" metalness={0.7} />
        </mesh>
        <mesh position={[0, 1.05, -0.3]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.3]} />
          <meshStandardMaterial color="#1a202c" metalness={0.8} />
        </mesh>

        {/* Left Monitor Screen (Coding Terminal) */}
        <group position={[-0.45, 1.2, -0.2]} rotation={[0, 0.12, 0]}>
          {/* Frame */}
          <mesh castShadow>
            <boxGeometry args={[0.8, 0.5, 0.03]} />
            <meshStandardMaterial color="#1a202c" roughness={0.5} />
          </mesh>
          {/* Screen Display */}
          {textureRef.current && (
            <mesh position={[0, 0, 0.017]}>
              <planeGeometry args={[0.77, 0.47]} />
              <meshBasicMaterial map={textureRef.current} />
            </mesh>
          )}
          {/* Light emission source */}
          <spotLight 
            color="#00ffcc" 
            intensity={1.2} 
            distance={3.5} 
            angle={0.6}
            position={[0, 0, 0.1]} 
            target-position={[0, -0.5, 0.8]} 
          />
        </group>

        {/* Right Monitor Screen (Portfolio Visuals / Interactive Hub) */}
        <group position={[0.45, 1.2, -0.2]} rotation={[0, -0.12, 0]}>
          {/* Frame */}
          <mesh castShadow>
            <boxGeometry args={[0.8, 0.5, 0.03]} />
            <meshStandardMaterial color="#1a202c" roughness={0.5} />
          </mesh>
          {/* Screen Display (Glowing graphical representation) */}
          <mesh position={[0, 0, 0.017]}>
            <planeGeometry args={[0.77, 0.47]} />
            <meshStandardMaterial 
              color="#a78bfa" 
              emissive="#a78bfa" 
              emissiveIntensity={1.8} 
              roughness={0.8} 
            />
          </mesh>
          {/* Light emission source */}
          <spotLight 
            color="#a78bfa" 
            intensity={1.5} 
            distance={3.5} 
            angle={0.6}
            position={[0, 0, 0.1]} 
            target-position={[0, -0.5, 0.8]} 
          />
        </group>

        {/* Keyboard */}
        <mesh position={[0, 0.76, 0.12]} castShadow>
          <boxGeometry args={[0.42, 0.015, 0.16]} />
          <meshStandardMaterial color="#2d3748" roughness={0.6} />
        </mesh>
        {/* Glowing LED stripe underneath keyboard */}
        <mesh position={[0, 0.75, 0.12]}>
          <boxGeometry args={[0.43, 0.005, 0.17]} />
          <meshBasicMaterial color="#00e5ff" />
        </mesh>

        {/* Mouse */}
        <mesh position={[0.3, 0.76, 0.14]} castShadow>
          <boxGeometry args={[0.05, 0.016, 0.08]} />
          <meshStandardMaterial color="#2d3748" roughness={0.5} />
        </mesh>

        {/* Coffee Mug */}
        <group position={[-0.32, 0.82, 0.18]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.1, 8]} />
            <meshStandardMaterial color="#f87171" roughness={0.4} /> {/* Pastel red mug */}
          </mesh>
          {/* Mug handle */}
          <mesh position={[-0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.02, 0.006, 6, 8]} />
            <meshStandardMaterial color="#f87171" />
          </mesh>
          {/* Coffee liquid */}
          <mesh position={[0, 0.045, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.01, 8]} />
            <meshStandardMaterial color="#3e2723" roughness={0.8} />
          </mesh>
          {/* Steam particle emitter */}
          <group ref={steamRef} position={[0, 0.06, 0]}>
            {Array.from({ length: 4 }).map((_, i) => (
              <mesh key={i} position={[0, i * 0.06, 0]}>
                <sphereGeometry args={[0.008 + (i * 0.003), 4, 4]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.3 - i * 0.06} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Desk Lamp */}
        <group position={[-1.1, 1.1, -0.3]}>
          {/* Base */}
          <mesh position={[0, -0.32, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.02, 10]} />
            <meshStandardMaterial color="#2d3748" metalness={0.5} />
          </mesh>
          {/* Lower Arm */}
          <mesh position={[0, -0.15, 0.05]} rotation={[0.4, 0, 0]} castShadow>
            <cylinderGeometry args={[0.015, 0.015, 0.35]} />
            <meshStandardMaterial color="#1a202c" metalness={0.7} />
          </mesh>
          {/* Upper Arm */}
          <mesh position={[0, 0.1, -0.05]} rotation={[-0.6, 0, 0]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.3]} />
            <meshStandardMaterial color="#1a202c" metalness={0.7} />
          </mesh>
          {/* Head cap */}
          <mesh position={[0, 0.22, -0.1]} rotation={[0.8, 0, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.08, 0.1]} />
            <meshStandardMaterial color="#2d3748" metalness={0.5} />
          </mesh>
          {/* Warm Bulb Light */}
          <mesh position={[0, 0.19, -0.12]} rotation={[0.8, 0, 0]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshBasicMaterial color="#ffd600" />
          </mesh>
          <spotLight 
            color="#ffd600" 
            intensity={1.5} 
            distance={3.5} 
            angle={0.7}
            position={[0, 0.19, -0.12]} 
            target-position={[0, -0.7, 0.3]} 
            castShadow
          />
        </group>

        {/* Developer Ergonomic Chair */}
        <group position={[0, 0.3, 0.7]} rotation={[0, Math.PI, 0]}>
          {/* Seat base */}
          <mesh position={[0, 0.15, 0]} castShadow>
            <boxGeometry args={[0.55, 0.08, 0.5]} />
            <meshStandardMaterial color="#1a202c" roughness={0.7} />
          </mesh>
          {/* Back rest */}
          <mesh position={[0, 0.5, -0.22]} rotation={[0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.48, 0.65, 0.08]} />
            <meshStandardMaterial color="#1a202c" roughness={0.7} />
          </mesh>
          {/* Stand pole */}
          <mesh position={[0, -0.12, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.42]} />
            <meshStandardMaterial color="#4a5568" metalness={0.8} />
          </mesh>
          {/* Legs base */}
          <mesh position={[0, -0.32, 0]} rotation={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.04, 5]} />
            <meshStandardMaterial color="#2d3748" metalness={0.8} />
          </mesh>
        </group>
      </group>

      {/* 4. WINDOW & OUTDOOR SKY GRADIENT */}
      {/* Let's place a beautiful glass window on the left wall to look futuristic */}
      <group position={[-5.99, 3, 0]} rotation={[0, Math.PI / 2, 0]}>
        {/* Frame */}
        <mesh>
          <boxGeometry args={[4.2, 3.2, 0.08]} />
          <meshStandardMaterial color="#1a202c" roughness={0.4} />
        </mesh>
        {/* Glass plane */}
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[4.0, 3.0]} />
          <meshStandardMaterial color="#00e5ff" transparent opacity={0.15} roughness={0.1} />
        </mesh>
        {/* Outer glowing night sky backdrop */}
        <mesh position={[0, 0, -0.1]}>
          <planeGeometry args={[4.2, 3.2]} />
          <meshBasicMaterial color="#020206" />
        </mesh>
        {/* Grid city horizon details */}
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[-1.8 + i * 0.5, -1.0 + (i % 3) * 0.3, -0.09]}>
            <boxGeometry args={[0.2, 0.4 + (i % 2) * 0.6, 0.01]} />
            <meshBasicMaterial color="#0f0f23" />
          </mesh>
        ))}
      </group>

      {/* 5. FLOATING DUST PARTICLES (Volumetric atmosphere) */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={120}
            array={new Float32Array(
              Array.from({ length: 360 }).map(() => (Math.random() - 0.5) * 10)
            )}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial 
          color="#a78bfa" 
          size={0.035} 
          sizeAttenuation={true} 
          transparent 
          opacity={0.4} 
        />
      </points>
    </group>
  );
}
