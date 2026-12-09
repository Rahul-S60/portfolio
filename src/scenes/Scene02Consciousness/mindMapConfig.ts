import * as THREE from 'three';

export interface WorldConfig {
  id: string;
  label: string;
  subLabel: string;
  position: THREE.Vector3;
  radius: number;
  type: 'memory' | 'knowledge' | 'ai' | 'projects' | 'future';
  ring?: boolean;
}

// 3D coordinates for cinematic asymmetric layout
export const WORLDS: WorldConfig[] = [
  {
    id: 'memory',
    label: 'MEMORY',
    subLabel: 'EXPERIENCES THAT SHAPE',
    type: 'memory',
    position: new THREE.Vector3(-7, 4.5, -4),
    radius: 2.0,
  },
  {
    id: 'knowledge',
    label: 'KNOWLEDGE',
    subLabel: 'TECHNOLOGIES I MASTER',
    type: 'knowledge',
    position: new THREE.Vector3(-9.5, -1, 2),
    radius: 2.3,
    ring: true,
  },
  {
    id: 'ai',
    label: 'AI',
    subLabel: 'INTELLIGENCE I EXPLORE',
    type: 'ai',
    position: new THREE.Vector3(8.5, 3.5, 1),
    radius: 2.2,
  },
  {
    id: 'projects',
    label: 'PROJECTS',
    subLabel: 'THINGS I BUILD',
    type: 'projects',
    position: new THREE.Vector3(-3.5, -4.5, 4),
    radius: 2.6,
  },
  {
    id: 'future',
    label: 'FUTURE',
    subLabel: 'WORLDS I ENVISION',
    type: 'future',
    position: new THREE.Vector3(9.5, -4.5, -3),
    radius: 2.1,
  }
];

export const MOBILE_WORLDS: WorldConfig[] = [
  {
    ...WORLDS[0],
    position: new THREE.Vector3(-5, 14, 0),
    radius: 2.8,
  },
  {
    ...WORLDS[1],
    position: new THREE.Vector3(5, 6, 0),
    radius: 3.2,
  },
  {
    ...WORLDS[2],
    position: new THREE.Vector3(-4, -2, 0),
    radius: 3.0,
  },
  {
    ...WORLDS[3],
    position: new THREE.Vector3(6, -10, 0),
    radius: 3.5,
  },
  {
    ...WORLDS[4],
    position: new THREE.Vector3(-5, -18, 0),
    radius: 2.8,
  }
];
