'use client';

import { Canvas } from '@react-three/fiber';
import { Suspense, useEffect, useState } from 'react';
import { MindMap3D } from './MindMap3D';
import { Loader2 } from 'lucide-react';

interface Props {
  scrollProgress: number;
  reducedMotion?: boolean;
}

export function Scene02Consciousness({ scrollProgress, reducedMotion = false }: Props) {
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!mounted) return null;

  return (
    <section 
      className="relative w-full h-[100vh] bg-[#010203] overflow-hidden" 
      aria-label="Scene 02: Planetary Mind Map"
    >
      <Canvas
        camera={{ position: [0, 0, 50], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#010203']} />
        <fog attach="fog" args={['#010203', 20, 100]} />
        <Suspense fallback={null}>
          <MindMap3D scrollProgress={scrollProgress} reducedMotion={reducedMotion} isMobile={isMobile} />
        </Suspense>
      </Canvas>

      {/* HTML OVERLAYS / LABELS CAN GO HERE */}
      <div 
        className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ${
          scrollProgress > 0.8 ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Labels are rendered in PlanetWorld via Html component */}
      </div>
    </section>
  );
}
