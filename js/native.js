// The bridge to the Android app. In a browser there is no shop and a sample ad stands in for the real one.
const Native = (() => {
  let n = 0; const wait = {}, app = () => window.App;
  window.appDone = (id, ok) => {wait[id]?.(ok); delete wait[id]};
  const lasting = id => !!PACKS.find(p => p.id === id)?.once;
  const deliver = (id, token, old) => {   // each paid token is handed over once
    const p = PACKS.find(q => q.id === id), d = Save.d; if (!p) return false; if (token && d.tok.includes(token)) return true;
    if (p.once && d.own[id]) {if (token) d.tok.push(token); return Save.put()}
    if (token) {d.tok.push(token); if (d.tok.length > 200) d.tok.shift()} if (p.once) d.own[id] = 1;
    Save.give(old && p.once ? {noAds: p.give.noAds, dbl: p.give.dbl} : p.give); return Save.put();   // bought on another phone: the lasting part comes back
  };
  window.appPaid = (id, token, old) => {if (deliver(id, token, old)) {App.finish(token, !lasting(id)); UI.refresh?.()}};
  window.appPrices = o => {for (const p of PACKS) if (o[p.id]) {p.p = o[p.id]; p.live = true} UI.refresh?.()};
  window.appBack = () => UI.back();
  addEventListener('load', () => app()?.ready(JSON.stringify(PACKS.map(p => p.id))));
  const call = f => new Promise(ok => {wait[++n] = ok; f(n)});
  return {
    here: () => !!app(),
    ad: kind => {Music.el[Music.cur]?.pause(); const r = app() ? call(i => App.showAd(kind, i)) : kind === 'rewarded' ? UI.sampleAd() : Promise.resolve(false); return r.then(v => {Music.go(); return v})},
    buy: id => app()?.realShop() ? call(i => App.buy(id, i)) : app() ? Promise.resolve(deliver(id, '', false) ? 'given' : false) : Promise.resolve('web'),
    privacyNeeded: () => !!app()?.privacyNeeded(), privacy: () => app()?.privacy(),
    policy: () => app() ? App.policy() : window.open('https://aniias.github.io/airniias-policy/dani-slingshot.html', '_blank'),
  };
})();
