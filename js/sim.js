'use strict';
// ================= Plate appearances =================
// Ratings are read relative to the league's regulars that year (L.lg), so an average hitter always
// produces league-average numbers for his era. `pf` is the ballpark: {hr, h}.
const LG0 = { con: 50, pow: 50, eye: 50, kav: 50, spd: 50, stf: 50, mov: 50, ctl: 50, def: 50 };
const sf = (d) => d / (1 + Math.abs(d) / 50); // extremes count for less than they look
function paRates(e, lg, a, plat, pt, t, def, pf, o) {
  const s = e.sprd / 10, con = sf(a.con - lg.con), pow = sf(a.pow - lg.pow), eye = sf(a.eye - lg.eye), kav = sf(a.kav - lg.kav), spd = sf(a.spd - lg.spd), stf = sf(pt.stf - t - lg.stf), mov = sf(pt.mov - t - lg.mov), ctl = sf(pt.ctl - t - lg.ctl), j = lg.adj || ADJ0;
  o.k = Math.min(.55, j.k * e.k * Math.exp((-.26 * kav - .10 * con + .27 * stf) * s - plat * .012));
  o.bb = Math.min(.3, j.bb * e.bb * Math.exp((.34 * eye + .08 * pow - .32 * ctl) * s + plat * .012));
  o.hr = Math.min(.12, j.hr * e.hr * Math.exp((.47 * pow + .06 * con - .22 * mov) * s + plat * .018) * pf.hr);
  o.bab = clamp(j.bab * e.babip + (.0165 * con + .004 * spd - .007 * mov - .004 * stf) * s - .0085 * (def - lg.def) * s + plat * .0009, .12, .5) * pf.h;
  o.hp = e.hp; o.d = e.d2 * Math.exp((.12 * pow + .05 * spd) * s); o.t = e.d3 * Math.exp(.34 * spd * s);
  return o;
}
const ADJ0 = { k: 1, bb: 1, hr: 1, bab: 1 };
const pitBat = (v) => ({ con: v, pow: v - 2, eye: v - 1, kav: v + 2, spd: 40, fld: 45, bnt: 50 });
function platoon(b, p) { const same = (b.bt === 'S') ? false : b.bt === p.th; return same ? -(b.plt || 0) * .75 : (b.bt === 'S' ? 1 : (b.plt || 0) * .45); }
const HIT_POS_W = [['C', .5], ['1B', 1.3], ['2B', 1.7], ['3B', 1.8], ['SS', 2.3], ['P', .8], ['LF', .55], ['CF', .55], ['RF', .55]];
const FAIR = { h: 1, hr: 1 };

