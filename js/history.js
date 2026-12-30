'use strict';
// ================= League history =================
// Plays the league season by season from 1876 with generated players who sign, develop, move, retire and
// reach the Hall of Fame. It stops at the year you chose and hands you a club. Games use a quick scoring
// model; the clubs, players, rules and record book are the same ones a played season uses.
const hteams = (L) => L.active.map(f => L.clubs[f]);
const orgP = (L, c) => { const o = []; for (const i of c.pl) { const p = L.players[i]; if (p) o.push(p); } return o; };
function newClub(L, f, y) { const i = ident(L, f, y); return L.clubs[f] = { id: f, pl: [], w: 0, l: 0, rs: 0, ra: 0, lg: i.lg, div: '', mk: market(i.city), q: R.gauss(0, 1) }; }
function join(L, p, f, lv) { if (p.tid >= 0 && L.clubs[p.tid]) L.clubs[p.tid].pl = L.clubs[p.tid].pl.filter(i => i !== p.id); L.fa = L.fa.filter(i => i !== p.id); p.tid = f; p.lv = lv || 'M'; L.clubs[f].pl.push(p.id); }
function leave(L, p) { if (p.tid >= 0 && L.clubs[p.tid]) L.clubs[p.tid].pl = L.clubs[p.tid].pl.filter(i => i !== p.id); p.tid = -1; p.lv = null; if (!L.fa.includes(p.id)) L.fa.push(p.id); }
const TPL = (y) => { const r = rulesOf(y), nP = r.rot + r.pen + (y < 1900 ? 1 : 0); return { nP, nH: r.roster - nP, rot: r.rot, pen: r.pen }; };
function poolKind(L, lg, y) { return L.opts.integrated ? 'ALL' : isNeg(lg) ? 'BL' : undefined; }
const mayPlay = (L, p, lg, y) => L.opts.integrated || (isNeg(lg) ? p.skin >= 3 : p.skin < 3 || y >= (L.opts.frozen ? Math.max(1947, L.opts.frozen < 1947 ? 9999 : 0) : 1947));
function talent(L, r, sd) { return clamp(R.gauss(46.5 + (L.tal || 0) + (r || 0), sd || 8.3), 24, 78); }
function rookie(L, y, kind, o) { o = o || {}; const age = o.age || R.weighted([18, 19, 20, 21, 22, 23], a => [1.5, 2, 2, 2.4, 2, 1][a - 18]); let pot = o.pot || talent(L, o.r); const gen = !o.pot && R.chance(y < 1950 ? .0012 : .0018); if (gen) pot = R.rand(68, 77); const cur = clamp(pot - (25 - age) * R.rand(1.2, 3.1) - R.rand(0, 5) + (gen ? 5 : 0), 21, pot); return createPlayer(L, { pos: o.pos, cur, pot, age, year: y, kind, gen }); }
function regular(L, y, kind, pos, m) { const age = Math.round(clamp(R.gauss(26.5, 3.3), 19, 36)), v = clamp(R.gauss(m, 6), 30, 76), p = createPlayer(L, { pos, cur: v, pot: v + (age < 26 ? R.rand(0, (26 - age) * 1.8) : 0), age, year: y, kind }); p.pro = Math.max(0, age - 20); p.svc = Math.max(0, age - 24); return p; }
function tplPos(y) { const t = TPL(y), o = []; for (let i = 0; i < t.nP; i++) o.push(i < t.rot + (y < 1900 ? 1 : 0) || y < 1935 ? 'SP' : 'RP'); o.push('C', 'C', ...FIELD.slice(1)); while (o.length < t.nP + t.nH) o.push(R.pick(['2B', 'SS', 'CF', 'LF', '1B', '3B'])); return o; }

