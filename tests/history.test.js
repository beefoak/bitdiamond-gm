const X = require('./load')(+process.argv[2] || 7), ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } };
(async () => {
  const t = Date.now(), L = X.blankLeague({}); await X.genHistory(L, 2027); const ms = Date.now() - t;
  const size = {}; for (const [y, n] of [[1876, 8], [1877, 6], [1880, 8], [1882, 14], [1884, 20], [1892, 12], [1900, 8], [1901, 16], [1961, 18], [1962, 20], [1969, 24], [1977, 26], [1993, 28], [1998, 30], [2026, 30]]) { const k = Object.values(L.seasons[y].st).filter(s => !X.isNeg(s[4])).length; ok(k === n, `${y}: ${k} clubs, want ${n}`); }
  for (const y in L.seasons) { const s = Object.values(L.seasons[y].st); ok(X.sum(s, x => x[0]) === X.sum(s, x => x[1]), y + ' wins=losses'); ok(X.sum(s, x => x[2]) === X.sum(s, x => x[3]), y + ' runs'); }
  // player runs add up to club runs, pitcher wins to club wins
  const run = {}, win = {}; for (const p of X.allPeople(L)) for (const r of p.car) { const k = r.y + '|' + r.t; if (r.b) run[k] = (run[k] || 0) + r.b[X.B.r]; if (r.p) win[k] = (win[k] || 0) + r.p[X.P.w]; }
  let bad = 0; for (const y in L.seasons) for (const f in L.seasons[y].st) { const s = L.seasons[y].st[f]; if (run[y + '|' + f] !== s[2] || win[y + '|' + f] !== s[0]) bad++; } ok(!bad, bad + ' club-seasons where player totals disagree');
  ok(L.seasons[1994].ch === null, '1994 has no champion'); ok(L.seasons[1904].ch === null, '1904 has no champion'); ok(L.seasons[1927].ch !== null, '1927 champion');
  const J = JSON.stringify(L).length / 1e6; console.log(`history ${ms} ms, ${J.toFixed(1)} MB, retired ${L.ret.length}, players ${Object.keys(L.players).length}, HOF ${L.hof.length}, tal ${L.tal.toFixed(1)}`); ok(ms < 20000, 'too slow');
  for (const y of [1876, 1884, 1894, 1908, 1930, 1950, 1968, 1987, 2000, 2026]) { const lt = L.seasons[y].lt, e = X.envOf(y); console.log(y, Object.keys(lt).map(g => `${g} ${lt[g].r}/${lt[g].a}/${lt[g].e}/hr${lt[g].h}/k${lt[g].k}`).join('  '), `want ${e.rg.toFixed(2)}/${e.av.toFixed(3)} k${e.k.toFixed(3)}`, 'win% ' + X.standing({ clubs: Object.fromEntries(Object.entries(L.seasons[y].st).map(([f, s]) => [f, { w: s[0], l: s[1], rs: s[2], ra: s[3] }])) }, Object.keys(L.seasons[y].st)).map(f => { const s = L.seasons[y].st[f]; return (s[0] / (s[0] + s[1])).toFixed(3); }).filter((v, i, a) => !i || i === a.length - 1).join('-')); }
  for (const k of ['HR', 'H', 'AVG', 'SB', 'W', 'SO', 'ERA', 'WAR']) for (const scope of ['season', 'career']) console.log(k, scope, X.recordList(L, k, { scope, n: 4 }).map(r => `${X.fullName(r.p)} ${X.recFmt(k, r.v)} (${r.y})`).join(', '));
  const o = Object.values(L.players).filter(p => p.lv === 'M').map(p => p.ovr).sort((a, b) => b - a); console.log('major ovr top/10%/med/low', o[0], o[o.length / 10 | 0], o[o.length / 2 | 0], o[o.length - 1]);
})();