// ================= One game =================
// side: {tid, lu:[{p,pos}], bench, sp, pen:[{p,role}], pf}. One call to step() plays one plate appearance.
class Game {
  constructor(L, home, away, o) {
    o = o || {}; this.L = L; this.e = o.env || env(L); this.r = o.rules || rules(L); this.lg = o.lgm || L.lg || LG0; this.post = !!o.post; this.live = !!o.live; this.pf = o.pf || FAIR; this.day = L.day || 0;
    this.s = [away, home].map((t, i) => this.side(t, i)); this.inn = 1; this.half = 0; this.outs = 0; this.on = [null, null, null]; this.errOuts = 0; this.done = false; this.lead = null; this.log = []; this._r = {};
  }
  side(t, i) {
    const S = { tid: t.tid, home: i, lu: t.lu.map(x => ({ p: x.p, pos: x.pos })), bench: t.bench.slice(), pen: t.pen.slice(), i: 0, R: 0, H: 0, E: 0, line: [], bs: new Map(), ps: new Map(), pit: null, used: [], tac: t.tac || {}, defc: null, lob: 0, sl: {} }; S.lu.forEach((x, k) => { S.sl[x.p.id] = [k, x.pos]; });
    this.setP(S, t.sp, true); return S;
  }
  bat(S, p) { let r = S.bs.get(p.id); if (!r) { r = newB(); r[B.g] = 1; S.bs.set(p.id, r); } return r; }
  setP(S, p, start) {
    let r = S.ps.get(p.id); if (!r) { r = newPl(); r[P.g] = 1; if (start) r[P.gs] = 1; S.ps.set(p.id, r); }
    const e = this.e, st = isP(p) ? p.a.sta : 40, y0 = this.r.y;
    const lim = start ? e.lim * (1 + (st - 52) * .011) * R.gauss(1, y0 < 1893 ? .1 : .13) * (S.tac && S.tac.hook ? 1 - S.tac.hook * .1 : 1) : e.rbf * (p.pos === 'SP' ? 2.2 : 1) * R.rand(.8, 1.25);
    S.pit = { p, r, start, bf: 0, lim, inR: 0, a: isP(p) ? { stf: stuff(p), mov: p.a.mov, ctl: p.a.ctl, hld: p.a.hld } : { stf: 30, mov: 32, ctl: 32, hld: 40 } }; S.used.push(p.id);
    if (!start) S.pit.ent = { d: S.R - (this.s ? this.s[1 - S.home].R : 0), inn: this.inn };
    const sl = S.lu.find(x => x.pos === 'P'); if (sl) { sl.p = p; if (!S.sl[p.id]) S.sl[p.id] = [S.lu.indexOf(sl), 'P']; } S.pen = S.pen.filter(x => x.id !== p.id);
  }
  def(S) { if (S.defc !== null) return S.defc; let v = 0, w = 0; for (const x of S.lu) if (x.pos !== 'DH' && x.pos !== 'P') { const k = WD[x.pos]; v += (isP(x.p) ? 30 : defAt(x.p, x.pos)) * k; w += k; } return S.defc = w ? v / w : 45; }
  // bring in a reliever who suits the moment
  relieve(S, forced) {
    if (!S.pen.length) return null; const O = this.s[1 - S.home], d = S.R - O.R, late = this.inn >= 9, fmt = this.r.y >= 1965;
    let pick;
    if (forced) pick = forced;
    else {
      const ready = S.pen.filter(p => !p._out), pool = ready.length ? ready : S.pen, short = pool.filter(p => p.pos === 'RP'), use = short.length ? short : pool, by = use.slice().sort((a, b) => b.ovr - a.ovr);
      if (fmt && late && d > 0 && d <= 3) pick = by.find(p => p.role === 'CL') || by[0];
      else if (this.inn >= 7 && Math.abs(d) <= 2) pick = by.filter(p => p.role !== 'CL')[0] || by[0];
      else { const lo = by.filter(p => p.role !== 'CL' && p.role !== 'SU'); pick = R.pick(lo.length ? lo : by); }
    }
    this.setP(S, pick, false); if (this.live) this.say(`${clubAb(this.L, S.tid)} bring in ${fullName(pick)}.`, 'sub'); return pick;
  }
  hookCheck(S) {
    const c = S.pit, O = this.s[1 - S.home], d = S.R - O.R, y = this.r.y; if (!S.pen.length || S.tac.manual) return;
    if (c.start) { const cap = y < 1893 ? 13 : y < 1920 ? 9 : y < 1970 ? 7 : y < 2000 ? 6 : 5; if (c.bf >= c.lim || (c.r[P.r] >= cap && c.inR >= 2) || c.r[P.r] >= cap + 3) this.relieve(S); }
    else if (c.bf >= c.lim || (c.r[P.r] >= 4 && c.inR >= 2)) this.relieve(S);
  }
  say(t, k, x) { this.log.push(Object.assign({ t, k: k || '', inn: this.inn, half: this.half, sc: [this.s[0].R, this.s[1].R], outs: this.outs }, x)); }
  run(S, D, r, bi, batR) { // r: runner {p, ue, pit}
    S.R++; S.line[this.inn - 1] = (S.line[this.inn - 1] || 0) + 1; this.bat(S, r.p)[B.r]++; r.pit.r[P.r]++; r.pit.inR++; if (!r.ue && this.outs + this.errOuts < 3) r.pit.r[P.er]++;
    if (bi && batR) batR[B.bi]++;
    const O = D; if (S.R === O.R + 1) this.lead = { side: S.home, w: S.pit.bf === 0 && S.used.length > 1 ? S.used[S.used.length - 2] : S.pit.p.id, l: r.pit.p.id }; else if (S.R === O.R) this.lead = null;
    if (this.half === 1 && this.inn >= 9 && S.R > O.R) this.walkoff = true;
  }
  half0() {
    this.outs = 0; this.errOuts = 0; this.on = [null, null, null]; const S = this.s[this.half], D = this.s[1 - this.half]; S.line[this.inn - 1] = S.line[this.inn - 1] || 0; D.pit.inR = 0;
    if (this.inn > 9 && this.r.ghost && !this.post) { const prev = S.lu[(S.i + S.lu.length - 1) % S.lu.length].p; this.on[1] = { p: prev, ue: true, pit: D.pit }; }
    const c = D.pit, d = D.R - S.R, y = this.r.y;
    if (!D.tac.manual && this.inn >= 9 && y >= 1965 && d > 0 && d <= 3 && c.p.role !== 'CL' && D.pen.some(p => p.role === 'CL' && !p._out) && !(c.start && c.r[P.r] <= 1 && c.bf < c.lim - 3)) this.relieve(D);
    else if (!c.start && c.bf >= c.lim - 1.5 && !D.tac.manual && D.pen.length) this.relieve(D);
    this.fresh = false;
  }
  endHalf() {
    if (this.live) this.say(this.half ? `End of inning ${this.inn}.` : `Middle of inning ${this.inn}.`, 'per');
    const [A, H] = this.s; for (const r of this.on) if (r) this.s[this.half].lob++;
    if (this.half === 0) { if (this.inn >= 9 && H.R > A.R) return this.finish(); this.half = 1; }
    else { if (this.inn >= 9 && H.R !== A.R) return this.finish(); this.half = 0; this.inn++; if (this.inn > 30) { H.R++; H.line[29] = (H.line[29] || 0) + 1; const x = this.bat(H, H.lu[0].p); x[B.r]++; H && (A.pit.r[P.r]++); this.lead = { side: 1, w: H.pit.p.id, l: A.pit.p.id }; return this.finish(); } }
    this.fresh = true;
  }
  adv(pr) { return R.chance(clamp(pr * this.e.adv * ((this.lg.adj && this.lg.adj.run) || 1), 0, .98)); }
  out(D) { this.outs++; D.pit.r[P.o]++; }
  step(cmd) {
    if (this.done) return null; if (this.fresh !== false) this.half0(); cmd = cmd || {};
    const S = this.s[this.half], D = this.s[1 - this.half], e = this.e, y = this.r.y, on = this.on, tac = S.tac;
    // passed balls and wild pitches
    if ((on[0] || on[1] || on[2]) && R.chance(e.pb * 1.1)) { const cat = D.lu.find(x => x.pos === 'C'); if (R.chance(clamp(1 - (cat && !isP(cat.p) ? cat.p.a.cat - 50 : -10) * .015, .5, 1.5) * .7)) { if (on[2]) { this.run(S, D, on[2]); on[2] = null; } on[2] = on[1]; on[1] = on[0]; on[0] = null; if (this.live) this.say('The pitch gets away and the runners move up.', 'mv'); if (this.walkoff) return this.finish(); } }
    // steals
    const ru = on[0]; if (ru && !on[1] && !isP(ru.p) && this.outs < 3) {
      const ct = D.lu.find(x => x.pos === 'C'), arm = ct && !isP(ct.p) ? ct.p.a.arm * .5 + ct.p.a.cat * .5 : 40, pr = e.sb * .145 * Math.exp(sf(ru.p.a.spd - 50) * .072) * (1 + (tac.steal || 0) * .35);
      if (cmd.steal || (!cmd.hold && R.chance(clamp(pr, 0, .6)))) {
        const ok = R.chance(clamp(1 - e.cs + (ru.p.a.spd - 58) * .008 - (arm - 50) * .006 - (D.pit.a.hld - 50) * .004, .25, .95)); const r = this.bat(S, ru.p); on[0] = null;
        if (ok) { r[B.sb]++; on[1] = ru; if (this.live) this.say(`${fullName(ru.p)} steals second.`, 'sb', { ev: 'SB' }); }
        else { r[B.cs]++; this.out(D); if (this.live) this.say(`${fullName(ru.p)} is thrown out stealing.`, 'out', { ev: 'CS' }); if (this.outs >= 3) { this.endHalf(); return this.log[this.log.length - 1]; } }
      }
    }
    this.hookCheck(D);
    let sl = S.lu[S.i]; const c = D.pit;
    // pinch hitters for the pitcher
    if (sl.pos === 'P' && y >= 1908 && !tac.manual && this.inn >= 6 && S.bench.length && S.pen.length > 1 && ((S.pit.bf >= S.pit.lim * .88 && !S.pit._ph && R.chance(.6)) || (S.R < this.s[1 - S.home].R && this.inn >= (y < 1950 ? 8 : 7) && R.chance(y < 1950 ? .5 : .75)))) { const h = S.bench.slice().sort((a, b) => offR(b.a) - offR(a.a))[0]; this.pinch(S, S.i, h); sl = S.lu[S.i]; }
    S.i = (S.i + 1) % S.lu.length;
    const b = sl.p; if (sl.next) { sl.p = sl.next; sl.next = null; }
    const pb = isP(b), a = pb ? pitBat(b.ph || 25) : b.a, br = this.bat(S, b), pr = c.r; br[B.pa]++; pr[P.bf]++; c.bf++;
    const tired = c.bf > c.lim * .72 ? (c.bf / c.lim - .72) * 16 : 0, q = paRates(e, this.lg, a, pb ? 0 : platoon(b, c.p), c.a, tired + (c.p._tired || 0) + (this.half ? 1.5 : -1.5), this.def(D) + (cmd.shift ? 2 : 0), this.pf, this._r);
    const me = { p: b, ue: false, pit: c }; let x = R.next(), ev, runs0 = S.R, loc = null, txt = '';
    const risp = on[1] || on[2];
    if (cmd.ibb) { ev = 'BB'; }
    else if ((cmd.bunt || (this.outs < 2 && on[0] && !on[2] && (pb ? R.chance(y > 2021 ? 0 : .55) : R.chance(clamp(e.sh * 1.7 * (1 + (tac.bunt || 0) * .5) * (S.i >= 7 || S.i < 3 ? 1.4 : .6), 0, .5) * (Math.abs(S.R - D.R) <= 2 ? 1.2 : .4))))) && (on[0] || on[1])) {
      const g = pb ? 50 : a.bnt; if (R.chance(clamp(.72 + (g - 50) * .006, .4, .93))) { br[B.sh]++; this.out(D); if (this.outs < 3) { if (on[2] && cmd.bunt) { this.run(S, D, on[2], 1, br); on[2] = null; } if (on[1]) on[2] = on[1]; on[1] = on[0]; on[0] = null; } ev = 'SH'; }
      else { br[B.ab]++; this.out(D); if (on[0]) on[0] = me; ev = 'FC'; }
    } else if ((x -= q.bb) < 0) ev = 'BB'; else if ((x -= q.hp) < 0) ev = 'HP';
    else if ((x -= q.k) < 0) { br[B.ab]++; br[B.k]++; pr[P.k]++; this.out(D); ev = 'K'; }
    else if ((x -= q.hr) < 0) {
      br[B.ab]++; br[B.h]++; br[B.hr]++; S.H++; pr[P.h]++; pr[P.hr]++; ev = 'HR';
      for (let i = 2; i >= 0; i--) if (on[i]) { this.run(S, D, on[i], 1, br); on[i] = null; } this.run(S, D, me, 1, br);
    } else if (R.chance(q.bab)) {
      br[B.ab]++; br[B.h]++; S.H++; pr[P.h]++; const z = R.next();
      if (z < q.t) { ev = '3B'; br[B.t]++; for (let i = 2; i >= 0; i--) if (on[i]) { this.run(S, D, on[i], 1, br); on[i] = null; } on[2] = me; }
      else if (z < q.t + q.d) { ev = '2B'; br[B.d]++; if (on[2]) { this.run(S, D, on[2], 1, br); on[2] = null; } if (on[1]) { this.run(S, D, on[1], 1, br); on[1] = null; } if (on[0]) { if (this.adv(.44 + this.sp(on[0]) + (this.outs === 2 ? .12 : 0))) this.run(S, D, on[0], 1, br); else on[2] = on[0]; on[0] = null; } on[1] = me; }
      else { ev = '1B'; if (on[2]) { this.run(S, D, on[2], 1, br); on[2] = null; } if (on[1]) { if (this.adv(.6 + this.sp(on[1]) + (this.outs === 2 ? .14 : 0))) this.run(S, D, on[1], 1, br); else on[2] = on[1]; on[1] = null; } if (on[0]) { if (!on[2] && this.adv(.28 + this.sp(on[0]))) on[2] = on[0]; else on[1] = on[0]; on[0] = null; } on[0] = me; }
    } else {
      const pos = R.weighted(HIT_POS_W, w => w[1])[0], fs = D.lu.find(z => z.pos === pos), fp = pos === 'P' ? c.p : fs ? fs.p : c.p; loc = pos;
      const fr = isP(fp) ? 42 : defAt(fp, pos), er = e.e / (e.e + 27 * (1 - e.k * 1.15)) * Math.sqrt((this.lg.adj && this.lg.adj.run) || 1) * Math.exp(-(fr - this.lg.def) * .028) * (['SS', '3B', '2B'].includes(pos) ? 1.35 : pos === 'P' || pos === 'C' ? 1 : .6);
      br[B.ab]++;
      if (R.chance(er)) { ev = 'E'; D.E++; this.errOuts++; this.bat(D, fp)[B.e]++; me.ue = true; if (on[2]) { this.run(S, D, on[2]); on[2] = null; } if (on[1]) { on[2] = on[1]; on[1] = null; } if (on[0]) { on[1] = on[0]; on[0] = null; } on[0] = me; }
      else {
        const gb = !['LF', 'CF', 'RF'].includes(pos) && R.chance(.72); this.out(D); ev = gb ? 'GO' : 'FO';
        if (this.outs < 3) {
          if (gb && on[0] && R.chance(.36 * (y < 1910 ? .6 : 1) * (1 + (45 - (pb ? 40 : a.spd)) * .012) * (cmd.hitrun ? .4 : 1))) { ev = 'DP'; br[B.dp]++; this.out(D); on[0] = null; if (this.outs < 3) { if (on[2]) { this.run(S, D, on[2]); on[2] = null; } if (on[1]) { on[2] = on[1]; on[1] = null; } } }
          else {
            if (on[2] && this.adv((gb ? .42 : (['LF', 'CF', 'RF'].includes(pos) ? .66 : .06)) * (cmd.infieldIn && gb ? .45 : 1))) { this.run(S, D, on[2], 1, br); on[2] = null; if (!gb) { br[B.ab]--; br[B.sf]++; ev = 'SF'; } }
            if (gb) { if (on[1] && !on[2] && this.adv(.5)) { on[2] = on[1]; on[1] = null; } if (on[0]) { if (!on[1] && R.chance(.55)) { on[1] = on[0]; on[0] = null; } else { on[0] = me; ev = 'FC'; } } }
          }
        }
      }
    }
    if (ev === 'BB' || ev === 'HP') { if (ev === 'BB') { br[B.bb]++; pr[P.bb]++; } else { br[B.hp]++; pr[P.hp]++; } if (on[0]) { if (on[1]) { if (on[2]) this.run(S, D, on[2], 1, br); on[2] = on[1]; } on[1] = on[0]; } on[0] = me; }
    const rn = S.R - runs0; let out;
    if (this.live) { this.say(paText(ev, b, loc, rn, this), ev === 'HR' ? 'hr' : rn ? 'run' : ['K', 'GO', 'FO', 'DP', 'FC', 'SH', 'SF'].includes(ev) ? 'out' : 'hit', { ev, loc, runs: rn, b: b.id, on: this.on.map(z => z ? z.p.id : 0) }); out = this.log[this.log.length - 1]; } else out = ev;
    if (this.walkoff) this.finish(); else if (this.outs >= 3) this.endHalf();
    return out;
  }
  sp(r) { return isP(r.p) ? -.12 : (r.p.a.spd - 50) * .007; }
  pinch(S, i, h, who) {
    const old = S.lu[i]; S.sl[h.id] = S.sl[h.id] || [i, who ? 'PR' : 'PH']; S.bench = S.bench.filter(x => x !== h); this.bat(S, h); S.lu[i] = { p: h, pos: old.pos }; S.defc = null; if (this.live) this.say(`${fullName(h)} ${who || 'bats for'} ${fullName(old.p)}.`, 'sub');
    if (old.pos === 'P') { this.relieve0(S); }
    else if (fam(h, old.pos) < .4) { const best = S.lu.filter(x => x.pos !== 'P' && x.pos !== 'DH').sort((a, b) => fam(b.p, old.pos) - fam(a.p, old.pos))[0]; if (best && best.p !== h && fam(best.p, old.pos) > .4 && fam(h, best.pos) >= .25) { const t = best.pos; best.pos = old.pos; S.lu[i].pos = t; } }
  }
  relieve0(S) { const sl = S.lu.find(x => x.pos === 'P'), h = sl.p, n = this.relieve(S); if (n) { sl.p = h; sl.next = n; } return n; }
  finish() {
    this.done = true; const [A, H] = this.s, w = H.R > A.R ? 1 : 0, W = this.s[w], Lz = this.s[1 - w];
    let wp = this.lead ? this.lead.w : W.used[0]; const lp = this.lead ? this.lead.l : Lz.used[0];
    if (wp === W.used[0] && W.used.length > 1 && W.ps.get(wp)[P.o] < 15) wp = W.used.slice(1).sort((a, b) => W.ps.get(b)[P.o] - W.ps.get(a)[P.o])[0];
    W.ps.get(wp)[P.w]++; const lo = Lz.ps.get(lp) || Lz.ps.get(Lz.used[0]); lo[P.l]++;
    const last = W.used[W.used.length - 1], lr = W.ps.get(last); let sv = null;
    if (last !== wp && W.used.length > 1 && ((W.pit.ent && W.pit.ent.d > 0 && W.pit.ent.d <= 3 && lr[P.o] >= 1) || lr[P.o] >= 9)) { lr[P.sv]++; sv = last; }
    for (const s of this.s) if (s.used.length === 1) { const r = s.ps.get(s.used[0]); r[P.cg]++; if (this.s[1 - s.home].R === 0) r[P.sho]++; }
    this.res = { h: H.tid, a: A.tid, hr: H.R, ar: A.R, wp, lp, sv, inn: this.inn }; if (this.live) this.say(`Final: ${A.R}-${H.R}.`, 'per'); return this.log[this.log.length - 1];
  }
}
const clubAb = (L, t) => ident(L, t, L.year).abbr;
const LOCN = { C: 'catcher', '1B': 'first', '2B': 'second', '3B': 'third', SS: 'short', P: 'the mound', LF: 'left', CF: 'center', RF: 'right' };
function paText(ev, b, loc, rn, g) {
  const n = b.ln, at = LOCN[loc] || ''; let t;
  switch (ev) {
    case 'HR': t = rn === 4 ? `GRAND SLAM! ${fullName(b)} clears the bases!` : `HOME RUN! ${fullName(b)} hits it out${rn > 1 ? `, ${rn} runs score` : ''}!`; return t;
    case 'K': t = `${n} strikes out.`; break; case 'BB': t = `${n} walks.`; break; case 'HP': t = `${n} is hit by the pitch.`; break; case '1B': t = `${n} singles.`; break; case '2B': t = `${n} doubles!`; break; case '3B': t = `${n} triples!`; break;
    case 'GO': t = `${n} grounds out to ${at}.`; break; case 'FO': t = `${n} ${['LF', 'CF', 'RF'].includes(loc) ? 'flies' : 'pops'} out to ${at}.`; break; case 'DP': t = `${n} hits into a double play.`; break; case 'FC': t = `${n} reaches on a fielder's choice.`; break; case 'SH': t = `${n} lays down a sacrifice.`; break; case 'SF': t = `${n} lifts a sacrifice fly to ${at}.`; break; case 'E': t = `${n} reaches on an error at ${at}.`; break;
  }
  return t + (rn ? ` ${rn === 1 ? 'A run scores' : rn + ' runs score'}.` : '');
}

