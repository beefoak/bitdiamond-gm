'use strict';
// ================= The record book: closing a season, awards, retirement, Hall of Fame =================
const AW = { MVP: 'Most Valuable Player', ACE: 'Ace Award', ROY: 'Rookie of the Year', GM: 'Golden Mitt', AS: 'All-Star', BAT: 'Batting title', HRK: 'Home run title', RBI: 'RBI title', WIN: 'Wins title', ERA: 'ERA title', SO: 'Strikeout title', TC: 'Champion', POST: 'Series MVP', TOP: 'Best player (retrospective)', TOPP: 'Best pitcher (retrospective)' };
function giveAw(p, y, k) { (p.aw = p.aw || []).push([y, k]); }
const awCount = (p, k) => (p.aw || []).filter(a => a[1] === k).length;
function stOf(p) { return p.st; }
function newLine(p, t) { return p.st = { t, b: null, p: null, w: 0 }; }
function lineOf(p, t) { if (!p.st || p.st.t !== t) { if (p.st && (p.st.b || p.st.p)) (p.prt = p.prt || []).push(p.st); newLine(p, t); } return p.st; }
function seasonLine(p) { // every stint of the current season added up
  const parts = [...(p.prt || []), ...(p.st ? [p.st] : [])]; if (parts.length === 1) return parts[0]; const o = { t: p.st ? p.st.t : -1, b: null, p: null };
  for (const s of parts) { if (s.b) o.b = addTo(o.b || newB(), s.b); if (s.p) o.p = addTo(o.p || newPl(), s.p); } return o;
}
function teamGames(c) { return c.w + c.l; }
function leagueTotals(L) { // {lg: totals}, from the current season's stints
  const T = {}; const get = (g) => T[g] = T[g] || { b: newB(), p: newPl(), g: 0 };
  for (const id in L.players) { const p = L.players[id]; if (!p.st && !p.prt) continue; for (const s of [...(p.prt || []), ...(p.st ? [p.st] : [])]) { const c = L.clubs[s.t]; if (!c) continue; const t = get(c.lg); if (s.b) addTo(t.b, s.b); if (s.p) addTo(t.p, s.p); } }
  for (const f of L.active) get(L.clubs[f].lg).g += teamGames(L.clubs[f]);
  const o = {}; for (const g in T) o[g] = lgTotals(T[g].b, T[g].p, T[g].g); return o;
}
const qualPA = (g, y) => g * (y < 1920 ? 2.6 : y < 1957 ? 2.6 : 3.1), qualO = (g, y) => g * 3 * (y < 1893 ? .8 : 1);
function awardRow(p, l, t) { const s = l.p && l.p[P.o] && isP(p) ? `${l.p[P.w]}-${l.p[P.l]}, ${era(l.p).toFixed(2)} ERA, ${l.p[P.k]} K` : l.b ? `${f3(avg(l.b))}, ${l.b[B.hr]} HR, ${l.b[B.bi]} RBI` : ''; return [p.id, fullName(p), p.pos, t, s, Math.round((l.w || 0) * 10) / 10]; }
function closeSeason(L) { // needs: clubs' w/l/rs/ra, players' stints, L.post (series list), champions
  const y = L.year, T = L.totals = leagueTotals(L), S = L.seasons[y] = L.seasons[y] || {}; S.st = {}; S.lt = {}; S.aw = {};
  for (const f of L.active) { const c = L.clubs[f]; S.st[f] = [c.w, c.l, c.rs, c.ra, c.lg, c.div || '']; } for (const g in T) S.lt[g] = { a: +T[g].avg.toFixed(4), o: +T[g].obp.toFixed(4), s: +T[g].slg.toFixed(4), e: +T[g].era.toFixed(2), r: +T[g].rg.toFixed(2), h: T[g].hr, k: +T[g].k.toFixed(3) };
  const wk = lerpT([[1876, .28], [1890, .45], [1910, .8], [1930, 1]], y)[0]; for (const g in T) T[g].wk = wk;
  const by = {};
  for (const id in L.players) {
    const p = L.players[id]; if (!p.st && !p.prt) continue; const parts = [...(p.prt || []), ...(p.st ? [p.st] : [])].filter(s => s.b || s.p); if (!parts.length) continue; let W = 0;
    for (const s of parts) { const c = L.clubs[s.t], t = T[c ? c.lg : 'NL']; if (!t) continue; const pf = c && c.park ? 1 + (c.park.h - 1) * .5 : 1; s.w = (s.b ? batWar(s.b, p.pos, isP(p) ? 50 : defAt(p, p.pos), t, pf) : 0) + (s.p ? pitWar(s.p, t) : 0); W += s.w; p.car.push(rowOf(y, s, t)); }
    const l = seasonLine(p); l.w = W; l.pid = p.id; const c = L.clubs[l.t]; if (!c) continue; (by[c.lg] = by[c.lg] || []).push({ p, l, c }); p.lw = Math.round(W * 10) / 10;
    if (p.deb === undefined) p.deb = y; p.svcY = (p.svcY || 0) + 1;
  }
  for (const lg in by) awards(L, y, lg, by[lg], S.aw[lg] = {});
  if (y >= 1956 && y < 1967) oneAward(S, 'ACE'); if (y === 1947 || y === 1948) oneAward(S, 'ROY');
  for (const lg in S.aw) for (const k in S.aw[lg]) for (const r of k === 'GM' || k === 'AS' ? S.aw[lg][k] : [S.aw[lg][k]]) { const p = r && L.players[r[0]]; if (p) giveAw(p, y, k); }
  if (S.ch !== undefined && S.ch !== null && L.clubs[S.ch]) for (const id of L.clubs[S.ch].pl) { const p = L.players[id]; if (p && p.st && p.st.t === S.ch) giveAw(p, y, 'TC'); }
  if (S.nch !== undefined && L.clubs[S.nch]) for (const id of L.clubs[S.nch].pl) { const p = L.players[id]; if (p && p.st && p.st.t === S.nch) giveAw(p, y, 'TC'); }
  for (const f of L.active) { const c = L.clubs[f]; c.last = [c.w, c.l]; }
}
function rowOf(y, s, t) { const r = { y, t: s.t, w: Math.round(s.w * 10) / 10 }; if (s.b && s.b[B.g]) { r.b = s.b; r.x = opsPlus(s.b, t); } if (s.p && s.p[P.g]) { r.p = s.p; r.z = eraPlus(s.p, t); } return r; }
function oneAward(S, k) { let best = null; for (const g in S.aw) if (!isNeg(g) && S.aw[g][k] && (!best || S.aw[g][k][5] > best[1][5])) best = [g, S.aw[g][k]]; for (const g in S.aw) if (!isNeg(g) && best && g !== best[0]) delete S.aw[g][k]; }
function awards(L, y, lg, rows, A) {
  const g = Math.max(...L.active.filter(f => L.clubs[f].lg === lg).map(f => teamGames(L.clubs[f]))), qp = qualPA(g, y), qo = qualO(g, y), top = (f, flt) => { let b = null, bv = -1e9; for (const r of rows) { if (flt && !flt(r)) continue; const v = f(r); if (v > bv) { bv = v; b = r; } } return b; };
  const hit = rows.filter(r => r.l.b && !isP(r.p)), pit = rows.filter(r => r.l.p && r.l.p[P.o]), set = (k, r) => { if (r) A[k] = awardRow(r.p, r.l, r.l.t); };
  const wp = (r) => r.c.w / Math.max(1, teamGames(r.c)), mv = !isNeg(lg) && ((y >= 1911 && y <= 1914) || (y >= 1922 && y <= 1929) || y >= 1931);
  set(mv ? 'MVP' : 'TOP', top(r => r.l.w * (isP(r.p) ? .8 : 1) + wp(r) * 4 + R.gauss(0, .35)));
  if (pit.length) set(!isNeg(lg) && y >= 1956 ? 'ACE' : 'TOPP', top(r => isP(r.p) && r.l.p ? r.l.w + r.l.p[P.w] * .06 + r.l.p[P.sv] * .05 + R.gauss(0, .3) : -99));
  if (!isNeg(lg) && y >= 1947) set('ROY', top(r => r.l.w + R.gauss(0, .3), r => r.p.deb === undefined || r.p.deb === y || r.p.rook));
  const q = hit.filter(r => r.l.b[B.pa] >= qp); set('BAT', q.reduce((a, r) => !a || avg(r.l.b) > avg(a.l.b) ? r : a, null)); set('HRK', top(r => r.l.b ? r.l.b[B.hr] + r.l.b[B.bi] / 1e4 : -1)); set('RBI', top(r => r.l.b ? r.l.b[B.bi] : -1));
  set('WIN', top(r => r.l.p ? r.l.p[P.w] : -1)); set('SO', top(r => r.l.p ? r.l.p[P.k] : -1)); set('ERA', pit.filter(r => r.l.p[P.o] >= qo).reduce((a, r) => !a || era(r.l.p) < era(a.l.p) ? r : a, null));
  if (!isNeg(lg) && y >= 1957) { A.GM = []; for (const pos of FIELD) { const b = hit.filter(r => r.p.pos === pos && r.l.b[B.g] > g * .6).sort((a, c) => defAt(c.p, pos) - defAt(a.p, pos) + R.gauss(0, 1))[0]; if (b) A.GM.push(awardRow(b.p, b.l, b.l.t)); } }
  if (y >= 1933 && y !== 1945 && y !== 2020 && !L.asDone) { A.AS = []; const s = rows.slice().sort((a, b) => b.l.w - a.l.w), n = y < 1970 ? 20 : 27; const seen = new Set(); for (const pos of FIELD) for (const r of s.filter(r => r.p.pos === pos).slice(0, 2)) { seen.add(r.p.id); A.AS.push(awardRow(r.p, r.l, r.l.t)); } for (const r of s) { if (A.AS.length >= n) break; if (!seen.has(r.p.id)) A.AS.push(awardRow(r.p, r.l, r.l.t)); } }
}

