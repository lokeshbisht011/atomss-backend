const WORLD_WIDTH = 9000;
const WORLD_HEIGHT = 9000;
const RESOURCE_COUNT = 1000;

const ELEMENT_DATA = {
  1: { name: "Hydrogen", color: 0x4a90e2 },
  2: { name: "Helium", color: 0x00ced1 },
  3: { name: "Lithium", color: 0xb22222 },
  4: { name: "Beryllium", color: 0x7fffd4 },
  5: { name: "Boron", color: 0xadff2f },
  6: { name: "Carbon", color: 0x50c878 },
  7: { name: "Nitrogen", color: 0x4169e1 },
  8: { name: "Oxygen", color: 0xff6347 },
  9: { name: "Fluorine", color: 0x00ff7f },
  10: { name: "Neon", color: 0xff69b4 },
  11: { name: "Sodium", color: 0xf4a460 },
  12: { name: "Magnesium", color: 0x98fb98 },
  13: { name: "Aluminum", color: 0xb0c4de },
  14: { name: "Silicon", color: 0xc0c0c0 },
  15: { name: "Phosphorus", color: 0xffa500 },
  16: { name: "Sulfur", color: 0xffff00 },
  17: { name: "Chlorine", color: 0x00fa9a },
  18: { name: "Argon", color: 0x40e0d0 },
  19: { name: "Potassium", color: 0xda70d6 },
  20: { name: "Calcium", color: 0xfffacd },
  21: { name: "Scandium", color: 0xcd853f },
  22: { name: "Titanium", color: 0x4682b4 },
  23: { name: "Vanadium", color: 0x556b2f },
  24: { name: "Chromium", color: 0x708090 },
  25: { name: "Manganese", color: 0xba55d3 },
  26: { name: "Iron", color: 0xffd700 },
  27: { name: "Cobalt", color: 0x6495ed },
  28: { name: "Nickel", color: 0x7fff00 },
  29: { name: "Copper", color: 0xb87333 },
  30: { name: "Zinc", color: 0xa9a9a9 },
  31: { name: "Gallium", color: 0xf5deb3 },
  32: { name: "Germanium", color: 0x708090 },
  33: { name: "Arsenic", color: 0x9acd32 },
  34: { name: "Selenium", color: 0xff4500 },
  35: { name: "Bromine", color: 0xa52a2a },
  36: { name: "Krypton", color: 0xafeeee },
  37: { name: "Rubidium", color: 0xff7f50 },
  38: { name: "Strontium", color: 0xbdb76b },
  39: { name: "Yttrium", color: 0xdeb887 },
  40: { name: "Zirconium", color: 0x4682b4 },
  41: { name: "Niobium", color: 0x5f9ea0 },
  42: { name: "Molybdenum", color: 0x778899 },
  43: { name: "Technetium", color: 0x8b0000 },
  44: { name: "Ruthenium", color: 0x2e8b57 },
  45: { name: "Rhodium", color: 0xd3d3d3 },
  46: { name: "Palladium", color: 0xc0c0c0 },
  47: { name: "Silver", color: 0xe5e5e5 },
  48: { name: "Cadmium", color: 0xfff8dc },
  49: { name: "Indium", color: 0xadd8e6 },
  50: { name: "Tin", color: 0xd2b48c },
};

class GameState {
  constructor() {
    this.players = new Map();
    this.resources = new Map();
    this.bullets = new Map();
    this.nextResourceId = 0;
    this.nextBulletId = 0;

    this.spawnInitialResources();
  }

  spawnInitialResources() {
    for (let i = 0; i < RESOURCE_COUNT; i++) {
      this.spawnResource();
    }
  }

  spawnResource() {
    const types = ["proton", "neutron", "electron"];
    const weights = [40, 35, 25];

    let rand = Math.random() * 100;
    let type = "proton";

    if (rand < weights[0]) {
      type = "proton";
    } else if (rand < weights[0] + weights[1]) {
      type = "neutron";
    } else {
      type = "electron";
    }

    const resource = {
      id: this.nextResourceId++,
      type,
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
    };

    this.resources.set(resource.id, resource);
    return resource;
  }

  addPlayer(id, name) {
    const player = {
      id,
      name,
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
      vx: 0,
      vy: 0,
      protons: 1,
      neutrons: 0,
      electrons: 0,
      lastShotTime: 0,
    };

    this.players.set(id, player);
    return player;
  }

