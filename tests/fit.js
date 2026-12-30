// Development tool: finds the ADV factor that makes simulated scoring match the era table.
const load = require('./load'), ys = process.argv[2].split(',').map(Number); const X = load(5), L = X.blankLeague({});
for (let y = 1876; y <= Math.max(...ys); y++) {
  if (y > 1876) X.histWinter(L, y); L.year = y; X.stepClubs(L, y); if (y > 1876) for (const f of L.active) X.histRoster(L, L.clubs[f], y);
  if (ys.includes(y)) { for (const f of L.active) L.clubs[f]._s = X.clubStrength(L, L.clubs[f], y); L.lg = X.lgMeans(L, y); const e = Object.assign({}, X.envOf(y)), sh = X.starts(X.TPL(y).rot, y);
    const side = (c) => { const s = c._s, dh = X.rulesOf(y).dh(c.lg), sp = X.R.weighted(s.sp, p => sh[s.sp.indexOf(p)] || .1), lu = X.battingOrder(s.nine).map(x => ({ p: x.p, pos: x.pos })); if (!dh) lu.push({ p: sp, pos: 'P' }); const u = new Set(lu.map(x => x.p.id)); return { tid: c.id, lu, sp, bench: s.act.filter(p => !X.isP(p) && !u.has(p.id)), pen: s.rp.filter(p => p !== sp) }; };
    const run = (adv, N) => { e.adv = adv; let r = 0, n = 0, cg = 0; while (n < N) { const g = X.R.pick(Object.keys(L.lgs)), a = X.R.pick(L.lgs[g]), b = X.R.pick(L.lgs[g]); if (a === b) continue; const G = new X.Game(L, side(L.clubs[a]), side(L.clubs[b]), { env: e, rules: X.rulesOf(y) }); while (!G.done) G.step(); r += G.res.hr + G.res.ar; n++; for (const s of G.s) cg += s.used.length === 1; } return [r / n / 2, cg / n / 2]; };
    let a = .85, res; for (let i = 0; i < 4; i++) { res = run(a, 2200); a = Math.max(.3, Math.min(1.5, a * Math.pow(e.rg / res[0], 1.6))); } res = run(a, 2500); console.log(y, 'adv', a.toFixed(3), 'rg', res[0].toFixed(2), 'want', e.rg.toFixed(2), 'cg', res[1].toFixed(2)); }
  X.fastSeason(L, y); X.fastPost(L, y); X.closeSeason(L); X.calibrate(L, L.totals, y); X.histTalent(L); for (const f of L.active) delete L.clubs[f]._s;
}
