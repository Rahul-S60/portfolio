'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const DESCRIPTORS = [
  'AI ENGINEER',
  'BUILDER',
  'PROBLEM SOLVER',
  'EXPLORER'
];

export function Scene03Identity() {
  const [showDescriptors, setShowDescriptors] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setShowDescriptors(true);
      return;
    }

    // Generate text targets using an offscreen canvas
    const generateTargets = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const W = window.innerWidth;
      const H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;

      ctx.fillStyle = 'black';
      ctx.fillRect(0, 0, W, H);
      
      const fontSize = Math.min(W * 0.15, 200); // responsive font size
      ctx.font = `300 ${fontSize}px Outfit, sans-serif`;
      ctx.fillStyle = 'white';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('RAHUL', W / 2, H / 2 - 50);

      const imgData = ctx.getImageData(0, 0, W, H).data;
      const targets: { x: number; y: number }[] = [];

      // Sample pixels
      const stride = W < 768 ? 6 : 4;
      for (let y = 0; y < H; y += stride) {
        for (let x = 0; x < W; x += stride) {
          const idx = (y * W + x) * 4;
          if (imgData[idx] > 128) {
            targets.push({ x, y });
          }
        }
      }

      window.dispatchEvent(new CustomEvent('set-neural-targets', { detail: targets }));
    };

    document.fonts.ready.then(() => {
      generateTargets();
    });

    let resizeTimer: NodeJS.Timeout;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(generateTargets, 200);
    };
    window.addEventListener('resize', handleResize);

    import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
      const trigger = document.getElementById('neural-sequence-container');
      if (trigger) {
        ScrollTrigger.create({
          trigger: trigger,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            setShowDescriptors(self.progress > 0.92);
          }
        });
      }
    });

    return () => window.removeEventListener('resize', handleResize);
  }, [reducedMotion]);

  return (
    <section className="absolute inset-0 pointer-events-none z-10 flex flex-col items-center justify-center">
      <div className="h-screen w-full flex flex-col items-center justify-center pt-24">
        
        <h1 className={reducedMotion ? "text-display-xl text-foreground mb-12 tracking-tight" : "sr-only"}>
          RAHUL
        </h1>
        
        <div className="mt-32 flex flex-col items-center gap-6">
          {DESCRIPTORS.map((desc, i) => (
            <motion.p
              key={desc}
              initial={{ opacity: 0, y: 10 }}
              animate={showDescriptors ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.8, delay: i * 0.15, ease: 'easeOut' }}
              className="text-h3 text-foreground-muted tracking-widest font-mono"
            >
              {desc}
            </motion.p>
          ))}
        </div>
      </div>
    </section>
  );
}
