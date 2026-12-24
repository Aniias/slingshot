// All numbers of the game in one place.
const AS = p => globalThis.PACK?.[p] || p;   // the web preview carries its pictures in one file
const EL = ['red', 'blue', 'green', 'yellow'];
const ELN = ['Fire', 'Ice', 'Nature', 'Storm'];
const ELC = ['#ff5a2c', '#46b8ff', '#58d64a', '#ffd21f'];
const ELI = ['elem_fire', 'elem_ice', 'elem_nature', 'elem_lightning'];
const MON = {   // hp, speed, r: radius, h: drawn height, need: colours that hurt it, hit: damage to the wall
  red:    {name: 'Ember Imp', hp: 30, spd: 40, r: 27, h: 74, need: [0], hit: 12, tip: 'Spits fireballs. Shoot them out of the air!'},
  blue:   {name: 'Frost Blob', hp: 34, spd: 36, r: 26, h: 72, need: [1], hit: 11, tip: 'Sways from side to side. Later it splits in two.'},
  green:  {name: 'Bramble Brute', hp: 62, spd: 27, r: 32, h: 86, need: [2], hit: 18, tip: 'Slow and tough. Heals when you leave it alone.'},
  yellow: {name: 'Volt Bat', hp: 20, spd: 54, r: 23, h: 56, need: [3], hit: 9, fly: 1, tip: 'Fast, and it never flies straight.'},
  purple: {name: 'Frostfire Fiend', hp: 100, spd: 25, r: 35, h: 98, need: [0, 1], hit: 22, tip: 'Hit it with FIRE and ICE in turn. Breaks into two small monsters.'},
  orange: {name: 'Magma Demon', hp: 92, spd: 29, r: 34, h: 94, need: [0, 3], hit: 22, tip: 'FIRE and STORM in turn. Jumps aside when it is hit.'},
  cyan:   {name: 'Glacier Troll', hp: 104, spd: 24, r: 35, h: 98, need: [1, 2], hit: 24, tip: 'ICE and NATURE in turn. Wears thick ice armour.'},
  lime:   {name: 'Static Stalker', hp: 88, spd: 28, r: 33, h: 92, need: [3, 2], hit: 20, tip: 'STORM and NATURE in turn. Its shock jams your slingshots!'},
};
const ORDER = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'lime', 'cyan'];
const WORLDS = [
  {name: 'Sunny Meadow', bg: 'meadow', c: '#7ec850', amb: 'petal', mix: [1, 1, 1, 1], hyb: ['purple']},
  {name: 'Golden Hills', bg: 'sunset', c: '#ff9d4d', amb: 'mote', mix: [2, 1, 1, 1.5], hyb: ['orange', 'purple']},
  {name: 'Whisper Forest', bg: 'forest', c: '#3fae5a', amb: 'leaf', mix: [1, 1, 2.2, 1.3], hyb: ['lime', 'purple']},
  {name: 'Aurora Night', bg: 'night', c: '#3e7de0', amb: 'fly', mix: [1, 2.2, 1, 1.3], hyb: ['cyan', 'lime', 'purple']},
  {name: 'Fire & Ice Peaks', bg: 'volcano', c: '#c04ad8', amb: 'ember', mix: [1.5, 1.5, 1, 1], hyb: ['orange', 'cyan', 'purple', 'lime']},
];
const LEVELS = 50;
const BOSS = {5: ['red'], 10: ['purple'], 15: ['yellow'], 20: ['orange'], 25: ['green'], 30: ['lime'], 35: ['blue'], 40: ['cyan'], 45: ['purple', 'red'], 50: ['orange', 'cyan']};
const BOSSN = {red: 'EMBER KING', purple: 'FROSTFIRE LORD', yellow: 'STORM BARON', orange: 'MAGMA TITAN', green: 'BRAMBLE GIANT', lime: 'STATIC OVERLORD', blue: 'BLOB EMPEROR', cyan: 'GLACIER GOLIATH'};
const HERO = [
  {n: 'Bare-Paw Dani', k: 'claw', s: 'Claw Fury', d: 'Scratches the closest monsters'},
  {n: 'Slinger Dani', k: 'claw', s: 'Claw Fury', d: 'Scratches the closest monsters'},
  {n: 'Wooden Blade Dani', k: 'dash', s: 'Blade Dash', d: 'Dashes from monster to monster'},
  {n: 'Shield Bearer Dani', k: 'dash', s: 'Blade Dash', d: 'Dashes from monster to monster'},
  {n: 'Squire Dani', k: 'dash', s: 'Blade Storm', d: 'A longer dash, more targets'},
  {n: 'Knight Dani', k: 'dash', s: 'Blade Storm', d: 'A longer dash, more targets'},
  {n: 'Golden Rider Dani', k: 'ride', s: 'Royal Charge', d: 'Tramples everything and throws it back'},
  {n: 'Dani & Dina', k: 'ride', s: 'Royal Charge', d: 'Two riders, twice the thunder'},
  {n: 'Sky Ace Dani', k: 'fly', s: 'Bombing Run', d: 'Drops a bomb on every monster'},
  {n: 'Star Pilot Dani', k: 'fly', s: 'Bombing Run', d: 'Drops a bomb on every monster'},
  {n: 'Cosmic Dani & Dina', k: 'nova', s: 'Cosmic Nova', d: 'Hits and freezes the whole sky'},
];
const COST = {sling: [0, 150, 260, 420, 650, 950, 1350, 1900, 2600, 3500], hero: [200, 400, 700, 1100, 1700, 2500, 3600, 5000, 7000, 9500]};
const PERK = [   // what each slingshot does beside its colour
  {t: 'Burst', d: 'Explodes and burns monsters close by', v: l => 'burst ' + Math.round(48 + l * 4)},
  {t: 'Freeze', d: 'Slows monsters, from level 5 it freezes them', v: l => 'slow ' + (1.8 + l * .15).toFixed(1) + 's'},
  {t: 'Pierce', d: 'Flies on through every monster in its way', v: l => 'keeps ' + Math.round(60 + l * 3) + '%'},
  {t: 'Chain', d: 'Jumps over to the next monsters', v: l => 'jumps ' + chainN(l)},
];
const chainN = l => 1 + Math.floor(l / 3);
const slingDmg = l => 24 * Math.pow(1.165, l - 1), slingCd = l => .78 * Math.pow(.965, l - 1);
const heroHp = l => 100 + l * 16, heroDmg = l => 62 * Math.pow(1.185, l);
const POW = {
  bomb: {n: 'Rainbow Bomb', d: 'Blows up everything in sight', i: 'power_bomb', g: 6},
  triple: {n: 'Triple Shot', d: 'Three stones per shot for 10 seconds', i: 'power_multi', g: 5},
  boost: {n: 'Rocket Boost', d: 'Double power, quick reload for 10 seconds', i: 'power_boost', g: 5},
  shield: {n: 'Paw Shield', d: 'Stops the next 4 hits on the wall', i: 'power_shield', g: 4},
};
const PACKS = [   // ids must be the same as the products in the Play Console; prices there win
  {id: 'starter_pack', n: 'Starter Chest', d: '3,000 coins, 60 gems and 3 of every power', p: '$2.99', once: 1, give: {coins: 3000, gems: 60, pw: 3}, tag: 'BEST START'},
  {id: 'remove_ads', n: 'No Forced Ads', d: 'No more ads between levels, plus 30 gems', p: '$3.99', once: 1, give: {noAds: 1, gems: 30}},
  {id: 'gems_small', n: 'Pouch of Gems', d: '80 gems', p: '$0.99', give: {gems: 80}},
  {id: 'gems_medium', n: 'Bag of Gems', d: '300 gems', p: '$2.99', give: {gems: 300}, tag: 'POPULAR'},
  {id: 'gems_large', n: 'Chest of Gems', d: '900 gems', p: '$6.99', give: {gems: 900}, tag: 'BEST VALUE'},
];
const DAILY = [{coins: 150}, {gems: 5}, {pw: 'triple'}, {coins: 400}, {pw: 'bomb'}, {gems: 12}, {coins: 1000, gems: 15}];
const ADS = {from: 5, every: 2, gap: 150, freeMax: 3, freeGems: 6};   // forced ads: from level 5, after every 2nd level, never closer than 150 seconds
const MISSIONS = {   // three of these every day; n grows a little with the level reached
  kill: {n: 'Defeat # monsters', a: 40, i: 'mon/red'}, win: {n: 'Win # levels', a: 3, i: 'ui/hud_trophy'}, pop: {n: 'Shoot down # fireballs', a: 10, i: 'orb/red'},
  skill: {n: "Use Dani's skill # times", a: 4, i: 'ui/i_armory'}, fever: {n: 'Start FEVER # times', a: 3, i: 'ui/power_bomb'}, combo: {n: 'Reach a combo of #', a: 15, i: 'ui/power_multi', max: 1}, three: {n: 'Win # levels with 3 stars', a: 2, i: 'ui/emblem_victory'},
};
const TROPHIES = [
  {k: 'kill', n: 'Monster Hunter', d: 'Defeat # monsters', t: [100, 500, 2000, 8000], i: 'mon/green'}, {k: 'boss', n: 'Giant Slayer', d: 'Bosses defeated: #', t: [1, 5, 10, 25], i: 'mon/purple'},
  {k: 'combo', n: 'Sharp Eye', d: 'Reach a combo of #', t: [15, 30, 60, 100], i: 'ui/power_multi'}, {k: 'pop', n: 'Sky Cleaner', d: 'Shoot down # fireballs', t: [25, 150, 600, 2000], i: 'orb/red'},
  {k: 'fever', n: 'Hot Paws', d: 'Start FEVER # times', t: [5, 25, 100, 300], i: 'ui/power_bomb'}, {k: 'skill', n: 'Hero Time', d: "Use Dani's skill # times", t: [10, 50, 200, 600], i: 'hero/5'},
  {k: 'stars', n: 'Star Collector', d: 'Own # stars', t: [15, 45, 90, 150], i: 'ui/emblem_victory'},
];
const TIPS = ['Match the colour: a right hit does five times the damage.', 'Bounce a stone off the side for a BANK SHOT bonus.', 'Fourteen right hits in a row start FEVER.', 'Fireballs can be shot out of the air.', 'Pull two slingshots at once with two fingers!', 'Tap Dani when his bar is full.', 'Six right hits make a boss stagger.'];
if (typeof module !== 'undefined') module.exports = {EL, MON, ORDER, WORLDS, LEVELS, BOSS, HERO, COST, chainN, slingDmg, slingCd, heroHp, heroDmg, POW};