// ================= Retirement and the Hall =================
function retire(L, p) {
  const c = L.clubs[p.tid]; if (c) c.pl = c.pl.filter(i => i !== p.id); L.fa = L.fa.filter(i => i !== p.id); delete L.players[p.id];
  if (!p.car.some(r => !r.m) && !p.keep) return;
  const r = { id: p.id, fn: p.fn, ln: p.ln, nick: p.nick, pos: p.pos, born: p.born, nat: p.nat, town: p.town, skin: p.skin, bt: p.bt, th: p.th, ht: p.ht, wt: p.wt, car: p.car.filter(x => !x.m || p.keep || x.y > (L.start || 9999) - 8), aw: p.aw || [], pk: p.pk || p.ovr, pv: p.pv, ry: L.year, dr: p.dr, w: Math.round(carWar(p.car) * 10) / 10 };
  L.ret.push(r); L._ret = null;
}
function retMap(L) { if (!L._ret || L._ret.size !== L.ret.length) { L._ret = new Map(L.ret.map(r => [r.id, r])); } return L._ret; }
const anyP = (L, id) => L.players[id] || retMap(L).get(+id);
function hofScore(r) { const pit = isP(r), rows = r.car.filter(x => !x.m), b = sumRows(rows, 'b'), p = sumRows(rows, 'p'), top = rows.map(x => x.w).sort((a, c) => c - a).slice(0, 7); let s = r.w * .55 + sum(top) * .75 + awCount(r, 'MVP') * 5 + awCount(r, 'ACE') * 5 + awCount(r, 'TOP') * 3 + awCount(r, 'TOPP') * 3 + awCount(r, 'AS') * .7 + awCount(r, 'BAT') * 1.5 + awCount(r, 'TC') * .6; if (!pit) s += (b[B.h] >= 3000 ? 14 : b[B.h] >= 2500 ? 5 : 0) + (b[B.hr] >= 500 ? 12 : b[B.hr] >= 400 ? 4 : 0); else s += (p[P.w] >= 300 ? 12 : p[P.w] >= 220 ? 4 : 0) + (p[P.sv] >= 400 ? 14 : p[P.sv] >= 300 ? 6 : 0) + (p[P.k] >= 3000 ? 8 : 0); if (rows.some(x => { const c = L_lgOf(x); return isNeg(c); })) s *= 1.55; return s; }
let _lgCtx = null; function L_lgOf(row) { const e = _lgCtx && eraAt(_lgCtx, row.t, row.y); return e ? e[7] : ''; }
const HOF_LINE = 72;
function hofBallot(L, y) { _lgCtx = L; return L.ret.filter(r => !r.hof && !r.off && (y === 1936 ? r.ry <= 1931 : r.ry <= y - 5 && r.ry > y - 21) && r.w > 18).map(r => { r.hs = r.hs || Math.round(hofScore(r)); return r; }).filter(r => r.hs >= 48).sort((a, b) => b.hs - a.hs); }
function hofElect(L, y, votes) { // votes: ids the user backed, or null for the committee alone
  if (y < 1936) return []; const bal = hofBallot(L, y), n = y === 1936 ? 40 : 5, inn = [];
  for (const r of bal) { if (inn.length >= n) break; const v = r.hs + (votes ? (votes.includes(r.id) ? 9 : -2) : 0) + R.gauss(0, 2); if (v >= (y === 1936 ? 78 : HOF_LINE)) { r.hof = y; inn.push(r); L.hof.push([y, r.id]); } else if (y - r.ry >= 20) r.off = 1; }
  return inn;
}

