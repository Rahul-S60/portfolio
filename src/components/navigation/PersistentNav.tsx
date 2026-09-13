'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_LINKS = [
  { label: 'MIND', href: '/#mind' },
  { label: 'MEMORY', href: '/#memory' },
  { label: 'KNOWLEDGE', href: '/#knowledge' },
  { label: 'PROJECTS', href: '/#projects' },
  { label: 'AI', href: '/#ai' },
  { label: 'GITHUB', href: '/#github' },
  { label: 'FUTURE', href: '/#future' },
  { label: 'CONTACT', href: '/#contact' },
];

const RECRUITER_LINKS = [
  { label: 'Resume', href: '/resume.pdf' },
  { label: 'GitHub', href: 'https://github.com/Rahul-S60' },
  { label: 'LinkedIn', href: '#' },
];

export function PersistentNav() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isOpen]);

  return (
    <>
      <nav className="hidden lg:flex fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-background-elevated/40 backdrop-blur-md border border-border/30 rounded-full px-6 py-3 items-center gap-6 opacity-30 hover:opacity-100 transition-opacity duration-700">
        {NAV_LINKS.map((link) => (
          <Link 
            key={link.label} 
            href={link.href}
            className="text-label text-foreground-muted hover:text-foreground transition-colors"
          >
            {link.label}
          </Link>
        ))}
        <div className="w-px h-4 bg-border mx-2" />
        {RECRUITER_LINKS.map((link) => (
          <Link 
            key={link.label} 
            href={link.href}
            className="text-label text-accent hover:text-foreground transition-colors"
            target={link.href.startsWith('http') ? '_blank' : '_self'}
            rel={link.href.startsWith('http') ? 'noopener noreferrer' : ''}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <button 
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed top-6 right-6 z-50 p-4 bg-background-elevated/80 backdrop-blur-md border border-border rounded-full flex flex-col gap-1.5"
        aria-label="Open Menu"
      >
        <span className="w-5 h-0.5 bg-foreground rounded-full" />
        <span className="w-5 h-0.5 bg-foreground rounded-full" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed inset-0 z-[60] bg-background flex flex-col p-8 lg:hidden overflow-y-auto"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex justify-end mb-12">
              <button 
                onClick={() => setIsOpen(false)}
                className="p-4 text-label text-foreground-muted hover:text-foreground transition-colors"
                aria-label="Close Menu"
              >
                CLOSE [ESC]
              </button>
            </div>
            
            <div className="flex flex-col gap-8 mt-8">
              <div className="flex flex-col gap-6">
                <p className="text-technical text-foreground-muted border-b border-border pb-2">Destinations</p>
                {NAV_LINKS.map((link) => (
                  <Link 
                    key={link.label} 
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="text-display-lg hover:text-foreground-muted transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div className="flex flex-col gap-6 mt-12 mb-12">
                <p className="text-technical text-foreground-muted border-b border-border pb-2">Direct Links</p>
                <div className="flex flex-col gap-4">
                  {RECRUITER_LINKS.map((link) => (
                    <Link 
                      key={link.label} 
                      href={link.href}
                      className="text-h3 text-accent"
                      target={link.href.startsWith('http') ? '_blank' : '_self'}
                      rel={link.href.startsWith('http') ? 'noopener noreferrer' : ''}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
