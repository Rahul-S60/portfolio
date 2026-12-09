// Pure TypeScript Canvas 2D engine for the Spiral Galaxy (Phase 5)

export interface GalaxyEngine {
  start(): void;
  stop(): void;
  resize(w: number, h: number, dpr: number): void;
  destroy(): void;
}

interface Particle {
  x: number; // 3D x
  y: number; // 3D y
  z: number; // 3D z
  radius: number;
  color: string;
  angle: number;   // base angle in the spiral
  speed: number;   // orbital speed
  opacity: number;
}

export function createGalaxyEngine(
  canvas: HTMLCanvasElement,
  reducedMotion: boolean,
): GalaxyEngine {
  const ctx = canvas.getContext('2d', { alpha: false })!;
  let rafId: number | null = null;
  let runningTime = 0;
  let lastTime = 0;

  let particles: Particle[] = [];
  let W = 0; let H = 0; let DPR = 1;

  // 3D rotation variables
  let rotationX = 1.1; // Tilt the galaxy
  let rotationZ = 0;   // Spin the galaxy

  function initGalaxy() {
    particles = [];
    const n = W < 768 ? 2000 : 4000;
    
    const arms = 4;
    const maxRadius = Math.max(W, H) * 0.8;

    for (let i = 0; i < n; i++) {
      // 1. Pick a distance from center. Use power for core density.
      const t = Math.pow(Math.random(), 1.5); 
      
      const armIndex = i % arms;
      const armOffset = (Math.PI * 2 / arms) * armIndex;
      
      // Logarithmic spiral: r = a * e^(b * theta)
      // Or simpler: theta = r * spin
      const r = t * maxRadius;
      
      // Wind the spiral tightly in the core, loose outside
      const spin = 3.0;
      let theta = (t * Math.PI * 2 * spin) + armOffset;
      
      // Dispersion: tight at core, wide at edges
      const scatter = (0.05 + t * 0.4) * maxRadius;
      
      // Random offset within scatter radius
      const randomAngle = Math.random() * Math.PI * 2;
      const randomDist = Math.random() * scatter;
      
      const px = Math.cos(theta) * r + Math.cos(randomAngle) * randomDist;
      const py = Math.sin(theta) * r + Math.sin(randomAngle) * randomDist;
      
      // Add thickness (z-axis). Core is thick, disk is thin
      const zThickness = Math.max(20, (1 - t) * 150);
      const pz = (Math.random() - 0.5) * zThickness;

      // Color selection based on distance (t)
      // Core: Gold/Orange. Arms: Deep/Icy Blue
      let rCol, gCol, bCol;
      if (t < 0.15) {
        // Bright core
        rCol = 255; gCol = 230; bCol = 150;
      } else if (t < 0.4) {
        // Transition
        rCol = 150; gCol = 180; bCol = 220;
      } else {
        // Outer dust
        rCol = 100; gCol = 150; bCol = 255;
      }

      // Add random brightness variation
      const brightness = 0.5 + Math.random() * 0.5;
      rCol = Math.min(255, rCol * brightness);
      gCol = Math.min(255, gCol * brightness);
      bCol = Math.min(255, bCol * brightness);

      // Particle size
      let radius = 0.5 + Math.random() * 1.5;
      if (Math.random() > 0.95) radius *= 2.5; // Occasional large star

      particles.push({
        x: px,
        y: py,
        z: pz,
        radius,
        color: `rgba(${Math.floor(rCol)}, ${Math.floor(gCol)}, ${Math.floor(bCol)}, `,
        angle: Math.atan2(py, px),
        speed: reducedMotion ? 0 : 0.05 + (1 - t) * 0.15, // Inner spins faster
        opacity: Math.random()
      });
    }
  }

  function draw(dt: number, time: number) {
    // Fill background (cinematic deep space)
    const cx = W / 2;
    const cy = H / 2;
    const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H));
    grd.addColorStop(0, '#0a0d14');
    grd.addColorStop(1, '#000000');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    ctx.globalCompositeOperation = 'lighter';

    // Global rotation
    if (!reducedMotion) {
      rotationZ -= 0.05 * dt;
    }

    const cosX = Math.cos(rotationX);
    const sinX = Math.sin(rotationX);
    const cosZ = Math.cos(rotationZ);
    const sinZ = Math.sin(rotationZ);

    for (const p of particles) {
      // 1. Orbital velocity update
      if (!reducedMotion) {
        // Simple rotation around Z-axis (galaxy center)
        const currentDist = Math.sqrt(p.x * p.x + p.y * p.y);
        p.angle -= p.speed * dt;
        p.x = Math.cos(p.angle) * currentDist;
        p.y = Math.sin(p.angle) * currentDist;
      }

      // 2. 3D to 2D projection
      // First rotate around Z (global spin)
      let rx = p.x * cosZ - p.y * sinZ;
      let ry = p.x * sinZ + p.y * cosZ;
      let rz = p.z;

      // Then rotate around X (tilt perspective)
      const ry2 = ry * cosX - rz * sinX;
      const rz2 = ry * sinX + rz * cosX;

      // Perspective projection
      const fov = 1000;
      const zOffset = 1500;
      const zPos = rz2 + zOffset;
      
      if (zPos < 10) continue; // Behind camera

      const scale = fov / zPos;
      const projX = cx + rx * scale;
      const projY = cy + ry2 * scale;

      // Opacity pulse
      p.opacity += dt * 0.5;
      const alpha = 0.3 + Math.sin(p.opacity) * 0.7;

      ctx.beginPath();
      ctx.arc(projX, projY, p.radius * scale, 0, Math.PI * 2);
      ctx.fillStyle = p.color + alpha.toFixed(2) + ')';
      ctx.fill();
    }
    
    // Core intense glow
    const fov = 1000;
    ctx.beginPath();
    ctx.arc(cx, cy, 40 * (fov/1500), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 220, 150, 0.2)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 100 * (fov/1500), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 200, 100, 0.05)';
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
  }

  function loop(timeMs: number) {
    const timeSec = timeMs / 1000;
    const dt = lastTime === 0 ? 0 : Math.min(timeSec - lastTime, 0.05);
    lastTime = timeSec;
    runningTime += dt;

    draw(dt, runningTime);
    rafId = requestAnimationFrame(loop);
  }

  return {
    start() {
      if (rafId !== null) return;
      lastTime = 0;
      runningTime = 0;
      rafId = requestAnimationFrame(loop);
    },
    stop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    resize(w: number, h: number, dpr: number) {
      W = w; H = h; DPR = dpr;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      initGalaxy();
    },
    destroy() {
      this.stop();
      particles = [];
    }
  };
}
