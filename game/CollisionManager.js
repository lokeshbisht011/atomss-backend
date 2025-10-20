import { PARTICLE_SIZE } from "./config.js";

export class CollisionManager {
  constructor(playerManager, resourceManager, bulletManager, elementManager) {
    this.playerManager = playerManager;
    this.resourceManager = resourceManager;
    this.bulletManager = bulletManager;
    this.elementManager = elementManager;
  }

  /**
   * Checks all collisions between players, resources, and bullets.
   * @param {object} io - Socket.IO server instance for broadcasting events.
   */
  checkCollisions(io) {
    const players = this.playerManager.getPlayers();
    const bullets = this.bulletManager.getBullets();

    for (const [playerId, player] of players) {
      if (!player.isAlive) continue;

      const playerRadius = this.elementManager.getPlayerRadius(player);

      // --- 1. Player-Resource Collision (Optimized using Grid) ---
      // Get only the resources in the 3x3 grid area around the player
      const nearbyResources = this.resourceManager.getNearbyResources(
        player.x,
        player.y
      );

      for (const resource of nearbyResources) {
        const dx = player.x - resource.x;
        const dy = player.y - resource.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < playerRadius + PARTICLE_SIZE) {
          if (this.canCollect(player, resource.type)) {
            this.collectResource(player, resource.type, resource.id, io);
          }
        }
      }

      // --- 2. Player-Bullet Collision ---
      for (const [bulletId, bullet] of bullets) {
        if (bullet.ownerId === playerId) continue; // Don't hit self

        const dx = player.x - bullet.x;
        const dy = player.y - bullet.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < playerRadius) {
          this.hitPlayer(player, io);
          this.bulletManager.removeBullet(bulletId);
        }
      }
    }
  }

  /**
   * Determines if a player can collect a particle type.
   * (Currently allows all types, but logic for balance is here)
   * @param {object} player
   * @param {string} type
   */
  canCollect(player, type) {
    // Example Collection Logic: Don't allow electron collection if no protons (charge imbalance)
    // if (type === "electron" && player.protons < 1) return false;
    // return true;
    return true; // For now, all are collectible
  }

  /**
   * Processes a successful resource collection.
   * @param {object} player
   * @param {string} type
   * @param {number} resourceId
   * @param {object} io
   */
  collectResource(player, type, resourceId, io) {
    if (type === "proton") player.protons++;
    else if (type === "neutron") player.neutrons++;
    else if (type === "electron") player.electrons++;

    player.score += 1; // Score for collection

    this.resourceManager.removeResource(resourceId);

    // Notify the client that an action occurred
    io.to(player.id).emit("resourceCollected", { type });
  }

  /**
   * Inflicts damage on a player and checks for death.
   * @param {object} player
   * @param {object} io
   */
  hitPlayer(player, io) {
    const totalParticles = player.protons + player.neutrons + player.electrons;
    const damage = Math.ceil(totalParticles * 0.15); // Lose 15% of components

    for (let i = 0; i < damage; i++) {
      if (player.electrons > 0) player.electrons--;
      else if (player.neutrons > 0) player.neutrons--;
      else if (player.protons > 1) player.protons--;
      else {
        // Player dies
        this.handleExplosion(io, player, "bullet_damage");
        return true;
      }
    }

    // Player hit but survived
    io.emit("playerHit", { playerId: player.id });
    return false;
  }

  /**
   * Checks and enforces player stability and special element triggers (Uranium).
   * @param {object} io - Socket.IO server instance.
   */
  checkPlayerStability(io) {
    const players = this.playerManager.getPlayers();
    for (const player of players.values()) {
      if (!player.isAlive) continue;

      const stability = this.elementManager.getStability(player);
      player.stability = stability;

      if (stability <= 0) {
        this.handleExplosion(io, player, "instability");
        player.isAlive = false
        continue;
      }

      // 92 is Uranium
      // if (player.protons >= 92) {
      //   this.handleUraniumCompletion(io, player);
      // }
    }
  }

  /**
   * Processes a player's explosion (death or fusion).
   * @param {object} io
   * @param {object} player
   * @param {string} reason
   */
  handleExplosion(io, player, reason) {
    this.resourceManager.explodePlayer(player);
    io.emit("playerDied", { playerId: player.id, reason });
  }

  /**
   * Processes the special event for reaching Uranium (fusion).
   * @param {object} io
   * @param {object} player
   */
  handleUraniumCompletion(io, player) {
    player.uraniumCount = (player.uraniumCount || 0) + 1;
    player.score += 1000; // Big score boost for fusion

    io.emit("playerReachedUranium", {
      id: player.id,
      name: player.name,
      uraniumCount: player.uraniumCount,
    });

    // Treat fusion as a high-score explosion/reset
    this.handleExplosion(io, player, "fusion");
  }
}