// clubs join, fold, move and change leagues. Returns news lines.
function stepClubs(L, y) {
  const news = [], uf = L.user, now = new Set(), was = L.active.slice(), prev = y - 1;
  // the user's club never folds or moves against his will
  if (uf !== undefined && uf >= 0 && L.start && y > L.start && !L.opts.frozen) {
    const e0 = eraAt(L, uf, prev), e1 = eraAt(L, uf, y);
    if (e0 && !e1) { // history says it folded: keep it, and let a later newcomer never arrive
      e0[1] = NOW; news.push(`The ${e0[2]} ${e0[3]} have beaten the odds and will carry on.`); const lgs = leaguesAt(L, y); if (Object.keys(lgs).length && !L.eras.some((es, f) => f !== uf && es && eraAt(L, f, y) && eraAt(L, f, y)[7] === e0[7])) switchLg(L, uf, y, isNeg(e0[7]) ? null : 'NL');
      if (isNeg(e0[7]) && y >= 1949) { e0[1] = prev; L.jobOffer = 'league'; } else dropNewcomer(L, uf, y);
    } else if (e0 && e1 && e0[2] !== e1[2]) { L.moveOffer = { y, city: e1[2], name: e1[3], era: e1.slice(), old: e0.slice() }; if (!L.moveOK) { stayPut(L, uf, y, e0, e1); } L.moveOK = 0; }
  }
  if (!L.opts.frozen) strays(L, y, uf);
  for (const f of activeAt(L, y)) now.add(f);
  // folds: players scatter
  for (const f of was) if (!now.has(f)) { const c = L.clubs[f]; news.push(`The ${clubName(L, f, prev)} have folded.`); for (const p of orgP(L, c)) leave(L, p); delete L.clubs[f]; }
  L.active = [...now].filter(f => L.clubs[f]);
  const fresh = [...now].filter(f => !L.clubs[f]);
  for (const f of L.active) { const a = eraAt(L, f, prev), b = eraAt(L, f, y), c = L.clubs[f]; if (a && b && a !== b) { if (a[2] !== b[2]) { news.push(`The ${a[2]} ${a[3]} are now the ${b[2]} ${b[3]}.`); c.mk = market(b[2]); if (typeof newPark === 'function' && c.park) c.park = newPark(L, f, y); } else if (a[3] !== b[3]) news.push(`${a[2]} will now be called the ${b[3]}.`); if (a[7] !== b[7]) news.push(`${b[2]} joins the ${LEAGUES[b[7]]}.`); } c.lg = b[7]; }
  if (fresh.length) { const old = L.active.slice(); for (const f of fresh) { newClub(L, f, y); L.active.push(f); } for (const f of fresh) { stockClub(L, f, y, old, fresh.length); if (y > 1876) news.push(`The ${clubName(L, f, y)} join the ${LEAGUES[L.clubs[f].lg]}.`); } }
  L.active.sort((a, b) => a - b); setDivs(L, y); return news;
}
function setDivs(L, y) { const lgs = {}; for (const f of L.active) (lgs[L.clubs[f].lg] = lgs[L.clubs[f].lg] || []).push(f); L.lgs = lgs; for (const g in lgs) { const d = divisions(L, ruleYear(Object.assign({}, { opts: L.opts, year: y })), g, lgs[g]); for (const k in d) for (const f of d[k]) L.clubs[f].div = k; } }
function switchLg(L, f, y, lg) { const e = eraAt(L, f, y); if (!e || !lg) return; if (e[0] >= y) { e[7] = lg; return; } const n = e.slice(); e[1] = y - 1; n[0] = y; n[7] = lg; L.eras[f].push(n); }
function dropNewcomer(L, uf, y) { // the shortest-lived club that starts from now on in the same league is skipped
  const lg = (eraAt(L, uf, y) || [])[7]; let best = -1, bv = 1e9; L.eras.forEach((es, f) => { if (f === uf || !es || !es.length || es[0][0] < y || es[0][7] !== lg) return; const life = Math.min(300, es[es.length - 1][1] - es[0][0]) + (es[0][0] - y) * 3; if (life < bv) { bv = life; best = f; } }); if (best >= 0) L.eras[best] = [];
}
function strays(L, y, uf) { // a club that outlived its league finds another one, so nobody is left without opponents
  const by = {}; for (const f of activeAt(L, y)) { const g = eraAt(L, f, y)[7]; (by[g] = by[g] || []).push(f); }
  for (const g in by) { const neg = isNeg(g); if (neg ? y < 1949 && by[g].length > 2 : by[g].length > 2) continue; const to = Object.keys(by).filter(h => h !== g && isNeg(h) === neg && by[h].length > 2).sort((a, b) => by[a].length - by[b].length)[0];
    for (const f of by[g]) if (neg && (y >= 1949 || !to)) { const e = eraAt(L, f, y); if (e[0] >= y) L.eras[f] = L.eras[f].filter(x => x[0] < y); else { e[1] = y - 1; L.eras[f] = L.eras[f].filter(x => x[0] < y); } if (f === uf) L.jobOffer = 'league'; } else if (to) switchLg(L, f, y, neg ? to : by.NL ? 'NL' : to); }
}
function stayPut(L, f, y, e0, e1) { L.eras[f] = L.eras[f].filter(e => e[0] < y); const lg = e1[7]; e0[1] = NOW; if (lg !== e0[7]) switchLg(L, f, y, lg); // the city that wanted a club gets the next expansion team
  let n = -1, by = 1e9; L.eras.forEach((es, g) => { if (g !== f && es.length && es[0][0] > y && es[0][0] < by) { by = es[0][0]; n = g; } }); if (n >= 0 && e1[2] !== e0[2]) { const e = L.eras[n][0]; e[2] = e1[2]; e[3] = e1[3] === e0[3] ? e[3] : e1[3]; e[4] = e1[4]; for (let i = 1; i < L.eras[n].length; i++) if (L.eras[n][i][2] === e[2]) break; } }
