// What the economy does to a player over time, and what it may earn. Uses the results of the test player: node tools/sim.js 0.6 4 > /tmp/sim.txt; node tools/economy.js /tmp/sim.txt
const D = require('../js/data.js'), rows = require('fs').readFileSync(process.argv[2] || '/tmp/sim.txt', 'utf8').split('\n').map(l => l.match(/^\s*(\d+) (\w+)\s+win\s+(\d+)%.*stars ([\d.]+) .*time (\d+)s.*coins (\d+)/)).filter(Boolean).map(m => ({L: +m[1], win: Math.max(.35, m[3] / 100), st: +m[4], t: +m[5], c: +m[6]}));
function live(o) {   // o: ads a player watches of his own will, wins a day
  let coins = 200, gems = 10, day = 1, wins = 0, sl = [1, 1, 1, 1], hero = 0, dry = 0, maxDry = 0, ups = 0, pig = 0, got = 0, forced = 0, since = 0, rew = 0, tries = 0, sec = 0; const marks = {};
  const buy = () => {let n = 0; for (;;) {const i = sl.indexOf(Math.min(...sl)), a = D.COST.sling[sl[i]] ?? 1e9, b = D.COST.hero[hero] ?? 1e9; if (b < a * 1.4 && coins >= b) {coins -= b; hero++} else if (coins >= a) {coins -= a; sl[i]++} else return n; n++}};
  for (const r of rows) {
    const n = 1 / r.win; tries += n; sec += n * (r.t + 12); let c = r.c * (wins % o.wins === 0 ? 2 : 1) + (n - 1) * r.c * .2; const x2 = o.ads ? .33 : 0; c += r.c * x2; rew += x2; coins += c; got += (r.st > 2.4 ? 1 : 0) + (D.bossOf(r.L) ? D.GEMS.boss : 0); if (r.L > D.ADS.from && ++since >= D.ADS.every) {since = 0; forced++} pig = Math.min(D.PIG.cap, pig + D.PIG.win); if (o.ads && n > 1.2) rew += .6;
    if (++wins % o.wins === 0) {day++; got += D.GEMS.mission * 2.4 + 2 + 3.1; coins += D.prize(r.L) * D.CHEST.coins * 2 + 240; got += 2.5; if (o.ads) {got += D.ADS.gems * 1.5; rew += 2.5; coins += D.prize(r.L)}}
    const u = buy(); ups += u; if (u) dry = 0; else maxDry = Math.max(maxDry, ++dry); if ([10, 50, 100, 150, 200].includes(r.L)) marks[r.L] = `day ${day}, slings ${sl[0]}, Dani ${hero}`;
  }
  console.log(`\n${o.n}: ${day} days to level 200 (${(sec / 60 / day).toFixed(0)} min a day), ${(tries / day).toFixed(1)} tries a day`); console.log('  ', JSON.stringify(marks)); console.log(`   upgrades per win ${(ups / wins).toFixed(2)}, longest wait ${maxDry} wins, free gems a day ${(got / day).toFixed(0)}, piggy full after ${Math.ceil(D.PIG.cap / D.PIG.win / o.wins)} days`); console.log(`   a day: ${(rew / day).toFixed(1)} wanted ads, ${(forced / day).toFixed(1)} forced ads`); return {rew: rew / day, forced: forced / day};
}
const a = live({n: 'never watches an ad', wins: 8, ads: 0}), b = live({n: 'watches some', wins: 8, ads: 1});
// money: 45% of players watch wanted ads; most sessions are shorter than the full 8 wins, so ads count at 55%
const share = .45, real = .55, rew = b.rew * share * real, forced = a.forced * real, days = 1 + Array.from({length: 30}, (_, i) => .22 * Math.pow(i + 1, -.88)).reduce((x, y) => x + y, 0);
console.log(`\nper active player and day: ${rew.toFixed(2)} wanted, ${forced.toFixed(2)} forced ads; an average install plays ${days.toFixed(1)} days in its first month`);
for (const [n, r, f, iap] of [['Middle East', 2.4, 1.6, .001], ['Europe', 5.1, 3.6, .004], ['North America', 9, 9.6, .008]]) {const ad = (rew * r + forced * f) / 1000; console.log(`${n.padEnd(14)} ads $${(ad * 1000).toFixed(1)} + purchases about $${(iap * 1000).toFixed(0)} = $${((ad + iap) * 1000).toFixed(0)} a day for 1,000 active players; $${((ad + iap) * days * 1000).toFixed(0)} for 1,000 installs`)}
