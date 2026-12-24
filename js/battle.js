// The rules of a battle, without any drawing: the screen and the test players both use it.
if (typeof require !== 'undefined' && typeof MON === 'undefined') Object.assign(globalThis, require('./data.js'));
const W = 400;
const rngOf = s => () => {s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296};
const grow = L => Math.pow(1.0255, L - 1);
const slingsAt = L => Math.min(4, L);   // level 1 has one slingshot, level 4 has all

function planWave(L, w, waves, R) {
  const world = Math.min(4, Math.floor((L - 1) / 10)), wd = WORLDS[world], out = [], n = Math.round((L < 3 ? 3 : 4.2) + L * .11 + w * .9), have = slingsAt(L);
  let t = .4; const gap = Math.max(1.12, 2.5 - L * .032 - w * .06);
  const mix = wd.mix.slice(0, have), sum = mix.reduce((a, b) => a + b, 0);
  const prim = () => {let r = R() * sum; for (let i = 0; i < have; i++) if ((r -= mix[i]) < 0) return EL[i]; return EL[0]};
  const hybC = L < 7 ? 0 : Math.min(.42, .12 + (L - 7) * .009 + w * .03);
  const arm = L < 12 ? 0 : Math.min(.4, (L - 10) * .012);
  const X = () => 58 + R() * 284;
  for (let i = 0; i < n;) {
    const f = R(), put = (k, x, dt = 0) => {out.push({t: t + dt, k, x, arm: !MON[k].fly && R() < arm}); i++};
    if (R() < hybC) {put(wd.hyb[Math.floor(R() * wd.hyb.length)], 80 + R() * 240); t += gap * 1.25; i++}
    else if (f < .16 && L > 2 && n - i > 2) {const k = prim(), s = R() < .5; for (let j = 0; j < 3; j++) put(k, 90 + 110 * (s ? j : 2 - j), j * .35); t += gap * 1.9}   // a row in one colour
    else if (f < .36 && L > 1 && n - i > 1) {const a = prim(), x = 70 + R() * 70; put(a, x); put(prim(), 400 - x); t += gap * 1.5}
    else {put(prim(), X()); t += gap}
  }
  return out;
}

