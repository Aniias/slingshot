/**
 * Elemental & Hybrid Monsters Configuration (Levels 1–10)
 * Primary: red, blue, green, yellow (1 matching color hit)
 * Hybrid: purple, orange, cyan, lime (requires sequential hits of both component colors)
 */

const buildLevels = (baseHp, baseAtk, baseSpeed, tierAbilities) =>
  Array.from({ length: 10 }, (_, idx) => {
    const level = idx + 1;
    const scale = Math.pow(1.28, idx);
    return {
      level,
      hp: Math.round(baseHp * scale),
      attack: Math.round(baseAtk * Math.pow(1.22, idx)),
      attackIntervalSec: Number(Math.max(1.4, baseSpeed - idx * 0.12).toFixed(2)),
      rewardCoins: Math.round(15 * Math.pow(1.25, idx)),
      abilities: tierAbilities.filter((a) => level >= a.unlockLv).map((a) => a.id),
    };
  });

export const MONSTER_TYPES = {
  // =========================================================================
  // 1. PRIMARY MONSTERS
  // =========================================================================
  red: {
    id: 'red',
    category: 'primary',
    element: 'fire',
    requiredColors: ['red'],
    asset: 'assets/monster_red.png',
    displayName: 'Ember Imp',
    levels: buildLevels(80, 14, 3.2, [
      { unlockLv: 1, id: 'fireball' },
      { unlockLv: 4, id: 'burn_dot' },
      { unlockLv: 7, id: 'magma_burst' },
      { unlockLv: 10, id: 'inferno_rage' },
    ]),
  },

  blue: {
    id: 'blue',
    category: 'primary',
    element: 'ice',
    requiredColors: ['blue'],
    asset: 'assets/monster_blue.png',
    displayName: 'Frost Gremlin',
    levels: buildLevels(95, 12, 3.4, [
      { unlockLv: 1, id: 'ice_shard' },
      { unlockLv: 4, id: 'chill_slow' },
      { unlockLv: 7, id: 'frost_shield' },
      { unlockLv: 10, id: 'blizzard_pulse' },
    ]),
  },

  green: {
    id: 'green',
    category: 'primary',
    element: 'nature',
    requiredColors: ['green'],
    asset: 'assets/monster_green.png',
    displayName: 'Bramble Beast',
    levels: buildLevels(115, 11, 3.5, [
      { unlockLv: 1, id: 'thorn_spit' },
      { unlockLv: 4, id: 'self_regen' },
      { unlockLv: 7, id: 'venom_cloud' },
      { unlockLv: 10, id: 'overgrowth_armor' },
    ]),
  },

  yellow: {
    id: 'yellow',
    category: 'primary',
    element: 'lightning',
    requiredColors: ['yellow'],
    asset: 'assets/monster_yellow.png',
    displayName: 'Volt Sprite',
    levels: buildLevels(75, 16, 2.7, [
      { unlockLv: 1, id: 'spark_bolt' },
      { unlockLv: 4, id: 'quick_charge' },
      { unlockLv: 7, id: 'static_dodge' },
      { unlockLv: 10, id: 'thunder_strike' },
    ]),
  },

  // =========================================================================
  // 2. HYBRID MONSTERS (Stage 3, Wave 2+)
  // =========================================================================
  purple: {
    id: 'purple',
    category: 'hybrid',
    element: 'fire_ice',
    requiredColors: ['red', 'blue'],
    unlockCondition: { minStage: 3, minWave: 2 },
    asset: 'assets/monster_purple.png',
    displayName: 'Frostfire Fiend',
    levels: buildLevels(140, 18, 3.1, [
      { unlockLv: 1, id: 'thermal_bolt' },
      { unlockLv: 4, id: 'steam_blind' },
      { unlockLv: 7, id: 'dual_barrier' },
      { unlockLv: 10, id: 'eclipse_nova' },
    ]),
  },

  orange: {
    id: 'orange',
    category: 'hybrid',
    element: 'fire_lightning',
    requiredColors: ['red', 'yellow'],
    unlockCondition: { minStage: 3, minWave: 2 },
    asset: 'assets/monster_orange.png',
    displayName: 'Plasma Demon',
    levels: buildLevels(130, 22, 2.6, [
      { unlockLv: 1, id: 'plasma_orb' },
      { unlockLv: 4, id: 'overcharge_burn' },
      { unlockLv: 7, id: 'spark_explosion' },
      { unlockLv: 10, id: 'solar_flare' },
    ]),
  },

  cyan: {
    id: 'cyan',
    category: 'hybrid',
    element: 'ice_nature',
    requiredColors: ['blue', 'green'],
    unlockCondition: { minStage: 3, minWave: 2 },
    asset: 'assets/monster_cyan.png',
    displayName: 'Glacier Stalker',
    levels: buildLevels(160, 15, 3.3, [
      { unlockLv: 1, id: 'frost_thorn' },
      { unlockLv: 4, id: 'permafrost_heal' },
      { unlockLv: 7, id: 'freezing_spores' },
      { unlockLv: 10, id: 'glacial_fortress' },
    ]),
  },

  lime: {
    id: 'lime',
    category: 'hybrid',
    element: 'lightning_nature',
    requiredColors: ['yellow', 'green'],
    unlockCondition: { minStage: 3, minWave: 2 },
    asset: 'assets/monster_lime.png',
    displayName: 'Bio-Volt Stalker',
    levels: buildLevels(135, 19, 2.8, [
      { unlockLv: 1, id: 'bio_spark' },
      { unlockLv: 4, id: 'toxic_shock' },
      { unlockLv: 7, id: 'charged_regen' },
      { unlockLv: 10, id: 'storm_vine_surge' },
    ]),
  },
};

