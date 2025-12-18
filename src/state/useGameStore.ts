import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

interface Player {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  health: number;
  team: 'CT' | 'T';
}

interface GameState {
  socket: Socket | null;
  localId: string | null;
  players: Record<string, Player>;
  ammo: number;
  maxAmmo: number;
  health: number;
  killFeed: string[];
  isDead: boolean;
  
  initSocket: () => void;
  updateLocalMove: (position: [number, number, number], rotation: [number, number, number]) => void;
  shoot: (origin: [number, number, number], direction: [number, number, number]) => void;
  hitPlayer: (targetId: string) => void;
  reload: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  socket: null,
  localId: null,
  players: {},
  ammo: 30,
  maxAmmo: 30,
  health: 100,
  killFeed: [],
  isDead: false,

  initSocket: () => {
    const socket = io(window.location.hostname === 'localhost' ? 'http://localhost:3001' : '/');
    
    socket.on('init', ({ id, players }) => {
      set({ localId: id, players });
    });

    socket.on('playerJoin', (player) => {
      set((state) => ({ players: { ...state.players, [player.id]: player } }));
    });

    socket.on('playerMove', ({ id, position, rotation }) => {
      set((state) => ({
        players: {
          ...state.players,
          [id]: { ...state.players[id], position, rotation }
        }
      }));
    });

    socket.on('playerUpdate', (player) => {
      set((state) => ({
        players: { ...state.players, [player.id]: player },
        health: player.id === state.localId ? player.health : state.health
      }));
    });

    socket.on('playerDeath', ({ victimId, killerId }) => {
      const killer = get().players[killerId];
      const victim = get().players[victimId];
      const message = `${killerId === get().localId ? 'YOU' : 'Someone'} killed ${victimId === get().localId ? 'YOU' : 'Someone'}`;
      
      set((state) => ({
        killFeed: [message, ...state.killFeed].slice(0, 5),
        isDead: victimId === state.localId
      }));

      if (victimId === get().localId) {
        setTimeout(() => set({ isDead: false, health: 100 }), 3000);
      }
    });

    socket.on('playerLeave', (id) => {
      set((state) => {
        const newPlayers = { ...state.players };
        delete newPlayers[id];
        return { players: newPlayers };
      });
    });

    set({ socket });
  },

  updateLocalMove: (position, rotation) => {
    const { socket, localId } = get();
    if (socket && localId) {
      socket.emit('move', { position, rotation });
    }
  },

  shoot: (origin, direction) => {
    const { socket, ammo } = get();
    if (ammo > 0 && socket) {
      set({ ammo: ammo - 1 });
      socket.emit('shoot', { origin, direction });
    }
  },

  hitPlayer: (targetId) => {
    const { socket } = get();
    if (socket) {
      socket.emit('hit', { targetId });
    }
  },

  reload: () => {
    set({ ammo: 30 });
  }
}));
