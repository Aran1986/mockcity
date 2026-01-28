import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RigidBody } from '@react-three/rapier';

interface NeonDistrictProps {
  position: [number, number, number];
}

const NeonDistrict: React.FC<NeonDistrictProps> = ({ position }) => {
  return (
    <group position={position}>
      {/* District Ground */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[400, 1, 400]} />
          <meshStandardMaterial color="#0f0f1e" metalness={0.9} roughness={0.3} />
        </mesh>
      </RigidBody>

      {/* Rain Effect */}
      <RainEffect position={[0, 50, 0]} />

      {/* Cyberpunk Buildings Grid */}
      {generateBuildingGrid()}

      {/* Neon Signs */}
      <NeonSign position={[-50, 25, 0]} text="MOCK CITY" color="#ff006e" />
      <NeonSign position={[50, 20, -50]} text="CASINO" color="#06ffa5" />
      <NeonSign position={[0, 30, 50]} text="CYBER MARKET" color="#ffbe0b" />

      {/* Street Lights */}
      {generateStreetLights()}

      {/* Ambient neon glow */}
      <fog attach="fog" args={['#ff006e', 100, 300]} />
    </group>
  );
};

// Generate grid of cyberpunk buildings
function generateBuildingGrid() {
  const buildings: JSX.Element[] = [];
  const gridSize = 8;
  const spacing = 50;

  for (let x = -gridSize / 2; x < gridSize / 2; x++) {
    for (let z = -gridSize / 2; z < gridSize / 2; z++) {
      if (x === 0 && z === 0) continue; // Leave center empty
      
      const height = 20 + Math.random() * 60;
      const color = ['#ff006e', '#06ffa5', '#ffbe0b', '#8338ec'][Math.floor(Math.random() * 4)];
      
      buildings.push(
        <CyberpunkBuilding
          key={`building-${x}-${z}`}
          position={[x * spacing, height / 2, z * spacing]}
          height={height}
          color={color}
        />
      );
    }
  }

  return buildings;
}

// Cyberpunk Building Component
const CyberpunkBuilding: React.FC<{
  position: [number, number, number];
  height: number;
  color: string;
}> = ({ position, height, color }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (glowRef.current) {
      glowRef.current.material.emissiveIntensity = 
        0.5 + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.3;
    }
  });

  return (
    <group position={position}>
      <RigidBody type="fixed" colliders="cuboid">
        {/* Main Building */}
        <mesh ref={meshRef} castShadow receiveShadow>
          <boxGeometry args={[15, height, 15]} />
          <meshStandardMaterial
            color="#1a1a2e"
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
      </RigidBody>

      {/* Neon Edges */}
      <mesh ref={glowRef} position={[0, 0, 8]}>
        <boxGeometry args={[16, height + 2, 0.5]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          transparent
          opacity={0.8}
        />
      </mesh>

      <pointLight
        position={[0, height / 2, 8]}
        color={color}
        intensity={20}
        distance={50}
      />

      {/* Rooftop Details */}
      <mesh position={[0, height / 2 + 3, 0]} castShadow>
        <boxGeometry args={[10, 2, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  );
};

// Neon Sign Component
const NeonSign: React.FC<{
  position: [number, number, number];
  text: string;
  color: string;
}> = ({ position, text, color }) => {
  const signRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (signRef.current) {
      signRef.current.material.emissiveIntensity = 
        0.7 + Math.sin(state.clock.elapsedTime * 3) * 0.3;
    }
  });

  return (
    <group position={position}>
      <mesh ref={signRef}>
        <boxGeometry args={[40, 8, 1]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.7}
          transparent
          opacity={0.9}
        />
      </mesh>
      <pointLight color={color} intensity={50} distance={100} />
    </group>
  );
};

// Rain Effect
const RainEffect: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const rainRef = useRef<THREE.Points>(null);

  const rainCount = 5000;
  const positions = useMemo(() => {
    const pos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 400;
      pos[i * 3 + 1] = Math.random() * 100;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 400;
    }
    return pos;
  }, []);

  useFrame(() => {
    if (rainRef.current) {
      const positions = rainRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < rainCount; i++) {
        positions[i * 3 + 1] -= 2;
        if (positions[i * 3 + 1] < 0) {
          positions[i * 3 + 1] = 100;
        }
      }
      rainRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <points ref={rainRef} position={position}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={rainCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        color="#4ecdc4"
        transparent
        opacity={0.6}
      />
    </points>
  );
};

// Street Lights
function generateStreetLights() {
  const lights: JSX.Element[] = [];
  const spacing = 30;
  
  for (let i = -6; i <= 6; i++) {
    lights.push(
      <StreetLight
        key={`light-x-${i}`}
        position={[i * spacing, 10, -150]}
      />
    );
    lights.push(
      <StreetLight
        key={`light-z-${i}`}
        position={[-150, 10, i * spacing]}
      />
    );
  }
  
  return lights;
}

const StreetLight: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.2, 0.2, 10, 8]} />
        <meshStandardMaterial color="#2a2a3e" />
      </mesh>
      <pointLight
        position={[0, 5, 0]}
        color="#ffe66d"
        intensity={15}
        distance={40}
        castShadow
      />
      <mesh position={[0, 5, 0]}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial
          color="#ffe66d"
          emissive="#ffe66d"
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  );
};

export default NeonDistrict;

// Location: client/src/components/Districts/NeonDistrict.tsx
