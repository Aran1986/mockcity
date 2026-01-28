import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useGameStore } from '../../stores/gameStore';

const DataKiosks: React.FC = () => {
  const kioskPositions: Array<[number, number, number]> = [
    [0, 0, 100],    // Genesis Plaza
    [50, 0, -250],  // Neon District
    [250, 0, 50],   // Green Forest
    [-100, 0, -100],
    [150, 0, 150],
  ];

  return (
    <>
      {kioskPositions.map((pos, i) => (
        <DataKiosk key={`kiosk-${i}`} position={pos} />
      ))}
    </>
  );
};

const DataKiosk: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isNear, setIsNear] = useState(false);
  const [isWatching, setIsWatching] = useState(false);
  const [timeWatched, setTimeWatched] = useState(0);

  const playerPosition = useGameStore((state) => state.playerPosition);
  const updatePlayerStats = useGameStore((state) => state.updatePlayerStats);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }

    // Check if player is near
    const distance = Math.sqrt(
      Math.pow(position[0] - playerPosition.x, 2) +
      Math.pow(position[2] - playerPosition.z, 2)
    );

    setIsNear(distance < 5);

    // Track watch time
    if (isWatching) {
      setTimeWatched((prev) => prev + delta);

      // Reward after 30 seconds
      if (timeWatched >= 30) {
        updatePlayerStats({ coins: 50 });
        setIsWatching(false);
        setTimeWatched(0);
      }
    }
  });

  const startWatching = () => {
    setIsWatching(true);
    setTimeWatched(0);
  };

  return (
    <group position={position}>
      {/* Kiosk Structure */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[3, 3, 0.5]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.8} />
      </mesh>

      {/* Screen */}
      <mesh ref={meshRef} position={[0, 1.5, 0.26]} castShadow>
        <planeGeometry args={[2.5, 2]} />
        <meshStandardMaterial
          color="#4ecdc4"
          emissive="#4ecdc4"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Post */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 1, 8]} />
        <meshStandardMaterial color="#2a2a3e" />
      </mesh>

      {/* Glow */}
      <pointLight position={[0, 1.5, 0.5]} color="#4ecdc4" intensity={10} distance={15} />

      {/* UI Prompt */}
      {isNear && !isWatching && (
        <Html position={[0, 3.5, 0]} center>
          <div
            style={{
              background: 'rgba(0, 0, 0, 0.8)',
              padding: '15px 25px',
              borderRadius: '10px',
              border: '2px solid #4ecdc4',
              color: '#fff',
              fontSize: '16px',
              fontFamily: 'Orbitron, sans-serif',
              textAlign: 'center',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
            onClick={startWatching}
          >
            <div>📺 Watch Broadcast</div>
            <div style={{ fontSize: '14px', color: '#4ecdc4', marginTop: '5px' }}>
              Earn 50 Coins (30s)
            </div>
          </div>
        </Html>
      )}

      {/* Watching Progress */}
      {isWatching && (
        <Html position={[0, 3.5, 0]} center>
          <div
            style={{
              background: 'rgba(0, 0, 0, 0.8)',
              padding: '15px 25px',
              borderRadius: '10px',
              border: '2px solid #ffe66d',
              color: '#fff',
              fontSize: '16px',
              fontFamily: 'Orbitron, sans-serif',
              textAlign: 'center',
            }}
          >
            <div>⏱️ Watching...</div>
            <div style={{ fontSize: '14px', color: '#ffe66d', marginTop: '5px' }}>
              {Math.floor(timeWatched)}s / 30s
            </div>
            <div
              style={{
                width: '200px',
                height: '8px',
                background: '#1a1a2e',
                borderRadius: '4px',
                marginTop: '10px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${(timeWatched / 30) * 100}%`,
                  height: '100%',
                  background: '#ffe66d',
                  transition: 'width 0.1s',
                }}
              />
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

export default DataKiosks;

// Location: client/src/components/Game/DataKiosks.tsx