function acceptMove(L) { L.moveOK = 1; }
function stockClub(L, f, y, old, nNew) {
  const c = L.clubs[f], lg = c.lg, kind = poolKind(L, lg, y), need = tplPos(y); const cnt = {}; const mean = y < 1901 || isNeg(lg) ? 47 : lg === 'AL' && y === 1901 ? 48 : 43;
  // raid or expansion draft: each existing club loses players it did not protect
  const donors = old.filter(g => isNeg(L.clubs[g].lg) === isNeg(lg) && g !== f); const perClub = y === 1901 ? .55 : y === 1882 || y === 1884 ? .5 : y >= 1961 ? Math.min(3, need.length * .8 / Math.max(1, donors.length)) : .35;
  for (const g of donors) { const d = L.clubs[g]; let n = Math.floor(perClub) + (R.chance(perClub % 1) ? 1 : 0); const pl = orgP(L, d).filter(p => p.lv === 'M' || p.lv === undefined).sort((a, b) => b.ovr - a.ovr), lo = y >= 1961 ? 13 : y === 1901 ? 0 : 4; while (n-- > 0) { const p = pl[R.int(Math.min(lo, pl.length - 1), pl.length - 1)]; if (p && p.tid === g && mayPlay(L, p, lg, y)) { join(L, p, f); if (g === L.user && L.start) (L.lost = L.lost || []).push(p.id); } } }
  for (const p of orgP(L, c)) { const i = need.indexOf(p.pos); if (i >= 0) need.splice(i, 1); }
  for (const pos of need) { const fa = L.fa.map(i => L.players[i]).filter(p => p && p.pos === pos && p.ovr >= 40 && p.age < 34 && mayPlay(L, p, lg, y)).sort((a, b) => b.ovr - a.ovr)[0]; if (fa && R.chance(.5)) join(L, fa, f); else { const p = regular(L, y, kind, pos, mean + (cnt[pos] ? -6 : 0)); L.players[p.id] = p; join(L, p, f); } cnt[pos] = 1; }
  for (let i = 0; i < 6; i++) { const p = rookie(L, y, kind); L.players[p.id] = p; join(L, p, f, 'P'); }
}
// choose the big-league roster; young extras stay as prospects, the rest are let go
function histRoster(L, c, y) {
  const t = TPL(y), all = orgP(L, c), keep = new Set(), kind = poolKind(L, c.lg, y); const v = (p) => p.ovr + (p.age <= 24 ? (p.pot - p.ovr) * .08 : 0);
  for (const p of all.slice()) if (p.ovr < 36 && p.age > 24) { leave(L, p); all.splice(all.indexOf(p), 1); } const pit = all.filter(isP).sort((a, b) => v(b) - v(a)), hit = all.filter(p => !isP(p)).sort((a, b) => v(b) - v(a));
  const nSP = t.rot + (y < 1900 ? 1 : 0); let sp = pit.filter(p => p.pos === 'SP').slice(0, y < 1935 ? t.nP : nSP + 1), rp = pit.filter(p => !sp.includes(p)).slice(0, t.nP - sp.length); for (const p of [...sp, ...rp]) keep.add(p.id);
  for (const pos of FIELD) { const b = hit.filter(p => p.pos === pos && !keep.has(p.id)).slice(0, pos === 'C' ? 2 : 1); b.forEach(p => keep.add(p.id)); }
  let nh = hit.filter(p => keep.has(p.id)).length; for (const p of hit) { if (nh >= t.nH) break; if (!keep.has(p.id)) { keep.add(p.id); nh++; } }
  // holes
  const have = (pos) => all.filter(p => keep.has(p.id) && p.pos === pos).length;
  const fill = (pos) => { const fa = L.fa.map(i => L.players[i]).filter(p => p && p.pos === pos && mayPlay(L, p, c.lg, y)).sort((a, b) => b.ovr - a.ovr)[0]; let p = fa; if (!p || p.ovr < 36) { p = regular(L, y, kind, pos, 40); L.players[p.id] = p; } join(L, p, c.id); keep.add(p.id); all.push(p); };
  for (const pos of FIELD) if (!have(pos)) fill(pos); if (have('C') < 2 && y > 1885) fill('C'); let np = have('SP') + have('RP'); while (np < t.nP) { fill(have('SP') < nSP ? 'SP' : y < 1935 ? 'SP' : 'RP'); np++; } let n = keep.size; while (n < rulesOf(y).roster) { fill(R.pick(['2B', 'LF', 'CF', '3B'])); n++; }
  const kids = all.filter(p => !keep.has(p.id)).sort((a, b) => b.pot + b.ovr * .5 - a.pot - a.ovr * .5); let k = 0; for (const p of kids) if (p.age <= 26 && k < 14) { p.lv = 'P'; k++; } else leave(L, p);
  for (const p of all) if (keep.has(p.id)) p.lv = 'M';
}
function clubStrength(L, c, y) {
  const act = orgP(L, c).filter(p => p.lv === 'M' && !p.out), nine = bestNine(act, rulesOf(y).dh(c.lg)); const off = nine.length ? sum(nine, x => offR(x.p.a)) / nine.length : 40; let d = 0, w = 0; for (const x of nine) if (x.pos !== 'DH') { d += defAt(x.p, x.pos) * WD[x.pos]; w += WD[x.pos]; }
  const t = TPL(y), pit = act.filter(isP), sp = pit.filter(p => p.pos === 'SP').sort((a, b) => b.ovr - a.ovr).slice(0, t.rot), rp = pit.filter(p => !sp.includes(p)).sort((a, b) => b.ovr - a.ovr); while (sp.length < t.rot && rp.length > 1) sp.push(rp.shift()); const sh = starts(t.rot, y); const ps = sp.length ? sum(sp, (p) => p.ovr * sh[sp.indexOf(p)]) / sum(sh.slice(0, sp.length)) : 38, rs = rp.length ? sum(rp, p => p.ovr) / rp.length : 38, sw = clamp(envOf(y).bfs / 38, .5, .97);
  return { off, def: w ? d / w : 45, pit: ps * sw + rs * (1 - sw), nine, sp, rp, act };
}
function starts(n, y) { return n === 1 ? [1] : n === 2 ? [.6, .4] : n === 3 ? [.42, .34, .24] : n === 4 ? (y < 1920 ? [.31, .27, .23, .19] : [.28, .26, .24, .22]) : [.21, .21, .2, .19, .19]; }
function lgMeans(L, y) { // average tools of the regulars, by group
  const s = { con: 0, pow: 0, eye: 0, kav: 0, spd: 0, def: 0, stf: 0, mov: 0, ctl: 0 }; let n = 0, m = 0, dn = 0; const rot = rulesOf(y).rot + 1;
  for (const f of L.active) { const c = L.clubs[f], act = c._act || (c._act = orgP(L, c).filter(p => p.lv === 'M')); const nine = c._s ? c._s.nine : bestNine(act, false); for (const x of nine) { const a = x.p.a; s.con += a.con; s.pow += a.pow; s.eye += a.eye; s.kav += a.kav; s.spd += a.spd; n++; if (x.pos !== 'DH') { s.def += defAt(x.p, x.pos) * WD[x.pos]; dn += WD[x.pos]; } } for (const p of act.filter(isP).sort((a, b) => b.ovr - a.ovr).slice(0, rot + 2)) { s.stf += stuff(p); s.mov += p.a.mov; s.ctl += p.a.ctl; m++; } }
  for (const k of ['con', 'pow', 'eye', 'kav', 'spd']) s[k] = n ? s[k] / n : 50; for (const k of ['stf', 'mov', 'ctl']) s[k] = m ? s[k] / m : 50; s.def = dn ? s.def / dn : 50; for (const f of L.active) delete L.clubs[f]._act; s.adj = L.adj; return s;
}
// nudge the rates so the whole league, bench and tired arms included, lands on the era's averages
function calibrate(L, T, y) { const e = envOf(y), t = { k: 0, bb: 0, hr: 0, a: 0, n: 0 }; const j = L.adj = L.adj || { k: 1, bb: 1, hr: 1, bab: 1 }; let ab = 0; for (const g in T) { const x = T[g]; if (!x.pa) continue; t.n += x.pa; t.k += x.k * x.pa; t.bb += x.bb * x.pa; t.hr += x.hr; t.a += x.avg * x.pa; } if (!t.n) return; const f = (want, got, lo, hi) => clamp(Math.pow(want / Math.max(1e-5, got), .5), lo, hi); j.k = clamp(j.k * f(e.k, t.k / t.n, .85, 1.18), .6, 1.5); j.bb = clamp(j.bb * f(e.bb, t.bb / t.n, .85, 1.18), .6, 1.5); j.hr = clamp(j.hr * f(e.hr, t.hr / t.n, .85, 1.18), .5, 1.6); if (L.user >= 0) { let rs = 0, n = 0; for (const g in T) if (T[g].pa) { rs += T[g].rg * T[g].pa; n += T[g].pa; } j.run = clamp((j.run || 1) * clamp(Math.pow(e.rg / Math.max(.1, rs / n), 1.6), .7, 1.4), .4, 1.6); } j.bab = clamp(j.bab * f(e.av, t.a / t.n, .97, 1.03), .88, 1.12); }
const winP = (e, A, H, M) => { const la = lamOf(e, A, H, M), lh = lamOf(e, H, A, M) * 1.05; return Math.pow(lh, 1.83) / (Math.pow(lh, 1.83) + Math.pow(la, 1.83)); };
function lamOf(e, A, D, M) { return e.rg * Math.exp(((A.off - M.off) * .034 - (D.pit - M.pit) * .024 - (D.def - M.def) * .009) * e.sprd + A.luck - D.luck2); }

