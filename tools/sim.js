// Plays every level with a player made of code and prints how hard it is: node tools/sim.js [skill 0..1] [runs]
const {Battle} = require('../js/battle.js'), D = require('../js/data.js');
const skill = +(process.argv[2] ?? .6), runs = +(process.argv[3] ?? 6);
let sl = [1, 1, 1, 1], hero = 0, coins = 200, total = 0;
function play(L, seed, end) {
  const b = new Battle({level: L, slings: sl, hero, H: 860, seed, endless: end}); let next = 1.2, t = 0, q = seed * 9301 % 233280; const rnd = () => (q = (q * 9301 + 49297) % 233280) / 233280;
  while (b.on === 'play' && t < 900) {
    b.step(1 / 60); t += 1 / 60; b.ev.length = 0; if (b.hold) b.take(b.hold[Math.floor(rnd() * b.hold.length)]); if (b.charge >= 100 && b.mon.length > 1) b.useSkill();
    if ((next -= 1 / 60) > 0) continue;
    const kit = [...b.kits, ...b.items].find(q => q.x > 30 && q.x < 370); if (kit && rnd() < .3 + skill * .5) {const i = [0, 1, 2, 3].find(e => b.canFire(e)); if (i !== undefined) {const sx = b.xs(i), tt = Math.hypot(kit.x - sx, kit.y - b.slingY) / 660; b.fire(i, kit.x + (kit.v || 0) * tt - sx + (1 - skill) * 60 * (rnd() - .5) - b.windX * tt * tt / 2, kit.y - b.slingY); next = .5; continue}}
    const tg = b.mon.filter(m => m.y > 0 && !b.hidden(m)).sort((a, c) => c.y - a.y).slice(0, 4); let shot = false;
    for (const m of tg) {
      const c = b.fever > 0 || m.any ? [0, 1, 2, 3] : m.need || [m.el], wrong = rnd() > .9 + skill * .09, i = wrong ? Math.floor(rnd() * b.have) : c.find(e => b.canFire(e)); if (i === undefined || !b.canFire(i)) continue;
      const sx = b.xs(i), sy = b.slingY, tt = Math.hypot(m.x - sx, m.y - sy) / 660, err = (1 - skill) * 70 * (rnd() - .5) * 2, tx = m.x + err + (m.run || 0) * tt - b.windX * tt * tt / 2 + (m.k === 'blue' || m.boss ? (m.x - (m.px ?? m.x)) * 0 : 0), ty = m.y + (m.boss ? 4 : m.spd * tt);
      b.fire(i, tx - sx, ty - sy); shot = true; break;
    }
    if (!shot && b.bolts.length && rnd() < skill) {const o = b.bolts.sort((a, c) => c.y - a.y)[0], i = [0, 1, 2, 3].find(e => b.canFire(e)); if (i !== undefined) {const sx = b.xs(i), tt = Math.hypot(o.x - sx, o.y - b.slingY) / 760; b.fire(i, o.x + o.vx * tt - sx, o.y + o.vy * tt - b.slingY)}}
    next = 1.15 - skill * .7 + rnd() * .25;
  }
  return {win: b.on === 'win', hp: b.hp / b.maxHp, t, st: b.stars || 0, c: b.coins, w: b.wave, type: b.type, dani: b.dealt, best: b.best, acc: b.hitN / b.shotN, score: b.score};
}
const line = [];
for (let L = 1; L <= D.LEVELS; L++) {
  const r = []; for (let i = 0; i < runs; i++) r.push(play(L, L * 100 + i));
  const w = r.filter(x => x.win), av = f => r.reduce((a, x) => a + f(x), 0) / r.length, tries = runs / Math.max(.5, w.length);
  const got = av(x => x.c) + D.prize(L) + 20 * av(x => x.st) ; coins += got * Math.min(3, .4 + .6 * tries); total += got;
  line.push(`${String(L).padStart(3)} ${r[0].type.padEnd(8)} win ${(w.length / runs * 100).toFixed(0).padStart(3)}% hp ${(av(x => x.hp) * 100).toFixed(0).padStart(3)} stars ${av(x => x.st).toFixed(1)} time ${av(x => x.t).toFixed(0)}s acc ${av(x => x.acc).toFixed(2)} best ${av(x => x.best).toFixed(0)} coins ${got.toFixed(0)} | slings ${sl.join(',')} hero ${hero}`);
  for (;;) {const i = sl.indexOf(Math.min(...sl.slice(0, Math.min(4, L + 1)))), cs = D.COST.sling[sl[i]] ?? 1e9, ch = D.COST.hero[hero] ?? 1e9; if (ch < cs * 1.4 && coins >= ch) {coins -= ch; hero++} else if (coins >= cs) {coins -= cs; sl[i]++} else break}
}
const only = process.argv[4]; console.log(line.filter((_, i) => !only || (i + 1) % only === 0).join('\n')); const e = []; for (let i = 0; i < runs; i++) e.push(play(1, 900 + i, true)); console.log('endless waves', e.map(x => x.w).join(' '), 'time', e.map(x => x.t.toFixed(0)).join(' '));
