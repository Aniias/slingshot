// Menus, windows and the numbers over the battle.
const $ = s => document.querySelector(s);
const UI = {
  at: '', cur: null, lastAd: Date.now(), revived: {},
  im: (n, c = '') => `<img src="${AS(`assets/${n}.webp`)}" class="${c}" alt="" draggable="false">`,
  mk(k, c = '') {return this.im('mon/' + (k === 'chameleon' ? 'chameleon_2' : k), c)},
  fmt: n => Math.round(n).toLocaleString('en-US'),
  money() {const d = Save.d; return `<button class="pill" data-go="shop">${this.im('ui/hud_coin')}<span class="cn">${this.fmt(d.coins)}</span></button><button class="pill" data-go="shop">${this.im('ui/hud_gem')}<span class="gn">${this.fmt(d.gems)}</span></button>`},
  screen(h, cls = '') {const s = $('#screen'); s.innerHTML = `<div class="scr ${cls}">${h}</div>`},
  modal(h, o = {}) {$('#modal').innerHTML = `<div class="veil"><div class="wr">${o.x ? '<button class="x" data-do="x">✕</button>' : ''}<div class="win">${h}</div></div></div>`; this.onx = o.x || null},
  shut() {$('#modal').innerHTML = ''; this.onx = null},
  toast(t) {const e = $('#toast'); e.textContent = t; e.classList.toggle('play', this.at === 'play' && !$('#modal').innerHTML); e.classList.add('on'); clearTimeout(this.tt); this.tt = setTimeout(() => e.classList.remove('on'), 2100)},
  go(k, ...a) {this.shut(); this.wipe(); this.from = this.at; this.at = k; View.show = k === 'play'; if (k !== 'play') {View.run = false; this.hud(false); $('#fxl').innerHTML = ''; Music.set(k === 'home' || k === 'title' ? 'menu' : 'world')} this[k](...a)},
  refresh() {if (this.at && this.at !== 'play' && !$('#modal').innerHTML) {const l = $('.list,.map'), y = l?.scrollTop; this[this.at](); const m = $('.list,.map'); if (m && y !== undefined) m.scrollTop = y}},
  wipe() {const w = $('#wipe'); w.classList.remove('on'); void w.offsetWidth; w.classList.add('on')},
  // ---------- start page and main menu ----------
  sky() {return `<div class="rays"></div>${[0, 1, 2].map(i => `<div class="cloud" style="top:${[9, 25, 40][i]}%;animation-duration:${[46, 62, 38][i]}s;animation-delay:-${[10, 40, 22][i]}s;--z:${[1, .65, .8][i]}"></div>`).join('')}${Array.from({length: 14}, (_, i) => `<i class="spk" style="left:${(i * 37 + 8) % 100}%;animation-delay:-${i * .9}s;animation-duration:${7 + i % 5}s"></i>`).join('')}`},
  logo: '<h1 class="logo"><b data-t="DANI">DANI</b><i data-t="SLINGSHOT">SLINGSHOT</i><em data-t="DEFENDERS">DEFENDERS</em></h1>',
  title() {
    this.screen(`<div class="ttl" data-do="enter">${this.sky()}<div class="tl">${this.logo}<p class="out">Guard the wall. Save the sky.</p></div>
      <div class="cast">${this.im('mon/purple', 'c1')}${this.im('mon/orange', 'c2')}${this.im('mon/yellow', 'c3')}${this.im('mon/blue', 'c4')}${this.im('hero/' + Math.max(5, look(Save.d.hero)), 'ch')}${this.im('mon/red', 'c5')}${this.im('mon/green', 'c6')}</div><div class="tap out">TAP TO START</div></div>`, 'home');
  },
  home() {
    const d = Save.d, gift = d.daily.d !== this.day(), h = HERO[look(d.hero)], L = Math.min(d.lvl, LEVELS), done = this.claims();
    const it = (go, img, n, dot) => `<button class="dk" ${go}>${this.im(img, img.includes('/i_') ? 'rb' : '')}<span>${n}</span>${dot ? `<b class="dot">${dot}</b>` : ''}</button>`;
    this.screen(`${this.sky()}<div class="bar">${this.money()}<span style="flex:1"></span><button class="ico" data-go="settings">${this.im('ui/i_settings')}</button></div>${this.logo}
      <div class="stage">${this.im('mon/yellow', 'm" style="left:3%;top:10%;width:8.4rem;animation-duration:2.2s')}${this.im('mon/blue', 'm" style="right:3%;top:16%;width:8.4rem;animation-delay:-1s')}<button class="hs" data-go="army">${this.im('hero/' + look(d.hero), 'd')}</button><button class="rank" data-go="army"><b>${h.n}</b><span>Rank ${d.hero + 1} · Attack ${Math.round(heroAtk(d.hero))}</span></button></div>
      <div class="foot"><button class="btn big beat" data-do="card" data-l="${L}"><span>${d.lvl > 1 ? 'PLAY' : 'START'}<small>Level ${L} · ${WORLDS[worldOf(L)].name}</small></span></button>
      <div class="row"><button class="btn blue sml" data-go="map">ALL LEVELS</button><button class="btn vio sml ${d.lvl > 10 ? '' : 'off'}" data-do="endless">ENDLESS</button><button class="btn gold sml" data-do="help">HOW TO PLAY</button></div></div>
      <div class="dock">${it('data-go="army"', 'ui/i_armory', 'Armory', this.canUp() ? '!' : '')}${it('data-go="shop"', 'ui/i_shop', 'Shop', this.chestIn() ? '' : 1)}${it('data-go="quests"', 'ui/hud_trophy', 'Missions', done || '')}${it('data-do="daily"', 'ui/emblem_shop', 'Gift', gift ? 1 : '')}${it('data-go="beast"', 'ui/i_monsters', 'Monsters')}</div>`, 'home menu');
    if (gift && d.lvl > 1 && !this.asked) {this.asked = 1; setTimeout(() => this.at === 'home' && !$('#modal').innerHTML && this.daily(), 700)}
  },
  card(L) {   // what waits in this level
    const d = Save.d, w = worldOf(L), b = new Battle({level: L, slings: d.sl, hero: d.hero, H: 860}), ks = (b.type === 'treasure' ? ['mimic'] : [...new Set(b.plans.flat().map(q => q.k))]).sort((p, q) => ORDER.indexOf(p) - ORDER.indexOf(q)), bs = bossOf(L), s = d.stars[L] || 0, weak = d.sl.slice(0, slingsAt(L)).some(l => l < (L < 60 ? 1 + L / 6.5 : 10 + (L - 60) / 11));
    this.modal(`<div class="chead" style="background-image:linear-gradient(#0000 40%,#2a1530aa),url(${AS(`assets/bg/${WORLDS[w].bg}.webp`)})"><h2>Level ${L}</h2><span class="out">${WORLDS[w].name}</span></div>
      ${bs ? '' : `<div class="typ t-${b.type}"><b>${TYPES[b.type].n}</b>${TYPES[b.type].d}</div>`}
      <div class="bigst sm">${[0, 1, 2].map(i => `<span><span class="star ${i < s ? 'on' : ''}" style="display:block"></span></span>`).join('')}</div>
      ${bs ? `<div class="bossr">${bs.map(k => this.mk(k)).join('')}<div><b>BOSS FIGHT</b>${bs.map(k => BOSSN[k]).join(' & ')}</div></div>` : ''}<div class="who">${ks.map(k => `<div>${this.mk(k)}<p>${MON[k].any ? '<em>any</em>' : MON[k].need.map(e => this.im('ui/' + ELI[e])).join('')}</p></div>`).join('')}</div>
      <p>${b.type === 'rescue' ? b.goal + ' kittens to save' : b.left ? Math.round(b.left) + ' seconds' : b.waves + ' waves'}${L > 4 && weak ? ' · <b style="color:#c4321f">Tip: upgrade your slingshots first</b>' : ''}</p><button class="btn wide" style="min-height:6.4rem;font-size:3.2rem" data-do="fight" data-l="${L}">FIGHT!</button>${L > 7 && this.cnt('pow') < ADS.powMax ? `<button class="btn vio wide sml" data-do="freepow" data-l="${L}">${this.adl('+1 POWER')}</button>` : ''}${L > 4 && weak ? '<button class="btn gold wide sml" data-go="army">UPGRADE</button>' : ''}`, {x: () => this.shut()});
  },
  help(i = 0) {
    const P = [['Pull and let go', this.im('orb/red') + this.im('sling/red2_full'), 'Put a finger on a slingshot, pull down, aim and let go. Stones bounce off the sides.'], ['Match the colours', EL.map((e, k) => `<span class="mt">${this.im('ui/' + ELI[k])}${this.im('mon/' + e)}</span>`).join(''), 'Fire beats red, ice beats blue, nature beats green, storm beats yellow.'],
      ['Two-coloured monsters', this.im('ui/elem_fire') + this.im('mon/purple') + this.im('ui/elem_ice'), 'They need both colours, one after the other. The signs next to the bar show what is missing.'], ['Dani fights too!', this.im('hero/5'), 'He attacks on his own. Right hits fill his bar; when it is full, tap him for his special skill. Rank him up in the Armory!'], ['Colour tricks', this.im('ui/elem_ice') + this.im('ui/elem_lightning') + this.im('ui/elem_fire') + this.im('ui/elem_nature'), 'Ice, then storm: SHATTER! Fire, then nature: WILDFIRE! These work on monsters of every colour.'], ['Hold the wall', this.im('ui/hud_heart') + this.im('ui/power_shield') + this.im('ui/power_bomb'), 'When the red bar is empty, the wall falls. Powers at the sides help when it gets tight.']], [t, pic, x] = P[i];
    this.modal(`<h2 style="font-size:3rem">${t}</h2><div class="hp2">${pic}</div><p style="min-height:6.4rem">${x}</p><div class="dots">${P.map((_, k) => `<s class="${k === i ? 'on' : ''}"></s>`).join('')}</div><div class="row" style="width:100%">${i ? `<button class="btn blue" data-do="help" data-i="${i - 1}">BACK</button>` : ''}<button class="btn" style="flex:1" data-do="${i < P.length - 1 ? 'help' : 'x'}" data-i="${i + 1}">${i < P.length - 1 ? 'NEXT' : 'GOT IT!'}</button></div>`, {x: () => this.shut()});
  },
  // ---------- missions and trophies ----------
  daily3() {   // today's three missions
    const d = Save.d, t = this.day(); if (d.ms.d !== t) {const R = rngOf([...t].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)), ks = Object.keys(MISSIONS).filter(k => d.lvl > 6 || k !== 'pop' && k !== 'saved'), l = []; while (l.length < 3) {const k = ks.splice(Math.floor(R() * ks.length), 1)[0], m = MISSIONS[k]; l.push({k, n: Math.round(m.a * (1 + Math.min(d.lvl, 40) * (k === 'kill' ? .04 : k === 'combo' ? .015 : .012))), p: 0, g: 0})} d.ms = {d: t, l}; Save.put()} return d.ms.l;
  },
  track(k, n, max) {const d = Save.d; d.st[k] = max ? Math.max(d.st[k] || 0, n) : (d.st[k] || 0) + n; for (const m of this.daily3()) if (m.k === k && m.p < m.n) {m.p = Math.min(m.n, max ? Math.max(m.p, n) : m.p + n); if (m.p >= m.n) {this.toast('Mission done: ' + MISSIONS[k].n.replace('#', m.n)); Sound.play('buy')}}},
  have(k) {return k === 'stars' ? Save.stars() : Save.d.st[k] || 0},
  claims() {return this.daily3().filter(m => m.p >= m.n && !m.g).length + TROPHIES.filter(t => {const i = Save.d.tr[t.k] || 0; return i < t.t.length && this.have(t.k) >= t.t[i]}).length},
  quests() {
    const pb = (p, n) => `<div class="pb"><i style="width:${Math.min(100, p / n * 100)}%"></i><span>${this.fmt(Math.min(p, n))} / ${this.fmt(n)}</span></div>`;
    this.screen(`<div class="bar"><button class="ico" data-go="back">${this.im('ui/i_back')}</button><h2>Missions</h2>${this.money()}</div><div class="list quest"><div class="sec">Today</div>${this.daily3().map((m, i) => `<div class="card ${m.g ? 'dim' : ''}">${this.im(MISSIONS[m.k].i, 'pic')}<div><h3>${MISSIONS[m.k].n.replace('#', m.n)}</h3>${pb(m.p, m.n)}</div>${m.g ? '<h3 style="padding:0 1rem">DONE</h3>' : `<button class="btn sml ${m.p >= m.n ? 'beat' : 'off'}" data-do="cm" data-i="${i}">${this.im('ui/hud_gem')}${GEMS.mission}</button>`}</div>`).join('')}<div class="sec" style="font-size:1.6rem">All three today: +${GEMS.all3} gems</div>
      <div class="sec">Trophies</div>${TROPHIES.map((t, j) => {const i = Save.d.tr[t.k] || 0, n = t.t[i], h = this.have(t.k); return `<div class="card">${this.im(t.i, 'pic')}<div><h3>${t.n}</h3><div class="pips" style="--c:#ffb21f">${t.t.map((_, q) => `<s class="${q < i ? 'on' : ''}"></s>`).join('')}</div>${n ? `<p>${t.d.replace('#', this.fmt(n))}</p>${pb(h, n)}` : '<p>All four won!</p>'}</div>${n ? `<button class="btn sml ${h >= n ? 'beat' : 'off'}" data-do="ct" data-i="${j}">${this.im('ui/hud_gem')}${GEMS.trophy * (i + 1)}</button>` : this.im('ui/hud_trophy', '" style="width:6rem')}</div>`}).join('')}</div>`);
  },
  day: (o = 0) => {const t = new Date(Date.now() + o * 864e5); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate()},
  gives(g) {return g.gems && g.coins ? [this.im('ui/hud_gem'), `${g.coins} + ${g.gems}`] : g.coins ? [this.im('ui/hud_coin'), this.fmt(g.coins)] : g.gems ? [this.im('ui/hud_gem'), g.gems] : [this.im('ui/' + POW[g.pw].i), 'x1']},
  daily() {
    const a = Save.d.daily, got = a.d === this.day(), keep = got || a.d === this.day(-1), i = keep ? a.i % 7 : 0, now = got ? (a.i + 6) % 7 : i;
    this.modal(`<h2>Daily Gift</h2><div class="days">${DAILY.map((g, k) => {const [p, t] = this.gives(g); return `<div class="${k < now || got && k === now ? 'got' : k === now ? 'now' : ''}">Day ${k + 1}${p}<span>${t}</span></div>`}).join('')}</div>${got ? '<p>Come back tomorrow for the next one!</p>' : '<button class="btn gold wide" data-do="take">TAKE IT!</button>'}`, {x: () => this.shut()});
  },
  take() {const a = Save.d.daily, i = a.d === this.day(-1) ? a.i % 7 : 0; if (a.d === this.day()) return; a.d = this.day(); a.i = i + 1; Save.give(DAILY[i]); Sound.play('win'); this.shut(); this.refresh(); this.toast('Gift added. See you tomorrow!')},
  // ---------- map ----------
  map() {
    const d = Save.d, pos = i => ({x: 20 + Math.sin(i * 1.25 + .5) * 12.2, y: 64.5 - i * 5.75 - (i > 3 ? 1.7 : 0) - (i > 4 ? 1.7 : 0) - (i > 8 ? 1.7 : 0)});
    let h = ''; for (let q = LEVELS / 10 - 1; q >= 0; q--) {
      const w = Math.floor(q / 2), lock = d.lvl <= q * 10; let p = '', t = ''; for (let i = 0; i < 10; i++) {const a = pos(i), L = q * 10 + i + 1, bs = bossOf(L), s = d.stars[L] || 0, st = L === d.lvl ? 'cu' : L < d.lvl ? 'dn' : 'lk', ty = typeOf(L); t += `${i ? 'L' : 'M'}${a.x} ${a.y}`;
        const sign = {rescue: 'ui/kitten', treasure: 'mon/mimic', rush: 'ui/power_boost', horde: 'ui/crown', wind: 'ui/power_multi'}[ty];
        p += `<button class="nd ${st} ${bs ? 'bs' : 'k-' + ty}" style="left:${a.x}rem;top:${a.y}rem" data-lv="${L}">${bs ? this.mk(bs[0]) + `<span>${L}</span>` : L}${sign ? this.im(sign, 'sg') : ''}${L === d.lvl ? this.im('hero/' + look(d.hero), 'me') : ''}${L < d.lvl ? `<span class="st">${[1, 2, 3].map(k => `<span class="star ${k <= s ? 'on' : ''}"></span>`).join('')}</span>` : ''}</button>`}
      h += `<div class="wd ${lock ? 'lock' : ''}" style="background-image:url(${AS(`assets/bg/${WORLDS[w].bg}.webp`)})${q % 2 ? ';background-position:50% 0' : ''}"><svg viewBox="0 0 40 72" preserveAspectRatio="none"><path d="${t}" fill="none" stroke="#2a1530" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><path d="${t}" fill="none" stroke="#fff3d6" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray=".1 2.1"/></svg>${p}${q % 2 ? '' : `<h3 class="out">${w + 1}. ${WORLDS[w].name}</h3>`}</div>`;
    }
    const e = d.lvl > 10; this.screen(`<div class="bar" style="background:linear-gradient(#1c1230,#1c1230cc)"><button class="ico" data-go="home">${this.im('ui/i_back')}</button><h2 style="font-size:2.3rem">★ ${Save.stars()}<span style="font-size:1.5rem">/${LEVELS * 3}</span></h2>${this.money()}</div><div class="map">${h}</div><div style="position:absolute;right:1rem;top:calc(8rem + env(safe-area-inset-top));z-index:4;display:grid;gap:1rem;justify-items:end"><button class="btn vio sml ${e ? '' : 'off'}" data-do="endless">ENDLESS${e ? `<small>best ${d.endless}</small>` : '<small>after level 10</small>'}</button></div>`);
    const c = $('.nd.cu') || $('.nd'), m = $('.map'); if (c) m.scrollTop = c.closest('.wd').offsetTop + c.offsetTop - m.clientHeight * .58;
  },
  // ---------- battle ----------
  play(L, endless) {
    $('#screen').innerHTML = ''; const d = Save.d; this.cur = {L, endless}; this.revived = {};
    const b = new Battle({level: L, slings: d.sl, hero: d.hero, H: View.full, endless, seed: endless ? Date.now() % 1e6 : undefined, aid: !endless && d.fail.L === L ? HELP(d.fail.n) : 0}); const w = endless ? Math.floor(Math.random() * WORLDS.length) : worldOf(L); View.begin(b, w); View.lastC = 0;
    Music.set(bossOf(L) && b.waves === 1 ? 'boss' : L % 2 ? 'fight1' : 'fight2'); this.shout(endless ? 'ENDLESS' : 'LEVEL ' + L, 'wave', endless ? '' : TYPES[b.type].d);
    if (b.aid) setTimeout(() => {if (View.b === b) this.shout('DANI HELPS!', 'pow', `+${Math.round(b.aid * 100)}% power and wall`)}, 1500);
    if (!endless && L < 5 && L > 1 && d.lvl === L) setTimeout(() => {if (View.b === b) this.shout('NEW SLINGSHOT!', 'pow', ELN[L - 1] + ' is yours')}, 1500);
  },
  hud(on) {
    const h = $('#hud'); h.hidden = !on; if (!on) return; const b = View.b, y = b.wallY / b.H * 100;
    h.innerHTML = `<div class="top"><div class="hp"><u></u><i></i>${this.im('ui/hud_heart')}<b></b></div><span class="pill" id="cpill">${this.im('ui/hud_coin')}<span>0</span></span><button class="ico" data-do="pause" style="width:4.6rem;height:4.6rem">${this.im('ui/i_pause')}</button></div>
      <div class="sub"><div><span class="tag">${b.endless ? 'ENDLESS <b id="wn"></b>' : 'LEVEL ' + b.L + (b.left || b.goal ? ' <b id="wn"></b>' : '')}</span><div class="wv">${b.endless || b.left || b.goal ? '' : Array.from({length: b.waves}, (_, i) => `<s class="${i === b.waves - 1 && b.bossKeys ? 'bs' : ''}"></s>`).join('')}</div></div><span class="tag"><b id="sc">0</b></span></div>
      <div id="boss" hidden><span class="tag"></span><div class="bb"><i></i><img></div></div><div id="combo"><b></b><div class="fv"><i></i></div></div>
      ${Object.keys(POW).map((k, i) => `<button class="pw" data-pw="${k}" style="${i % 2 ? 'right' : 'left'}:.8rem;top:calc(${y}% - ${i < 2 ? 12.6 : 6}rem)">${this.im('ui/' + POW[k].i)}<span class="dot"></span></button>`).join('')}`;
    this.q = {hp: h.querySelector('.hp i'), hu: h.querySelector('.hp u'), ht: h.querySelector('.hp b'), cn: h.querySelector('#cpill span'), sc: $('#sc'), wv: [...h.querySelectorAll('.wv s')], boss: $('#boss'), cb: $('#combo'), fv: h.querySelector('.fv i'), pw: [...h.querySelectorAll('.pw')], wn: $('#wn')}; this.o = {}; this.pwUp();
  },
  put(k, v, f) {if (this.o[k] !== v) {this.o[k] = v; f(v)}},
  tick(b) {
    const q = this.q; if (!q || $('#hud').hidden) return; const f = Math.max(0, b.hp / b.maxHp);
    this.put('hp', Math.ceil(b.hp), v => {q.hp.style.width = q.hu.style.width = `calc(${f * 100}% - .56rem)`; q.hp.style.backgroundColor = f > .5 ? '#4fd04a' : f > .25 ? '#ffb21f' : '#ff4a3a'; q.ht.textContent = v});
    this.put('sc', b.score, v => q.sc.textContent = this.fmt(v)); this.put('wv', b.wave, v => {q.wv.forEach((s, i) => {s.classList.toggle('on', i < v - 1); s.classList.toggle('now', i === v - 1)}); if (q.wn && b.endless) q.wn.textContent = 'WAVE ' + v});
    if (q.wn && !b.endless) this.put('gl', b.goal ? `KITTENS ${b.saved}/${b.goal}` : Math.ceil(b.left) + 's' + (b.type === 'treasure' ? ` · CHESTS ${b.chests}` : ''), v => q.wn.textContent = v);
    this.put('fv', Math.round((b.fever > 0 ? Math.min(1, b.fever / 6) : b.feverN / b.feverAt) * 50), v => q.fv.style.width = v * 2 + '%');
    this.put('bs', b.boss.map(m => m.id).join(), v => {q.boss.hidden = !v; if (v) q.boss.querySelector('.tag').textContent = b.boss.map(m => BOSSN[m.k]).join(' & ')}); $('#hud .sub').style.visibility = b.boss.length ? 'hidden' : '';
    if (b.boss.length) {const hp = b.boss.reduce((a, m) => a + Math.max(0, m.hp), 0), mx = b.boss.reduce((a, m) => a + m.max, 0); this.put('bh', Math.round(hp / mx * 200), v => q.boss.querySelector('i').style.width = `calc(${v / 2}% - .4rem)`); this.put('be', b.boss[0].el, v => q.boss.querySelector('img').src = AS(`assets/ui/${ELI[v]}.webp`))}
    const t = [0, Math.ceil(b.triple), Math.ceil(b.boost), b.shield]; this.put('pt', t.join(), () => this.pwUp(t));
  },
  pwUp(t = [0, 0, 0, 0]) {Object.keys(POW).forEach((k, i) => {const e = this.q.pw[i], n = Save.d.pw[k], s = e.querySelector('.dot'); e.classList.toggle('live', t[i] > 0); e.classList.toggle('off', !n && !t[i]); s.textContent = t[i] > 0 ? t[i] + (k === 'shield' ? '' : 's') : n || '+'; s.classList.toggle('z', !n && !t[i])})},
  power(k) {const b = View.b, d = Save.d; if (!View.run || b.on !== 'play') return; if (d.pw[k] < 1) {if (d.gems >= POW[k].g) {View.run = false; this.modal(`<h2>${POW[k].n}</h2>${this.im('ui/' + POW[k].i, 'emb')}<p>${POW[k].d}</p><button class="btn vio wide" data-do="buyuse" data-k="${k}">USE FOR ${this.im('ui/hud_gem')} ${POW[k].g}</button>`, {x: () => {this.shut(); View.run = true}})} else {this.toast('None left. Get more in the shop.'); Sound.play('no')} return} if (b.power(k)) {d.pw[k]--; Save.put(); this.pwUp()}},
  bumpCoins(n) {const e = $('#cpill'); if (!e) return; this.q.cn.textContent = this.fmt(n); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump')},
  combo(n, big) {const c = this.q?.cb; if (!c) return; c.classList.toggle('on', n >= 3 || View.b.fever > 0); if (n >= 3) {c.firstChild.textContent = 'x' + n; c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit')}},
  put2(h, ms) {const e = document.createElement('div'); e.innerHTML = h; const k = e.firstElementChild; $('#fxl').append(k); setTimeout(() => k.remove(), ms)},
  shout(t, c = '', s = '') {$('#fxl').querySelectorAll('.shout').forEach(e => e.remove()); this.put2(`<div class="shout ${c}"><b>${t}</b><small>${s}</small></div>`, 1350)},
  warn(ks) {this.put2(`<div class="warn"><b>BOSS!</b><small>${ks.map(k => BOSSN[k]).join(' & ')}</small></div>`, 2300)},
  skill(h) {this.put2(`<div class="cut">${this.im('hero/' + look(Save.d.hero))}<b>${h.s}!</b></div>`, 850)},
  offer(ks) {this.modal(`<h2>Choose one!</h2><p style="margin-top:-.8rem">It lasts until the end of this level.</p><div class="boons">${ks.map((k, i) => `<button data-do="boon" data-k="${k}" style="animation-delay:${i * .1}s">${this.im('ui/' + BOONS[k].i)}<div><b>${BOONS[k].n}</b><span>${BOONS[k].d}</span></div></button>`).join('')}</div>`); Sound.play('combo', 4)},
  meet(k) {const m = MON[k]; View.run = false; View.drags.clear(); this.modal(`<h2>New Monster!</h2>${this.mk(k, 'emb')}<h3 style="font-size:2.7rem">${m.name}</h3><div class="row">${m.any ? '<b style="font:400 2rem Lilita">Any colour hurts it</b>' : m.need.map(e => `<span class="row" style="gap:.4rem;font:400 1.9rem Lilita">${this.im('ui/' + ELI[e], '" style="width:5rem')}${ELN[e]}</span>`).join('')}</div><p>${m.tip}</p><button class="btn gold wide" data-do="resume">GOT IT!</button>`)},
  pause() {if (!View.run) return; View.run = false; View.drags.clear(); this.modal(`<h2>Paused</h2><button class="btn wide" data-do="resume">RESUME</button><button class="btn gold wide" data-do="retry">START AGAIN</button>${this.toggles()}<div class="row" style="width:100%"><button class="btn red" style="flex:1" data-do="quit">LEVELS</button><button class="btn blue" style="flex:1" data-do="home">MAIN MENU</button></div>`, {x: () => this.resume()})},
  resume() {this.shut(); View.run = true; View.acc = 0},
  over(b) {b.on === 'win' ? this.won(b) : this.lost(b)},
  won(b) {
    const d = Save.d, L = b.L, first = L === d.lvl, old = d.stars[L] || 0, perfect = b.stars === 3 && old < 3, g = (perfect ? GEMS.perfect : 0) + (first && bossOf(L) ? GEMS.boss : 0), day1 = d.first !== this.day(), c = Math.round((b.coins + prize(L) + 20 * b.stars) * (first ? 1 : .6) * (d.dbl ? 2 : 1) * (day1 ? 2 : 1) * (1 + .03 * (d.trails.length - 1))), pig = Math.min(PIG.cap - d.pig, first ? PIG.win : PIG.again);
    d.first = this.day(); d.pig += Math.max(0, pig); if (d.fail.L === L) d.fail.n = 0; d.stars[L] = Math.max(old, b.stars); if (first) d.lvl = Math.min(LEVELS + 1, L + 1); d.ads.n++; this.track('win', 1); if (b.stars === 3) this.track('three', 1); Save.give({coins: c, gems: g}); this.prize = c; const up = this.canUp();
    this.modal(`<h2>${first && bossOf(L) ? 'Boss Defeated!' : 'Victory!'}</h2><div class="bigst">${[0, 1, 2].map(i => `<span><span class="star ${i < b.stars ? 'on' : ''}" style="display:block;animation-delay:${.25 + i * .3}s"></span></span>`).join('')}</div>${this.im('ui/emblem_victory', 'emb')}<div class="loot"><span>${this.im('ui/hud_coin')}<span id="lc">0</span></span>${g ? `<span>${this.im('ui/hud_gem')}${g}</span>` : ''}</div><p>${b.type === 'treasure' ? b.chests + ' chests cracked' : `Best combo x${b.best} · Dani did ${this.fmt(b.dealt)} damage`}</p>
      ${day1 ? '<div class="nxp" style="margin:0"><b>FIRST WIN TODAY:</b> coins doubled!</div>' : ''}<button class="btn vio wide" data-do="double">${this.adl('COINS x2')}</button><button class="btn wide" data-do="next">${L < LEVELS ? 'NEXT LEVEL' : 'THE END. MORE SOON!'}</button><div class="row"><button class="btn gold sml" data-do="toarmy">UPGRADE${up ? ' !' : ''}</button><button class="btn blue sml" data-do="tomap">LEVELS</button><button class="btn vio sml" data-do="tohome">MENU</button></div>`);
    this.pending = first && L === 10 && !d.own.starter_pack ? 1 : 0;
    for (let i = 0; i < b.stars; i++) setTimeout(() => Sound.play('star', i), 450 + i * 300); const t0 = performance.now(), f = t => {const e = $('#lc'); if (!e) return; const q = Math.min(1, (t - t0) / 900); e.textContent = this.fmt(c * q); if (q < 1) requestAnimationFrame(f)}; requestAnimationFrame(f);
  },
  lost(b) {
    const d = Save.d, c = Math.round(b.coins * (b.endless ? 1 : .5)); this.lossC = c; const rec = b.endless && b.wave - 1 > d.endless; const r = this.revived, tries = d.fail.L === b.L ? d.fail.n + 1 : 1, next = HELP(tries);
    this.modal(`<h2>${b.endless ? 'Wave ' + b.wave : 'The wall fell!'}</h2>${this.im('ui/emblem_gameover', 'emb')}<p>${rec ? 'New record! ' : ''}Score ${this.fmt(b.score)}</p>${b.endless ? '' : `<p>${this.tipFor()}</p>${next ? `<div class="nxp" style="margin:0"><b>DANI HELPS:</b> next try +${Math.round(next * 100)}% power and wall</div>` : ''}`}
      ${r.ad ? '' : `<button class="btn vio wide" data-do="revad">${this.adl('STAND UP')}</button>`}${r.gem ? '' : `<button class="btn blue wide" data-do="revgem">STAND UP FOR ${this.im('ui/hud_gem')} ${GEMS.revive}</button>`}<button class="btn wide" data-do="giveup" data-to="retry">TRY AGAIN</button>${!b.endless && tries >= 4 && b.L === d.lvl ? `<button class="btn off wide sml" data-do="skip">${this.adl('SKIP THIS LEVEL')}</button>` : ''}<div class="row"><button class="btn gold sml" data-do="giveup" data-to="army">UPGRADE${this.canUp() ? ' !' : ''}</button><button class="btn blue sml" data-do="giveup" data-to="map">LEVELS</button><button class="btn vio sml" data-do="giveup" data-to="home">MENU</button></div>`);
  },
  tipFor() {const b = View.b, l = Math.min(...b.sl.slice(0, b.have)), i = b.sl.indexOf(l); return this.canUp() ? 'You can afford an upgrade. It will help!' : ['Match the colour: right hits do five times the damage.', `Your ${ELN[i]} slingshot is the weakest. Upgrade it next.`, 'Fourteen right hits in a row start FEVER.', 'Shoot the fireballs out of the air.'][Math.floor(Math.random() * 4)]},
  stand() {this.shut(); View.b.revive(); View.run = true; View.endT = 0},
  settle() {const b = View.b; if (!b || b.paid) return; b.paid = true; if (b.endless) Save.d.endless = Math.max(Save.d.endless, b.wave - 1); const f = Save.d.fail; if (!b.endless) {if (f.L !== b.L) {f.L = b.L; f.n = 0} f.n++} Save.give({coins: this.lossC || 0})},
  cnt(k) {const a = Save.d.ads; if (a.d !== this.day()) {a.d = this.day(); a.c = {}} return a.c[k] || 0},
  hit(k) {this.cnt(k); Save.d.ads.c[k] = (Save.d.ads.c[k] || 0) + 1},
  skips() {return Save.d.noAds ? Math.max(0, ADS.skips - this.cnt('skip')) : 0},
  adl(t) {return this.skips() ? `FREE: ${t}` : `▶ WATCH AD: ${t}`},
  async reward(e) {   // true when the reward was earned; owners of No Forced Ads get some every day without watching
    if (e?.dataset.off) return false; if (e) e.dataset.off = 1; let ok = false; if (this.skips()) {this.hit('skip'); ok = true} else {ok = await Native.ad('rewarded'); if (ok) this.lastAd = Date.now()} if (e) delete e.dataset.off; if (!ok) this.toast('No video ready. Try again in a moment.'); return ok;
  },
  async pauseAd() {   // forced ads: rare, never in the first levels, never for those who paid
    const d = Save.d, a = d.ads; if (d.noAds || d.lvl <= ADS.from || a.n < ADS.every || Date.now() - this.lastAd < ADS.gap * 1000 || !Native.here()) return; a.n = 0; this.lastAd = Date.now(); Save.put(); await Native.ad('interstitial');
  },
  sampleAd() {return new Promise(ok => {const old = $('#modal').innerHTML, x = this.onx; let n = 3; const f = () => {if (n) {this.modal(`<h2>Sample Ad</h2><p>In the Android app a real video plays here.</p><h2>${n}</h2>`); n--; setTimeout(f, 800)} else {$('#modal').innerHTML = old; this.onx = x; ok(true)}}; f()})},
  // ---------- upgrades ----------
  cost(i) {return COST.sling[Save.d.sl[i]]}, hcost() {return COST.hero[Save.d.hero]},
  canUp() {const d = Save.d; return d.sl.some((_, i) => i < slingsAt(d.lvl) && this.cost(i) <= d.coins) || this.hcost() <= d.coins},
  price(c) {const ok = c <= Save.d.coins; return `class="btn sml ${ok ? '' : 'off'}"`},
  army() {
    const d = Save.d, h = HERO[look(d.hero)], n = (d.hero < 10 ? HERO[d.hero + 1] : null), hc = this.hcost();
    this.screen(`<div class="bar"><button class="ico" data-go="back">${this.im('ui/i_back')}</button><h2>Armory</h2>${this.money()}</div><div class="list">
      <div class="card heroc"><h3 style="font-size:2.7rem">${h.n}${d.hero > 10 ? ' +' + (d.hero - 10) : ''}</h3><div class="pics">${this.im('hero/' + look(d.hero), 'now')}${n ? `<span class="ar">➜</span>${this.im('hero/' + (d.hero + 1), 'nx')}` : ''}</div>
      <div class="hst">${[['Attack', Math.round(heroAtk(d.hero)), Math.round(heroAtk(d.hero + 1))], ['Every', heroEvery(d.hero).toFixed(1) + 's', heroEvery(d.hero + 1).toFixed(1) + 's'], ['Targets', heroHits(d.hero), heroHits(d.hero + 1)], ['Wall', heroHp(d.hero), heroHp(d.hero + 1)], [h.s, Math.round(heroDmg(d.hero)), Math.round(heroDmg(d.hero + 1))]].map(([t, x, y]) => `<div><span>${t}</span><b>${x}</b>${hc && String(x) !== String(y) ? `<em>➜ ${y}</em>` : ''}</div>`).join('')}</div>
      ${n ? `<div class="nxp"><b>NEXT RANK:</b> ${n.k !== h.k ? `new skill, ${n.s}! ` : ''}${HEROP[d.hero + 1]}</div>` : ''}${hc ? `<button ${this.price(hc)} style="min-width:20rem;min-height:4.8rem;font-size:2.1rem" data-up="h">RANK UP ${this.im('ui/hud_coin')} ${this.fmt(hc)}</button>` : '<p><b>The top. Nobody is stronger.</b></p>'}
      <details><summary>What Dani can do</summary>${Object.keys(HEROP).map(k => `<p class="${k <= d.hero ? 'on' : ''}">${k <= d.hero ? '✔' : 'Rank ' + (+k + 1) + ':'} ${HEROP[k]}</p>`).join('')}</details></div>
      ${EL.map((e, i) => {const l = d.sl[i], c = this.cost(i), lock = i >= slingsAt(d.lvl); return `<div class="card ${lock ? 'dim' : ''}" style="--c:${ELC[i]}">${this.im(`sling/${e}${look(l)}_full`, 'pic')}<div><h3>${ELN[i]} ${PERK[i].t}</h3><div class="pips">${Array.from({length: 10}, (_, k) => `<s class="${k < (l - 1) % 10 + 1 ? 'on' : ''}"></s>`).join('')}${l > 10 ? `<u>${'★'.repeat(Math.floor((l - 1) / 10))}</u>` : ''}</div><p>${lock ? `Opens at level ${i + 1}` : `${PERK[i].d}. Power <b>${Math.round(slingDmg(l))}</b>${l < TOP ? ` ➜ <b>${Math.round(slingDmg(l + 1))}</b>` : ''}, ${PERK[i].v(l)}`}</p></div>${lock ? '<span></span>' : l < TOP ? `<button ${this.price(c)} data-up="${i}">${this.im('ui/hud_coin')}${this.fmt(c)}</button>` : '<h3 style="padding:0 1.4rem">MAX</h3>'}</div>`}).join('')}</div>`, 'army');
  },
  up(k) {const d = Save.d, c = k === 'h' ? this.hcost() : this.cost(+k); if (!c) return; if (c > d.coins) {Sound.play('no'); this.toast(`${this.fmt(c - d.coins)} coins missing. Win levels to earn more!`); return} d.coins -= c; if (k === 'h') d.hero++; else d.sl[+k]++; Save.put(); Sound.play('buy'); this.refresh(); if (k === 'h' && d.hero <= 10) {Sound.play('win'); const h = HERO[look(d.hero)]; this.modal(`<h2>Dani is now</h2>${this.im('hero/' + look(d.hero), '" style="height:20rem;max-width:100%;object-fit:contain')}<h3 style="font-size:3rem">${h.n}</h3><div class="nxp"><b>NEW:</b> ${HEROP[d.hero]}</div><p><b>${h.s}:</b> ${h.d}</p><button class="btn gold wide" data-do="x">GREAT!</button>`, {x: () => this.shut()})} else if (k !== 'h') {const p = document.querySelectorAll('.card .pic')[+k]; p?.animate([{transform: 'scale(1)'}, {transform: 'scale(1.35) rotate(-8deg)'}, {transform: 'scale(1)'}], 380)}},
  // ---------- shop ----------
  chestIn() {return Math.max(0, Save.d.chest.t + CHEST.hours * 36e5 - Date.now())},
  inside() {const d = Save.d, t = CHEST.turns[d.chest.i % CHEST.turns.length], c = Math.round(prize(d.lvl) * CHEST.coins / 10) * 10, k = Object.keys(POW)[Math.floor(d.chest.i / 2) % 4]; return {coins: c, gems: t.gems || 0, pw: t.pw ? k : ''}},
  open() {const g = this.inside(); Save.d.chest.i++; Save.give(g); Sound.play('win'); this.toast(`+${this.fmt(g.coins)} coins` + (g.gems ? `, +${g.gems} gems` : '') + (g.pw ? `, +1 ${POW[g.pw].n}` : ''))},
  shop() {
    const d = Save.d, left = ADS.gemMax - this.cnt('gem'), g = this.inside(), w = this.chestIn(), sk = this.skips(), ad = sk ? 'FREE' : '▶';
    const row = (pic, t, x, b, tag = '') => `<div class="card">${tag ? `<span class="tagr">${tag}</span>` : ''}${this.im(pic, 'pic')}<div><h3>${t}</h3><p>${x}</p></div>${b}</div>`, gem = (n, act, k = '') => `<button class="btn sml vio ${d.gems >= n ? '' : 'off'}" data-do="${act}" data-k="${k}">${this.im('ui/hud_gem')}${n}</button>`, pack = p => p.once && d.own[p.id] ? '<h3 style="padding:0 1rem">OWNED</h3>' : `<button class="btn sml blue" data-buy="${p.id}">${p.p}</button>`;
    this.screen(`<div class="bar"><button class="ico" data-go="back">${this.im('ui/i_back')}</button><h2>Shop</h2>${this.money()}</div><div class="list">
      <div class="sec">Free</div>${row('ui/i_shop', 'Free Chest', `Now inside: ${this.fmt(g.coins)} coins${g.gems ? `, ${g.gems} gems` : ''}${g.pw ? `, 1 ${POW[g.pw].n}` : ''}`, w ? `<button class="btn sml vio ${this.cnt('chest') < ADS.chestMax ? '' : 'off'}" data-do="chest2" style="flex-direction:column;gap:0">${ad} OPEN<small id="ct"></small></button>` : '<button class="btn sml beat" data-do="chest">OPEN</button>')}
      ${row('ui/emblem_revive', 'Free Gems', `Watch an ad, get ${ADS.gems} gems. ${left} left today.`, `<button class="btn sml vio ${left ? '' : 'off'}" data-do="free">${ad} ${ADS.gems}${this.im('ui/hud_gem')}</button>`)}
      <div class="card pig"><span class="tagr">SAVED UP BY PLAYING</span><div class="pic pigp"><i style="height:${d.pig / PIG.cap * 100}%"></i>${this.im('ui/hud_gem')}</div><div><h3>Piggy Bank</h3><div class="pb"><i style="width:${d.pig / PIG.cap * 100}%"></i><span>${d.pig} / ${PIG.cap} gems</span></div><p>${d.pig >= PIG.min ? 'Every win adds gems. Open it whenever you like.' : `Every win adds gems. Opens from ${PIG.min}.`}</p></div>${d.pig >= PIG.min ? pack(PACKS.find(p => p.id === 'piggy_bank')) : '<span></span>'}</div>
      <div class="sec">Packs</div>${PACKS.filter(p => !p.hide).map(p => row(p.i, p.n, p.d, pack(p), p.once && d.own[p.id] ? '' : p.tag)).join('')}
      <div class="sec">Powers</div>${Object.entries(POW).map(([k, p]) => row('ui/' + p.i, p.n, `${p.d}.<br>You have <b>${d.pw[k]}</b>`, gem(p.g, 'pow', k))).join('')}${row('ui/hud_coin', 'Heap of Coins', `${this.fmt(heap(d.lvl))} coins. Grows with your level`, gem(GEMS.heap, 'c4g'))}
      <div class="sec">Stone trails</div>${TRAILS.map(t => {const own = d.trails.includes(t.k); return `<div class="card"><div class="pic trl t-${t.k}"></div><div><h3>${t.n}</h3><p>${t.g ? 'A new look for your stones, and 3% more coins for ever' : 'The one you start with'}</p></div>${d.trail === t.k ? '<h3 style="padding:0 1rem">ON</h3>' : own ? `<button class="btn sml" data-do="trail" data-k="${t.k}">USE</button>` : gem(t.g, 'trail', t.k)}</div>`}).join('')}</div>`, 'shopb');
    clearInterval(this.ci); if (w) {const f = () => {const e = $('#ct'), m = this.chestIn(); if (!e) return clearInterval(this.ci); if (!m) return this.refresh(); e.textContent = `or in ${Math.floor(m / 36e5)}:${String(Math.floor(m / 6e4) % 60).padStart(2, '0')}`}; f(); this.ci = setInterval(f, 5000)}
  },
  starter() {const p = PACKS[0]; Save.d.offers++; Save.put(); this.modal(`<h2>${p.n}</h2>${this.im('ui/emblem_shop', 'emb')}<div class="loot"><span>${this.im('ui/hud_coin')}3,000</span><span>${this.im('ui/hud_gem')}60</span></div><p>and 3 of every power. You can get it once, and it stays in the shop.</p><button class="btn blue wide" data-buy="${p.id}">${p.p}</button><button class="lk2" data-do="x">No, thank you</button>`, {x: () => this.shut()})},
  async buy(id) {if (this.busy) return; this.busy = 1; const r = await Native.buy(id); this.busy = 0; if (r === 'web') this.toast('Packs are sold in the Android app.'); else if (r) {Sound.play('win'); if ($('#modal .lk2')) this.shut(); this.toast('Thank you! It is yours now.')} else this.toast('Nothing was bought.'); this.refresh()},
  // ---------- monsters ----------
  beast() {const s = Save.d.seen; this.screen(`<div class="bar"><button class="ico" data-go="back">${this.im('ui/i_back')}</button><h2>Monsters</h2></div><div class="list">${ORDER.map(k => {const m = MON[k], ok = s[k]; return `<div class="card ${ok ? '' : 'dim'}" style="grid-template-columns:10rem 1fr">${this.mk(k, 'pic" style="width:10rem;height:10rem;' + (ok ? '' : 'filter:brightness(0) opacity(.6)'))}<div><h3>${ok ? m.name : '???'}</h3><div class="row" style="justify-content:start;gap:.4rem;margin:.4rem 0">${ok ? m.any ? '<p>Any colour</p>' : m.need.map(e => this.im('ui/' + ELI[e], '" style="width:3.6rem')).join('') : ''}</div><p>${ok ? m.tip : `First seen in level ${FIRST[k] || ORDER.indexOf(k) + 1}`}</p></div></div>`}).join('')}</div>`, 'beast')},
  // ---------- settings ----------
  toggles() {const s = Save.d.set; return [['mus', 'Music'], ['sfx', 'Sounds'], ['vib', 'Vibration']].map(([k, n]) => `<div class="sw">${n}<button class="tg ${s[k] ? 'on' : ''}" data-tg="${k}" aria-label="${n}"></button></div>`).join('')},
  settings() {this.modal(`<h2>Settings</h2>${this.toggles()}<button class="btn blue wide sml" data-do="help">HOW TO PLAY</button><button class="btn blue wide sml" data-do="policy">PRIVACY POLICY</button>${Native.privacyNeeded() ? '<button class="btn blue wide sml" data-do="adpriv">AD PRIVACY</button>' : ''}<button class="lk2" data-do="wipe">Delete my progress</button><p style="font-size:1.2rem">Dani: Slingshot Defenders<br>by ANIAS · theaniastudio@gmail.com</p>`, {x: () => this.shut()})},
  back() {   // the phone's back button: true when the page used it
    if (this.at === 'play') {if (View.run) this.pause(); else if ($('#modal').innerHTML && this.onx) this.onx(); return true} if ($('#modal').innerHTML) {if (this.onx) this.onx(); return true} if (this.at !== 'home' && this.at !== 'title') {this.go(this.at === 'map' ? 'home' : this.from === 'map' || this.from === 'play' ? 'map' : 'home'); return true} return false;
  },
  acts: {
    boon(e) {const b = View.b; if (!b.hold) return; b.take(e.dataset.k); UI.resume()},
    enter() {UI.go('home')}, card(e) {UI.card(+e.dataset.l)}, fight(e) {UI.go('play', +e.dataset.l)}, help(e) {UI.help(+e.dataset.i || 0)}, home() {Save.put(); UI.go('home')},
    cm(e) {const m = UI.daily3()[+e.dataset.i]; if (m.g || m.p < m.n) {Sound.play('no'); UI.toast('Not finished yet.'); return} m.g = 1; const all = UI.daily3().every(q => q.g); Save.give({gems: GEMS.mission + (all ? GEMS.all3 : 0)}); if (all) UI.toast(`All three done: +${GEMS.all3} gems!`); Sound.play('buy'); UI.refresh()},
    ct(e) {const t = TROPHIES[+e.dataset.i], i = Save.d.tr[t.k] || 0; if (!t.t[i] || UI.have(t.k) < t.t[i]) {Sound.play('no'); UI.toast('Not finished yet.'); return} Save.d.tr[t.k] = i + 1; Save.give({gems: GEMS.trophy * (i + 1)}); Sound.play('win'); UI.refresh()},
    x() {UI.onx?.()}, daily() {UI.daily()}, take() {UI.take()}, pause() {UI.pause()}, resume() {UI.resume()}, policy() {Native.policy()}, adpriv() {Native.privacy()},
    retry() {const c = UI.cur; UI.go('play', c.L, c.endless)}, quit() {Save.put(); UI.go('map')}, tomap() {UI.after('map')}, toarmy() {UI.after('army')}, tohome() {UI.after('home')},
    next() {UI.after(UI.cur.L < LEVELS ? 'play' : 'map', UI.cur.L + 1)},
    async double(e) {if (await UI.reward(e)) {Save.give({coins: UI.prize}); Sound.play('win'); const l = $('#lc'); if (l) l.textContent = UI.fmt(UI.prize * 2); $('[data-do=double]')?.remove()}},
    async revad(e) {if (await UI.reward(e)) {UI.revived.ad = 1; UI.stand()}},
    async skip(e) {if (await UI.reward(e)) {const d = Save.d; UI.settle(); d.fail = {L: 0, n: 0}; if (UI.cur.L === d.lvl) d.lvl++; Save.put(); UI.go('map')}},
    async freepow(e) {if (UI.cnt('pow') >= ADS.powMax) return; const L = +e.dataset.l; if (await UI.reward(e)) {const d = Save.d, k = Object.keys(d.pw).sort((a, b) => d.pw[a] - d.pw[b])[0]; UI.hit('pow'); d.pw[k]++; Save.put(); Sound.play('buy'); UI.toast('+1 ' + POW[k].n); UI.card(L)}},
    chest() {const c = Save.d.chest; if (UI.chestIn() > 0) {Sound.play('no'); UI.toast('Not ready yet.'); return} UI.open(); c.t = Date.now(); Save.put(); UI.refresh()},
    async chest2(e) {if (UI.cnt('chest') >= ADS.chestMax) {UI.toast('More tomorrow!'); return} if (await UI.reward(e)) {UI.hit('chest'); UI.open(); UI.refresh()}},
    trail(e) {const d = Save.d, t = TRAILS.find(q => q.k === e.dataset.k); if (!d.trails.includes(t.k)) {if (d.gems < t.g) {Sound.play('no'); UI.toast(`${t.g - d.gems} gems missing.`); return} d.gems -= t.g; d.trails.push(t.k); Sound.play('win')} d.trail = t.k; Save.put(); UI.refresh()},
    revgem() {const d = Save.d; if (d.gems < GEMS.revive) {Sound.play('no'); UI.toast('Not enough gems.'); return} d.gems -= GEMS.revive; Save.put(); UI.revived.gem = 1; UI.stand()},
    giveup(e) {UI.settle(); const t = e.dataset.to; UI.after(t === 'retry' ? 'play' : t, UI.cur.L, UI.cur.endless)},
    endless() {if (Save.d.lvl > 10) UI.go('play', 1, true); else {Sound.play('no'); UI.toast('Win level 10 to open Endless.')}},
    async free(e) {if (UI.cnt('gem') >= ADS.gemMax) {UI.toast('More tomorrow!'); return} if (await UI.reward(e)) {UI.hit('gem'); Save.give({gems: ADS.gems}); Sound.play('buy'); UI.refresh()}},
    pow(e) {const d = Save.d, k = e.dataset.k; if (d.gems < POW[k].g) {Sound.play('no'); UI.toast('Not enough gems.'); return} d.gems -= POW[k].g; d.pw[k]++; Save.put(); Sound.play('buy'); UI.refresh()},
    c4g() {const d = Save.d; if (d.gems < GEMS.heap) {Sound.play('no'); UI.toast('Not enough gems.'); return} d.gems -= GEMS.heap; Save.give({coins: heap(d.lvl)}); Sound.play('buy'); UI.refresh()},
    buyuse(e) {const d = Save.d, k = e.dataset.k; d.gems -= POW[k].g; d.pw[k]++; Save.put(); UI.resume(); UI.power(k)},
    wipe() {UI.modal('<h2>Delete everything?</h2><p>Levels, stars, coins and upgrades will be gone. What you bought stays.</p><button class="btn red wide" data-do="wipe2">DELETE</button><button class="btn wide" data-do="x">KEEP IT</button>', {x: () => UI.shut()})}, wipe2() {Save.wipe(); UI.go('home')},
  },
  async after(k, ...a) {const off = this.pending; this.pending = 0;if (this.busy) return; this.busy = 1; if (View.b?.on === 'win') await this.pauseAd(); this.busy = 0; if (off && Save.d.offers < 1) {this.go('home'); this.asked = 1; setTimeout(() => this.starter(), 600); return} this.go(k, ...a)},
  tap(e) {
    const t = e.target.closest('[data-go],[data-do],[data-lv],[data-up],[data-buy],[data-tg],[data-pw]'); if (!t) return; Sound.wake(); const D = t.dataset;
    if (D.pw) return this.power(D.pw); if (D.lv) {if (+D.lv > Save.d.lvl) {Sound.play('no'); return} Sound.play('click'); return this.card(+D.lv)} if (D.up) return this.up(D.up); if (D.buy) {Sound.play('click'); return this.buy(D.buy)}
    if (D.tg) {const s = Save.d.set; s[D.tg] = !s[D.tg]; Save.put(); t.classList.toggle('on', s[D.tg]); Music.sync(); Sound.play('click'); return}
    Sound.play(D.go === 'back' || D.do === 'x' ? 'back' : 'click'); if (D.go === 'settings') return this.settings(); if (D.go === 'back') {this.shut(); return this.back()} if (D.go) {if (D.go !== this.at) this.go(D.go); return} this.acts[D.do](t);
  },
  async start() {
    document.addEventListener('click', e => this.tap(e)); document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('pointerdown', () => Sound.wake(), {once: true});
    $('#tip').textContent = TIPS[Math.floor(Math.random() * TIPS.length)]; View.init(); const bar = $('#lbar'); await Promise.all([document.fonts.load('20px Lilita'), document.fonts.load('800 20px Nunito'), View.loadAll(f => bar.style.width = 6 + f * 94 + '%'), ...['bg/menu', 'hero/' + look(Save.d.hero)].map(p => View.need(p).decode().catch(() => {}))]).catch(() => {});
    this.go('title'); const l = $('#load'); l.style.opacity = 0; setTimeout(() => l.remove(), 420); this.ready = true;
  },
};
addEventListener('load', () => UI.start());
