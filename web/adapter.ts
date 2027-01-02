// Standalone web version: replaces the old app's /api/* server with calls to Boss's Supabase
// through one passcode-locked database function (public.lcn_api).
import { ndlBook, flagBook } from './ndlbook.ts';
import { stateFor, today, offset, settlement } from '../src/lib/engine.ts';
import { fetchGames, findGame, evalPick, lockTerms } from './live.tsx';
import { ensureDen } from './den.ts';

const SB = 'https://nnwnaskgkugxfunxmllc.supabase.co';
const KEY = 'sb_publishable_aqT2OLxm-2CqOW6QRPZnEg_K8-qFfsd';
const PASS_KEY = 'lcn-pass';

export function getPass(): string { try { return localStorage.getItem(PASS_KEY) || '' } catch { return '' } }
export function setPass(p: string) { try { if (p) localStorage.setItem(PASS_KEY, p); else localStorage.removeItem(PASS_KEY) } catch { } }

// Boss 12/1: the crew's names. The book still stores the old ones; everything on screen uses these.
export const REN: Record<string, string> = { 'Sharp Syndicate': 'Tommy Sharp', 'Paulie Publix': 'Uncle Paulie', 'Rithmm': 'Vinny Rithmm' };
const ren = (v: any): any => typeof v === 'string' ? (REN[v] ?? v) : Array.isArray(v) ? v.map(ren) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [REN[k] ?? k, ren(x)])) : v;
// Boss 12/8: the book can time out when the database is cold or busy (nightly grading). Retry twice before showing "Board unavailable".
// Badge cache key carries the badge-rule version: bump it whenever badge rules change so phones recompute right away (Boss 12/13)
const BADGE_KV = 'badges2:20270102a';
export async function api(op: string, args: any = {}, pass = getPass()): Promise<any> {
  for (let tryN = 0; ; tryN++) {
    try { return await api1(op, args, pass) } catch (e: any) {
      if (tryN >= 2 || !/timeout|canceling statement|\(50[234]\)|reach the book/i.test(String(e?.message || e))) throw e;
      await new Promise(ok => setTimeout(ok, 800 * (tryN + 1)));
    }
  }
}
async function api1(op: string, args: any = {}, pass = getPass()): Promise<any> {
  let r: Response;
  try {
    r = await fetch(SB + '/rest/v1/rpc/lcn_api2', {
      method: 'POST', cache: 'no-store',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ pass, op, args }),
    });
  } catch { throw Error('Can’t reach the book. Check your signal and refresh.') }
  const v: any = await r.json().catch(() => null);
  if (!r.ok) throw Error((v && (v.message || v.hint)) || 'The book answered with an error (' + r.status + ')');
  if (v && typeof v === 'object' && !Array.isArray(v) && v.error) {
    if (v.error === 'Wrong passcode' && getPass() && pass === getPass()) { setPass(''); setTimeout(() => location.reload(), 1500) }
    throw Error(v.error);
  }
  return ren(v);
}

