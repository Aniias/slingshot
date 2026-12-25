// The rules of a battle, without any drawing: the screen and the test players both use it.
if (typeof require !== 'undefined' && typeof MON === 'undefined') Object.assign(globalThis, require('./data.js'));
const W = 400;
const rngOf = s => () => {s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296};
const grow = L => Math.pow(1.0255, Math.min(L, 50) - 1) * Math.pow(1.0078, Math.max(0, L - 50));
const slingsAt = L => Math.min(4, L);   // level 1 has one slingshot, level 4 has all

/** The monsters of one wave: a list of {t: when, k: which, x: where, arm: armoured, el: crowned}. */
function planWave(L, w, waves, R, o = {}) {
  const wd = WORLDS[worldOf(L)], out = [], have = slingsAt(L), Lc = Math.min(L, 60) + Math.max(0, L - 60) * .12, horde = o.type === 'horde', rush = o.type === 'rush';
  const n = Math.round(((L < 3 ? 3 : 4.2) + Lc * .095 + w * .9) * (horde ? 1.75 : L > 10 && !bossOf(L) ? 1.2 : 1)); let t = .4; const gap = Math.max(1.1, 2.5 - Lc * .03 - w * .06) * (horde ? .74 : 1);
  const mix = wd.mix.slice(0, have), sum = mix.reduce((a, b) => a + b, 0), prim = () => {let r = R() * sum; for (let i = 0; i < have; i++) if ((r -= mix[i]) < 0) return EL[i]; return EL[0]};
  if (rush) {for (let t = .3; t < 34; t += Math.max(.24, .6 - Lc * .0052) * (.7 + R() * .6)) out.push({t, k: R() < .07 && L > 12 ? 'boomer' : prim(), x: 36 + R() * 328, mini: 1}); return out}
  const known = ORDER.filter(k => FIRST[k] && FIRST[k] <= L && k !== 'mimic'), fav = wd.fav.filter(k => known.includes(k));
  const spec = known.length ? Math.min(.44, .14 + (L - 7) * .006 + w * .03) : 0, arm = L < 14 ? 0 : Math.min(.32, (L - 12) * .008), seen = [], X = () => {let b = 0, bd = -1; for (let i = 0; i < 4; i++) {const x = 58 + R() * 284, d = Math.min(999, ...seen.slice(-2).map(q => Math.abs(q - x))); if (d > bd) {bd = d; b = x}} seen.push(b); return b}, news = known.find(k => FIRST[k] === L);
  const special = () => news && R() < .6 ? news : fav.length && R() < .62 ? fav[Math.floor(R() * fav.length)] : known[Math.floor(R() * known.length)];
  for (let i = 0; i < n;) {
    const f = R(), put = (k, x, dt = 0) => {out.push({t: t + dt, k, x, arm: !MON[k].fly && !MON[k].any && k !== 'golem' && R() < arm}); i++};
    if (R() < spec) {const k = special(); put(k, 80 + (X() - 58) * .845); t += gap * (MON[k].need.length === 2 || k === 'golem' ? 1.3 : 1); if (MON[k].need.length === 2 || k === 'golem') i++}
    else if (f < .13 && L > 2 && n - i > 2) {const k = prim(), s = R() < .5; for (let j = 0; j < 3; j++) put(k, 90 + 110 * (s ? j : 2 - j), j * .35); t += gap * 1.9}   // a row in one colour
    else if (f < .24 && L > 9 && n - i > 3) {const a = prim(), b = prim(); [[200, 0, a], [140, .5, b], [260, .5, b], [80, 1, a], [320, 1, a]].slice(0, Math.min(5, n - i)).forEach(([x, d, k]) => put(k, x, d)); t += gap * 2.6}   // an arrow head
    else if (f < .42 && L > 1 && n - i > 1) {const a = prim(), x = 70 + R() * 70; put(a, x); put(prim(), 400 - x); t += gap * 1.5}
    else {put(prim(), X()); t += gap}
  }
  if (L > 8 && (horde || R() < .3 + Math.min(.3, L * .003))) {const c = out.filter(q => !MON[q.k].any && !q.arm); if (c.length) c[Math.floor(R() * c.length)].el = 1}
  if (L > 12 && !horde && R() < .16) out.push({t: t * .5, k: 'mimic', x: X()});
  return out;
}

