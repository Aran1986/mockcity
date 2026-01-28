import { Server, Socket } from 'socket.io';

interface Player {
  id: string;
  name: string;
  walletAddress: string;
  socketId: string;
  position: {
    x: number;
    y: number;
    z: number;
    district: string;
  };
  avatarConfig: any;
}

export class MultiplayerService {
  private io: Server;
  private players: Map<string, Player> = new Map();
  private districtInstances: Map<string, Set<string>> = new Map();

  constructor(io: Server) {
    this.io = io;
  }

  playerJoined(socket: Socket, playerData: Partial<Player>) {
    const player: Player = {
      id: playerData.id!,
      name: playerData.name!,
      walletAddress: playerData.walletAddress!,
      socketId: socket.id,
      position: {
        x: 0,
        y: 2,
        z: 0,
        district: 'Genesis Plaza',
      },
      avatarConfig: playerData.avatarConfig || {},
    };

    this.players.set(socket.id, player);

    // Add to district instance
    this.joinDistrict(socket.id, 'Genesis Plaza');

    // Send current players list to new player
    const otherPlayers = Array.from(this.players.values())
      .filter((p) => p.socketId !== socket.id)
      .map((p) => ({
        id: p.id,
        name: p.name,
        position: p.position,
        avatarConfig: p.avatarConfig,
      }));

    socket.emit('players-list', otherPlayers);

    // Broadcast new player to others
    socket.broadcast.emit('player-joined', {
      id: player.id,
      name: player.name,
      position: player.position,
      avatarConfig: player.avatarConfig,
    });

    console.log(`Player ${player.name} joined. Total players: ${this.players.size}`);
  }

  updatePlayerPosition(socketId: string, position: any) {
    const player = this.players.get(socketId);
    if (!player) return;

    const oldDistrict = player.position.district;
    player.position = position;

    // Check if district changed
    if (oldDistrict !== position.district) {
      this.changeDistrict(socketId, oldDistrict, position.district);
    }

    // Broadcast position update to players in same district
    const districtPlayers = this.districtInstances.get(position.district);
    if (districtPlayers) {
      districtPlayers.forEach((targetSocketId) => {
        if (targetSocketId !== socketId) {
          this.io.to(targetSocketId).emit('player-moved', {
            playerId: player.id,
            position: player.position,
          });
        }
      });
    }
  }

  broadcastChatMessage(data: any) {
    const player = this.players.get(data.playerId);
    if (!player) return;

    // Broadcast to players in same district
    const districtPlayers = this.districtInstances.get(player.position.district);
    if (districtPlayers) {
      districtPlayers.forEach((socketId) => {
        this.io.to(socketId).emit('chat-message', {
          playerId: data.playerId,
          playerName: data.playerName,
          message: data.message,
          timestamp: data.timestamp,
        });
      });
    }
  }

  broadcastEmote(socketId: string, emoteType: string) {
    const player = this.players.get(socketId);
    if (!player) return;

    const districtPlayers = this.districtInstances.get(player.position.district);
    if (districtPlayers) {
      districtPlayers.forEach((targetSocketId) => {
        if (targetSocketId !== socketId) {
          this.io.to(targetSocketId).emit('player-emote', {
            playerId: player.id,
            emoteType,
          });
        }
      });
    }
  }

  initiateTrade(socketId1: string, socketId2: string) {
    const player1 = this.players.get(socketId1);
    const player2 = this.players.get(socketId2);

    if (!player1 || !player2) return;

    // Create trade session
    const tradeSessionId = `trade-${Date.now()}`;

    this.io.to(socketId1).emit('trade-initiated', {
      sessionId: tradeSessionId,
      withPlayer: player2.name,
    });

    this.io.to(socketId2).emit('trade-initiated', {
      sessionId: tradeSessionId,
      withPlayer: player1.name,
    });
  }

  playerLeft(socketId: string) {
    const player = this.players.get(socketId);
    if (!player) return;

    // Remove from district
    const districtPlayers = this.districtInstances.get(player.position.district);
    if (districtPlayers) {
      districtPlayers.delete(socketId);
    }

    // Remove from players map
    this.players.delete(socketId);

    // Broadcast to others
    this.io.emit('player-left', player.id);

    console.log(`Player ${player.name} left. Total players: ${this.players.size}`);
  }

  private joinDistrict(socketId: string, district: string) {
    if (!this.districtInstances.has(district)) {
      this.districtInstances.set(district, new Set());
    }

    this.districtInstances.get(district)!.add(socketId);
  }

  private leaveDistrict(socketId: string, district: string) {
    const districtPlayers = this.districtInstances.get(district);
    if (districtPlayers) {
      districtPlayers.delete(socketId);

      // Clean up empty district instances
      if (districtPlayers.size === 0) {
        this.districtInstances.delete(district);
      }
    }
  }

  private changeDistrict(socketId: string, oldDistrict: string, newDistrict: string) {
    this.leaveDistrict(socketId, oldDistrict);
    this.joinDistrict(socketId, newDistrict);

    const player = this.players.get(socketId);
    if (player) {
      this.io.emit('district-changed', {
        playerId: player.id,
        district: newDistrict,
      });

      console.log(`Player ${player.name} moved from ${oldDistrict} to ${newDistrict}`);
    }
  }

  getPlayerCount(): number {
    return this.players.size;
  }

  getDistrictPlayerCount(district: string): number {
    return this.districtInstances.get(district)?.size || 0;
  }
}

// Location: server/src/services/MultiplayerService.ts
