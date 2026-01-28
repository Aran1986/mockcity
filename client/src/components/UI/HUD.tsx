import React, { useState } from 'react';
import { useGameStore } from '../../stores/gameStore';
import './HUD.css';

const HUD: React.FC = () => {
  const playerStats = useGameStore((state) => state.playerStats);
  const playerPosition = useGameStore((state) => state.playerPosition);
  const nearbyPlayers = useGameStore((state) => state.nearbyPlayers);
  const [showStats, setShowStats] = useState(true);

  return (
    <div className="hud-container">
      {/* Top Left - Player Stats */}
      {showStats && (
        <div className="hud-stats">
          <div className="stat-item">
            <span className="stat-icon">💰</span>
            <span className="stat-value">{playerStats.coins.toLocaleString()}</span>
          </div>
          <div className="stat-item">
            <span className="stat-icon">⭐</span>
            <span className="stat-value">Lvl {playerStats.level}</span>
          </div>
          <div className="stat-item">
            <span className="stat-icon">✨</span>
            <span className="stat-value">{playerStats.styleScore}</span>
          </div>
        </div>
      )}

      {/* Top Right - District Info */}
      <div className="hud-district">
        <div className="district-name">{playerPosition.district}</div>
        <div className="district-coords">
          X: {Math.floor(playerPosition.x)} | Z: {Math.floor(playerPosition.z)}
        </div>
        <div className="nearby-players">
          {nearbyPlayers.length} {nearbyPlayers.length === 1 ? 'Player' : 'Players'} Nearby
        </div>
      </div>

      {/* Bottom Left - Quick Actions */}
      <div className="hud-actions">
        <button className="action-btn" title="Builder (B)">
          🏗️
        </button>
        <button className="action-btn" title="Inventory (I)">
          🎒
        </button>
        <button className="action-btn" title="Map (M)">
          🗺️
        </button>
        <button className="action-btn" title="Social (P)">
          👥
        </button>
      </div>

      {/* Bottom Right - Mini Map */}
      <div className="hud-minimap">
        <MiniMap />
      </div>

      {/* Center - Crosshair */}
      <div className="crosshair">
        <div className="crosshair-dot"></div>
      </div>

      {/* Notifications */}
      <div className="hud-notifications">
        {/* Dynamic notifications will appear here */}
      </div>
    </div>
  );
};

// Mini Map Component
const MiniMap: React.FC = () => {
  const playerPosition = useGameStore((state) => state.playerPosition);
  const nearbyPlayers = useGameStore((state) => state.nearbyPlayers);

  const scale = 0.1; // 1 world unit = 0.1 minimap pixels
  const centerX = 75; // Center of 150px map
  const centerY = 75;

  return (
    <svg className="minimap" viewBox="0 0 150 150">
      {/* Background */}
      <rect width="150" height="150" fill="rgba(0, 0, 0, 0.7)" />
      
      {/* Grid */}
      <line x1="75" y1="0" x2="75" y2="150" stroke="#ffffff20" strokeWidth="1" />
      <line x1="0" y1="75" x2="150" y2="75" stroke="#ffffff20" strokeWidth="1" />
      
      {/* Districts (simplified circles) */}
      <circle cx="75" cy="75" r="5" fill="#6c5ce7" opacity="0.5" /> {/* Genesis Plaza */}
      
      {/* Nearby Players */}
      {nearbyPlayers.map((player) => {
        const relX = (player.position.x - playerPosition.x) * scale;
        const relZ = (player.position.z - playerPosition.z) * scale;
        return (
          <circle
            key={player.id}
            cx={centerX + relX}
            cy={centerY + relZ}
            r="2"
            fill="#ff6b6b"
          />
        );
      })}
      
      {/* Player Position (center) */}
      <circle cx="75" cy="75" r="3" fill="#4ecdc4" />
      <circle cx="75" cy="75" r="4" fill="none" stroke="#4ecdc4" strokeWidth="1" />
    </svg>
  );
};

export default HUD;

// Location: client/src/components/UI/HUD.tsx