function fastSeason(L, y) {
  const e = envOf(y), S = {}, M = { off: 0, pit: 0, def: 0 }; const act = L.active;
  for (const f of act) { const c = L.clubs[f]; c.w = c.l = c.rs = c.ra = 0; for (const p of orgP(L, c)) p.out = p.lv === 'M' && y >= 1942 && y <= 1945 && p.age >= 21 && p.age <= 34 && R.chance(y === 1942 ? .15 : .38) ? 1 : 0; for (const [f0, n] of [[isP, TPL(y).rot + 3], [p => !isP(p), 11]]) { const m = orgP(L, c).filter(p => p.lv === 'M' && f0(p)); let k = m.filter(p => !p.out).length; for (const p of m) { if (k >= n) break; if (p.out) { p.out = 0; k++; } } } const s = S[f] = c._s = clubStrength(L, c, y); s.luck = R.gauss(0, .03); s.luck2 = R.gauss(0, .03); }
  for (const g in L.lgs) { const ids = L.lgs[g], m = { off: 0, pit: 0, def: 0 }; for (const f of ids) for (const k in m) m[k] += S[f][k] / ids.length; for (const f of ids) S[f].m = m; }
  L.lg = lgMeans(L, y);
  for (const g in L.lgs) for (const [a, b, n] of pairGames(L, y, g)) { // interleague pairs come once, from the first league
    const A = S[a], H = S[b], ca = L.clubs[a], cb = L.clubs[b]; for (let i = 0; i < n; i++) { const h = i % 2, X = h ? A : H, Z = h ? H : A, cx = h ? ca : cb, cz = h ? cb : ca; let rh = R.poisson(R.gauss(1, .32) * lamOf(e, X, Z, X.m) * 1.02), ra = R.poisson(R.gauss(1, .32) * lamOf(e, Z, X, Z.m) * .98); if (rh === ra) { if (R.chance(.52)) rh++; else ra++; } cx.rs += rh; cx.ra += ra; cz.rs += ra; cz.ra += rh; if (rh > ra) { cx.w++; cz.l++; } else { cz.w++; cx.l++; } }
  }
  for (const f of act) fastLines(L, L.clubs[f], S[f], y, e);
  for (const f of act) for (const p of S[f].act) p.out = 0;
}
// games between each pair of clubs: [a, b, n]
function pairGames(L, y, lg) {
  const all = L.active, out = [], G = gamesIn(ruleYear({ opts: L.opts, year: y }), lg), mine = L.lgs[lg]; const il = !isNeg(lg) && y >= 1997 && L.lgs.NL && L.lgs.AL; if (il && lg === 'AL') return out;
  const T = il ? all.filter(f => !isNeg(L.clubs[f].lg)) : mine, n = T.length; if (n < 2) return out;
  const w = (a, b) => { const A = L.clubs[a], C = L.clubs[b]; if (A.lg !== C.lg) return y >= 2023 ? 3.1 : y < 2013 ? 1 : 1.33; if (!A.div) return 1; return A.div === C.div ? (y >= 2023 ? 13 : y >= 2001 ? 19 : y < 1994 ? 18 : 12.5) : (y >= 2023 ? 6.4 : y >= 2001 ? 6.6 : y < 1994 ? 12 : 11); };
  const W = T.map(a => T.map(b => a === b ? 0 : w(a, b))); for (let it = 0; it < 30; it++) for (let i = 0; i < n; i++) { const s = sum(W[i]); for (let j = 0; j < n; j++) { const k = Math.sqrt(G / s); W[i][j] *= k; W[j][i] = W[i][j]; } }
  const N = T.map(() => new Array(n).fill(0)), need = T.map(() => G); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const v = Math.floor(W[i][j]); N[i][j] = v; need[i] -= v; need[j] -= v; }
  for (let g = 0; g < 5000; g++) { let i = -1; for (let k = 0; k < n; k++) if (need[k] > 0 && (i < 0 || need[k] > need[i])) i = k; if (i < 0) break; let b = -1, bv = -99; for (let j = 0; j < n; j++) if (j !== i && need[j] > 0) { const a = Math.min(i, j), c = Math.max(i, j), v = W[a][c] - N[a][c] + need[j] * .05 + R.next() * .3; if (v > bv) { bv = v; b = j; } } if (b < 0) break; N[Math.min(i, b)][Math.max(i, b)]++; need[i]--; need[b]--; }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (N[i][j]) out.push([T[i], T[j], N[i][j]]); return out;
}
function split(total, ws) { // share out a whole number in proportion to weights
  const s = sum(ws) || 1, raw = ws.map(w => total * w / s), o = raw.map(Math.floor); let left = total - sum(o); const ix = raw.map((v, i) => [v - o[i], i]).sort((a, b) => b[0] - a[0]); for (let i = 0; i < ix.length && left > 0; i++, left--) o[ix[i][1]]++; return o;
}
function fastLines(L, c, s, y, e) {
  const G = c.w + c.l, dh = rulesOf(y).dh(c.lg), lg = L.lg, ppg = 27 / (1 - e.obp * .985) + (y < 1900 ? 1.5 : 0), ord = battingOrder(s.nine), used = new Set(ord.map(x => x.p.id)), bench = s.act.filter(p => !isP(p) && !used.has(p.id)), rows = []; let idle = 0;
  ord.forEach((x, i) => { let g = G - R.int(0, Math.round(G * .07)) - (x.pos === 'C' ? Math.round(G * (y < 1950 ? .26 : .18)) : 0); if (R.chance(.24)) g -= R.int(Math.round(G * .1), Math.round(G * .5)); g = clamp(g, Math.round(G * .3), G); idle += G - g; rows.push([x.p, g, Math.round(g * (ppg / 9) * (1.09 - i * .021) * .97)]); });
  if (bench.length) { const w = bench.map(p => Math.exp((p.ovr - 42) * .06) * (p.pos === 'C' ? 1.2 : 1)), gs = split(Math.round(idle), w); bench.forEach((p, i) => { const g = Math.min(G, Math.round(gs[i] * 1.25)); if (g) rows.push([p, g, Math.round(gs[i] * ppg / 9 * .95 + g * .15)]); }); }
  // pitchers
  const t = TPL(y), sh = starts(s.sp.length || 1, y), outs = Math.round(G * 27 * .995), ps = [], gsA = split(Math.round(G * (y < 1890 ? .97 : y < 1920 ? .88 : .84)), sh.slice(0, s.sp.length).map(v => v * (R.chance(.2) ? R.rand(.35, .8) : R.rand(.78, 1.08)))); let oL = outs, gL = G; const oPer = Math.min(27, e.bfs * (1 - e.obp) * .985);
  s.sp.forEach((p, i) => { const g = Math.min(gL, gsA[i]); gL -= g; const o = Math.min(oL, Math.round(g * oPer * (1 + (p.a.sta - 54) * .007) * R.rand(.96, 1.03))); oL -= o; ps.push([p, g + (y < 1960 ? R.int(0, 6) : 0), g, o]); });
  const rp = s.rp.length ? s.rp : s.sp; const rw = rp.map((p, i) => Math.exp((p.ovr - 45) * .025) * (p.pos === 'SP' && y >= 1960 ? 1.2 : 1)), gs2 = split(Math.max(0, gL), rw.map((v, i) => rp[i].pos === 'SP' ? v * 3 : v * .15)), ro = split(Math.max(0, oL), rw.map((v, i) => v + gs2[i] * .28)); rp.forEach((p, i) => { const z = ps.find(q => q[0] === p); if (z) { z[2] += gs2[i]; z[1] += gs2[i]; z[3] += ro[i]; } else ps.push([p, Math.max(gs2[i], Math.min(Math.round(G * .55), Math.round(gs2[i] + Math.max(0, ro[i] - gs2[i] * oPer * .85) / Math.max(2.8, e.rbf * .7)))) || (ro[i] ? 1 : 0), gs2[i], ro[i]]); });
  const pl = ps.filter(z => z[3] > 0).map(z => [z[0], quickPit(z[0], z[1], z[2], z[3], e, lg)]);
  const rr = split(c.ra, pl.map(z => z[1][P.r] + .5)); pl.forEach((z, i) => { const f = z[1][P.r] ? z[1][P.er] / z[1][P.r] : e.er; z[1][P.r] = rr[i]; z[1][P.er] = Math.round(rr[i] * f); });
  const cgR = lerpT([[1876, .92], [1890, .9], [1904, .87], [1920, .57], [1940, .44], [1960, .27], [1975, .27], [1990, .11], [2000, .05], [2015, .02], [2026, .008]], y)[0];
  // wins and losses go to pitchers in proportion to work and quality
  const dw = (z) => z[1][P.gs] + (z[1][P.g] - z[1][P.gs]) * (y >= 1985 ? .19 : .15), wq = (z) => { const q = Math.exp(clamp(z[0].ovr - 50, -20, 22) * .03); return q / (1 + q); }, wt = pl.map(z => dw(z) * wq(z)), lt = pl.map(z => dw(z) * (1 - wq(z))), W = split(c.w, wt), Ls = split(c.l, lt); const svN = y < 1920 ? .02 : lerpT([[1920, .08], [1950, .15], [1975, .4], [1990, .5], [2026, .5]], y)[0], rel = pl.filter(z => z[1][P.gs] < z[1][P.g] * .5).sort((a, b) => b[0].ovr - a[0].ovr), sv = split(Math.round(c.w * svN), rel.map((z, i) => y >= 1985 ? [1, .1, .05][i] || .02 : y >= 1965 ? [1, .4, .15][i] || .08 : 1));
  pl.forEach((z, i) => { z[1][P.w] = W[i]; z[1][P.l] = Ls[i]; z[1][P.cg] = R.binom(z[1][P.gs], clamp(cgR * (1 + (z[0].a.sta - 54) * .015 + (z[0].ovr - 50) * .01), 0, 1)); const q = clamp(.075 * Math.exp(-(era(z[1]) - 3) * .5) * (e.rg < 4 ? 1.3 : 1), 0, .3); z[1][P.sho] = Math.min(z[1][P.cg], R.binom(z[1][P.gs], q * (y < 1960 ? 1 : cgR * 2.4))); }); rel.forEach((z, i) => { z[1][P.sv] = sv[i] || 0; });
  if (!dh) for (const z of pl) { const g = z[1][P.g], pa = Math.round((z[1][P.o] / 27) * (ppg / 9) * .88); if (pa) rows.push([z[0], g, pa]); }
  const bl = rows.map(r => [r[0], quickBat(r[0], r[1], r[2], e, lg)]); const R0 = split(c.rs, bl.map(b => b[1][B.r] + .3)), BI = split(Math.round(c.rs * (y < 1920 ? .84 : .95)), bl.map(b => b[1][B.bi] + .2)); bl.forEach((b, i) => { b[1][B.r] = Math.max(R0[i], 0); b[1][B.bi] = Math.max(BI[i], b[1][B.hr]); });
  const er = split(Math.round(G * e.e * Math.exp(-(s.def - lg.def) * .02)), rows.map(r => isP(r[0]) ? .1 * r[1] : r[1] * Math.exp(-(r[0].a.fld - 50) * .03) * (['SS', '3B', '2B'].includes(r[0].pos) ? 2 : .7))); bl.forEach((b, i) => { b[1][B.e] = er[i]; });
  for (const [p, b] of bl) lineOf(p, c.id).b = b; for (const [p, q] of pl) lineOf(p, c.id).p = q;
}

