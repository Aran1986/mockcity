import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PlayerStats {
  coins: number;
  level: number;
  experience: number;
  styleScore: number;
}

interface PlayerPosition {
  x: number;
  y: number;
  z: number;
  district: string;
}

interface OwnedParcel {
  x: number;
  y: number;
  size: { width: number; height: number };
  type: 'residential' | 'commercial' | 'industrial' | 'event';
  buildings: string[];
}

interface GameState {
  // Authentication
  isAuthenticated: boolean;
  walletAddress: string | null;
  setAuthenticated: (status: boolean, address?: string) => void;

  // Player Data
  playerId: string | null;
  playerName: string;
  avatarConfig: any;
  playerStats: PlayerStats;
  playerPosition: PlayerPosition;
  
  // Inventory
  inventory: any[];
  ownedParcels: OwnedParcel[];
  
  // UI State
  isBuilderOpen: boolean;
  isInventoryOpen: boolean;
  isMapOpen: boolean;
  currentQuest: any | null;
  
  // Multiplayer
  nearbyPlayers: any[];
  friendsList: string[];
  
  // Actions
  updatePlayerStats: (stats: Partial<PlayerStats>) => void;
  updatePlayerPosition: (position: PlayerPosition) => void;
  toggleBuilder: () => void;
  toggleInventory: () => void;
  toggleMap: () => void;
  addToInventory: (item: any) => void;
  addParcel: (parcel: OwnedParcel) => void;
  setNearbyPlayers: (players: any[]) => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      // Initial State
      isAuthenticated: false,
      walletAddress: null,
      playerId: null,
      playerName: 'Player',
      avatarConfig: {},
      playerStats: {
        coins: 1000,
        level: 1,
        experience: 0,
        styleScore: 0,
      },
      playerPosition: {
        x: 0,
        y: 0,
        z: 0,
        district: 'Genesis Plaza',
      },
      inventory: [],
      ownedParcels: [],
      isBuilderOpen: false,
      isInventoryOpen: false,
      isMapOpen: false,
      currentQuest: null,
      nearbyPlayers: [],
      friendsList: [],

      // Actions
      setAuthenticated: (status, address) =>
        set({ isAuthenticated: status, walletAddress: address || null }),

      updatePlayerStats: (stats) =>
        set((state) => ({
          playerStats: { ...state.playerStats, ...stats },
        })),

      updatePlayerPosition: (position) =>
        set({ playerPosition: position }),

      toggleBuilder: () =>
        set((state) => ({ isBuilderOpen: !state.isBuilderOpen })),

      toggleInventory: () =>
        set((state) => ({ isInventoryOpen: !state.isInventoryOpen })),

      toggleMap: () =>
        set((state) => ({ isMapOpen: !state.isMapOpen })),

      addToInventory: (item) =>
        set((state) => ({ inventory: [...state.inventory, item] })),

      addParcel: (parcel) =>
        set((state) => ({ ownedParcels: [...state.ownedParcels, parcel] })),

      setNearbyPlayers: (players) =>
        set({ nearbyPlayers: players }),
    }),
    {
      name: 'mock-city-storage',
      partialize: (state) => ({
        walletAddress: state.walletAddress,
        playerName: state.playerName,
        avatarConfig: state.avatarConfig,
        playerStats: state.playerStats,
        ownedParcels: state.ownedParcels,
      }),
    }
  )
);

// Location: client/src/stores/gameStore.ts
