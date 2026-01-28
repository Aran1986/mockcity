import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

// Components
import Player from '../Player/Player';
import GenesisPlaza from '../Districts/GenesisPlaza';
import NeonDistrict from '../Districts/NeonDistrict';
import GreenForestZone from '../Districts/GreenForestZone';
import Lighting from './Lighting';
import SupplyDrops from '../Game/SupplyDrops';
import DataKiosks from '../Game/DataKiosks';

// Hooks
import { useMultiplayer } from '../../hooks/useMultiplayer';
import { useGameStore } from '../../stores/gameStore';

const World: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const playerPosition = useGameStore((state) => state.playerPosition);
  
  // Initialize multiplayer connection
  const { otherPlayers, sendPositionUpdate } = useMultiplayer();

  useFrame(() => {
    // Update multiplayer position every frame
    sendPositionUpdate(playerPosition);
  });

  return (
    <group ref={groupRef}>
      {/* Sky & Environment */}
      <Sky
        distance={450000}
        sunPosition={[0, 1, 0]}
        inclination={0.6}
        azimuth={0.25}
      />
      <Environment preset="sunset" />
      <fog attach="fog" args={['#1a1a2e', 50, 500]} />

      {/* Lighting */}
      <Lighting />

      {/* Ground Plane */}
      <ContactShadows
        position={[0, 0, 0]}
        opacity={0.5}
        scale={1000}
        blur={2}
        far={100}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[5000, 5000]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>

      {/* Districts */}
      <GenesisPlaza position={[0, 0, 0]} />
      <NeonDistrict position={[0, 0, -300]} />
      <GreenForestZone position={[300, 0, 0]} />

      {/* Game Elements */}
      <SupplyDrops />
      <DataKiosks />

      {/* Player */}
      <Player />

      {/* Other Players */}
      {otherPlayers.map((player) => (
        <OtherPlayerAvatar
          key={player.id}
          position={[player.position.x, player.position.y, player.position.z]}
          name={player.name}
          avatarConfig={player.avatarConfig}
        />
      ))}
    </group>
  );
};

// Other Player Avatar Component
const OtherPlayerAvatar: React.FC<{
  position: [number, number, number];
  name: string;
  avatarConfig: any;
}> = ({ position, name, avatarConfig }) => {
  return (
    <group position={position}>
      {/* Simple capsule for now */}
      <mesh castShadow>
        <capsuleGeometry args={[0.3, 1.4, 8, 16]} />
        <meshStandardMaterial color={avatarConfig.color || '#ff6b6b'} />
      </mesh>
      {/* Name tag */}
      <mesh position={[0, 2.2, 0]}>
        <planeGeometry args={[1, 0.3]} />
        <meshBasicMaterial color="black" opacity={0.6} transparent />
      </mesh>
    </group>
  );
};

export default World;

// Location: client/src/components/World/World.tsx
