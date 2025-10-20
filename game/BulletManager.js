import { BULLET_SPEED, BULLET_LIFESPAN_MS, WORLD_WIDTH, WORLD_HEIGHT, SHOT_COOLDOWN_MS } from './config.js';

export class BulletManager {
  constructor(playerManager) {
    this.bullets = new Map();
    this.nextBulletId = 0;
    this.playerManager = playerManager;
  }

  /**
   * Creates a new bullet, checking cooldown and electron cost.
   * @param {string} playerId
   * @param {number} targetX
   * @param {number} targetY
   * @returns {object|null} The new bullet object or null if shot failed.
   */
  shootBullet(playerId, targetX, targetY) {
    const player = this.playerManager.getPlayers().get(playerId);
    if (!player || !player.isAlive) return null;

    const now = Date.now();
    if (now - player.lastShotTime < SHOT_COOLDOWN_MS) return null;
    if (player.electrons < 1) return null;

    // Cost: 1 Electron
    player.electrons -= 1;
    player.lastShotTime = now;

    const dx = targetX - player.x;
    const dy = targetY - player.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const vx = (dx / distance) * BULLET_SPEED;
    const vy = (dy / distance) * BULLET_SPEED;

    const bullet = {
      id: this.nextBulletId++,
      ownerId: playerId,
      x: player.x,
      y: player.y,
      vx,
      vy,
      createdAt: now,
    };

    this.bullets.set(bullet.id, bullet);
    return bullet;
  }

  /**
   * Updates bullet positions and cleans up expired bullets.
   * @param {number} deltaTime - Time in seconds since last update.
   */
  updateBullets(deltaTime) {
    const now = Date.now();

    for (const [id, bullet] of this.bullets) {
      bullet.x += bullet.vx * deltaTime;
      bullet.y += bullet.vy * deltaTime;

      if (
        bullet.x < 0 ||
        bullet.x > WORLD_WIDTH ||
        bullet.y < 0 ||
        bullet.y > WORLD_HEIGHT ||
        now - bullet.createdAt > BULLET_LIFESPAN_MS
      ) {
        this.bullets.delete(id);
      }
    }
  }

  /**
   * Removes a bullet from the world (e.g., after a hit).
   * @param {number} id
   */
  removeBullet(id) {
    this.bullets.delete(id);
  }

  getBullets() {
    return this.bullets;
  }
}
