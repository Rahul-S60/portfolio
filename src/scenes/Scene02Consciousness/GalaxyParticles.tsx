'use client';

import { useRef, useMemo, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WorldConfig } from './mindMapConfig';

interface Props {
  scrollProgress: number;
  isMobile: boolean;
  worlds: WorldConfig[];
  reducedMotion: boolean;
}

const PARTICLE_COUNT = 10000;

export function GalaxyParticles({ scrollProgress, isMobile, worlds, reducedMotion }: Props) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);
  
  // Reusable objects for zero-GC animation loop
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  // Precompute states for all 10,000 particles
  const particles = useMemo(() => {
    const arr = [];
    const s = 15; // Base scale for Galaxy

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      let gx = 0, gy = 0, gz = 0;
      let mx = 0, my = 0, mz = 0;
      let speed = 0;
      let angle = 0;
      let orbitRadius = 0;
      let orbitAxis = 'y';
      let type: 'core' | 'ambient' | 'stream' | 'surface' = 'ambient';
      let color = new THREE.Color();
      let scale = 1.0;

      const rand = Math.random();

      // --- 1. CENTRAL CORE (8%) ---
      if (rand < 0.08) {
        type = 'core';
        const t = Math.pow(Math.random(), 2.5);
        orbitRadius = t * s * 0.25; // Smaller, denser
        angle = t * Math.PI * 12 + (Math.random() * 0.8);
        gx = Math.cos(angle) * orbitRadius;
        gy = (Math.random() - 0.5) * s * 0.04 * (1-t);
        gz = Math.sin(angle) * orbitRadius;
        
        // Core particles stay near the center in Mind Map
        mx = gx * 0.7;
        my = gy * 0.7;
        mz = gz * 0.7;
        
        speed = 0.03 + (1-t)*0.1;
        color.set(t < 0.2 ? '#ffffff' : (t < 0.5 ? '#ffdeb3' : '#e6c8a0')); // Pure white center, champagne edges
        scale = t < 0.05 ? (0.6 + Math.random()*0.4) : (0.1 + Math.random() * 0.2);
      } 
      // --- 2. GALAXY RINGS -> AMBIENT/SURFACE (77%) ---
      else if (rand < 0.85) {
        // DigitalUniverse 5-arm spiral math
        const radius = Math.pow(Math.random(), 1.8) * 14.0;
        const spiral = radius * 1.25;
        const arm = (i % 5) * ((Math.PI * 2) / 5);
        const spiralAngle = spiral + arm + (Math.random() - 0.5) * 0.65;
        
        gx = Math.cos(spiralAngle) * radius * (1 + (Math.random() - 0.5) * 0.12);
        gz = Math.sin(spiralAngle) * radius * (1 + (Math.random() - 0.5) * 0.12);
        const thickness = (1 - radius / 14) * 0.7 * 2.5 + 0.08;
        gy = (Math.random() - 0.5) * thickness;

        // Base angle/radius for continuous rotation during galaxy state
        angle = Math.atan2(gz, gx);
        orbitRadius = Math.sqrt(gx*gx + gz*gz);
        orbitAxis = 'y';

        const targetWorld = worlds[i % 5];
        
        // Use sine wave threshold to cluster surface particles irregularly
        const phi = Math.acos(2 * Math.random() - 1);
        const t_theta = Math.random() * Math.PI * 2;
        const noise = Math.sin(phi * 4) * Math.cos(t_theta * 3) + Math.random();
        
        if (Math.random() < 0.6 && noise > 0.4) {
          type = 'surface';
          // Move to a planet surface, clustered and irregular
          const rOffset = targetWorld.radius * (1.0 + Math.random() * 0.1);
          
          mx = targetWorld.position.x + rOffset * Math.sin(phi) * Math.cos(t_theta);
          my = targetWorld.position.y + rOffset * Math.sin(phi) * Math.sin(t_theta);
          mz = targetWorld.position.z + rOffset * Math.cos(phi);
        } else {
          type = 'ambient';
          // Stay in background, push further out
          mx = gx * 1.8;
          my = gy * 1.8;
          mz = gz * 1.8;
        }

        speed = 0.005 + Math.random()*0.01;
        color.set('#8c9fb4');
        scale = Math.random() > 0.98 ? 0.4 : (0.05 + Math.random()*0.1); // Extremely fine digital dust
      }
      // --- 3. SWEEPING STREAMS -> INFORMATION PATHWAYS (15%) ---
      else {
        type = 'stream';
        const t = Math.random();
        if (Math.random() > 0.5) {
          gx = -30 + t * 60;
          gy = 10 - Math.sin(t * Math.PI) * 15;
          gz = -20 + (Math.random()-0.5)*15;
        } else {
          gx = 30 - t * 60;
          gy = -10 + Math.pow(t, 2) * 20;
          gz = -25 + (Math.random()-0.5)*15;
        }
        
        const targetWorld = worlds[i % 5];
        const mmT = Math.pow(Math.random(), 1.5);
        const curveScatter = (Math.random() - 0.5) * 2.5; // Tighter path
        
        // Curved path from Core (0,0,0) to World
        mx = targetWorld.position.x * mmT + curveScatter;
        my = targetWorld.position.y * mmT + curveScatter;
        mz = targetWorld.position.z * mmT + curveScatter;

        speed = 0.01 + Math.random()*0.01;
        color.set('#9eb4d2');
        scale = Math.random() > 0.95 ? 0.3 : (0.08 + Math.random()*0.15); // Fine tiny particles
      }

      arr.push({
        gx, gy, gz,
        mx, my, mz,
        speed, angle, orbitRadius, orbitAxis, type, color, scale,
        baseIndex: i
      });
    }
    return arr;
  }, [worlds]);

  // Create soft glow dot texture using Canvas API (avoids expensive custom shaders on instancedMesh)
  const glowTexture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // Set initial colors (Must run after mount when meshRef is populated)
  useLayoutEffect(() => {
    if (!meshRef.current) return;
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    particles.forEach((p, i) => {
      colors[i * 3 + 0] = p.color.r;
      colors[i * 3 + 1] = p.color.g;
      colors[i * 3 + 2] = p.color.b;
    });
    meshRef.current.geometry.setAttribute('color', new THREE.InstancedBufferAttribute(colors, 3));
  }, [particles]);

  useFrame((state, delta) => {
    timeRef.current += delta;
    if (!meshRef.current) return;

    const time = timeRef.current;
    
    // Calculate transition (0 at start, 1 at mind map)
    let morphT = 0;
    if (scrollProgress > 0.2) {
      morphT = Math.min(1, (scrollProgress - 0.2) / 0.5); 
    }
    morphT = morphT * morphT * (3 - 2 * morphT); // Smoothstep

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = particles[i];

      let cx = p.gx;
      let cy = p.gy;
      let cz = p.gz;

      // Animate Galaxy state
      if (!reducedMotion && morphT < 1) {
        if (p.type === 'core') {
          p.angle -= p.speed * delta;
          cx = Math.cos(p.angle) * p.orbitRadius;
          cz = Math.sin(p.angle) * p.orbitRadius;
          p.gx = cx; p.gz = cz; // Save state for interpolation
        } else if (p.type === 'ambient' || p.type === 'surface') {
          p.angle -= p.speed * delta;
          let nx = Math.cos(p.angle) * p.orbitRadius;
          let ny = p.gy; 
          let nz = Math.sin(p.angle) * p.orbitRadius;
          if (p.orbitAxis === 'tilt1') {
             cx = nx * 0.707 - ny * 0.707; cy = nx * 0.707 + ny * 0.707; cz = nz;
          } else if (p.orbitAxis === 'x') {
             cx = nx; cy = ny * 0.5 - nz * 0.866; cz = ny * 0.866 + nz * 0.5;
          }
          p.gx = cx; p.gy = cy; p.gz = cz;
        } else if (p.type === 'stream') {
           p.gx -= p.speed * 40 * delta; 
           if (p.gx < -40) p.gx = 40 + Math.random()*20;
           cx = p.gx;
        }
      }

      // Interpolate to Mind Map state
      const finalX = cx + (p.mx - cx) * morphT;
      const finalY = cy + (p.my - cy) * morphT;
      const finalZ = cz + (p.mz - cz) * morphT;

      dummy.position.set(finalX, finalY, finalZ);
      
      // Pulse scale slightly based on time
      let finalScale = p.scale;
      if (p.type === 'core') {
        finalScale *= (1 + Math.sin(time * 2 + i) * 0.2);
      }
      
      // Ambient galaxy gets much smaller and fades out partially when Mind Map forms
      if (p.type === 'ambient' && morphT > 0.5) {
        finalScale *= (1 - (morphT - 0.5) * 1.5); // shrink down
      }

      dummy.scale.setScalar(Math.max(0.01, finalScale * 0.15));
      dummy.updateMatrix();

      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh 
      ref={meshRef} 
      args={[undefined, undefined, PARTICLE_COUNT]}
      frustumCulled={false} // Particles are everywhere, skip culling
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial 
        map={glowTexture}
        vertexColors
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}