// ================= Record queries (scan the career rows; cached until the season changes) =================
const eraBand = [['All time', 0, 9999], ['1876-1900', 1876, 1900], ['Dead ball 1901-19', 1901, 1919], ['Live ball 1920-46', 1920, 1946], ['Golden age 1947-68', 1947, 1968], ['Expansion 1969-93', 1969, 1993], ['Modern 1994-', 1994, 9999]];
const REC = [ // key, label, side, value, low is better, needs qualification
  ['HR', 'Home runs', 'b', s => s[B.hr]], ['H', 'Hits', 'b', s => s[B.h]], ['RBI', 'Runs batted in', 'b', s => s[B.bi]], ['R', 'Runs', 'b', s => s[B.r]], ['AVG', 'Batting average', 'b', avg, 0, 1], ['OPS', 'OPS', 'b', ops, 0, 1], ['2B', 'Doubles', 'b', s => s[B.d]], ['3B', 'Triples', 'b', s => s[B.t]], ['SB', 'Stolen bases', 'b', s => s[B.sb]], ['BB', 'Walks', 'b', s => s[B.bb]],
  ['W', 'Wins', 'p', s => s[P.w]], ['SO', 'Strikeouts', 'p', s => s[P.k]], ['ERA', 'Earned run average', 'p', era, 1, 1], ['SV', 'Saves', 'p', s => s[P.sv]], ['SHO', 'Shutouts', 'p', s => s[P.sho]], ['CG', 'Complete games', 'p', s => s[P.cg]], ['IP', 'Innings', 'p', s => s[P.o] / 3], ['WAR', 'WAR', 'w', null],
];
function* allPeople(L) { for (const id in L.players) yield L.players[id]; for (const r of L.ret) yield r; }
function recordList(L, key, o) { // o: {scope:'season'|'career', from, to, fid, n}
  const k = REC.find(r => r[0] === key), [, , side, f, low, qual] = k, out = [], n = o.n || 10, from = o.from || 0, to = o.to || 9999;
  const lim = L.phase && L.players;
  for (const p of allPeople(L)) {
    if (!p.car.length) continue; if (o.scope === 'season') {
      const ys = {}; for (const r of p.car) { if (r.m || r.y < from || r.y > to || (o.fid !== undefined && r.t !== o.fid)) continue; (ys[r.y] = ys[r.y] || []).push(r); }
      for (const y in ys) { const rs = ys[y]; let v; if (side === 'w') v = sum(rs, r => r.w); else { const s = rs.length === 1 ? rs[0][side] : rs.some(r => r[side]) ? sumRows(rs, side) : null; if (!s) continue; if (qual) { const g = gamesIn(+y, 'NL'); if (side === 'b' ? s[B.pa] < qualPA(g, +y) : s[P.o] < qualO(g, +y)) continue; } v = f(s); } if (v > 0) out.push({ p, v, y: +y, t: rs[rs.length - 1].t }); }
    } else { const rs = p.car.filter(r => !r.m && r.y >= from && r.y <= to && (o.fid === undefined || r.t === o.fid)); if (!rs.length) continue; let v; if (side === 'w') v = sum(rs, r => r.w); else { const s = sumRows(rs, side); if (qual && (side === 'b' ? s[B.pa] < 3000 : s[P.o] < 3000)) continue; v = f(s); } if (v > 0) out.push({ p, v, y: rs[0].y, y2: rs[rs.length - 1].y, t: rs[rs.length - 1].t }); }
    if (out.length > 4000) { out.sort((a, b) => low ? a.v - b.v : b.v - a.v); out.length = 200; }
  }
  out.sort((a, b) => low ? a.v - b.v : b.v - a.v); return out.slice(0, n);
}
function recFmt(key, v) { return key === 'AVG' || key === 'OPS' ? f3(v) : key === 'ERA' ? v.toFixed(2) : key === 'WAR' ? v.toFixed(1) : key === 'IP' ? Math.round(v).toLocaleString('en-US') : Math.round(v).toLocaleString('en-US'); }
function bestMark(L, key, o) { const r = recordList(L, key, Object.assign({ scope: 'season', n: 1 }, o))[0]; return r || null; }
