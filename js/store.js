'use strict';
// ================= Saves: three slots in IndexedDB =================
// A save is one record for the league plus one per decade of retired players, so a day's autosave
// does not rewrite the whole record book.
const Store = (() => {
  const DB = 'bitdiamond', OS = 'saves', S = { ok: false, slot: 0, metas: [null, null, null], onError: null }; let db = null, sig = {}, busy = Promise.resolve();
  const open = () => new Promise(res => { try { if (typeof indexedDB === 'undefined') return res(null); const q = indexedDB.open(DB, 1); q.onupgradeneeded = () => q.result.createObjectStore(OS); q.onsuccess = () => res(q.result); q.onerror = q.onblocked = () => res(null); } catch (e) { res(null); } });
  const tx = (mode, fn) => new Promise((res, rej) => { try { const t = db.transaction(OS, mode), r = fn(t.objectStore(OS)); t.oncomplete = () => res(r && r.result); t.onerror = t.onabort = () => rej(t.error || new Error('storage')); } catch (e) { rej(e); } });
  S.init = async () => { db = await open(); S.ok = !!db; if (db) for (let i = 0; i < 3; i++) try { S.metas[i] = (await tx('readonly', s => s.get(i + ':meta'))) || null; } catch (e) { S.metas[i] = null; } };
  S.pack = pack; S.unpack = unpack;
  S.save = (L) => { if (!db) return Promise.resolve(false); const n = S.slot, { main, ch } = pack(L), put = []; for (const k in ch) { const g = n + '|' + k, v = ch[k].length + '|' + ch[k].filter(r => r.hof).length + '|' + ch[k].filter(r => r.off).length; if (sig[g] !== v) { put.push([k, ch[k]]); sig[g] = v; } } const m = { y: L.year, ph: L.phase, club: L.user >= 0 ? clubName(L, L.user) : 'Choosing a club', st: L.start, t: Date.now(), ks: Object.keys(ch) };
    const p = tx('readwrite', s => { s.put(main, n + ':main'); for (const [k, a] of put) s.put(a, n + ':ret:' + k); return s.put(m, n + ':meta'); }).then(() => { S.metas[n] = m; return true; }, (e) => { console.error(e); for (const [k] of put) delete sig[n + '|' + k]; if (S.onError) S.onError(e); return false; }); busy = p; return p; };
  S.load = async (n) => { await busy; const m = S.metas[n]; if (!m) return null; const main = await tx('readonly', s => s.get(n + ':main')), ch = {}; for (const k of m.ks || []) ch[k] = await tx('readonly', s => s.get(n + ':ret:' + k)); const L = unpack(main, ch); S.slot = n; sig = {}; return L; };
  S.del = async (n) => { const m = S.metas[n]; S.metas[n] = null; sig = {}; if (db) await tx('readwrite', s => { for (const k of (m && m.ks) || []) s.delete(n + ':ret:' + k); s.delete(n + ':main'); return s.delete(n + ':meta'); }); };
  S.fresh = async (n) => { await S.del(n); S.slot = n; sig = {}; };
  return S;
})();
function pack(L) { const main = {}; for (const k in L) if (k[0] !== '_' && k !== 'ret') main[k] = L[k]; main.clubs = {}; for (const f in L.clubs) { const c = {}; for (const k in L.clubs[f]) if (k[0] !== '_') c[k] = L.clubs[f][k]; main.clubs[f] = c; } const ch = {}; for (const r of L.ret) { const d = Math.floor(r.ry / 10) * 10; (ch[d] = ch[d] || []).push(r); } return { main, ch }; }
function unpack(main, ch) { if (!main || main.v !== 1 || !main.players || !main.clubs || !Array.isArray(main.active) || !main.eras) throw new Error('This save is damaged or from another game.'); const L = main; L.ret = []; for (const d of Object.keys(ch).sort()) { if (!Array.isArray(ch[d])) throw new Error('Part of this save is missing.'); L.ret.push(...ch[d]); } for (const f of L.active) if (!L.clubs[f]) throw new Error('This save is damaged: a club is missing.'); for (const f in L.clubs) L.clubs[f]._d = 1; if (L.user >= 0) L.auto = Object.assign({}, DEF_AUTO, L.auto); return L; }
const exportText = (L) => JSON.stringify(Object.assign({ game: 'BitDiamond' }, pack(L)), (k, v) => k[0] === '_' ? undefined : v);
function importText(t) { let o; try { o = JSON.parse(t); } catch (e) { throw new Error('That file is not a BitDiamond save.'); } if (!o || o.game !== 'BitDiamond') throw new Error('That file is not a BitDiamond save.'); return unpack(o.main, o.ch || {}); }