let cache: { revision: number; picks: any[]; locks: any[]; settings: any } | null = null;
function toPick(r: any[]) {
  const [id, date, analyst, matchup, pick, odds, risk, toWin, market, sport, net, result, status, grade, raw9] = r;
  const p: any = { id, date, analyst: REN[analyst] ?? analyst, matchup: matchup || '', pick: pick || '', odds: odds == null ? null : Number(odds), risk: risk == null ? null : Number(risk), toWin: toWin == null ? null : Number(toWin), market: market || 'Other', sport: sport || '', net: net == null ? null : Number(net), result: result || '', status: status || '', grade: grade || '', source: '' };
  if (raw9 != null) { const a: any[] = new Array(10).fill(''); a[9] = raw9; p.raw = a }
  return p;
}
// Speed: picks are cached on the device (IndexedDB). On open we only download rows changed since the
// last visit; a count mismatch (e.g. deleted rows) falls back to one full download.
// Boss 12/8: never hang on phone storage — give up after 2s and just download.
function idb(): Promise<IDBDatabase> { return new Promise((ok, bad) => { const t = setTimeout(() => bad(Error('idb slow')), 2000); const q = indexedDB.open('lcn', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => { clearTimeout(t); ok(q.result) }; q.onerror = () => { clearTimeout(t); bad(q.error) }; q.onblocked = () => { clearTimeout(t); bad(Error('idb blocked')) } }) }
async function kvGet(k: string): Promise<any> { try { const db = await idb(); return await new Promise(ok => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null) }) } catch { return null } }
async function kvSet(k: string, v: any) { try { const db = await idb(); await new Promise(ok => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => ok(null); t.onerror = () => ok(null) }) } catch { } }
// Boss 12/8: fast full download — walk the book by id 4,000 at a time (no slow skip-ahead). Falls back to the old way if the server doesn't have it.
async function fullPicks(n: number) {
  try {
    const out: any[] = []; let after = '';
    for (let i = 0; i < 50; i++) { const page: any[] = await api('picks_after', { after, lim: 4000 }); if (!Array.isArray(page)) throw Error('old server'); out.push(...page); if (page.length < 4000) return out; after = String(page[page.length - 1][0]) }
    return out;
  } catch { return fullPicksOld(n) }
}
async function fullPicksOld(n: number) {
  // Boss 12/8: 3 chunks at a time (not all 9 at once) so the database doesn't choke and time out.
  const size = 2500, offs: number[] = [];
  for (let off = 0; off < n; off += size) offs.push(off);
  const out: any[][] = new Array(offs.length); let next = 0;
  await Promise.all(Array.from({ length: Math.min(3, offs.length) }, async () => { while (next < offs.length) { const i = next++; out[i] = await api('picks', { off: offs[i], lim: size }) } }));
  return ([] as any[]).concat(...out);
}
// Boss 11/23: pages can ask for the book at the same moment (state + numbers). Share one download instead of two.
let loading: { rev: number; p: Promise<void> } | null = null;
function loadAll(revision: number): Promise<void> {
  if (loading && loading.rev === revision) return loading.p;
  const p = loadAllOnce(revision).finally(() => { if (loading && loading.p === p) loading = null });
  loading = { rev: revision, p }; return p;
}
// Boss 12/8: old Lions Den snapshots (3.7MB) never change — keep them on the phone, only download the last few days.
async function loadSettings() {
  try {
    const saved: any = await kvGet('snaps'); const have = saved && saved.snaps && typeof saved.snaps === 'object';
    const since = have ? new Date(Date.now() - 4 * 86400000).toISOString().slice(0, 10) : '';
    const v: any = await api('settings_since', { since });
    if (!v || !Array.isArray(v.keys)) throw Error('old server');
    const snaps: any = {}; const keep = new Set(v.keys);
    if (have) for (const k of Object.keys(saved.snaps)) if (keep.has(k)) snaps[k] = saved.snaps[k];
    Object.assign(snaps, v.snaps || {}); kvSet('snaps', { snaps });
    const { keys, ...rest } = v; return { ...rest, snaps };
  } catch { return api('settings') }
}
async function loadAllOnce(revision: number) { const T0 = performance.now();
  const [sig, locks, settings, saved] = await Promise.all([api('sig'), api('locks'), loadSettings(), kvGet('picks2')]);
  let rows: any[];
  if (saved && saved.since && Array.isArray(saved.rows)) {
    // Boss 12/18 5:41 AM ("You got my Wednesday all fucked up"): the 12/17 2:30 AM grader ran long, its rows carry updated_at = the
    // transaction START, and phones that synced mid-run saved a later 'since' and never saw those grades. Re-ask for a 6-hour overlap.
    const back = new Date(Date.parse(saved.since) - 6 * 3600000); const fresh: any[] = await api('picks_since', { since: isNaN(+back) ? saved.since : back.toISOString() });
    const byId = new Map(saved.rows.map((r: any) => [r[0], r]));
    for (const r of fresh) byId.set(r[0], r);
    rows = [...byId.values()];
    if (rows.length !== Number(sig.count) || fresh.length >= 5000) rows = await fullPicks(Number(sig.count));
  } else rows = await fullPicks(Number(sig.count));
  kvSet('picks2', { since: sig.now, rows });
  /* 12/29: a voided lock (dropped or past the lock limit) is not a lock anywhere: no live count, no face, no lock mark */ cache = { revision, picks: rows.map(toPick), locks: (Array.isArray(locks) ? locks : []).filter((l: any) => !/void/i.test(String(l.result || ''))), settings }; ((window as any).__rt ||= []).push(['loadAll', Math.round(T0 / 1000), Math.round(performance.now() - T0)]);
}
// Boss 11/17: every page grades games the moment ESPN calls them final (✓/✕), not at the 1:30 AM grader.
// Unofficial overlay only: the nightly grader still writes the official result into the book.
const games: Record<string, { at: number; g: any }> = {};
async function finals(date: string) {
  const c = games[date]; if (c && Date.now() - c.at < 60000) return c.g;
  const g = await fetchGames(date).catch(() => ({})); games[date] = { at: Date.now(), g }; return g;
}
const MK: Record<string, string> = { Spread: 'Spread', Total: 'Total', ML: 'ML' };
function net(risk: number | null, odds: number | null, r: string) { try { return risk && odds ? settlement(Math.round(risk), Math.round(odds), r) : null } catch { return null } }
async function provisional(picks: any[], locks: any[]) {
  const from = offset(today(), -1);
  // Boss 12/17 2:21 AM: Get Money lost last night's stats after midnight. The 2 AM cleanup had stamped real picks "Void (no grade)" while the
  // grader was down. A nightly void is not a real void: if ESPN has the final, it gets graded here. (A pass or a true void keeps its own status.)
  const ghost = (p: any) => p.result === 'Void' && p.status === 'Void (no grade)' && p.date >= from;
  const ghosts = new Set(picks.filter(ghost).map(p => p.id)), shut = (l: any) => l.result && !(l.result === 'Void' && ghosts.has(l.pickId));
  const open = picks.filter(p => (!p.result || ghost(p)) && p.date >= from && MK[p.market]);
  const openLocks = locks.filter(l => !shut(l) && String(l.date || '') >= from);
  const dates = [...new Set([...open.map(p => p.date), ...openLocks.map(l => l.date)])];
  if (!dates.length) return { picks, locks };
  const byDate: Record<string, any> = {}; await Promise.all(dates.map(async d => { byDate[d] = await finals(d) }));
  const done = new Map<string, any>();
  for (const p of open) {
    const r = evalPick(p.pick, p.market, findGame(byDate[p.date], p.sport, p.matchup)); if (!['W', 'L', 'Push'].includes(r)) continue;
    const risk = p.risk ?? (p.analyst !== 'Johnny Biz' ? 20000 : null);
    done.set(p.id, { ...p, result: r, status: ghost(p) ? 'Final' : p.status, net: (r === 'W' ? p.toWin : null) ?? net(risk, p.odds, r) ?? (r === 'L' && risk ? -risk : r === 'Push' ? 0 : null), unofficial: true });
  }
  const outLocks = locks.map(l => {
    if (shut(l) || String(l.date || '') < from) return l;
    const t = lockTerms(l); const r = evalPick(t.pick, t.market, findGame(byDate[l.date] || {}, t.sport, t.matchup)); if (!['W', 'L', 'Push'].includes(r)) return l;
    const risk = Number(l.risk ?? l.frozen?.risk ?? 20000), odds = Number(l.frozen?.odds ?? (String(l.card).split('\n')[0].match(/([+-]\d{3,})\s*$/) || [])[1]);
    return { ...l, result: r, net: net(risk, isNaN(odds) ? null : odds, r) ?? (r === 'L' ? -risk : 0), unofficial: true };
  });
  return { picks: done.size ? picks.map(p => done.get(p.id) || p) : picks, locks: outLocks };
}
// Boss 12/17 audit: everything that counts W/L reads picks from here, so last night settles off ESPN finals even before the book grades it.
async function graded(): Promise<any[]> { return (await provisional(cache!.picks, []).catch(() => ({ picks: cache!.picks }))).picks }
// Boss 11/19 Ledger rebuild: filtered locally from the cached book (fast, works with live ✓/✕).
let research: { at: number; rows: any[] } | null = null;
async function researchRows() {
  if (research && Date.now() - research.at < 300000) return research.rows;
  let rows: any[] = [];
  try { const r = await fetch(SB + '/rest/v1/rpc/lcn_research', { method: 'POST', cache: 'no-store', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ pass: getPass() }) }); const v = await r.json(); if (Array.isArray(v)) rows = v } catch { }
  research = { at: Date.now(), rows }; return rows;
}
async function ledger(q: Record<string, string>) {
  const rev = (await api('revision')).revision as number;
  if (!cache || cache.revision !== rev) await loadAll(rev);
  const copy = cache!.locks.map((l: any) => ({ ...l }));
  const { picks, locks } = await provisional(cache!.picks, copy).catch(() => ({ picks: cache!.picks, locks: copy }));
  const t = today(); const range = q.range || 'lastnight';
  const mon = (d: string) => { const x = new Date(d + 'T12:00:00Z'); const k = (x.getUTCDay() + 6) % 7; return offset(d, -k) };
  const inRange = (d: string) => q.date ? d === q.date : range === 'today' ? d === t : range === 'lastnight' ? d === offset(t, -1) : range === 'week' ? d >= mon(t) && d <= t : range === 'month' ? d.slice(0, 7) === t.slice(0, 7) && d <= t : true;
  const lockIds = new Set<string>(); for (const l of locks as any[]) { const id = l.pickId || l.pick_id || l.frozen?.id; if (id) lockIds.add(id) }
  const res = new Map<string, any>(); for (const r of await researchRows()) if (r.pick) res.set(r.pick, r);
  const words = (q.q || '').toLowerCase().split(/\s+/).filter(Boolean);
  const rows = (picks as any[]).filter(p => inRange(p.date)
    && (!q.sport || q.sport === 'All' || p.sport === q.sport)
    && (!q.analyst || p.analyst === q.analyst)
    && (!q.market || p.market === q.market)
    && (!q.result || (q.result === 'pending' ? !p.result : p.result === q.result))
    && (!q.locks || lockIds.has(p.id))
    && words.every(w => (p.matchup + ' ' + p.pick + ' ' + p.analyst).toLowerCase().includes(w)))
    .sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : String(a.matchup).localeCompare(String(b.matchup)) || String(a.analyst).localeCompare(String(b.analyst)));
  const sum = { w: 0, l: 0, push: 0, pending: 0, net: 0, risk: 0 };
  for (const p of rows) { if (p.result === 'W') sum.w++; else if (p.result === 'L') sum.l++; else if (p.result === 'Push') sum.push++; else sum.pending++; if (p.result && p.net != null) { sum.net += p.net; sum.risk += p.risk ?? (p.analyst !== 'Johnny Biz' ? 20000 : 0) } }
  const page = Number(q.page || 0);
  // Boss 11/19: next to each pick, that analyst's last 30 settled picks of the same sport + bet type (before this pick's date)
  const hist = new Map<string, any[]>();
  for (const p of picks as any[]) { if (!['W', 'L', 'Push'].includes(p.result)) continue; const k = p.analyst + '|' + p.sport + '|' + p.market; (hist.get(k) || hist.set(k, []).get(k)!).push(p) }
  for (const v of hist.values()) v.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
  const form = (p: any) => { const last = (hist.get(p.analyst + '|' + p.sport + '|' + p.market) || []).filter(x => x.date < p.date).slice(0, 30); let w = 0, l = 0, push = 0; for (const x of last) { if (x.result === 'W') w++; else if (x.result === 'L') l++; else push++ } return { w, l, push, n: last.length, rate: w + l ? w / (w + l) : null } };
  return { count: rows.length, summary: sum, rows: rows.slice(page * 50, page * 50 + 50).map(p => ({ ...p, lock: lockIds.has(p.id), research: res.get(p.id) || null, form: form(p) })) };
}
// Boss 11/23 "Numbers Don't Lie": crew dashboard built from the cached book (live grades included).
const NDL_CREW = ['Hova Da God', 'Nino Brown', "G' Money", 'Tommy Sharp', 'Uncle Paulie', 'Big Tony'];
function ndlLane(p: any): string | null {
  const pk = String(p.pick || '');
  if (p.market === 'Total') return /^over/i.test(pk) ? 'Over' : /^under/i.test(pk) ? 'Under' : null;
  if (p.market === 'ML') { const o = Number(p.odds); if (!o) return null; return o >= 400 ? 'ML longshot +400' : o > 0 ? 'ML dog' : o <= -300 ? 'ML chalk -300+' : 'ML fav' }
  if (p.market === 'Spread') {
    const m = pk.match(/([+-]\d+(?:\.\d+)?)\s*$/); if (!m) return null; const ln = Number(m[1]);
    const parts = String(p.matchup || '').split(' at '); const where = parts.length === 2 ? (pk.startsWith(parts[1].trim()) ? 'home' : pk.startsWith(parts[0].trim()) ? 'road' : '') : '';
    return (ln < 0 ? 'Fav' : 'Dog') + ' spread' + (where ? ' (' + where + ')' : '');
  }
  return null;
}
// G audit 12/14: also carry avg win, avg loss and break-even %, so a 56% analyst who's losing money shows WHY (price/juice)
function ndlSum(rows: any[]) { let w = 0, l = 0, push = 0, net = 0, risk = 0, won = 0, lost = 0; for (const p of rows) { if (p.result === 'W') { w++; won += p.net || 0 } else if (p.result === 'L') { l++; lost += -(p.net || 0) } else push++; net += p.net || 0; risk += p.risk ?? (p.analyst !== 'Johnny Biz' ? 20000 : 0) } const avgW = w ? won / w : 0, avgL = l ? lost / l : 0; return { w, l, push, net, risk, roi: risk ? net / risk : null, rate: w + l ? w / (w + l) : null, n: w + l + push, avgW, avgL, be: avgW + avgL ? avgL / (avgW + avgL) : null } }
async function numbers(q: Record<string, string>) {
  const rev = (await api('revision')).revision as number;
  if (!cache || cache.revision !== rev) await loadAll(rev);
  const copy = cache!.locks.map((l: any) => ({ ...l }));
  const { picks, locks } = await provisional(cache!.picks, copy).catch(() => ({ picks: cache!.picks, locks: copy }));
  const t = today(), range = q.range || '30', sp = q.sport || 'All';
  const from = range === '7' ? offset(t, -7) : range === '30' ? offset(t, -30) : range === 'month' ? t.slice(0, 7) + '-01' : '0000';
  const ok = (p: any) => ['W', 'L', 'Push'].includes(p.result) && (sp === 'All' || p.sport === sp);
  const who = [...NDL_CREW, 'Johnny Biz'];
  const all = (picks as any[]).filter(p => ok(p) && who.includes(p.analyst) && !(p.analyst === 'Johnny Biz' && !['Spread', 'Total', 'ML', 'Parlay', 'Teaser'].includes(p.market)));
  const inR = all.filter(p => p.date >= from && p.date <= t);
  const lk = (locks as any[]).filter(l => ['W', 'L', 'Push'].includes(l.result) && (sp === 'All' || l.sport === sp) && String(l.date) >= from && String(l.date) <= t);
  const days: string[] = []; { const start = range === 'all' ? offset(t, -30) : from > offset(t, -30) ? from : offset(t, -30); for (let d = start; d <= t; d = offset(d, 1)) { days.push(d); if (days.length > 40) break } }
  const analysts = who.map(a => {
    const mine = inR.filter(p => p.analyst === a);
    const s = ndlSum(mine);
    // Last 10 NIGHTS (not picks): green = that night made money, red = lost money.
    const byNight = new Map<string, number>(); for (const p of all) if (p.analyst === a) byNight.set(p.date, (byNight.get(p.date) || 0) + (p.net || 0));
    const nights = [...byNight.entries()].sort((x, y) => x[0] < y[0] ? 1 : -1).map(([, v]) => v > 0 ? 'W' : v < 0 ? 'L' : 'Push');
    const last10 = nights.slice(0, 10).reverse();
    let streak = 0; const first = nights.find(r => r !== 'Push'); for (const r of nights) { if (r === 'Push') continue; if (r === first) streak++; else break }
    const l7 = ndlSum(all.filter(p => p.analyst === a && p.date >= offset(t, -7))), p30 = ndlSum(all.filter(p => p.analyst === a && p.date < offset(t, -7) && p.date >= offset(t, -37)));
    let run = 0; const spark = days.map(d => { run += mine.filter(p => p.date === d).reduce((x, p) => x + (p.net || 0), 0); return Math.round(run / 100) });
    const locksS = ndlSum(lk.filter(l => l.analyst === a).map(l => ({ ...l, risk: l.risk ?? l.frozen?.risk ?? 20000 })));
    return { analyst: a, ...s, last10, streak: first ? { r: first, n: streak } : null, hot: l7.rate != null && p30.rate != null ? l7.rate - p30.rate : null, l7rate: l7.rate, spark, locks: locksS };
  });
  const crewRows = inR.filter(p => NDL_CREW.includes(p.analyst));
  const crew = ndlSum(crewRows), crewLocks = ndlSum(lk.filter(l => NDL_CREW.includes(l.analyst)).map(l => ({ ...l, risk: l.risk ?? l.frozen?.risk ?? 20000 })));
  const nightly = days.map(d => ({ d, net: Math.round(crewRows.filter(p => p.date === d).reduce((x, p) => x + (p.net || 0), 0) / 100) }));
  const lanes = new Map<string, any[]>(), heat = new Map<string, any[]>();
  for (const p of inR) { const ln = ndlLane(p); if (!ln) continue; const k = p.analyst + '|' + p.sport + '|' + ln; (lanes.get(k) || lanes.set(k, []).get(k)!).push(p); if (NDL_CREW.includes(p.analyst)) { const hk = p.sport + '|' + ln.replace(/ \((home|road)\)/, ''); (heat.get(hk) || heat.set(hk, []).get(hk)!).push(p) } }
  const laneRows = [...lanes.entries()].map(([k, v]) => { const [analyst, sport, lane] = k.split('|'); return { analyst, sport, lane, ...ndlSum(v) } }).filter(r => r.w + r.l >= 15);
  const eat = [...laneRows].filter(r => r.net > 0).sort((a, b) => (b.roi || 0) - (a.roi || 0)).slice(0, 8);
  const bleed = [...laneRows].filter(r => r.net < 0).sort((a, b) => a.net - b.net).slice(0, 8);
  const heatRows = [...heat.entries()].map(([k, v]) => { const [sport, lane] = k.split('|'); return { sport, lane, ...ndlSum(v) } });
  const grp = new Map<string, { names: Set<string>; result: string }>();
  for (const p of crewRows) { if (!['Spread', 'Total', 'ML'].includes(p.market)) continue; const side = p.market === 'Total' ? String(p.pick).split(' ')[0].toLowerCase() : String(p.pick).replace(/\s*([+-]\d+(\.\d+)?|ML)\s*$/i, '').toLowerCase().trim(); const k = p.date + '|' + p.matchup + '|' + p.market + '|' + side; const g = grp.get(k) || grp.set(k, { names: new Set(), result: p.result }).get(k)!; g.names.add(p.analyst) }
  const agree: any = {}; for (const g of grp.values()) { const c = Math.min(g.names.size, 5); if (c < 2) continue; const a = agree[c] || (agree[c] = { w: 0, l: 0 }); if (g.result === 'W') a.w++; else if (g.result === 'L') a.l++ }
  const grades: any = {}; for (const l of lk.filter(l => NDL_CREW.includes(l.analyst))) { const g = String(l.grade || '').charAt(0) || '—'; const x = grades[g] || (grades[g] = []); x.push({ ...l, risk: l.risk ?? l.frozen?.risk ?? 20000 }) }
  return { date: t, from, range, sport: sp, crew, crewLocks, analysts, nightly, eat, bleed, heat: heatRows, agree, grades: Object.fromEntries(Object.entries(grades).map(([g, v]: any) => [g, ndlSum(v)])) };
}
// Boss 11/26: per sport x bet type, the crew (solo, duo, trio or 4) with the best / worst win % over a running 30 days,
// min 5 decisions, and only groups that have a pick together on the chosen day. Boss's own bets never count.
function kitchenFor(d: string, all: any[]) {
  const MKS = ['Spread', 'Total', 'ML'];
  const sideOf = (p: any) => p.market === 'Total' ? String(p.pick).trim().split(/\s+/)[0].toLowerCase() : String(p.pick).replace(/\s*([+-]\d+(\.\d+)?|ML|PK)\s*$/i, '').toLowerCase().trim();
  const key = (p: any) => p.date + '|' + String(p.matchup).toLowerCase() + '|' + p.market + '|' + sideOf(p);
  const laneOf = (p: any) => { const l = ndlLane(p); return l ? l.replace(/ \((home|road)\)/, '') : null };
  const since = offset(d, -30);
  const hist: any[] = [], hmap = new Map<string, any>();
  for (const p of all) { if (p.date < since || p.date >= d || !NDL_CREW.includes(p.analyst) || !MKS.includes(p.market) || !['W', 'L', 'Push'].includes(p.result)) continue; const k = key(p); let g = hmap.get(k); if (!g) { const lane = laneOf(p); if (!lane) continue; g = { sport: p.sport, lane, names: new Set<string>(), result: p.result, net: p.net || 0 }; hmap.set(k, g); hist.push(g) } g.names.add(p.analyst) }
  const dmap = new Map<string, any>();
  for (const p of all) { if (p.date !== d || !NDL_CREW.includes(p.analyst) || !MKS.includes(p.market)) continue; const k = key(p); let g = dmap.get(k); if (!g) { const lane = laneOf(p); if (!lane) continue; g = { sport: p.sport, lane, names: new Set<string>(), pick: p.pick, matchup: p.matchup, odds: p.odds, result: p.result || '' }; dmap.set(k, g) } g.names.add(p.analyst); if (p.result && !g.result) g.result = p.result }
  const day = [...dmap.values()];
  const subsets = (ns: string[]) => { const out: string[][] = []; for (let m = 1; m < 1 << ns.length; m++) { const s = ns.filter((_, i) => m & 1 << i); if (s.length <= 4) out.push(s) } return out };
  const cand = new Map<string, Map<string, string[]>>();
  for (const g of day) { const ck = g.sport + '|' + g.lane; const m = cand.get(ck) || new Map(); for (const s of subsets([...g.names].sort())) m.set(s.join('+'), s); cand.set(ck, m) }
  const cells: any[] = [];
  for (const [ck, groups] of cand) {
    const [sport, lane] = ck.split('|'); const rows: any[] = [];
    for (const ns of groups.values()) { let w = 0, l = 0, push = 0, net = 0; for (const g of hist) { if (g.sport !== sport || g.lane !== lane || !ns.every(n => g.names.has(n))) continue; if (g.result === 'W') w++; else if (g.result === 'L') l++; else push++; net += g.net } if (w + l < 5) continue; rows.push({ names: ns, w, l, push, net, rate: w / (w + l) }) }
    if (!rows.length) continue;
    const games = (ns: string[]) => day.filter(g => g.sport === sport && g.lane === lane && ns.every(n => g.names.has(n))).map(g => ({ pick: g.pick, matchup: g.matchup, odds: g.odds, result: g.result, names: [...g.names].sort() }));
    const hot = [...rows].sort((a, b) => b.rate - a.rate || b.net - a.net)[0], cold = [...rows].sort((a, b) => a.rate - b.rate || a.net - b.net)[0];
    cells.push({ sport, lane, hot: hot.rate > 0.5 ? { ...hot, games: games(hot.names) } : null, cold: cold.rate < 0.5 ? { ...cold, games: games(cold.names) } : null });
  }
  return { date: d, ready: day.length > 0, cells };
}
function sheetFor(d: string, who: string, all: any[]) {
  const MKS = ['Spread', 'Total', 'ML'];
  const sideOf = (p: any) => p.market === 'Total' ? String(p.pick).trim().split(/\s+/)[0].toLowerCase() : String(p.pick).replace(/\s*([+-]\d+(\.\d+)?|ML|PK)\s*$/i, '').toLowerCase().trim();
  const key = (p: any) => p.date + '|' + String(p.matchup).toLowerCase() + '|' + p.market + '|' + sideOf(p);
  const laneOf = (p: any) => { const l = ndlLane(p); return l ? l.replace(/ \((home|road)\)/, '') : null };
  const since = offset(d, -60);
  // past agreement index: key -> {sport, lane, names, result, net(one $200 pick)}
  const idx = new Map<string, any>();
  for (const p of all) { if (p.date < since || p.date >= d || !NDL_CREW.includes(p.analyst) || !MKS.includes(p.market) || !['W', 'L', 'Push'].includes(p.result)) continue; const k = key(p); let g = idx.get(k); if (!g) { const lane = laneOf(p); if (!lane) continue; g = { sport: p.sport, lane, names: new Set<string>(), result: p.result, net: p.net || 0 }; idx.set(k, g) } g.names.add(p.analyst) }
  const day = all.filter(p => p.date === d && MKS.includes(p.market) && (NDL_CREW.includes(p.analyst) || p.analyst === 'Johnny Biz'));
  const byKey = new Map<string, string[]>(); for (const p of day) { const k = key(p); const a = byKey.get(k) || []; if (!a.includes(p.analyst)) a.push(p.analyst); byKey.set(k, a) }
  return day.filter(p => p.analyst === who).map(p => {
    const others = (byKey.get(key(p)) || []).filter(n => n !== who), group = [who, ...others].filter(n => NDL_CREW.includes(n)), lane = laneOf(p);
    let w = 0, l = 0, push = 0, net = 0;
    if (lane) for (const g of idx.values()) { if (g.sport !== p.sport || g.lane !== lane || !group.every(n => g.names.has(n))) continue; if (g.result === 'W') w++; else if (g.result === 'L') l++; else push++; net += g.net }
    return { id: p.id, sport: p.sport, market: p.market, matchup: p.matchup, pick: p.pick, odds: p.odds, result: p.result, others, lane, solo: group.length < 2, w, l, push, net };
  });
}
// Numbers Don't Lie v2 (Boss 11/23): multi-sport, multi-analyst (lumped), 7/30/90/all.
// Boss 11/24: In the Weeds ranks by ROI (money per dollar risked), not raw dollars.
// Boss 11/26: show real games next to picks — six analysts on one game is 6 picks but 1 game.
const gameCount = (v: any[]) => new Set(v.map((p: any) => p.date + '|' + String(p.matchup).toLowerCase())).size;
const rankRoi = (rows: any[]) => ({ best: rows.filter(r => (r.roi ?? 0) > 0).sort((a, b) => (b.roi - a.roi) || (b.net - a.net)).slice(0, 5), worst: rows.filter(r => (r.roi ?? 0) < 0).sort((a, b) => (a.roi - b.roi) || (a.net - b.net)).slice(0, 5) });
async function numbers2(q: Record<string, string>) {
  const rev = (await api('revision')).revision as number;
  if (!cache || cache.revision !== rev) await loadAll(rev);
  const copy = cache!.locks.map((l: any) => ({ ...l }));
  const { picks, locks } = await provisional(cache!.picks, copy).catch(() => ({ picks: cache!.picks, locks: copy }));
  const t = today(), range = q.range || '30', from = range === 'all' ? '0000' : offset(t, -Number(range));
  const sps = (q.sports || '').split(',').filter(Boolean), sel = (q.who || '').split(',').filter(Boolean);
  const okS = (s: string) => !sps.length || sps.includes(s);
  const crewAll = (picks as any[]).filter(p => NDL_CREW.includes(p.analyst) && ['W', 'L', 'Push'].includes(p.result) && okS(p.sport) && p.date >= from && p.date <= t);
  const mine = sel.length ? crewAll.filter(p => sel.includes(p.analyst)) : crewAll;
  const MIN = range === '7' ? 5 : range === '30' ? 12 : 20;
  const grp = (rows: any[], k: (p: any) => string | null) => { const m = new Map<string, any[]>(); for (const p of rows) { const key = k(p); if (key == null) continue; const a = m.get(key); a ? a.push(p) : m.set(key, [p]) } return m };
  const sum = ndlSum(mine);
  const byMarket = ['Spread', 'Total', 'ML'].map(m => ({ k: m, ...ndlSum(mine.filter(p => p.market === m)) }));
  const bySport = [...grp(mine, p => p.sport).entries()].sort().map(([k, v]) => ({ k, ...ndlSum(v) }));
  const byDay = [...grp(mine, p => p.date).entries()].sort((a, b) => a[0] < b[0] ? -1 : 1); let run = 0;
  const line = byDay.map(([d, v]) => { const n = v.reduce((a: number, p: any) => a + (p.net || 0), 0); run += n; return { d, net: n, cum: run } });
  const analysts = NDL_CREW.map(a => ({ analyst: a, ...ndlSum(crewAll.filter(p => p.analyst === a)) })).filter(a => a.n);
  const laneName = (p: any) => { const l = ndlLane(p); return l ? l.replace(/ \((home|road)\)/, '') : null };
  // games the crew agreed on: same date, game, bet type, side
  const sideOf = (p: any) => p.market === 'Total' ? String(p.pick).split(' ')[0].toLowerCase() : String(p.pick).replace(/\s*([+-]\d+(\.\d+)?|ML)\s*$/i, '').toLowerCase().trim();
  const games = [...grp(crewAll.filter(p => ['Spread', 'Total', 'ML'].includes(p.market)), p => p.date + '|' + p.matchup + '|' + p.market + '|' + sideOf(p)).values()].map(v => ({ names: [...new Set(v.map((p: any) => p.analyst))].sort() as string[], p: v[0] }));
  let weeds: any;
  if (sel.length) {
    const rows = [...grp(mine, p => { const l = laneName(p); return l ? p.sport + '|' + l : null }).entries()].map(([k, v]) => { const [sport, lane] = k.split('|'); return { names: sel, sport, lane, games: gameCount(v), ...ndlSum(v) } }).filter(r => r.w + r.l >= MIN);
    weeds = { groups: [{ title: 'Best bets', ...rankRoi(rows) }] };
  } else {
    const combos = new Map<string, any[]>();
    for (const g of games) { const l = laneName(g.p); if (!l) continue; const n = g.names.slice(0, 6); for (let mask = 1; mask < 1 << n.length; mask++) { const sub = n.filter((_, i) => mask & 1 << i); if (sub.length > 4) continue; const k = sub.join('+') + '|' + g.p.sport + '|' + l; const a = combos.get(k); a ? a.push(g.p) : combos.set(k, [g.p]) } }
    const rows = [...combos.entries()].map(([k, v]) => { const [nm, sport, lane] = k.split('|'); return { names: nm.split('+'), sport, lane, games: gameCount(v), ...ndlSum(v) } }).filter(r => r.w + r.l >= MIN);
    weeds = { groups: [{ title: 'Top 5 Crews', sub: '2+ on the same side', ...rankRoi(rows.filter(r => r.names.length >= 2)) }, { title: 'Top 5 Solo Artists', sub: 'one analyst', ...rankRoi(rows.filter(r => r.names.length === 1)) }] };
  }
  const heat = [...grp(mine, p => { const l = laneName(p); return l ? p.sport + '|' + l : null }).entries()].map(([k, v]) => { const [sport, lane] = k.split('|'); return { sport, lane, games: gameCount(v), ...ndlSum(v) } });
  let lockInfo: any = null;
  if (sel.length) {
    const lk = (locks as any[]).filter(l => sel.includes(l.analyst) && ['W', 'L', 'Push'].includes(l.result) && okS(l.sport) && String(l.date) >= from && String(l.date) <= t).map(l => ({ ...l, risk: l.risk ?? l.frozen?.risk ?? 20000 }));
    const grades: any = {}; for (const l of lk) { const g = String(l.grade || '').charAt(0) || '—'; (grades[g] ||= []).push(l) }
    lockInfo = { ...ndlSum(lk), grades: Object.fromEntries(Object.entries(grades).map(([g, v]: any) => [g, ndlSum(v)])), recent: lk.sort((a, b) => String(a.date) < String(b.date) ? 1 : -1).slice(0, 10).map(l => ({ analyst: l.analyst, date: l.date, result: l.result, net: l.net, card: String(l.card || '').split('\n')[0].replace(/^\d+\s*[•.]?\s*/, '').trim() || l.frozen?.pick || l.pick || (picks as any[]).find(p => p.id === (l.pickId || l.pick_id || l.frozen?.id))?.pick || '', sport: l.sport })) };
  }
  const agree: any = {}; for (const g of games) { const c = Math.min(g.names.length, 5); if (c < 2) continue; const a = agree[c] ||= { w: 0, l: 0 }; if (g.p.result === 'W') a.w++; else if (g.p.result === 'L') a.l++ }
  const withCrew = NDL_CREW.map(a => { const w: any = { w: 0, l: 0 }, alone: any = { w: 0, l: 0 }; for (const g of games) { if (!g.names.includes(a)) continue; const x = g.names.length >= 2 ? w : alone; if (g.p.result === 'W') x.w++; else if (g.p.result === 'L') x.l++ } return { analyst: a, agree: w, alone } });
  const together = sel.length >= 2 ? (() => { const v = games.filter(g => sel.every(n => g.names.includes(n))).map(g => g.p); return { ...ndlSum(v) } })() : null;
  return { range, sports: sps, who: sel, sum, byMarket, bySport, line, analysts, weeds, heat, locks: lockInfo, agree, withCrew, together, min: MIN };
}
// Heat map drill-down (Boss 11/23): one sport + bet type, today or last night, for the chosen analysts.
async function ndlCell(q: Record<string, string>) {
  const rev = (await api('revision')).revision as number;
  if (!cache || cache.revision !== rev) await loadAll(rev);
  const copy = cache!.locks.map((l: any) => ({ ...l }));
  const { picks } = await provisional(cache!.picks, copy).catch(() => ({ picks: cache!.picks }));
  const date = q.day === 'yesterday' ? offset(today(), -1) : today();
  const sel = (q.who || '').split(',').filter(Boolean), names = sel.length ? sel : NDL_CREW;
  const rows = (picks as any[]).filter(p => p.date === date && names.includes(p.analyst) && p.sport === q.sport && (ndlLane(p) || '').replace(/ \((home|road)\)/, '') === q.lane);
  const by = new Map<string, any>();
  for (const p of rows) { const k = p.matchup + '|' + p.pick; const g = by.get(k) || by.set(k, { matchup: p.matchup, pick: p.pick, odds: p.odds, result: p.result, names: [] as string[], net: 0 }).get(k); if (!g.names.includes(p.analyst)) g.names.push(p.analyst); g.net += p.net || 0 }
  const games = [...by.values()].sort((a, b) => b.names.length - a.names.length || String(a.matchup).localeCompare(b.matchup));
  const s = ndlSum(rows.filter(p => ['W', 'L', 'Push'].includes(p.result)));
  return { date, games, sum: s, pending: rows.filter(p => !p.result).length };
}
async function state() {
  const rev = (await api('revision')).revision as number;
  if (!cache || cache.revision !== rev) await loadAll(rev);
  const { settings } = cache!;
  const copy = cache!.locks.map((l: any) => ({ ...l }));
  const { picks, locks } = await provisional(cache!.picks, copy).catch(() => ({ picks: cache!.picks, locks: copy }));
  const s: any = stateFor(picks, locks, rev, today());
  const denDate = settings.den?.date || '';
  const snaps: any = {};
  for (const [d, den] of Object.entries(settings.snaps || {})) snaps[d] = { den, picks: picks.filter((p: any) => p.date === d) };
  s.den = settings.den?.den || null; s.denDate = denDate; s.denPicks = picks.filter((p: any) => p.date === denDate); s.denSnapshots = snaps;
  s.cash = { cash: settings.cash ?? 0, bookie: settings.bookie ?? 0, date: settings.cashDate || '' };
  s.audit = []; s.empty = false; s.onlyJohnny = false;
  if (denDate !== today()) ensureDen(getPass(), denDate, () => { cache = null }, settings.den?.den);
  return s;
}