  resetPlayer(id) {
    const player = this.players.get(id);
    if (!player) return null;
  
    player.x = Math.random() * WORLD_WIDTH;
    player.y = Math.random() * WORLD_HEIGHT;
    player.vx = 0;
    player.vy = 0;
    player.protons = 1;
    player.neutrons = 0;
    player.electrons = 0;
    player.lastShotTime = 0;

    return player;
  }  

  removePlayer(id) {
    const player = this.players.get(id);
    if (player) {
      this.explodePlayer(player);
      this.players.delete(id);
    }
  }

  explodePlayer(player) {
    const particleCount = Math.floor(
      (player.protons + player.neutrons + player.electrons) * 0.7
    );

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * 300 + 50;

      const resource = {
        id: this.nextResourceId++,
        type: i % 3 === 0 ? "proton" : i % 3 === 1 ? "neutron" : "electron",
        x: player.x + Math.cos(angle) * distance,
        y: player.y + Math.sin(angle) * distance,
      };

      this.resources.set(resource.id, resource);
    }
  }

  updatePlayer(id, data) {
    const player = this.players.get(id);
    if (player) {
      if (data.x !== undefined)
        player.x = Math.max(0, Math.min(WORLD_WIDTH, data.x));
      if (data.y !== undefined)
        player.y = Math.max(0, Math.min(WORLD_HEIGHT, data.y));
      if (data.vx !== undefined) player.vx = data.vx;
      if (data.vy !== undefined) player.vy = data.vy;
    }
  }

  shootBullet(playerId, targetX, targetY) {
    const player = this.players.get(playerId);
    if (!player) return null;

    const now = Date.now();
    if (now - player.lastShotTime < 2000) return null;
    if (player.electrons < 1) return null;

    player.electrons -= 1;
    player.lastShotTime = now;

    const dx = targetX - player.x;
    const dy = targetY - player.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const speed = 400;
    const vx = (dx / distance) * speed;
    const vy = (dy / distance) * speed;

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

  update(deltaTime, io) {
    this.updateBullets(deltaTime);
    this.checkCollisions(io);
    this.maintainResourceCount();
    this.checkPlayerStability(io)
  }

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
        now - bullet.createdAt > 3000
      ) {
        this.bullets.delete(id);
      }
    }
  }

  checkCollisions(io) {
    for (const [playerId, player] of this.players) {
      const playerRadius = this.getPlayerRadius(player);

      for (const [resourceId, resource] of this.resources) {
        const dx = player.x - resource.x;
        const dy = player.y - resource.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < playerRadius + 8) {
          if (this.canCollect(player, resource.type)) {
            if (resource.type === "proton") player.protons++;
            else if (resource.type === "neutron") player.neutrons++;
            else if (resource.type === "electron") player.electrons++;

            this.resources.delete(resourceId);

            io.to(playerId).emit("resourceCollected", {
              playerId,
              resourceType: resource.type,
              x: resource.x,
              y: resource.y,
              color:
                resource.type === "proton"
                  ? 0xff0000
                  : resource.type === "neutron"
                  ? 0xaaaaaa
                  : 0x00aaff,
            });
          }
        }
      }

      for (const [bulletId, bullet] of this.bullets) {
        if (bullet.ownerId === playerId) continue;

        const dx = player.x - bullet.x;
        const dy = player.y - bullet.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < playerRadius) {
          this.hitPlayer(player, io);
          this.bullets.delete(bulletId);
        }
      }
    }
  }

  canCollect(player, type) {
    return true;
    if (type === "electron" && player.protons < 1) return false;
    if (type === "neutron" && player.protons < 2) return false;
    return true;
  }

  hitPlayer(player, io) {
    const totalParticles = player.protons + player.neutrons + player.electrons;
    const damage = Math.ceil(totalParticles * 0.15);

    for (let i = 0; i < damage; i++) {
      if (player.electrons > 0) player.electrons--;
      else if (player.neutrons > 0) player.neutrons--;
      else if (player.protons > 1) player.protons--;
      else {
        this.explodePlayer(player);
        this.players.delete(player.id);
        io.emit("explosion", {
          x: player.x,
          y: player.y,
          color: this.getElementColor(player.protons),
        });
        return true;
      }
    }
    io.emit("playerHit", {
      playerId: player.id,
      x: player.x,
      y: player.y,
      color: this.getElementColor(player.protons),
    });
    return false;
  }

  getPlayerRadius(player) {
    return 20 + (player.protons + player.neutrons) * 2;
  }

  maintainResourceCount() {
    while (this.resources.size < RESOURCE_COUNT) {
      this.spawnResource();
    }
  }

  getElementName(protons) {
    const closest = Object.keys(ELEMENT_DATA)
      .map((p) => parseInt(p))
      .reduce((prev, curr) =>
        Math.abs(curr - protons) < Math.abs(prev - protons) ? curr : prev
      );
    return ELEMENT_DATA[closest].name;
  }

  getElementColor(protons) {
    const closest = Object.keys(ELEMENT_DATA)
      .map((p) => parseInt(p))
      .reduce((prev, curr) =>
        Math.abs(curr - protons) < Math.abs(prev - protons) ? curr : prev
      );
    return ELEMENT_DATA[closest].color;
  }

  // getStability(player) {
  //   const protonNeutronDiff = Math.abs(player.protons - player.neutrons);
  //   const protonElectronDiff = Math.abs(player.protons - player.electrons);
  //   return Math.max(0, 100 - protonNeutronDiff * 5 - protonElectronDiff * 10);
  // }

  getStability(player) {
    const idealNeutrons = Math.round(
      player.protons * (player.protons < 20 ? 1 : 1.3)
    );
    const protonNeutronDiff = Math.abs(player.neutrons - idealNeutrons);
    const protonElectronDiff = Math.abs(player.protons - player.electrons);

    let stability = 100 - protonNeutronDiff * 4 - protonElectronDiff * 8;
    if (protonElectronDiff > 3) stability -= 30;
    stability -= Math.log2(player.protons) * 2;

    return Math.round(Math.max(0, Math.min(100, stability)));
  }

  getState() {
    const players = [];
  
    let totalProtons = 0;
    let totalNeutrons = 0;
    let totalElectrons = 0;
  
    for (const resource of this.resources.values()) {
      if (resource.type === 'proton') totalProtons++;
      else if (resource.type === 'neutron') totalNeutrons++;
      else if (resource.type === 'electron') totalElectrons++;
    }
  
    for (const [id, player] of this.players) {
      players.push({
        id,
        name: player.name,
        x: player.x,
        y: player.y,
        protons: player.protons,
        neutrons: player.neutrons,
        electrons: player.electrons,
        radius: this.getPlayerRadius(player),
        color: this.getElementColor(player.protons),
        element: this.getElementName(player.protons),
        stability: this.getStability(player),
        uraniumCount: player.uraniumCount || 0,
      });
    }
  
    return {
      players,
      resources: Array.from(this.resources.values()),
      worldTotals: {
        protons: totalProtons,
        neutrons: totalNeutrons,
        electrons: totalElectrons,
        total: totalProtons + totalNeutrons + totalElectrons,
      },
      bullets: Array.from(this.bullets.values())
    };
  }  

  checkPlayerStability(io) {
    for (const [id, player] of this.players) {
      const stability = this.getStability(player);
      player.stability = stability;

      if (stability <= 0) {
        this.handleExplosion(io, player, "instability");
        continue;
      }

      if (player.protons >= 92) {
        this.handleUraniumCompletion(io, player);
      }
    }
  }

  handleExplosion(io, player, reason) {
    io.emit("playerExploded", {
      id: player.id,
      name: player.name,
      reason,
      x: player.x,
      y: player.y,
    });

    this.explodePlayer(player);

    player.protons = 1;
    player.neutrons = 0;
    player.electrons = 0;
  }

  handleUraniumCompletion(io, player) {
    player.uraniumCount = (player.uraniumCount || 0) + 1;

    io.emit("playerReachedUranium", {
      id: player.id,
      name: player.name,
      uraniumCount: player.uraniumCount,
    });
    io.emit("playerExploded", {
      id: player.id,
      name: player.name,
      reason: "fusion",
      x: player.x,
      y: player.y,
    });

    player.protons = 1;
    player.neutrons = 0;
    player.electrons = 0;
    player.x = Math.random() * 9000;
    player.y = Math.random() * 9000;
  }
}

module.exports = { GameState, WORLD_WIDTH, WORLD_HEIGHT };
