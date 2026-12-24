// Sound effects are made here from tones and noise; music is played from files.
const Sound = {
  ac: null, last: {},
  wake() {
    if (!this.ac) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      const c = this.ac = new A(), n = c.sampleRate; this.out = c.createGain(); this.out.gain.value = .55;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; this.out.connect(comp); comp.connect(c.destination);
      this.nb = c.createBuffer(1, n * 1.5, n); const d = this.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const ir = c.createBuffer(2, n * .9, n); for (let ch = 0; ch < 2; ch++) {const q = ir.getChannelData(ch); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3.2)}
      this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .22; this.rev.connect(rg); rg.connect(comp);
    }
    if (this.ac.state === 'suspended') this.ac.resume().catch(() => {});
    Music.go();
  },
  tone(f, d, o = {}) {
    const c = this.ac, t = c.currentTime + (o.at || 0), s = c.createOscillator(), g = c.createGain(); s.type = o.w || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d * (o.st || 1));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v || .2, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(g); g.connect(this.out); if (o.r) g.connect(this.rev); s.start(t); s.stop(t + d + .02);
  },
  noise(d, o = {}) {
    const c = this.ac, t = c.currentTime + (o.at || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; f.type = o.t || 'bandpass'; f.Q.value = o.q || .8; f.frequency.setValueAtTime(o.f || 1200, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v || .25, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(g); g.connect(this.out); if (o.r) g.connect(this.rev); s.start(t, Math.random() * .4, d + .05);
  },
  play(k, a = 0) {
    if (!this.ac || !Save.d.set.sfx || document.hidden) return; const now = this.ac.currentTime; if (now - (this.last[k] ?? -1) < (k === 'pull' ? .05 : .035)) return; this.last[k] = now;
    const T = (...x) => this.tone(...x), N = (...x) => this.noise(...x);
    ({
      click() {T(520, .07, {w: 'triangle', v: .16, to: 760}); N(.03, {f: 3000, v: .06})},
      back() {T(620, .09, {w: 'triangle', v: .14, to: 380})},
      pull() {T(150 + a * 190, .05, {w: 'triangle', v: .07}); N(.04, {f: 700 + a * 900, v: .05, q: 3})},
      fire() {N(.16, {f: 900, to: 3600, v: .26, q: 1}); T(300, .16, {w: 'triangle', v: .22, to: 90}); [() => N(.3, {f: 500, to: 180, v: .2, t: 'lowpass'}), () => T(1500, .2, {v: .06, to: 2400, r: 1}), () => T(420, .12, {w: 'square', v: .04, to: 700}), () => T(1100, .14, {w: 'sawtooth', v: .05, to: 300})][a]()},
      hit() {T(190, .14, {w: 'triangle', v: .34, to: 60}); [() => N(.32, {f: 1400, to: 160, v: .34, t: 'lowpass', r: 1}), () => {[1900, 2500, 3200].forEach((f, i) => T(f, .22, {v: .06, at: i * .025, r: 1})); N(.1, {f: 5200, v: .16})}, () => {N(.14, {f: 700, v: .28, q: 2}); T(260, .12, {w: 'square', v: .06, to: 130})}, () => {N(.16, {f: 4200, to: 1400, v: .22}); T(900, .12, {w: 'sawtooth', v: .09, to: 110})}][a]()},
      crit() {T(880, .3, {w: 'triangle', v: .16, to: 1760, r: 1}); T(1320, .25, {v: .1, at: .04, r: 1})},
      resist() {T(170, .1, {w: 'square', v: .07, to: 110}); N(.06, {f: 500, v: .16})},
      armor() {T(1250, .12, {w: 'square', v: .04, to: 900}); N(.08, {f: 2600, v: .2, q: 4})},
      crack() {N(.35, {f: 1500, to: 220, v: .42, t: 'lowpass', r: 1}); T(110, .2, {w: 'triangle', v: .3, to: 45})},
      kill() {N(.34, {f: 1000, to: 110, v: .36, t: 'lowpass', r: 1}); T(420, .2, {w: 'triangle', v: .16, to: 110}); T(150, .25, {v: .3, to: 45})},
      coin() {T(1180 + a * 30, .09, {w: 'triangle', v: .09}); T(1760 + a * 30, .2, {w: 'triangle', v: .09, at: .055, r: 1})},
      combo() {const f = 392 * Math.pow(2, Math.min(a, 8) / 12 * 2); [1, 1.26, 1.5].forEach((m, i) => T(f * m, .22, {w: 'triangle', v: .12, at: i * .05, r: 1}))},
      fever() {[523, 659, 784, 1046, 1318, 1568].forEach((f, i) => {T(f, .4, {w: 'triangle', v: .13, at: i * .055, r: 1}); T(f / 2, .25, {w: 'sawtooth', v: .04, at: i * .055})}); N(.8, {f: 400, to: 6000, v: .16, r: 1})},
      wall() {T(120, .35, {v: .5, to: 38}); N(.3, {f: 700, to: 90, v: .5, t: 'lowpass'})},
      block() {T(700, .25, {w: 'triangle', v: .16, to: 1200, r: 1}); N(.1, {f: 2400, v: .2, q: 3})},
      pop() {T(700, .09, {w: 'triangle', v: .16, to: 1500}); N(.08, {f: 2500, v: .14})},
      freeze() {[2100, 2800, 3500, 4200].forEach((f, i) => T(f, .3, {v: .045, at: i * .03, r: 1}))},
      zap() {N(.14, {f: 5000, to: 1200, v: .2}); T(1400, .13, {w: 'sawtooth', v: .07, to: 180})},
      jam() {T(220, .35, {w: 'sawtooth', v: .1, to: 80}); N(.3, {f: 3500, to: 600, v: .2})},
      spit() {N(.2, {f: 500, to: 1500, v: .16}); T(240, .14, {w: 'triangle', v: .1, to: 340})},
      roar() {T(95, 1, {w: 'sawtooth', v: .26, to: 48, a: .08, r: 1}); T(71, 1.1, {w: 'square', v: .12, to: 40, a: .1}); N(1, {f: 480, to: 160, v: .4, a: .1, r: 1})},
      boom() {T(100, .7, {v: .6, to: 28}); N(.8, {f: 1600, to: 70, v: .6, t: 'lowpass', r: 1})},
      meow() {T(640, .34, {w: 'triangle', v: .2, to: 420, a: .05, r: 1}); T(960, .28, {w: 'sine', v: .1, to: 1240, st: .4, a: .04}); T(1280, .3, {v: .05, to: 840, a: .05})},
      slash() {N(.18, {f: 5200, to: 900, v: .34, q: 1.4}); T(1500, .1, {w: 'triangle', v: .08, to: 400})},
      gallop() {[0, .09, .18, .36, .45, .54, .72, .81].forEach(t => {T(150, .08, {v: .34, to: 60, at: t}); N(.04, {f: 900, v: .15, at: t})})},
      plane() {T(88, 2, {w: 'sawtooth', v: .13, to: 120, a: .4}); T(132, 2, {w: 'square', v: .05, to: 175, a: .4})},
      nova() {T(120, 1.3, {w: 'triangle', v: .3, to: 900, a: .3, r: 1}); N(1.3, {f: 300, to: 7000, v: .25, a: .5, r: 1})},
      star() {const f = [784, 988, 1318][a] || 784; T(f, .5, {w: 'triangle', v: .2, r: 1}); T(f * 2, .4, {v: .08, at: .03, r: 1}); N(.12, {f: 6000, v: .1})},
      win() {[523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => T(f, i > 5 ? .8 : .24, {w: 'triangle', v: .17, at: i * .11, r: 1}))},
      lose() {[392, 349, 311, 233].forEach((f, i) => T(f, .5, {w: 'triangle', v: .18, at: i * .2, to: f * .94, r: 1}))},
      buy() {[660, 880, 1320].forEach((f, i) => T(f, .25, {w: 'triangle', v: .15, at: i * .07, r: 1})); N(.2, {f: 5000, v: .08, at: .1})},
      no() {T(200, .12, {w: 'square', v: .08}); T(150, .16, {w: 'square', v: .08, at: .1})},
      throw() {N(.1, {f: 1800, to: 3200, v: .1}); T(520, .1, {w: 'triangle', v: .06, to: 820})},
      heart() {T(62, .16, {v: .42, to: 44}); T(58, .18, {v: .34, to: 40, at: .2})},
      wave() {T(294, .3, {w: 'sawtooth', v: .08, r: 1}); T(440, .5, {w: 'sawtooth', v: .08, at: .16, r: 1})},
    })[k]?.();
  },
};
const Music = {
  el: {}, cur: null, base: .42,
  set(k) {if (this.cur === k) return; const old = this.cur; this.cur = k; if (old) this.fade(this.el[old], 0); this.go()},
  go() {
    if (!this.cur || !Sound.ac) return; let a = this.el[this.cur]; if (!a) {a = this.el[this.cur] = new Audio('assets/music/' + this.cur + '.mp3'); a.loop = true; a.volume = 0}
    if (!Save.d.set.mus || document.hidden) {a.pause(); return} if (a.paused) a.play().catch(() => {}); this.fade(a, this.base);
  },
  fade(a, v) {if (!a) return; clearInterval(a.f); a.f = setInterval(() => {const d = v - a.volume; if (Math.abs(d) < .03) {a.volume = v; clearInterval(a.f); if (!v) a.pause()} else a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(d) * .03))}, 40)},
  sync() {for (const k in this.el) if (k !== this.cur || !Save.d.set.mus || document.hidden) this.el[k].pause(); this.go()},
};
document.addEventListener('visibilitychange', () => {Music.sync(); if (document.hidden) {Sound.ac?.suspend?.(); View.autoPause()} else Sound.ac?.resume?.().catch?.(() => {})});