// ================= Value above replacement =================
const POS_RUN = { C: 9, SS: 7, '2B': 3, CF: 2.5, '3B': 2, LF: -7, RF: -7, '1B': -10, DH: -15 };
function wobaN(s) { const s1 = s[B.h] - s[B.d] - s[B.t] - s[B.hr]; return .7 * (s[B.bb] + s[B.hp]) + .89 * s1 + 1.27 * s[B.d] + 1.62 * s[B.t] + 2.1 * s[B.hr]; }
function batWar(s, pos, def, t, pf) { // t: league totals {woba, rg}
  const pa = s[B.pa]; if (!pa) return 0; const rpw = 10 * Math.pow(t.rg / 4.5, .75), raa = (wobaN(s) / pa - t.woba * (pf || 1)) / 1.2 * pa + .2 * s[B.sb] - .42 * s[B.cs];
  if (pos === 'P' || pos === 'SP' || pos === 'RP') return Math.max(0, raa + pa * .085) / rpw * .5;
  return (raa + (POS_RUN[pos] || 0) * pa / 600 + (def - 50) * (WD[pos] || 0) * 1.05 * pa / 600 + 20.5 * pa / 600) / rpw;
}
function pitWar(s, t) { const ip = s[P.o] / 3; if (!ip) return 0; const rpw = 10 * Math.pow(t.rg / 4.5, .75), fip = (13 * s[P.hr] + 3 * (s[P.bb] + s[P.hp]) - 2 * s[P.k]) / ip + t.fipc, ra = s[P.r] * 9 / ip, mix = .5 * ra + .5 * (fip / Math.max(.4, t.era) * t.ra); return ((t.ra - mix) * ip / 9 + (s[P.gs] > s[P.g] / 2 ? 1 : .55) * ip / 9 * (t.rg / 4.5) * (t.wk || 1)) / rpw; }
function lgTotals(bt, pt, tg) { // batting totals, pitching totals, team games
  const ip = pt[P.o] / 3 || 1, er0 = pt[P.er] * 9 / ip; return { avg: avg(bt), obp: obp(bt), slg: slg(bt), woba: bt[B.pa] ? wobaN(bt) / bt[B.pa] : .32, era: er0, ra: pt[P.r] * 9 / ip, rg: tg ? bt[B.r] / tg : 4.5, hr: bt[B.hr], pa: bt[B.pa], k: bt[B.pa] ? bt[B.k] / bt[B.pa] : 0, bb: bt[B.pa] ? bt[B.bb] / bt[B.pa] : 0, fipc: er0 - (13 * pt[P.hr] + 3 * (pt[P.bb] + pt[P.hp]) - 2 * pt[P.k]) / ip };
}
const opsPlus = (s, t) => s[B.pa] ? Math.round(100 * (obp(s) / t.obp + slg(s) / t.slg - 1)) : 0, eraPlus = (s, t) => s[P.o] ? Math.min(999, Math.round(100 * t.era / Math.max(.2, era(s)))) : 0;

