# Design System

## Aesthetic Vision
The portfolio feels like "A premium interactive film created by an engineer."
- **Vibe**: Intelligent, cinematic, elegant, futuristic, sophisticated, technical, calm, premium.
- **Anti-goals**: Generic cyberpunk, excessive neon, gaming aesthetics, rainbow gradients, cheap glassmorphism.

## Color System (Dark-First)
Tokens are defined in `globals.css` using CSS variables mapped via Tailwind v4 `@theme`:
- **`--background`**: `#000000` (Pure black for maximum depth)
- **`--background-elevated`**: `#050505`
- **`--surface`**: `#0a0a0a`
- **`--surface-elevated`**: `#111111`
- **`--foreground`**: `#f4f4f5` (Off-white for premium readability)
- **`--foreground-muted`**: `#a1a1aa`
- **`--foreground-subtle`**: `#52525b`
- **`--border`**: `#27272a`
- **`--border-subtle`**: `#18181b`
- **`--accent`**: `#ffffff` (Restrained, controlled illumination)
- **`--accent-muted`**: `#555555`

## Typography System
Using Next.js font optimization:
- **Display**: `Outfit` (Cinematic headings)
- **Body**: `Inter` (Functional/readable content)
- **Mono**: `JetBrains Mono` (Technical UI/labels)

Utility classes (responsive using `clamp()`):
- `.text-display-xl`, `.text-display-lg`
- `.text-h1`, `.text-h2`, `.text-h3`
- `.text-body-lg`, `.text-body`, `.text-body-sm`
- `.text-label`, `.text-technical`, `.text-technical-sm`

## Spacing & Layout
Tokens for structural rhythm:
- `--spacing-micro`, `--spacing-component`, `--spacing-section`, `--spacing-cinematic`.
- Primitives: `Container`, `Section`.

## Interaction Language
- **Buttons**: Strict variants (`primary`, `secondary`, `subtle`, `technical`). Use `transform` scaling (`active:scale-[0.98]`) and opacity.
- **Depth**: Constructed via subtle borders, background-elevated overlays, and `backdrop-blur`.
- **Glow**: Strictly controlled. Use `.glow-subtle` only for focal objects or active states.

## Accessibility (A11y)
- **Reduced Motion**: Graceful fallback using a global media query (`prefers-reduced-motion: reduce`) which zeroes out animation/transition durations.
- **Navigation**: Visible focus states, Escape-key support on mobile, high contrast typography.
