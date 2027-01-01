// Changing positions, learning them, development tracking and hand-set lineups.
const load = require('./load'); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); process.exitCode = 1; } };
const start = async (y, seed) => { const X = load(seed), L = X.blankLeague(); await X.genHistory(L, y); X.prepStart(L, y); X.takeClub(L, L.active[1]); return [X, L]; };
(async () => {
  const [X, L] = await start(1927, 5), c = L.clubs[L.user], M = () => X.orgP(L, c).filter(p => p.lv === 'M'), hit = M().filter(p => !X.isP(p));
  for (const p of Object.values(L.players)) { const o = p.ovr, t = p.pot; X.setOvr(p); ok(p.np || (p.ovr === o && p.pot === t), 'ratings unchanged for men at their own position'); if (bad) break; }
  // effect of ratings and experience
  const ss = hit.find(p => p.pos === 'SS'), b1 = hit.find(p => p.pos === '1B'), b0 = b1.ovr, s0 = ss.ovr, d0 = X.defAt(ss, 'SS'); ok(X.setPos(L, b1, 'SS') === null && b1.pos === 'SS' && b1.np < .5, 'first baseman moves to short and must learn it'); ok(b1.ovr < b0 - 4 && b1.ovr < X.hitOvr(b1.a, 'SS') - 4, `and rates lower there: ${b0} to ${b1.ovr}`); ok(X.fam(b1, '1B') === 1, 'he still knows first base'); ok(X.setPos(L, b1, '1B') === null && !b1.np, 'moving back costs nothing');
  ok(X.setPos(L, ss, '2B') === null && ss.np > .9, 'shortstop slides to second easily'); ok(X.setPos(L, ss, 'SS') === null && !ss.np && ss.ovr === s0 && X.defAt(ss, 'SS') === d0, 'round trip restores him exactly'); ok(X.setPos(L, ss, 'SP'), 'hitters cannot become pitchers'); ok(X.setPos(L, ss, 'DH'), 'no DH in 1927'); ok(X.setPos(L, ss, 'SS'), 'same position refused');
  const lf = hit.find(p => p.pos === 'LF'), c0 = X.fam(lf, 'SS'); for (const q of ['CF', 'RF', 'LF', '1B', 'LF']) X.setPos(L, lf, q); ok(!lf.np && X.fam(lf, 'SS') === c0 && X.fam(lf, 'C') < .2, 'hopping around teaches nothing'); ok(X.fam(lf, 'CF') < 1, 'nor does it master center: ' + X.fam(lf, 'CF'));
  const sp = M().find(p => p.pos === 'SP'); ok(X.setPos(L, sp, 'RP') === null && sp.pos === 'RP', 'starter to the bullpen'); X.lineupFor(L, c, 'R'); ok(!c.rot.includes(sp.id) && c.rot.length === X.rules(L).rot, 'rotation refills'); X.setPos(L, sp, 'SP');
  // learning in the majors and on the farm
  const cf = hit.find(p => p.pos === 'CF'), fm = X.orgP(L, c).find(p => p.lv !== 'M' && !X.isP(p) && p.pos !== '3B' && X.fam(p, '3B') < .6); const f1 = X.fam(cf, '2B'); cf.plan = { pos: '2B' }; if (fm) fm.plan = { pos: '3B' }; const f2 = fm && X.fam(fm, '3B');
  X.setPos(L, b1, '3B'); const n0 = b1.np, rate0 = X.ovrAt(b1, '3B');
  // a hand-set lineup with the learner at third
  const set = (th) => { const a = X.lineupFor(L, c, th).map(x => [x.p.id, x.pos]), i = a.findIndex(x => x[1] === '3B'), j = a.findIndex(x => x[0] === b1.id); if (j >= 0) a[j][0] = a[i][0]; a[i][0] = b1.id; return a; }; c.lu = { R: set('R'), L: set('L') }; L.auto.lineup = 0; c._lu = null; const want = JSON.stringify(c.lu.R); ok(JSON.stringify(X.lineupFor(L, c, 'R').map(x => [x.p.id, x.pos])) === want, 'lineup is used as set');
  const two = L.players[c.lu.R[2][0]]; two.inj = { n: 'Test', d: 5 }; c._d = 1; const sub = X.lineupFor(L, c, 'R'); ok(sub.length === c.lu.R.length && sub[2].pos === c.lu.R[2][1] && sub[2].p !== two, 'a hurt man is replaced in his own slot'); ok(new Set(sub.map(x => x.p.id)).size === sub.length, 'nobody bats twice'); two.inj = null; c._d = 1; ok(JSON.stringify(X.lineupFor(L, c, 'R').map(x => [x.p.id, x.pos])) === want, 'and gets his spot back');
  L.auto.roster = 0; L.auto.farm = 0; X.startSeason(L); ok(L.phase === 'season', 'season starts'); while (L.phase === 'season' && L.day < 120) X.autoStep(L);
  ok(X.fam(b1, '3B') > n0 + .2, `playing and drilling teach third: ${n0} to ${X.fam(b1, '3B')}`); ok(X.ovrAt(b1, '3B') > rate0, 'and he rates better there'); ok(X.fam(cf, '2B') > f1 + .1, `a big leaguer learns a second position: ${f1} to ${X.fam(cf, '2B')}`); if (fm && L.players[fm.id]) ok(X.fam(fm, '3B') > f2 + .1, `so does a farmhand: ${f2} to ${X.fam(fm, '3B')}`);
  const mine = X.orgP(L, c); ok(mine.every(p => p.d0) && mine.some(p => p.dv.length >= 4), 'development is tracked monthly'); ok(Object.values(L.players).every(p => p.tid === L.user || !p.d0 || p.dv.length), 'tracking stays with your club');
  for (const p of mine) for (const k of X.posChoices(L, p)) if (!X.posView(L, p, k).every(Number.isFinite)) ok(false, `position view ${p.pos} at ${k}`);
  const t = X.exportText(L); ok(X.exportText(X.importText(t)) === t, 'save round trip'); let g = 0; while (L.phase !== 'spring' && g++ < 900) X.autoStep(L); ok(L.year === 1928 && X.orgP(L, L.clubs[L.user]).every(p => p.d0), 'carries into the next year');
  // era with a DH
  const [Y, D] = await start(2005, 6), e = D.clubs[D.user], dh = Y.rules(D).dh(e.lg), h = Y.orgP(D, e).find(p => p.lv === 'M' && p.pos === '1B'); ok((Y.setPos(D, h, 'DH') === null) === dh, 'DH only where the league has one'); Y.startSeason(D); for (let i = 0; i < 30; i++) Y.autoStep(D); ok(e.w + e.l > 20, 'games go on');
  console.log(`${n} checks, ${bad} failed`);
})().catch(e => { console.log(e.stack.slice(0, 1500)); process.exitCode = 1; });
