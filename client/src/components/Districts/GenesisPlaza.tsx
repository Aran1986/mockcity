import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RigidBody } from '@react-three/rapier';

interface GenesisPlazeProps {
  position: [number, number, number];
}

const GenesisPlaza: React.FC<GenesisPlazeProps> = ({ position }) => {
  const beaconRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (beaconRef.current) {
      beaconRef.current.rotation.y += 0.005;
      const pulse = Math.sin(state.clock.elapsedTime * 2) * 0.2 + 1;
      beaconRef.current.scale.set(1, pulse, 1);
    }
  });

  return (
    <group position={position}>
      {/* Central Plaza Ground */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh receiveShadow position={[0, 0, 0]}>
          <cylinderGeometry args={[250, 250, 2, 64]} />
          <meshStandardMaterial 
            color="#2a2a3e" 
            metalness={0.8} 
            roughness={0.2}
          />
        </mesh>
      </RigidBody>

      {/* The Beacon - 200m tall lighthouse */}
      <group position={[0, 0, 0]}>
        <mesh ref={beaconRef} castShadow>
          <cylinderGeometry args={[5, 8, 200, 32]} />
          <meshStandardMaterial 
            color="#6c5ce7" 
            emissive="#6c5ce7" 
            emissiveIntensity={0.5}
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
        
        {/* Beacon Light */}
        <pointLight
          position={[0, 200, 0]}
          color="#6c5ce7"
          intensity={100}
          distance={500}
          castShadow
        />
        
        {/* Top Crystal */}
        <mesh position={[0, 105, 0]} castShadow>
          <octahedronGeometry args={[10, 0]} />
          <meshStandardMaterial
            color="#a29bfe"
            emissive="#a29bfe"
            emissiveIntensity={1}
            metalness={1}
            roughness={0}
          />
        </mesh>
      </group>

      {/* Holographic Billboards (8 around plaza) */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const x = Math.cos(angle) * 200;
        const z = Math.sin(angle) * 200;
        return (
          <HolographicBillboard
            key={i}
            position={[x, 15, z]}
            rotation={[0, -angle + Math.PI / 2, 0]}
          />
        );
      })}

      {/* Stage Area */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 1, -150]} castShadow receiveShadow>
          <boxGeometry args={[80, 2, 40]} />
          <meshStandardMaterial color="#1a1a2e" metalness={0.5} />
        </mesh>
      </RigidBody>

      {/* Stage Lights */}
      {Array.from({ length: 6 }).map((_, i) => (
        <spotLight
          key={i}
          position={[-40 + i * 16, 30, -150]}
          color={['#ff6b6b', '#4ecdc4', '#ffe66d'][i % 3]}
          intensity={50}
          angle={0.3}
          penumbra={0.5}
          castShadow
        />
      ))}

      {/* Fountain */}
      <group position={[0, 0, 150]}>
        <RigidBody type="fixed" colliders="cylinder">
          <mesh receiveShadow>
            <cylinderGeometry args={[30, 30, 3, 32]} />
            <meshStandardMaterial color="#1e3a8a" metalness={0.9} roughness={0.1} />
          </mesh>
        </RigidBody>
        
        {/* Water effect */}
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[25, 25, 0.5, 32]} />
          <meshStandardMaterial
            color="#4ecdc4"
            transparent
            opacity={0.6}
            metalness={0.5}
            roughness={0.1}
          />
        </mesh>
        
        <pointLight position={[0, 5, 0]} color="#4ecdc4" intensity={20} />
      </group>

      {/* Ambient particles (stars/lights) */}
      <ParticleField center={[0, 50, 0]} />
    </group>
  );
};

// Holographic Billboard Component
const HolographicBillboard: React.FC<{
  position: [number, number, number];
  rotation: [number, number, number];
}> = ({ position, rotation }) => {
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.emissiveIntensity = 
        0.5 + Math.sin(state.clock.elapsedTime * 2) * 0.3;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[40, 25, 2]} />
        <meshStandardMaterial
          ref={materialRef}
          color="#ff6b6b"
          emissive="#ff6b6b"
          emissiveIntensity={0.5}
          transparent
          opacity={0.8}
        />
      </mesh>
      <pointLight color="#ff6b6b" intensity={10} distance={50} />
    </group>
  );
};

// Particle Field Component
const ParticleField: React.FC<{ center: [number, number, number] }> = ({ center }) => {
  const particlesRef = useRef<THREE.Points>(null);

  const particleCount = 500;
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 400;
    positions[i * 3 + 1] = Math.random() * 100 + 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 400;
  }

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += 0.0002;
    }
  });

  return (
    <points ref={particlesRef} position={center}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.5}
        color="#a29bfe"
        transparent
        opacity={0.8}
        sizeAttenuation={true}
      />
    </points>
  );
};

export default GenesisPlaza;

// Location: client/src/components/Districts/GenesisPlaza.tsx
