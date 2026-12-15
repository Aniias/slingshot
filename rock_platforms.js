/**
 * Elemental & Hybrid Rock Platforms Configuration (Levels 1–10)
 * Designed for Dani's Slingshot Defenders (English / LTR UI)
 * Matches PRIMARY monsters (red, blue, green, yellow) and HYBRIDS (purple, orange, cyan, lime).
 */

export const ROCK_TYPES = {
  // =========================================================================
  // 1. PRIMARY ROCKS
  // =========================================================================
  red: {
    id: 'red',
    category: 'primary',
    element: 'fire',
    components: ['red'],
    monsterAsset: 'assets/monster_red.png',
    rockAsset: 'assets/rock_red.png',
    displayName: 'Volcanic Rock',
    baseMaterial: 'Dark basalt with glowing magma veins and fire braziers',
    levels: [
      { level: 1,  name: 'Raw Lava Ledge',       hp: 250,  visual: 'Dark basalt with faint magma cracks',                          effects: {} },
      { level: 2,  name: 'Molten Grooves',       hp: 400,  visual: 'Brighter magma veins, carved stone steps',                     effects: { physicalDamageReduction: 0.10 } },
      { level: 3,  name: 'Flame Braziers',       hp: 600,  visual: '2 burning stone braziers at corners',                          effects: { physicalDamageReduction: 0.10, woodProjectilePenalty: 0.15 } },
      { level: 4,  name: 'Flint Parapet',        hp: 850,  visual: 'Low stone cover wall at front edge',                           effects: { physicalDamageReduction: 0.10, directShotReduction: 0.20 } },
      { level: 5,  name: 'Forged Iron Bands',    hp: 1200, visual: 'Riveted iron straps reinforcing edges',                        effects: { physicalDamageReduction: 0.15, explosiveDamageReduction: 0.25 } },
      { level: 6,  name: 'Magma Smoke Vents',    hp: 1600, visual: '2 rear volcanic chimneys emitting thick smoke',                effects: { physicalDamageReduction: 0.15, explosiveDamageReduction: 0.25, playerAccuracyPenalty: 0.15 } },
      { level: 7,  name: 'Cast-Iron Bunker',     hp: 2100, visual: 'Heavy dark steel & lava rock battlement',                      effects: { monsterCoverBonus: 0.35, explosiveDamageReduction: 0.25, playerAccuracyPenalty: 0.15 } },
      { level: 8,  name: 'Active Lava Basin',    hp: 2700, visual: 'Bubbling lava pool at base spraying sparks',                   effects: { monsterCoverBonus: 0.35, thornsFireDamage: 18, playerAccuracyPenalty: 0.15 } },
      { level: 9,  name: 'Magma Mortars',        hp: 3400, visual: '2 side lava vents launching hot stones',                       effects: { monsterCoverBonus: 0.40, thornsFireDamage: 22, autoAttack: { type: 'fire_rock', damage: 25, cooldownSec: 4.5 } } },
      { level: 10, name: 'Eternal Volcano Keep', hp: 4200, visual: 'Full volcanic citadel with flowing magma & iron shields',      effects: { allDamageReduction: 0.50, immunities: ['fire'], regenPercentPerSec: 0.01, monsterCoverBonus: 0.45, autoAttack: { type: 'fire_rock', damage: 35, cooldownSec: 4.0 } } },
    ],
  },

  blue: {
    id: 'blue',
    category: 'primary',
    element: 'ice',
    components: ['blue'],
    monsterAsset: 'assets/monster_blue.png',
    rockAsset: 'assets/rock_blue.png',
    displayName: 'Glacial Rock',
    baseMaterial: 'Compressed polar ice, crystal icicles, and frostbound stone',
    levels: [
      { level: 1,  name: 'Snowy Shelf',          hp: 300,  visual: 'Stone ledge topped with packed snow and ice',                  effects: {} },
      { level: 2,  name: 'Carved Ice Steps',     hp: 450,  visual: 'Solid cut-ice stairs for stability',                           effects: { lightProjectileReduction: 0.15 } },
      { level: 3,  name: 'Icicle Fringe',        hp: 650,  visual: 'Sharp hanging icicles along lower rim',                        effects: { lightProjectileReduction: 0.15, thornsIceDamage: 12 } },
      { level: 4,  name: 'Crystal Ice Wall',     hp: 900,  visual: 'Translucent glacial barrier at front',                         effects: { directShotReduction: 0.30, thornsIceDamage: 12 } },
      { level: 5,  name: 'Permafrost Plating',   hp: 1300, visual: 'Dense dark-blue ice armor wrapping the rock',                  effects: { physicalDamageReduction: 0.20, directShotReduction: 0.30 } },
      { level: 6,  name: 'Freezing Mist Aura',   hp: 1750, visual: 'Swirling sub-zero vapor around platform',                      effects: { physicalDamageReduction: 0.20, playerAimSlowFactor: 0.20 } },
      { level: 7,  name: 'Glacial Battlement',   hp: 2300, visual: 'Crenellated crystal-ice bunker with embrasures',               effects: { monsterCoverBonus: 0.35, physicalDamageReduction: 0.25, playerAimSlowFactor: 0.20 } },
      { level: 8,  name: 'Prismatic Reflectors', hp: 2900, visual: 'Mirror-like frost crystals on flanks',                         effects: { monsterCoverBonus: 0.35, deflectChance: 0.15, playerAimSlowFactor: 0.25 } },
      { level: 9,  name: 'Shatter Frost Spikes', hp: 3700, visual: 'Large jagged ice spikes & pressure traps',                     effects: { monsterCoverBonus: 0.40, deflectChance: 0.18, onBreakShardsDamage: 30 } },
      { level: 10, name: 'Eternal Frost Bastion',hp: 4600, visual: 'Fortified ice citadel with crystal towers & frost aura',       effects: { immunities: ['ice'], slingshotDamageReduction: 0.45, regenPercentPerSec: 0.012, deflectChance: 0.20, monsterCoverBonus: 0.45 } },
    ],
  },

  green: {
    id: 'green',
    category: 'primary',
    element: 'nature',
    components: ['green'],
    monsterAsset: 'assets/monster_green.png',
    rockAsset: 'assets/rock_green.png',
    displayName: 'Overgrown Rock',
    baseMaterial: 'Ancient forest stone, dense moss, gnarled roots, and bramble thorns',
    levels: [
      { level: 1,  name: 'Mossy Platform',       hp: 350,  visual: 'Natural stone covered in moss and soil',                       effects: { physicalDamageReduction: 0.05 } },
      { level: 2,  name: 'Binding Roots',        hp: 500,  visual: 'Thick tree roots hugging the rock structure',                  effects: { physicalDamageReduction: 0.10 } },
      { level: 3,  name: 'Ancient Timber Fence', hp: 700,  visual: 'Rough wooden palisade and thorny shrubs',                      effects: { monsterCoverBonus: 0.15, physicalDamageReduction: 0.10 } },
      { level: 4,  name: 'Tangled Bramble Wall', hp: 1000, visual: 'Dense interwoven wall of thorny vines',                        effects: { monsterCoverBonus: 0.20, projectileSlowFactor: 0.25 } },
      { level: 5,  name: 'Living Root Cage',     hp: 1450, visual: 'Massive roots encasing the stone like armor',                  effects: { monsterCoverBonus: 0.25, regenPercentPerSec: 0.01 } },
      { level: 6,  name: 'Venomous Nettles',     hp: 1950, visual: 'Toxic glowing thorn bushes around edges',                      effects: { monsterCoverBonus: 0.25, regenPercentPerSec: 0.01, poisonThornsDps: 10 } },
      { level: 7,  name: 'Ironwood Bunker',      hp: 2550, visual: 'Full bunker built from ancient logs and stone',                effects: { monsterCoverBonus: 0.40, regenPercentPerSec: 0.012, poisonThornsDps: 12 } },
      { level: 8,  name: 'Defensive Spore Pods', hp: 3200, visual: 'Giant mushrooms releasing blinding pollen clouds',             effects: { monsterCoverBonus: 0.40, regenPercentPerSec: 0.015, playerAccuracyPenalty: 0.18 } },
      { level: 9,  name: 'Snap-Thorn Launchers', hp: 4000, visual: 'Spring-loaded thorny vines at front',                          effects: { monsterCoverBonus: 0.42, regenPercentPerSec: 0.015, interceptProjectileChance: 0.18 } },
      { level: 10, name: 'Living Ancient Keep',  hp: 5000, visual: 'Living fortress of armored timber, roots & sentient thorns',   effects: { regenPercentPerSec: 0.025, heavyDamageReduction: 0.45, monsterCoverBonus: 0.45, interceptProjectileChance: 0.22 } },
    ],
  },

  yellow: {
    id: 'yellow',
    category: 'primary',
    element: 'lightning',
    components: ['yellow'],
    monsterAsset: 'assets/monster_yellow.png',
    rockAsset: 'assets/rock_yellow.png',
    displayName: 'Storm Magnetite Rock',
    baseMaterial: 'Angular magnetite stone, amber electric crystals, and copper conductors',
    levels: [
      { level: 1,  name: 'Magnetite Outcrop',    hp: 280,  visual: 'Dark angular rock with yellow mineral veins',                  effects: {} },
      { level: 2,  name: 'Charged Amber Shards', hp: 420,  visual: 'Small glowing amber crystals on edges',                        effects: { lightningDamageReduction: 0.10 } },
      { level: 3,  name: 'Lightning Rods',       hp: 620,  visual: '2 brass-copper lightning rods at corners',                     effects: { lightningDamageReduction: 0.20 } },
      { level: 4,  name: 'Magnetic Guardrail',   hp: 880,  visual: 'Stone parapet with conductive metal strips',                   effects: { metalProjectileDeflect: 0.15, lightningDamageReduction: 0.20 } },
      { level: 5,  name: 'Arc Conduit Circuit',  hp: 1250, visual: 'Copper pipes and sparking cables around body',                 effects: { metalProjectileDeflect: 0.18, stunChanceOnHit: 0.15 } },
      { level: 6,  name: 'Crystal Capacitors',   hp: 1700, visual: '2 stone-crystal batteries at rear',                            effects: { monsterAttackPowerBonus: 0.25, stunChanceOnHit: 0.15 } },
      { level: 7,  name: 'Magnetic Steel Bunker',hp: 2250, visual: 'Serrated sparking metal armor plates',                         effects: { monsterCoverBonus: 0.35, directShotReduction: 0.20, monsterAttackPowerBonus: 0.25 } },
      { level: 8,  name: 'Tesla Discharge Coils',hp: 2850, visual: 'Mini Tesla coils mounted on flanks',                           effects: { monsterCoverBonus: 0.35, aoeShockDamage: 20, aoeShockCooldownSec: 5.0 } },
      { level: 9,  name: 'Volt Crystal Spikes',  hp: 3600, visual: 'Electrified sharp crystals facing forward',                    effects: { monsterCoverBonus: 0.40, thornsLightningDamage: 25, aoeShockDamage: 25, aoeShockCooldownSec: 4.5 } },
      { level: 10, name: 'Tempest Citadel',      hp: 4400, visual: 'Giant Tesla coils, steel bunker & magnetic dome',              effects: { immunities: ['lightning'], deflectChance: 0.40, chainLightningDamage: 35, monsterAttackPowerBonus: 0.30, monsterCoverBonus: 0.45 } },
    ],
  },

  // =========================================================================
  // 2. HYBRID ROCKS (Unlock from Stage 3, Wave 2+)
  // =========================================================================
  purple: {
    id: 'purple',
    category: 'hybrid',
    element: 'fire_ice',
    components: ['red', 'blue'],
    unlockCondition: { minStage: 3, minWave: 2 },
    monsterAsset: 'assets/monster_purple.png',
    rockAsset: 'assets/rock_purple.png',
    displayName: 'Obsidian Frost Rock',
    baseMaterial: 'Purple volcanic obsidian, dual-tone frost crystals, and cooled magma',
    levels: [
      { level: 1,  name: 'Purple Obsidian Ledge',hp: 320,  visual: 'Dark purple obsidian with dual-color shards',                  effects: {} },
      { level: 2,  name: 'Dual-Element Crystals',hp: 500,  visual: 'Violet & frost-fire crystal clusters on sides',                effects: { fireDamageReduction: 0.15, iceDamageReduction: 0.15 } },
      { level: 3,  name: 'Thermal Crystal Steps',hp: 720,  visual: 'Polished glowing purple crystal steps',                        effects: { fireDamageReduction: 0.15, iceDamageReduction: 0.15, physicalDamageReduction: 0.10 } },
      { level: 4,  name: 'Obsidian Cover Wall',  hp: 1050, visual: 'Half-wall made of black-purple volcanic glass',                effects: { slingshotDamageReduction: 0.25, fireDamageReduction: 0.20, iceDamageReduction: 0.20 } },
      { level: 5,  name: 'Runic Engravings',     hp: 1500, visual: 'Glowing purple runes carved into stone',                       effects: { slingshotDamageReduction: 0.25, specialSkillReduction: 0.15 } },
      { level: 6,  name: 'Violet Steam Vents',   hp: 2000, visual: 'Purple thermal steam escaping from fissures',                  effects: { slingshotDamageReduction: 0.25, specialSkillReduction: 0.15, playerAccuracyPenalty: 0.18 } },
      { level: 7,  name: 'Runic Obsidian Bunker',hp: 2600, visual: 'Crenellated runic stone wall with crystal peaks',              effects: { monsterCoverBonus: 0.40, specialSkillReduction: 0.20, playerAccuracyPenalty: 0.18 } },
      { level: 8,  name: 'Thermal Shock Traps',  hp: 3300, visual: 'Volatile fire-ice mines along platform rim',                   effects: { monsterCoverBonus: 0.40, thermalShockBurstDamage: 30 } },
      { level: 9,  name: 'Refracting Prisms',    hp: 4100, visual: 'Large violet prisms mounted on flanks',                        effects: { monsterCoverBonus: 0.42, reflectProjectileChance: 0.22, thermalShockBurstDamage: 35 } },
      { level: 10, name: 'Cosmic Obsidian Keep', hp: 5100, visual: 'Purple spire fortress with runic bunker & dual shield',        effects: { fireDamageReduction: 0.50, iceDamageReduction: 0.50, regenPercentPerSec: 0.015, reflectProjectileChance: 0.25, monsterCoverBonus: 0.45 } },
    ],
  },

  orange: {
    id: 'orange',
    category: 'hybrid',
    element: 'fire_lightning',
    components: ['red', 'yellow'],
    unlockCondition: { minStage: 3, minWave: 2 },
    monsterAsset: 'assets/monster_orange.png',
    rockAsset: 'assets/rock_orange.png',
    displayName: 'Plasma Magma Rock',
    baseMaterial: 'Charged lava rock, orange plasma crystals, and molten copper conduits',
    levels: [
      { level: 1,  name: 'Raw Plasma Platform',  hp: 300,  visual: 'Dark orange rock with glowing energy veins',                   effects: { physicalDamageReduction: 0.05 } },
      { level: 2,  name: 'Lava-Spark Fissures',  hp: 480,  visual: 'Cracks crackling with orange plasma arcs',                     effects: { fireDamageReduction: 0.15, physicalDamageReduction: 0.08 } },
      { level: 3,  name: 'Plasma Spikes',        hp: 680,  visual: 'Sparking jagged stone spikes on edges',                        effects: { fireDamageReduction: 0.15, thornsPlasmaDamage: 14 } },
      { level: 4,  name: 'Conductive Lava Wall', hp: 980,  visual: 'Low molten stone wall with metal braces',                      effects: { directShotReduction: 0.20, thornsPlasmaDamage: 14 } },
      { level: 5,  name: 'Brass-Steel Plating',  hp: 1400, visual: 'Riveted brass-steel armor crackling with arcs',                effects: { heavyDamageReduction: 0.25, directShotReduction: 0.20 } },
      { level: 6,  name: 'Thermal Exhaust Pipes',hp: 1900, visual: '2 rear plasma discharge vents',                                effects: { monsterAttackSpeedBonus: 0.25, heavyDamageReduction: 0.25 } },
      { level: 7,  name: 'Plasma Steel Bunker',  hp: 2500, visual: 'Thick steel-plated bunker with blazing lava cracks',           effects: { monsterCoverBonus: 0.35, monsterAttackSpeedBonus: 0.25, heavyDamageReduction: 0.25 } },
      { level: 8,  name: 'Plasma Pulse Field',   hp: 3150, visual: 'Pulsing orange energy aura around platform',                   effects: { monsterCoverBonus: 0.35, destroyLightProjectilesChance: 0.25 } },
      { level: 9,  name: 'Spark-Lava Launchers', hp: 3900, visual: '2 front electro-volcanic prong launchers',                     effects: { monsterCoverBonus: 0.40, autoAttack: { type: 'plasma_lava', damage: 30, cooldownSec: 4.2 } } },
      { level: 10, name: 'Raging Plasma Citadel',hp: 4800, visual: 'Full armored orange keep with magma coils & magnetic shield',  effects: { immunities: ['fire', 'lightning', 'explosive'], monsterCoverBonus: 0.45, autoAttack: { type: 'plasma_lava', damage: 42, cooldownSec: 3.8 } } },
    ],
  },

  cyan: {
    id: 'cyan',
    category: 'hybrid',
    element: 'ice_nature',
    components: ['blue', 'green'],
    unlockCondition: { minStage: 3, minWave: 2 },
    monsterAsset: 'assets/monster_cyan.png',
    rockAsset: 'assets/rock_cyan.png',
    displayName: 'Permafrost Root Rock',
    baseMaterial: 'Polar ice, frosted stone, alpine roots, and frozen thorns',
    levels: [
      { level: 1,  name: 'Frosted Forest Ledge', hp: 340,  visual: 'Cyan ice-stone with small frozen roots',                       effects: {} },
      { level: 2,  name: 'Glazed Roots',         hp: 520,  visual: 'Intertwined roots coated in crystal ice',                      effects: { physicalDamageReduction: 0.20 } },
      { level: 3,  name: 'Frozen Thorn Icicles', hp: 740,  visual: 'Ice-sheathed stone thorns along rim',                          effects: { physicalDamageReduction: 0.20, thornsIceDamage: 15 } },
      { level: 4,  name: 'Glacial Root Wall',    hp: 1080, visual: 'Short cover wall of thick roots & packed ice',                 effects: { slingshotDamageReduction: 0.25, thornsIceDamage: 15 } },
      { level: 5,  name: 'Frozen Root Armor',    hp: 1550, visual: 'Heavy root cage encased in blue ice',                          effects: { slingshotDamageReduction: 0.25, regenPercentPerSec: 0.01 } },
      { level: 6,  name: 'Toxic Frost Mist',     hp: 2100, visual: 'Freezing vapor mixed with numbing spores',                     effects: { regenPercentPerSec: 0.01, playerAimSlowFactor: 0.22, monsterCoverBonus: 0.25 } },
      { level: 7,  name: 'Crystal-Root Bunker',  hp: 2750, visual: 'Full bunker of crystal ice walls & alpine timber',             effects: { monsterCoverBonus: 0.40, regenPercentPerSec: 0.012, playerAimSlowFactor: 0.22 } },
      { level: 8,  name: 'Shatter-Thorn Bushes', hp: 3450, visual: 'Crystalline bramble clusters on flanks',                       effects: { monsterCoverBonus: 0.40, onHitSplashDamage: 20, regenPercentPerSec: 0.015 } },
      { level: 9,  name: 'Living Frost Shield',  hp: 4250, visual: 'Dense moving barrier of ice & living roots',                   effects: { physicalDamageReduction: 0.35, monsterCoverBonus: 0.42, regenPercentPerSec: 0.018 } },
      { level: 10, name: 'Living Glacier Keep',  hp: 5200, visual: 'Ancient citadel of alpine roots, ice shield & full bunker',    effects: { regenPercentPerSec: 0.025, heavyDamageReduction: 0.45, playerAimSlowFactor: 0.30, monsterCoverBonus: 0.45 } },
    ],
  },

  lime: {
    id: 'lime',
    category: 'hybrid',
    element: 'lightning_nature',
    components: ['yellow', 'green'],
    unlockCondition: { minStage: 3, minWave: 2 },
    monsterAsset: 'assets/monster_lime.png',
    rockAsset: 'assets/rock_lime.png',
    displayName: 'Bio-Electric Rock',
    baseMaterial: 'Electrified mossy stone, conductive roots, bio-vines, and neon crystals',
    levels: [
      { level: 1,  name: 'Bio-Electric Shelf',   hp: 310,  visual: 'Lime-moss stone with faint static sparks',                     effects: {} },
      { level: 2,  name: 'Conductive Roots',     hp: 480,  visual: 'Woven roots with glowing conductive fibers',                   effects: { lightningDamageReduction: 0.20 } },
      { level: 3,  name: 'Static Bramble',       hp: 680,  visual: 'Thorny bushes humming with electric charge',                   effects: { lightningDamageReduction: 0.20, thornsLightningDamage: 14 } },
      { level: 4,  name: 'Vine-Cable Parapet',   hp: 980,  visual: 'Low wall of thorny vines & living bio-cables',                 effects: { slingshotDamageReduction: 0.20, thornsLightningDamage: 14 } },
      { level: 5,  name: 'Phosphor-Steel Straps',hp: 1400, visual: 'Metal bands wrapped around glowing roots',                     effects: { physicalDamageReduction: 0.25, slingshotDamageReduction: 0.20 } },
      { level: 6,  name: 'Charged Pollen Cloud', hp: 1900, visual: 'Sparking neon spores drifting around rock',                    effects: { physicalDamageReduction: 0.25, playerAccuracyPenalty: 0.20 } },
      { level: 7,  name: 'Volt-Thorn Bunker',    hp: 2450, visual: 'Full bunker of thorny timber & conductive plates',             effects: { monsterCoverBonus: 0.35, physicalDamageReduction: 0.25, playerAccuracyPenalty: 0.20 } },
      { level: 8,  name: 'Root Tesla Coils',     hp: 3100, visual: 'Roots braided around lightning rods on flanks',                effects: { monsterCoverBonus: 0.35, aoeShockDamage: 22, aoeShockCooldownSec: 4.8 } },
      { level: 9,  name: 'Neon Shock Spikes',    hp: 3850, visual: 'Glowing phosphor thorn traps with electric arcs',              effects: { monsterCoverBonus: 0.40, weakenProjectileDamage: 0.25, aoeShockDamage: 26, aoeShockCooldownSec: 4.5 } },
      { level: 10, name: 'Bio-Storm Fortress',   hp: 4700, visual: 'Ancient lime citadel with storm roots & energy field',         effects: { immunities: ['lightning'], regenPercentPerSec: 0.02, chainLightningDamage: 32, monsterCoverBonus: 0.45 } },
    ],
  },
};