// ================= Postseason =================
const wpct = (c) => c.w + c.l ? c.w / (c.w + c.l) : 0;
function standing(L, ids) { return ids.slice().sort((a, b) => { const A = L.clubs[a], C = L.clubs[b]; return wpct(C) - wpct(A) || (C.rs - C.ra) - (A.rs - A.ra); }); }
function seeds(L, lg, n) { const ids = L.lgs[lg], dv = {}; for (const f of ids) (dv[L.clubs[f].div] = dv[L.clubs[f].div] || []).push(f); const W = standing(L, Object.values(dv).map(d => standing(L, d)[0])), rest = standing(L, ids.filter(f => !W.includes(f))); return [...W, ...rest].slice(0, n); }
function pennant(L, lg) { return standing(L, L.lgs[lg])[0]; }
// L.post = {fmt, round, groups:[{lgs, alive:{lg:[fid]}}], series:[{r,name,g,lg,a,b,wa,wb,bo,done}]}
function startPost(L, y) {
  const ry = ruleYear({ opts: L.opts, year: y }), fmt = postFmt(ry), S = L.seasons[y] = L.seasons[y] || {}; S.pen = {}; S.post = []; for (const lg in L.lgs) S.pen[lg] = pennant(L, lg); S.ch = null;
  const maj = lgSort(L.lgs).filter(g => !isNeg(g)), neg = lgSort(L.lgs).filter(isNeg); const g = []; if (maj.length === 1 && !(fmt && fmt.one)) S.ch = S.pen[maj[0]];
  if (fmt && (maj.length > 1 || fmt.one)) g.push({ k: 'M', fmt, lgs: maj.slice(0, fmt.one ? 1 : 2), alive: {} }); if (neg.length > 1 && negTitle(ry)) g.push({ k: 'N', fmt: { per: 1, bo: [7], name: 'Negro World Series' }, lgs: neg.slice(0, 2), alive: {} }); else if (neg.length) S.nch = S.pen[neg[0]];
  for (const q of g) for (const lg of q.lgs) q.alive[lg] = seeds(L, lg, q.fmt.per); L.post = { round: 0, groups: g, series: [] }; for (const q of g) { q.r = 0; mkRound(L, q); } if (!g.length) L.post = null; return L.post;
}
function mkRound(L, q) {
  const last = q.r === q.fmt.bo.length - 1, bo = q.fmt.bo[q.r], nm = roundNames(q.fmt)[q.r], add = (a, b, lg) => L.post.series.push({ g: q.k, r: q.r, name: nm, lg, a, b, wa: 0, wb: 0, bo, done: false });
  if (last) { const [x, z] = q.lgs.length > 1 ? q.lgs.map(l => q.alive[l][0]) : q.alive[q.lgs[0]]; const s = [x, z].sort((a, b) => wpct(L.clubs[b]) - wpct(L.clubs[a])); add(s[0], s[1], ''); return; }
  for (const lg of q.lgs) { const al = q.alive[lg], by = q.r === 0 ? q.fmt.byes || 0 : 0, pl = al.slice(by); for (let i = 0; i < pl.length / 2; i++) add(pl[i], pl[pl.length - 1 - i], lg); }
}
function seriesWin(L, s) { // called when a series is decided; advances its group when the round is over
  s.done = true; const q = L.post.groups.find(g => g.k === s.g), w = s.wa > s.wb ? s.a : s.b, l = w === s.a ? s.b : s.a, S = L.seasons[L.year]; S.post.push([s.name, s.lg, w, l, Math.max(s.wa, s.wb), Math.min(s.wa, s.wb), s.g]); for (const lg in q.alive) if (s.lg === lg) q.alive[lg] = q.alive[lg].filter(f => f !== l);
  if (L.post.series.some(x => x.g === s.g && !x.done)) return; if (q.r === q.fmt.bo.length - 1) { if (s.g === 'M') S.ch = w; else S.nch = w; q.done = true; } else { if (q.r === q.fmt.bo.length - 2 || q.fmt.bo.length > 1) for (const lg of q.lgs) if (q.alive[lg].length === 1) S.pen[lg] = q.alive[lg][0]; q.r++; mkRound(L, q); }
}
function fastPost(L, y) { const e = envOf(y); if (!startPost(L, y)) return; let guard = 0; while (L.post.groups.some(q => !q.done) && guard++ < 60) for (const s of L.post.series.filter(x => !x.done)) { const A = L.clubs[s.a]._s, C = L.clubs[s.b]._s, m = A.m, pr = winP(e, C, A, m), n = (s.bo + 1) / 2; while (s.wa < n && s.wb < n) if (R.chance(pr)) s.wa++; else s.wb++; seriesWin(L, s); } L.post = null; }

