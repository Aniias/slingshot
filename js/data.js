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
  boomer: {name: 'Boom Bug', hp: 34, spd: 38, r: 27, h: 78, need: [0, 1, 2, 3], any: 1, hit: 26, tip: 'Any colour hurts it. It blows up everything around it!'},
  ghost:  {name: 'Phantom', hp: 48, spd: 34, r: 28, h: 84, need: [1], hit: 15, fly: 1, tip: 'Fades away and comes back. Shoot when you can see it.'},
  golem:  {name: 'Crystal Golem', hp: 96, spd: 20, r: 38, h: 104, need: [3], hit: 30, tip: 'Its stone shell grows back. Keep hitting!'},
  shaman: {name: 'Mushroom Shaman', hp: 52, spd: 24, r: 29, h: 84, need: [0], hit: 12, tip: 'Heals all its friends. Take it out first.'},
  chameleon: {name: 'Color Gecko', hp: 66, spd: 30, r: 30, h: 84, need: [0], hit: 16, tip: 'Changes its colour all the time. Look before you shoot!'},
  mimic:  {name: 'Greedy Chest', hp: 60, spd: 30, r: 32, h: 80, need: [0, 1, 2, 3], any: 1, hit: 10, tip: 'Full of coins! Every hit shakes some out.'},
  lime:   {name: 'Static Stalker', hp: 88, spd: 28, r: 33, h: 92, need: [3, 2], hit: 20, tip: 'STORM and NATURE in turn. Its shock jams your slingshots!'},
};
const ORDER = ['red', 'blue', 'green', 'yellow', 'purple', 'mimic', 'boomer', 'orange', 'ghost', 'lime', 'shaman', 'cyan', 'chameleon', 'golem'];
const FIRST = {purple: 7, mimic: 8, boomer: 12, orange: 16, ghost: 22, lime: 27, shaman: 33, cyan: 38, chameleon: 45, golem: 55};   // the level in which a monster first comes
const WORLDS = [   // 20 levels each. mix: how often each plain colour comes; fav: the special monsters of this world
  {name: 'Sunny Meadow', bg: 'meadow', c: '#7ec850', amb: 'petal', mix: [1, 1, 1, 1], fav: ['purple', 'boomer', 'orange']},
  {name: 'Golden Hills', bg: 'sunset', c: '#ff9d4d', amb: 'mote', mix: [2, 1, 1, 1.5], fav: ['orange', 'ghost', 'boomer']},
  {name: 'Whisper Forest', bg: 'forest', c: '#3fae5a', amb: 'leaf', mix: [1, 1, 2.2, 1.3], fav: ['lime', 'shaman', 'chameleon']},
  {name: 'Aurora Night', bg: 'night', c: '#3e7de0', amb: 'fly', mix: [1, 2.2, 1, 1.3], fav: ['ghost', 'cyan', 'golem']},
  {name: 'Fire & Ice Peaks', bg: 'volcano', c: '#c04ad8', amb: 'ember', mix: [1.7, 1.7, 1, 1], fav: ['orange', 'cyan', 'golem']},
  {name: 'Candy Valley', bg: 'candy', c: '#ff8ac0', amb: 'petal', mix: [1.5, 1, 1.5, 1], fav: ['chameleon', 'purple', 'shaman']},
  {name: 'Frozen Woods', bg: 'frost', c: '#8ec8f0', amb: 'snow', mix: [1, 2.4, 1.3, 1], fav: ['cyan', 'ghost', 'shaman']},
  {name: 'Blood Moon', bg: 'blood', c: '#c03a4a', amb: 'ember', mix: [2.2, 1, 1, 1.3], fav: ['ghost', 'purple', 'boomer', 'orange']},
  {name: 'Thunder Peaks', bg: 'thunder', c: '#4a88a8', amb: 'rain', mix: [1, 1.3, 1, 2.4], fav: ['lime', 'golem', 'orange']},
  {name: 'Dream Kingdom', bg: 'dream', c: '#b070d8', amb: 'fly', mix: [1, 1, 1, 1], fav: ['chameleon', 'golem', 'lime', 'cyan', 'purple']},
];
const LEVELS = 200, PER = 20;
const worldOf = L => Math.min(WORLDS.length - 1, Math.floor((L - 1) / PER));
const TYPES = {   // what kind of level it is
  waves: {n: 'Battle', d: 'Beat every wave.'}, boss: {n: 'Boss Fight', d: 'Bring the giant down.'},
  rush: {n: 'Rush', d: 'Little monsters everywhere! Hold out until the time is up.'}, wind: {n: 'Strong Wind', d: 'The wind bends every shot. Watch the dots.'},
  rescue: {n: 'Rescue', d: 'Pop the bubbles and set the kittens free!'}, treasure: {n: 'Treasure Hunt', d: 'No danger here. Crack as many chests as you can!'}, horde: {n: 'Horde', d: 'Fewer waves, but huge ones, led by crowned monsters.'},
};
const typeOf = L => bossOf(L) ? 'boss' : L < 6 ? 'waves' : ({3: 'rush', 4: L > 12 ? 'wind' : 'waves', 6: 'rescue', 8: 'treasure', 9: 'horde'})[L % 10] || (L > 60 && L % 10 === 1 ? 'wind' : 'waves');
const BOSSES = [['red'], ['purple'], ['boomer'], ['orange'], ['ghost'], ['lime'], ['shaman'], ['cyan'], ['chameleon'], ['golem'], ['blue', 'red'], ['orange'], ['yellow'], ['cyan'], ['mimic'], ['purple', 'orange'], ['green'], ['golem'], ['ghost', 'boomer'], ['lime', 'cyan'],
  ['shaman', 'green'], ['chameleon'], ['red'], ['golem', 'orange'], ['blue'], ['ghost'], ['yellow', 'lime'], ['cyan', 'purple'], ['mimic'], ['chameleon', 'shaman'], ['boomer', 'red'], ['orange', 'purple'], ['green', 'golem'], ['lime'], ['ghost', 'blue'], ['cyan', 'golem'], ['yellow'], ['chameleon', 'mimic'], ['purple'], ['golem', 'chameleon']];
