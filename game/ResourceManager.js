import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  RESOURCE_COUNT,
  GRID_SIZE,
  MIN_DISTANCE_BETWEEN_RESOURCES,
} from "./config.js";

export class ResourceManager {
  constructor() {
    this.resources = new Map();
    this.grid = new Map(); // Grid for spatial partitioning: Map<string, Set<number>>
    this.nextResourceId = 0;
  }

  /**
   * Calculates the grid key (cell) for a given world coordinate.
   * @param {number} x
   * @param {number} y
   * @returns {string} Key in the format "col_row"
   */
  getGridKey(x, y) {
    const col = Math.floor(x / GRID_SIZE);
    const row = Math.floor(y / GRID_SIZE);
    return `${col}_${row}`;
  }

  /**
   * Places a resource into the main map and the grid.
   * @param {string} type - 'proton', 'neutron', or 'electron'
   * @param {number} x
   * @param {number} y
   */
  addResource(type, x, y) {
    const resource = {
      id: this.nextResourceId++,
      type,
      x: Math.max(0, Math.min(WORLD_WIDTH, x)),
      y: Math.max(0, Math.min(WORLD_HEIGHT, y)),
    };
    this.resources.set(resource.id, resource);

    // Add to Grid
    const key = this.getGridKey(resource.x, resource.y);
    if (!this.grid.has(key)) {
      this.grid.set(key, new Set());
    }
    this.grid.get(key).add(resource.id);

    return resource;
  }

  /**
   * Checks if a given position is far enough from all existing resources
   * @param {number} x
   * @param {number} y
   * @param {number} minDistance
   * @returns {boolean}
   */
  isPositionFree(x, y, minDistance = MIN_DISTANCE_BETWEEN_RESOURCES) {
    // Only check resources in nearby cells to optimize
    const nearby = this.getNearbyResources(x, y);
    for (const res of nearby) {
      const dx = res.x - x;
      const dy = res.y - y;
      const distSq = dx * dx + dy * dy;
      if (distSq < minDistance * minDistance) {
        return false;
      }
    }
    return true;
  }

  /**
   * Randomly spawns a single resource in the world.
   */
  spawnResource() {
    const types = ["proton", "neutron", "electron"];
    const weights = [33, 33, 33];

    let rand = Math.random() * 100;
    let type = "proton";
    if (rand < weights[0]) type = "proton";
    else if (rand < weights[0] + weights[1]) type = "neutron";
    else type = "electron";

    let x, y;
    let attempts = 0;
    do {
      x = Math.random() * WORLD_WIDTH;
      y = Math.random() * WORLD_HEIGHT;
      attempts++;
      if (attempts > 50) break; // prevent infinite loop
    } while (!this.isPositionFree(x, y));

    return this.addResource(type, x, y);
  }

  /**
   * Initializes the world with the target number of resources.
   */
  spawnInitialResources() {
    for (let i = 0; i < RESOURCE_COUNT; i++) {
      this.spawnResource();
    }
  }

  /**
   * Checks the resource count and spawns new ones if needed.
   */
  maintainResourceCount() {
    while (this.resources.size < RESOURCE_COUNT) {
      this.spawnResource();
    }
  }

  /**
   * Removes a resource from the world and the grid.
   * @param {number} id
   */
  removeResource(id) {
    const resource = this.resources.get(id);
    if (!resource) return;

    // Remove from Grid
    const key = this.getGridKey(resource.x, resource.y);
    this.grid.get(key)?.delete(id);

    // Remove from main map
    this.resources.delete(id);
  }

  /**
   * Generates a burst of resources upon a player's destruction.
   * @param {object} player - The player state that exploded.
   */
  explodePlayer(player) {
    const totalParticles = player.protons + player.neutrons + player.electrons;

    for (let i = 0; i < totalParticles; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * (50 * totalParticles) + 50;

      const type =
        i % 3 === 0 ? "proton" : i % 3 === 1 ? "neutron" : "electron";

      this.addResource(
        type,
        player.x + Math.cos(angle) * distance,
        player.y + Math.sin(angle) * distance
      );
    }
  }

  /**
   * Optimized retrieval: Gets resources in the player's immediate cell and surrounding 8 cells.
   * @param {number} x - Player X coordinate
   * @param {number} y - Player Y coordinate
   * @returns {Array<object>} List of resource objects near the player.
   */
  getNearbyResources(x, y) {
    const col = Math.floor(x / GRID_SIZE);
    const row = Math.floor(y / GRID_SIZE);
    const nearbyResourceIds = new Set();

    // Check the 3x3 surrounding cells (current cell + 8 neighbors)
    const neighborOffsets = [
      [-1, -1],
      [-1, 0],
      [-1, 1],
      [0, -1],
      [0, 0],
      [0, 1],
      [1, -1],
      [1, 0],
      [1, 1],
    ];

    for (const [dc, dr] of neighborOffsets) {
      const key = `${col + dc}_${row + dr}`;
      const cell = this.grid.get(key);
      if (cell) cell.forEach((id) => nearbyResourceIds.add(id));
    }

    // Convert IDs back to resource objects
    const nearbyResources = [];
    nearbyResourceIds.forEach((id) => {
      const resource = this.resources.get(id);
      if (resource) {
        nearbyResources.push(resource);
      }
    });

    return nearbyResources;
  }

  getResources() {
    return this.resources;
  }
}
