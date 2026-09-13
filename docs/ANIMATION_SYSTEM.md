# Animation & Performance System

## Core Technologies
- **GSAP (GreenSock)**: Primary engine for scroll-driven animations and complex timeline sequencing.
- **Framer Motion**: For component entry/exit, layout transitions, and micro-interactions.
- **Lenis**: For smooth scrolling.
- **Three.js / React Three Fiber**: Reserved strictly for scenes requiring true 3D (e.g., AI Core sphere, The Core cube).
- **Canvas / SVG / CSS**: Preferred over WebGL for 2D particles, simple geometry, and UI animations.

## Performance Requirements
- **Lighthouse Targets**: 90+ Performance.
- **Lazy Loading**: Heavy 3D scenes and complex components MUST be dynamically imported.
- **Mobile Optimization**: drastically reduce particle counts, simplify physics, and reduce WebGL resolution on mobile devices.
- **Memory Management**: Ensure all Three.js geometries, materials, and GSAP ScrollTriggers are properly disposed of when unmounting.
- **GPU Acceleration**: Use `transform` and `opacity` for animations; avoid animating `width`, `height`, `top`, `left`, or `box-shadow` to prevent layout thrashing.

## Animation Tiers
### Cinematic Motion (Default)
- Full 3D scenes, dense particle networks, parallax effects, and smooth scroll hijacking where appropriate (without breaking usability).

### Reduced Motion (Accessibility)
- When `prefers-reduced-motion: reduce` is active:
  - Disable Three.js continuous rotations.
  - Replace scroll-driven camera moves with simple cross-fades.
  - Disable particle background movement.
  - Ensure all content remains immediately readable.