const bossOf = L => L % 5 ? null : BOSSES[L / 5 - 1];
const BOSSN = {red: 'EMBER KING', purple: 'FROSTFIRE LORD', yellow: 'STORM BARON', orange: 'MAGMA TITAN', green: 'BRAMBLE GIANT', lime: 'STATIC OVERLORD', blue: 'BLOB EMPEROR', cyan: 'GLACIER GOLIATH', boomer: 'BIG BANG', ghost: 'PHANTOM QUEEN', golem: 'STONE COLOSSUS', shaman: 'SPORE SAGE', chameleon: 'RAINBOW TYRANT', mimic: 'KING GREED'};
const BOONS = {   // one of three to choose, half way through a level
  heavy: {n: 'Heavy Stones', d: 'All stones hit 30% harder', i: 'power_bomb'}, quick: {n: 'Quick Bands', d: 'Slingshots reload 25% faster', i: 'power_boost'}, patch: {n: 'Patch the Wall', d: 'Repairs 40% of the wall', i: 'hud_heart'},
  dani: {n: 'Wild Dani', d: 'Dani attacks twice as fast', i: 'i_armory'}, fever: {n: 'Hot Streak', d: 'FEVER needs only 9 right hits', i: 'power_multi'}, splash: {n: 'Splash', d: 'Every right hit hurts the neighbours', i: 'elem_fire'},
  lucky: {n: 'Lucky Paw', d: 'Critical hits four times as often', i: 'emblem_victory'}, cold: {n: 'Cold Wind', d: 'All monsters are 18% slower', i: 'elem_ice'}, third: {n: 'Magic Pouch', d: 'Every third shot is a triple shot', i: 'power_multi'},
  ready: {n: 'Hero Time', d: "Dani's skill is full now and fills 60% faster", i: 'emblem_gameover'}, rich: {n: 'Golden Touch', d: 'Twice the coins from monsters', i: 'hud_coin'}, guard: {n: 'Paw Shield', d: 'The next 4 hits on the wall do nothing', i: 'power_shield'},
};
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
const TOP = 30, look = h => Math.min(10, h);   // slingshots and Dani go up to 30; from 10 on they keep the best look and only get stronger
const HEROP = {   // what a rank adds for good, beside more attack, wall and skill
  0: 'Throws yarn balls at monsters by himself', 1: 'Attacks 10% faster at every rank', 2: 'Slash waves that hit any monster', 3: 'Starts every level with 1 paw shield', 4: 'Hits 2 monsters at once', 5: 'Armour: the wall takes 15% less damage',
  6: 'His skill fills 25% faster', 7: 'Dina heals the wall all the time', 8: 'Hits 3 monsters at once', 9: 'His rockets explode', 10: 'FEVER lasts 3 seconds longer, and he hits 4',
};
const COST = {sling: [0, 150, 260, 420, 650, 950, 1350, 1900, 2600, 3500], hero: [200, 400, 700, 1100, 1700, 2500, 3600, 5000, 7000, 9500]};
for (let i = 10; i < TOP; i++) {COST.sling[i] = 3800 + (i - 10) * 260; COST.hero[i] = 9800 + (i - 10) * 500}
const prize = L => 60 + Math.min(L, 50) * 14 + Math.max(0, L - 50) * 6;   // coins for winning a level
const PERK = [   // what each slingshot does beside its colour
  {t: 'Burst', d: 'Explodes and burns monsters close by', v: l => 'burst ' + Math.round(48 + Math.min(l, 15) * 4)},
  {t: 'Freeze', d: 'Slows monsters, from level 5 it freezes them', v: l => 'slow ' + (1.8 + l * .15).toFixed(1) + 's'},
  {t: 'Pierce', d: 'Flies on through every monster in its way', v: l => 'keeps ' + Math.round(60 + l * 3) + '%'},
  {t: 'Chain', d: 'Jumps over to the next monsters', v: l => 'jumps ' + chainN(l)},
];
const chainN = l => 1 + Math.floor(Math.min(l, 15) / 3);
const up2 = (l, a, b) => Math.pow(a, Math.min(l, 10)) * Math.pow(b, Math.max(0, l - 10));
const slingDmg = l => 24 / 1.165 * up2(l, 1.165, 1.062), slingCd = l => .78 * Math.pow(.965, Math.min(l, 10) - 1) * Math.pow(.992, Math.max(0, l - 10));
const heroHp = l => 100 + Math.min(l, 10) * 16 + Math.max(0, l - 10) * 14, heroDmg = l => 62 * up2(l, 1.185, 1.065);
const heroAtk = l => 11 * up2(l, 1.17, 1.065), heroEvery = l => 2.5 - Math.min(l, 10) * .125, heroHits = l => l > 9 ? 4 : l > 7 ? 3 : l > 3 ? 2 : 1;
const POW = {
  bomb: {n: 'Rainbow Bomb', d: 'Blows up everything in sight', i: 'power_bomb', g: 9},
  triple: {n: 'Triple Shot', d: 'Three stones per shot for 10 seconds', i: 'power_multi', g: 7},
  boost: {n: 'Rocket Boost', d: 'Double power, quick reload for 10 seconds', i: 'power_boost', g: 8},
  shield: {n: 'Paw Shield', d: 'Stops the next 4 hits on the wall', i: 'power_shield', g: 6},
};
const PACKS = [   // ids must be the same as the products in the Play Console; prices there win
  {id: 'starter_pack', n: 'Starter Chest', d: '3,000 coins, 60 gems and 3 of every power. Only once!', p: '$1.99', once: 1, give: {coins: 3000, gems: 60, pw: 3}, tag: 'BEST START', i: 'ui/emblem_shop'},
  {id: 'double_coins', n: 'Double Coins', d: 'Twice the coins for every level, for ever', p: '$4.99', once: 1, give: {dbl: 1}, tag: 'FOR EVER', i: 'ui/hud_coin'},
  {id: 'remove_ads', n: 'No Forced Ads', d: 'No ads between levels, and 6 ad rewards a day without watching', p: '$3.99', once: 1, give: {noAds: 1, gems: 30}, i: 'ui/emblem_gameover'},
  {id: 'gems_small', n: 'Pouch of Gems', d: '80 gems', p: '$0.99', give: {gems: 80}, i: 'ui/hud_gem'},
  {id: 'gems_medium', n: 'Bag of Gems', d: '280 gems', p: '$2.99', give: {gems: 280}, tag: 'POPULAR', i: 'ui/hud_gem'},
  {id: 'gems_large', n: 'Chest of Gems', d: '750 gems', p: '$6.99', give: {gems: 750}, i: 'ui/emblem_shop'},
  {id: 'gems_huge', n: 'Mountain of Gems', d: '1,800 gems', p: '$14.99', give: {gems: 1800}, tag: 'BEST VALUE', i: 'ui/emblem_shop'},
  {id: 'piggy_bank', n: 'Piggy Bank', d: 'Everything you saved up', p: '$1.99', give: {pig: 1}, hide: 1},
];
const DAILY = [{coins: 200}, {gems: 4}, {pw: 'triple'}, {coins: 500}, {pw: 'bomb'}, {gems: 6}, {coins: 1000, gems: 12}];
// The economy. Why the numbers are as they are: docs/economy.md; what they do over time: node tools/economy.js
const ADS = {from: 8, every: 3, gap: 180, gems: 5, gemMax: 3, powMax: 2, chestMax: 3, skips: 6};   // forced ads: from level 8, only after every 3rd WIN, never within 3 minutes of the start or of another ad
const GEMS = {perfect: 1, boss: 5, mission: 2, all3: 4, trophy: 3, revive: 15, heap: 20};
const PIG = {win: 3, again: 1, min: 80, cap: 240};   // saves gems with every win; opening it is a purchase
const CHEST = {hours: 4, coins: .9, turns: [{gems: 2}, {pw: 1}, {gems: 3}, {pw: 1}]};   // what is inside is shown before it is opened
const heap = L => Math.round(prize(Math.min(L, LEVELS)) * 3 / 100) * 100;
const HELP = n => n < 2 ? 0 : Math.min(.4, (n - 1) * .1);   // after two lost tries at a level Dani helps a little more each time
const TRAILS = [   // looks for the stones; each one owned adds a little to all level coins
  {k: 'spark', n: 'Sparks', g: 0}, {k: 'bubble', n: 'Bubbles', g: 60}, {k: 'heart', n: 'Hearts', g: 120}, {k: 'rainbow', n: 'Rainbow', g: 220}, {k: 'galaxy', n: 'Galaxy', g: 400},
];
const MISSIONS = {   // three of these every day; n grows a little with the level reached
  kill: {n: 'Defeat # monsters', a: 40, i: 'mon/red'}, win: {n: 'Win # levels', a: 3, i: 'ui/hud_trophy'}, pop: {n: 'Shoot down # fireballs', a: 10, i: 'orb/red'},
  skill: {n: "Use Dani's skill # times", a: 4, i: 'ui/i_armory'}, fever: {n: 'Start FEVER # times', a: 3, i: 'ui/power_bomb'}, combo: {n: 'Reach a combo of #', a: 15, i: 'ui/power_multi', max: 1}, saved: {n: 'Free # kittens', a: 5, i: 'ui/kitten'}, three: {n: 'Win # levels with 3 stars', a: 2, i: 'ui/emblem_victory'},
};
const TROPHIES = [
  {k: 'kill', n: 'Monster Hunter', d: 'Defeat # monsters', t: [100, 500, 2000, 8000], i: 'mon/green'}, {k: 'boss', n: 'Giant Slayer', d: 'Bosses defeated: #', t: [1, 5, 10, 25], i: 'mon/purple'},
  {k: 'combo', n: 'Sharp Eye', d: 'Reach a combo of #', t: [15, 30, 60, 100], i: 'ui/power_multi'}, {k: 'pop', n: 'Sky Cleaner', d: 'Shoot down # fireballs', t: [25, 150, 600, 2000], i: 'orb/red'},
  {k: 'saved', n: 'Kitten Friend', d: 'Free # kittens', t: [5, 30, 100, 300], i: 'ui/kitten'}, {k: 'fever', n: 'Hot Paws', d: 'Start FEVER # times', t: [5, 25, 100, 300], i: 'ui/power_bomb'}, {k: 'skill', n: 'Hero Time', d: "Use Dani's skill # times", t: [10, 50, 200, 600], i: 'hero/5'},
  {k: 'stars', n: 'Star Collector', d: 'Own # stars', t: [30, 120, 300, 600], i: 'ui/emblem_victory'},
];
const TIPS = ['Match the colour: a right hit does five times the damage.', 'Bounce a stone off the side for a BANK SHOT bonus.', 'Fourteen right hits in a row start FEVER.', 'Fireballs can be shot out of the air.', 'Pull two slingshots at once with two fingers!', 'Tap Dani when his bar is full.', 'Six right hits make a boss stagger.', 'Ice first, then storm: SHATTER! It works on every colour.', 'Fire first, then nature: WILDFIRE spreads to all neighbours.', 'Crowned monsters drop a gift. Shoot it!', 'Every rank makes Dani himself hit harder and faster.'];
if (typeof module !== 'undefined') module.exports = {EL, MON, ORDER, FIRST, WORLDS, LEVELS, PER, worldOf, typeOf, bossOf, BOONS, HERO, COST, TOP, look, chainN, slingDmg, slingCd, heroHp, heroDmg, heroAtk, heroEvery, heroHits, POW, prize, PACKS, ADS, GEMS, PIG, CHEST, heap, DAILY};