const json = (v: any, status = 200) => new Response(JSON.stringify(v), { status, headers: { 'content-type': 'application/json' } });
const realFetch = window.fetch.bind(window);
// 12/14 speed check: every /api route's time is kept in window.__rt (last 200)
(window as any).fetch = async (input: any, init?: any) => {
  const url = typeof input === 'string' ? input : input.url;
  if (!url.startsWith('/api/')) return realFetch(input, init);
  const t0 = performance.now(); try { return await route(input, init, url) } finally { const R = ((window as any).__rt ||= []); R.push([url.split('?')[0], Math.round(t0 / 1000), Math.round(performance.now() - t0)]); if (R.length > 200) R.shift() }
};
async function route(input: any, init: any, url: string): Promise<Response> {
  const u = new URL(url, 'https://lcn.local');
  try {
    if (u.pathname === '/api/state') return json(await state());
    if (u.pathname === '/api/revision') return json({ ...(await api('revision')), date: today() });
    if (u.pathname === '/api/export') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) await loadAll(rev); const cols = ['date', 'analyst', 'sport', 'market', 'matchup', 'pick', 'odds', 'risk', 'result', 'net']; const esc = (x: any) => { const t = x == null ? '' : String(x); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t }; const body = [cols.join(',')].concat(cache!.picks.map((p: any) => cols.map(c => esc(c === 'risk' || c === 'net' ? (p[c] == null ? '' : p[c] / 100) : p[c])).join(','))).join('\n'); return new Response(body, { headers: { 'content-type': 'text/csv' } }) }
    if (u.pathname === '/api/backup') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) await loadAll(rev); return new Response(JSON.stringify({ exported: new Date().toISOString(), revision: rev, picks: cache!.picks, locks: cache!.locks, settings: cache!.settings }), { headers: { 'content-type': 'application/json' } }) }
    if (u.pathname === '/api/together') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) await loadAll(rev); const names = (u.searchParams.get('names') || '').split('|').filter(Boolean), sp = u.searchParams.get('sport'), mk = u.searchParams.get('market'); const side = (x: any) => String(x.pick || '').toLowerCase().replace(/[^a-z]/g, ''); const by = new Map<string, any[]>(); for (const x of await graded()) { if (!names.includes(x.analyst) || x.sport !== sp || x.market !== mk || !['W', 'L', 'Push'].includes(x.result)) continue; const k = x.date + '|' + x.matchup + '|' + side(x); const a = by.get(k) || []; a.push(x); by.set(k, a) } const games = [...by.values()].filter(a => names.every(n => a.some(x => x.analyst === n))).map(a => a[0]).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0).slice(0, 10); return json(games) }
    // Boss 11/26: Hot in the Kitchen / Cold in the Freezer (Numbers Don't Lie)
    if (u.pathname === '/api/kitchen') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) await loadAll(rev); return json(kitchenFor(u.searchParams.get('day') === 'yesterday' ? offset(today(), -1) : today(), await graded())) }
    // Boss 11/26: Get Money analyst sheet — their picks, who agrees, and how that crew hits in that Hot Box lane (60 days)
    if (u.pathname === '/api/sheet') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) await loadAll(rev); return json(sheetFor(u.searchParams.get('date') || '', u.searchParams.get('who') || '', await graded())) }
    // Boss 11/26: one day's picks for the Get Money analyst sheet (last night view)
    // Boss 12/4: The Competition — tap a box to see that analyst's picks in that tier (by raw.tier: lock / high / low / coin)
    if (u.pathname === '/api/comp-picks') { /* Boss 12/14 5:33 PM: too slow -> no whole-book reload, the server sends just this analyst's tier rows */ const who = u.searchParams.get('who') || '', tier = u.searchParams.get('tier') || '', a = u.searchParams.get('start') || '', b = u.searchParams.get('end') || '9999'; const rows: any[] = (await api('comp_tier_rows', { who, tier, from: a, to: b === '9999' ? null : b })) || []; return json(rows.map(toPick).map(({ raw, ...p }: any) => p)) }
    if (u.pathname === '/api/day') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) await loadAll(rev); const d = u.searchParams.get('date') || ''; const { picks: day } = await provisional((cache!.picks as any[]).filter(p => p.date === d), []).catch(() => ({ picks: (cache!.picks as any[]).filter(p => p.date === d) })); return json(day.map(({ raw, ...p }: any) => p)) }
    if (u.pathname === '/api/badges-test') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) await loadAll(rev); const q = Object.fromEntries(u.searchParams); return json(await badgesAll({ minN: q.minN ? +q.minN : undefined, bagRate: q.rate ? +q.rate : undefined, bagRoi: q.roi ? +q.roi : undefined, noML: q.noml !== '0', win: q.win ? +q.win : undefined, mode: q.mode, copN: q.copN ? +q.copN : undefined, copRate: q.copRate ? +q.copRate : undefined, cut: q.cut ? q.cut !== '0' : undefined } as any)) }
    if (u.pathname === '/api/badges-all') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) { const k0: any = badgeMemo ? null : await kvGet(BADGE_KV); if (k0 && k0.rev === rev && k0.day === today()) { badgeMemo = { rev, at: Date.now(), v: k0.v }; return json(k0.v) } await loadAll(rev) } if (!badgeMemo) { const k: any = await kvGet(BADGE_KV); if (k && k.rev === rev && k.day === today()) badgeMemo = { rev, at: Date.now(), v: k.v } } if (!badgeMemo || badgeMemo.rev !== rev || Date.now() - badgeMemo.at > 30 * 60e3) { badgeMemo = { rev, at: Date.now(), v: await (badgeRun && badgeRun.rev === rev ? badgeRun.p : (badgeRun = { rev, p: badgesAll().finally(() => setTimeout(() => { badgeRun = null }, 0)) }).p) }; kvSet(BADGE_KV, { rev, day: today(), v: badgeMemo.v }) } return json(badgeMemo.v) }
    // Boss 12/10: the app was waiting ~8s on the badge math every open. Serve the last saved badges instantly; badges.ts refreshes in the background.
    // Boss 12/27 6:21 PM: each analyst's own record on every badge (his picks on the badge's bet side) -> his tickets only wear the badges he cashes with
    if (u.pathname === '/api/who-badges') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) await loadAll(rev); const who = u.searchParams.get('a') || '';
      const v: any = badgeMemo?.v || (await kvGet(BADGE_KV))?.v; const ms: any[] = (v?.marks || []).filter((m: any) => m.result === 'W' || m.result === 'L' || m.result === 'Push');
      const n2 = (x: string) => String(x || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, ''), FD = ['zebra', 'cop', 'rabbit', 'ninojail', 'tonyjail', 'pbad'];
      const by = new Map<string, any[]>(); for (const p of (cache!.picks as any[])) { if (p.analyst !== who || /void/i.test(p.result || '') || /^pass/i.test(p.status || '') || !['W', 'L', 'Push'].includes(p.result)) continue; const k = p.date + '|' + p.sport; (by.get(k) || by.set(k, []).get(k)!).push(p) }
      const out: Record<string, { w: number; l: number; p: number; net: number }> = {}, seen = new Set<string>();
      for (const m of ms) { const ps = by.get(m.date + '|' + m.sport); if (!ps) continue; const nm = String(m.name || ''), ou = /^(over|under)\b/i.test(nm), fade = FD.includes(m.k), mn = n2(nm.replace(/\s+[\d.]+$/, ''));
        for (const p of ps) { const teams = String(p.matchup || '').split(/\s+at\s+/).map(n2); let hit = false;
          if (ou) continue; /* totals marks carry no game, and totals are off every card since 12/21 */
          { if (!teams.some(t => t === mn)) continue; if (p.market !== 'Spread' && p.market !== 'ML') continue; const pt = n2(String(p.pick).replace(/\s*\(.*\)$/, '').replace(/\s+([+-]?\d+(\.\d+)?|ML|PK)$/i, '')); hit = fade ? pt !== mn && teams.includes(pt) : pt === mn }
          if (!hit) continue; const K = (m.k === 'bone' ? 'bone@' + (m.sport === 'NBA' ? 'NBA' : m.sport === 'NFL' ? 'NFL' : 'COL') : m.k), id = K + '|' + p.id; if (seen.has(id)) continue; seen.add(id);
          const r = out[K] ||= { w: 0, l: 0, p: 0, net: 0 }; if (p.result === 'W') r.w++; else if (p.result === 'L') r.l++; else r.p++; r.net += Number(p.net) || 0 } }
      return json(out) }
    if (u.pathname === '/api/badges-cached') { const v = badgeMemo?.v || (await kvGet(BADGE_KV))?.v; return json(v || { marks: [] }) }
    if (u.pathname === '/api/sl-marks') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) await loadAll(rev); return json(slMarks()) }
    // Boss 12/16 7:29 PM: slip pages show WHO is on each play (faces). Last few weeks of crew + Boss picks, with the lock flag.
    if (u.pathname === '/api/sl-crew') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) await loadAll(rev); const from = u.searchParams.get('from') || offset(today(), -15);
      const lk = new Set((cache!.locks as any[]).filter(l => String(l.date || '') >= from && !/void/i.test(String(l.result || ''))).map(l => l.pickId || l.pick_id || l.frozen?.id).filter(Boolean));
      return json((await graded()).filter(p => p.date >= from && ['Spread', 'ML', 'Total'].includes(p.market) && !/^void/i.test(p.result) && !/^(void|pass)/i.test(p.status)).map(p => [p.date, p.sport, p.matchup, p.market, p.pick, p.analyst, lk.has(p.id)])) }
    if (u.pathname === '/api/ndl-cell') return json(await ndlCell(Object.fromEntries(u.searchParams)));
    if (u.pathname === '/api/flags') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) await loadAll(rev); return json(flagBook(await graded(), u.searchParams.get('date') || today())) }
    if (u.pathname === '/api/ndlbook') { const rev = (await api('revision')).revision as number; if (!cache || cache.revision !== rev) await loadAll(rev); return json(ndlBook(await graded(), today(), u.searchParams.get('range') || '30')) }
    if (u.pathname === '/api/ndl') return json(await numbers2(Object.fromEntries(u.searchParams)));
    if (u.pathname === '/api/numbers') return json(await numbers(Object.fromEntries(u.searchParams)));
    if (u.pathname === '/api/ledger') return json(await ledger(Object.fromEntries(u.searchParams)));
    if (u.pathname === '/api/manage') return json({ error: 'Changes go through Hova now. Post it in The Sit-Down.' }, 403);
    return json({ error: 'Not available in this version.' }, 404);
  } catch (e: any) { return json({ error: String(e && e.message || e) }, 503) }
}

// Boss 11/24: shortlist plays show the Lions Den lion and who has the play locked.
function slMarks() {
  const { picks, locks, settings } = cache!;
  const byId = new Map<string, any>(picks.map((p: any) => [p.id, p]));
  const from = offset(today(), -45);
  const lk = (locks as any[]).filter(l => String(l.date || '') >= from && !/void/i.test(String(l.result || ''))).map(l => { const p = byId.get(l.pickId || l.pick_id || l.frozen?.id) || l.frozen || {}; return { date: l.date, analyst: l.analyst, matchup: p.matchup || '', market: p.market || '', pick: p.pick || '' } }).filter(x => x.matchup);
  const snaps: Record<string, any> = { ...(settings.snaps || {}) }; if (settings.den?.date && settings.den?.den) snaps[settings.den.date] = settings.den.den;
  const den: Record<string, any[]> = {};
  for (const [d, sn] of Object.entries<any>(snaps)) { if (d < '2026-11-08' /* Boss 1/1: every Den since the first one. The 45-day window was dropping a day of bone / lion history every morning */) continue; const seen: Record<string, number> = {}; den[d] = ((sn?.['Den Nov8 Ranked']) || []).slice(1).filter((r: any) => (seen[r[0] + r[1]] = (seen[r[0] + r[1]] || 0) + 1) <= 3).map((r: any) => [r[0], String(r[1]), String(r[3]).replace(/^\d+\.\s*/, ''), (String(r[5] || '').match(/Playing:\s*(?:vs\.?|@)\s*([^\n]+)/i)?.[1] || '').replace(/\([^)]*\)/g, '').trim()]) }
  return { locks: lk, den };
}

