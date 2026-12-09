'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function Scene01Void() {
  const [stage, setStage] = useState(0);
  const reducedMotion = useReducedMotion();

  // Time-driven progression
  useEffect(() => {
    if (reducedMotion) {
      // Fast-track the sequence for reduced motion, but don't skip entirely so they can read it
      const tr1 = setTimeout(() => setStage(1), 500);
      const tr2 = setTimeout(() => setStage(2), 1500);
      const tr3 = setTimeout(() => setStage(3), 3000);
      return () => { clearTimeout(tr1); clearTimeout(tr2); clearTimeout(tr3); };
    }

    const t1 = setTimeout(() => setStage(1), 2000); // -> THINKING
    const t2 = setTimeout(() => setStage(2), 4000); // -> GENERATING CONSCIOUSNESS
    const t3 = setTimeout(() => setStage(3), 9000); // -> Fade out (brain completes)

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [reducedMotion]);

  // 0: _
  // 1: THINKING...
  // 2: GENERATING CONSCIOUSNESS...
  // 3: Hidden
  
  return (
    <section
      aria-label="Scene 01: The Void"
      className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
    >
      <div className="flex flex-col items-center gap-6 px-8">
        <AnimatePresence mode="wait">
          {stage < 3 && (
            <motion.div
              key={stage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 1.5, ease: 'easeOut' } }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              className="text-center font-mono select-none"
            >
              {stage === 0 && (
                <p className="text-3xl text-foreground animate-pulse">_</p>
              )}
              {stage === 1 && (
                <p className="text-technical text-foreground-muted tracking-widest">
                  THINKING<span className="animate-pulse">...</span>
                </p>
              )}
              {stage === 2 && (
                <p className="text-technical text-foreground tracking-[0.2em] opacity-80 shadow-sm">
                  GENERATING CONSCIOUSNESS...
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
