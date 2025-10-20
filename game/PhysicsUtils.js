const PhysicsUtils = {
  // ✅ Calculate distance between two points
  distance(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  },

  // ✅ Check circular collision
  circlesCollide(a, b) {
    const rSum = (a.radius || 0) + (b.radius || 0);
    return this.distance(a, b) <= rSum;
  },

  // ✅ Normalize a vector (dx, dy)
  normalizeVector(dx, dy) {
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len === 0) return { x: 0, y: 0 };
    return { x: dx / len, y: dy / len };
  },

  // ✅ Apply movement based on velocity and deltaTime
  moveEntity(entity, deltaTime) {
    entity.x += entity.vx * deltaTime;
    entity.y += entity.vy * deltaTime;
  },

  // ✅ Clamp position to within world boundaries
  clampToWorld(entity, worldWidth, worldHeight) {
    entity.x = Math.max(0, Math.min(worldWidth, entity.x));
    entity.y = Math.max(0, Math.min(worldHeight, entity.y));
  },

  // ✅ Calculate velocity towards a target
  velocityToward(source, target, speed) {
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const norm = this.normalizeVector(dx, dy);
    return { vx: norm.x * speed, vy: norm.y * speed };
  },

  // ✅ Get direction angle (useful for bullets)
  angleBetween(a, b) {
    return Math.atan2(b.y - a.y, b.x - a.x);
  },

  // ✅ Check if an entity is within a given radius (for view culling)
  isWithinRadius(entity, center, radius) {
    const dx = entity.x - center.x;
    const dy = entity.y - center.y;
    return dx * dx + dy * dy <= radius * radius;
  },
};

export default PhysicsUtils;