// Boss 12/9: every badge, graded, in one place. Each mark = a team (or a total like "Over 142.5") on a date that carries a badge,
// placed on the side you're supposed to BET. Result = how that bet did. Used by badges.ts (icons everywhere) and the Get Money KEY (win % + money).
//   lion = Predator on the road (bet the Predator)      zebra = Prey at home (fade the Prey: bet the road team)
//   bone = worst team at home (bet the road team)        steak / icepick = Kitchen first half
//   short = Hova's Shortlist play                        bag / cop = crew agreeing on a side whose 30-day record together
//                                                          (same sport + bet type, 8+ games) is 57%+ (bag) or 25% or worse (cop)
let badgeMemo: { rev: number; at: number; v: any } | null = null;
const BADGE_RISK = 20000, BADGE_WIN = Math.round(20000 * 100 / 110);
const L0 = (): [string, number, number] | null => null;
let badgeRun: { rev: number; p: Promise<any> } | null = null;
async function badgesAll(opt: { minN?: number; bagRate?: number; bagRoi?: number; noML?: boolean } = {}) { const T0 = performance.now(); (window as any).__ck = [];
  // Boss 12/9: "the money bag needs to be in the green or what's the point" + no moneylines. Audit over the last 45 days (no ML):
  //   30d/8+ games 245-241 -$3,773 · 60d/15+ 271-261 -$2,969 · 90d/20+ 278-254 -$140 · 90d/25+ games/60%+ 212-189 +$802 (picked) · 90d/30+/62%+ 131-115 +$815
  // Police car (worst crew, 25% or worse) uses the same 90-day window, 8+ games.
  // Boss 12/9 final: "go back as far as you need, I need the most reliable information". Book only has ~90 days of crew picks, so the window is ALL of it.
  // Walk-forward test, last 45 days (no ML, 2-3 man crews, best win % among tonight's crews): 25+ games 211-191 +$204 | 30+ games 60%+ 177-158 +$620 (picked) | 30+/62% 130-115 +$628 | 40+ 117-105 +$289
  if ((opt as any).mode === undefined) (opt as any).mode = 'rate';
  const WIN_D = (opt as any).win ?? 400, MIN_N = opt.minN ?? 30, BAG_RATE = opt.bagRate ?? 0.60, BAG_ROI = opt.bagRoi ?? 0, NO_ML = opt.noML ?? true, COP_N = (opt as any).copN ?? 8, COP_RATE = (opt as any).copRate ?? 0.25, CUT = (opt as any).cut ?? true; void BAG_ROI;
  // Boss 12/9 "cut out the fucking leaks": bag deep dive (45 days, 335 games) = Unders 39-51 -$3,110, CFB 37-43 -$1,865. No bag on Unders or CFB. With cuts: 103-75 (58%) +$3,720.
  const leak = (g: any) => CUT && (g.lane === 'Under' || g.sport === 'CFB');
  const all = await graded(); const marks: any[] = [];
  const tonyGames: { sport: string; away: string; home: string; sp: number | null; tot: number | null; pre: boolean }[] = []; // Boss 12/14: Big Tony's card
  const nt = (s: string) => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');
  const sideOf = (p: any) => p.market === 'Total' ? String(p.pick).trim().split(/\s+/)[0].toLowerCase() : String(p.pick).replace(/\s*([+-]\d+(\.\d+)?|ML|PK)\s*$/i, '').toLowerCase().trim();
  const resNet = (r: string) => r === 'W' ? BADGE_WIN : r === 'L' ? -BADGE_RISK : 0;
  // proxy grade: the crew's own result on that side that day (spread for a team, the total for "Over/Under X")
  const proxy = new Map<string, string>();
  for (const p of all) { if (!['W', 'L', 'Push'].includes(p.result) || p.analyst === 'Johnny Biz') continue; const nm = p.market === 'Total' ? nt(p.pick) : p.market === 'Spread' ? nt(sideOf(p)) : ''; if (!nm) continue; const k = p.date + '|' + p.sport + '|' + nm; if (!proxy.has(k)) proxy.set(k, p.result) }
  // Boss 12/9 "how are games in the past still pending": grade every team badge off the real final score + closing spread (lcn.ats_games),
  // the crew's own pick on that team is only the fallback now (it left games ungraded when nobody on the crew was on that team).
  const ats = new Map<string, string>(); const atsM = new Map<string, number>(); /* Boss 12/14: cover margin under every ✓/✕ */
  let atsRows: any[] = [];
  (window as any).__ck?.push(['bA1', Math.round(performance.now() - T0)]);
  try { const rows: any[] = await api('ats_final', { from: '2026-10-20' /* Boss 1/1: the whole season. The 60-day window was dropping the oldest games every day */ }); atsRows = rows || []; for (const [d, sp, aw, hm, as_, hs, hsp] of rows || []) { if (hsp == null || hsp === '') continue; const m = (Number(hs) - Number(as_)) + Number(hsp); const h = m > 0 ? 'W' : m < 0 ? 'L' : 'Push', a = m > 0 ? 'L' : m < 0 ? 'W' : 'Push'; ats.set(d + '|' + sp + '|' + nt(hm), h); ats.set(d + '|' + sp + '|' + nt(aw), a); atsM.set(d + '|' + sp + '|' + nt(hm), m); atsM.set(d + '|' + sp + '|' + nt(aw), -m) } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // team's own spread for a date (finals from ats_final, tonight from ESPN) -- used by the bone leak cut
  const lineMap = new Map<string, number>();
  for (const [d, sp, aw, hm, , , hsp] of atsRows) { if (hsp == null || hsp === '') continue; lineMap.set(d + '|' + sp + '|' + nt(hm), Number(hsp)); lineMap.set(d + '|' + sp + '|' + nt(aw), -Number(hsp)) }
  (window as any).__ck?.push(['bA2', Math.round(performance.now() - T0)]);
  try { const td0 = today().replace(/-/g, ''); for (const [sp, path] of [['CBB', 'basketball/mens-college-basketball'], ['NBA', 'basketball/nba']]) { const j = await (await fetch('https://site.api.espn.com/apis/site/v2/sports/' + path + '/scoreboard?' + (sp === 'CBB' ? 'groups=50&' : '') + 'limit=400&dates=' + td0, { cache: 'no-store' })).json();
    for (const e of j.events || []) { const c = e.competitions?.[0]; const h = c?.competitors?.find((x: any) => x.homeAway === 'home'), a = c?.competitors?.find((x: any) => x.homeAway === 'away'); const o = c?.odds?.[0]; if (!h || !a || o?.spread == null) continue; const dd = today(); if (!lineMap.has(dd + '|' + sp + '|' + nt(h.team.displayName))) { lineMap.set(dd + '|' + sp + '|' + nt(h.team.displayName), Number(o.spread)); lineMap.set(dd + '|' + sp + '|' + nt(a.team.displayName), -Number(o.spread)) } } } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 12/14 7:52 PM: ESPN drops the line once a game tips, so a cut white lion (small road fav) popped back up mid-game.
  // Fallback = the crew's own spread on that team that day (first one logged), so the line never goes missing.
  for (const p of all) { if (p.market !== 'Spread' || p.date < '2026-10-20') continue; const m = String(p.pick).match(/^(.*?)\s*([+-]\d+(\.\d+)?)\s*$/); if (!m) continue; const k = p.date + '|' + p.sport + '|' + nt(m[1]); if (!lineMap.has(k)) lineMap.set(k, Number(m[2])); const [aw, hm] = String(p.matchup).split(' at '); const other = hm && nt(aw) === nt(m[1]) ? hm : hm && nt(hm) === nt(m[1]) ? aw : ''; if (other) { const k2 = p.date + '|' + p.sport + '|' + nt(other); if (!lineMap.has(k2)) lineMap.set(k2, -Number(m[2])) } }
  // Boss 12/17 audit: no crew pick on the game (West Georgia) = the morning line the app already has, so the badge doesn't drop off from the final until the 12:30 AM line capture.
  try { const pp: any = await api('predprey'); for (const d of pp?.days || []) for (const g of d.games || []) { const h = pp.lines?.[g.sport + ':' + g.eid]?.hsl; if (h == null || h === '' || isNaN(Number(h))) continue; const k = d.date + '|' + g.sport + '|'; if (!lineMap.has(k + nt(g.home)) && !lineMap.has(k + nt(g.away))) { lineMap.set(k + nt(g.home), Number(h)); lineMap.set(k + nt(g.away), -Number(h)) } } } catch { }
  const lineFor = (d: string, sp: string, team: string) => { const v = lineMap.get(d + '|' + sp + '|' + nt(team)); return v == null || isNaN(v) ? null : v };
  const add = (date: string, sport: string, name: string, k: string, result?: string | null) => { if (!date || !name || /^no\s/i.test(name)) return; const key = date + '|' + sport + '|' + nt(name); const r = result || ats.get(key) || proxy.get(key) || ''; marks.push({ date, sport, name, k, result: r, net: resNet(r) }) };
  // Boss 12/30 8:06 AM: "Record if we would have left it alone". The rule each badge had BEFORE its last edit keeps running here, off to the side.
  // olds = marks under the old rule from the edit day on (e = edit day). Never shown on a game, never in any other record, never feeds Big Tony. flip = the old bet was AGAINST the named team.
  const olds: any[] = [], inv = (x: string) => x === 'W' ? 'L' : x === 'L' ? 'W' : x || '';
  const addOld = (e: string, date: string, sport: string, name: string, k: string, o: { result?: string; net?: number; flip?: boolean; game?: string; odds?: number; bet?: string } = {}) => { if (!date || !name || date < e) return; const key = date + '|' + sport + '|' + nt(name); const res = o.result ?? (o.flip ? inv(ats.get(key) || proxy.get(key) || '') : ats.get(key) || proxy.get(key) || ''); olds.push({ date, sport, name, k, e, result: res, net: o.net ?? resNet(res), ...(o.flip ? { flip: true } : {}), ...(o.game ? { game: o.game } : {}), ...(o.bet ? { bet: o.bet, odds: o.odds } : {}) }) };
  try { const bo: any = await api('badge_old');
    for (const [d, sp, aw, hm, k, hs, as_, hsc] of bo?.pp || []) { let q = ''; if (hs != null && as_ != null && hsc != null) { const v = -((Number(hsc) - Number(as_)) + Number(hs)); q = v > 0 ? 'W' : v < 0 ? 'L' : 'Push' }
      if (k === 'lion') addOld('2026-12-15', d, sp, aw, 'lion', q ? { result: q } : {}); else addOld('2026-12-15', d, sp, hm, 'zebra', q ? { result: q, flip: true } : { flip: true }) }
    for (const x of bo?.refs || []) { if (x.total == null || !x.call) continue; addOld('2026-12-23', x.date, 'NBA', x.call + ' ' + x.total, 'whistle', { result: ['W', 'L', 'Push'].includes(x.result) ? x.result : '', game: x.matchup }) } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // King of the Jungle
  (window as any).__ck?.push(['bA3', Math.round(performance.now() - T0)]);
  // Boss 12/30: the feed below only holds 8 days, so the gold lion and zebra records kept shrinking (zebra said 1-0, it was 26-16). pp_marks = every game since 11/30.
  let ppAll = false;
  try { const rows: any = await api('pp_marks'); if (Array.isArray(rows)) { for (const [d, sp, aw, hm, k, hs, as_, hsc] of rows) {
    let r = ''; if (hs != null && as_ != null && hsc != null) { const v = -((Number(hsc) - Number(as_)) + Number(hs)); r = v > 0 ? 'W' : v < 0 ? 'L' : 'Push' }
    if (k === 'lion') add(d, sp, aw, 'lion', r); else { const hz = ats.get(d + '|' + sp + '|' + nt(hm)); const z = r || (hz === 'W' ? 'L' : hz === 'L' ? 'W' : hz || ''); marks.push({ date: d, sport: sp, name: hm, k: 'zebra', result: z, net: z === 'W' ? BADGE_WIN : z === 'L' ? -BADGE_RISK : 0 }) } }
    ppAll = true } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  if (!ppAll) try { const pp: any = await api('predprey'); const fin: Record<string, any> = {}; for (const f of pp?.recent || []) fin[f.sport + ':' + f.eid] = f;
    const awayCover = (g: any) => { const f = fin[g.sport + ':' + g.eid]; if (!f || f.hscore == null || f.home_spread == null) return null; const m = -((Number(f.hscore) - Number(f.ascore)) + Number(f.home_spread)); return m > 0 ? 'W' : m < 0 ? 'L' : 'Push' };
    for (const d of pp?.days || []) for (const g of d.games || []) { if (g.neutral) continue;
      // Boss 12/14 5:08 PM: from 12/15 the lion / zebra only go up when King of the Jungle actually bets it (road-dog Predator; home Prey favored or +6.5 or less)
      if (d.date >= '2026-12-15' && g.grade !== 'APEX PREDATOR') continue;
      if (g.away_pp?.tag === 'Predator') add(d.date, g.sport, g.away, 'lion', awayCover(g));
      // Boss 12/9: "we are looking to kill the zebra not be the zebra" — the zebra sits ON the Prey (home team). Bet the OTHER team.
      // (Only exception to the badge-on-the-team-you-bet rule.) Graded as our bet: the road team against the spread.
      if (g.home_pp?.tag === 'Prey') { const hz = ats.get(d.date + '|' + g.sport + '|' + nt(g.home)); const r = awayCover(g) || (hz === 'W' ? 'L' : hz === 'L' ? 'W' : hz || ''); marks.push({ date: d.date, sport: g.sport, name: g.home, k: 'zebra', result: r, net: r === 'W' ? BADGE_WIN : r === 'L' ? -BADGE_RISK : 0 }) } } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Kitchen first half
  (window as any).__ck?.push(['bA4', Math.round(performance.now() - T0)]);
  try { const kt: any = await api('kitchen'); const fin: Record<string, any> = {}; for (const f of kt?.finals || []) fin[f.sport + ':' + f.eid] = f;
    const h1 = (g: any) => { const f = fin[g.sport + ':' + g.eid]; if (!g.side || !f || f.h_h1 == null || f.a_h1 == null || f.home_spread == null) return null; const hm = (Number(f.h_h1) - Number(f.a_h1)) + Number(f.home_spread) * 0.5; const m = g.side === 'home' ? hm : -hm; return m > 0 ? 'W' : m < 0 ? 'L' : 'Push' };
    for (const d of kt?.days || []) for (const g of d.games || []) { if (g.neutral || !g.side) continue;
      // Boss 12/13 10:00 PM: the Kitchen 1H steak is RETIRED ("that 1H steak is raw and ain't getting no traction"). The steak now = ATS Killers (see below).
      // Boss 12/10: the NBA ice pick (home side) went 0-5: "if shit is 0-5 that's a sign to go the other way" -> in the NBA the ice pick sits on the ROAD team
      if (false && g.away_tag === 'freezer' && g.side === 'home' && g.play === g.home) { /* Boss 12/13 10:34 PM: ice pick RETIRED with the 1H Kitchen */ const r0 = h1(g) || ''; const flip = g.sport === 'NBA'; const r = flip ? (r0 === 'W' ? 'L' : r0 === 'L' ? 'W' : r0) : r0; marks.push({ date: d.date, sport: g.sport, name: flip ? g.away : g.home, k: 'icepick', result: r, net: resNet(r) }) } } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 1/1/2027 meeting: killed from 1/1 = gold bag, blue bag, Elephant, Trap House. Rebuilt from 1/1 = white lion, NBA bone. History untouched.
  const MTG = '2027-01-01';
  // days since a team's last final before date d (NBA), for the bone's rest cut
  const nbaPlayed = new Map<string, string[]>(); for (const r of atsRows) { if (r[1] !== 'NBA') continue; for (const t of [nt(r[2]), nt(r[3])]) { const a = nbaPlayed.get(t) || []; a.push(String(r[0])); nbaPlayed.set(t, a) } }
  const restDays = (t: string, d: string) => { let last = ''; for (const x of nbaPlayed.get(nt(t)) || []) if (x < d && x > last) last = x; return last ? Math.round((Date.parse(d + 'T12:00:00Z') - Date.parse(last + 'T12:00:00Z')) / 864e5) : null };
  // Lions Den worst team at home -> bone on the road team
  // Boss 12/9: WHITE LION reassigned = old Den CBB road lanes that paid (11/8-12/9): road team vs a Best Home team 44-18 (71%),
  // Worst Away team on the road 41-19 (68%). White lion on the ROAD team. (Best Away was 32-30 = coin flip, left out; other sports flat.)
  (window as any).__ck?.push(['bA5', Math.round(performance.now() - T0)]);
  try { const m = slMarks(); for (const [d, rows] of Object.entries<any>(m.den || {})) for (const r of rows || []) {
    // Boss 12/10 "cut the leaks": no bone on a CBB dog getting 13+ (7-14) or on an NBA favorite (12-12)
    if (r[1] === 'Worst Home' && r[3]) { const l0 = lineFor(d, r[0], r[3]); if (r[0] === 'NBA') addOld('2026-12-10', d, 'NBA', r[3], 'bone'); /* old: NBA road favorites too */ else if (r[0] !== 'NFL' && !(r[0] === 'CBB' && l0 != null && l0 >= 13)) addOld('2026-12-13', d, r[0], r[3], 'bone') /* old: college road favorites too */ }
    if (r[1] === 'Worst Home' && r[3]) { const ln = lineFor(d, r[0], r[3]); if (ln != null && ((r[0] === 'CBB' && ln >= 13) || (r[0] === 'NBA' && ln < 0) || ((r[0] === 'CBB' || r[0] === 'CFB') && ln <= 0))) continue;
      // Boss 1/1 meeting: no NBA bone when the road dog has LESS rest than the home team (7-12, 2-7 last 2 weeks; same or more rest 29-15)
      if (r[0] === 'NBA' && d >= MTG) { addOld(MTG, d, 'NBA', r[3], 'bone'); const ar = restDays(r[3], d), hr = restDays(r[2], d); if (ar != null && hr != null && ar < hr) continue }
      add(d, r[0], r[3], 'bone') } // Boss 12/13: CBB/CFB bone only on a road team getting points (road dog 31-14, road fav 7-7, 2-6 since 12/6)
    // Boss 12/13: no white lion when the road team is a small favorite (0 to 3.5): 6-7
    const smallFav = (tm: string) => { const ln = lineFor(d, r[0], tm); return ln != null && ln < 0 && ln >= -3.5 };
    if (r[0] === 'CBB' && r[1] === 'Best Home' && r[3]) addOld('2026-12-13', d, 'CBB', r[3], 'wlion'); if (r[0] === 'CBB' && r[1] === 'Worst Away' && r[2]) addOld('2026-12-13', d, 'CBB', r[2], 'wlion'); /* old: small road favorites too */
    // Boss 1/1 meeting: NEW WHITE LION = only the Best Home matchups, and only when the road team is favored or getting less than 5 (30-10 this season). Worst Away and the big dogs are out.
    // The old spots keep running hidden as 'wlionx': they still make the black lion (unchanged) and the "left alone" record.
    if (d >= MTG) { if (r[0] === 'CBB' && r[3]) { const ln = lineFor(d, 'CBB', r[3]);
      if ((r[1] === 'Best Home' && !smallFav(r[3])) || (r[1] === 'Worst Away' && r[2] && !smallFav(r[2]))) { const tm = r[1] === 'Best Home' ? r[3] : r[2]; add(d, 'CBB', tm, 'wlionx'); addOld(MTG, d, 'CBB', tm, 'wlion') }
      if (r[1] === 'Best Home' && ln != null && ln < 5) add(d, 'CBB', r[3], 'wlion') } continue }
    if (r[0] === 'CBB' && r[1] === 'Best Home' && r[3] && !smallFav(r[3])) add(d, r[0], r[3], 'wlion');
    if (r[0] === 'CBB' && r[1] === 'Worst Away' && r[2] && !smallFav(r[2])) add(d, r[0], r[2], 'wlion'); } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Shortlist
  (window as any).__ck?.push(['bA6', Math.round(performance.now() - T0)]);
  try { const sl: any = await api('shortlists'); for (const day of (Array.isArray(sl) ? sl : [])) for (const x of day?.plays || []) { const pk = String(x.pick || ''); const name = /^(over|under)\b/i.test(pk) ? pk.replace(/\s+[-+]\d{3,}.*$/, '').trim() : pk.replace(/\s*([+-]\d+(\.\d+)?|ML|PK)\s*$/i, '').trim(); const r = x.result === 'W' ? 'W' : x.result === 'L' ? 'L' : /^push$/i.test(x.result || '') ? 'Push' : ''; marks.push({ date: day.date, sport: x.sport, name, k: 'short', result: r, net: r ? Number(x.net_cents) || resNet(r) : 0 }) } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 12/15 9:28 PM: Stacking Chips gets its own icon next to its games (like the Short List)
  /* Boss 12/29 9:39 AM: the rebuilt list is its own thing, '3 for the money' (kind three) with its own record from 12/29; Stacking Chips (kind chips) ended 12/28 */ try { const sl: any = await api('chips'); for (const day of (Array.isArray(sl) ? sl : [])) for (const x of day?.plays || []) { const pk = String(x.pick || ''); const name = /^(over|under)\b/i.test(pk) ? pk.replace(/\s+[-+]\d{3,}.*$/, '').trim() : pk.replace(/\s*([+-]\d+(\.\d+)?|ML|PK)\s*$/i, '').trim(); const r = x.result === 'W' ? 'W' : x.result === 'L' ? 'L' : /^push$/i.test(x.result || '') ? 'Push' : ''; marks.push({ date: day.date, sport: x.sport, name, k: String(day.date) >= '2026-12-29' ? 'three' : 'chips', result: r, net: r ? Number(x.net_cents) || resNet(r) : 0 }); if (String(day.date) >= MTG && x.sport !== 'CFB') addOld(MTG, day.date, x.sport, name, 'three', { result: r, net: r ? Number(x.net_cents) || resNet(r) : 0 }); /* old: no college football (Boss 1/1 added Tommy + Paulie on the same CFB favorite) */ if (x.gorilla) marks.push({ date: day.date, sport: x.sport, name, k: 'gorilla', result: r, net: r ? Number(x.net_cents) || resNet(r) : 0 }) /* Boss 12/23 5:48 PM: the gorilla shows on the game everywhere, not just on the Chips page */ } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 12/15 10:16 PM: Hit List plays feed Big Tony after the shepherd
  try { const sl: any = await api('hitlists'); for (const day of (Array.isArray(sl) ? sl : [])) for (const x of day?.plays || []) { const pk = String(x.pick || ''); const name = /^(over|under)\b/i.test(pk) ? pk.replace(/\s+[-+]\d{3,}.*$/, '').trim() : pk.replace(/\s*([+-]\d+(\.\d+)?|ML|PK)\s*$/i, '').trim(); const r = x.result === 'W' ? 'W' : x.result === 'L' ? 'L' : /^push$/i.test(x.result || '') ? 'Push' : ''; marks.push({ date: day.date, sport: x.sport, name, k: 'hit', result: r, net: r ? Number(x.net_cents) || resNet(r) : 0 }) } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 1/1 7:54 AM: the dead 🧊 ice pick counts again in the background (e = 12/14, the day after it died). Same lists as lcn.build_kitchen: each team's last 10 first halves
  // against half the spread (6+ games, CBB small conferences only), worst 10 = Freezer, out after 3 straight covers. Freezer team on the road: CBB = home first half, NBA = the road team (flipped 12/10).
  try { const P5 = new Set(['2', '4', '7', '8', '23']);
    for (const sp of ['CBB', 'NBA']) { const G = atsRows.filter(r => r[1] === sp && r[6] != null && r[6] !== '' && r[13] != null && r[14] != null).map(r => ({ d: String(r[0]), a: String(r[2]), h: String(r[3]), ka: nt(r[2]), kh: nt(r[3]), n: !!r[7], hc: String(r[8] ?? ''), ac: String(r[9] ?? ''), m: Number(r[13]) - Number(r[14]) + Number(r[6]) / 2 })).sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0);
      const H = new Map<string, number[]>(), cf = new Map<string, string>(); const put = (k: string, m: number, c: string) => { const a = H.get(k) || []; a.push(m); if (a.length > 10) a.shift(); H.set(k, a); cf.set(k, c) };
      for (let i = 0; i < G.length;) { let j = i; while (j < G.length && G[j].d === G[i].d) j++;
        if (G[i].d >= '2026-12-14') { const T: [string, number, number][] = [];
          for (const [k, v] of H) { if (v.length < 6 || (sp === 'CBB' && P5.has(cf.get(k) || '')) || v.slice(-3).every(x => x > 0)) continue; const w = v.filter(x => x > 0).length, l = v.filter(x => x < 0).length; T.push([k, w / Math.max(w + l, 1), v.reduce((x, y) => x + y, 0) / v.length]) }
          const fr = new Set(T.sort((x, y) => x[1] - y[1] || x[2] - y[2]).slice(0, 10).map(x => x[0]));
          for (const g of G.slice(i, j)) { if (g.n || !fr.has(g.ka) || fr.has(g.kh)) continue; const m = sp === 'NBA' ? -g.m : g.m; addOld('2026-12-14', g.d, sp, sp === 'NBA' ? g.a : g.h, 'icepick', { result: m > 0 ? 'W' : m < 0 ? 'L' : 'Push' }) } }
        for (; i < j; i++) { const g = G[i]; put(g.kh, g.m, g.hc); put(g.ka, -g.m, g.ac) } } } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Money bag / police car: crews that agree, judged on their last 30 days together in that sport + bet type (like Hot in the Kitchen)
  (window as any).__ck?.push(['bA7', Math.round(performance.now() - T0)]);
  try {
    const MKS = ['Spread', 'Total', 'ML']; const td = today(); const from = '2026-11-17'; /* Boss 1/1: pinned (was a sliding 45 days) */
    const laneOf = (p: any) => { const l = ndlLane(p); return l ? l.replace(/ \((home|road)\)/, '') : null };
    const groups = new Map<string, any>();
    for (const p of all) { if (p.date < offset(from, -WIN_D) || !NDL_CREW.includes(p.analyst) || !MKS.includes(p.market) || p.result === 'Void' || /^pass/i.test(p.status || '')) continue; const k = p.date + '|' + String(p.matchup).toLowerCase() + '|' + p.market + '|' + sideOf(p); let g = groups.get(k); if (!g) { const lane = laneOf(p); if (!lane) continue; g = { date: p.date, sport: p.sport, lane, market: p.market, pick: p.pick, side: sideOf(p), names: new Set<string>(), result: '', net: 0, matchup: p.matchup, odds: p.odds }; groups.set(k, g) } g.names.add(p.analyst); if (['W', 'L', 'Push'].includes(p.result) && !g.result) { g.result = p.result; g.net = p.risk ? Math.round((p.net || 0) * BADGE_RISK / p.risk) : (p.net || 0) } }
    const byDate = new Map<string, any[]>(); for (const g of groups.values()) { const a = byDate.get(g.date) || []; a.push(g); byDate.set(g.date, a) }
    const subs = (ns: string[]) => { const out: string[] = []; for (let m = 1; m < 1 << ns.length; m++) { const s = ns.filter((_, i) => m & 1 << i); if (s.length >= 2 && s.length <= 4) out.push(s.join('+')) } return out };
    // fast: count each day's crew results once, then slide a 30-day window (add the new day, drop the old one)
    const dayCount = (x: string) => { const m = new Map<string, number[]>(); for (const g of byDate.get(x) || []) { if (g.result !== 'W' && g.result !== 'L') continue; for (const sk of subs([...g.names].sort())) { const key = g.sport + '|' + g.lane + '|' + sk; const t = m.get(key) || [0, 0, 0]; g.result === 'W' ? t[0]++ : t[1]++; t[2] += g.net; m.set(key, t) } } return m };
    const stat = new Map<string, { w: number; l: number; net: number }>(); const cnt = new Map<string, Map<string, number[]>>();
    const apply = (x: string, sign: number) => { let m = cnt.get(x); if (!m) { m = dayCount(x); cnt.set(x, m) } for (const [k, v] of m) { const t = stat.get(k) || { w: 0, l: 0, net: 0 }; t.w += sign * v[0]; t.l += sign * v[1]; t.net += sign * v[2]; stat.set(k, t) } };
    for (let x = offset(from, -WIN_D); x < from; x = offset(x, 1)) apply(x, 1);
    for (let d = from; d <= td; d = offset(d, 1)) {
      if (d > from) { apply(offset(d, -1), 1); apply(offset(d, -WIN_D - 1), -1) }
      const day = byDate.get(d) || []; if (!day.length) continue;
      // Boss 12/9: like Numbers Don't Lie's Hot in the Kitchen / Cold in the Freezer — per sport + bet type, only the ONE best crew
      // (57%+, 8+ games together, last 30 days) gets the money bag and only the ONE worst crew (25% or worse) gets the police car.
      // Boss 12/9: ONE bag holder per sport + lane = the crew (2 or 3 people) that has MADE THE MOST MONEY together in the window
      // (57%+, 8+ games). One police car per lane = the crew that has LOST the most (25% or worse, 8+ games). Shown only when that crew is on the side.
      const lanes = new Map<string, { best: [string, number, number] | null; worst: [string, number, number] | null; bn: number; wn: number }>();
      for (const [key, t] of stat) { const n = t.w + t.l; if (n < Math.min(MIN_N, COP_N)) continue; const parts = key.split('|'); const sk = parts.slice(2).join('|'); if (sk.split('+').length > 3) continue;
        const lk = parts[0] + '|' + parts[1]; const r = t.w / n; const L = lanes.get(lk) || { best: null, worst: null, bn: -Infinity, wn: Infinity };
        if (n >= MIN_N && r >= BAG_RATE && t.net > 0 && t.net > L.bn) { L.best = [sk, r, n]; L.bn = t.net }
        // Boss 12/9: tried the bag's leash on the cop (30+ games, <=40%): 67-69 -$13/game, long-term losers flip coins. Back to the cold-right-now cop: 8+ games, <=25% (33-40, -$27/game).
        if (r <= COP_RATE && n >= COP_N && t.net < 0 && t.net < L.wn) { L.worst = [sk, r, n]; L.wn = t.net }
        lanes.set(lk, L) }
      for (const [lk, L] of lanes) if (NO_ML && lk.split('|')[1].startsWith('ML')) L.best = null;
      // Boss 12/9: no moneylines on the police car either (ML longshots hid it: 4-13 but +$1,290; no ML = 33-40 -$1,968)
      // mode 'rate' (tested 12/9): best win % among the crews on tonight's card (like Hot in the Kitchen) instead of the one most-money holder
      if ((opt as any).mode === 'rate') { for (const L of lanes.values()) { L.best = null; L.bn = -Infinity }
        for (const g of day) { const lk = g.sport + '|' + g.lane; const L = lanes.get(lk) || { best: null, worst: L0(), bn: -Infinity, wn: Infinity };
          for (const sk of subs([...g.names].sort())) { if (sk.split('+').length > 3) continue; const t = stat.get(lk + '|' + sk); if (!t) continue; const n = t.w + t.l; if (n < MIN_N) continue; const r = t.w / n;
            if (r >= BAG_RATE && t.net > 0 && !(NO_ML && g.market === 'ML') && (!L.best || r > L.best[1] || (r === L.best[1] && n > L.best[2]))) L.best = [sk, r, n] }
          lanes.set(lk, L) } }
      for (const g of day) { const L = lanes.get(g.sport + '|' + g.lane) || { best: null, worst: null, bn: 0, wn: 0 };
        const has = (sk: string) => sk.split('+').every(n => g.names.has(n));
        const name = g.market === 'Total' ? String(g.pick).replace(/\s+[-+]\d{3,}.*$/, '').trim() : String(g.pick).replace(/\s*([+-]\d+(\.\d+)?|ML|PK)\s*$/i, '').trim();
        // Boss 12/21 5:51 AM: NEW gold money bag = NBA spread DOG with Paulie + G, or Nino + Tommy, on the same side (each 20-10 over the 6 weeks to 12/20).
        const GOLD = g.sport === 'NBA' && g.market === 'Spread' && g.lane === 'Dog spread' && ((g.names.has('Uncle Paulie') && g.names.has("G' Money")) || (g.names.has('Nino Brown') && g.names.has('Tommy Sharp')));
        const goldCrew = g.names.has('Uncle Paulie') && g.names.has("G' Money") ? "Uncle Paulie+G' Money" : 'Nino Brown+Tommy Sharp';
        // Boss 1/1 7:50 AM: dead badges keep counting in the background (olds, e = the day they died), never on a game
        if (GOLD && d >= MTG) addOld(MTG, d, g.sport, name, 'bag', { result: g.result || '', net: g.result ? g.net : 0 });
        if (GOLD && d < MTG /* Boss 1/1 meeting: gold bag killed */) marks.push({ date: d, sport: g.sport, name, k: 'bag', result: g.result, net: g.result ? g.net : 0, crew: goldCrew, rate: 0.67, crewN: 30, market: g.market, lane: g.lane, pick: g.pick, matchup: g.matchup, odds: g.odds, names: [...g.names] });
        // Boss 12/21: the BLUE bag stays exactly the same -> old best-crew bag still computed as hidden 'bagx'; it only shows when another badge is on the side (becomes 'bagb').
        if (L.best && has(L.best[0]) && !leak(g)) marks.push({ date: d, sport: g.sport, name, k: 'bagx' as any, result: g.result, net: g.result ? g.net : 0, crew: L.best[0], rate: L.best[1], crewN: L.best[2], market: g.market, lane: g.lane, pick: g.pick, matchup: g.matchup, odds: g.odds, names: [...g.names] });
        if (d >= '2026-12-21' && L.worst && has(L.worst[0]) && !(NO_ML && g.market === 'ML')) { const q = inv(g.result); addOld('2026-12-21', d, g.sport, name, 'cop', { result: q, flip: true, game: g.market === 'Total' ? g.matchup : undefined }) }
        if (false /* Boss 12/21: old crew-based police car retired (fade lost); see paulie_fade below */ && L.worst && has(L.worst[0]) && !(NO_ML && g.market === 'ML')) marks.push({ date: d, sport: g.sport, name, k: 'cop', result: g.result, net: g.result ? g.net : 0, crew: L.worst[0], rate: L.worst[1], market: g.market, lane: g.lane }); }
    }
  } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 12/9 🎯 ATTACK badges, from Hova's 3-season small-conference ATS research (ESPN closing lines, lcn.research_ats):
  //  target = Southland/Big Sky/Summit/Big West CONFERENCE game, home team just back from a road game on <=2 days rest, visitor on its 2nd straight road game
  //           (45-23, 66%; 52/67/81% by season) -> 🎯 on the HOME team.
  //  tfade  = UTRGV at home as a 0-6.5 fav (5-12) / right after covering (4-10) / total under 145 (2-8);
  //           Northern Colorado at home vs a lined non-conference team (0-8) / laying 7+ (5-11) / right after a 10+ win (2-10) -> 🎯 on the ROAD team.
  (window as any).__ck?.push(['bA8', Math.round(performance.now() - T0)]);
  try {
    const SMALL = new Set(['25', '5', '49', '9']);
    const ALT = new Set(['Montana State Bobcats', 'Weber State Wildcats', 'Idaho State Bengals', 'Northern Colorado Bears', 'Northern Arizona Lumberjacks', 'Denver Pioneers', 'Southern Utah Thunderbirds', 'Utah Valley Wolverines', 'Air Force Falcons', 'Wyoming Cowboys', 'New Mexico Lobos', 'Colorado Buffaloes', 'Colorado State Rams', 'Utah State Aggies', 'BYU Cougars', 'Utah Utes', 'Montana Grizzlies'].map(nt));
    type GG = { d: string; away: string; home: string; as: number | null; hs: number | null; sp: number | null; tot: number | null; neutral: boolean; hc: string; ac: string; hr?: number | null; ar?: number | null };
    const games: GG[] = []; const seenG = new Set<string>();
    const num = (x: any) => x == null || x === '' || isNaN(Number(x)) ? null : Number(x);
    // Boss 12/16 7:57 PM "how come the pig logo wasn't on there?" (Norfolk State): once a game ends the book saves the score with NO spread until the
    // 12:30 AM line capture, so pigs/tigers/elephants/traps vanished off finished games. Use the line the crew logged until then.
    const lateLine = (r: any[]) => String(r[0]) >= offset(today(), -1) ? lineFor(String(r[0]), r[1], r[3]) : null;
    for (const r of atsRows) { if (r[1] !== 'CBB') continue; const g: GG = { d: String(r[0]), away: r[2], home: r[3], as: num(r[4]), hs: num(r[5]), sp: num(r[6]) ?? lateLine(r), tot: num(r[10]), neutral: !!r[7], hc: String(r[8] ?? ''), ac: String(r[9] ?? ''), hr: num(r[11]), ar: num(r[12]) }; seenG.add(g.d + '|' + nt(g.home)); games.push(g) }
    // tonight's slate straight from ESPN (lines + conferences) so the 🎯 shows before tip
    const rk = (x: any) => { const v = Number(x?.curatedRank?.current); return v >= 1 && v <= 25 ? v : null };
    try { const td2 = today(); const j = await (await fetch('https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/scoreboard?groups=50&limit=400&dates=' + td2.replace(/-/g, ''), { cache: 'no-store' })).json();
      for (const e of j.events || []) { const c = e.competitions?.[0]; const h = c?.competitors?.find((x: any) => x.homeAway === 'home'), a = c?.competitors?.find((x: any) => x.homeAway === 'away'); if (!h || !a) continue; /* Boss 12/14 8:50 PM: tonight's finals get their margin before the book's scores load */ if (e.status?.type?.state === 'post' && !atsM.has(td2 + '|CBB|' + nt(h.team.displayName))) { const hsp = num(c.odds?.[0]?.spread) ?? lineFor(td2, 'CBB', h.team.displayName); if (hsp != null && h.score != null && a.score != null) { const mm = (Number(h.score) - Number(a.score)) + hsp; atsM.set(td2 + '|CBB|' + nt(h.team.displayName), mm); atsM.set(td2 + '|CBB|' + nt(a.team.displayName), -mm) } } tonyGames.push({ sport: 'CBB', away: a.team.displayName, home: h.team.displayName, sp: num(c.odds?.[0]?.spread) ?? lineFor(td2, 'CBB', h.team.displayName), tot: num(c.odds?.[0]?.overUnder), pre: e.status?.type?.state === 'pre' }); if (seenG.has(td2 + '|' + nt(h.team.displayName))) continue;
        const o = c.odds?.[0]; games.push({ d: td2, away: a.team.displayName, home: h.team.displayName, as: null, hs: null, sp: num(o?.spread) ?? lineFor(td2, 'CBB', h.team.displayName) /* Boss 12/14 8:38 PM: ESPN drops the line at tip -> tigers/warthogs vanished mid-game */, tot: num(o?.overUnder), neutral: !!c.neutralSite, hc: String(h.team.conferenceId ?? ''), ac: String(a.team.conferenceId ?? ''), hr: rk(h), ar: rk(a) }) } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
    games.sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0);
    // Boss 12/13 10:00 PM 🥩 STEAK = ATS Killers, fresh record from 12/14 (research:after_2ats_wins_20261213):
    //  CBB neutral-court DOG that covered its last 2 lined games -> steak on that dog (3-yr 140-101, every season; this yr 45-20)
    //  NBA ROAD FAVORITE that covered its last 2 lined games -> steak on that favorite (3-yr 201-166, every season)
    // 🐘 ELEPHANT = CBB favorite of 10+ that covered its last 2 -> the elephant sits on the DOG you bet (3-yr fav 164-195 = dog 54%). Fresh from 12/14.
    const STREAK_FROM = '2026-12-14';
    const coveredLast2 = (list: GG[], team: string, d: string) => { const a = list.filter(g => g.d < d && g.sp != null && g.hs != null && g.as != null && (nt(g.home) === nt(team) || nt(g.away) === nt(team))); if (a.length < 2) return false;
      const cov = (g: GG) => { const home = nt(g.home) === nt(team); const m = (home ? (g.hs as number) - (g.as as number) : (g.as as number) - (g.hs as number)) + (home ? (g.sp as number) : -(g.sp as number)); return m > 0 };
      return cov(a[a.length - 1]) && cov(a[a.length - 2]) };
    const coveredLast3 = (list: GG[], team: string, d: string) => { const a = list.filter(g => g.d < d && g.sp != null && g.hs != null && g.as != null && (nt(g.home) === nt(team) || nt(g.away) === nt(team))); if (a.length < 3) return false;
      const cov = (g: GG) => { const home = nt(g.home) === nt(team); return (home ? (g.hs as number) - (g.as as number) + (g.sp as number) : (g.as as number) - (g.hs as number) - (g.sp as number)) };
      return cov(a[a.length - 1]) > 0 && cov(a[a.length - 2]) > 0 && cov(a[a.length - 3]) > 0 };
    const suAbove = (list: GG[], team: string, d: string) => { let w = 0, n = 0; for (const g of list) { if (g.d >= d || g.hs == null || g.as == null) continue; const home = nt(g.home) === nt(team); if (!home && nt(g.away) !== nt(team)) continue; n++; if ((home ? g.hs - g.as : g.as - g.hs) > 0) w++ } return n >= 4 && w / n > 0.5 };
    // Boss 12/24 7:04 AM: the Tiger FADE runs over the WHOLE season (not just from 12/14) so its record shows the money the fade made all year
    const TIGER_FROM = '2026-10-01';
    // Boss 12/24 7:07 AM: before 12/14 it stays the TIGER (ride it, the way it was: 78-44). From 12/14 the same spots are the 🐇 RABBIT, a FADE (bet the other side).
    const TK = (d: string) => d < '2026-12-14' ? 'steak' : 'rabbit';
    for (const g of games) { if (g.d < TIGER_FROM || g.sp == null || g.sp === 0) continue;
      const fav = g.sp < 0 ? g.home : g.away, dog = g.sp < 0 ? g.away : g.home;
      if (g.neutral && coveredLast2(games, dog, g.d)) { add(g.d, 'CBB', dog, TK(g.d)); addOld('2026-12-14', g.d, 'CBB', dog, 'steak') /* the Tiger still riding its old spots */ }
      // Boss 12/14 7:34 AM (ride the wave): CBB team ABOVE .500 that covered its last 3, now a ROAD FAVORITE -> steak (3-yr 125-97 every season, this yr 18-10)
      if (!g.neutral && g.sp > 0 && coveredLast3(games, g.away, g.d) && suAbove(games, g.away, g.d)) { add(g.d, 'CBB', g.away, TK(g.d)); addOld('2026-12-14', g.d, 'CBB', g.away, 'steak') }
      if (g.d < STREAK_FROM) continue;
      if (Math.abs(g.sp) >= 10 && coveredLast2(games, fav, g.d)) { if (g.d < MTG) add(g.d, 'CBB', dog, 'eleph'); else addOld(MTG, g.d, 'CBB', dog, 'eleph') /* killed 1/1, still counting */ } }
    // Boss 12/14 7:30 AM 🐗 WARTHOG ("ride the wave"): a CBB team UNDER .500 (going into the game, 4+ games) that failed to cover its last 2 lined games,
    // now getting points -> warthog on that team (bet it). This season dogs 109-79 (58%); road dog 70-55; 3-yr road dog 539-465 (54%, every season).
    const missedLast2 = (list: GG[], team: string, d: string, old = false) => { const a = list.filter(g => g.d < d && g.sp != null && g.hs != null && g.as != null && (nt(g.home) === nt(team) || nt(g.away) === nt(team))); if (a.length < 2) return false;
      const cov = (g: GG) => { const home = nt(g.home) === nt(team); return (home ? (g.hs as number) - (g.as as number) + (g.sp as number) : (g.as as number) - (g.hs as number) - (g.sp as number)) };
      // Boss 12/16 4:03 PM: from 12/17 the pig only goes on a team that missed its LAST cover by 5+ (season 63-38, 3-yr 795-708); missed by under 5 = 23-26 / 3-yr 381-381, cut.
      return cov(a[a.length - 1]) < 0 && cov(a[a.length - 2]) < 0 && (old || d < '2026-12-17' || cov(a[a.length - 1]) <= -5) };
    const suBelow = (list: GG[], team: string, d: string) => { let w = 0, n = 0; for (const g of list) { if (g.d >= d || g.hs == null || g.as == null) continue; const home = nt(g.home) === nt(team); if (!home && nt(g.away) !== nt(team)) continue; n++; if ((home ? g.hs - g.as : g.as - g.hs) > 0) w++ } return n >= 4 && w / n < 0.5 };
    for (const g of games) { if (g.sp == null || g.sp === 0) continue; const dog = g.sp > 0 ? g.home : g.away;
      if (g.d >= '2026-12-17' && missedLast2(games, dog, g.d, true) && suBelow(games, dog, g.d)) addOld('2026-12-17', g.d, 'CBB', dog, 'hog');
      if (missedLast2(games, dog, g.d) && suBelow(games, dog, g.d)) { add(g.d, 'CBB', dog, 'hog'); addOld('2026-12-29', g.d, 'CBB', dog, 'hog') } }
    // Boss 12/14 8:44 AM backtest (ride the wave): CBB HOME FAVORITE that won EXACTLY 3 straight (SU) covers only 327-405 (44.7%) over 3.5 seasons,
    // losing money every season (this yr 40-58) -> 🪤 Trap House badge on the ROAD DOG (bet the dog). 4+ wins = coin flip, so exactly 3 only.
    const wonExactly3 = (list: GG[], team: string, d: string) => { const a = list.filter(g => g.d < d && g.hs != null && g.as != null && (nt(g.home) === nt(team) || nt(g.away) === nt(team))); if (a.length < 3) return false;
      const won = (g: GG) => { const home = nt(g.home) === nt(team); return (home ? (g.hs as number) - (g.as as number) : (g.as as number) - (g.hs as number)) > 0 };
      const n = a.length; return won(a[n - 1]) && won(a[n - 2]) && won(a[n - 3]) && (n === 3 || !won(a[n - 4])) };
    for (const g of games) { if (g.d < STREAK_FROM || g.neutral || g.sp == null || g.sp >= 0) continue;
      // Boss 12/14: trap sits ON the home favorite. Boss 12/29 meeting: FLIPPED, now a ride: bet that home favorite (graded as the favorite ATS).
      if (wonExactly3(games, g.home, g.d)) { const ka = g.d + '|CBB|' + nt(g.away), kh = g.d + '|CBB|' + nt(g.home); /* G audit 12/14: final-score grades (ats) first on EITHER side, crew-pick proxy only as a last resort */ const fl = (x: any) => x === 'W' ? 'L' : x === 'L' ? 'W' : x || ''; /* Boss 12/29 meeting: Trap FLIPPED (the fade went 8-15, the home favorite went 15-8): now RIDE the home favorite it sits on, whole history regraded */ const r = ats.get(kh) || fl(ats.get(ka)) || proxy.get(kh) || fl(proxy.get(ka)) || ''; if (g.d >= MTG) addOld(MTG, g.d, 'CBB', g.home, 'trap', { result: r }); /* Boss 1/1 meeting: Trap House killed, still counting */ else marks.push({ date: g.d, sport: 'CBB', name: g.home, k: 'trap', result: r, net: resNet(r) }); addOld('2026-12-29', g.d, 'CBB', g.home, 'trap', { result: inv(r), flip: true }) /* old: the fade */ } }
    // Boss 12/14 9:23 AM 🎯 tbet: Big East tournament (March, neutral, Big East vs Big East) -> the FAVORITE (16-8)
    for (const g of games) { if (!g.neutral || g.sp == null || g.sp === 0 || g.hc !== '4' || g.ac !== '4' || g.d.slice(5, 7) !== '03') continue; add(g.d, 'CBB', g.sp < 0 ? g.home : g.away, 'tbet') }
    try { const nba: GG[] = []; const seenN = new Set<string>();
      for (const r of atsRows) { if (r[1] !== 'NBA') continue; const g: GG = { d: String(r[0]), away: r[2], home: r[3], as: num(r[4]), hs: num(r[5]), sp: num(r[6]) ?? lateLine(r), tot: num(r[10]), neutral: !!r[7], hc: '', ac: '' }; seenN.add(g.d + '|' + nt(g.home)); nba.push(g) }
      const td3 = today(); const jn = await (await fetch('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=' + td3.replace(/-/g, ''), { cache: 'no-store' })).json();
      for (const e of jn.events || []) { const c = e.competitions?.[0]; const h = c?.competitors?.find((x: any) => x.homeAway === 'home'), a = c?.competitors?.find((x: any) => x.homeAway === 'away'); if (!h || !a) continue; /* Boss 12/14 8:50 PM: tonight's finals get their margin before the book's scores load */ if (e.status?.type?.state === 'post' && !atsM.has(td3 + '|NBA|' + nt(h.team.displayName))) { const hsp = num(c.odds?.[0]?.spread) ?? lineFor(td3, 'NBA', h.team.displayName); if (hsp != null && h.score != null && a.score != null) { const mm = (Number(h.score) - Number(a.score)) + hsp; atsM.set(td3 + '|NBA|' + nt(h.team.displayName), mm); atsM.set(td3 + '|NBA|' + nt(a.team.displayName), -mm) } } tonyGames.push({ sport: 'NBA', away: a.team.displayName, home: h.team.displayName, sp: num(c.odds?.[0]?.spread), tot: num(c.odds?.[0]?.overUnder), pre: e.status?.type?.state === 'pre' }); if (seenN.has(td3 + '|' + nt(h.team.displayName))) continue;
        nba.push({ d: td3, away: a.team.displayName, home: h.team.displayName, as: null, hs: null, sp: num(c.odds?.[0]?.spread) ?? lineFor(td3, 'NBA', h.team.displayName), tot: num(c.odds?.[0]?.overUnder), neutral: !!c.neutralSite, hc: '', ac: '' }) }
      nba.sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0);
      for (const g of nba) { if (g.d < '2026-10-01' || g.sp == null || g.neutral) continue; if (g.sp > 0 && coveredLast2(nba, g.away, g.d)) { add(g.d, 'NBA', g.away, TK(g.d)); addOld('2026-12-14', g.d, 'NBA', g.away, 'steak') } }
      // Boss 12/22 6:45 AM 🐩 COCKER SPANIEL: NBA road dog getting 10+ where NEITHER team played the night before (season 26-12, 68%) -> on the road dog
      const playedOn = new Set<string>(); for (const g of nba) { playedOn.add(g.d + '|' + nt(g.home)); playedOn.add(g.d + '|' + nt(g.away)) }
      const prevDay = (d: string) => new Date(Date.parse(d + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10);
      for (const g of nba) { if (g.sp == null || g.neutral || g.sp > -10) continue; const pd = prevDay(g.d); if (playedOn.has(pd + '|' + nt(g.away)) || playedOn.has(pd + '|' + nt(g.home))) continue; add(g.d, 'NBA', g.away, 'spaniel') } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
    const byT = new Map<string, GG[]>(); for (const g of games) for (const t of [g.home, g.away]) { const k = nt(t); const a = byT.get(k) || []; a.push(g); byT.set(k, a) }
    const prevOf = (team: string, d: string) => { const a = byT.get(nt(team)) || []; let p: GG | null = null; for (const g of a) { if (g.d >= d) break; p = g } return p };
    const days = (a: string, b: string) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
    const wasRoad = (g: GG | null, team: string) => !!g && !g.neutral && nt(g.away) === nt(team);
    const marginFor = (g: GG, team: string) => g.hs == null || g.as == null ? null : (nt(g.home) === nt(team) ? g.hs - g.as : g.as - g.hs);
    const coveredFor = (g: GG, team: string) => { const m = marginFor(g, team); if (m == null || g.sp == null) return null; const line = nt(g.home) === nt(team) ? g.sp : -g.sp; return m + line > 0 };
    for (const g of games) { if (g.neutral) continue;
      if (SMALL.has(g.hc) && g.hc === g.ac) { const hp = prevOf(g.home, g.d), ap = prevOf(g.away, g.d);
        if (hp && wasRoad(hp, g.home) && days(hp.d, g.d) <= 2 && wasRoad(ap, g.away)) add(g.d, 'CBB', g.home, 'target') }
      // Boss 12/10 research badges (tracking): ⛰️ altitude, ❄️ MAAC, 🔥 Big South Over, 🐶 big dog
      if (g.sp != null) {
        const tot = g.tot; const fin = g.hs != null && g.as != null; const pts = fin ? (g.hs as number) + (g.as as number) : null;
        const ouRes = (side: 'Over' | 'Under') => pts == null || tot == null ? '' : pts === tot ? 'Push' : (pts > tot) === (side === 'Over') ? 'W' : 'L';
        // Boss 12/15 9:02 AM: KILLED ⛰️ altitude, 🔥 Big South Over, 🎯 Oklahoma State home Over (history kept, nothing from 12/15 on)
        if (ALT.has(nt(g.home)) && !ALT.has(nt(g.away)) && g.sp < 0) { if (g.d < '2026-12-15') add(g.d, 'CBB', g.home, 'alt'); else addOld('2026-12-15', g.d, 'CBB', g.home, 'alt') }
        // the big dog badge (cut 12/13): small-conference road dog +10.5 to +20 out of conference, total 140+. Counts only since it died.
        if (SMALL.has(g.ac) && g.hc !== g.ac && g.sp <= -10.5 && g.sp >= -20 && tot != null && tot >= 140) addOld('2026-12-13', g.d, 'CBB', g.away, 'bigdog');
        if (g.d >= '2026-12-29' && (g.hc === '13' || g.ac === '13') && tot != null && tot < 150) addOld('2026-12-29', g.d, 'CBB', 'Under ' + tot, 'maac', { result: ouRes('Under'), game: g.away + ' at ' + g.home });
        if (g.d >= '2026-12-29' && g.hc === '13' && g.sp < 0) addOld('2026-12-29', g.d, 'CBB', g.away, 'maac');
        if ((g.hc === '6' || g.ac === '6') && g.hc !== g.ac && tot != null) addOld('2026-12-15', g.d, 'CBB', 'Over ' + tot, 'bso', { result: ouRes('Over'), game: g.away + ' at ' + g.home });
        // Boss 12/29 meeting: ❄️ snowflake KILLED from 12/29, folded into the 🎯 MAAC target (same games, one badge). History kept.
        if (g.d < '2026-12-29' && (g.hc === '13' || g.ac === '13') && tot != null && tot < 150) { /* Boss 12/13: MAAC Under only on totals under 150 (26-15; 150+ was 6-10) */ const r = ouRes('Under'); marks.push({ date: g.d, sport: 'CBB', name: 'Under ' + tot, game: g.away + ' at ' + g.home, k: 'maac', result: r, net: resNet(r) }) }
        if (g.d < '2026-12-29' && g.hc === '13' && g.sp < 0) add(g.d, 'CBB', g.away, 'maac');
        if (g.d < '2026-12-15' && (g.hc === '6' || g.ac === '6') && g.hc !== g.ac && tot != null) { const r = ouRes('Over'); marks.push({ date: g.d, sport: 'CBB', name: 'Over ' + tot, game: g.away + ' at ' + g.home, k: 'bso', result: r, net: resNet(r) }) }
        // Boss 12/13 meeting 🎯 TARGETS (flag report research:flag_report_20261214):
        //  tsum  = Summit (49) team at HOME vs a non-conference visitor, not neutral -> Over (home 69-44 / 25-7; road was a coin flip)
        //  tmaac = MAAC vs another conference -> Under only when the total is under 150 (MAAC vs MAAC cut 12/13 7:42 PM: 52-53% in 2 of 3 seasons)
        //  tmhf  = MAAC home favorite pick-em to -3.5 vs another conference -> 🎯 on the ROAD team (15-7 / 8-0)
        if (!g.neutral && g.hc === '49' && g.ac !== '49' && tot != null) { const r = ouRes('Over'); marks.push({ date: g.d, sport: 'CBB', name: 'Over ' + tot, game: g.away + ' at ' + g.home, k: 'tsum', result: r, net: resNet(r) }) }
        // from 12/29 the 🎯 MAAC target carries the whole old snowflake: Under in ANY MAAC game under 150 + the road team vs a MAAC home favorite
        if (g.d >= '2026-12-29' && g.hc === '13' && g.sp < 0) add(g.d, 'CBB', g.away, 'tmaac');
        if (tot != null && (g.d >= '2026-12-29' ? (g.hc === '13' || g.ac === '13') : (g.hc === '13') !== (g.ac === '13')) && tot < 150) /* Boss 12/13 7:42 PM: "MAAC vs MAAC ... fuck that" -> conference games cut, non-conf under 150 only */ { const r = ouRes('Under'); marks.push({ date: g.d, sport: 'CBB', name: 'Under ' + tot, game: g.away + ' at ' + g.home, k: 'tmaac', result: r, net: resNet(r) }) }
        if (g.d >= '2026-12-29' && tot != null && tot < 150 && (g.hc === '13') !== (g.ac === '13')) addOld('2026-12-29', g.d, 'CBB', 'Under ' + tot, 'tmaac', { result: ouRes('Under'), game: g.away + ' at ' + g.home }); /* old: non-conference Unders only */
        if (!g.neutral && g.hc === '13' && g.ac !== '13' && g.sp <= 0 && g.sp >= -3.5) add(g.d, 'CBB', g.away, 'tmhf');
        // Boss 12/14 9:14 AM dig (ride the wave): Big East (4) vs a non-conference opponent -> Under (Under every season 37-33, 46-34, 37-34; this season 45-22)
        if (tot != null && (g.hc === '4') !== (g.ac === '4')) { const r = ouRes('Under'); marks.push({ date: g.d, sport: 'CBB', name: 'Under ' + tot, game: g.away + ' at ' + g.home, k: 'tbeu', result: r, net: resNet(r) }) }
        // Boss 12/14 9:23 AM 🎯 BIG 12 / BIG EAST TARGETS (research:b12_be_20261214, 61%+ over 3 seasons, 61%+ in 2 of 3):
        //  tisu Iowa State road Under 22-9 | thou Houston home Under 33-17 | twvu West Virginia road Under 19-10 | txav Xavier road Over 22-12
        //  tcol Colorado on the road -> bet the HOME team 20-11 | tb12f Big 12 conf home fav -4 to -6.5 -> home 32-20
        //  tb12d Big 12 conf ranked team as a DOG vs unranked -> bet the unranked favorite 17-9 | tbet (below, neutral) Big East tourney favorite 16-8
        { const ha = nt(g.home), aa = nt(g.away); const ou = (side: 'Over' | 'Under', k: string) => { if (tot == null) return; const r = ouRes(side); marks.push({ date: g.d, sport: 'CBB', name: side + ' ' + tot, game: g.away + ' at ' + g.home, k, result: r, net: resNet(r) }) };
          if (aa === 'iowastatecyclones') ou('Under', 'tisu');
          if (ha === 'houstoncougars') ou('Under', 'thou');
          if (aa === 'westvirginiamountaineers') ou('Under', 'twvu');
          if (aa === 'xaviermusketeers') ou('Over', 'txav');
          if (ha === 'oklahomastatecowboys' && tot != null) addOld('2026-12-15', g.d, 'CBB', 'Over ' + tot, 'toks', { result: ouRes('Over'), game: g.away + ' at ' + g.home });
          if (g.d < '2026-12-15' && ha === 'oklahomastatecowboys') ou('Over', 'toks'); // Boss 12/14 9:24 AM: OK State home Over 33-19, over 61% all 3 seasons
          if (aa === 'coloradobuffaloes') add(g.d, 'CBB', g.home, 'tcol');
          if (aa === 'stjohnsredstorm') add(g.d, 'CBB', g.away, 'tsjr'); // Boss 12/14 9:25 AM: St. John's road ATS 22-11, over 61% all 3 seasons
          if (g.hc === '8' && g.ac === '8') {
            if (g.sp <= -4 && g.sp >= -6.5) add(g.d, 'CBB', g.home, 'tb12f');
            const hr = g.hr ?? null, ar = g.ar ?? null;
            if (hr != null && ar == null && g.sp > 0) add(g.d, 'CBB', g.away, 'tb12d');
            if (ar != null && hr == null && g.sp < 0) add(g.d, 'CBB', g.home, 'tb12d') } }
        // Boss 12/13 8:18 PM 🎯 POWER-3 TARGETS (research:power3_20261213, ATS vs ESPN close, conference games only, AP rank at game time):
        //  tbrr  = Big Ten ranked vs ranked, not neutral -> ROAD team (23-7, every season)
        //  tsecm = SEC conference game in March (incl. SEC tournament) -> Over (76-35, every season)
        //  tbhd  = Big Ten unranked HOME dog vs a ranked team laying 7+ -> HOME team (24-10)
        //  tsecf = SEC ranked HOME favorite -7 to -13.5 vs an unranked team -> HOME team (42-20, every season)
        //  tacc  = ACC top-10 team vs an unranked conference opponent -> top-10 team (43-29, every season)
        if (g.hc === g.ac) { const hr = g.hr ?? null, ar = g.ar ?? null;
          if (g.hc === '7' && hr != null && ar != null && !g.neutral) add(g.d, 'CBB', g.away, 'tbrr');
          if (g.hc === '23' && tot != null && g.d.slice(5, 7) === '03') { const r = ouRes('Over'); marks.push({ date: g.d, sport: 'CBB', name: 'Over ' + tot, game: g.away + ' at ' + g.home, k: 'tsecm', result: r, net: resNet(r) }) }
          if (g.hc === '7' && hr == null && ar != null && !g.neutral && g.sp >= 7) { add(g.d, 'CBB', g.away, 'tbhd'); addOld('2026-12-14', g.d, 'CBB', g.home, 'tbhd') /* old: the home dog */ }  // Boss 12/14 8:11 AM: INVERTED (home dog started 0-3) -> bet the ranked ROAD favorite until the inverted record loses money
          if (g.hc === '23' && hr != null && ar == null && !g.neutral && g.sp <= -7 && g.sp >= -13.5) add(g.d, 'CBB', g.home, 'tsecf');
          if (g.hc === '2' && (hr == null) !== (ar == null)) { if (hr != null && hr <= 10) add(g.d, 'CBB', g.home, 'tacc'); if (ar != null && ar <= 10) add(g.d, 'CBB', g.away, 'tacc') } }
        // Boss 12/13 8:37 PM more 🎯 (research:power3_20261213 totals_followup_2028):
        //  talab/ttex/till = Alabama / Texas / Illinois on the ROAD (not neutral, any opponent) -> Over (23-7 / 20-9 / 22-9, every season)
        //  tsec79 = SEC ranked favorite -7 to -9.5 vs an unranked conference opponent, any site -> ranked favorite (26-13, every season)
        //  tbhd10 = Big Ten conference HOME dog +10 or more, any ranks, not neutral -> home dog (16-3, every season)
        if (!g.neutral && tot != null) { const A = nt(g.away); const k = A === nt('Alabama Crimson Tide') ? 'talab' : A === nt('Texas Longhorns') ? 'ttex' : A === nt('Illinois Fighting Illini') ? 'till' : '';
          if (k) { const r = ouRes('Over'); marks.push({ date: g.d, sport: 'CBB', name: 'Over ' + tot, game: g.away + ' at ' + g.home, k, result: r, net: resNet(r) }) } }
        if (g.hc === '23' && g.ac === '23' && (g.hr == null) !== (g.ar == null)) { if (g.hr != null && g.sp <= -7 && g.sp >= -9.5) add(g.d, 'CBB', g.home, 'tsec79'); if (g.ar != null && g.sp >= 7 && g.sp <= 9.5) add(g.d, 'CBB', g.away, 'tsec79') }
        if (g.hc === '7' && g.ac === '7' && !g.neutral && g.sp >= 10) add(g.d, 'CBB', g.home, 'tbhd10');
        // Boss 12/13: big dog badge CUT (17-18, 2-7 the last week). Research flag 1 still tracked in the morning notes.
      }
      const H = nt(g.home); if (g.sp == null) continue;
      if (H === nt('UT Rio Grande Valley Vaqueros')) { const p = prevOf(g.home, g.d);
        if ((g.sp <= -0.5 && g.sp >= -6.5) || (p && coveredFor(p, g.home) === true) || (g.tot != null && g.tot < 145)) add(g.d, 'CBB', g.away, 'tfade') }
      if (H === nt('Northern Colorado Bears')) { const p = prevOf(g.home, g.d); const pm = p ? marginFor(p, g.home) : null;
        if (g.hc !== g.ac || g.sp <= -7 || (pm != null && pm >= 10)) add(g.d, 'CBB', g.away, 'tfade') } }
  } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 12/14 5:18 PM: 🎯 Paulie sweet spot = 70-74% of the tickets on his side (CBB/CFB all bets, NBA spreads/totals; NFL + NBA ML cut, exactly 75% cut).
  // All-time 78-45 at the cut. Display badge only: it feeds Big Tony server-side (lcn.tony_fill step 0, after the badges), not as a badge lock.
  (window as any).__ck?.push(['bA9', Math.round(performance.now() - T0)]);
  try { const rows: any[] = await api('paulie_band', { from: offset(today(), -400) });
    for (const x of rows || []) { const sel = String(x.sel || ''); const r = ['W', 'L', 'Push'].includes(x.result) ? x.result : '';
      if (x.market === 'Total') { const nm = sel.replace(/\s+[-+]\d{3,}.*$/, '').trim(); marks.push({ date: x.date, sport: x.sport, name: nm, game: x.matchup, k: 'tpaul', result: r, net: resNet(r), bp: x.bp }) }
      else { const nm = sel.replace(/\s*([+-]\d+(\.\d+)?|ML|PK)\s*$/i, '').trim(); marks.push({ date: x.date, sport: x.sport, name: nm, k: 'tpaul', result: r, net: resNet(r), bp: x.bp }) } } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 12/21 5:43 AM: NEW police car 🚓 = FADE Paulie when he's on a college HOME FAVORITE laying under 10 (bet the road dog). Sits ON Paulie's team (fade badge).
  try { const rows: any[] = await api('paulie_fade', { from: offset(today(), -400) });
    for (const x of rows || []) { const r = ['W', 'L', 'Push'].includes(x.result) ? x.result : '';
      marks.push({ date: x.date, sport: x.sport, name: x.team, k: 'cop', result: r, net: r === 'W' ? BADGE_WIN : r === 'L' ? -BADGE_RISK : 0, lane: x.lane }) } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 12/15 11:14 AM: German shepherd = Tommy on a moneyline DOG in CBB/NBA. Record = the bet Tony makes (CBB spread / NBA moneyline), graded server-side.
  try { const rows: any[] = await api('tommy_mldog', { from: offset(today(), -400) });
    for (const x of rows || []) { const r = ['W', 'L', 'Push'].includes(x.result) ? x.result : '';
      const net = r === 'W' ? (x.bet === 'ML' ? Math.round(BADGE_RISK * Number(x.odds) / 100) : BADGE_WIN) : r === 'L' ? -BADGE_RISK : 0;
      marks.push({ date: x.date, sport: x.sport, name: x.team, k: 'shep', result: r, net, odds: Number(x.odds), bet: x.bet, mg: x.mg }) } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 1/2/2027 5:40 AM: GOOD PAULIE / BAD PAULIE (fade) / GOOD TOMMY. Spots and grades come from lcn.sweet_marks (every split, cut picks too, at the line on his ticket; the fade is already flipped there).
  try { const rows: any[] = await api('sweet_marks', { from: '2026-09-01' });
    for (const x of Array.isArray(rows) ? rows : []) { const r = ['W', 'L', 'Push'].includes(x.result) ? x.result : ''; const ml = x.bet === 'ML', o = Number(x.odds);
      marks.push({ date: x.date, sport: x.sport, name: x.team, k: x.k, matchup: x.matchup, result: r, net: r === 'W' && ml && o ? Math.round(o > 0 ? BADGE_RISK * o / 100 : BADGE_RISK * 100 / -o) : resNet(r), odds: o, bet: x.bet, mg: x.mg, bp: x.bp, ...(x.ln != null ? { ln: Number(x.ln) } : {}) }) } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 12/15 4:50 PM: 🧑‍⚖️ ref crew = NBA totals off the referee assignments (lcn.ref_marks: graded off research_nba closing totals; tonight from refs:<date>).
  try { const rows: any[] = await api('ref_marks', { from: '2026-10-01' }) /* this season only: earlier seasons picked the refs (in-sample) */;
    for (const x of rows || []) { if (x.total == null || !x.call) continue; const r = ['W', 'L', 'Push'].includes(x.result) ? x.result : '';
      marks.push({ date: x.date, sport: 'NBA', name: x.call + ' ' + x.total, game: x.matchup, k: 'whistle', result: r, net: resNet(r), mg: x.mg }) } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 12/9: "if the police show up and you holding the money bag everyone going to jail" — the police car trumps the money bag
  // on the same side, every time, unless that side is a Shortlist play (then both stay up and Hova re-checks the Shortlist play).
  { const side = (m: any) => m.date + '|' + m.sport + '|' + nt(m.name); const cops = new Set(marks.filter(m => m.k === 'cop').map(side)), shorts = new Set(marks.filter(m => m.k === 'short').map(side));
    // Boss 12/9 (later, after the audit showed cop-over-bag cost ~$2,250): "fuck that the money bag trumps the police! i'll take those odds until it drops below 60%"
    // -> when a 60%+ bag crew and a cop crew are on the same side, the police car comes off and the bag stays. The bag itself disappears once that crew drops under 60%.
    const bags = new Set(marks.filter(m => m.k === 'bag').map(side)); void cops; void shorts;
    for (let i = marks.length - 1; i >= 0; i--) { const m = marks[i]; if (m.k === 'cop' && bags.has(side(m))) marks.splice(i, 1) } }
  // Boss 12/23 6:50 AM: 🔥 FIRE badge = the fire signals on ANY game (not just list plays). Fires when 2+ live signals stack on one side:
  //   Tommy lock · Hova + Nino · Paulie lock · G on an NBA dog +5 or NBA favorite · Tommy + Paulie NFL · Nino + Paulie CBB
  const fsig: any[] = []; const ninoJail: [string, string][] = []; const tonyJail: [string, string][] = []; const tLocks = new Set<string>();
  { const lockIds = new Set<string>(); for (const l of (cache?.locks || []) as any[]) { const id = l.pickId || l.pick_id || l.frozen?.id; if (id) lockIds.add(id) }
    const from = '2026-11-02'; /* Boss 1/1: pinned (was a sliding 60 days) */ const sides = new Map<string, { date: string; sport: string; team: string; who: Set<string>; locks: Set<string>; gOk: boolean }>();
    for (const p of all as any[]) { if (!p.date || p.analyst === 'Johnny Biz' || !['Spread', 'ML'].includes(p.market) || p.result === 'Void' || /^pass/i.test(String(p.status || ''))) continue;
      const team = String(p.pick).replace(/\s*([+-]\d+(\.\d+)?|ML|PK)\s*$/i, '').trim(); if (!team) continue; const k = p.date + '|' + p.sport + '|' + nt(team);
      const v = sides.get(k) || { date: p.date, sport: p.sport, team, who: new Set<string>(), locks: new Set<string>(), gOk: false }; const an = /sharp|tommy/i.test(p.analyst) ? 'T' : /paulie/i.test(p.analyst) ? 'P' : p.analyst; v.who.add(an); if (lockIds.has(p.id)) v.locks.add(an);
      // Boss 12/24 9:32 PM: 🦍🔒 NINO JAIL = FADE Nino when he lays 10+ in the NBA (11-1 for the dog all season). Sits ON Nino's team with a FADE tag; grades flip below.
      if (p.analyst === 'Nino Brown' && p.sport === 'NBA' && p.market === 'Spread') { const mm = String(p.pick).match(/([+-]\d+(\.\d+)?)\s*$/); if (mm && Number(mm[1]) <= -10) ninoJail.push([p.date, team]) }
      // Boss 12/24 9:40 PM: 🐻🔒 TONY JAIL = FADE Big Tony on a college dog getting under 5 (27-10 against him). Sits ON Tony's team with a FADE tag.
      if (p.analyst === 'Big Tony' && p.sport === 'CBB' && p.market === 'Spread') { const mm = String(p.pick).match(/([+-]\d+(\.\d+)?)\s*$/); if (mm && Number(mm[1]) > 0 && Number(mm[1]) < 5) tonyJail.push([p.date, team]) }
      if (p.analyst === "G' Money" && p.sport === 'NBA') { const m = String(p.pick).match(/([+-]\d+(\.\d+)?)\s*$/); const ln = m ? Number(m[1]) : null; if (p.market === 'Spread' ? (ln != null && (ln >= 5 || ln < 0)) : Number(p.odds) < 0) v.gOk = true }
      sides.set(k, v) }
    // Boss 12/23 6:07 PM: the key's flame opens each flame on its own with its own record -> every side a signal touched, one row per signal (whole history)
    for (const v of sides.values()) { const w = v.who; const sg: string[] = [];
      if (v.locks.has('T')) tLocks.add(v.date + '|' + v.sport + '|' + nt(v.team));
      if (v.locks.has('T')) sg.push('Tommy lock'); if (w.has('Hova Da God') && w.has('Nino Brown')) sg.push('Hova + Nino'); if (v.locks.has('P')) sg.push('Paulie lock'); /* Boss 12/25 8:19 AM: G's NBA spot is the 🦈 Shark badge now, NOT a flame (no counting it twice) */
      if (v.sport === 'NFL' && w.has('T') && w.has('P')) sg.push('Tommy + Paulie NFL'); if (v.sport === 'CBB' && w.has('Nino Brown') && w.has('P')) sg.push('Nino + Paulie CBB');
      // Boss 12/24 8:31 PM: 🦈 SHARK = G when he's in his 60%+ spot (NBA dog getting 5+ or NBA favorite). Its own badge on the team G is on; still a flame for Fire.
      if (v.gOk) add(v.date, v.sport, v.team, 'shark');
      // Boss 12/24 8:54 PM: the 60%+ flame stacks get their own crew icons on the game
      { const has = (x: string) => sg.includes(x);
        if (has('Tommy lock') && has('Hova + Nino')) add(v.date, v.sport, v.team, 'cklock');
        if (has('Tommy lock') && v.gOk) add(v.date, v.sport, v.team, 'ckshark');
        if (has('Hova + Nino') && has('Tommy + Paulie NFL')) add(v.date, v.sport, v.team, 'cknfl') }
      if (sg.length + (v.gOk ? 1 : 0) >= 2) addOld('2026-12-25', v.date, v.sport, v.team, 'fire'); /* old: G's shark spot and the crew-icon flames counted */
      const n = sg.length; if (!n) continue; const key = v.date + '|' + v.sport + '|' + nt(v.team); const r = ats.get(key) || proxy.get(key) || '';
      for (const g of sg) fsig.push({ date: v.date, sport: v.sport, name: v.team, sig: g, n, result: r, net: resNet(r) });
      // Boss 12/25 8:26 AM: "I don't want any flames that are already other icons" -> flames a combo icon already shows (Lock squad, Goal line crew) don't count toward Fire
      const shown = new Set<string>(); if (sg.includes('Tommy lock') && sg.includes('Hova + Nino')) { shown.add('Tommy lock'); shown.add('Hova + Nino') } if (sg.includes('Hova + Nino') && sg.includes('Tommy + Paulie NFL')) { shown.add('Hova + Nino'); shown.add('Tommy + Paulie NFL') }
      const fs = sg.filter((x) => !shown.has(x)); const nf = fs.length;
      if (nf >= 2 && v.date >= from) { add(v.date, v.sport, v.team, 'fire'); marks[marks.length - 1].n = nf; marks[marks.length - 1].sigs = fs } } } /* backtest 11/9-12/22: 1 flame 345-344 (coin flip), 2 flames 108-79 (57.8%), 3+ 10-7 */
  // Boss 12/15 9:12 AM: money bag on the SAME side as another (non-fade) badge = baby-blue bag 'bagb' (20-7, +$2,182, 74% through 12/14). Its own record.
  { const NOT = new Set(['bag', 'bagx', 'bagb', 'short', 'chips', 'three', 'gorilla', 'shark', 'cklock', 'ckshark', 'cknfl', 'hit', 'cop', 'zebra', 'rabbit', 'ninojail', 'tonyjail', 'pgood', 'pbad', 'tgood']); const sideK = (m: any) => m.date + '|' + m.sport + '|' + nt(m.name);
    const others = new Set(marks.filter(m => !NOT.has(m.k) && (m.k as any) !== 'wlionx').map(sideK)); for (const m of marks) if ((m.k as any) === 'bagx' && others.has(sideK(m))) { m.k = 'bagb'; addOld('2026-12-29', m.date, m.sport, m.name, 'bagb', { result: m.result, net: m.net, game: m.market === 'Total' ? m.matchup : undefined }) }
    for (const m of marks) if ((m.k as any) === 'bagx') addOld('2026-12-21', m.date, m.sport, m.name, 'bag', { result: m.result, net: m.net, game: m.market === 'Total' ? m.matchup : undefined }); /* old gold bag: any 60%+ crew, any bet, no other badge */
    for (let i = marks.length - 1; i >= 0; i--) if ((marks[i].k as any) === 'bagx') marks.splice(i, 1)
    // Boss 12/29 meeting: the baby-blue bag only on dogs getting 5+ from 12/29 (it won there: CBB 23-14, NBA 8-0; small NBA dogs under 5 went 1-4 over the holidays). History untouched.
    for (let i = marks.length - 1; i >= 0; i--) { const m: any = marks[i]; if (m.k !== 'bagb' || m.date < '2026-12-29') continue; const ln = lineFor(m.date, m.sport, m.name); if (m.date >= MTG && ln != null && ln >= 5) addOld(MTG, m.date, m.sport, m.name, 'bagb', { result: m.result || '', net: m.net }); /* dead 1/1, still counting */ if (m.date >= MTG || ln == null || ln < 5) marks.splice(i, 1) } }
  // Boss 12/21 6:16 AM: BLACK LION = white lion + Nino on the same team (spread). 34-14 (71%) over the 6 weeks to 12/20. Replaces the white lion on that game.
  { const nn = (x: any) => String(x || '').toLowerCase().replace(/[^a-z]/g, ''); const nino = new Set<string>();
    for (const p of all) { if (p.analyst !== 'Nino Brown' || p.market !== 'Spread' || p.result === 'Void' || /^pass/i.test(p.status || '')) continue;
      nino.add(p.date + '|' + nn(String(p.pick).replace(/\s*([+-]\d+(\.\d+)?|PK)\s*$/i, ''))) }
    for (let i = olds.length - 1; i >= 0; i--) if (olds[i].k === 'wlion' && nino.has(olds[i].date + '|' + nn(olds[i].name))) olds.splice(i, 1); // those are Black lions, their own badge
    for (const m of marks) if ((m.k === 'wlion' && m.date < MTG || (m.k as any) === 'wlionx') && nino.has(m.date + '|' + nn(m.name))) (m as any).k = 'blion';
    const bl = new Set(marks.filter(m => m.k === 'blion' && m.date >= MTG).map(m => m.date + '|' + nn(m.name))); // the black lion still replaces the white one on the same team
    for (let i = marks.length - 1; i >= 0; i--) { const m: any = marks[i]; if (m.k === 'wlionx' || (m.k === 'wlion' && m.date >= MTG && bl.has(m.date + '|' + nn(m.name)))) marks.splice(i, 1) } }
  // stats: each badge + every combination that has actually happened on the same team/total on the same day
  const PRI = ['short', 'three', 'chips', 'gorilla', 'cklock', 'ckshark', 'cknfl', 'fire', 'shark', 'pgood', 'tgood', 'blion', 'bagb', 'bag', 'tsum', 'tmaac', 'tmhf', 'tbrr', 'tbhd', 'tsecf', 'tacc', 'tsecm', 'talab', 'ttex', 'tsec79', 'tbhd10', 'till', 'tbeu', 'tisu', 'thou', 'twvu', 'txav', 'tcol', 'tb12f', 'tb12d', 'tbet', 'toks', 'tsjr', 'target', 'tpaul', 'tfade', 'cop', 'lion', 'wlion', 'zebra', 'eleph', 'hog', 'trap', 'bone', 'steak', 'rabbit', 'pbad', 'ninojail', 'tonyjail', 'shep', 'whistle', 'icepick', 'alt', 'maac', 'bso', 'bigdog', 'spaniel'];
  const stats: Record<string, { w: number; l: number; p: number; net: number; n: number }> = {};
  const bump = (k: string, r: string, net: number) => { const t = stats[k] || (stats[k] = { w: 0, l: 0, p: 0, net: 0, n: 0 }); t.n++; if (r === 'W') t.w++; else if (r === 'L') t.l++; else if (r === 'Push') t.p++; t.net += r ? net : 0 };
  { const seenJ = new Set<string>(); for (const [d, t] of ninoJail) { const k = d + '|' + nt(t); if (seenJ.has(k)) continue; seenJ.add(k); add(d, 'NBA', t, 'ninojail') } for (const [d, t] of tonyJail) { const k = 'T|' + d + '|' + nt(t); if (seenJ.has(k)) continue; seenJ.add(k); add(d, 'CBB', t, 'tonyjail') } }
  // Boss 12/24 6:59 AM: the Tiger is a FADE now (11-19 since 12/14 riding it). Same spots, the tiger sits ON that team with a FADE tag -> bet the other side. Grades flip.
  for (const m of marks) if (m.k === 'rabbit' || m.k === 'ninojail' || m.k === 'tonyjail') { const r = m.result === 'W' ? 'L' : m.result === 'L' ? 'W' : m.result; m.result = r; m.net = resNet(r || '') }
  // Boss 12/29 meeting: when Tommy's Dogs and the Tony jail fade land on the SAME team, the fade wins ("obviously the one that's winning": jail 25-12 vs Tommy's Dogs college 14-24 over 2 weeks). From 12/29 that Tommy's Dogs mark is dropped; history untouched.
  for (const m of marks as any[]) if (m.k === 'shep') addOld('2026-12-29', m.date, m.sport, m.name, 'shep', { result: m.result, net: m.net, bet: m.bet, odds: m.odds });
  { const tj = new Set(marks.filter((m: any) => m.k === 'tonyjail').map((m: any) => m.date + '|' + m.sport + '|' + nt(m.name)));
    for (let i = marks.length - 1; i >= 0; i--) { const m: any = marks[i]; if (m.k === 'shep' && m.date >= '2026-12-29' && tj.has(m.date + '|' + m.sport + '|' + nt(m.name))) marks.splice(i, 1) } }
  // Boss 12/29 meeting: Shark vs Tommy's Dogs on OPPOSITE sides of an NBA game -> the Shark wins, Tommy's Dogs comes off ("keep the dog away"). From 12/29; history untouched.
  { const opp = new Map<string, string>(); for (const r of atsRows) { if (r[1] !== 'NBA') continue; opp.set(r[0] + '|' + nt(r[2]), nt(r[3])); opp.set(r[0] + '|' + nt(r[3]), nt(r[2])) }
    // Hova 12/31: atsRows only has FINAL games, so before tip both badges showed. The crew's matchups fill in games that have not been played.
    for (const p of all as any[]) { if (p.sport !== 'NBA' || !p.date || p.date < '2026-12-29') continue; const t = String(p.matchup || '').split(' at '); if (t.length !== 2) continue; const a = nt(t[0].trim()), h = nt(t[1].trim()); if (!opp.has(p.date + '|' + a)) opp.set(p.date + '|' + a, h); if (!opp.has(p.date + '|' + h)) opp.set(p.date + '|' + h, a) }
    const sh = new Set(marks.filter((m: any) => m.k === 'shark' && m.sport === 'NBA').map((m: any) => m.date + '|' + nt(m.name)));
    for (let i = marks.length - 1; i >= 0; i--) { const m: any = marks[i]; if (m.k !== 'shep' || m.sport !== 'NBA' || m.date < '2026-12-29') continue; const o = opp.get(m.date + '|' + nt(m.name)); if (o && sh.has(m.date + '|' + o) && !tLocks.has(m.date + '|NBA|' + nt(m.name))) /* Boss 12/29: unless Tommy actually LOCKED that dog */ marks.splice(i, 1) } }
  // Boss 12/29 meeting: Pumba only counts alone or with ONE other badge; 2+ other badges on the team and it comes off (with 2 others it went 1-5 over 2 weeks; alone 15-11, +1 other 31-25 long run). From 12/29; history untouched.
  { const kinds = new Map<string, Set<string>>(); for (const m of marks as any[]) { const k = m.date + '|' + m.sport + '|' + nt(m.name); (kinds.get(k) || kinds.set(k, new Set()).get(k)!).add(m.k) }
    for (let i = marks.length - 1; i >= 0; i--) { const m: any = marks[i]; if (m.k !== 'hog' || m.date < '2026-12-29') continue; const ks = kinds.get(m.date + '|' + m.sport + '|' + nt(m.name)); if (ks && ks.size - 1 >= 2) marks.splice(i, 1) } }
  const seen = new Set<string>(); const byTeam = new Map<string, any[]>(); const final: any[] = [];
  for (const m of marks) { const id = m.date + '|' + m.sport + '|' + nt(m.name) + '|' + m.k; if (seen.has(id)) continue; seen.add(id); final.push(m); bump(m.k, m.result, m.net); const tk = m.date + '|' + m.sport + '|' + nt(m.name); const a = byTeam.get(tk) || []; a.push(m); byTeam.set(tk, a) }
  for (const ms of byTeam.values()) { const ks = [...new Set(ms.map(m => m.k))]; if (ks.length < 2) continue; ks.sort((a, b) => PRI.indexOf(a) - PRI.indexOf(b)); const lead = ms.find(m => m.k === ks.find(k => ms.some(x => x.k === k && x.result))) || ms[0]; bump(ks.join('+'), lead.result, lead.net) }
  // Boss 12/14 9:33 AM 🐻 BIG TONY'S CARD: white lions, warthogs, tigers, and 🎯 targets whose tracked money is positive.
  // Pregame games only, spreads/totals, -110 at $200. Both sides of one game badged = no play. First price logged is his price.
  (window as any).__ck?.push(['bA10', Math.round(performance.now() - T0)]);
  try { const td = today(); const TGT = ['tsum', 'tmaac', 'tmhf', 'tbrr', 'tbhd', 'tsecf', 'tacc', 'tsecm', 'talab', 'ttex', 'tsec79', 'tbhd10', 'till', 'tbeu', 'tisu', 'thou', 'twvu', 'txav', 'tcol', 'tb12f', 'tb12d', 'tbet', 'toks', 'tsjr', 'target', 'tfade'];
    // Boss 12/15 11:37 AM: "the badges that have made the most money the last 14 days are the badges or lists that tony follows."
    // Ride the wave: every badge/list is ranked by its money over the last 14 finished days (units, 1u = one $200 bet). In the green = Tony follows it,
    // biggest earner first (locks, then high, then coin). In the red = off his card. Fills (Kitchen, King of the Jungle, splits) only take empty seats.
    void TGT; const F14 = offset(td, -14); const u14: Record<string, number> = {};
    for (const m of final) if (m.result && m.date >= F14 && m.date < td) u14[m.k] = (u14[m.k] || 0) + (Number(m.net) || 0) / BADGE_RISK;
    (window as any).__tonyRank = Object.entries(u14).sort((a, b) => b[1] - a[1]);
    const FADE = new Set(['zebra', 'cop', 'rabbit', 'ninojail', 'tonyjail', 'pbad']); const DISPLAY = new Set(['alt', 'bso', 'toks']);
    // Boss 12/15 10:15 PM: Tony's order is SET: Pumba (warthog) -> White Lion -> Short List -> Stacking Chips -> Blue Flame -> German Shepherd,
    // and if that still doesn't fill the card, the Hit List (10:16 PM). Those always feed him in that order; anything else only while it's green the last 14 days, after them, by its money.
    const ORDER = ['hog', 'blion', 'wlion', 'short', 'chips', 'tpaul', 'shep', 'hit'];
    // Boss 12/21 6:34 AM: NO set order anymore. The TOP MONEY MAKERS (last 14 finished days) build Tony's card: biggest earner first; a badge in the red stays off. (Fades: zebra/trap/cop bet the other side.)
    void ORDER; const score = (k: string) => (u14[k] || 0);
    // Boss 12/22 5:35 AM: "I don't want you fucking up Big Tony with your short list" -> never the Short List or Stacking Chips.
    // 5:36 AM: the Hit List CAN feed Tony, like any badge, while it's making money (last 14 days).
    const LISTS = new Set(['short', 'chips', 'three']);
    const ok = (k: string) => !DISPLAY.has(k) && !LISTS.has(k) && (u14[k] || 0) > 0;
    const NAME: Record<string, string> = { blion: 'black lion', wlion: 'white lion', hog: 'warthog', steak: 'tiger', shep: 'shepherd', whistle: 'ref crew', short: 'Short List', chips: 'Stacking Chips', three: '3 for the money', hit: 'Hit List', tpaul: 'Paulie sweet spot', pgood: 'Good Paulie', pbad: 'Bad Paulie fade', tgood: 'Good Tommy', bag: 'money bag', bagb: 'money bag + badge', zebra: 'zebra fade', trap: 'trap fade', cop: 'police car fade', bone: 'dog bone', lion: 'gold lion', maac: 'MAAC', eleph: 'elephant', icepick: 'ice pick' };
    // Boss 12/21 6:55 AM: POISON COMBO = Pumba (warthog) + white lion on the same team (9-13 over 6 weeks, each alone makes money) -> that game stays OFF Tony's card.
    const poison = new Set<string>(); { const hogS = new Set(final.filter((x: any) => x.k === 'hog' && x.date === td).map((x: any) => x.sport + '|' + nt(x.name)));
      for (const x of final) if (x.k === 'wlion' && x.date === td && hogS.has(x.sport + '|' + nt(x.name))) poison.add(x.sport + '|' + nt(x.name)) }
    const plays = new Map<string, any>();
    for (const m of final) { if (m.date !== td || !ok(m.k) || poison.has(m.sport + '|' + nt(m.name))) continue;
      let g: any, market = 'Spread', sel = '';
      let odds: number | undefined;
      if (m.k === 'shep' && m.sport === 'NBA' || m.k === 'pgood' && m.bet === 'ML') { g = tonyGames.find(x => x.sport === m.sport && (nt(x.home) === nt(m.name) || nt(x.away) === nt(m.name))); if (!g) continue; market = 'ML'; sel = (nt(g.home) === nt(m.name) ? g.home : g.away) + ' ML'; odds = m.odds }
      else if (/^(Over|Under) /.test(m.name)) { if (!m.game) continue; g = tonyGames.find(x => x.sport === m.sport && x.away + ' at ' + x.home === m.game); if (!g || g.tot == null) continue; market = 'Total'; sel = m.name.split(' ')[0] + ' ' + g.tot }
      else { g = tonyGames.find(x => x.sport === m.sport && (nt(x.home) === nt(m.name) || nt(x.away) === nt(m.name))); if (!g || g.sp == null) continue; const home = (nt(g.home) === nt(m.name)) !== FADE.has(m.k); const ln = home ? g.sp : -g.sp; sel = (home ? g.home : g.away) + ' ' + (ln > 0 ? '+' : '') + ln }
      if (!g.pre) continue;
      const key = m.sport + '|' + g.away + ' at ' + g.home + '|' + market; const why = (NAME[m.k] || ('target ' + m.k)) + ' (' + ((u14[m.k] || 0) >= 0 ? '+' : '') + (u14[m.k] || 0).toFixed(1) + 'u last 14)';
      // Boss 12/15: badges on BOTH sides of one game -> the side whose badge made more money the last 14 days wins (no more "no play")
      const rk = score(m.k); const fresh = { sport: m.sport, matchup: g.away + ' at ' + g.home, market, selection: sel, kinds: [m.k], why: [why], best: rk, ...(odds != null ? { odds } : {}) };
      const cur = plays.get(key); if (!cur) plays.set(key, fresh);
      else if (cur.selection === sel) { if (!cur.kinds.includes(m.k)) { cur.kinds.push(m.k); cur.why.push(why); cur.best = Math.max(cur.best, rk) } }
      else if (rk > cur.best) plays.set(key, fresh) }
    // Boss 12/15 9:12 AM: money bag on the same side as another badge = BABY BLUE bag (20-7, +$2,182, 74%) -> Tony's play moves up a tier (lcn.tony_lion_locks).
    for (const m of final) { if (m.k !== 'bagb' || m.date !== td) continue; const tot = /^(Over|Under) /.test(m.name);
      for (const p of plays.values()) { const hit = tot ? p.market === 'Total' && p.matchup === m.matchup && p.selection.startsWith(m.name.split(' ')[0]) : p.market === 'Spread' && nt(p.selection.replace(/\s*[+-]?\d+(\.\d+)?\s*$/, '')) === nt(m.name);
        if (hit && !p.kinds.includes('bagb')) { p.kinds.push('bagb'); p.why.push('money bag') } } }
    const out = [...plays.values()].map(({ best, ...p }: any) => ({ ...p, why: p.why.join(' + '), rank: Math.round(Math.max(...p.kinds.map((k: string) => score(k))) * 100) / 100 }));
    const sk = 'tony:' + td + ':' + out.map(p => p.matchup + p.market + p.kinds.join('+') + p.rank).sort().join(',');
    if (out.length && getPass() && (() => { try { return sessionStorage.getItem('tony-sent') !== sk } catch { return true } })()) {
      fetch(SB + '/rest/v1/rpc/lcn_tony', { method: 'POST', cache: 'no-store', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ pass: getPass(), d: td, plays: out }) })
        .then(r => r.ok && (() => { try { sessionStorage.setItem('tony-sent', sk) } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) } })()).catch(() => { }) } } catch (e: any) { ((window as any).__berr ||= []).push(String(e?.stack || e).slice(0, 300)) }
  // Boss 12/16 4:24 PM: every badge game carries its spread so the Get Money pop-ups show it at the end of the team (fade badges show the faded team's own line next to its FADE tag)
  for (const m of final) { if (m.ln == null && !/^(Over|Under) /.test(m.name)) { const ln = lineFor(m.date, m.sport, m.name); if (ln != null) m.ln = ln } }
  for (const m of final) { if (['shep', 'pgood', 'pbad', 'tgood'].includes(m.k) && m.mg != null) continue; const v = atsM.get(m.date + '|' + m.sport + '|' + nt(m.name)); if (v != null && !/^(Over|Under) /.test(m.name)) m.mg = ['zebra', 'cop', 'rabbit', 'ninojail', 'tonyjail', 'pbad'].includes(m.k) ? -v : v }
  ((window as any).__rt ||= []).push(['badgesAll', Math.round(T0 / 1000), Math.round(performance.now() - T0)]);
  for (const m of fsig) { if (m.ln == null) { const ln = lineFor(m.date, m.sport, m.name); if (ln != null) m.ln = ln } const v = atsM.get(m.date + '|' + m.sport + '|' + nt(m.name)); if (v != null) m.mg = v }
  for (const m of olds) if (m.ln == null && !/^(Over|Under) /.test(m.name)) { const ln = lineFor(m.date, m.sport, m.name); if (ln != null) m.ln = ln }
  return { marks: final, stats, fsig, old: olds };
}
