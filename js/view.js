// Draws the battle and listens to the fingers.
const View = {
  cv: null, c: null, b: null, img: {}, baked: {}, drags: new Map(), fx: [], parts: [], pops: [], coins: [], ghosts: [], run: false, shake: 0, slow: 0, stopT: 0, T: 0, rec: [0, 0, 0, 0], heroHop: 0, dim: 0, tint: 0,
  files() {
    const f = ['ui/gift', 'ui/crown', 'ui/kitten', 'mon/chameleon_0', 'mon/chameleon_1', 'mon/chameleon_2', 'mon/chameleon_3']; for (const k in MON) if (k !== 'chameleon') f.push('mon/' + k); for (const k of ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'cyan', 'lime']) {for (let t = 0; t < 3; t++) f.push('rock/' + k + t)}
    for (const k of ['red', 'purple']) for (let i = 1; i < 6; i++) f.push(`mon/${k}_${i}`);
    for (const k of EL) f.push('orb/' + k); f.push('fx/explosions', 'fx/enemy_primary', 'fx/enemy_hybrid', 'fx/aim_sheet', 'ui/hud_coin', ...ELI.map(e => 'ui/' + e), 'ui/hud_shield_badge0'.replace('hud_shield_badge0', 'power_shield')); return f;
  },
  need(p) {let i = this.img[p]; if (!i) {i = this.img[p] = new Image(); i.src = AS(`assets/${p}.webp`); i.decode?.().then(() => {i.ok = true}, () => {})} if (!i.ok && i.complete && i.naturalWidth) i.ok = true; return i},
  loadAll(cb) {const l = this.files(); let n = 0; return Promise.all(l.map(p => {const i = this.need(p); return i.decode().catch(() => {}).then(() => {i.ok = !!i.naturalWidth; cb?.(++n / l.length)})}))},
  init() {
    this.cv = document.getElementById('cv'); this.c = this.cv.getContext('2d', {alpha: false}); this.size(); addEventListener('resize', () => this.size());
    const P = e => {const r = this.cv.getBoundingClientRect(); const k = this.cv.width / r.width; return {x: ((e.clientX - r.left) * k - this.ox) / this.S, y: (e.clientY - r.top) * k / this.S}};
    this.cv.addEventListener('pointerdown', e => {Sound.wake(); if (!this.run || !this.b) return; e.preventDefault(); try {this.cv.setPointerCapture(e.pointerId)} catch (_) {} this.down(e.pointerId, P(e))});
    this.cv.addEventListener('pointermove', e => {const d = this.drags.get(e.pointerId); if (d) this.pull(d, P(e))});
    const up = ok => e => {const d = this.drags.get(e.pointerId); if (d) {if (ok) this.pull(d, P(e)); this.drags.delete(e.pointerId); if (ok && this.run) this.letgo(d)}};
    this.cv.addEventListener('pointerup', up(true)); this.cv.addEventListener('pointercancel', up(false));
    let last = 0; const loop = t => {requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (this.b && !document.hidden && this.show) {this.tick(dt); this.draw()}}; requestAnimationFrame(loop);
  },
  size() {
    const vw = innerWidth, vh = innerHeight, sh = document.getElementById('shell'); let w = vw, h = vh; if (w / h > .5625) w = Math.round(h * .5625); if (h / w > 2.35) h = Math.round(w * 2.35);
    sh.style.width = w + 'px'; sh.style.height = h + 'px'; document.documentElement.style.fontSize = w / 40 + 'px'; sh.style.setProperty('--H', h + 'px'); sh.classList.toggle('short', h / w < 1.95); sh.style.setProperty('--k', Math.min(1, h / w / 2.1).toFixed(3)); const H = Math.round(W * h / w);
    const d = Math.min(devicePixelRatio || 1, 2.6, 1080 / w); if (this.cv.width !== Math.round(w * d) || this.cv.height !== Math.round(h * d)) {this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.baked = {}} this.S = this.cv.width / W;
    this.full = H; this.H = this.b && this.show ? this.b.H : H; this.fitH();
  },
  fitH() {this.S = Math.min(this.cv.width / W, this.cv.height / this.H); this.ox = (this.cv.width - W * this.S) / 2},   // a turned or resized window never stretches a running battle
  spr(p, h) {   // a copy of the picture in just the size the screen needs
    const i = this.need(p); if (!i.ok) return null; h = Math.max(4, Math.round(h / 4) * 4); const k = p + '|' + h; let c = this.baked[k]; if (c) return c;
    c = document.createElement('canvas'); c.height = Math.max(1, Math.round(h * this.S)); c.width = Math.max(1, Math.round(c.height * i.naturalWidth / i.naturalHeight)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); c.u = c.width / c.height; return this.baked[k] = c;
  },
  sil(p, h, col) {const k = p + '|' + h + col; let c = this.baked[k]; if (c) return c; const s = this.spr(p, h); if (!s) return null; c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); c.u = s.u; return this.baked[k] = c},
  glow(col) {const k = 'glow' + col; let c = this.baked[k]; if (c) return c; c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), g = x.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, '#fff'); g.addColorStop(.18, col); g.addColorStop(.5, col + '55'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return this.baked[k] = c},
  begin(b, world) {
    Object.assign(this, {b, world, show: true, run: true, fx: [], parts: [], pops: [], coins: [], ghosts: [], shake: 0, slow: 0, stopT: 0, dim: 0, tint: 0, acc: 0, rec: [0, 0, 0, 0], amb: [], cut: null, hand: 0, fired: 0, hurtT: 0, wx: 0}); this.drags.clear(); this.H = b.H; this.fitH();
    this.need('bg/' + WORLDS[world].bg); this.need('hero/' + look(b.hero)); b.sl.forEach((l, i) => this.need(`sling/${EL[i]}${look(l)}`)); this.zoom = 0; this.lastC = 0;
    for (let i = 0; i < 26; i++) this.amb.push({x: Math.random() * W, y: Math.random() * b.H, s: .5 + Math.random(), p: Math.random() * 6.28}); UI.hud(true);
  },
  autoPause() {if (this.run && this.b?.on === 'play') UI.pause()},
  // ---------- fingers ----------
  heroAt() {return {x: 200, y: this.b.wallY + 104}},   // behind the wall: he never covers a monster
  down(id, p) {
    const b = this.b; if (b.on !== 'play') return; const h = this.heroAt();
    if (b.hold) return; if (b.charge >= 100 && Math.abs(p.x - h.x) < 52 && p.y > b.wallY - 44 && p.y < Math.max(b.wallY + 62, this.H - 116) && b.useSkill()) return;
    if (p.y < this.H * .5) return; const i = Math.max(0, Math.min(3, Math.round((p.x - 56) / 96)));
    if (i >= b.have) {this.pop(b.xs(i), this.H - 130, `LEVEL ${i + 1}`, '#fff', 15); Sound.play('no'); return}
    for (const d of this.drags.values()) if (d.i === i) return; this.drags.set(id, {i, sx: p.x, sy: p.y, dx: 0, dy: 0, n: 0, q: 0});
  },
  pull(d, p) {
    let dx = p.x - d.sx, dy = p.y - d.sy; const n = Math.hypot(dx, dy); if (n > 92) {d.sx += dx * (1 - 92 / n); d.sy += dy * (1 - 92 / n); dx *= 92 / n; dy *= 92 / n}
    d.dx = dx; d.dy = dy; d.n = Math.min(92, n); d.ok = d.n > 16 && dy > 5; const q = Math.floor(d.n / 9); if (q !== d.q && d.n > 8) {if (q > d.q) Sound.play('pull', d.n / 92); d.q = q}
  },
  dir(d) {let a = Math.atan2(-d.dx, d.dy); a = Math.max(-1.25, Math.min(1.25, a)); return {x: Math.sin(a), y: -Math.cos(a)}},
  letgo(d) {if (!d.ok) return; const v = this.dir(d); if (this.b.fire(d.i, v.x, v.y)) this.fired++; else if (this.b.jam[d.i] > 0) Sound.play('no')},
  // ---------- time ----------
  tick(dt) {
    this.T += dt; const b = this.b;
    if (this.run) {
      if (this.stopT > 0) this.stopT -= dt; else {const s = this.slow > 0 ? .3 : 1; if (this.slow > 0) this.slow -= dt; this.acc = Math.min(.1, this.acc + dt * s); while (this.acc >= 1 / 60) {this.acc -= 1 / 60; b.step(1 / 60); this.read(); if (!this.run) break}}
      if (b.on !== 'play' && this.run) {this.endT = (this.endT || 0) + dt; if (this.endT > (b.on === 'win' ? 1.5 : 1)) {this.run = false; this.endT = 0; this.drags.clear(); UI.over(b)}} else this.endT = 0;
    }
    const mv = this.run || b.on !== 'play' ? dt : 0;
    for (const p of this.parts) {p.t -= mv; p.x += p.vx * mv; p.y += p.vy * mv; p.vy += p.g * mv; p.vx *= Math.pow(p.f, mv * 60); p.vy *= Math.pow(p.f, mv * 60); p.a += p.va * mv} this.parts = this.parts.filter(p => p.t > 0); if (this.parts.length > 260) this.parts.splice(0, this.parts.length - 260);
    for (const l of ['fx', 'pops', 'ghosts']) {for (const p of this[l]) {p.t += mv; if (l === 'ghosts') {p.vy += 520 * mv; p.x += p.vx * mv; p.y += p.vy * mv; p.a += p.va * mv}} this[l] = this[l].filter(p => p.t < p.d)}
    for (const k of this.coins) k.t += mv; for (const k of this.coins) if (k.t > k.d) {Sound.play('coin', this.coins.length % 6); UI.bumpCoins(b.coins)} this.coins = this.coins.filter(k => k.t <= k.d);
    this.shake = Math.max(0, this.shake - dt * 26); this.hurtT = Math.max(0, this.hurtT - dt); for (let i = 0; i < 4; i++) this.rec[i] = Math.max(0, this.rec[i] - dt * 2.4); this.heroHop = Math.max(0, this.heroHop - dt * 3); this.thr = Math.max(0, (this.thr || 0) - dt * 4.5); this.zoom = Math.max(0, (this.zoom || 0) - dt * 1.3); this.z = (this.z || 0) + (Math.min(1, this.zoom || 0) - (this.z || 0)) * Math.min(1, dt * 7); this.dim += ((b.skill && b.skill.t < .7 ? .55 : 0) - this.dim) * Math.min(1, dt * 9);
    if (this.run && b.on === 'play' && b.hp < b.maxHp * .25 && (this.hb = (this.hb || 0) - dt) < 0) {this.hb = .85; Sound.play('heart')} const mu = Music.el[Music.cur], mr = b.fever > 0 ? 1.08 : 1; if (mu && mu.playbackRate !== mr) mu.playbackRate = mr;
    UI.tick(b);
  },
  p(o) {this.parts.push(Object.assign({x: 0, y: 0, vx: 0, vy: 0, g: 0, f: 1, t: .5, d: o.t || .5, s: 6, k: 'glow', c: '#ffffff', a: Math.random() * 6, va: 0}, o))},
  spray(x, y, c, n, v, o = {}) {for (let i = 0; i < n; i++) {const a = Math.random() * 6.28, q = v * (.35 + Math.random() * .65); this.p(Object.assign({x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .2, c, t: .3 + Math.random() * .35, s: 5 + Math.random() * 7, f: .95, g: 200}, o))}},
  sheet(f, row, x, y, s, d, o = {}) {this.fx.push(Object.assign({f, row, x, y, s, d, t: 0, a: Math.random() * .6 - .3, c0: 0, c1: 3}, o))},
  ring(x, y, r, c, d = .4, w = 7) {this.fx.push({ring: 1, x, y, r, c, d, w, t: 0})},
  pop(x, y, s, c = '#fff', z = 18, d = .85) {const hw = Math.min(180, s.length * z * .29 + 6); x = Math.max(hw, Math.min(W - hw, x)); for (let k = 0; k < 4; k++) if (this.pops.some(p => p.t < .5 && Math.abs(p.y - 20 * Math.min(1, p.t * 2) - y) < (p.z + z) * .5 && Math.abs(p.x - x) < hw + p.s.length * p.z * .26)) y -= z + 3; else break;   // words never lie on each other
    this.pops.push({x, y, s, c, z, d, t: 0}); if (this.pops.length > 14) this.pops.shift()},
  jolt(n) {this.shake = Math.min(15, Math.max(this.shake, n))},
  buzz(n) {if (Save.d.set.vib) try {navigator.vibrate?.(n)} catch (e) {}},
  scale(y) {return .8 + .3 * Math.max(0, Math.min(1, y / this.b.wallY))},
  // ---------- what the battle tells ----------
  read() {
    const b = this.b, ev = b.ev; b.ev = []; const el = ELC, S = k => Sound.play(k);
    for (const e of ev) {const k = {kill: 'kill', bossdead: 'boss', pop: 'pop', fever: 'fever', skill: 'skill'}[e.k]; if (k) UI.track(k, 1); if (e.k === 'saved') UI.track('saved', 1)}
    if (b.combo > 2) UI.track('combo', b.combo, true);
    for (const e of ev) switch (e.k) {
      case 'fire': this.rec[e.i] = 1; Sound.play('fire', e.i); this.spray(e.x, e.y, el[e.i], 7, 130); this.heroHop = Math.max(this.heroHop, .5); break;
      case 'hit': Sound.play('hit', e.el); if (e.crit) {S('crit'); this.stopT = .045; this.jolt(6); this.pop(e.x + 24, e.y - 34, 'CRIT!', '#ffe14a', 22)} else this.jolt(2.6);
        this.sheet('explosions', e.el ? 2 : 0, e.x, e.y, e.crit ? 150 : 104, .34); this.spray(e.x, e.y, el[e.el], e.crit ? 16 : 9, 260); this.ring(e.x, e.y, e.crit ? 74 : 46, el[e.el]); if (e.done) {this.pop(e.m.x, e.m.y - e.m.h * .62, 'BREAK!', '#d9a6ff', 24); this.ring(e.m.x, e.m.y, 92, '#c98bff', .5, 9); S('crit')} if (e.bank) this.pop(e.x, e.y + 26, 'BANK SHOT!', '#9fe8ff', 15); break;
      case 'hurt': if (e.src === 'burst') this.sheet('explosions', 0, e.x, e.y, 70, .3); if (e.d < 1e5) this.pop(e.x + (Math.random() * 26 - 13), e.y - e.m.h * .5, String(Math.max(1, Math.round(e.d))), e.weak ? '#c9ced8' : e.crit ? '#ffe14a' : '#fff', e.weak ? 13 : e.crit ? 25 : 18, .7); break;
      case 'resist': S('resist'); this.spray(e.x, e.y, '#b9c1cf', 5, 110); this.pop(e.m.x, e.m.y - e.m.h * .72, 'WRONG COLOUR', '#d5dae4', 13); break;
      case 'armor': S(e.broke ? 'crack' : 'armor'); this.spray(e.x, e.y + 10, '#d7e6f2', e.broke ? 14 : 5, 200, {k: 'bit', va: 8, g: 600}); if (e.broke) {this.sheet('explosions', 3, e.x, e.y + 10, 120, .4); this.pop(e.x, e.y - 40, 'ARMOUR DOWN!', '#cfe9ff', 16)} break;
      case 'dani': this.thr = 1; this.heroHop = Math.max(this.heroHop, .6); Sound.play('throw'); break;
      case 'dart': this.spray(e.x, e.y, '#ffe9a8', 5, 150); this.ring(e.x, e.y, b.hero >= 9 ? 46 : 24, '#ffd84a', .25, 4); if (b.hero >= 9) this.sheet('explosions', 0, e.x, e.y, 84, .3); break;
      case 'react': S(e.k2 === 'shatter' ? 'freeze' : 'kill'); S('crit'); this.jolt(7); this.stopT = .05; this.pop(e.x, e.y - 46, e.k2 === 'shatter' ? 'SHATTER!' : 'WILDFIRE!', e.k2 === 'shatter' ? '#9fe8ff' : '#ffb04a', 28, 1); if (e.k2 === 'shatter') {this.spray(e.x, e.y, '#dff6ff', 22, 330, {k: 'bit', va: 9, g: 500, s: 10}); this.ring(e.x, e.y, 90, '#9fe8ff', .5, 10)} else {this.sheet('explosions', 0, e.x, e.y, 190, .5); this.ring(e.x, e.y, 110, '#ff9d2c', .5, 10)} break;
      case 'blast': S('boom'); this.jolt(11); this.buzz(70); this.sheet('explosions', 0, e.x, e.y, e.r * 2.5, .5); this.ring(e.x, e.y, e.r * 1.2, '#ffb04a', .45, 14); this.pop(e.x, e.y, 'BOOM!', '#ffb04a', 30, 1); break;
      case 'spill': S('coin'); for (let i = 0; i < Math.min(4, e.c); i++) this.coins.push({x: e.x, y: e.y, ax: (Math.random() - .5) * 120, ay: (Math.random() - .7) * 110, t: -i * .05, d: .7}); break;
      case 'drop': S('combo'); this.ring(e.x, e.y, 60, '#ff9ae0', .5, 8); this.pop(e.x, e.y - 34, 'SHOOT THE GIFT!', '#ff9ae0', 17, 1.4); break;
      case 'gift': S('buy'); this.ring(e.x, e.y, 90, '#ffe27a', .5, 10); this.spray(e.x, e.y, '#ff9ae0', 18, 260, {k: 'bit', va: 8}); this.pop(e.x, e.y, {triple: 'TRIPLE SHOT!', boost: 'ROCKET BOOST!', shield: '+2 SHIELDS!', heal: 'WALL REPAIRED!', coins: 'COINS!', charge: 'HERO TIME!'}[e.g], '#ffe27a', 26, 1.4); break;
      case 'saved': S('meow'); S('combo'); this.ring(e.x, e.y, 80, '#ffffff', .5, 9); this.spray(e.x, e.y, '#dff6ff', 18, 230); this.pop(e.x, e.y, e.n >= b.goal ? 'ALL SAVED!' : `SAVED ${e.n}/${b.goal}`, '#ffffff', 26, 1.2); break;
      case 'turn': this.ring(e.m.x, e.m.y, 44, el[e.m.el], .35, 6); break;
      case 'regrow': this.pop(e.m.x, e.m.y - 50, 'SHELL UP!', '#d9d3ea', 14); break;
      case 'heal': S('freeze'); for (const q of e.l) {this.fx.push({beam: 1, x: e.m.x, y: e.m.y - e.m.h * .3, x2: q.x, y2: q.y, t: 0, d: .45}); this.pop(q.x, q.y - q.h * .5, '+', '#8dff7a', 24, .7)} e.m.lunge = .3; break;
      case 'offer': this.offerT = .55; break;
      case 'took': S('buy'); UI.shout(BOONS[e.b].n.toUpperCase() + '!', 'pow'); break;
      case 'kill': {const m = e.m, c = m.any ? '#ffb04a' : ELC[m.el]; S('kill'); if (!b.mon.length && !b.queue.length && !b.boss.length && !m.boss && b.wave >= b.waves) {this.slow = .5; this.zoom = 1; this.zx = e.x; this.zy = e.y} this.jolt(m.boss ? 15 : m.need ? 6 : 3.5); this.sheet('explosions', 1, e.x, e.y, m.h * 1.5, .5); this.sheet('explosions', m.k === 'red' || m.k === 'orange' ? 0 : 2, e.x, e.y, m.h * 1.7, .42); if (!MON[m.k].fly && !m.mini) {this.sheet('explosions', 3, e.x, e.y + m.h * .5, m.h * 1.5, .5); this.spray(e.x, e.y + m.h * .45, '#8b7a6b', 7, 190, {k: 'bit', va: 9, g: 700, s: 9})}
        this.spray(e.x, e.y, c, m.boss ? 50 : 12, m.boss ? 420 : 250); this.ghosts.push({m, x: e.x, y: e.y, vx: (Math.random() - .5) * 170, vy: -210, a: 0, va: (Math.random() < .5 ? -1 : 1) * (2 + Math.random() * 3), t: 0, d: .75}); const n = Math.min(m.boss ? 18 : 5, e.c); for (let i = 0; i < n; i++) this.coins.push({x: e.x, y: e.y, ax: (Math.random() - .5) * 120, ay: (Math.random() - .6) * 110, t: -i * .045, d: .62 + Math.random() * .15}); if (this.coins.length > 40) this.coins.splice(0, this.coins.length - 40); this.pop(e.x, e.y + 20, '+' + e.s, '#ffd84a', 15); this.heroHop = 1; break}
      case 'bossdead': this.slow = 1.3; this.zoom = 1.6; this.zx = e.m.x; this.zy = e.m.y; this.jolt(15); S('boom'); this.buzz([60, 40, 160]); for (let i = 0; i < 6; i++) setTimeout(() => {if (this.b === b) {this.sheet('explosions', i % 2 ? 0 : 2, e.m.x + (Math.random() - .5) * 150, e.m.y + (Math.random() - .5) * 150, 190, .5); this.ring(e.m.x, e.m.y, 120 + i * 50, '#ffd84a', .6, 12); S('kill')}}, i * 170); this.pop(200, this.H * .4, 'BOSS DEFEATED!', '#ffd84a', 34, 1.8); break;
      case 'freeze': S('freeze'); this.spray(e.m.x, e.m.y, '#c9f1ff', 9, 130, {k: 'bit', va: 5}); break;
      case 'chain': S('zap'); this.fx.push({bolt: 1, x: e.x, y: e.y, x2: e.x2, y2: e.y2, t: 0, d: .2, z: Math.random() * 99}); this.spray(e.x2, e.y2, '#ffe14a', 5, 150); break;
      case 'pop': S('pop'); this.sheet('explosions', 2, e.x, e.y, 74, .28); this.spray(e.x, e.y, el[e.el], 8, 190); this.pop(e.x, e.y - 14, 'NICE!', '#aef29a', 15); break;
      case 'bounce': this.spray(e.x, e.y, '#ffffff', 4, 90); break;
      case 'combo': Sound.play('combo', e.n / 5); UI.combo(e.n, true); break;
      case 'lost': UI.combo(0); break;
      case 'fever': S('fever'); this.buzz(60); UI.shout('FEVER!', 'fever', 'Any colour hits!'); this.ring(200, this.H - 90, 420, '#ff9af0', .8, 16); break;
      case 'ready': this.ring(b.xs(e.i), this.H - 96, 22, el[e.i], .25, 3); break;
      case 'wall': S('wall'); this.jolt(e.why === 'slam' ? 13 : 7); this.buzz(e.why === 'slam' ? 90 : 40); this.hurtT = .5; this.pop(e.x, b.wallY - 34, '-' + Math.round(e.d), '#ff5a4d', 24); this.sheet('explosions', 0, e.x, b.wallY, 110, .4); break;
      case 'slam': this.sheet('explosions', 3, e.x, e.y + 20, 150, .5); this.sheet('explosions', 1, e.x, e.y, 150, .5); this.spray(e.x, e.y + 20, '#8b7a6b', 12, 260, {k: 'bit', va: 9, g: 700, s: 9}); break;
      case 'block': S('block'); this.pop(e.x, b.wallY - 30, 'BLOCKED!', '#8fe0ff', 20); this.ring(e.x, b.wallY, 60, '#8fe0ff'); break;
      case 'spit': {S('spit'); e.m.lunge = .3; break}
      case 'jam': S('jam'); this.fx.push({bolt: 1, x: e.x, y: e.y, x2: b.xs(e.i), y2: this.H - 90, t: 0, d: .35, z: 3, w: 2}); this.pop(b.xs(e.i), this.H - 128, 'JAMMED!', '#e4ff6b', 16); e.m.lunge = .3; break;
      case 'skill': S('meow'); this.cut = {t: 0}; UI.skill(HERO[look(b.hero)]); this.trail = []; setTimeout(() => {if (this.b === b) S({ride: 'gallop', fly: 'plane', nova: 'nova'}[e.kind] || 'slash')}, 640); break;
      case 'skillhit': if (e.kind === 'claw' || e.kind === 'dash') {S('slash'); this.fx.push({cut: e.kind === 'claw' ? 3 : 1, x: e.x, y: e.y, s: e.m.h * 1.25, a: Math.random() * 1.2 - .3, t: 0, d: .32})} else if (e.kind === 'fly') {S('boom'); this.sheet('explosions', 0, e.x, e.y, 170, .5)} else {this.sheet('explosions', e.kind === 'nova' ? 2 : 3, e.x, e.y, 150, .45)} this.jolt(7); this.spray(e.x, e.y, '#ffe9a8', 10, 280); break;
      case 'bomb': S('boom'); this.jolt(15); this.buzz(120); ['#ff5a2c', '#ffd21f', '#58d64a', '#46b8ff', '#c98bff'].forEach((c, i) => this.ring(200, this.H * .42, 330 - i * 34, c, .55 + i * .08, 15)); this.sheet('explosions', 0, 200, this.H * .42, 420, .55); break;
      case 'power': if (e.p !== 'bomb') {S('buy'); UI.shout(POW[e.p].n.toUpperCase() + '!', 'pow')} break;
      case 'boss': S('roar'); this.jolt(9); UI.warn(e.keys); Music.set('boss'); break;
      case 'rage': S('roar'); this.jolt(10); this.pop(e.m.x, e.m.y - 80, 'ENRAGED!', '#ff5a4d', 26, 1.2); break;
      case 'switch': S('freeze'); this.ring(e.m.x, e.m.y, 120, el[e.el], .5, 10); this.pop(e.m.x, e.m.y - e.m.h * .55, 'NOW ' + ELN[e.el].toUpperCase() + '!', el[e.el], 24, 1.2); break;
      case 'stagger': S('crack'); this.jolt(8); this.pop(e.m.x, e.m.y - 70, 'STAGGERED!', '#ffe14a', 22); break;
      case 'summon': S('spit'); break;
      case 'wave': if (e.n > 1 || !e.of) {S('wave'); UI.shout(!e.of ? 'WAVE ' + e.n : e.last ? 'FINAL WAVE!' : 'WAVE ' + e.n, 'wave')} break;
      case 'win': S('win'); for (let i = 0; i < 60; i++) this.p({x: Math.random() * W, y: -20 - Math.random() * 160, vy: 150 + Math.random() * 150, vx: (Math.random() - .5) * 80, k: 'bit', c: ['#ff5a2c', '#ffd21f', '#58d64a', '#46b8ff', '#ff8be0'][i % 5], t: 3, d: 3, s: 9, va: 7}); break;
      case 'lose': S('lose'); this.jolt(15); this.buzz([100, 60, 200]); break;
      case 'revive': S('fever'); this.ring(200, b.wallY, 420, '#8fe0ff', .8, 18); break;
    }
    if (b.combo !== this.lastC) {this.lastC = b.combo; UI.combo(b.combo)}
    for (const m of b.mon) if (!m.met) {m.met = 1; if (!m.mini && !m.boss && !Save.d.seen[m.k] && this.run) {this.meet = m}}
    if (this.meet && (this.meet.y > 34 || this.meet.dead)) {const k = this.meet.k; this.meet = null; if (!Save.d.seen[k]) {Save.d.seen[k] = 1; Save.put(); UI.meet(k)}}
    if (b.hold && !this.asked && this.run) {this.asked = true; setTimeout(() => {this.asked = false; if (this.b === b && b.hold) {this.drags.clear(); this.run = false; UI.offer(b.hold)}}, 450)}
  },
  // ---------- drawing ----------
  text(s, x, y, z, col, al = 1, line = '#2a1530') {const c = this.c; c.globalAlpha = al; c.font = `${z}px Lilita`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * .26; c.strokeStyle = line; c.strokeText(s, x, y + z * .05); c.fillStyle = col; c.fillText(s, x, y); c.globalAlpha = 1},
  wavy(i, x, y, h, k, sx = 1, sy = 1, a = 0, al = 1) {   // the sides swing against the middle, so arms and wings move; y: feet
    const c = this.c, w = h * i.u, iw = i.width, ih = i.height; c.save(); c.globalAlpha = al; c.translate(x, y); if (a) {c.translate(0, -h / 2); c.rotate(a); c.translate(0, h / 2)} c.scale(sx, sy);
    const L = .3, o = .75; c.save(); c.translate(-w * (.5 - L), 0); c.transform(1, k, 0, 1, 0, 0); c.drawImage(i, 0, 0, iw * L + 1, ih, -w * L, -h, w * L + o, h); c.restore();
    c.save(); c.translate(w * (.5 - L), 0); c.transform(1, -k, 0, 1, 0, 0); c.drawImage(i, iw * (1 - L) - 1, 0, iw * L + 1, ih, -o, -h, w * L + o, h); c.restore();
    c.drawImage(i, iw * L, 0, iw * (1 - 2 * L), ih, -w * (.5 - L), -h, w * (1 - 2 * L), h); c.restore();
  },
  back() {
    const c = this.c, i = this.need('bg/' + WORLDS[this.world].bg), H = this.H; if (!i.ok) {c.fillStyle = WORLDS[this.world].c; c.fillRect(-20, -20, W + 40, H + 40); return}
    const r = i.naturalHeight / i.naturalWidth; let w = W + 16, h = w * r; if (h < H + 10) {h = H + 10; w = h / r} c.drawImage(i, (W - w) / 2, H - h + 5, w, h);
  },
  ambient() {
    const c = this.c, k = WORLDS[this.world].amb, T = this.T, H = this.H; c.save();
    for (const a of this.amb) {
      let x = a.x, y = a.y, s = a.s;
      if (k === 'ember') {y = H - (T * 38 * s + a.y) % (H + 40); x += Math.sin(T * 1.4 + a.p) * 14; c.globalAlpha = .75 * Math.min(1, y / 200); c.drawImage(this.glow('#ff8a3c'), x - 5 * s, y - 5 * s, 10 * s, 10 * s)}
      else if (k === 'fly' || k === 'mote') {x += Math.sin(T * .5 + a.p) * 26; y += Math.cos(T * .4 + a.p * 2) * 20; c.globalAlpha = .25 + .55 * Math.max(0, Math.sin(T * 1.6 + a.p * 3)); const z = k === 'fly' ? 15 * s : 11 * s; c.drawImage(this.glow(k === 'fly' ? '#9affc8' : '#ffe08a'), x - z / 2, y - z / 2, z, z)}
      else if (k === 'snow') {y = (T * 34 * s + a.y) % H; x = (x + Math.sin(T * .8 + a.p) * 24 + 420) % 420; c.globalAlpha = .85; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 1.6 + 1.5 * s, 0, 7); c.fill()}
      else if (k === 'rain') {y = (T * 620 * (.7 + s * .3) + a.y * 3) % H; x = (x - T * 60 + 8400) % 420; c.globalAlpha = .35; c.strokeStyle = '#cfeaff'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y - 20); c.stroke()}
      else {y = (T * 22 * s + a.y) % (H * .84); x = (x + T * 12 * s + Math.sin(T + a.p) * 18) % (W + 20); c.globalAlpha = .8; c.fillStyle = k === 'leaf' ? (a.p > 3 ? '#8fcf4f' : '#d8b545') : (a.p > 3 ? '#ffd0e6' : '#fff'); c.save(); c.translate(x, y); c.rotate(T * 1.3 * s + a.p); c.scale(1, .45 + .4 * Math.sin(T * 2 + a.p)); c.beginPath(); c.ellipse(0, 0, 4.6 * s, 2.6 * s, 0, 0, 7); c.fill(); c.restore()}
    } c.restore(); if (k === 'rain') {const f = T % 7; if (f < .25) {c.globalAlpha = .35 * (1 - f * 4) * (f < .08 || f > .13 ? 1 : 0); c.fillStyle = '#e8f6ff'; c.fillRect(-20, -20, W + 40, H + 40); c.globalAlpha = 1}}
  },
  monster(m) {
    const c = this.c, s = m.boss ? 1 : this.scale(m.y), h = m.h * s, T = m.t, fly = MON[m.k].fly, bob = Math.sin(T * 2.1 + m.ph) * 3, x = m.x, y = m.y + bob, still = m.frz > 0;
    const ghost = this.b.hidden(m), pk = m.k === 'chameleon' ? 'chameleon_' + m.el : m.k; let p = 'mon/' + pk; const f = m.hp / m.max;
    if (m.k === 'red' || m.k === 'purple') {const near = this.b.shots.some(q => q.y > m.y && Math.hypot(q.x - m.x, q.y - m.y) < 120 && Math.abs(q.x - m.x) < 44); p += m.flash > 0 || m.stun > 0 ? '_2' : near ? '_1' : f < .25 ? '_4' : f < .55 ? '_3' : ''}
    const i = this.spr(p, m.h * 1.1), feet = y + h * .5;
    if (!fly && !m.run) {const r = this.spr('rock/' + this.rockOf(m) + (m.arm > 0 ? 2 : Math.min(1, m.tier)), m.h * 1.15); if (r) {const w = Math.max(h * 1.16, h * (i ? Math.min(i.u, 1.1) : 1) * 1.1), rh = w / r.u; c.globalAlpha = 1; c.drawImage(r, x - w / 2, feet - rh * (m.arm > 0 ? .46 : .36), w, rh)}}
    else {c.globalAlpha = ghost ? .15 : .5; c.drawImage(this.glow(ELC[m.el]), x - h, y - h, h * 2, h * 2)}
    if (m.boss) {const g = this.glow(ELC[m.el]), z = m.h * (1.55 + .08 * Math.sin(this.T * 5)); c.globalAlpha = .62; c.globalCompositeOperation = 'lighter'; c.drawImage(g, x - z / 2, y - z / 2, z, z); c.globalCompositeOperation = 'source-over'}
    if (!i) return; if (m.lunge > 0) m.lunge -= .016;
    const br = still ? 0 : m.k === 'mimic' ? Math.sin(T * 9) * 2.2 : Math.sin(T * 3.2 + m.ph), sq = m.flash > 0 ? .1 : 0, lg = m.lunge > 0 ? m.lunge * .5 : 0, wave = still ? 0 : m.k === 'yellow' ? Math.sin(T * 15) * .55 : m.k === 'mimic' ? 0 : m.run ? Math.sin(T * 14) * .1 : m.k === 'blue' ? Math.sin(T * 4 + m.ph) * .1 : Math.sin(T * 3.4 + m.ph) * .09 + lg, tilt = still ? 0 : m.k === 'yellow' ? Math.max(-.35, Math.min(.35, (m.tx - m.x) * .006)) : Math.sin(T * 1.6 + m.ph) * .035;
    const jig = m.flash > 0 ? (Math.random() - .5) * 5 : 0, sx = 1 - br * .022 + sq + lg * .3, sy = 1 + br * .028 - sq + lg * .3, hh = h * (/(red|purple)_4$/.test(p) ? .88 : 1);
    this.wavy(i, x + jig, feet, hh, wave, sx, sy, tilt, ghost ? .16 : 1); if (ghost) return; const over = (col, al) => {const q = this.sil(p, m.h * 1.1, col); if (q) this.wavy(q, x + jig, feet, hh, wave, sx, sy, tilt, al)};
    if (still) over('#8fdcff', .62); else if (m.slow > 0) over('#58b8ff', .28); if (m.rage && !still) over('#ff2a1a', .16 + .1 * Math.sin(this.T * 9)); if (m.flash > 0) over('#ffffff', Math.min(.85, m.flash * 7));
    if (m.burn > 0 && !still) {over('#ff6a1a', .16 + .08 * Math.sin(this.T * 14)); if (this.run && Math.random() < .3) this.p({x: x + (Math.random() - .5) * h * .6, y: feet - Math.random() * h * .6, vy: -70, c: Math.random() < .5 ? '#ffd23a' : '#ff7a1f', s: 11, t: .45, d: .45})}
    if (m.k === 'boomer' && this.run && Math.random() < .35) this.p({x: x + hh * .36, y: feet - hh * .97, vx: (Math.random() - .5) * 60, vy: -40, c: '#ffd23a', s: 8, t: .3, d: .3});
    if (m.crown) {const q = this.spr('ui/crown', 40), z = hh * .3; if (q) c.drawImage(q, x - z * q.u / 2, feet - hh - z * .62 + br, z * q.u, z)}
    if (!m.boss) this.bar(m, x, feet - hh - (m.crown ? hh * .2 : 0) - 9, s);
    else {const z = 46 + 4 * Math.sin(this.T * 6), e = this.spr('ui/' + ELI[m.el], 52), yy = Math.max(128, feet - hh - 6); if (e) {c.globalAlpha = 1; c.drawImage(this.glow(ELC[m.el]), x - z, yy - z, z * 2, z * 2); c.drawImage(e, x - z / 2, yy - z / 2, z, z)}}
  },
  rockOf: m => ({boomer: 'orange', golem: 'yellow', shaman: 'green', mimic: 'yellow', chameleon: EL[m.el]})[m.k] || m.k,
  bar(m, x, y, s) {
    const c = this.c, w = (m.mini ? 26 : m.need ? 56 : 44) * s, el = m.any ? [] : m.need || [m.el]; if (m.any && m.hp >= m.max) return; y = Math.max(14, y); const z = (m.mini ? 14 : 21) * s;
    c.globalAlpha = 1; c.fillStyle = '#231428'; c.beginPath(); c.roundRect(x - w / 2 - 2, y - 4, w + 4, 9, 4.5); c.fill(); const f = Math.max(0, m.hp / m.max); c.fillStyle = m.any ? '#ffb04a' : m.need ? '#c98bff' : ELC[m.el]; c.beginPath(); c.roundRect(x - w / 2, y - 2, Math.max(5, w * f), 5, 2.5); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x - w / 2 + 2, y - 1.5, Math.max(1, w * f - 4), 1.6);
    if (m.arm > 0) {c.fillStyle = '#dfeaf2'; c.beginPath(); c.roundRect(x - w / 2, y - 2, w * m.arm / m.armMax, 5, 2.5); c.fill()}
    el.forEach((e, k) => {const i = this.spr('ui/' + ELI[e], 24); if (i) c.drawImage(i, x - w / 2 - z * .75 + k * z * .95 - (el.length - 1) * z * .1, y - z * .5, z, z)});
  },
  sling(n) {
    const c = this.c, b = this.b, x = b.xs(n), H = this.H, l = b.sl[n], lock = n >= b.have; let d = null; for (const q of this.drags.values()) if (q.i === n) d = q;
    const h = 108, by = H - 10, i = this.spr(`sling/${EL[n]}${look(l)}`, h), r = this.rec[n], wob = r > 0 ? Math.sin(r * 26) * r : 0; if (!i) return;
    const hint = b.L < 4 && !b.endless && !d && !lock && b.cd[n] <= 0 && b.mon.some(m => m.y > 0 && (m.need || [m.el]).includes(n)); if (hint || b.fever > 0) {const z = 120 + Math.sin(this.T * 6) * 14; c.globalAlpha = .55; c.drawImage(this.glow(b.fever > 0 ? `#${['ff5a2c', '46b8ff', '58d64a', 'ffd21f'][(n + Math.floor(this.T * 8)) % 4]}` : ELC[n]), x - z / 2, H - 80 - z / 2, z, z)}
    const w = h * i.u, lean = d ? Math.max(-.16, Math.min(.16, -d.dx * .0022)) : wob * .05; c.save(); c.globalAlpha = lock ? .4 : 1; c.translate(x, by); c.rotate(lean); if (lock) c.filter = 'none';
    const tx = Math.min(24, w * .33), ty = -h * (l > 8 ? .74 : .87), jam = b.jam[n] > 0, cd = b.cd[n], ready = 1 - Math.max(0, cd) / ((b.cdMax && b.cdMax[n]) || .8);
    let px = 0, py = ty + 17; if (d) {px += d.dx * .62; py += Math.max(-6, d.dy * .62)} py -= wob * 15;
    const band = (sx, col, wd) => {c.strokeStyle = col; c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx * tx, ty); c.quadraticCurveTo(sx * tx * .75 + px * .3, (ty + py) / 2 + (d ? 0 : 5), px + sx * 9, py + 2); c.stroke()};
    if (!lock) {band(-1, '#3a2016', 5.6); band(-1, '#9a5b34', 3)} c.drawImage(i, -w / 2, -h, w, h); if (lock) {c.restore(); this.padlock(x, H - 56, n + 1); return} band(1, '#3a2016', 5.6); band(1, '#b06c40', 3);
    c.fillStyle = '#3a2016'; c.beginPath(); c.ellipse(px, py + 6, 14.5, 9.5, 0, 0, 7); c.fill(); c.fillStyle = '#7d4526'; c.beginPath(); c.ellipse(px, py + 5.5, 12.5, 7.5, 0, 0, 7); c.fill();
    const o = this.spr('orb/' + EL[n], 40); if (o && !jam) {const z = 31 * Math.pow(Math.max(0, Math.min(1, ready)), .6) * (1 + .05 * Math.sin(this.T * 5 + n)); if (z > 3) {const oh = n ? z : z * 1.35; if (ready >= 1) {c.globalAlpha = .7; const g = 62 + (d ? d.n * .3 : 0); c.drawImage(this.glow(ELC[n]), px - g / 2, py - g / 2, g, g)} c.globalAlpha = ready < 1 ? .75 : 1; c.drawImage(o, px - oh * o.u / 2, py + z / 2 - oh, oh * o.u, oh)}}
    c.restore(); if (jam) {this.zig(x - 22, H - 96, x + 22, H - 60, '#e4ff6b', 2.4); this.zig(x + 20, H - 98, x - 20, H - 50, '#ffffff', 1.6)}
  },
  padlock(x, y, lv) {const c = this.c; c.lineWidth = 9; c.strokeStyle = '#2a1530'; c.beginPath(); c.arc(x, y - 8, 9, Math.PI, 0); c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#dfe6f2'; c.stroke(); c.fillStyle = '#2a1530'; c.beginPath(); c.roundRect(x - 17, y - 9, 34, 27, 8); c.fill(); c.fillStyle = '#ffc233'; c.beginPath(); c.roundRect(x - 14, y - 6, 28, 21, 6); c.fill(); this.text('LV ' + lv, x, y + 5, 11, '#fff')},
  zig(x, y, x2, y2, col, w) {const c = this.c, n = 7; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); for (let i = 1; i < n; i++) c.lineTo(x + (x2 - x) * i / n + (Math.random() - .5) * 20, y + (y2 - y) * i / n + (Math.random() - .5) * 20); c.lineTo(x2, y2); c.stroke()},
  aim(d) {
    if (!d.ok) return; const c = this.c, b = this.b, v = this.dir(d); let x = b.xs(d.i), y = b.slingY, vx = v.x, vy = v.y, far = 300 + b.sl[d.i] * 45, hit = null; const col = b.canFire(d.i) ? ELC[d.i] : '#aeb4c0'; const off = this.T * 60 % 17;
    const w = b.windX; for (let s = 0; s < far; s += 4) {vx += w / 660 * 4 / 660; x += vx * 4; y += vy * 4; if (x < 12 || x > 388) {vx *= -1; x = Math.max(12, Math.min(388, x))} hit = b.mon.find(m => m.y > -20 && !b.hidden(m) && Math.hypot(m.x - x, m.y - y) < m.r + 9); if (hit) break; const q = (s - off + 170) % 17; if (s > 14 && q < 4) {const z = 5.2 * (1 - s / far * .6); c.globalAlpha = .95 * (1 - s / far * .75); c.fillStyle = '#2a1530'; c.beginPath(); c.arc(x, y, z + 1.6, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, z, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - z * .25, y - z * .3, z * .38, 0, 7); c.fill()}}
    c.globalAlpha = 1; if (hit) {const ok = b.fever > 0 || hit.any || d.i === 3 && (hit.slow > 0 || hit.frz > 0) && !hit.boss || d.i === 2 && hit.burn > 0 && !hit.boss || (hit.need || [hit.el]).includes(d.i), i = this.need('fx/aim_sheet'), cw = i.naturalWidth / 4, ch = i.naturalHeight * .5, z = hit.r * 2.9 * (1 + .05 * Math.sin(this.T * 9)); if (i.ok) {c.save(); c.translate(hit.x, hit.y); c.rotate(this.T * .9); c.globalAlpha = ok ? .95 : .35; c.drawImage(i, cw * d.i, 0, cw, ch, -z / 2, -z / 2, z, z * ch / cw); c.restore()} if (!ok) this.text('✕', hit.x, hit.y, 40, '#ff5a4d')}
  },
  hero() {
    const b = this.b, c = this.c, K = b.skill, lk = look(b.hero), p = 'hero/' + lk, i = this.spr(p, 150), at = this.heroAt(); if (!i) return; const away = K && K.t > .55 && K.t < K.dur - .05, h = Math.min(104, 132 / i.u);
    if (!away) {
      const full = b.charge >= 100, hop = Math.sin(this.heroHop * Math.PI) * 11 + (full ? Math.abs(Math.sin(this.T * 5)) * 7 : 0), foot = at.y - (104 - h) * .55, y = foot - hop, br = Math.sin(this.T * 2.6);
      if (full) {const z = 170 + 16 * Math.sin(this.T * 7); c.globalAlpha = .8; c.drawImage(this.glow('#ffd21f'), at.x - z / 2, y - h * .6 - z / 2, z, z); c.globalAlpha = 1}
      let aim = 0; for (const d of this.drags.values()) if (d.ok) aim = this.dir(d).x; this.look = (this.look || 0) + (aim - (this.look || 0)) * .15; const thr = this.thr > 0 ? this.thr : 0;
      this.wavy(i, at.x, y - (lk > 7 ? 10 + br * 4 : 0), h, br * (lk > 5 ? .012 : .035) + thr * .3, 1 - br * .012 + thr * .06, 1 + br * .018 - Math.abs(this.look) * .03 + thr * .05, this.look * .16);
      if (b.hp < b.maxHp * .25 && b.on === 'play') {const q = this.sil(p, 150, '#ff3a1a'); if (q) this.wavy(q, at.x, y - (lk > 7 ? 10 + br * 4 : 0), h, br * .035, 1, 1, this.look * .16, .22 + .14 * Math.sin(this.T * 8))}
      this.ringBar(at.x, b.wallY - 5, b.charge / 100, full); if (full && b.on === 'play') this.text('TAP DANI!', at.x, b.wallY - 22, 18 + Math.sin(this.T * 9) * 1.5, '#ffe14a');
    } else {   // Dani on the move
      const t = K.t, w = 146; let x = 200, y = this.H * .4, a = 0;
      if (K.kind === 'fly') {const f = (t - .75) / 1.1; x = -60 + f * 520; y = 128 + Math.sin(f * 6) * 8; for (const q of K.hits) if (!q.done && t > q.at - .25) {const u = 1 - (q.at - t) / .25; c.fillStyle = '#33272f'; c.beginPath(); c.arc(q.m.x, 135 + (q.m.y - 135) * u * u, 9, 0, 7); c.fill()}}
      else if (K.kind === 'ride') {const f = (t - .55) / .9; x = -90 + f * 590; y = b.wallY - 40 + Math.abs(Math.sin(t * 16)) * -14; this.spray(x - 40, b.wallY + 10, '#e8d2a8', 1, 90, {g: -20, s: 18, t: .4})}
      else if (K.kind === 'nova') {y = this.H * .46; const f = Math.min(1, (t - .55) / .4); if (t > .9 && !K.flash) {K.flash = 1; ['#c98bff', '#8fe0ff', '#ffd84a'].forEach((q, n) => this.ring(200, y, 420 - n * 70, q, .7 + n * .1, 18)); this.jolt(12)} a = 0; const z = 300 * f; c.globalAlpha = .8; c.drawImage(this.glow('#b98bff'), x - z, y - z, z * 2, z * 2); c.globalAlpha = 1}
      else {const hs = K.hits; let k = 0; while (k < hs.length && hs[k].done) k++; const A = k ? hs[k - 1].m : {x: 200, y: at.y - 50}, B = k < hs.length ? hs[k].m : {x: 200, y: at.y - 50}, t0 = k ? hs[k - 1].at : .55, t1 = k < hs.length ? hs[k].at : K.dur; const f = Math.max(0, Math.min(1, (t - t0) / Math.max(.01, t1 - t0))), e = f * f * (3 - 2 * f); x = A.x + (B.x - A.x) * e; y = A.y + (B.y - A.y) * e; a = (B.x - A.x) * .0016 * Math.sin(f * 3.14)}
      (this.trail = this.trail || []).push({x, y}); if (this.trail.length > 6) this.trail.shift(); this.trail.forEach((q, n) => {c.globalAlpha = .1 * n; c.drawImage(i, q.x - w * i.u / 2, q.y - w / 2, w * i.u, w)}); c.globalAlpha = 1; c.save(); c.translate(x, y); c.rotate(a); if (K.kind === 'fly' || K.kind === 'ride') c.scale(-1, 1); c.drawImage(i, -w * i.u / 2, -w / 2, w * i.u, w); c.restore();
    }
  },
  ringBar(x, y, f, full) {const c = this.c, w = 74; c.fillStyle = '#231428'; c.beginPath(); c.roundRect(x - w / 2 - 2.5, y - 1, w + 5, 11, 5.5); c.fill(); if (f > .02) {c.fillStyle = full ? '#ffd21f' : '#ff9d2c'; c.beginPath(); c.roundRect(x - w / 2, y + 1.4, Math.max(6, w * f), 6.2, 3.1); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x - w / 2 + 3, y + 2.4, Math.max(0, w * f - 6), 1.7)}},
  draw() {
    const c = this.c, b = this.b, S = this.S, H = this.H; c.setTransform(S, 0, 0, S, this.ox, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; const sh = this.shake; c.save(); if (sh > .3) c.translate((Math.random() - .5) * sh, (Math.random() - .5) * sh); if (this.z > .01) {const k = 1 + this.z * .22, X = Math.max(60, Math.min(340, this.zx)), Y = Math.max(140, Math.min(H * .7, this.zy)); c.translate(X, Y); c.scale(k, k); c.translate(-X, -Y)}
    this.back(); this.ambient();
    // the line that must hold
    const low = b.mon.some(m => m.y > b.wallY - 170); if (low) {c.globalAlpha = .28 + .2 * Math.sin(this.T * 9); const g = c.createLinearGradient(0, b.wallY - 60, 0, b.wallY + 10); g.addColorStop(0, 'rgba(255,60,40,0)'); g.addColorStop(1, 'rgba(255,60,40,1)'); c.fillStyle = g; c.fillRect(-10, b.wallY - 60, W + 20, 70); c.globalAlpha = 1}
    if (b.shield > 0) {const g = c.createLinearGradient(0, b.wallY - 34, 0, b.wallY + 12); g.addColorStop(0, 'rgba(120,220,255,0)'); g.addColorStop(.86, 'rgba(120,220,255,.42)'); g.addColorStop(.9, 'rgba(235,250,255,.85)'); g.addColorStop(1, 'rgba(120,220,255,0)'); c.globalAlpha = .6 + .15 * Math.sin(this.T * 4); c.fillStyle = g; c.fillRect(-10, b.wallY - 34, W + 20, 46); c.globalAlpha = 1}
    for (const m of b.mon.slice().sort((p, q) => p.y - q.y)) this.monster(m);
    for (const g of this.ghosts) {const m = g.m, p = 'mon/' + (m.k === 'chameleon' ? 'chameleon_' + m.el : m.k) + (m.k === 'red' || m.k === 'purple' ? '_5' : ''), i = this.spr(p, m.h * 1.1); if (!i) continue; const f = g.t / g.d, z = m.h * this.scale(g.y) * (1 - f * .45); c.save(); c.translate(g.x, g.y); c.rotate(g.a * (m.boss ? .3 : 1)); c.globalAlpha = Math.min(1, (1 - f) * 2); c.drawImage(i, -z * i.u / 2, -z / 2, z * i.u, z); c.restore()}
    if (this.dim > .02) {c.globalAlpha = this.dim; c.fillStyle = '#1b0f2a'; c.fillRect(-20, -20, W + 40, H + 40); c.globalAlpha = 1}
    this.hero(); for (let n = 0; n < 4; n++) this.sling(n); if (this.run) for (const d of this.drags.values()) this.aim(d);
    for (const q of b.kits) {const i = this.spr('ui/kitten', 84), z = 74 + 3 * Math.sin(q.t * 3); if (i) {c.save(); c.translate(q.x, q.y); c.rotate(Math.sin(q.t * 1.3) * .12); c.drawImage(i, -z / 2, -z / 2, z, z); c.restore()}}
    for (const q of b.items) {const i = this.spr('ui/gift', 60), z = 54 + 4 * Math.sin(q.t * 6); if (i) {c.save(); c.translate(q.x, q.y); c.rotate(Math.sin(q.t * 3) * .16); c.drawImage(i, -z * i.u / 2, -z / 2, z * i.u, z); c.restore()}}
    this.darts(); if (b.wind) this.windy();
    for (const q of b.bolts) {const hy = MON[q.k].need.length === 2, row = hy ? {purple: 0, orange: 1, cyan: 2, lime: 3}[q.k] : MON[q.k].any ? 0 : MON[q.k].need[0], i = this.need(hy ? 'fx/enemy_hybrid' : 'fx/enemy_primary'); const col = ELC[MON[q.k].need[0]], z = 58 + 5 * Math.sin(this.T * 20); c.globalAlpha = .8; c.drawImage(this.glow(col), q.x - z / 2, q.y - z / 2, z, z); c.globalAlpha = 1; if (i.ok) {const s = i.naturalWidth / 4; c.save(); c.translate(q.x, q.y); c.rotate(Math.PI * .28 + Math.sin(q.t * 6) * .08); c.drawImage(i, s, row * s, s, s, -31, -31, 62, 62); c.restore()}}
    for (const s of b.shots) {const z = this.scale(s.y) * (s.side ? .85 : 1), col = ELC[s.el]; c.globalCompositeOperation = 'lighter'; for (let k = 6; k > 0; k--) {const g = 40 * z * (1 - k / 9); c.globalAlpha = .5 * (1 - k / 7.5); let tx = s.x - s.vx * .011 * k, ty = s.y - s.vy * .011 * k; if (tx < 6) tx = 12 - tx; if (tx > 394) tx = 788 - tx; c.drawImage(this.glow(col), tx - g / 2, ty - g / 2, g, g)} c.globalAlpha = .9; c.drawImage(this.glow(col), s.x - 32 * z, s.y - 32 * z, 64 * z, 64 * z); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; const i = this.spr('orb/' + EL[s.el], 40); if (i) {const q = 31 * z, qh = s.el ? q : q * 1.35; c.save(); c.translate(s.x, s.y); c.rotate(s.el ? this.T * 9 : Math.atan2(s.vy, s.vx) + Math.PI / 2 + Math.PI); c.drawImage(i, -qh * i.u / 2, -qh + q / 2, qh * i.u, qh); c.restore()} if (this.run) this.trailBit(s, col)}
    this.effects(); this.touchHint(); c.restore();
    if (this.hurtT > 0 || b.hp < b.maxHp * .28 && b.on === 'play') {const a = Math.max(this.hurtT, b.hp < b.maxHp * .28 ? .22 + .1 * Math.sin(this.T * 5) : 0), g = c.createRadialGradient(200, H / 2, H * .3, 200, H / 2, H * .62); g.addColorStop(0, 'rgba(255,30,20,0)'); g.addColorStop(1, `rgba(255,30,20,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H)}
    if (b.fever > 0) {const q = Math.min(1, b.fever), h = this.T * 160 % 360; c.globalAlpha = .5 * q; c.lineWidth = 16; const g = c.createLinearGradient(0, 0, W, H); for (let k = 0; k < 6; k++) g.addColorStop(k / 5, `hsl(${(h + k * 60) % 360} 100% 65%)`); c.strokeStyle = g; c.strokeRect(0, 0, W, H); c.globalAlpha = 1}
  },
  trailBit(s, col) {   // the look bought in the shop
    const k = Save.d.trail, r = Math.random; if (r() > (k === 'spark' ? .5 : .75)) return; const o = {x: s.x + (r() - .5) * 8, y: s.y + (r() - .5) * 8, vx: (r() - .5) * 60, vy: 40, f: .95};
    if (k === 'bubble') this.p({...o, k: 'bub', c: col, s: 5 + r() * 7, t: .6, d: .6, g: -60}); else if (k === 'heart') this.p({...o, k: 'hrt', c: '#ff6aa8', s: 11, t: .55, d: .55, a: (r() - .5) * .8}); else if (k === 'rainbow') this.p({...o, vx: 0, vy: 0, c: ['#ff5a2c', '#ffd21f', '#58d64a', '#46b8ff', '#c98bff'][Math.floor(this.T * 24) % 5], s: 15, t: .5, d: .5}); else if (k === 'galaxy') this.p({...o, k: 'str', c: r() < .5 ? '#ffe98a' : '#c9a0ff', s: 7 + r() * 6, t: .7, d: .7, va: 5}); else this.p({...o, c: col, s: 9, t: .35, d: .35});
  },
  darts() {   // what Dani throws himself: yarn, slashes, rockets, stars
    const c = this.c, b = this.b, h = look(b.hero); for (const q of b.darts) {if (q.t < 0) continue; c.save(); c.translate(q.x, q.y); c.scale(1.25, 1.25);
      if (h < 2) {c.rotate(this.T * 12); c.fillStyle = '#2a1530'; c.beginPath(); c.arc(0, 0, 9.5, 0, 7); c.fill(); c.fillStyle = h ? '#7ad0ff' : '#ff8ab8'; c.beginPath(); c.arc(0, 0, 7.6, 0, 7); c.fill(); c.strokeStyle = '#ffffffb0'; c.lineWidth = 1.5; for (const r of [-3, 0, 3]) {c.beginPath(); c.arc(r, 0, 6, -.9, .9); c.stroke()}}
      else if (h < 8) {c.rotate(q.a || 0); const g = q.i % 2 && h === 7; c.globalAlpha = .55; c.drawImage(this.glow(g ? '#7fd8ff' : '#ffd84a'), -28, -28, 56, 56); c.globalAlpha = 1; const z = 15 + h; for (const [col, k] of [[g ? '#46b8ff' : h > 5 ? '#ffb21f' : '#8fd0ff', 1], ['#ffffff', .62]]) {c.fillStyle = col; c.beginPath(); c.moveTo(-z * .3, -z * k); c.quadraticCurveTo(z * 1.15 * k, 0, -z * .3, z * k); c.quadraticCurveTo(z * .35 * k, 0, -z * .3, -z * k); c.fill()}}
      else {c.rotate(q.a || 0); c.globalAlpha = .8; c.drawImage(this.glow(h > 9 ? '#c98bff' : '#ff9d2c'), -26, -26, 52, 52); c.globalAlpha = 1; if (h > 9) {c.fillStyle = '#fff'; c.rotate(this.T * 8); c.beginPath(); for (let i = 0; i < 10; i++) {const r = i % 2 ? 4.5 : 11; c.lineTo(Math.cos(i * .628) * r, Math.sin(i * .628) * r)} c.fill()} else {c.fillStyle = '#2a1530'; c.beginPath(); c.roundRect(-12, -5.5, 24, 11, 5); c.fill(); c.fillStyle = '#f2f5fb'; c.beginPath(); c.roundRect(-10, -3.6, 15, 7.2, 3); c.fill(); c.fillStyle = '#ff4a3a'; c.beginPath(); c.arc(6, 0, 4, 0, 7); c.fill()}}
      c.restore(); if (this.run && Math.random() < .5) this.p({x: q.x, y: q.y, c: h > 9 ? '#c98bff' : '#ffd84a', s: 6, t: .25, d: .25})}
  },
  windy() {const c = this.c, w = this.b.windX, n = Math.abs(w) / 330; c.save(); c.strokeStyle = '#fff'; c.lineCap = 'round'; for (let i = 0; i < 16; i++) {const L = 40 + i % 5 * 18, sp = Math.sign(w) * (260 + i * 22), x = ((i * 97 + this.T * sp) % 520 + 520) % 520 - 60, y = 70 + (i * 131) % (this.b.wallY - 90); c.globalAlpha = .5 * n; c.lineWidth = 1.5 + i % 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - Math.sign(w) * L * .5, y - 5, x - Math.sign(w) * L, y); c.stroke()} c.restore(); c.globalAlpha = 1},
  effects() {
    const c = this.c;
    for (const f of this.fx) {
      const q = f.t / f.d; if (f.t < 0) continue;
      if (f.ring) {const e = 1 - Math.pow(1 - q, 3); c.globalAlpha = 1 - q; c.strokeStyle = f.c; c.lineWidth = f.w * (1 - q) + .5; c.beginPath(); c.arc(f.x, f.y, f.r * e, 0, 7); c.stroke()}
      else if (f.bolt) {c.globalAlpha = 1 - q; this.zig(f.x, f.y, f.x2, f.y2, '#ffd21f', 7 * (f.w || 1) * .8); this.zig(f.x, f.y, f.x2, f.y2, '#ffffff', 2.4)}
      else if (f.beam) {c.globalAlpha = 1 - q; c.strokeStyle = '#8dff7a'; c.lineWidth = 7 * (1 - q); c.lineCap = 'round'; c.beginPath(); c.moveTo(f.x, f.y); c.quadraticCurveTo((f.x + f.x2) / 2, Math.min(f.y, f.y2) - 40, f.x2, f.y2); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke()}
      else if (f.cut) {c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.globalAlpha = 1 - q * q; const n = f.cut, L = f.s * .62 * Math.min(1, q * 4); for (let k = 0; k < n; k++) {const o = (k - (n - 1) / 2) * 19; for (const [col, w] of [['#ff9d2c', 13], ['#fff6cf', 7]]) {c.fillStyle = col; c.beginPath(); c.moveTo(-L, o - L * .55); c.quadraticCurveTo(w, o - w, L, o + L * .55); c.quadraticCurveTo(-w, o + w, -L, o - L * .55); c.fill()}} c.restore()}
      else {const i = this.need('fx/' + f.f); if (!i.ok) continue; const n = f.c1 - f.c0 + 1, k = f.c0 + Math.min(n - 1, Math.floor(q * n)), s = i.naturalWidth / 4, z = f.s * (.8 + .35 * q); c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.globalAlpha = q > .7 ? (1 - q) / .3 : 1; c.drawImage(i, k * s, f.row * s, s, s, -z / 2, -z / 2, z, z); c.restore()}
    }
    for (const p of this.parts) {const q = Math.min(1, p.t / p.d * 1.6); c.globalAlpha = q; if (p.k === 'bub') {c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.fillStyle = p.c + '55'; c.beginPath(); c.arc(p.x, p.y, p.s * (1.2 - q * .4), 0, 7); c.fill(); c.stroke()} else if (p.k === 'hrt') {c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(p.s / 12, p.s / 12); c.fillStyle = p.c; c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-14, -2, -7, -12, 0, -5); c.bezierCurveTo(7, -12, 14, -2, 0, 8); c.fill(); c.restore()} else if (p.k === 'str') {c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.beginPath(); for (let i = 0; i < 8; i++) {const r = i % 2 ? p.s * .3 : p.s; c.lineTo(Math.cos(i * .785) * r, Math.sin(i * .785) * r)} c.fill(); c.restore()} else if (p.k === 'bit') {c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.s / 2, -p.s / 2.6, p.s, p.s / 1.3); c.restore()} else {const z = p.s * 2.2 * (.4 + .6 * q); c.drawImage(this.glow(p.c), p.x - z / 2, p.y - z / 2, z, z)}}
    c.globalAlpha = 1; const ci = this.spr('ui/hud_coin', 24); if (ci) for (const k of this.coins) {if (k.t < 0) continue; const f = k.t / k.d, a = Math.min(1, f * 2.4), e = Math.max(0, (f - .35) / .65), g = e * e, x0 = k.x + k.ax * Math.sin(a * 1.57), y0 = k.y + k.ay * Math.sin(a * 1.57); const x = x0 + (300 - x0) * g, y = y0 + (30 - y0) * g; c.drawImage(ci, x - 9, y - 9, 18, 18)}
    for (const p of this.pops) {const q = p.t / p.d, z = q < .14 ? .5 + q / .14 * .75 : q < .24 ? 1.25 - (q - .14) * 2.5 : 1; this.text(p.s, p.x, p.y - 30 * (1 - Math.pow(1 - q, 2)), p.z * z, p.c, q > .65 ? (1 - q) / .35 : 1)}
  },
  touchHint() {   // first level: a paw shows how to pull
    const b = this.b; if (b.L !== 1 || b.endless || this.fired > 1 || b.on !== 'play' || !this.run) return; const m = b.mon.filter(q => q.y > 30).sort((p, q) => q.y - p.y)[0]; if (!m || this.drags.size) {if (this.drags.size) this.text('Aim, then let go!', 200, b.wallY - 130, 24, '#fff'); return}
    const c = this.c, t = this.T % 2 / 2, e = Math.min(1, t * 1.6), a = Math.atan2(m.x - b.xs(0), b.slingY - m.y), x = b.xs(0) - Math.sin(a) * 62 * e + 4, y = this.H - 96 + Math.cos(a) * 62 * e; c.globalAlpha = t > .8 ? (1 - t) * 5 : 1; c.save(); c.translate(x, y + 14); c.rotate(-.25);
    c.fillStyle = '#2a1530'; const pad = (g) => {c.beginPath(); c.ellipse(0, 9, 15 + g, 13 + g, 0, 0, 7); for (const [px, py] of [[-15, -5], [-6, -14], [6, -14], [15, -5]]) {c.moveTo(px + 6 + g, py); c.ellipse(px, py, 5.6 + g, 7 + g, 0, 0, 7)} c.fill()}; pad(3.2); c.fillStyle = '#fff'; pad(0); c.restore(); c.globalAlpha = 1; this.text('Pull down and let go!', 200, b.wallY - 130, 24, '#fff');
  },
};
