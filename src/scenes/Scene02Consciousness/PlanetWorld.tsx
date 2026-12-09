'use client';

import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { WorldConfig } from './mindMapConfig';

interface Props {
  config: WorldConfig;
  scrollProgress: number;
  isMobile: boolean;
  onHover: (id: string | null) => void;
  hoveredId: string | null;
}

export function PlanetWorld({ config, scrollProgress, isMobile, onHover, hoveredId }: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const planetMeshRef = useRef<THREE.Mesh>(null);
  const atmosMeshRef = useRef<THREE.Mesh>(null);
  const ringMeshRef = useRef<THREE.Mesh>(null);

  const timeRef = useRef(0);

  const [hovered, setHovered] = useState(false);

  // Compute spawn/formation animation based on scroll progress
  // Planets begin forming at 50% and stabilize by 80%
  const morphT = Math.max(0, Math.min(1, (scrollProgress - 0.5) / 0.3));
  
  // Easing function for smooth spawn
  const scaleT = morphT * morphT * (3 - 2 * morphT);
  
  const isHovered = hoveredId === config.id;
  const isOtherHovered = hoveredId !== null && !isHovered;

  const currentRadius = config.radius * (isHovered ? 1.05 : 1.0);

  // Reusable objects for useFrame
  const vec = useMemo(() => new THREE.Vector3(), []);
  
  useFrame((state, delta) => {
    timeRef.current += delta;
    const time = timeRef.current;
    
    if (!groupRef.current || !planetMeshRef.current || scaleT < 0.01) return;
    const driftY = Math.sin(time * 0.5 + config.position.x) * 0.5;
    
    groupRef.current.position.copy(config.position);
    groupRef.current.position.y += driftY;
    
    // Scale up during formation
    groupRef.current.scale.setScalar(scaleT);

    // Rotate slowly
    planetMeshRef.current.rotation.y += delta * 0.05;
    
    if (atmosMeshRef.current) {
      // Atmosphere pulses slightly on hover
      const atmosScale = isHovered ? 1.15 : 1.1;
      atmosMeshRef.current.scale.setScalar(atmosScale);
      
      const atmosMat = atmosMeshRef.current.material as THREE.MeshBasicMaterial;
      const targetOpacity = isHovered ? 0.08 : 0.03;
      atmosMat.opacity += (targetOpacity - atmosMat.opacity) * 5 * delta;
    }

    if (ringMeshRef.current) {
      ringMeshRef.current.rotation.x = Math.PI / 2 + Math.sin(time * 0.2) * 0.1;
      ringMeshRef.current.rotation.z -= delta * 0.1;
    }
  });

  if (scaleT < 0.01) return null;

  return (
    <group 
      ref={groupRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHover(config.id);
      }}
      onPointerOut={(e) => {
        setHovered(false);
        onHover(null);
      }}
    >
      {/* 1. Main Dark Planet Body */}
      <mesh ref={planetMeshRef}>
        <sphereGeometry args={[currentRadius, 64, 64]} />
        <meshStandardMaterial 
          color="#060709" // Slightly lifted charcoal to reveal form against #010203
          roughness={0.85} // Soft gradient, no sharp hotspot
          metalness={0.05} // Low metalness to keep it looking dark and matte
        />
      </mesh>

      {/* 2. Atmospheric Shell (Subtle rim) */}
      <mesh ref={atmosMeshRef}>
        <sphereGeometry args={[currentRadius * 1.015, 32, 32]} />
        <meshBasicMaterial 
          color="#ffdeb3"
          transparent
          opacity={0.008} // Extremely thin digital dust rim
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.BackSide} 
        />
      </mesh>

      {/* 3. Optional Local Ring (e.g. for KNOWLEDGE) */}
      {config.ring && (
        <mesh ref={ringMeshRef}>
          <ringGeometry args={[currentRadius * 1.4, currentRadius * 1.42, 64]} />
          <meshBasicMaterial 
            color="#aaccff" 
            transparent 
            opacity={0.15} 
            side={THREE.DoubleSide} 
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* 4. HTML Labels anchored to 3D position */}
      {/* Positioned slightly offset to the right/top to avoid occluding the planet */}
      <Html 
        position={[currentRadius * 1.2, currentRadius * 0.5, 0]} 
        center={false}
        className="pointer-events-none transition-opacity duration-500"
        style={{
          opacity: isOtherHovered ? 0.3 : 1,
          textShadow: isHovered ? '0 0 15px rgba(255,255,255,0.6)' : '0 0 10px rgba(255,255,255,0.2)'
        }}
      >
        <div className="flex flex-col items-start w-max">
          <span className="font-mono text-[11px] md:text-[14px] tracking-[0.3em] uppercase text-white">
            {config.label}
          </span>
          {(!isMobile) && (
            <span className="font-mono text-[7px] md:text-[9px] tracking-[0.2em] uppercase text-white/50 mt-1">
              {config.subLabel}
            </span>
          )}
        </div>
      </Html>

    </group>
  );
}
