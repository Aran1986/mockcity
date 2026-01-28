import React, { useState, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/gameStore';

const SupplyDrops: React.FC = () => {
  const [drops, setDrops] = useState<Array<{
    id: string;
    position: [number, number, number];
    contents: any;
  }>>([]);

  const playerPosition = useGameStore((state) => state.playerPosition);
  const addToInventory = useGameStore((state) => state.addToInventory);
  const updatePlayerStats = useGameStore((state) => state.updatePlayerStats);

  // Spawn drops every 30 seconds
  useEffect(() => {
    const spawnDrop = () => {
      const x = (Math.random() - 0.5) * 1000;
      const z = (Math.random() - 0.5) * 1000;

      const contents = {
        coins: Math.floor(Math.random() * 900) + 100,
        item: Math.random() > 0.7 ? 'rare-cosmetic' : null,
      };

      const newDrop = {
        id: `drop-${Date.now()}`,
        position: [x, 50, z] as [number, number, number],
        contents,
      };

      setDrops((prev) => [...prev, newDrop]);

      // Remove after 5 minutes
      setTimeout(() => {
        setDrops((prev) => prev.filter((d) => d.id !== newDrop.id));
      }, 300000);
    };

    // Initial drops
    for (let i = 0; i < 5; i++) {
      setTimeout(spawnDrop, i * 1000);
    }

    // Spawn new drops every 30 seconds
    const interval = setInterval(spawnDrop, 30000);

    return () => clearInterval(interval);
  }, []);

  const claimDrop = (dropId: string, contents: any) => {
    // Add coins
    if (contents.coins) {
      updatePlayerStats({ coins: contents.coins });
    }

    // Add item
    if (contents.item) {
      addToInventory(contents.item);
    }

    // Remove drop
    setDrops((prev) => prev.filter((d) => d.id !== dropId));
  };

  return (
    <>
      {drops.map((drop) => (
        <SupplyDrop
          key={drop.id}
          position={drop.position}
          onClaim={() => claimDrop(drop.id, drop.contents)}
          playerPosition={playerPosition}
        />
      ))}
    </>
  );
};

const SupplyDrop: React.FC<{
  position: [number, number, number];
  onClaim: () => void;
  playerPosition: any;
}> = ({ position, onClaim, playerPosition }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [y, setY] = useState(position[1]);
  const [landed, setLanded] = useState(false);

  useFrame((state, delta) => {
    if (!landed) {
      // Fall animation
      setY((prev) => {
        const newY = prev - delta * 20;
        if (newY <= 2) {
          setLanded(true);
          return 2;
        }
        return newY;
      });
    } else if (meshRef.current) {
      // Rotate when landed
      meshRef.current.rotation.y += delta;
      meshRef.current.position.y = 2 + Math.sin(state.clock.elapsedTime * 2) * 0.5;
    }

    // Check if player is near
    const distance = Math.sqrt(
      Math.pow(position[0] - playerPosition.x, 2) +
      Math.pow(position[2] - playerPosition.z, 2)
    );

    if (distance < 3 && landed) {
      onClaim();
    }
  });

  return (
    <group position={[position[0], y, position[2]]}>
      {/* Crate */}
      <mesh ref={meshRef} castShadow>
        <boxGeometry args={[2, 2, 2]} />
        <meshStandardMaterial
          color="#ffe66d"
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>

      {/* Glow effect */}
      <pointLight color="#ffe66d" intensity={20} distance={30} />

      {/* Beacon beam (when landed) */}
      {landed && (
        <mesh position={[0, 10, 0]}>
          <cylinderGeometry args={[0.1, 2, 20, 8, 1, true]} />
          <meshStandardMaterial
            color="#ffe66d"
            emissive="#ffe66d"
            emissiveIntensity={0.5}
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};

export default SupplyDrops;

// Location: client/src/components/Game/SupplyDrops.tsx
