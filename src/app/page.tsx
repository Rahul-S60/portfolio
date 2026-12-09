'use client';

import { Scene01Void } from '@/scenes/Scene01Void';
import { Scene02Consciousness } from '@/scenes/Scene02Consciousness';
import { useEffect, useState } from 'react';

export default function Home() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      // Calculate scroll progress from 0 to 1
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress(window.scrollY / totalScroll);
      } else {
        setScrollProgress(0);
      }
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // init
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <main className="relative bg-background h-[400vh]">
      {/* 
        Phase 5: The 3D Sphere Galaxy -> Mind Map.
        The visual viewport is sticky and stays full screen.
      */}
      <div className="sticky top-0 h-screen w-full overflow-hidden z-0">
        <Scene02Consciousness scrollProgress={scrollProgress} />
      </div>
      
      {/* 
        The Void typography overlays the engine (0-9s transition).
        This only matters at initial load.
      */}
      <div className="fixed inset-0 z-50 pointer-events-none">
        <Scene01Void />
      </div>

    </main>
  );
}