// ================= Quick lines: a batch of plate appearances without playing them =================
const _q = {}; const AVGP = { stf: 50, mov: 50, ctl: 50 };
function quickBat(p, g, pa, e, lg) {
  const s = newB(), a = isP(p) ? pitBat(p.ph || 25) : p.a, q = paRates(e, lg, a, 0, { stf: lg.stf, mov: lg.mov, ctl: lg.ctl }, 0, lg.def, FAIR, _q), sd = Math.exp(R.gauss(0, .05));
  s[B.g] = g; s[B.pa] = pa; s[B.bb] = R.binom(pa, q.bb); s[B.hp] = R.binom(pa, q.hp); s[B.k] = R.binom(pa, q.k); s[B.sh] = R.binom(pa, isP(p) ? e.sh * 2.5 : e.sh * .9); s[B.sf] = e.y > 1953 ? R.binom(pa, .006) : 0; s[B.hr] = R.binom(pa, q.hr * sd);
  const ab = Math.max(0, pa - s[B.bb] - s[B.hp] - s[B.sh] - s[B.sf]); s[B.ab] = ab; const bip = Math.max(0, ab - s[B.k] - s[B.hr]), h = R.binom(bip, clamp(q.bab * sd, .1, .5));
  s[B.d] = Math.min(h, R.binom(h, q.d)); s[B.t] = Math.min(h - s[B.d], R.binom(h, q.t)); s[B.h] = h + s[B.hr];
  if (!isP(p)) { const op = s[B.h] - s[B.d] - s[B.t] - s[B.hr] + s[B.bb], att = R.poisson(op * e.sb * .083 * Math.exp(sf(a.spd - lg.spd) * .072)); s[B.sb] = R.binom(att, clamp(1 - e.cs + (a.spd - 56) * .008, .25, .95)); s[B.cs] = att - s[B.sb]; }
  const rs = e.rg / 4.5; s[B.r] = Math.min(s[B.h] + s[B.bb] + s[B.hp], s[B.hr] + R.binom(Math.max(0, s[B.h] - s[B.hr] + s[B.bb] + s[B.hp]), clamp(.27 * rs + (a.spd - 50) * .002, .1, .65))); s[B.bi] = Math.round((s[B.hr] * 1.5 + (s[B.h] - s[B.hr]) * .27 + s[B.d] * .12 + bip * .035) * Math.sqrt(rs) * R.rand(.88, 1.12));
  s[B.dp] = R.binom(bip, .025); return s;
}
function quickPit(p, g, gs, outs, e, lg) {
  const s = newPl(); s[P.g] = g; s[P.gs] = gs; s[P.o] = outs; if (!outs) return s;
  const q = paRates(e, lg, lg, 0, { stf: stuff(p), mov: p.a.mov, ctl: p.a.ctl }, 0, lg.def, FAIR, _q), sd = Math.exp(R.gauss(0, .045)), hr = q.hr, ob = q.bb + q.hp + hr + (1 - q.bb - q.hp - hr - q.k) * q.bab * sd, bf = Math.round(outs / Math.max(.45, 1 - ob * .97));
  s[P.bf] = bf; s[P.bb] = R.binom(bf, q.bb); s[P.hp] = R.binom(bf, q.hp); s[P.k] = Math.min(outs, R.binom(bf, q.k)); s[P.hr] = R.binom(bf, hr); s[P.h] = s[P.hr] + R.binom(Math.max(0, bf - s[P.bb] - s[P.hp] - s[P.k] - s[P.hr]), q.bab * sd);
  const base = lg.con ? e.rg : 4.5, x = (.47 * (s[P.h] - s[P.hr]) + 1.42 * s[P.hr] + .32 * (s[P.bb] + s[P.hp])) / (outs / 27), lx = xrOf(e); s[P.r] = Math.max(s[P.hr], Math.round(outs / 27 * Math.max(.3, base * Math.pow(x / lx, 1.35)) * R.gauss(1, .06))); s[P.er] = Math.round(s[P.r] * clamp(e.er + R.gauss(0, .03), .2, 1)); return s;
}
function xrOf(e) { if (e.xr) return e.xr; const hh = (1 - e.k - e.bb - e.hp - e.hr) * e.babip, ob = hh + e.hr + e.bb + e.hp; return e.xr = (.47 * hh + 1.42 * e.hr + .32 * (e.bb + e.hp)) / (1 - ob * .97) * 27; }

