'use client';

import { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLDS, MOBILE_WORLDS } from './mindMapConfig';
import { PlanetWorld } from './PlanetWorld';
import { GalaxyParticles } from './GalaxyParticles';

interface Props {
  scrollProgress: number;
  isMobile: boolean;
  reducedMotion: boolean;
}

export function MindMap3D({ scrollProgress, isMobile, reducedMotion }: Props) {
  const { camera, pointer } = useThree();
  const [hoveredWorld, setHoveredWorld] = useState<string | null>(null);

  // Group for the entire universe so we can rotate/parallax it
  const universeRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.PointLight>(null);
  const timeRef = useRef(0);

  const activeWorlds = isMobile ? MOBILE_WORLDS : WORLDS;

  useFrame((state, delta) => {
    timeRef.current += delta;
    // 1. Camera Cinematic Movement
    // The camera starts far away (z=50) for the Galaxy.
    // As the Mind Map forms, the camera pushes IN dramatically (z=25).
    const startZ = 45;
    const endZ = isMobile ? 35 : 22;
    
    // Smooth step for camera interpolation
    const morphT = Math.max(0, Math.min(1, (scrollProgress - 0.2) / 0.6));
    const smoothT = morphT * morphT * (3 - 2 * morphT);
    
    const targetZ = startZ + (endZ - startZ) * smoothT;
    camera.position.z += (targetZ - camera.position.z) * 2 * delta;

    // 2. Mouse Parallax (Subtle)
    if (universeRef.current && !reducedMotion) {
      // Parallax is stronger when the Mind Map is fully formed
      const parallaxStrength = 0.5 + smoothT * 1.5;
      
      const targetRotationX = (pointer.y * 0.15) * parallaxStrength;
      const targetRotationY = (pointer.x * 0.15) * parallaxStrength;

      universeRef.current.rotation.x += (targetRotationX - universeRef.current.rotation.x) * 2 * delta;
      universeRef.current.rotation.y += (targetRotationY - universeRef.current.rotation.y) * 2 * delta;
    }

    // 3. Global Universe Rotation (Galaxy Spin)
    if (universeRef.current && !reducedMotion && scrollProgress < 0.8) {
      // Rotate the entire galaxy slowly, slowing down as mind map forms
      universeRef.current.rotation.y -= delta * 0.05 * (1 - smoothT);
    }
    
    // 4. Core Light Pulse
    if (coreRef.current) {
      coreRef.current.intensity = 1.0 + Math.sin(timeRef.current * 2) * 0.2;
    }
  });

  return (
    <>
      <color attach="background" args={['#010203']} />
      {/* 
        Extremely dim ambient light so the unlit sides of the planets aren't pure black.
        We want them near-black, not absolute 0.
      */}
      <ambientLight intensity={0.02} color="#ffffff" />
      
      {/* 
        Central Consciousness Core (The only strong light source).
        Placed perfectly at 0,0,0. This casts accurate rim light on all planets!
      */}
      <pointLight 
        ref={coreRef}
        position={[0, 0, 0]} 
        color="#ffcc88" 
        intensity={1.2} 
        distance={100}
        decay={1.5}
      />

      <group ref={universeRef}>
        <GalaxyParticles 
          scrollProgress={scrollProgress}
          isMobile={isMobile}
          worlds={activeWorlds}
          reducedMotion={reducedMotion}
        />

        {activeWorlds.map(config => (
          <PlanetWorld 
            key={config.id}
            config={config}
            scrollProgress={scrollProgress}
            isMobile={isMobile}
            onHover={setHoveredWorld}
            hoveredId={hoveredWorld}
          />
        ))}
      </group>
    </>
  );
}
