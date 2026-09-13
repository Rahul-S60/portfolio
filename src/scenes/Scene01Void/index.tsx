'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SEQUENCE: Array<{ text: string; delay: number; style?: string }> = [
  { text: '_',                             delay: 800,  style: 'cursor' },
  { text: 'THINKING...',                   delay: 1800, style: 'subtle' },
  { text: 'GENERATING CONSCIOUSNESS...',   delay: 3200, style: 'subtle' },
  { text: 'EVERY IDEA BEGINS AS A THOUGHT.', delay: 5200, style: 'bold' },
  { text: 'WELCOME TO MINE.',              delay: 7200, style: 'bold' },
];

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return reduced;
}

export function Scene01Void() {
  const [visibleCount, setVisibleCount] = useState(0);
  const reducedMotion = useReducedMotion();
  const timeouts = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    // In reduced-motion mode, show all text immediately without animation
    if (reducedMotion) {
      setVisibleCount(SEQUENCE.length);
      return;
    }

    timeouts.current.forEach(clearTimeout);
    timeouts.current = [];

    SEQUENCE.forEach((item, i) => {
      const t = setTimeout(() => {
        setVisibleCount(i + 1);
      }, item.delay);
      timeouts.current.push(t);
    });

    return () => timeouts.current.forEach(clearTimeout);
  }, [reducedMotion]);

  const fadeIn = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.9, ease: 'easeOut' },
  };

  return (
    <section
      aria-label="Scene 01: The Void"
      className="fixed inset-0 flex items-center justify-center bg-background overflow-hidden"
    >
      <div className="flex flex-col items-center gap-6 px-8">
        <AnimatePresence>
          {SEQUENCE.slice(0, visibleCount).map((item, i) => {
            const isCursor = item.style === 'cursor';
            const isBold = item.style === 'bold';

            return (
              <motion.p
                key={item.text}
                initial={reducedMotion ? { opacity: 1 } : fadeIn.initial}
                animate={{ opacity: 1 }}
                transition={reducedMotion ? { duration: 0 } : {
                  duration: isBold ? 1.2 : 0.7,
                  ease: 'easeOut',
                }}
                className={[
                  'text-center font-mono select-none',
                  isCursor
                    ? 'text-3xl text-foreground animate-pulse'
                    : isBold
                    ? 'text-h2 text-foreground'
                    : 'text-technical text-foreground-muted',
                ].join(' ')}
                aria-live={i === 0 ? 'polite' : 'off'}
              >
                {item.text}
              </motion.p>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}
