import React from 'react';

const Lighting: React.FC = () => {
  return (
    <>
      {/* Ambient light */}
      <ambientLight intensity={0.3} />
      
      {/* Main directional light (sun) */}
      <directionalLight
        position={[50, 100, 50]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={500}
        shadow-camera-left={-100}
        shadow-camera-right={100}
        shadow-camera-top={100}
        shadow-camera-bottom={-100}
      />
      
      {/* Fill lights */}
      <pointLight position={[-50, 50, -50]} intensity={0.5} color="#4ecdc4" />
      <pointLight position={[50, 50, 50]} intensity={0.5} color="#ff6b6b" />
      
      {/* Hemisphere light for sky/ground color */}
      <hemisphereLight
        color="#87ceeb"
        groundColor="#1a1a2e"
        intensity={0.4}
      />
    </>
  );
};

export default Lighting;

// Location: client/src/components/World/Lighting.tsx
