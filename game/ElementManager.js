import { ELEMENT_DATA, PLAYER_BASE_RADIUS } from "./config.js";

export class ElementManager {
  /**
   * Calculates the display radius of a player's atom.
   * @param {object} player
   */
  getPlayerRadius(player) {
    const totalParticles = player.protons + player.neutrons + player.electrons;
    const baseRadius = 20;       // starting size for a small atom
    const growthFactor = 10;  // how much size increases per particle
    return baseRadius + Math.sqrt(totalParticles) * growthFactor;
  }  

  /**
   * Gets the name of the element based on proton count.
   * @param {number} protons
   */
  getElementName(protons) {
    const pKeys = Object.keys(ELEMENT_DATA).map((p) => parseInt(p));
    const closest = pKeys.reduce((prev, curr) =>
      Math.abs(curr - protons) < Math.abs(prev - protons) ? curr : prev
    );
    return ELEMENT_DATA[closest].name;
  }

  /**
   * Gets the color of the element based on proton count.
   * @param {number} protons
   */
  getElementColor(protons) {
    const pKeys = Object.keys(ELEMENT_DATA).map((p) => parseInt(p));
    const closest = pKeys.reduce((prev, curr) =>
      Math.abs(curr - protons) < Math.abs(prev - protons) ? curr : prev
    );
    return ELEMENT_DATA[closest].color;
  }

  /**
   * Calculates the stability of the atom core (0-100%).
   * @param {object} player
   */
  getStability(player) {
    const { protons, neutrons, electrons } = player;

    if (electrons == 0) {
      return 0;
    }

    const totalMass = Math.max(1, protons + neutrons + electrons);

    // 1️⃣ Base perfect stability
    let stability = 100;

    // 2️⃣ Compute deviations
    const neutronDiff = Math.abs(neutrons - protons);
    const electronDiff = Math.abs(electrons - protons);

    // 3️⃣ Penalty scaling — larger atoms are more stable
    // As atoms grow, penalties get divided more (stability curve flattens)
    const sizeFactor = Math.sqrt(totalMass); // smooth scaling

    // 4️⃣ Calculate penalties
    const neutronPenalty = (neutronDiff * 12) / sizeFactor; // mild effect
    const electronPenalty = (electronDiff * 20) / sizeFactor; // slightly stronger

    // 5️⃣ Combine penalties
    stability -= neutronPenalty + electronPenalty;

    // 6️⃣ Clamp result
    return Math.max(0, Math.min(100, Math.round(stability)));
  }
}