// =========================================================================
// HELPER CLASS FOR GAMEPLAY INTEGRATION
// =========================================================================

export class RockPlatform {
  constructor(typeId, level = 1) {
    const config = ROCK_TYPES[typeId];
    if (!config) throw new Error(`Unknown rock type: ${typeId}`);

    const clampedLevel = Math.max(1, Math.min(10, level));
    const levelData = config.levels[clampedLevel - 1];

    this.typeId = config.id;
    this.category = config.category;
    this.element = config.element;
    this.components = config.components;
    this.rockAsset = config.rockAsset;
    this.level = clampedLevel;
    this.name = levelData.name;
    this.maxHp = levelData.hp;
    this.hp = levelData.hp;
    this.effects = { ...levelData.effects };
    this.autoAttackTimer = 0;
    this.shockTimer = 0;
  }

  /**
   * Apply incoming damage from a slingshot or skill, respecting rock resistances.
   */
  takeDamage(rawDamage, { damageType = 'physical', isDirectShot = true, isLight = false, isHeavy = false } = {}) {
    if (this.hp <= 0) return { damageDealt: 0, destroyed: true, reflected: false };

    const fx = this.effects;

    // 1. Immunity check
    if (fx.immunities?.includes(damageType)) {
      return { damageDealt: 0, destroyed: false, reflected: false, immune: true };
    }

    // 2. Deflect / Reflect check
    const deflectProb = fx.deflectChance || fx.reflectProjectileChance || 0;
    if (deflectProb > 0 && Math.random() < deflectProb) {
      return { damageDealt: 0, destroyed: false, reflected: true };
    }

    // 3. Damage mitigation
    let multiplier = 1;
    if (fx.allDamageReduction) multiplier *= 1 - fx.allDamageReduction;
    if (fx.slingshotDamageReduction) multiplier *= 1 - fx.slingshotDamageReduction;
    if (isDirectShot && fx.directShotReduction) multiplier *= 1 - fx.directShotReduction;
    if (damageType === 'physical' && fx.physicalDamageReduction) multiplier *= 1 - fx.physicalDamageReduction;
    if (damageType === 'fire' && fx.fireDamageReduction) multiplier *= 1 - fx.fireDamageReduction;
    if (damageType === 'ice' && fx.iceDamageReduction) multiplier *= 1 - fx.iceDamageReduction;
    if (damageType === 'lightning' && fx.lightningDamageReduction) multiplier *= 1 - fx.lightningDamageReduction;
    if (damageType === 'explosive' && fx.explosiveDamageReduction) multiplier *= 1 - fx.explosiveDamageReduction;
    if (isLight && fx.lightProjectileReduction) multiplier *= 1 - fx.lightProjectileReduction;
    if (isHeavy && fx.heavyDamageReduction) multiplier *= 1 - fx.heavyDamageReduction;

    const finalDamage = Math.max(1, Math.round(rawDamage * multiplier));
    this.hp = Math.max(0, this.hp - finalDamage);

    return {
      damageDealt: finalDamage,
      destroyed: this.hp === 0,
      reflected: false,
      onBreakDamage: this.hp === 0 ? (fx.onBreakShardsDamage || 0) : 0,
    };
  }

