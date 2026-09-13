# Architecture & Implementation Strategy

## Tech Stack
- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Custom CSS modules where necessary
- **Animation**: GSAP, Framer Motion, Lenis
- **3D/Graphics**: Three.js / React Three Fiber (Deferred until explicitly required), HTML5 Canvas, SVG

## Directory Structure
```
src/
├── app/
│   ├── layout.tsx         # Root layout with persistent nav & smooth scroll wrapper
│   └── page.tsx           # Main storytelling sequence orchestrator
├── components/
│   ├── ui/                # Reusable UI (buttons, forms, typography)
│   └── navigation/        # Floating persistent nav
├── scenes/
│   ├── Scene01Void/
│   ├── Scene02Consciousness/
│   ├── Scene12AIPos/
│   └── ...                # Dedicated directories for each narrative scene
├── animations/            # Shared GSAP timelines, Framer Motion variants
├── data/
│   ├── content/           # JSON/TS files storing the actual portfolio text/links
│   └── placeholders/      # For incomplete areas (Future Room)
├── hooks/                 # Custom hooks (e.g., useScroll, useMousePosition)
├── lib/                   # Utility functions, API clients
└── styles/                # Global CSS, Tailwind config
```

## Implementation Strategy
- **Lightweight First**: Do not default to Three.js. Evaluate CSS vs Canvas vs SVG vs WebGL for each visual, always preferring the lightest technology capable of the desired effect.
- **Content Separation**: No hardcoded personal data in components. All data flows from `src/data/content/`.
- **Modularity**: Each scene in `src/scenes/` operates as a standalone component that can be lazy-loaded. The main `page.tsx` stitches them together using GSAP ScrollTrigger to transition between them seamlessly.
- **Free Resources**: Only open-source fonts, libraries, and custom procedurally generated shaders/geometries will be used. No paid assets.

## Mobile vs Desktop
- **Desktop**: Full 3D depth, spatial interaction.
- **Mobile**: Simplified 2D/2.5D fallbacks, stack layouts, touch-optimized interactions.
