// Pure TypeScript Canvas 2D engine for the Cosmic Galaxy -> Planetary Mind Map Transition

export interface NeuralEngine {
  start(): void;
  stop(): void;
  resize(w: number, h: number, dpr: number): void;
  setScrollProgress(p: number): void;
  setHoveredWorld(id: string | null): void;
  setLabelRefs(refs: (HTMLButtonElement | null)[]): void;
  setMousePos(x: number, y: number): void;
  setTextTargets(targets: ReadonlyArray<{ x: number; y: number }>): void;
  destroy(): void;
}

interface RenderNode {
  // Common 3D state
  x: number; y: number; z: number;
  
  // Target States for Morphing
  galaxyX: number; galaxyY: number; galaxyZ: number;
  mindMapX: number; mindMapY: number; mindMapZ: number;
  
  // Visuals
  radius: number; // Base radius (3D space)
  color: string;
  opacity: number;
  targetOpacityScale: number;
  type: 'core' | 'ring' | 'planet_body' | 'surface_dust' | 'stream' | 'ambient' | 'orbital_ring';
  
  // Movement / Orbit logic
  angle: number; 
  speed: number;
  orbitRadius?: number;
  orbitAxis?: 'x' | 'y' | 'z' | 'tilt1' | 'tilt2';
  
  // Metadata
  worldNodeId?: string; 
  driftOffset?: number; 
  
  // Render Cache (Updated every frame for Z-sorting without GC)
  renderX: number;
  renderY: number;
  renderZ: number;
  renderSize: number;
  renderAlpha: number;
}

// Diameter targets: 7vw - 11vw. So radius is roughly 3.5% to 5.5% of width.
// We use a base relative value that will be scaled to screen.
const WORLD_CONFIG_DESKTOP = [
  { id: 'memory', x: -0.5, y: -0.5, z: -0.2, radiusRatio: 0.040 },    // upper-left
  { id: 'knowledge', x: -0.7, y: 0.1, z: 0.1, radiusRatio: 0.045 },   // left
  { id: 'ai', x: 0.5, y: -0.3, z: 0.0, radiusRatio: 0.045 },          // upper-right
  { id: 'projects', x: -0.2, y: 0.55, z: 0.3, radiusRatio: 0.050 },   // lower-center
  { id: 'future', x: 0.6, y: 0.45, z: -0.3, radiusRatio: 0.042 },     // lower-right
];

// Mobile vertical layout
const WORLD_CONFIG_MOBILE = [
  { id: 'memory', x: -0.15, y: -0.6, z: 0.0, radiusRatio: 0.07 },
  { id: 'knowledge', x: 0.2, y: -0.3, z: 0.0, radiusRatio: 0.08 },
  { id: 'ai', x: -0.1, y: 0.1, z: 0.0, radiusRatio: 0.08 },
  { id: 'projects', x: 0.2, y: 0.4, z: 0.0, radiusRatio: 0.09 },
  { id: 'future', x: -0.15, y: 0.7, z: 0.0, radiusRatio: 0.07 },
];