  /**
   * Call every frame with delta time in seconds to handle regeneration & timed attacks.
   */
  update(dtSec) {
    if (this.hp <= 0) return null;

    const events = [];

    // Passive HP regeneration
    if (this.effects.regenPercentPerSec && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * this.effects.regenPercentPerSec * dtSec);
    }

    // Auto-attack turrets / mortars
    if (this.effects.autoAttack) {
      this.autoAttackTimer += dtSec;
      if (this.autoAttackTimer >= this.effects.autoAttack.cooldownSec) {
        this.autoAttackTimer = 0;
        events.push({ event: 'autoAttack', ...this.effects.autoAttack });
      }
    }

    // Periodic AoE shock
    if (this.effects.aoeShockDamage && this.effects.aoeShockCooldownSec) {
      this.shockTimer += dtSec;
      if (this.shockTimer >= this.effects.aoeShockCooldownSec) {
        this.shockTimer = 0;
        events.push({ event: 'aoeShock', damage: this.effects.aoeShockDamage });
      }
    }

    return events.length ? events : null;
  }

  /**
   * Returns damage reduction for the monster standing on this rock (cover bonus).
   */
  getMonsterCoverReduction() {
    return this.hp > 0 ? (this.effects.monsterCoverBonus || 0) : 0;
  }
}

export function getRockLevelConfig(typeId, level = 1) {
  const type = ROCK_TYPES[typeId];
  if (!type) return null;
  return type.levels[Math.max(1, Math.min(10, level)) - 1];
}
