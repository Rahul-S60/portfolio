'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { createGalaxyEngine, GalaxyEngine } from './galaxyEngine';
import { Lightbulb, Code, Rocket, BookOpen, Globe, Users } from 'lucide-react';

const PLANETS = [
  { id: 'ideas', label: 'IDEAS', sub: 'IMAGINE EXPLORE SOLVE', icon: Lightbulb, top: '35%', left: '15%' },
  { id: 'code', label: 'CODE', sub: 'BUILD ITERATE IMPROVE', icon: Code, top: '25%', left: '35%' },
  { id: 'projects', label: 'PROJECTS', sub: 'CREATE DEPLOY IMPACT', icon: Rocket, top: '25%', left: '65%' },
  { id: 'people', label: 'PEOPLE', sub: 'COLLABORATE SHARE INSPIRE', icon: Users, top: '40%', left: '85%' },
  { id: 'learn', label: 'LEARN', sub: 'ADAPT GROW EVOLVE', icon: BookOpen, top: '65%', left: '25%' },
  { id: 'future', label: 'FUTURE', sub: 'INNOVATE SCALE BEYOND', icon: Globe, top: '65%', left: '75%' },
];

export function Scene03Identity() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const engineRef = useRef<GalaxyEngine | null>(null);
  const reducedMotion = useReducedMotion();

  const [hoveredPlanet, setHoveredPlanet] = useState<string | null>(null);

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const engine = createGalaxyEngine(canvasRef.current, reducedMotion);
    engineRef.current = engine;
    engine.start();

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      engine.resize(window.innerWidth, window.innerHeight, dpr);
    };
    
    // Initial size
    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      engine.destroy();
    };
  }, [reducedMotion]);

  return (
    <section 
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden bg-background"
      aria-label="Scene 03: The Galaxy"
    >
      {/* Background Canvas */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 block w-full h-full pointer-events-none z-0"
      />

      {/* Ambient Typography */}
      <div className="absolute inset-0 z-10 pointer-events-none p-12 flex flex-col justify-between">
        <div className="flex justify-between w-full font-mono text-xs tracking-[0.3em] text-white/40">
          <div></div>
          <div className="text-right max-w-[200px] leading-relaxed">
            SMALL<br/>IDEAS<br/>CREATE<br/>BIGGER<br/>WORLDS
          </div>
        </div>
        <div className="flex justify-between w-full font-mono text-xs tracking-[0.3em] text-white/40 items-end">
          <div className="max-w-[150px] leading-relaxed">
            A<br/>BRIGHTER<br/>DIGITAL<br/>TOMORROW
          </div>
          <div>
            LET'S BUILD IT TOGETHER
          </div>
        </div>
      </div>

      {/* Planets UI */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        {PLANETS.map((planet) => {
          const isHovered = hoveredPlanet === planet.id;
          const Icon = planet.icon;
          
          return (
            <div 
              key={planet.id}
              className="absolute flex items-center gap-4 pointer-events-auto group -translate-x-1/2 -translate-y-1/2"
              style={{ top: planet.top, left: planet.left }}
              onMouseEnter={() => setHoveredPlanet(planet.id)}
              onMouseLeave={() => setHoveredPlanet(null)}
            >
              {/* The Text Label (Left or Right depending on side) */}
              <div className="flex flex-col items-end mr-4 transition-all duration-500 opacity-70 group-hover:opacity-100">
                <span className="font-mono text-sm tracking-[0.2em] text-white mb-1">
                  {planet.label}
                </span>
                <span className="font-mono text-[10px] tracking-widest text-white/50 w-max">
                  {planet.sub}
                </span>
              </div>
              
              {/* The Glass Sphere */}
              <button 
                className={`
                  relative flex items-center justify-center
                  w-20 h-20 rounded-full 
                  backdrop-blur-md bg-white/5 
                  border border-white/20 
                  transition-all duration-700 ease-out
                  hover:scale-110 hover:bg-white/10 hover:border-white/40
                  shadow-[0_0_30px_rgba(255,255,255,0.05)]
                  hover:shadow-[0_0_50px_rgba(255,255,255,0.15)]
                  cursor-pointer
                `}
              >
                {/* Orbital Ring purely for aesthetic hover */}
                <div className="absolute inset-[-10px] rounded-full border border-white/10 opacity-0 group-hover:opacity-100 group-hover:animate-spin-slow transition-opacity duration-1000" />
                
                <Icon 
                  className={`w-6 h-6 transition-colors duration-500 ${isHovered ? 'text-white' : 'text-blue-200'}`} 
                  strokeWidth={1.5}
                />
              </button>
            </div>
          );
        })}
      </div>

    </section>
  );
}
