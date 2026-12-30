'use strict';
// ================= Managers and coaches =================
const ROLES = (y) => y < 1912 ? ['MGR'] : y < 1950 ? ['MGR', 'PIT'] : ['MGR', 'HIT', 'PIT', 'DEV'];
const ROLE_N = { MGR: 'Manager', HIT: 'Hitting coach', PIT: 'Pitching coach', DEV: 'Farm director' };
const STYLES = { small: ['Small ball', 'Runs and bunts more', { steal: 1.2, bunt: 1.4 }], power: ['Big inning', 'Waits for the long ball', { steal: -.7, bunt: -.8 }], arms: ['Trusts his starters', 'Leaves starters in longer', { hook: -1 }], quick: ['Quick hook', 'Goes to the bullpen early', { hook: 1.2 }], book: ['By the book', 'No strong leanings', {}] };
const QUIRKS = { teacher: ['Teacher', 'Young players develop faster', 1], motiv: ['Motivator', 'Lifts morale all season', 1], tactic: ['Tactician', 'Wins a few close games', 1], hot: ['Hothead', 'Morale swings after losses', -1], vets: ['Loves veterans', 'Young players develop slower', -1], calm: ['Steady hand', 'Fewer slumps in the clubhouse', 1] };
function newCoach(L, role, r) { const o = rollOrigin(Math.max(1876, L.year - 25)), [fn, ln] = rollName(o, L.year - 48); return { id: 'c' + (L.nextCid = (L.nextCid || 0) + 1), fn, ln, skin: o.skin, age: R.int(36, 63), role, rt: r20(r || R.gauss(50, 9)), style: R.pick(Object.keys(STYLES)), quirk: R.chance(.6) ? R.pick(Object.keys(QUIRKS)) : null, w: 0, l: 0, tc: 0 }; }
const coachSal = (L, c) => nice(econ(L).avg * (L.year < 1950 ? .8 : .22) * Math.exp((c.rt - 50) * .035) * (c.role === 'MGR' ? 1.6 : .7));
function initStaff(L, c) { c.staff = c.staff || {}; for (const r of ROLES(ruleYear(L))) if (!c.staff[r]) c.staff[r] = newCoach(L, r); }
function coachPool(L) { L.coaches = []; for (const r of ROLES(ruleYear(L))) for (let i = 0; i < 4; i++) L.coaches.push(newCoach(L, r)); }
const cr = (c, role) => c && c.staff && c.staff[role] ? c.staff[role].rt : 46;
const quirk = (c, k) => Object.values(c.staff || {}).some(x => x && x.quirk === k);
function devK(L, c, p, lv) { let k = 1 + (cr(c, isP(p) ? 'PIT' : 'HIT') - 50) * .006 * (lv === 'M' ? 1 : .4) + (lv !== 'M' ? (cr(c, 'DEV') - 50) * .01 : 0); if (p.age < 26) k *= quirk(c, 'teacher') ? 1.1 : quirk(c, 'vets') ? .92 : 1; if (c.farmB) k *= 1 + (c.farmB - 1) * .12; return k; }
function tacOf(L, c) { const m = c.staff && c.staff.MGR, s = m ? STYLES[m.style][2] : {}; if (c.id === L.user && L.tac) return { steal: L.tac.steal, bunt: L.tac.bunt, hook: L.tac.hook }; return { steal: s.steal || 0, bunt: s.bunt || 0, hook: s.hook || 0 }; }
function hireCoach(L, id) { const i = L.coaches.findIndex(x => x.id === id); if (i < 0) return 'He is no longer available.'; const h = L.coaches[i], c = L.clubs[L.user], old = c.staff[h.role]; if (old) { L.bank -= Math.round(coachSal(L, old) * .5); fin(L, 'staff', -Math.round(coachSal(L, old) * .5)); } c.staff[h.role] = h; L.coaches.splice(i, 1); addNews(L, `${h.fn} ${h.ln} is the new ${ROLE_N[h.role].toLowerCase()}.`, c.id); return null; }
function winterStaff(L) {
  for (const f of L.active) { const c = L.clubs[f]; if (!c.staff) c.staff = {}; const wp = wpct({ w: (c.last || [1, 1])[0], l: (c.last || [1, 1])[1] }); for (const r in c.staff) { const m = c.staff[r]; if (!m) continue; m.age++; m.rt = r20(m.rt + R.gauss(m.age < 50 ? .5 : -.3, 1.5)); if (r === 'MGR') { m.w += (c.last || [0])[0]; m.l += (c.last || [0, 0])[1]; }
      if (m.age > 66 && R.chance(.35)) { c.staff[r] = null; if (f === L.user) addNews(L, `${ROLE_N[r]} ${m.fn} ${m.ln} has retired.`, f, 'big'); }
      else if (f !== L.user && ((r === 'MGR' && wp < .43 && R.chance(.5)) || R.chance(.08))) c.staff[r] = null;
      else if (f === L.user && r !== 'MGR' && r !== 'DEV' && m.rt > 57 && R.chance(.12)) { c.staff[r] = null; addNews(L, `${m.fn} ${m.ln} has left to manage another club.`, f, 'big'); } }
    for (const r in c.staff) if (!ROLES(ruleYear(L)).includes(r)) delete c.staff[r]; initStaffAI(L, c); }
  coachPool(L);
}
function initStaffAI(L, c) { for (const r of ROLES(ruleYear(L))) if (!c.staff[r]) { if (c.id === L.user && L.phase !== 'pick' && c.staff[r] === null) { c.staff[r] = newCoach(L, r, 45); addNews(L, `${c.staff[r].fn} ${c.staff[r].ln} is interim ${ROLE_N[r].toLowerCase()}. You can hire someone better on the Staff page.`, c.id); } else c.staff[r] = newCoach(L, r); } }
