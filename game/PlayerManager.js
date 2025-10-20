import { WORLD_WIDTH, WORLD_HEIGHT } from './config.js';
import { ElementManager } from './ElementManager.js';

export class PlayerManager {
  constructor() {
    this.players = new Map();
    this.elementManager = new ElementManager();
  }

  /**
   * Creates a new player state.
   * @param {string} id - Socket ID
   * @param {string} name - Player name
   */
  addPlayer(id, name) {
    const player = {
      id,
      name,
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
      vx: 0,
      vy: 0,
      protons: 1,
      neutrons: 1,
      electrons: 1,
      stability: 100,
      lastShotTime: 0,
      score: 0,
      uraniumCount: 0,
      isAlive: true,
    };
    this.players.set(id, player);
    return player;
  }

  /**
   * Resets a player's state and position after death.
   * @param {string} id
   */
  resetPlayer(id) {
    const player = this.players.get(id);
    if (!player) return null;
  
    player.x = Math.random() * WORLD_WIDTH;
    player.y = Math.random() * WORLD_HEIGHT;
    player.vx = 0;
    player.vy = 0;
    player.protons = 1;
    player.neutrons = 1;
    player.electrons = 1;
    player.stability = 100;
    player.lastShotTime = 0;
    player.isAlive = true;

    return player;
  }

  /**
   * Removes a player from the game state.
   * @param {string} id
   */
  removePlayer(id) {
    this.players.delete(id);
  }

  /**
   * Updates a player's position based on client input.
   * @param {string} id
   * @param {object} data - {x, y}
   */
  updatePlayer(id, data) {
    const player = this.players.get(id);
    if (player) {
      if (data.x !== undefined)
        player.x = Math.max(0, Math.min(WORLD_WIDTH, data.x));
      if (data.y !== undefined)
        player.y = Math.max(0, Math.min(WORLD_HEIGHT, data.y));
    }
  }

  /**
   * Gets all player states with derived properties for sending to clients.
   */
  getPlayersState() {
    const playersState = [];
    for (const player of this.players.values()) {
      playersState.push({
        ...player,
        radius: this.elementManager.getPlayerRadius(player),
        color: this.elementManager.getElementColor(player.protons),
        element: this.elementManager.getElementName(player.protons),
        stability: this.elementManager.getStability(player),
      });
    }
    return playersState;
  }

  getPlayers() {
    return this.players;
  }

  /**
   * Gets the current player's full state by ID.
   * @param {string} id
   * @returns {object|null} player object or null if not found
   */
  getCurrentPlayer(id) {
    return this.players.get(id) || null;
  }
}
