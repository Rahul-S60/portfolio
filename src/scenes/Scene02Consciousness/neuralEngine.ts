// Pure TypeScript Canvas 2D neural network engine.
// No React imports. Driven by scrollProgress (0–1) and mouse position.
// The RAF loop runs independently from React's render cycle.

// ─── Phase thresholds ─────────────────────────────────────────────────────────
const PH = {
  EMERGE:   0.08,  // particles begin fading in
  CONNECT:  0.30,  // connections start drawing
  SIGNAL:   0.44,  // first node fires
  ALIVE:    0.65,  // sustained network activity
  CONVERGE: 0.78,  // network collapses toward center
  IDENTITY: 0.90,  // particles move to letter targets
} as const;

// ─── Utilities ────────────────────────────────────────────────────────────────
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function dist2(ax: number, ay: number, bx: number, by: number): number {
  return (bx - ax) ** 2 + (by - ay) ** 2;
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  depth: number;       // 0.3–1.0: affects size, speed, opacity
  radius: number;
  opacity: number;     // animated toward targetOpacity
  targetOpacity: number;
  activated: boolean;
  pulse: number;       // 0–1, decays after activation flash
  targetX: number;
  targetY: number;
  hasTarget: boolean;
}

interface Signal {
  fromIdx: number;
  toIdx: number;
  t: number;   // 0–1 travel progress
  hops: number;
}

export interface NeuralEngine {
  start(): void;
  stop(): void;
  resize(w: number, h: number, dpr: number): void;
  setScrollProgress(p: number): void;
  setMousePos(x: number, y: number): void;
  setTextTargets(targets: ReadonlyArray<{ x: number; y: number }>): void;
  destroy(): void;
}

