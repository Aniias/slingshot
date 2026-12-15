/**
 * Dani & Dina Hero Progression Configuration (Levels 0–10)
 * Matches the exact sprite progression for Dani's Slingshot Defenders (English / LTR).
 */

export const HERO_LEVELS = [
  {
    level: 0,
    name: 'Bare-Paw Dani',
    duoActive: false,
    asset: 'assets/dani_lv0.png',
    visual: 'Fluffy orange-white cat with bare claws only, no gear',
    stats: { maxHp: 120, attackPower: 15, attackSpeed: 1.0, critChance: 0.05, defense: 0.00 },
    abilities: ['claw_swipe'],
  },
  {
    level: 1,
    name: 'Recruit Dani',
    duoActive: false,
    asset: 'assets/dani_lv1.png',
    visual: 'Dani with starter training slingshot gear',
    stats: { maxHp: 180, attackPower: 25, attackSpeed: 1.05, critChance: 0.08, defense: 0.05 },
    abilities: ['claw_swipe', 'basic_slingshot'],
  },
  {
    level: 2,
    name: 'Wooden Blade Dani',
    duoActive: false,
    asset: 'assets/dani_lv2.png',
    visual: 'Dani holding a wooden sword, no armor',
    stats: { maxHp: 260, attackPower: 40, attackSpeed: 1.10, critChance: 0.10, defense: 0.08 },
    abilities: ['wooden_slash', 'basic_slingshot'],
  },
  {
    level: 3,
    name: 'Defender Dani',
    duoActive: false,
    asset: 'assets/dani_lv3.png',
    visual: 'Dani with wooden sword and paw-emblem wooden shield, no armor',
    stats: { maxHp: 380, attackPower: 55, attackSpeed: 1.12, critChance: 0.12, defense: 0.18 },
    abilities: ['wooden_slash', 'shield_block'],
  },
  {
    level: 4,
    name: 'Iron Squire Dani',
    duoActive: false,
    asset: 'assets/dani_lv4.png',
    visual: 'Dani in light leather-iron armor with steel blade and round shield',
    stats: { maxHp: 540, attackPower: 78, attackSpeed: 1.15, critChance: 0.15, defense: 0.25 },
    abilities: ['steel_slash', 'shield_block', 'power_shot'],
  },
  {
    level: 5,
    name: 'Steel Knight Dani',
    duoActive: false,
    asset: 'assets/dani_lv5.png',
    visual: 'Full knight armor with plumed helmet, heavy sword & shield',
    stats: { maxHp: 750, attackPower: 110, attackSpeed: 1.20, critChance: 0.18, defense: 0.32 },
    abilities: ['knight_cleave', 'iron_guard', 'power_shot'],
  },
  {
    level: 6,
    name: 'Golden Paladin Dani',
    duoActive: false,
    asset: 'assets/dani_lv6.png',
    visual: 'Golden armored Dani with glowing sword on a white armored warhorse',
    stats: { maxHp: 1100, attackPower: 160, attackSpeed: 1.25, critChance: 0.22, defense: 0.40 },
    abilities: ['radiant_charge', 'golden_aegis', 'piercing_shot'],
  },
  {
    level: 7,
    name: 'Royal Cavalry: Dani & Dina',
    duoActive: true,
    asset: 'assets/dani_lv7.png',
    visual: 'Golden Paladin Dani + White Cat Dina (glowing bow only) riding white armored horses',
    stats: { maxHp: 1600, attackPower: 240, attackSpeed: 1.35, critChance: 0.28, defense: 0.45 },
    abilities: ['radiant_charge', 'dina_starlight_arrow', 'dual_color_assist'],
  },
  {
    level: 8,
    name: 'Sky Aces Biplane',
    duoActive: true,
    asset: 'assets/dani_lv8.png',
    visual: 'Handmade wooden biplane, 4-blade propeller, auto wing slingshots, Dina on wired turret control',
    stats: { maxHp: 2300, attackPower: 360, attackSpeed: 1.50, critChance: 0.32, defense: 0.50 },
    abilities: ['auto_wing_slingshots', 'aerial_evasion', 'dina_barrage'],
  },
  {
    level: 9,
    name: 'Starfighter Vanguard',
    duoActive: true,
    asset: 'assets/dani_lv9.png',
    visual: 'Silver-blue-gold space fighter, modern pilot helmets, Dina facing forward with wireless turret control',
    stats: { maxHp: 3400, attackPower: 540, attackSpeed: 1.70, critChance: 0.38, defense: 0.58 },
    abilities: ['plasma_auto_turrets', 'energy_shield', 'homing_color_missiles'],
  },
  {
    level: 10,
    name: 'Eternal Cosmic Ascendants',
    duoActive: true,
    asset: 'assets/dani_lv10.png',
    visual: 'Weaponless levitating cosmic Dani & Dina with infinite galaxy halos and nebula auras',
    stats: { maxHp: 5500, attackPower: 900, attackSpeed: 2.00, critChance: 0.50, defense: 0.70, regenPercentPerSec: 0.03 },
    abilities: ['infinite_cosmic_beam', 'omni_color_break', 'eternal_nova'],
  },
];

export class HeroUnit {
  constructor(level = 0) {
    this.setLevel(level);
  }

  setLevel(level) {
    const clamped = Math.max(0, Math.min(10, level));
    const data = HERO_LEVELS[clamped];
    this.level = clamped;
    this.name = data.name;
    this.duoActive = data.duoActive;
    this.asset = data.asset;
    this.maxHp = data.stats.maxHp;
    this.hp = data.stats.maxHp;
    this.attackPower = data.stats.attackPower;
    this.attackSpeed = data.stats.attackSpeed;
    this.critChance = data.stats.critChance;
    this.defense = data.stats.defense;
    this.regenPercentPerSec = data.stats.regenPercentPerSec || 0;
    this.abilities = [...data.abilities];
  }

  calculateShotDamage(baseMultiplier = 1.0) {
    const isCrit = Math.random() < this.critChance;
    const damage = Math.round(this.attackPower * baseMultiplier * (isCrit ? 1.75 : 1.0));
    return { damage, isCrit };
  }

  takeDamage(rawDamage) {
    const mitigated = Math.max(1, Math.round(rawDamage * (1 - this.defense)));
    this.hp = Math.max(0, this.hp - mitigated);
    return { damageTaken: mitigated, defeated: this.hp === 0 };
  }

  update(dtSec) {
    if (this.hp > 0 && this.regenPercentPerSec > 0 && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * this.regenPercentPerSec * dtSec);
    }
  }
}