export class MonsterUnit {
  constructor(typeId, level = 1) {
    const config = MONSTER_TYPES[typeId];
    if (!config) throw new Error(`Unknown monster type: ${typeId}`);

    const clamped = Math.max(1, Math.min(10, level));
    const lvData = config.levels[clamped - 1];

    this.typeId = config.id;
    this.category = config.category;
    this.asset = config.asset;
    this.displayName = config.displayName;
    this.level = clamped;
    this.maxHp = lvData.hp;
    this.hp = lvData.hp;
    this.attack = lvData.attack;
    this.attackIntervalSec = lvData.attackIntervalSec;
    this.rewardCoins = lvData.rewardCoins;
    this.abilities = [...lvData.abilities];

    // Tracks remaining required colors for hybrid sequential shots
    this.requiredColors = [...config.requiredColors];
    this.remainingColors = [...config.requiredColors];
    this.attackTimer = 0;
  }

  /**
   * Handle a slingshot hit.
   * For hybrids: hitting a matching color removes it from remainingColors;
   * full damage applies on match (or omni-color cosmic hit at Hero Lv 10).
   */
  receiveSlingshotHit(shotColor, rawDamage, { rockCoverReduction = 0, isOmniColor = false } = {}) {
    if (this.hp <= 0) return { hit: false, defeated: true };

    const colorIndex = this.remainingColors.indexOf(shotColor);
    if (!isOmniColor && colorIndex === -1) {
      return { hit: false, wrongColor: true, damageDealt: 0, defeated: false };
    }

    if (colorIndex !== -1) {
      this.remainingColors.splice(colorIndex, 1);
    }

    // Reset color sequence once all required hybrid colors have been struck
    const comboCompleted = isOmniColor || this.remainingColors.length === 0;
    if (comboCompleted) {
      this.remainingColors = [...this.requiredColors];
    }

    const comboMultiplier = this.category === 'hybrid' && comboCompleted ? 1.5 : 1.0;
    const finalDamage = Math.max(1, Math.round(rawDamage * comboMultiplier * (1 - rockCoverReduction)));
    this.hp = Math.max(0, this.hp - finalDamage);

    return {
      hit: true,
      wrongColor: false,
      comboCompleted,
      remainingColors: [...this.remainingColors],
      damageDealt: finalDamage,
      defeated: this.hp === 0,
      rewardCoins: this.hp === 0 ? this.rewardCoins : 0,
    };
  }

  update(dtSec) {
    if (this.hp <= 0) return null;

    if (this.abilities.includes('self_regen') || this.abilities.includes('permafrost_heal')) {
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.01 * dtSec);
    }

    this.attackTimer += dtSec;
    if (this.attackTimer >= this.attackIntervalSec) {
      this.attackTimer = 0;
      return { event: 'monsterAttack', damage: this.attack, abilities: this.abilities };
    }
    return null;
  }
}