export function createNeuralEngine(
  canvas: HTMLCanvasElement,
  reducedMotion: boolean,
): NeuralEngine {
  const ctx = canvas.getContext('2d', { alpha: false })!;
  let rafId: number | null = null;
  let runningTime = 0;
  let lastTime = 0;

  // Single pre-allocated array for all rendering elements (Zero-GC sorting)
  let renderNodes: RenderNode[] = [];
  
  let W = 0; let H = 0; let DPR = 1;
  let mouseX = -99999;
  let mouseY = -99999;
  
  let scrollProgress = 0;
  let hoveredWorld: string | null = null;
  let labelRefs: (HTMLButtonElement | null)[] = [];

  // 3D global rotation
  let rotationX = 0.35; 
  let rotationY = 0;

  let scaledWorlds: any[] = [];

  function initCosmicStructure() {
    renderNodes = [];
    const s = Math.min(W, H) * 0.45; 
    
    // Choose config based on viewport
    const config = W < 768 ? WORLD_CONFIG_MOBILE : WORLD_CONFIG_DESKTOP;
    
    scaledWorlds = config.map(w => ({
      ...w,
      sx: w.x * s * 1.8,
      sy: w.y * s * 1.8,
      sz: w.z * s * 1.8,
      absRadius: W * w.radiusRatio // True screen radius
    }));

    // --- 1. PLANET BODIES ---
    scaledWorlds.forEach(w => {
      renderNodes.push({
        x: w.sx, y: w.sy, z: w.sz,
        galaxyX: w.sx, galaxyY: w.sy, galaxyZ: w.sz, 
        mindMapX: w.sx, mindMapY: w.sy, mindMapZ: w.sz,
        radius: w.absRadius,
        color: '#030408',
        opacity: 0, 
        targetOpacityScale: 1.0,
        type: 'planet_body',
        angle: 0, speed: 0,
        worldNodeId: w.id,
        driftOffset: Math.random() * Math.PI * 2,
        renderX: 0, renderY: 0, renderZ: 0, renderSize: 0, renderAlpha: 0
      });
    });

    // --- 2. CENTRAL CORE ---
    const coreCount = W < 768 ? 1500 : 3000;
    for (let i = 0; i < coreCount; i++) {
      const t = Math.pow(Math.random(), 2.5);
      const r = t * s * 0.7;
      const theta = t * Math.PI * 12 + (Math.random() * 0.8);
      const px = Math.cos(theta) * r;
      const py = (Math.random() - 0.5) * s * 0.05 * (1-t);
      const pz = Math.sin(theta) * r;
      
      renderNodes.push({
        x: px, y: py, z: pz,
        galaxyX: px, galaxyY: py, galaxyZ: pz,
        mindMapX: px * 0.6, mindMapY: py * 0.6, mindMapZ: pz * 0.6, 
        targetOpacityScale: 1.0,
        radius: t < 0.05 ? (1.5 + Math.random()) : (0.4 + Math.random() * 0.6),
        color: t < 0.15 ? 'rgba(255, 230, 180, ' : 'rgba(200, 220, 255, ',
        opacity: 0, type: 'core',
        angle: Math.atan2(pz, px), speed: 0.04 + (1-t)*0.15,
        orbitRadius: r, orbitAxis: 'y',
        renderX: 0, renderY: 0, renderZ: 0, renderSize: 0, renderAlpha: 0
      });
    }

    // --- 3. ORBITAL RINGS -> BECOMES PLANETARY DUST & CONNECTIONS ---
    const ringRadii = [s * 0.85, s * 1.15, s * 1.4, s * 1.6];
    const ringAxes: ('tilt1'|'tilt2'|'x'|'z')[] = ['tilt1', 'tilt2', 'x', 'tilt1'];
    const ringCount = W < 768 ? 1200 : 3000; 

    ringRadii.forEach((r, idx) => {
      const axis = ringAxes[idx];
      for (let i = 0; i < ringCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const scatter = (Math.random() - 0.5) * s * 0.03;
        const currentR = r + scatter;
        
        let px = Math.cos(theta) * currentR;
        let py = (Math.random() - 0.5) * s * 0.01;
        let pz = Math.sin(theta) * currentR;

        if (axis === 'tilt1') {
          const rx = px * 0.707 - py * 0.707;
          const ry = px * 0.707 + py * 0.707;
          px = rx; py = ry;
        } else if (axis === 'tilt2') {
          const rx = px * 0.707 + py * 0.707;
          const ry = -px * 0.707 + py * 0.707;
          px = rx; py = ry;
        } else if (axis === 'x') {
          const ry = py * 0.5 - pz * 0.866;
          const rz = py * 0.866 + pz * 0.5;
          py = ry; pz = rz;
        }

        const targetWorld = scaledWorlds[i % 5];
        let mmX = px, mmY = py, mmZ = pz;
        let targetOpScale = 1.0;
        let pType: 'ring'|'ambient'|'surface_dust'|'orbital_ring' = 'ring';
        
        const rand = Math.random();
        if (rand < 0.40) {
          // 40% Ambient Cosmic Background (faint)
          targetOpScale = 0.08; 
          pType = 'ambient';
        } else if (rand < 0.70) {
          // 30% Planetary Surface Dust
          pType = 'surface_dust';
          const phi = Math.acos(2 * Math.random() - 1);
          const t_theta = Math.random() * Math.PI * 2;
          
          // Surface particles sit slightly above the dark sphere
          const rOffset = targetWorld.absRadius * (1.0 + Math.random() * 0.08);
          
          mmX = targetWorld.sx + rOffset * Math.sin(phi) * Math.cos(t_theta);
          mmY = targetWorld.sy + rOffset * Math.sin(phi) * Math.sin(t_theta);
          mmZ = targetWorld.sz + rOffset * Math.cos(phi);
          
          // Add local orbital rings to KNOWLEDGE
          if (targetWorld.id === 'knowledge' && Math.random() > 0.85) {
            pType = 'orbital_ring';
            const ringDist = targetWorld.absRadius * (1.5 + Math.random() * 0.2);
            mmX = targetWorld.sx + ringDist * Math.cos(t_theta);
            mmY = targetWorld.sy + (Math.random()-0.5) * s * 0.02; // Flat ring
            mmZ = targetWorld.sz + ringDist * Math.sin(t_theta);
          }
        } else {
          // 30% Cosmic Information Streams (Connections)
          const t = Math.pow(Math.random(), 1.2); 
          const curveHeight = s * 0.3;
          const curveY = Math.sin(t * Math.PI) * curveHeight * (idx % 2 === 0 ? 1 : -1);
          
          const curveScatter = (Math.random() - 0.5) * s * 0.04 * Math.sin(t * Math.PI); 
          mmX = targetWorld.sx * t + curveScatter;
          mmY = targetWorld.sy * t + curveY + curveScatter;
          mmZ = targetWorld.sz * t + curveScatter;
          targetOpScale = 0.4;
        }

        renderNodes.push({
          x: px, y: py, z: pz,
          galaxyX: px, galaxyY: py, galaxyZ: pz,
          mindMapX: mmX, mindMapY: mmY, mindMapZ: mmZ,
          targetOpacityScale: targetOpScale,
          radius: Math.random() > 0.95 ? 1.2 : 0.5,
          color: 'rgba(210, 230, 255, ',
          opacity: 0, type: pType,
          angle: theta, speed: 0.01 + Math.random()*0.015,
          orbitRadius: currentR, orbitAxis: axis,
          worldNodeId: targetWorld.id,
          driftOffset: Math.random() * Math.PI * 2,
          renderX: 0, renderY: 0, renderZ: 0, renderSize: 0, renderAlpha: 0
        });
      }
    });

    // --- 4. SWEEPING STREAMS ---
    const streamCount = W < 768 ? 1000 : 2500;
    for(let i=0; i<streamCount; i++) {
      const t = Math.random();
      let px, py, pz;
      if (Math.random() > 0.5) {
        px = -W*0.9 + t * W*1.8;
        py = H*0.4 - Math.sin(t * Math.PI) * H*0.5;
        pz = -s*1.2 + (Math.random()-0.5)*s*0.8;
      } else {
        px = W*0.9 - t * W*1.8;
        py = -H*0.5 + Math.pow(t, 2) * H*1.4;
        pz = -s*1.8 + (Math.random()-0.5)*s*0.8;
      }
      
      const scatter = (Math.random()-0.5) * s * 0.3;
      px += scatter;
      py += scatter;

      const targetWorld = scaledWorlds[i % 5];
      let mmX = px, mmY = py, mmZ = pz;
      let targetOpScale = 0.04; // Ultra faint background
      
      if (Math.random() > 0.6) {
        const mmT = Math.pow(Math.random(), 1.5);
        const curveScatter = (Math.random() - 0.5) * s * 0.1;
        mmX = targetWorld.sx * mmT + curveScatter;
        mmY = targetWorld.sy * mmT + curveScatter;
        mmZ = targetWorld.sz * mmT + curveScatter;
        targetOpScale = 0.2; // Faint connection paths
      }
      
      renderNodes.push({
        x: px, y: py, z: pz,
        galaxyX: px, galaxyY: py, galaxyZ: pz,
        mindMapX: mmX, mindMapY: mmY, mindMapZ: mmZ,
        targetOpacityScale: targetOpScale,
        radius: 0.4 + Math.random()*0.8,
        color: 'rgba(180, 200, 240, ',
        opacity: 0, type: 'stream',
        angle: 0, speed: 0.01 + Math.random()*0.02,
        worldNodeId: targetWorld.id,
        driftOffset: Math.random() * Math.PI * 2,
        renderX: 0, renderY: 0, renderZ: 0, renderSize: 0, renderAlpha: 0
      });
    }
  }

  function lerp(a: number, b: number, t: number) {
    return a + (b - a) * t;
  }
  
  function smoothStep(t: number) {
    return t * t * (3 - 2 * t);
  }

  function draw(dt: number, time: number) {
    // BUGFIX: MUST reset composite operation before filling background!
    ctx.globalCompositeOperation = 'source-over';
    
    // Premium cinematic background - Pure near-black space
    const grd = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.max(W, H));
    grd.addColorStop(0, '#040508'); // Deep space core
    grd.addColorStop(1, '#000000'); // Pure black edges
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    let morphT = 0;
    if (scrollProgress > 0.2) {
      morphT = Math.min(1, (scrollProgress - 0.2) / 0.5); 
    }
    morphT = smoothStep(morphT);

    if (!reducedMotion) {
      rotationY -= 0.015 * dt * (1 - morphT);
    }

    const cosX = Math.cos(rotationX);
    const sinX = Math.sin(rotationX);
    const cosY = Math.cos(rotationY);
    const sinY = Math.sin(rotationY);
    const fov = 1200;
    const zOffset = 2200;

    const wakingProgress = Math.max(0, Math.min(1, (time - 4) / 4)); 
    const mouseRadius = W * 0.12;
    const mouseRadiusSq = mouseRadius ** 2;

    const s = Math.min(W, H) * 0.45;
    
    // Track 2D projected centers for HTML Labels
    const worldProjections = new Map<string, {x: number, y: number, alpha: number}>();

    // 1. Calculate 3D -> 2D for all nodes
    for (let i = 0; i < renderNodes.length; i++) {
      const p = renderNodes[i];
      if (wakingProgress <= 0) continue;

      const baseTargetOp = (p.type === 'core' && p.radius > 1.0) ? 0.9 : 0.65;
      const currentTargetOp = lerp(baseTargetOp, baseTargetOp * p.targetOpacityScale, morphT);
      
      p.opacity += (wakingProgress * currentTargetOp - p.opacity) * 3 * dt;
      if (p.opacity < 0.01) {
        p.renderZ = -99999; 
        continue;
      }

      if (!reducedMotion && morphT < 1) {
        if (p.type === 'core') {
          p.angle -= p.speed * dt;
          p.galaxyX = Math.cos(p.angle) * p.orbitRadius!;
          p.galaxyZ = Math.sin(p.angle) * p.orbitRadius!;
        } 
        else if (p.type === 'ring' || p.type === 'ambient' || p.type === 'surface_dust' || p.type === 'orbital_ring') {
          p.angle -= p.speed * dt;
          let nx = Math.cos(p.angle) * p.orbitRadius!;
          let ny = p.galaxyY; 
          let nz = Math.sin(p.angle) * p.orbitRadius!;
          if (p.orbitAxis === 'tilt1') {
             p.galaxyX = nx * 0.707 - ny * 0.707;
             p.galaxyY = nx * 0.707 + ny * 0.707;
             p.galaxyZ = nz;
          } else if (p.orbitAxis === 'x') {
             p.galaxyX = nx;
             p.galaxyY = ny * 0.5 - nz * 0.866;
             p.galaxyZ = ny * 0.866 + nz * 0.5;
          }
        }
        else if (p.type === 'stream') {
           p.galaxyX -= p.speed * 40 * dt; 
           if (p.galaxyX < -W) p.galaxyX = W + Math.random()*W;
        }
      }

      // Organic drift for worlds
      let driftX = 0, driftY = 0;
      if (morphT > 0 && !reducedMotion && p.driftOffset !== undefined && p.type !== 'ambient') {
        const speed = 0.2;
        driftX = Math.sin(time * speed + p.driftOffset) * s * 0.02 * morphT;
        driftY = Math.cos(time * speed + p.driftOffset) * s * 0.02 * morphT;
      }

      p.x = lerp(p.galaxyX, p.mindMapX + driftX, morphT);
      p.y = lerp(p.galaxyY, p.mindMapY + driftY, morphT);
      p.z = lerp(p.galaxyZ, p.mindMapZ, morphT);

      let rx = p.x * cosY - p.z * sinY;
      let rz = p.x * sinY + p.z * cosY;
      let ry = p.y;
      const ry2 = ry * cosX - rz * sinX;
      const rz2 = ry * sinX + rz * cosX;

      const zPos = rz2 + zOffset;
      if (zPos < 10) { p.renderZ = -99999; continue; }

      const scale = fov / zPos;
      let projX = W/2 + rx * scale;
      let projY = H/2 + ry2 * scale;

      // Mouse Parallax
      if (mouseX !== -99999 && mouseY !== -99999 && !reducedMotion) {
        const d2 = dist2(projX, projY, mouseX, mouseY);
        if (d2 < mouseRadiusSq) {
          const force = (1 - Math.sqrt(d2) / mouseRadius) * 15;
          const angle = Math.atan2(projY - mouseY, projX - mouseX);
          projX += Math.cos(angle) * force;
          projY += Math.sin(angle) * force;
        }
      }

      let hoverMultiplier = 1;
      if (morphT > 0.6 && hoveredWorld && p.worldNodeId) {
        if (p.worldNodeId !== hoveredWorld && p.type !== 'core' && p.type !== 'ambient') {
          hoverMultiplier = 0.4;
        } else if (p.worldNodeId === hoveredWorld) {
          hoverMultiplier = 1.2;
        }
      }

      p.renderX = projX;
      p.renderY = projY;
      p.renderZ = zPos;
      p.renderSize = Math.max(0.5, p.radius * scale);
      
      const pulse = p.type === 'core' ? Math.sin(time * 1.5 + p.x) * 0.2 : 0;
      const depthAlpha = Math.max(0.02, 1 - (zPos - 800) / 4000); 
      p.renderAlpha = Math.min(1, Math.max(0, (p.opacity + pulse) * hoverMultiplier)) * depthAlpha;

      if (p.type === 'planet_body' && p.worldNodeId) {
        const labelFade = Math.min(1, Math.max(0, (scrollProgress - 0.5) / 0.3));
        worldProjections.set(p.worldNodeId, { 
          x: projX + p.renderSize * 1.2, // Offset label dynamically by planetary radius to prevent overlap
          y: projY, 
          alpha: labelFade 
        });
      }
    }

    // 2. Direct DOM Label Mutation (Zero React Rerenders)
    if (labelRefs.length === 5) {
      scaledWorlds.forEach((w, idx) => {
        const el = labelRefs[idx];
        const proj = worldProjections.get(w.id);
        if (el && proj) {
          el.style.transform = `translate(${proj.x}px, ${proj.y}px)`;
          if (hoveredWorld && hoveredWorld !== w.id) {
            el.style.opacity = (proj.alpha * 0.3).toString();
            el.style.textShadow = 'none';
          } else if (hoveredWorld === w.id) {
            el.style.opacity = '1';
            el.style.textShadow = '0 0 15px rgba(255,255,255,0.6)';
          } else {
            el.style.opacity = proj.alpha.toString();
            el.style.textShadow = '0 0 10px rgba(255,255,255,0.2)';
          }
        }
      });
    }

    // 3. Z-Sort (Painter's Algorithm)
    renderNodes.sort((a, b) => b.renderZ - a.renderZ);

    // 4. Draw!
    for (let i = 0; i < renderNodes.length; i++) {
      const p = renderNodes[i];
      if (p.renderZ < 0) continue; 
      
      const finalAlpha = p.type === 'planet_body' ? (p.renderAlpha * morphT) : p.renderAlpha;
      if (finalAlpha < 0.01) continue;

      if (p.type === 'planet_body') {
        // Draw Solid Digital Planet with Subtle Spherical Depth
        ctx.globalCompositeOperation = 'source-over'; // Occlude background
        
        // Direction of the core (W/2, H/2)
        const dx = W/2 - p.renderX;
        const dy = H/2 - p.renderY;
        const dist = Math.sqrt(dx*dx + dy*dy);
        const nx = dist > 0 ? dx/dist : 0;
        const ny = dist > 0 ? dy/dist : 0;
        
        // Rim light origin sits slightly outside the planet body toward the core
        const hX = p.renderX + nx * (p.renderSize * 0.9);
        const hY = p.renderY + ny * (p.renderSize * 0.9);

        // Subtle crescent rim light + deep black spherical body
        const pGrd = ctx.createRadialGradient(
          p.renderX, p.renderY, p.renderSize * 0.3, 
          hX, hY, p.renderSize * 1.2
        );
        pGrd.addColorStop(0,   `rgba(2, 3, 5, ${1.0 * finalAlpha})`);      // Core shadow
        pGrd.addColorStop(0.7, `rgba(4, 5, 8, ${0.9 * finalAlpha})`);      // Body
        pGrd.addColorStop(0.95, `rgba(20, 25, 30, ${0.6 * finalAlpha})`);  // Edge falloff
        pGrd.addColorStop(1.0, `rgba(255, 230, 180, ${0.3 * finalAlpha})`);// Warm champagne rim facing core

        ctx.beginPath();
        ctx.arc(p.renderX, p.renderY, p.renderSize, 0, Math.PI * 2);
        ctx.fillStyle = pGrd;
        ctx.fill();

        // Optional: Very subtle atmospheric edge
        ctx.globalCompositeOperation = 'lighter';
        ctx.beginPath();
        ctx.arc(p.renderX, p.renderY, p.renderSize + 1, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 240, 200, ${0.03 * finalAlpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();

      } else {
        ctx.globalCompositeOperation = 'lighter';
        
        if (p.type === 'core' && p.radius > 1.2) {
          ctx.beginPath();
          ctx.arc(p.renderX, p.renderY, p.renderSize * 2.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 200, 100, ${(finalAlpha * 0.15).toFixed(3)})`;
          ctx.fill();
        }

        ctx.beginPath();
        if (p.renderSize < 1.2) {
          ctx.fillStyle = p.color + finalAlpha.toFixed(3) + ')';
          ctx.fillRect(p.renderX, p.renderY, p.renderSize, p.renderSize);
        } else {
          ctx.arc(p.renderX, p.renderY, p.renderSize, 0, Math.PI * 2);
          ctx.fillStyle = p.color + finalAlpha.toFixed(3) + ')';
          ctx.fill();
        }
      }
    }

    // Restore composite operation for final core glow
    ctx.globalCompositeOperation = 'lighter';
    if (wakingProgress > 0) {
      const cx = W/2;
      const cy = H/2;
      ctx.beginPath();
      ctx.arc(cx, cy, 60 * (fov/zOffset) * wakingProgress, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 210, 150, ${0.3 * wakingProgress})`;
      ctx.fill();
    }
    
    // IMPORTANT: Reset global composite operation before next frame clears background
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

  function dist2(ax: number, ay: number, bx: number, by: number): number {
    return (bx - ax) ** 2 + (by - ay) ** 2;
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
      initCosmicStructure();
    },
    setScrollProgress(p: number) {
      scrollProgress = p;
    }, 
    setHoveredWorld(id: string | null) {
      hoveredWorld = id;
    },
    setLabelRefs(refs: (HTMLButtonElement | null)[]) {
      labelRefs = refs;
    },
    setMousePos(x: number, y: number) {
      mouseX = x; mouseY = y;
    },
    setTextTargets() {},
    destroy() {
      this.stop();
      renderNodes = [];
    }
  };
}
