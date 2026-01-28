import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useGameStore } from '../stores/gameStore';

const SERVER_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:3001';

interface PlayerData {
  id: string;
  name: string;
  position: { x: number; y: number; z: number };
  avatarConfig: any;
  district: string;
}

export const useMultiplayer = () => {
  const socketRef = useRef<Socket | null>(null);
  const [otherPlayers, setOtherPlayers] = useState<PlayerData[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const playerId = useGameStore((state) => state.playerId);
  const playerName = useGameStore((state) => state.playerName);
  const avatarConfig = useGameStore((state) => state.avatarConfig);
  const walletAddress = useGameStore((state) => state.walletAddress);
  const setNearbyPlayers = useGameStore((state) => state.setNearbyPlayers);

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io(SERVER_URL, {
      auth: {
        walletAddress,
        playerId,
        playerName,
      },
    });

    const socket = socketRef.current;

    // Connection events
    socket.on('connect', () => {
      console.log('Connected to multiplayer server');
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from multiplayer server');
      setIsConnected(false);
    });

    // Player events
    socket.on('player-joined', (player: PlayerData) => {
      console.log('Player joined:', player.name);
      setOtherPlayers((prev) => [...prev, player]);
    });

    socket.on('player-left', (playerId: string) => {
      console.log('Player left:', playerId);
      setOtherPlayers((prev) => prev.filter((p) => p.id !== playerId));
    });

    socket.on('player-moved', (data: { playerId: string; position: any }) => {
      setOtherPlayers((prev) =>
        prev.map((p) =>
          p.id === data.playerId ? { ...p, position: data.position } : p
        )
      );
    });

    socket.on('players-list', (players: PlayerData[]) => {
      setOtherPlayers(players);
    });

    // District updates
    socket.on('district-changed', (data: { playerId: string; district: string }) => {
      setOtherPlayers((prev) =>
        prev.map((p) =>
          p.id === data.playerId ? { ...p, district: data.district } : p
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [playerId, playerName, walletAddress]);

  // Update nearby players in store
  useEffect(() => {
    setNearbyPlayers(otherPlayers);
  }, [otherPlayers, setNearbyPlayers]);

  // Send position update
  const sendPositionUpdate = (position: { x: number; y: number; z: number; district: string }) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('update-position', position);
    }
  };

  // Send chat message
  const sendChatMessage = (message: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('chat-message', {
        playerId,
        playerName,
        message,
        timestamp: Date.now(),
      });
    }
  };

  // Send emote
  const sendEmote = (emoteType: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('player-emote', {
        playerId,
        emoteType,
      });
    }
  };

  // Request trade
  const requestTrade = (targetPlayerId: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('trade-request', {
        from: playerId,
        to: targetPlayerId,
      });
    }
  };

  return {
    isConnected,
    otherPlayers,
    sendPositionUpdate,
    sendChatMessage,
    sendEmote,
    requestTrade,
  };
};

// Location: client/src/hooks/useMultiplayer.ts