class Battle {
  constructor(o) {   // o: level, slings [4 levels], hero, H, endless
    Object.assign(this, {L: o.level, sl: o.slings, hero: o.hero, H: o.H, endless: !!o.endless, t: 0, on: 'play', mon: [], shots: [], bolts: [], items: [], kits: [], darts: [], ev: [], id: 0, boon: {}, saved: 0, chests: 0});
    const seed = o.seed ?? this.L * 7919 + 13; this.R = rngOf(seed); this.wallY = Math.round(Math.min(this.H * .79, this.H - 178)); this.slingY = this.H - 100; this.type = this.endless ? 'waves' : typeOf(this.L);
    this.aid = o.aid || 0; this.maxHp = Math.round(heroHp(this.hero) * (1 + this.aid)); this.hp = this.maxHp; this.cd = [0, 0, 0, 0]; this.jam = [0, 0, 0, 0]; this.combo = 0; this.best = 0; this.fever = 0; this.feverN = 0; this.charge = 0; this.score = 0; this.coins = 0; this.kills = 0; this.shotN = 0; this.hitN = 0;
    this.triple = 0; this.boost = 0; this.shield = this.hero >= 3 ? 1 : 0; this.skill = null; this.wave = 0; this.boss = []; this.dt = 1.5; this.wind = 0; this.dealt = 0;
    const T = this.type, L = this.L; this.bossKeys = this.endless ? null : bossOf(L); this.waves = this.endless ? 9999 : T === 'rush' || T === 'treasure' ? 1 : T === 'horde' ? 2 : T === 'rescue' ? 99 : L < 3 ? 2 : L < 12 ? 3 : 4;
    this.goal = T === 'rescue' ? 5 + Math.min(4, Math.floor(L / 40)) : 0; this.left = T === 'rush' ? 36 : T === 'treasure' ? 28 : 0; this.kt = 2; this.have = this.endless ? 4 : slingsAt(L);
    if (T === 'wind') this.wind = 1;
    this.plans = this.endless || T === 'treasure' ? [] : Array.from({length: Math.min(this.waves, 9)}, (_, i) => this.bossKeys && i === this.waves - 1 ? [] : planWave(L, Math.min(i, T === 'rescue' ? 1 : 4), this.waves, rngOf(seed * 31 + i), {type: T}));   // known beforehand, for the level card
    this.nextWave();
  }
  get lv() {return this.endless ? 6 + this.wave * 1.6 : this.L}
  get windX() {return this.wind ? Math.sin(this.t * .42 + this.L) * 330 : 0}
  xs(i) {return 56 + 96 * i}
  say(k, o) {this.ev.push(Object.assign({k}, o))}
  nextWave() {
    this.wave++; this.wt = 0; this.queue = []; const last = this.endless ? this.wave % 5 === 0 : this.wave === this.waves;
    if (last && (this.bossKeys || this.endless)) {const ks = this.bossKeys || [ORDER[Math.floor(this.R() * ORDER.length)]]; ks.forEach((k, i) => this.addBoss(k, i, ks.length)); this.say('boss', {keys: ks})}
    else if (this.type !== 'treasure') {this.queue = this.plans[this.wave - 1] || planWave(Math.min(200, Math.round(this.lv)), Math.min(this.wave - 1, this.type === 'rescue' ? 1 : 4), this.waves, this.R); this.queue = this.queue.slice(); this.say('wave', {n: this.wave, of: this.endless || this.type === 'rescue' ? 0 : this.waves, last})}
    // half way: choose one of three gifts
    if (this.wave > 1 && (this.endless ? this.wave % 3 === 0 : this.L >= 6 && this.wave === Math.ceil((Math.min(this.waves, 5) + 1) / 2) && this.type !== 'rush')) this.offer();
  }
  offer() {const p = Object.keys(BOONS).filter(k => !this.boon[k] && !(k === 'patch' && this.hp > this.maxHp * .8)), a = []; while (a.length < 3 && p.length) a.push(p.splice(Math.floor(this.R() * p.length), 1)[0]); if (a.length > 1) {this.hold = a; this.say('offer', {a})}}
  take(k) {
    this.hold = null; this.boon[k] = 1; if (k === 'patch') {this.hp = Math.min(this.maxHp, this.hp + this.maxHp * .4); delete this.boon.patch} if (k === 'guard') {this.shield += 4; delete this.boon.guard} if (k === 'ready') this.charge = 100; this.say('took', {b: k});
  }
  add(k, x, y = -50, o = {}) {
    const d = MON[k], g = grow(this.lv) * (this.endless ? Math.pow(1.06, Math.max(0, this.wave - 10)) : this.type === 'rush' ? 2.1 : 1), mini = o.mini ? .62 : o.el ? 1.28 : 1, hp = d.hp * g * (o.mini ? .4 : o.el ? 2.3 : 1), two = d.need.length === 2;
    const m = {id: ++this.id, k, x, bx: x, y, hp, max: hp, r: d.r * mini, h: d.h * mini, mini: !!o.mini, crown: !!o.el, any: !!d.any, need: two ? d.need.slice() : null, el: d.need[0],
      spd: d.spd * (1 + Math.min(.36, this.lv * .0075)) * (o.mini ? 1.25 : o.el ? .85 : 1), ph: this.R() * 6.28, t: 0, slow: 0, frz: 0, burn: 0, stun: 0, flash: 0, atk: 2.2 + this.R() * 2.5, tx: x, tier: this.lv < 11 ? 0 : 1, vx: o.vx || 0, kb: 0, calm: 0};
    if (k === 'chameleon') {m.el = Math.floor(this.R() * 4); m.sw = 3.4} m.arm = o.arm ? 30 * g : k === 'cyan' && !o.mini ? 36 * g : k === 'golem' && !o.mini ? 44 * g : 0; if (m.arm) {m.armMax = m.arm; m.tier = 2}
    this.mon.push(m); return m;
  }
  addBoss(k, i, n) {
    const m = this.add(k, n > 1 ? 110 + 180 * i : 200, -110), duo = n > 1 ? .42 : 1, d = MON[k], lv = this.lv;
    m.boss = true; m.max = m.hp = (430 + 13 * Math.min(lv, 50) + 2.2 * Math.max(0, lv - 50)) * grow(lv) * duo * (this.L === 5 && !this.endless ? .8 : 1); m.r = n > 1 ? 52 : 64; m.h = (n > 1 ? 150 : 190) * (k === 'yellow' ? .8 : 1); m.arm = 0; m.tier = 2; m.any = false; m.need = null;
    m.pool = d.need.length > 1 ? d.need.slice() : k === 'chameleon' ? [0, 1, 2, 3] : [d.need[0], (d.need[0] + 1) % 4]; if (lv >= 60 && n < 2) m.pool = [0, 1, 2, 3];
    m.el = m.pool[0]; m.sw = 9; m.atk = 3.2; m.home = this.H * .24; m.side = i; m.duo = n > 1; m.stag = 0; this.boss.push(m); return m;
  }
  power(k) {
    if (this.on !== 'play') return false;
    if (k === 'bomb') {this.say('bomb'); const d = 95 * grow(this.lv); for (const m of this.mon.slice()) this.hurt(m, m.boss ? d * 1.3 : d, {src: 'bomb'}); this.bolts.length = 0}
    if (k === 'triple') this.triple = 10; if (k === 'boost') {this.boost = 10; this.cd = this.cd.map(c => c * .3)} if (k === 'shield') this.shield += 4;
    this.say('power', {p: k}); return true;
  }
  canFire(i) {return this.on === 'play' && i < this.have && this.cd[i] <= 0 && this.jam[i] <= 0}
  fire(i, dx, dy) {   // dx, dy: the way the stone flies, dy < 0 is up
    if (!this.canFire(i)) return false;
    const n = Math.hypot(dx, dy) || 1, a0 = Math.atan2(dy / n, dx / n), sp = 660; this.shotN++;
    for (const o of this.triple > 0 || this.boon.third && this.shotN % 3 === 0 ? [-.15, 0, .15] : [0]) this.shots.push({id: ++this.id, el: i, x: this.xs(i), y: this.slingY, vx: Math.cos(a0 + o) * sp, vy: Math.sin(a0 + o) * sp, r: 13, hits: [], pow: 1, side: o !== 0, bank: 0, t: 0});
    this.cd[i] = slingCd(this.sl[i]) * (this.boon.quick ? .75 : 1) * (this.boost > 0 || this.fever > 0 ? .42 : 1); this.cdMax = this.cdMax || []; this.cdMax[i] = this.cd[i]; this.say('fire', {i, x: this.xs(i), y: this.slingY}); return true;
  }
  fill(n) {if (!this.skill) this.charge = Math.min(100, this.charge + n * (this.hero >= 6 ? 1.25 : 1) * (this.boon.ready ? 1.6 : 1) * (this.hp < this.maxHp * .25 ? 2 : 1))}
  useSkill() {
    if (this.on !== 'play' || this.hold || this.charge < 100 || this.skill || !this.mon.length) return false;
    this.charge = 0; const kind = HERO[look(this.hero)].k, dmg = heroDmg(this.hero), near = this.mon.filter(m => m.y > -20).sort((a, b) => b.y - a.y);
    const n = kind === 'claw' ? 3 : kind === 'dash' ? 4 + Math.floor(this.hero / 2) : 99, tg = near.slice(0, n), list = kind === 'fly' ? tg.slice().sort((a, b) => a.x - b.x) : tg;
    const hits = list.map((m, i) => ({m, at: kind === 'fly' ? .75 + (m.x + 60) / 520 * 1.1 : kind === 'claw' ? .7 + i * .13 : kind === 'dash' ? .7 + i * .14 : .95, d: dmg * (m.boss ? 2.1 : 1)}));
    this.skill = {kind, t: 0, hits, dur: kind === 'fly' ? 2 : kind === 'dash' ? .85 + hits.length * .14 : 1.5}; this.say('skill', {kind, hits}); return true;
  }
  addCombo() {
    this.combo++; this.best = Math.max(this.best, this.combo); if (this.fever <= 0 && ++this.feverN >= this.feverAt) {this.fever = this.hero >= 10 ? 9 : 6; this.feverN = 0; this.cd = [0, 0, 0, 0]; this.jam = [0, 0, 0, 0]; this.say('fever')}
    if (this.combo % 5 === 0) this.say('combo', {n: this.combo});
  }
  get feverAt() {return this.boon.fever ? 9 : 14}
  miss() {if (this.combo >= 5) this.say('lost', {n: this.combo}); this.combo = 0; if (this.fever <= 0) this.feverN = Math.floor(this.feverN * .5)}
  hurt(m, d, o = {}) {
    if (m.dead) return; m.flash = .13; m.calm = 0;
    if (m.arm > 0) {const a = Math.min(m.arm, d); m.arm -= a; d -= a; this.say('armor', {x: m.x, y: m.y, broke: m.arm <= 0, m}); if (d <= .01) return}
    if (o.src === 'dani') this.dealt += Math.min(d, m.hp); m.hp -= d; this.say('hurt', Object.assign({m, d, x: m.x, y: m.y}, o)); if (m.k === 'mimic' && !m.boss) {const c = Math.round(2 + this.lv * .06); this.coins += c; this.say('spill', {x: m.x, y: m.y, c})} if (m.hp <= 0) this.kill(m, o);
  }
  kill(m, o) {
    m.dead = true; this.mon = this.mon.filter(a => a !== m); this.kills++; if (m.k === 'mimic') this.chests++;
    const c = Math.round((m.boss ? 60 + this.lv * 5 : m.mini ? 1 : (m.k === 'mimic' ? 14 : m.need || m.k === 'golem' ? 6 : 3) * (m.crown ? 3 : 1) * (1 + this.lv * .024)) * (this.boon.rich ? 2 : 1)), s = (m.boss ? 1000 : m.need || m.crown ? 150 : m.mini ? 25 : 60) * (1 + Math.min(this.combo, 40) * .05);
    this.coins += c; this.score += Math.round(s); this.fill(3); this.say('kill', {m, x: m.x, y: m.y, c, s: Math.round(s), src: o.src});
    if (m.boss) {this.boss = this.boss.filter(b => b !== m); this.say('bossdead', {m}); if (!this.boss.length) for (const q of this.mon.slice()) this.hurt(q, 1e6, {src: 'bomb'}); return}
    if (m.crown) {const g = ['triple', 'boost', 'shield', 'heal', 'coins', 'charge']; this.items.push({id: ++this.id, g: g[Math.floor(this.R() * g.length)], x: m.x, y: m.y, t: 0}); this.say('drop', {x: m.x, y: m.y})}
    if (m.k === 'boomer' && m.y > -20) {this.say('blast', {x: m.x, y: m.y, r: m.mini ? 70 : 105}); const d = (m.mini ? 30 : 70) * grow(this.lv); for (const q of this.mon.slice()) if (Math.hypot(q.x - m.x, q.y - m.y) < (m.mini ? 70 : 105) + q.r * .5) this.hurt(q, d, {src: 'bomb'})}
    if (!m.mini && m.y > 0) {
      if (m.k === 'purple') {this.add('red', m.x, m.y, {mini: 1, vx: -90}); this.add('blue', m.x, m.y, {mini: 1, vx: 90})}
      if (m.k === 'blue' && this.lv >= 12) {this.add('blue', m.x, m.y, {mini: 1, vx: -90}); this.add('blue', m.x, m.y, {mini: 1, vx: 90})}
    }
  }
  near(m, r, n) {return this.mon.filter(q => q !== m && q.y > -30 && Math.hypot(q.x - m.x, q.y - m.y) < r + q.r * .6).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y)).slice(0, n || 99)}
  strike(s, m) {   // a stone meets a monster
    const l = this.sl[s.el], shatter = s.el === 3 && (m.slow > 0 || m.frz > 0) && !m.boss, wild = s.el === 2 && m.burn > 0 && !m.boss, right = this.fever > 0 || m.any || shatter || wild || (m.need ? m.need.includes(s.el) : m.el === s.el), crit = right && this.R() < (.08 + Math.min(this.hero, 10) * .012) * (this.boon.lucky ? 4 : 1);
    let d = slingDmg(l) * s.pow * (this.boost > 0 ? 2 : 1) * (crit ? 1.8 : 1) * (this.boon.heavy ? 1.3 : 1) * (1 + this.aid); const ll = Math.min(l, 15);
    if (s.el === 1) for (const q of [m, ...this.near(m, 44)]) {q.slow = Math.max(q.slow, (1.8 + ll * .15) * (right ? 1 : .7)); if (right && l >= 5 && !q.boss && this.R() < .35 + ll * .03) {q.frz = Math.max(q.frz, 1.1); this.say('freeze', {m: q})}}
    if (s.el === 0) m.burn = Math.max(m.burn, right ? 3 : 2);
    if (right) {
      if (!s.side) {this.hitN++; this.addCombo()} this.fill(s.side ? 1.2 : 4.5); let done = false;
      if (m.need && this.fever <= 0 && m.need.includes(s.el)) {m.need = m.need.filter(e => e !== s.el); if (!m.need.length) {m.need = MON[m.k].need.slice(); d *= 1.7; done = true} m.el = m.need[0]}
      this.say('hit', {x: s.x, y: s.y, el: s.el, m, crit, done, bank: s.bank}); if (s.bank) {d *= 1.25; this.score += 20}
      if (shatter) {d *= 1.6; m.slow = m.frz = 0; this.say('react', {k2: 'shatter', x: m.x, y: m.y, m}); for (const q of this.near(m, 62)) this.hurt(q, d * .35, {src: 'burst', el: 1})}
      if (wild) {m.burn = 0; this.say('react', {k2: 'wild', x: m.x, y: m.y, m}); d *= 1.25; for (const q of this.near(m, 95)) {q.burn = 3; this.hurt(q, d * .5, {src: 'burst', el: 0})}}
      if (s.el === 0) for (const q of this.near(m, 48 + ll * 4)) this.hurt(q, d * .4, {src: 'burst', el: 0});
      if (this.boon.splash) for (const q of this.near(m, 70)) this.hurt(q, d * .3, {src: 'burst', el: s.el});
      if (s.el === 3) {let a = m; for (const q of this.near(m, 150, chainN(l))) {this.say('chain', {x: a.x, y: a.y, x2: q.x, y2: q.y}); this.hurt(q, d * .45, {src: 'chain', el: 3}); a = q}}
      if (m.k === 'orange' && !m.boss) m.tx = Math.max(60, Math.min(340, m.x + (m.x > 200 ? -1 : 1) * (70 + this.R() * 50)));
      if (m.boss && ++m.stag >= 6) {m.stag = 0; m.kb = 46; m.stun = .7; this.say('stagger', {m})} else if (!m.boss) m.kb = Math.max(m.kb, 7);
      this.hurt(m, d, {src: 'shot', el: s.el, crit, right: true});
    } else {d *= m.boss ? .12 : .2; this.miss(); this.say('resist', {x: s.x, y: s.y, m}); this.hurt(m, d, {src: 'shot', el: s.el, weak: true})}
    s.hits.push(m.id); if (s.el === 2 && right) {s.pow *= .6 + ll * .025; return false} return true;
  }
  wall(d, x, why) {
    if (this.on !== 'play' || this.type === 'treasure') return;
    if (this.shield > 0) {this.shield--; this.say('block', {x}); return}
    d *= (1 + Math.min(1, this.lv * .02) + Math.max(0, this.lv - 50) * (this.endless ? .03 : .0105)) * (this.hero >= 5 ? .85 : 1); this.hp = Math.max(0, this.hp - d); this.miss(); this.say('wall', {x, d, why}); if (this.hp <= 0) {this.on = 'lose'; this.say('lose')}
  }
  revive() {this.on = 'play'; this.hp = this.maxHp * .6; this.bolts = []; this.shield = 2; for (const m of this.mon) {m.kb = 260; m.stun = 1.5} this.say('revive')}
  shootAt(m, n = 1) {for (let i = 0; i < n; i++) this.bolts.push({id: ++this.id, k: m.k, x: m.x, y: m.y + m.h * .2, vx: n > 1 ? (i - (n - 1) / 2) * 42 : 0, vy: 118 + Math.min(this.lv, 60), r: 14, d: m.boss ? 9 : 6, t: 0}); this.say('spit', {m})}
  hidden(m) {return m.k === 'ghost' && !m.boss && m.frz <= 0 && Math.sin(m.t * 1.7 + m.ph) > .45}
  win() {const f = this.hp / this.maxHp; this.on = 'win'; this.stars = this.type === 'treasure' ? (this.chests >= 9 ? 3 : this.chests >= 5 ? 2 : 1) : f >= .8 ? 3 : f >= .45 ? 2 : 1; this.say('win')}
  daniFight(dt) {   // between his skills Dani fights on his own; his hits count for every colour
    if (this.hero >= 7 && this.hp > 0) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * .004 * dt);
    if (!this.skill && (this.dt -= dt * (this.boon.dani ? 2 : 1)) < 0) {
      const tg = this.mon.filter(m => m.y > 30 && !this.hidden(m)).sort((a, b) => b.y - a.y).slice(0, heroHits(this.hero)); if (!tg.length) this.dt = .3;
      else {this.dt = heroEvery(this.hero); tg.forEach((m, i) => this.darts.push({x: 200 + (i % 2 ? 16 : -16) * Math.ceil(i / 2), y: this.wallY + 22, m, t: -i * .09, i})); this.say('dani', {n: tg.length})}
    }
    for (const q of this.darts) {
      if ((q.t += dt) < 0) continue; if (q.m.dead) {const n = this.mon.filter(m => m.y > 0).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0]; if (!n) {q.out = true; continue} q.m = n}
      const dx = q.m.x - q.x, dy = q.m.y - q.y, n = Math.hypot(dx, dy), v = 520 * dt; q.a = Math.atan2(dy, dx); if (n < v + q.m.r * .7) {q.out = true; const d = heroAtk(this.hero) * (q.m.boss ? .8 : 1); this.say('dart', {x: q.x, y: q.y, m: q.m}); if (this.hero >= 9) for (const z of this.near(q.m, 46)) this.hurt(z, d * .5, {src: 'dani'}); this.hurt(q.m, d, {src: 'dani'})} else {q.x += dx / n * v; q.y += dy / n * v}
    }
    this.darts = this.darts.filter(q => !q.out);
  }
  step(dt) {
    if (this.hold) return; this.t += dt; if (this.on !== 'play') return; this.wt += dt; const T = this.type;
    for (const k of ['fever', 'triple', 'boost']) if (this[k] > 0) this[k] = Math.max(0, this[k] - dt);
    for (let i = 0; i < 4; i++) {if (this.jam[i] > 0) this.jam[i] -= dt; else if (this.cd[i] > 0) {this.cd[i] -= dt; if (this.cd[i] <= 0) this.say('ready', {i})}}
    while (this.queue.length && this.queue[0].t <= this.wt) {const q = this.queue.shift(); this.add(q.k, q.x, -50, q)} if (this.queue.length) this.queue.sort((a, b) => a.t - b.t);
    if (T === 'treasure' && this.left > 1.5 && (this.kt -= dt) < 0) {this.kt = 1.15; const s = this.R() < .5 ? 1 : -1, m = this.add('mimic', s > 0 ? -40 : 440, 90 + this.R() * (this.wallY - 260)); m.run = s * (70 + this.R() * 70); m.hp = m.max = m.max * .62}
    if (T === 'rescue' && (this.kt -= dt) < 0 && this.kits.length < 2) {this.kt = 5.2; const s = this.R() < .5 ? 1 : -1; this.kits.push({id: ++this.id, x: s > 0 ? -34 : 434, v: s * (34 + this.R() * 22), y: 100 + this.R() * this.wallY * .42, t: this.R() * 6, r: 30})}
    if (this.left > 0 && (this.left -= dt) <= 0) {this.left = 0; for (const m of this.mon.slice()) T === 'treasure' ? (m.dead = true) : this.hurt(m, 1e6, {src: 'bomb'}); this.mon = this.mon.filter(m => !m.dead); this.queue = []; this.win(); return}
    const K = this.skill; if (K) {K.t += dt; for (const h of K.hits) if (!h.done && K.t >= h.at) {h.done = true; if (!h.m.dead) {if (K.kind === 'ride') h.m.kb = 90; if (K.kind === 'nova') h.m.frz = Math.max(h.m.frz, h.m.boss ? .6 : 2); this.say('skillhit', {m: h.m, x: h.m.x, y: h.m.y, kind: K.kind}); this.hurt(h.m, h.d, {src: 'skill'})}} if (K.t > K.dur) this.skill = null}
    this.daniFight(dt); for (const m of this.mon.slice()) if (!m.dead) this.move(m, dt);
    for (let i = 0; i < this.mon.length; i++) for (let j = i + 1; j < this.mon.length; j++) {   // they make room for each other, so every one can be seen and hit
      const a = this.mon[i], b = this.mon[j]; if (a.boss || b.boss || a.run || b.run || a.frz > 0 || b.frz > 0) continue; const dx = b.x - a.x, dy = b.y - a.y, w = (a.r + b.r) * 1.15; if (Math.abs(dx) > w || Math.abs(dy) > w) continue;
      const p = (dx >= 0 ? 1 : -1) * (1 - Math.abs(dx) / w) * 58 * dt; for (const [m, v] of [[a, -p], [b, p]]) {m.bx = Math.max(44, Math.min(356, m.bx + v)); m.tx = Math.max(44, Math.min(356, m.tx + v)); if (!['blue', 'ghost', 'mimic', 'yellow', 'orange'].includes(m.k)) m.x = Math.max(44, Math.min(356, m.x + v))}
    }
    for (const q of this.kits) {q.t += dt; q.x += q.v * dt; q.y += Math.sin(q.t * 1.6) * 14 * dt; if (q.x < -40 || q.x > 440) q.out = true}
    for (const q of this.items) {q.t += dt; q.y += 34 * dt; q.x += Math.sin(q.t * 2.4) * 26 * dt; if (q.y > this.wallY) q.out = true}
    const wx = this.windX;
    for (const s of this.shots) {
      s.t += dt; s.vx += wx * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 12 || s.x > 388) {s.x = s.x < 12 ? 12 : 388; s.vx *= -1; if (++s.bank > 2) s.out = true; else this.say('bounce', {x: s.x, y: s.y})}
      if (s.y < -40) {s.out = true; if (!s.hits.length && !s.side) this.miss()} const on = (o, r) => !s.out && !o.out && Math.hypot(o.x - s.x, o.y - s.y) < r + s.r;
      for (const b of this.bolts) if (on(b, b.r + 5)) {b.out = true; s.hits.push(b.id); this.score += 30; this.fill(3); this.say('pop', {x: b.x, y: b.y, el: s.el}); if (s.el !== 2) s.out = true}
      for (const q of this.items) if (on(q, 24)) {q.out = true; s.hits.push(q.id); this.gift(q); if (s.el !== 2) s.out = true}
      for (const q of this.kits) if (on(q, q.r)) {q.out = true; s.hits.push(q.id); this.saved++; this.hp = Math.min(this.maxHp, this.hp + this.maxHp * .06); this.fill(10); this.score += 200; this.coins += Math.round(4 + this.lv * .1); this.say('saved', {x: q.x, y: q.y, n: this.saved}); if (s.el !== 2) s.out = true}
      if (!s.out) for (const m of this.mon) if (!s.hits.includes(m.id) && m.y > -30 && !this.hidden(m) && Math.hypot(m.x - s.x, m.y - s.y) < m.r + s.r * .8) {if (this.strike(s, m)) {s.out = true; break}}
    }
    this.shots = this.shots.filter(s => !s.out); this.items = this.items.filter(q => !q.out); this.kits = this.kits.filter(q => !q.out);
    for (const b of this.bolts) {b.t += dt; b.x = Math.max(16, Math.min(384, b.x + b.vx * dt)); b.y += b.vy * dt; if (b.y > this.wallY) {b.out = true; this.wall(b.d, b.x, 'bolt')}} this.bolts = this.bolts.filter(b => !b.out);
    if (this.on !== 'play' || T === 'treasure') return;
    if (T === 'rescue' && this.saved >= this.goal) {for (const m of this.mon.slice()) this.hurt(m, 1e6, {src: 'bomb'}); this.win(); return}
    const clear = !this.mon.length && !this.queue.length; if (clear && this.wave >= this.waves) {this.win(); return}
    if (this.wave < this.waves && !this.boss.length && (clear ? (this.rest = (this.rest || 0) + dt) > .7 : !this.queue.length && this.wt > this.lastT())) {this.rest = 0; this.nextWave()}
  }
  gift(q) {const g = q.g; if (g === 'triple' || g === 'boost') this[g] = Math.max(this[g], 7); if (g === 'shield') this.shield += 2; if (g === 'heal') this.hp = Math.min(this.maxHp, this.hp + this.maxHp * .22); if (g === 'coins') this.coins += Math.round(25 + this.lv); if (g === 'charge') this.charge = 100; this.say('gift', {g, x: q.x, y: q.y})}
  lastT() {return 24 + Math.min(this.wave, 4) * 2}
  move(m, dt) {
    m.t += dt; if (m.flash > 0) m.flash -= dt; m.calm += dt;
    if (m.burn > 0) {m.burn -= dt; m.hp -= m.max * (m.boss ? .003 : .05) * dt; if (m.hp <= 0) return this.kill(m, {src: 'burn'})}
    if (m.run) {m.x += m.run * dt; m.y += Math.sin(m.t * 5) * 24 * dt; if (m.x < -60 || m.x > 460) {m.dead = true; this.mon = this.mon.filter(a => a !== m)} return}
    if (m.kb > 0) {const k = Math.min(m.kb, dt * (m.kb * 7 + 30)); m.kb -= k; m.y = Math.max(m.boss ? 60 : -45, m.y - k)}
    if (m.vx) {m.bx = Math.max(40, Math.min(360, m.bx + m.vx * dt)); m.x = m.bx; m.vx *= Math.pow(.04, dt); if (Math.abs(m.vx) < 5) m.vx = 0}
    if (m.frz > 0) {m.frz -= dt; return} if (m.stun > 0) {m.stun -= dt; return}
    if (m.slow > 0) {m.slow -= dt; dt *= .5} if (this.boon.cold) dt *= .82; if (m.boss) return this.moveBoss(m, dt);
    m.y += m.spd * dt * (m.y < 40 ? 1.9 : 1);
    if (m.k === 'blue' || m.k === 'ghost') m.x = Math.max(34, Math.min(366, m.bx + Math.sin(m.t * 1.15 + m.ph) * (m.mini ? 22 : 46)));
    else if (m.k === 'yellow') {if ((m.zz = (m.zz || .8) - dt) < 0) {m.zz = .7 + this.R() * .7; m.tx = Math.max(40, Math.min(360, m.x + (this.R() < .5 ? -1 : 1) * (60 + this.R() * 90)))} m.x += (m.tx - m.x) * Math.min(1, dt * 3.4)}
    else if (m.k === 'orange') m.x += (m.tx - m.x) * Math.min(1, dt * 5);
    else if (m.k === 'mimic') m.x = Math.max(40, Math.min(360, m.bx + Math.sin(m.t * 2.2) * 60));
    if (m.k === 'green' && m.calm > 3 && m.hp < m.max) m.hp = Math.min(m.max, m.hp + m.max * .05 * dt);
    if (m.k === 'golem' && m.calm > 3.5 && m.armMax && m.arm < m.armMax) {if (m.arm <= 0) this.say('regrow', {m}); m.arm = Math.min(m.armMax, Math.max(1, m.arm) + m.armMax * .22 * dt)}
    if (m.k === 'chameleon' && (m.sw -= dt) < 0) {m.sw = 3.4; m.el = (m.el + 1 + Math.floor(this.R() * 3)) % 4; this.say('turn', {m})}
    if (!m.mini && m.y > 60 && m.y < this.wallY * .7 && (m.atk -= dt) < 0) {
      m.atk = 4.6 + this.R() * 3.5 - Math.min(1.6, this.lv * .035);
      if (m.k === 'red' && this.lv >= 3 || ['orange', 'purple', 'cyan'].includes(m.k) || m.k === 'green' && this.lv >= 14) this.shootAt(m);
      if (m.k === 'lime') {const i = Math.floor(this.R() * this.have); if (this.jam[i] <= 0) {this.jam[i] = 2.4; this.say('jam', {i, x: m.x, y: m.y, m})}}
      if (m.k === 'shaman') {const l = this.near(m, 170).filter(q => q.hp < q.max * .95 && !q.boss); m.atk = 2.6; if (l.length) {for (const q of l) q.hp = Math.min(q.max, q.hp + q.max * .3); this.say('heal', {m, l})}}
    }
    if (m.y > this.wallY - 26) {m.dead = true; this.mon = this.mon.filter(a => a !== m); this.say('slam', {m, x: m.x, y: m.y}); this.wall(MON[m.k].hit * (m.mini ? .45 : m.crown ? 1.6 : 1), m.x, 'slam')}
  }
  moveBoss(m, dt) {
    if (m.y < m.home) m.y += (m.home - m.y + 20) * dt * 1.6;
    const rage = m.hp < m.max * .35; if (rage && !m.rage) {m.rage = true; this.say('rage', {m})}
    m.home += (rage ? 11 : 7.5) * dt * (1 + Math.min(this.lv, 60) * .008); const amp = m.duo ? 62 : 105; m.x = (m.duo ? 110 + 180 * m.side : 200) + Math.sin(m.t * (m.k === 'yellow' || m.k === 'ghost' ? 1.5 : .75) + m.side * 2) * amp;
    if ((m.sw -= dt) < 0) {m.sw = (rage ? 6.5 : 8.5) * (m.k === 'chameleon' ? .62 : 1); const p = m.pool.filter(e => e !== m.el); m.el = p[Math.floor(this.R() * p.length)]; m.stag = 0; this.say('switch', {m, el: m.el})}
    if ((m.atk -= dt) < 0) {
      m.atk = (rage ? 2.7 : 3.9) * (m.duo ? 1.5 : 1); const r = this.R(), few = this.mon.length < 6, sp = {boomer: 'boomer', ghost: 'ghost', shaman: 'shaman', mimic: 'mimic'}[m.k];
      if (r < .45 || !few) this.shootAt(m, this.lv < 10 ? 2 : 3);
      else if (r < .85 || !['lime', 'golem'].includes(m.k)) {for (const s of [-1, 1]) this.add(sp && s < 0 ? sp : EL[m.pool[s < 0 ? 0 : m.pool.length - 1]], m.x, m.y + 20, {mini: 1, vx: s * 130}); this.say('summon', {m})}
      else {const i = Math.floor(this.R() * 4); this.jam[i] = 2.4; this.say('jam', {i, x: m.x, y: m.y, m})}
    }
    if (m.y > this.wallY - 90) {this.say('slam', {m, x: m.x, y: m.y, boss: 1}); this.wall(34, m.x, 'slam'); m.home = this.H * .24; m.kb = m.y - m.home}
  }
}
if (typeof module !== 'undefined') module.exports = {Battle, W, slingsAt};
