import { ElementManager } from './ElementManager.js';
import { PlayerManager } from './PlayerManager.js';
import { ResourceManager } from './ResourceManager.js';
import { BulletManager } from './BulletManager.js';
import { CollisionManager } from './CollisionManager.js';
import { WORLD_WIDTH, WORLD_HEIGHT } from './config.js';

export class GameState {
  constructor() {
    this.elementManager = new ElementManager();
    this.playerManager = new PlayerManager();
    this.resourceManager = new ResourceManager();
    this.bulletManager = new BulletManager(this.playerManager);
    this.collisionManager = new CollisionManager(
      this.playerManager,
      this.resourceManager,
      this.bulletManager,
      this.elementManager
    );

    // Initial world setup
    this.resourceManager.spawnInitialResources();
  }

  addPlayer(id, name) {
    return this.playerManager.addPlayer(id, name);
  }

  removePlayer(id) {
    return this.playerManager.removePlayer(id);
  }

  updatePlayer(id, data) {
    this.playerManager.updatePlayer(id, data);
  }

  resetPlayer(id) {
    return this.playerManager.resetPlayer(id);
  }

  shootBullet(playerId, targetX, targetY) {
    return this.bulletManager.shootBullet(playerId, targetX, targetY);
  }

  /**
   * Main game loop update.
   * @param {number} deltaTime - Time in seconds since the last update.
   * @param {object} io - Socket.IO server instance.
   */
  update(deltaTime, io) {
    // 1. Physics updates
    this.bulletManager.updateBullets(deltaTime);

    // 2. Collision and interaction logic
    this.collisionManager.checkCollisions(io);
    this.collisionManager.checkPlayerStability(io);

    // 3. Environment maintenance
    this.resourceManager.maintainResourceCount();

    // 4. Respawn Logic (simple 3-second delay after death)
    // for (const player of this.playerManager.getPlayers().values()) {
    //     if (!player.isAlive && Date.now() - player.lastShotTime > 3000) {
    //         this.playerManager.resetPlayer(player.id);
    //         io.emit('playerRespawn', { playerId: player.id });
    //     }
    // }
  }

  /**
   * Returns the aggregated game state for clients.
   */
  getState(id) {
    const currentPlayer = this.playerManager.getCurrentPlayer(id)

    if (!currentPlayer) {
      return null;
    }

    return {
      players: this.playerManager.getPlayersState(),
      // particles: Array.from(this.resourceManager.getNearbyResources(currentPlayer.x, currentPlayer.y).values()),
      particles: Array.from(this.resourceManager.getResources().values()),
      bullets: Array.from(this.bulletManager.getBullets().values()),
    };
  }
}