// ================= One winter of history =================
function histWinter(L, y) { // y: the season about to start
  const uf = null; const people = Object.values(L.players);
  for (const p of people) { if (p.st && p.st.p) armWear(p, p.st.p[P.o]); p.st = null; p.prt = null; p.age++; p.pro++; if (p.lv === 'M') p.svc++; p.rook = p.svcY ? 0 : 1; develop(p, 1, 1); if (R.chance(.05) && p.age < 33) { const n = p.ovr; rollInjury(p, y); p.inj = null; } }
  // careers end
  for (const p of people) { const sc = p.lv === 'M' ? 0 : 1; if (p.age >= 41 || (p.age >= 32 && p.ovr < 45 && R.chance(.5 + sc * .4)) || (p.tid < 0 && (p.age >= 30 || p.ovr < 38)) || (p.lv === 'P' && p.age >= 26 && p.ovr < 42) || (p.age >= 36 && p.ovr < 52 && R.chance(.6))) retire(L, p); }
  L.fa = L.fa.filter(i => L.players[i] && L.players[i].age < 34).slice(-140);
  const order = standing(L, L.active).reverse(), ry = rulesOf(y);
  // the color line falls: Negro League stars move
  if (y >= 1947 && y <= 1949 && !L.opts.integrated && !L.opts.frozen) { const maj = L.active.filter(f => !isNeg(L.clubs[f].lg)), n = L.active.filter(f => isNeg(L.clubs[f].lg)); const st = n.flatMap(f => orgP(L, L.clubs[f])).filter(p => p.age < 34 && (p.ovr > 52 || p.pot > 58)).sort((a, b) => b.pot + b.ovr - a.pot - a.ovr).slice(0, y === 1947 ? 5 : 22); for (const p of st) if (maj.length) join(L, p, R.pick(maj), p.ovr > 48 ? 'M' : 'P'); }
  // free agents and trades
  const mv = []; for (const f of L.active) for (const p of orgP(L, L.clubs[f])) if (p.lv === 'M' && ((ry.reserve === 0 && R.chance(.35)) || (ry.freeAgency && p.svc >= 6 && R.chance(.22)))) mv.push(p); for (const p of mv.sort((a, b) => b.ovr - a.ovr)) { const lg = L.clubs[p.tid].lg, to = R.weighted(L.active.filter(f => isNeg(L.clubs[f].lg) === isNeg(lg)), f => Math.pow(L.clubs[f].mk, 2.5) * (.7 + wpct(L.clubs[f]))); if (to !== p.tid) join(L, p, to); }
  for (let i = 0; i < L.active.length * .8; i++) { const a = R.pick(L.active), b = R.pick(L.active); if (a === b || isNeg(L.clubs[a].lg) !== isNeg(L.clubs[b].lg)) continue; const pa = R.pick(orgP(L, L.clubs[a])), v = pa && pa.ovr * .6 + pa.pot * .4; const cand = pa && orgP(L, L.clubs[b]).filter(p => Math.abs(p.ovr * .6 + p.pot * .4 - v) < 3 && p.pos !== pa.pos && p.lv === pa.lv); if (cand && cand.length) { const pb = R.pick(cand); join(L, pa, b, pa.lv); join(L, pb, a, pb.lv); } }
  if (y < 1976 && y > 1890) for (const f of L.active) { const c = L.clubs[f]; if (c.mk < .95 && R.chance(.16)) { const s = orgP(L, c).filter(p => p.lv === 'M').sort((a, b) => b.ovr - a.ovr)[R.int(0, 3)], rich = L.active.filter(g => L.clubs[g].mk > 1.03 && L.clubs[g].lg === c.lg); if (s && rich.length) join(L, s, R.pick(rich)); } }
  // young players sign
  const per = clamp(rulesOf(y).roster * .19, 2.4, 4.6); order.forEach((f, i) => { const c = L.clubs[f], n = Math.floor(per) + (R.chance(per % 1) ? 1 : 0); for (let k = 0; k < n; k++) { const edge = ry.draft ? (k === 0 ? 3.2 - 3.2 * i / order.length : 0) : (c.mk - 1) * 7 + c.q * .7; const p = rookie(L, y, poolKind(L, c.lg, y), { r: edge }); L.players[p.id] = p; join(L, p, f, 'P'); } if (R.chance(.12)) c.q = R.gauss(0, 1); });
}
// steer the amateur classes so big-league regulars keep averaging about 50
function talStep(L, m) { L.tal = clamp((L.tal || 0) + (50 - m) * .2 - (m - (L.talM || m)) * 1.1, -9, 9); L.talM = m; }
function histTalent(L) { let s = 0, n = 0; for (const f of L.active) if (L.clubs[f]._s) for (const x of L.clubs[f]._s.nine) { s += x.p.ovr; n++; } if (n) talStep(L, s / n); }
function histSeason(L, y) {
  L.year = y; stepClubs(L, y); if (y > 1876) { for (const f of L.active) histRoster(L, L.clubs[f], y); } fastSeason(L, y); fastPost(L, y); closeSeason(L); calibrate(L, L.totals, y); histTalent(L); if (y >= 1936) hofElect(L, y, null); for (const f of L.active) delete L.clubs[f]._s;
}
function blankLeague(opts) { return { v: 1, year: 1876, phase: 'pre', day: 0, opts: Object.assign({ frozen: 0, integrated: false }, opts), user: -1, start: 0, nextPid: 1, players: {}, clubs: {}, active: [], fa: [], ret: [], hof: [], seasons: {}, eras: copyEras(), tal: 0, news: [] }; }
// Generate everything before `start`, a slice at a time so the page stays alive.
async function genHistory(L, start, onStep) { let t = Date.now(); for (let y = 1876; y < start; y++) { if (y > 1876) histWinter(L, y); histSeason(L, y); if (onStep && Date.now() - t > 40) { onStep(y); await new Promise(r => setTimeout(r, 0)); t = Date.now(); } } L.year = start; return L; }
