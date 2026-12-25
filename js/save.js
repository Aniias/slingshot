// Progress: kept in the browser's storage, and in the Android app a second copy in the app itself.
const Save = {
  key: 'dani_slingshot_v3',
  fresh: () => ({v: 3, n: 0, lvl: 1, stars: {}, coins: 200, gems: 10, sl: [1, 1, 1, 1], hero: 0, pw: {bomb: 2, triple: 2, boost: 2, shield: 2}, seen: {}, daily: {d: '', i: 0}, ads: {n: 0, d: '', c: {}}, pig: 0, chest: {t: 0, i: 0}, fail: {L: 0, n: 0}, first: '', offers: 0, trail: 'spark', trails: ['spark'], dbl: false, noAds: false, own: {}, tok: [], set: {mus: true, sfx: true, vib: true}, endless: 0, ms: {d: '', l: []}, st: {}, tr: {}}),
  load() {
    const read = t => {try {const o = JSON.parse(t); return o && o.v === 3 ? o : null} catch (e) {return null}};
    let a = null, b = null; try {a = read(localStorage.getItem(this.key))} catch (e) {} try {b = window.App ? read(App.loadText()) : null} catch (e) {}
    const s = a && b ? (a.n >= b.n ? a : b) : a || b, f = this.fresh(); this.d = f;
    if (s) {this.d = Object.assign(f, s); const g = this.fresh(); for (const k of ['pw', 'daily', 'ads', 'set', 'chest', 'fail']) this.d[k] = Object.assign(g[k], s[k])}
  },
  put() {this.d.n++; const t = JSON.stringify(this.d); let ok = true; try {localStorage.setItem(this.key, t)} catch (e) {ok = false} try {if (window.App) {App.saveText(t); ok = true}} catch (e) {} return ok},
  wipe() {const k = this.d; this.d = this.fresh(); this.d.n = k.n; for (const q of ['noAds', 'dbl', 'own', 'tok', 'set']) this.d[q] = k[q]; this.put()},   // what was paid for stays
  stars() {return Object.values(this.d.stars).reduce((a, b) => a + b, 0)},
  give(g) {const d = this.d; d.coins += g.coins || 0; d.gems += g.gems || 0; if (g.noAds) d.noAds = true; if (g.dbl) d.dbl = true; if (g.pig) {d.gems += d.pig; d.pig = 0} if (typeof g.pw === 'number') for (const k in d.pw) d.pw[k] += g.pw; else if (g.pw) d.pw[g.pw]++; this.put()},
};
Save.load();