// ─── Factory ──────────────────────────────────────────────────────────────────
export function createNeuralEngine(
  canvas: HTMLCanvasElement,
  reducedMotion: boolean,
): NeuralEngine {
  const ctx = canvas.getContext('2d')!;
  let rafId: number | null = null;
  let lastTime = 0;

  let particles: Particle[] = [];
  let signals: Signal[] = [];
  let textTargets: ReadonlyArray<{ x: number; y: number }> = [];

  let W = 0; // logical width
  let H = 0; // logical height
  let DPR = 1;

  let scrollProgress = 0;
  let mouseX = -99999;
  let mouseY = -99999;
  let signalFired = false;

  // ─── Particle initialisation ───────────────────────────────────────────────
  function particleCount(): number {
    if (W < 768) return 80;
    if (W < 1024) return 130;
    return 220;
  }

  function initParticles(): void {
    const n = particleCount();
    particles = [];
    signals = [];
    signalFired = false;

    for (let i = 0; i < n; i++) {
      const depth = 0.3 + Math.random() * 0.7;
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.45 * depth,
        vy: (Math.random() - 0.5) * 0.45 * depth,
        depth,
        radius: 0.8 + depth * 2.0,
        opacity: 0,
        targetOpacity: 0,
        activated: false,
        pulse: 0,
        targetX: 0,
        targetY: 0,
        hasTarget: false,
      });
    }

    if (textTargets.length > 0) assignTargets();
  }

  function assignTargets(): void {
    if (!textTargets.length) return;
    const shuffled = [...textTargets].sort(() => Math.random() - 0.5);
    particles.forEach((p, i) => {
      const t = shuffled[i % shuffled.length];
      p.targetX = t.x;
      p.targetY = t.y;
      p.hasTarget = true;
    });
  }

  // ─── Signal propagation ───────────────────────────────────────────────────
  function propagateFrom(fromIdx: number, hops: number): void {
    if (hops >= 3) return;
    const from = particles[fromIdx];
    const maxD2 = (W * 0.18) ** 2;

    const candidates: Array<{ idx: number; d2: number }> = [];
    for (let i = 0; i < particles.length; i++) {
      if (i === fromIdx || particles[i].activated) continue;
      const d2 = dist2(from.x, from.y, particles[i].x, particles[i].y);
      if (d2 < maxD2) candidates.push({ idx: i, d2 });
    }

    candidates
      .sort((a, b) => a.d2 - b.d2)
      .slice(0, 3)
      .forEach(({ idx }) => signals.push({ fromIdx, toIdx: idx, t: 0, hops }));
  }

  // ─── Drawing ──────────────────────────────────────────────────────────────
  function drawConnections(opacityScale: number): void {
    const maxDist = W * 0.15;
    const maxD2 = maxDist ** 2;

    ctx.lineWidth = 0.5;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      if (a.opacity < 0.01) continue;
      let drawn = 0;
      for (let j = i + 1; j < particles.length && drawn < 4; j++) {
        const b = particles[j];
        if (b.opacity < 0.01) continue;
        const d2 = dist2(a.x, a.y, b.x, b.y);
        if (d2 > maxD2) continue;
        const alpha = (1 - Math.sqrt(d2) / maxDist) * 0.18 * opacityScale * Math.min(a.opacity, b.opacity);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(244,244,245,${alpha.toFixed(3)})`;
        ctx.stroke();
        drawn++;
      }
    }
  }

  function drawSignals(): void {
    for (const sig of signals) {
      const from = particles[sig.fromIdx];
      const to   = particles[sig.toIdx];
      const x = from.x + (to.x - from.x) * sig.t;
      const y = from.y + (to.y - from.y) * sig.t;
      const alpha = Math.sin(sig.t * Math.PI) * 0.85;
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244,244,245,${alpha.toFixed(3)})`;
      ctx.fill();
    }
  }

  function drawParticles(): void {
    for (const p of particles) {
      if (p.opacity < 0.005) continue;
      const r = p.radius * (1 + p.pulse * 1.2);
      const a = Math.min(1, p.opacity * (1 + p.pulse * 0.7));
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244,244,245,${a.toFixed(3)})`;
      ctx.fill();
    }
  }

  function drawReducedMotionNetwork(): void {
    // Static dot grid — drawn once per resize, but we redraw here so RAF can stop if needed
    ctx.fillStyle = 'rgba(244,244,245,0.07)';
    const step = 56;
    for (let x = step / 2; x < W; x += step) {
      for (let y = step / 2; y < H; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ─── Main RAF loop ─────────────────────────────────────────────────────────
  function loop(time: number): void {
    const dt = lastTime === 0 ? 0 : Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;

    ctx.clearRect(0, 0, W, H);

    if (reducedMotion) {
      drawReducedMotionNetwork();
      rafId = requestAnimationFrame(loop);
      return;
    }

    const sp = scrollProgress;

    // Phase factors (0→1 each)
    const emergeF   = smoothstep(PH.EMERGE,   PH.CONNECT,   sp);
    const connectF  = smoothstep(PH.CONNECT,  PH.SIGNAL,    sp);
    const convergeF = smoothstep(PH.ALIVE,    PH.CONVERGE,  sp);
    const identityF = smoothstep(PH.CONVERGE, 1.0,          sp);

    // Fire initial signal
    if (sp >= PH.SIGNAL && !signalFired && particles.length > 0) {
      signalFired = true;
      const cx = W / 2, cy = H / 2;
      let best = 0, bestD = Infinity;
      particles.forEach((p, i) => {
        const d = dist2(p.x, p.y, cx, cy);
        if (d < bestD) { bestD = d; best = i; }
      });
      particles[best].activated = true;
      particles[best].pulse = 1;
      propagateFrom(best, 0);
    }

    // Update signals
    for (let i = signals.length - 1; i >= 0; i--) {
      const sig = signals[i];
      sig.t = Math.min(1, sig.t + dt * 0.75);
      if (sig.t >= 1) {
        const target = particles[sig.toIdx];
        if (!target.activated) {
          target.activated = true;
          target.pulse = 1;
          if (sig.hops < 2) propagateFrom(sig.toIdx, sig.hops + 1);
        }
        signals.splice(i, 1);
      }
    }

    // Update particles
    const maxConnDist = W * 0.15;
    const moveFactor = (1 - convergeF) * (1 - identityF);

    for (const p of particles) {
      // Target opacity tracks emerge phase
      p.targetOpacity = emergeF * p.depth;
      p.opacity += (p.targetOpacity - p.opacity) * 0.04;

      // Drift motion
      if (moveFactor > 0.001) {
        p.x += p.vx * moveFactor;
        p.y += p.vy * moveFactor;
        if (p.x < 0)  { p.x = 0;  p.vx =  Math.abs(p.vx); }
        if (p.x > W)  { p.x = W;  p.vx = -Math.abs(p.vx); }
        if (p.y < 0)  { p.y = 0;  p.vy =  Math.abs(p.vy); }
        if (p.y > H)  { p.y = H;  p.vy = -Math.abs(p.vy); }
      }

      // Subtle mouse influence (alive phase only)
      if (connectF > 0.2 && convergeF < 0.4 && identityF < 0.05) {
        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        const d2 = dx * dx + dy * dy;
        const ir2 = (maxConnDist * 1.3) ** 2;
        if (d2 < ir2 && d2 > 1) {
          const s = (1 - Math.sqrt(d2) / (maxConnDist * 1.3)) * 0.0008;
          p.vx -= dx * s;
          p.vy -= dy * s;
        }
        p.vx *= 0.985;
        p.vy *= 0.985;
      }

      // Convergence: drift to center
      if (convergeF > 0.01 && identityF < 0.05) {
        p.x += (W / 2 - p.x) * convergeF * 0.022;
        p.y += (H / 2 - p.y) * convergeF * 0.022;
      }

      // Identity: lerp toward letter target
      if (identityF > 0.01 && p.hasTarget) {
        const speed = 0.04 + identityF * 0.05;
        p.x += (p.targetX - p.x) * speed;
        p.y += (p.targetY - p.y) * speed;
        p.opacity = Math.max(p.opacity, p.depth * identityF * 0.9);
      }

      // Pulse decay
      if (p.pulse > 0) p.pulse = Math.max(0, p.pulse - dt * 1.3);
    }

    // Render layers
    if (connectF > 0.01)  drawConnections(connectF);
    if (signalFired)      drawSignals();
    if (emergeF > 0.01)   drawParticles();

    rafId = requestAnimationFrame(loop);
  }

  // ─── Public API ───────────────────────────────────────────────────────────
  return {
    start() {
      if (rafId !== null) return;
      lastTime = 0;
      rafId = requestAnimationFrame(loop);
    },

    stop() {
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
      lastTime = 0;
    },

    resize(w: number, h: number, dpr: number) {
      W = w; H = h; DPR = dpr;
      canvas.width  = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      // Reset context transform and apply DPR scale
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      initParticles();
    },

    setScrollProgress(p: number) {
      scrollProgress = Math.max(0, Math.min(1, p));
    },

    setMousePos(x: number, y: number) {
      mouseX = x; mouseY = y;
    },

    setTextTargets(targets: ReadonlyArray<{ x: number; y: number }>) {
      textTargets = targets;
      if (particles.length > 0) assignTargets();
    },

    destroy() {
      this.stop();
      particles = [];
      signals = [];
    },
  };
}
