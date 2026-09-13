'use client';

import { useEffect, useRef } from 'react';
import { createNeuralEngine, NeuralEngine } from './neuralEngine';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

export function Scene02Consciousness() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const engineRef = useRef<NeuralEngine | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const engine = createNeuralEngine(canvasRef.current, reducedMotion);
    engineRef.current = engine;
    engine.start();

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      engine.resize(window.innerWidth, window.innerHeight, dpr);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e: MouseEvent) => {
      engine.setMousePos(e.clientX, e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);

    // GSAP ScrollTrigger for the overarching neural sequence
    const triggerElement = document.getElementById('neural-sequence-container');
    
    let st: ScrollTrigger | null = null;
    if (triggerElement) {
      st = ScrollTrigger.create({
        trigger: triggerElement,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          engine.setScrollProgress(self.progress);
        },
      });
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (st) st.kill();
      engine.destroy();
    };
  }, [reducedMotion]);

  // Expose a method to set text targets from Scene 03
  useEffect(() => {
    const handleSetTargets = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (engineRef.current && customEvent.detail) {
        engineRef.current.setTextTargets(customEvent.detail);
      }
    };
    window.addEventListener('set-neural-targets', handleSetTargets);
    return () => window.removeEventListener('set-neural-targets', handleSetTargets);
  }, []);

  return (
    <section 
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-0"
      aria-hidden="true"
    >
      <canvas 
        ref={canvasRef} 
        className="w-full h-full block"
      />
    </section>
  );
}
