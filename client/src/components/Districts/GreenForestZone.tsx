import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RigidBody } from '@react-three/rapier';

interface GreenForestZoneProps {
  position: [number, number, number];
}

const GreenForestZone: React.FC<GreenForestZoneProps> = ({ position }) => {
  return (
    <group position={position}>
      {/* Forest Ground */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[400, 1, 400]} />
          <meshStandardMaterial color="#1a5c1a" roughness={0.8} />
        </mesh>
      </RigidBody>

      {/* Bio-dome structure */}
      <mesh position={[0, 50, 0]}>
        <sphereGeometry args={[200, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#4ecdc4"
          transparent
          opacity={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Trees */}
      {generateTrees()}

      {/* Bioluminescent plants */}
      {generateGlowingPlants()}

      {/* Wooden platforms */}
      <WoodenPlatform position={[0, 5, 0]} />
      <WoodenPlatform position={[50, 8, 50]} />
      <WoodenPlatform position={[-50, 6, -50]} />

      {/* Ambient forest lighting */}
      <pointLight position={[0, 30, 0]} color="#90ee90" intensity={20} distance={200} />
    </group>
  );
};

// Generate random trees
function generateTrees() {
  const trees: JSX.Element[] = [];
  const treeCount = 50;

  for (let i = 0; i < treeCount; i++) {
    const x = (Math.random() - 0.5) * 350;
    const z = (Math.random() - 0.5) * 350;
    const height = 15 + Math.random() * 20;

    trees.push(
      <Tree
        key={`tree-${i}`}
        position={[x, height / 2, z]}
        height={height}
      />
    );
  }

  return trees;
}

// Tree Component
const Tree: React.FC<{
  position: [number, number, number];
  height: number;
}> = ({ position, height }) => {
  return (
    <group position={position}>
      <RigidBody type="fixed" colliders="cylinder">
        {/* Trunk */}
        <mesh castShadow>
          <cylinderGeometry args={[1, 1.5, height, 8]} />
          <meshStandardMaterial color="#4a2511" />
        </mesh>
      </RigidBody>

      {/* Foliage */}
      <mesh position={[0, height / 2 + 3, 0]} castShadow>
        <coneGeometry args={[8, 12, 8]} />
        <meshStandardMaterial color="#2d5016" />
      </mesh>
      <mesh position={[0, height / 2 + 7, 0]} castShadow>
        <coneGeometry args={[6, 10, 8]} />
        <meshStandardMaterial color="#3d6b1f" />
      </mesh>
    </group>
  );
};

// Glowing Plants
function generateGlowingPlants() {
  const plants: JSX.Element[] = [];
  const plantCount = 100;

  for (let i = 0; i < plantCount; i++) {
    const x = (Math.random() - 0.5) * 380;
    const z = (Math.random() - 0.5) * 380;
    const color = ['#00ff88', '#00ffff', '#ff00ff'][Math.floor(Math.random() * 3)];

    plants.push(
      <GlowingPlant
        key={`plant-${i}`}
        position={[x, 1, z]}
        color={color}
      />
    );
  }

  return plants;
}

const GlowingPlant: React.FC<{
  position: [number, number, number];
  color: string;
}> = ({ position, color }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.material.emissiveIntensity =
        0.5 + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.5;
    }
  });

  return (
    <group position={position}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.3, 8, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
        />
      </mesh>
      <pointLight color={color} intensity={2} distance={5} />
    </group>
  );
};

// Wooden Platform
const WoodenPlatform: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  return (
    <RigidBody type="fixed" colliders="cuboid">
      <mesh position={position} castShadow receiveShadow>
        <boxGeometry args={[20, 1, 20]} />
        <meshStandardMaterial color="#8b4513" roughness={0.9} />
      </mesh>
    </RigidBody>
  );
};

export default GreenForestZone;

// Location: client/src/components/Districts/GreenForestZone.tsx
