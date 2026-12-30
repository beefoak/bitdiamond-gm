// Plays part of a season one plate appearance at a time in each era and compares league rates with the table.
const load = require('./load'), ys = (process.argv[2] || '1876,1884,1887,1894,1908,1920,1930,1943,1950,1961,1968,1987,2000,2014,2019,2026').split(',').map(Number), ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } };
(async () => { const X = load(11), L = X.blankLeague({}); let y0 = 1876; const { B, P } = X;
  for (let y = 1876; y <= Math.max(...ys); y++) {
    if (y > 1876) X.histWinter(L, y); L.year = y; X.stepClubs(L, y); if (y > 1876) for (const f of L.active) X.histRoster(L, L.clubs[f], y);
    if (ys.includes(y)) {
      for (const f of L.active) L.clubs[f]._s = X.clubStrength(L, L.clubs[f], y); L.lg = X.lgMeans(L, y); const bt = X.newB(), pt = X.newPl(); let n = 0, h = 0; const e = X.envOf(y), N = 700, t0 = Date.now();
      const side = (c) => { const s = c._s, sh = X.starts(X.TPL(y).rot, y), dh = X.rulesOf(y).dh(c.lg), sp = X.R.weighted(s.sp, p => sh[s.sp.indexOf(p)] || .1), nine = X.battingOrder(s.nine), lu = nine.map(x => ({ p: x.p, pos: x.pos })); if (!dh) lu.push({ p: sp, pos: 'P' }); const u = new Set(lu.map(x => x.p.id)); return { tid: c.id, lu, sp, bench: s.act.filter(p => !X.isP(p) && !u.has(p.id)), pen: s.rp.filter(p => p !== sp) }; };
      for (let i = 0; i < N; i++) { const g = X.R.pick(Object.keys(L.lgs)), a = X.R.pick(L.lgs[g]), b = X.R.pick(L.lgs[g]); if (a === b) continue; const G = new X.Game(L, side(L.clubs[a]), side(L.clubs[b]), { env: e, rules: X.rulesOf(y) }); let k = 0; while (!G.done && k++ < 900) G.step(); ok(G.done, 'game ended'); n++; h += G.res.hr > G.res.ar; for (const s of G.s) { for (const r of s.bs.values()) X.addTo(bt, r); for (const r of s.ps.values()) X.addTo(pt, r); } let rs = 0; for (const r of G.s[0].bs.values()) rs += r[B.r]; ok(rs === G.s[0].R || G.r.ghost, 'runs add up ' + rs + ' ' + G.s[0].R); }
      const g2 = n * 2, rg = bt[B.r] / g2, pa = bt[B.pa]; const row = { y, rg: +rg.toFixed(2), want: +e.rg.toFixed(2), avg: X.f3(X.avg(bt)), wA: X.f3(e.av), hr: (bt[B.hr] / pa).toFixed(4), wH: e.hr.toFixed(4), k: (bt[B.k] / pa).toFixed(3), wK: e.k.toFixed(3), bb: (bt[B.bb] / pa).toFixed(3), wB: e.bb.toFixed(3), E: (bt[B.e] / g2).toFixed(2), wE: e.e.toFixed(2), sb: (bt[B.sb] / g2).toFixed(2), wS: e.sb.toFixed(2), er: (pt[P.er] / pt[P.r]).toFixed(2), wER: e.er.toFixed(2), cg: (pt[P.cg] / g2).toFixed(2), sv: (pt[P.sv] / g2).toFixed(2), hw: (h / n).toFixed(3), ms: ((Date.now() - t0) / n).toFixed(2) };
      console.log(Object.entries(row).map(([k, v]) => k + ' ' + v).join(' ')); ok(Math.abs(rg / e.rg - 1) < .09, y + ' runs per game'); ok(Math.abs(X.avg(bt) - e.av) < .014, y + ' average');
    }
    X.fastSeason(L, y); X.fastPost(L, y); X.closeSeason(L); X.calibrate(L, L.totals, y); X.histTalent(L); for (const f of L.active) delete L.clubs[f]._s;
  }
})();