class Battle {
  constructor(o) {   // o: level, slings [4 levels], hero, H, endless
    Object.assign(this, {L: o.level, sl: o.slings, hero: o.hero, H: o.H, endless: !!o.endless, t: 0, on: 'play', mon: [], shots: [], bolts: [], ev: [], id: 0});
    this.R = rngOf(o.seed ?? this.L * 7919 + 13); this.wallY = Math.round(this.H * .79); this.slingY = this.H - 100;
    this.maxHp = heroHp(this.hero); this.hp = this.maxHp;
    this.cd = [0, 0, 0, 0]; this.jam = [0, 0, 0, 0]; this.combo = 0; this.best = 0; this.fever = 0; this.feverN = 0; this.charge = 0; this.score = 0; this.coins = 0; this.kills = 0; this.shotN = 0; this.hitN = 0;
    this.triple = 0; this.boost = 0; this.shield = 0; this.skill = null; this.wave = 0; this.boss = [];
    this.bossKeys = this.endless ? null : BOSS[this.L]; this.waves = this.endless ? 9999 : this.L < 3 ? 2 : this.L < 12 ? 3 : 4;
    this.have = this.endless ? 4 : slingsAt(this.L);
    this.plans = this.endless ? [] : Array.from({length: this.waves}, (_, i) => this.bossKeys && i === this.waves - 1 ? [] : planWave(this.L, Math.min(i, 4), this.waves, rngOf((o.seed ?? this.L * 7919 + 13) * 31 + i)));   // known beforehand, for the level card
    this.nextWave();
  }
  get lv() {return this.endless ? 6 + this.wave * 1.6 : this.L}
  xs(i) {return 56 + 96 * i}
  say(k, o) {this.ev.push(Object.assign({k}, o))}
  nextWave() {
    this.wave++; this.wt = 0; this.queue = [];
    const last = this.endless ? this.wave % 5 === 0 : this.wave === this.waves;
    if (last && (this.bossKeys || this.endless)) {
      const ks = this.bossKeys || [ORDER[Math.floor(this.R() * 8)]];
      ks.forEach((k, i) => this.addBoss(k, i, ks.length)); this.say('boss', {keys: ks});
    } else {this.queue = this.plans[this.wave - 1] || planWave(Math.min(60, Math.round(this.lv)), Math.min(this.wave - 1, 4), this.waves, this.R); this.say('wave', {n: this.wave, of: this.endless ? 0 : this.waves, last})}
  }
  add(k, x, y = -50, o = {}) {
    const d = MON[k], g = grow(this.lv), mini = o.mini ? .62 : 1, hp = d.hp * g * (o.mini ? .4 : 1);
    const m = {id: ++this.id, k, x, bx: x, y, hp, max: hp, r: d.r * mini, h: d.h * mini, mini: !!o.mini, need: d.need.length > 1 ? d.need.slice() : null, el: d.need[0],
      spd: d.spd * (1 + Math.min(.32, this.lv * .0085)) * (o.mini ? 1.25 : 1), ph: this.R() * 6.28, t: 0, slow: 0, frz: 0, stun: 0, flash: 0, atk: 2.2 + this.R() * 2.5, tx: x, tier: this.lv < 11 ? 0 : 1, vx: o.vx || 0, kb: 0, calm: 0};
    m.arm = o.arm ? 34 * g : k === 'cyan' && !o.mini ? 36 * g : 0; if (m.arm) {m.armMax = m.arm; m.tier = 2}
    this.mon.push(m); return m;
  }
  addBoss(k, i, n) {
    const m = this.add(k, n > 1 ? 110 + 180 * i : 200, -110); const duo = n > 1 ? .33 : 1;
    m.boss = true; m.max = m.hp = (430 + 15 * Math.min(this.lv, 60)) * grow(this.lv) * duo * (this.L === 5 && !this.endless ? .8 : 1); m.r = n > 1 ? 52 : 64; m.h = (n > 1 ? 150 : 190) * (k === 'yellow' ? .8 : 1); m.arm = 0; m.tier = 2; m.need = null;
    m.pool = k === 'purple' || k === 'orange' || k === 'cyan' || k === 'lime' ? MON[k].need.slice() : [MON[k].need[0], (MON[k].need[0] + 1) % 4]; if (this.lv >= 40) m.pool = [0, 1, 2, 3];
    m.el = m.pool[0]; m.sw = 9; m.atk = 3.2; m.home = this.H * .24; m.side = i; m.duo = n > 1; m.stag = 0; this.boss.push(m); return m;
  }
  power(k) {
    if (this.on !== 'play') return false;
    if (k === 'bomb') {this.say('bomb'); const d = 95 * grow(this.lv); for (const m of this.mon.slice()) this.hurt(m, m.boss ? d * 1.3 : d, {src: 'bomb'}); this.bolts.length = 0}
    if (k === 'triple') this.triple = 10; if (k === 'boost') {this.boost = 10; this.cd = this.cd.map(c => c * .3)} if (k === 'shield') this.shield = 4;
    this.say('power', {p: k}); return true;
  }
  canFire(i) {return this.on === 'play' && i < this.have && this.cd[i] <= 0 && this.jam[i] <= 0}
  fire(i, dx, dy) {   // dx, dy: the way the stone flies, dy < 0 is up
    if (!this.canFire(i)) return false;
    const n = Math.hypot(dx, dy) || 1, a0 = Math.atan2(dy / n, dx / n), sp = 660;
    for (const o of this.triple > 0 ? [-.15, 0, .15] : [0]) this.shots.push({id: ++this.id, el: i, x: this.xs(i), y: this.slingY, vx: Math.cos(a0 + o) * sp, vy: Math.sin(a0 + o) * sp, r: 13, hits: [], pow: 1, side: o !== 0, bank: 0, t: 0});
    this.cd[i] = slingCd(this.sl[i]) * (this.boost > 0 || this.fever > 0 ? .42 : 1); this.cdMax = this.cdMax || []; this.cdMax[i] = this.cd[i]; this.shotN++;
    this.say('fire', {i, x: this.xs(i), y: this.slingY}); return true;
  }
  useSkill() {
    if (this.on !== 'play' || this.charge < 100 || this.skill || !this.mon.length) return false;
    this.charge = 0; const kind = HERO[this.hero].k, dmg = heroDmg(this.hero), near = this.mon.filter(m => m.y > -20).sort((a, b) => b.y - a.y);
    const n = kind === 'claw' ? 3 : kind === 'dash' ? 4 + Math.floor(this.hero / 2) : 99, tg = near.slice(0, n);
    const list = kind === 'fly' ? tg.slice().sort((a, b) => a.x - b.x) : tg;
    const hits = list.map((m, i) => ({m, at: kind === 'fly' ? .75 + (m.x + 60) / 520 * 1.1 : kind === 'claw' ? .7 + i * .13 : kind === 'dash' ? .7 + i * .14 : .95, d: dmg * (m.boss ? 2.1 : 1)}));
    this.skill = {kind, t: 0, hits, dur: kind === 'fly' ? 2 : kind === 'dash' ? .85 + hits.length * .14 : 1.5}; this.say('skill', {kind, hits}); return true;
  }
  addCombo() {
    this.combo++; this.best = Math.max(this.best, this.combo); if (this.fever <= 0 && ++this.feverN >= 14) {this.fever = 6; this.feverN = 0; this.cd = [0, 0, 0, 0]; this.jam = [0, 0, 0, 0]; this.say('fever')}
    if (this.combo % 5 === 0) this.say('combo', {n: this.combo});
  }
  miss() {if (this.combo >= 5) this.say('lost', {n: this.combo}); this.combo = 0; if (this.fever <= 0) this.feverN = Math.floor(this.feverN * .5)}
  hurt(m, d, o = {}) {
    if (m.dead) return; m.flash = .13; m.calm = 0;
    if (m.arm > 0) {const a = Math.min(m.arm, d); m.arm -= a; d -= a; this.say('armor', {x: m.x, y: m.y, broke: m.arm <= 0, m}); if (d <= .01) return}
    m.hp -= d; this.say('hurt', Object.assign({m, d, x: m.x, y: m.y}, o)); if (m.hp <= 0) this.kill(m, o);
  }
  kill(m, o) {
    m.dead = true; this.mon = this.mon.filter(a => a !== m); this.kills++;
    const c = m.boss ? 60 + this.lv * 5 : m.mini ? 1 : Math.round((m.need ? 6 : 3) * (1 + this.lv * .03)), s = (m.boss ? 1000 : m.need ? 150 : m.mini ? 25 : 60) * (1 + Math.min(this.combo, 40) * .05);
    this.coins += c; this.score += Math.round(s); this.charge = Math.min(100, this.charge + 3); this.say('kill', {m, x: m.x, y: m.y, c, s: Math.round(s), src: o.src});
    if (m.boss) {this.boss = this.boss.filter(b => b !== m); this.say('bossdead', {m}); if (!this.boss.length) for (const q of this.mon.slice()) this.hurt(q, 1e6, {src: 'bomb'})}
    else if (!m.mini && m.y > 0) {
      if (m.k === 'purple') {this.add('red', m.x, m.y, {mini: 1, vx: -90}); this.add('blue', m.x, m.y, {mini: 1, vx: 90})}
      if (m.k === 'blue' && this.lv >= 12) {this.add('blue', m.x, m.y, {mini: 1, vx: -90}); this.add('blue', m.x, m.y, {mini: 1, vx: 90})}
    }
  }
  strike(s, m) {   // a stone meets a monster
    const l = this.sl[s.el], right = this.fever > 0 || (m.need ? m.need.includes(s.el) : m.el === s.el), crit = right && this.R() < .08 + this.hero * .012;
    let d = slingDmg(l) * s.pow * (this.boost > 0 ? 2 : 1) * (crit ? 1.8 : 1);
    if (right) {
      if (!s.side) {this.hitN++; this.addCombo()} this.charge = Math.min(100, this.charge + (s.side ? 1.2 : 4.5) * (1 + this.hero * .03) * (this.skill ? 0 : 1));
      let done = false;
      if (m.need && this.fever <= 0) {m.need = m.need.filter(e => e !== s.el); if (!m.need.length) {m.need = MON[m.k].need.slice(); d *= 1.7; done = true} m.el = m.need[0]}
      this.say('hit', {x: s.x, y: s.y, el: s.el, m, crit, done, bank: s.bank});
      if (s.bank) {d *= 1.25; this.score += 20}
      const near = (r, n) => this.mon.filter(q => q !== m && q.y > -30 && Math.hypot(q.x - m.x, q.y - m.y) < r + q.r * .6).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y)).slice(0, n || 99);
      if (s.el === 0) for (const q of near(48 + l * 4)) this.hurt(q, d * .4, {src: 'burst', el: 0});
      if (s.el === 1) for (const q of [m, ...near(44)]) {q.slow = Math.max(q.slow, 1.8 + l * .15); if (l >= 5 && !q.boss && this.R() < .35 + l * .03) {q.frz = Math.max(q.frz, 1.1); this.say('freeze', {m: q})}}
      if (s.el === 3) {let a = m; for (const q of near(150, chainN(l))) {this.say('chain', {x: a.x, y: a.y, x2: q.x, y2: q.y}); this.hurt(q, d * .45, {src: 'chain', el: 3}); a = q}}
      if (m.k === 'orange' && !m.boss) {m.tx = Math.max(60, Math.min(340, m.x + (m.x > 200 ? -1 : 1) * (70 + this.R() * 50)))}
      if (m.boss && ++m.stag >= 6) {m.stag = 0; m.kb = 46; m.stun = .7; this.say('stagger', {m})}
      else if (!m.boss) m.kb = Math.max(m.kb, 7);
      this.hurt(m, d, {src: 'shot', el: s.el, crit, right: true});
    } else {d *= m.boss ? .12 : .2; this.miss(); this.say('resist', {x: s.x, y: s.y, m}); this.hurt(m, d, {src: 'shot', el: s.el, weak: true})}
    s.hits.push(m.id); if (s.el === 2 && right) {s.pow *= .6 + l * .03; return false} return true;
  }
  wall(d, x, why) {
    if (this.on !== 'play') return;
    if (this.shield > 0) {this.shield--; this.say('block', {x}); return}
    d *= 1 + Math.min(1.1, this.lv * .02); this.hp = Math.max(0, this.hp - d); this.miss(); this.say('wall', {x, d, why});
    if (this.hp <= 0) {this.on = 'lose'; this.say('lose')}
  }
  revive() {this.on = 'play'; this.hp = this.maxHp * .6; this.bolts = []; this.shield = 2; for (const m of this.mon) {m.kb = 260; m.stun = 1.5} this.say('revive')}
  shootAt(m, n = 1) {for (let i = 0; i < n; i++) this.bolts.push({id: ++this.id, k: m.k, x: m.x, y: m.y + m.h * .2, vx: n > 1 ? (i - (n - 1) / 2) * 42 : 0, vy: 118 + this.lv, r: 14, d: m.boss ? 9 : 6, t: 0}); this.say('spit', {m})}
  step(dt) {
    this.t += dt; if (this.on !== 'play') return; this.wt += dt;
    for (const k of ['fever', 'triple', 'boost']) if (this[k] > 0) this[k] = Math.max(0, this[k] - dt);
    for (let i = 0; i < 4; i++) {if (this.jam[i] > 0) this.jam[i] -= dt; else if (this.cd[i] > 0) {this.cd[i] -= dt; if (this.cd[i] <= 0) this.say('ready', {i})}}
    while (this.queue.length && this.queue[0].t <= this.wt) {const q = this.queue.shift(); this.add(q.k, q.x, -50, {arm: q.arm})}
    if (this.queue.length) this.queue.sort((a, b) => a.t - b.t);
    const K = this.skill; if (K) {K.t += dt; for (const h of K.hits) if (!h.done && K.t >= h.at) {h.done = true; if (!h.m.dead) {if (K.kind === 'ride') h.m.kb = 90; if (K.kind === 'nova') h.m.frz = Math.max(h.m.frz, h.m.boss ? .6 : 2); this.say('skillhit', {m: h.m, x: h.m.x, y: h.m.y, kind: K.kind}); this.hurt(h.m, h.d, {src: 'skill'})}} if (K.t > K.dur) this.skill = null}
    for (const m of this.mon.slice()) this.move(m, dt);
    for (const s of this.shots) {
      s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 12 || s.x > 388) {s.x = s.x < 12 ? 12 : 388; s.vx *= -1; if (++s.bank > 2) s.out = true; else this.say('bounce', {x: s.x, y: s.y})}
      if (s.y < -40) {s.out = true; if (!s.hits.length && !s.side) this.miss()}
      for (const b of this.bolts) if (!s.out && !b.out && Math.hypot(b.x - s.x, b.y - s.y) < b.r + s.r + 5) {b.out = true; s.hits.push(b.id); this.score += 30; this.charge = Math.min(100, this.charge + 3); this.say('pop', {x: b.x, y: b.y, el: s.el}); if (s.el !== 2) s.out = true}
      if (!s.out) for (const m of this.mon) if (!s.hits.includes(m.id) && m.y > -30 && Math.hypot(m.x - s.x, m.y - s.y) < m.r + s.r * .8) {if (this.strike(s, m)) {s.out = true; break}}
    }
    this.shots = this.shots.filter(s => !s.out);
    for (const b of this.bolts) {b.t += dt; b.x = Math.max(16, Math.min(384, b.x + b.vx * dt)); b.y += b.vy * dt; if (b.y > this.wallY) {b.out = true; this.wall(b.d, b.x, 'bolt')}}
    this.bolts = this.bolts.filter(b => !b.out);
    if (this.on !== 'play') return;
    const clear = !this.mon.length && !this.queue.length;
    if (clear && this.wave >= this.waves) {this.on = 'win'; this.stars = this.hp >= this.maxHp * .8 ? 3 : this.hp >= this.maxHp * .45 ? 2 : 1; this.say('win'); return}
    if (this.wave < this.waves && !this.boss.length && (clear ? (this.rest = (this.rest || 0) + dt) > .7 : !this.queue.length && this.wt > this.lastT())) {this.rest = 0; this.nextWave()}
  }
  lastT() {return 24 + Math.min(this.wave, 4) * 2}
  move(m, dt) {
    m.t += dt; if (m.flash > 0) m.flash -= dt; m.calm += dt;
    if (m.kb > 0) {const k = Math.min(m.kb, dt * (m.kb * 7 + 30)); m.kb -= k; m.y = Math.max(m.boss ? 60 : -45, m.y - k)}
    if (m.vx) {m.bx = Math.max(40, Math.min(360, m.bx + m.vx * dt)); m.x = m.bx; m.vx *= Math.pow(.04, dt); if (Math.abs(m.vx) < 5) m.vx = 0}
    if (m.frz > 0) {m.frz -= dt; return} if (m.stun > 0) {m.stun -= dt; return}
    const sl = m.slow > 0 ? .5 : 1; if (m.slow > 0) m.slow -= dt; dt *= sl;
    if (m.boss) return this.moveBoss(m, dt);
    m.y += m.spd * dt * (m.y < 40 ? 1.9 : 1);
    if (m.k === 'blue') m.x = Math.max(34, Math.min(366, m.bx + Math.sin(m.t * 1.15 + m.ph) * (m.mini ? 22 : 46)));
    else if (m.k === 'yellow') {if ((m.zz = (m.zz || .8) - dt) < 0) {m.zz = .7 + this.R() * .7; m.tx = Math.max(40, Math.min(360, m.x + (this.R() < .5 ? -1 : 1) * (60 + this.R() * 90)))} m.x += (m.tx - m.x) * Math.min(1, dt * 3.4)}
    else if (m.k === 'orange') m.x += (m.tx - m.x) * Math.min(1, dt * 5);
    if (m.k === 'green' && m.calm > 3 && m.hp < m.max) m.hp = Math.min(m.max, m.hp + m.max * .05 * dt);
    if (!m.mini && m.y > 60 && m.y < this.wallY * .7 && (m.atk -= dt) < 0) {
      m.atk = 4.6 + this.R() * 3.5 - Math.min(1.6, this.lv * .035);
      if (m.k === 'red' && this.lv >= 3 || (m.k === 'orange' || m.k === 'purple' || m.k === 'cyan') || m.k === 'green' && this.lv >= 14) this.shootAt(m);
      if (m.k === 'lime') {const i = Math.floor(this.R() * this.have); if (this.jam[i] <= 0) {this.jam[i] = 2.4; this.say('jam', {i, x: m.x, y: m.y, m})}}
    }
    if (m.y > this.wallY - 26) {m.dead = true; this.mon = this.mon.filter(a => a !== m); this.say('slam', {m, x: m.x, y: m.y}); this.wall(MON[m.k].hit * (m.mini ? .45 : 1), m.x, 'slam')}
  }
  moveBoss(m, dt) {
    if (m.y < m.home) m.y += (m.home - m.y + 20) * dt * 1.6;
    const rage = m.hp < m.max * .35; if (rage && !m.rage) {m.rage = true; this.say('rage', {m})}
    m.home += (rage ? 11 : 7.5) * dt * (1 + this.lv * .008); const amp = m.duo ? 62 : 105; m.x = (m.duo ? 110 + 180 * m.side : 200) + Math.sin(m.t * (m.k === 'yellow' ? 1.5 : .75) + m.side * 2) * amp;
    if ((m.sw -= dt) < 0) {m.sw = rage ? 6.5 : 8.5; const p = m.pool.filter(e => e !== m.el); m.el = p[Math.floor(this.R() * p.length)]; m.stag = 0; this.say('switch', {m, el: m.el})}
    if ((m.atk -= dt) < 0) {
      m.atk = (rage ? 2.7 : 3.9) * (m.duo ? 1.35 : 1); const r = this.R(), few = this.mon.length < 6;
      if (r < .5 || !few) this.shootAt(m, this.lv < 10 ? 2 : 3);
      else if (r < .85 || m.k !== 'lime') {for (const s of [-1, 1]) this.add(EL[MON[m.k].need[s < 0 ? 0 : MON[m.k].need.length - 1]], m.x, m.y + 20, {mini: 1, vx: s * 130}); this.say('summon', {m})}
      else {const i = Math.floor(this.R() * 4); this.jam[i] = 2.4; this.say('jam', {i, x: m.x, y: m.y, m})}
    }
    if (m.y > this.wallY - 90) {this.say('slam', {m, x: m.x, y: m.y, boss: 1}); this.wall(34, m.x, 'slam'); m.home = this.H * .24; m.kb = m.y - m.home}
  }
}
if (typeof module !== 'undefined') module.exports = {Battle, W, slingsAt};