// ================= Lineups and staffs =================
function bestNine(pl, dh, vs) { // greedy by scarcity; returns [{p,pos}]
  const pool = pl.filter(p => !isP(p)), out = [], used = new Set(), adj = vs ? (p) => platoon(p, { th: vs }) * .35 : () => 0;
  const need = dh ? [...FIELD, 'DH'] : FIELD, ord = ['C', 'SS', 'CF', '2B', '3B', 'RF', 'LF', '1B', 'DH'].filter(x => need.includes(x));
  for (const pos of ord) { let b = null, bv = -99; for (const p of pool) { if (used.has(p.id)) continue; const v = ovrAt(p, pos) + adj(p) + (p.pos === pos ? (p.np ? 5 : 2) : 0); if (v > bv) { bv = v; b = p; } } if (b) { used.add(b.id); out.push({ p: b, pos }); } }
  // one round of swaps: a bench bat who beats someone at his spot by moving a teammate
  for (const x of out) for (const y of out) if (x !== y) { const cur = ovrAt(x.p, x.pos) + ovrAt(y.p, y.pos), sw = ovrAt(x.p, y.pos) + ovrAt(y.p, x.pos); if (sw > cur + 1.5) { const t = x.pos; x.pos = y.pos; y.pos = t; } }
  return out;
}
function battingOrder(nine) {
  const v = nine.map(x => ({ x, o: offR(x.p.a), ob: x.p.a.eye * .45 + x.p.a.con * .4 + x.p.a.spd * .3, pw: x.p.a.pow * .7 + x.p.a.con * .4 })), ord = []; const take = (f) => { v.sort((a, b) => f(b) - f(a)); ord.push(v.shift().x); };
  const n = v.length; if (n < 5) return nine; const top3 = v.slice().sort((a, b) => b.o - a.o)[0]; v.splice(v.indexOf(top3), 1); take(z => z.pw); const four = ord.pop(); take(z => z.ob); const one = ord.pop(); take(z => z.ob * .6 + z.o * .4); const two = ord.pop(); v.sort((a, b) => b.o - a.o); return [one, two, top3.x, four, ...v.map(z => z.x)];
}
