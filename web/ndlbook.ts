// The numbers behind the new Numbers Don't Lie (Boss 12/17 6:13 AM: "more concise and to the point"). One pass over the book, everything the page needs.
// Money = the stake and price on each analyst's own card. Two or three together count a game once, at the first one's price. Boss's line is his real tickets.
export const CREW6 = ['Hova Da God', 'Nino Brown', "G' Money", 'Tommy Sharp', 'Uncle Paulie', 'Big Tony'];
export const LANES = ['Favorites', 'Dogs', 'Overs', 'Unders', 'ML favorites', 'ML dogs'];
export type Rec = { w: number; l: number; p: number; net: number };
export type Spot = { names: string[]; sport: string; lane: string; now: Rec; all: Rec };
export type Play = { sport: string; lane: string; names: string[]; pick: string; market: string; matchup: string; odds: number | null; result: string; date: string };
export type Book = { range: string; from: string; min: number; cells: { who: string; sport: string; lane: string; now: Rec; all: Rec }[]; agree: { sport: string; n: number; now: Rec }[]; spots: Spot[]; boss: { sport: string; now: Rec }[]; tonight: Play[]; date: string; first: string };
const zero = (): Rec => ({ w: 0, l: 0, p: 0, net: 0 });
const add = (r: Rec, x: any) => { if (x.result === 'W') r.w++; else if (x.result === 'L') r.l++; else r.p++; r.net += x.net || 0 };
export const laneOf = (p: any): string | null => {
  const s = String(p.pick || '').replace(/−/g, '-');
  if (p.market === 'Total') return /^o/i.test(s) ? 'Overs' : /^u/i.test(s) ? 'Unders' : null;
  if (p.market === 'ML') return p.odds ? (Number(p.odds) > 0 ? 'ML dogs' : 'ML favorites') : null;
  if (p.market === 'Spread') { const m = s.match(/([+-]\d+(?:\.\d+)?)\s*$/); return m && Number(m[1]) ? (Number(m[1]) < 0 ? 'Favorites' : 'Dogs') : null }
  return null;
};
const sideOf = (p: any) => p.market === 'Total' ? String(p.pick).trim()[0].toLowerCase() : String(p.pick).replace(/\s*([+\-−]\d+(\.\d+)?|ML|PK)\s*$/i, '').toLowerCase().trim();
const gameKey = (p: any) => p.date + '|' + p.sport + '|' + String(p.matchup).toLowerCase() + '|' + p.market + '|' + sideOf(p);
export function ndlBook(picks: any[], today: string, range: string): Book {
  const back = (d: string, n: number) => new Date(Date.parse(d + 'T12:00:00Z') - n * 864e5).toISOString().slice(0, 10);
  const from = range === 'all' ? '0000' : back(today, Number(range) - 1), min = range === '7' ? 8 : range === '30' ? 15 : 25;
  const cells = new Map<string, any>(), boss = new Map<string, Rec>(), games = new Map<string, { p: any; names: string[]; by: Record<string, any> }>(), tonight = new Map<string, Play>(); let first = today;
  for (const p of picks) {
    if (p.date > today || /^(void|pass)/i.test(p.status) || p.result === 'Void') continue;
    const done = p.result === 'W' || p.result === 'L' || p.result === 'Push';
    if (p.analyst === 'Johnny Biz') { if (done && p.date >= from) { const r = boss.get(p.sport) || zero(); boss.set(p.sport, r); add(r, p) } continue }
    if (!CREW6.includes(p.analyst)) continue; if (!['Spread', 'Total', 'ML'].includes(p.market)) continue;
    // pick'ems and old moneylines with no price saved: they count in the records, just not in a bet type
    const lane = laneOf(p) || 'Other';
    const k = gameKey(p);
    if (p.date === today) { const t = tonight.get(k) || { sport: p.sport, lane, names: [], pick: p.pick, market: p.market, matchup: p.matchup, odds: p.odds, result: p.result, date: p.date }; if (!t.names.includes(p.analyst)) t.names.push(p.analyst); tonight.set(k, t) }
    if (!done) continue; if (p.date < first) first = p.date;
    const c = p.analyst + '|' + p.sport + '|' + lane, r = cells.get(c) || { who: p.analyst, sport: p.sport, lane, now: zero(), all: zero() }; cells.set(c, r); add(r.all, p); if (p.date >= from) add(r.now, p);
    const g = games.get(k); if (!g) games.set(k, { p, names: [p.analyst], by: { [p.analyst]: p } }); else if (!g.by[p.analyst]) { g.names.push(p.analyst); g.by[p.analyst] = p }
  }
  const agree = new Map<string, any>(), combo = new Map<string, Spot>();
  for (const { p, names, by } of games.values()) {
    const on = p.date >= from, lane = laneOf(p) || 'Other';
    if (on) { const n = Math.min(names.length, 5), k = p.sport + n, a = agree.get(k) || { sport: p.sport, n, now: zero() }; agree.set(k, a); add(a.now, p) }
    if (lane === 'Other') continue; const ns = names.sort(); for (let m = 1; m < 1 << ns.length; m++) { const s = ns.filter((_, i) => m & 1 << i); if (s.length > 3 || s.length < 2) continue; const k = s.join('+') + '|' + p.sport + '|' + lane, c = combo.get(k) || { names: s, sport: p.sport, lane, now: zero(), all: zero() }; combo.set(k, c); add(c.all, by[s[0]]); if (on) add(c.now, by[s[0]]) }
  }
  // one analyst = the same numbers as the rest of the page
  for (const c of cells.values()) combo.set(c.who + '|' + c.sport + '|' + c.lane, { names: [c.who], sport: c.sport, lane: c.lane, now: c.now, all: c.all });
  // "Ride the wave": hot in this window AND money over the long haul. Leave it alone = cold now AND losing over the long haul.
  const spots = [...combo.values()].filter(s => s.lane !== 'Other' && s.now.w + s.now.l >= min && s.now.net * s.all.net > 0);
  return { range, from: range === 'all' ? first : from, min, cells: [...cells.values()].filter(c => c.now.w + c.now.l + c.now.p), agree: [...agree.values()], spots, boss: [...boss].map(([sport, now]) => ({ sport, now })), tonight: [...tonight.values()], date: today, first };
}
/** Best (or worst) spot for each sport + bet type, biggest money first. */
export function topSpots(spots: Spot[], good: boolean, sport: string): Spot[] {
  const by = new Map<string, Spot>(); for (const s of spots) { if (sport !== 'All' && s.sport !== sport || (s.now.net > 0) !== good) continue; const k = s.sport + s.lane, o = by.get(k); if (!o || (good ? s.now.net > o.now.net : s.now.net < o.now.net)) by.set(k, s) }
  return [...by.values()].sort((a, b) => good ? b.now.net - a.now.net : a.now.net - b.now.net);
}

// ===== Green and red flags on every bet (Boss 12/17 6:29 AM) =====
// Two or more analysts on the same side. If any group of them is 61%+ together on that sport + bet type (20+ games, and up money) = green flag.
// If a group loses 61%+ together (and is down money) = red flag. The money check is there because a group can win 61% of −250 moneylines and still go broke.
// Records only use games BEFORE that day, so an old night never gets graded with hindsight.
// Boss 1/1/2027 8:09 AM: "kill the green flag, keep the red flag." From 1/1 green never shows on a game; it keeps counting in the background (since = from the day it died).
export const FLAG_RATE = .61, FLAG_MIN = 20, GREEN_DEAD = '2027-01-01';
export type Flag = { good: boolean; names: string[]; w: number; l: number; net: number };
export type FlagBook = { flags: Record<string, Flag>; rec: { good: boolean; all: Rec; last14: Rec; since: Rec }[]; red: { date: string; sport: string; market: string; pick: string; matchup: string; result: string; names: string[]; w: number; l: number }[] };
export const flagKey = (sport: string, matchup: string, market: string, side: string) => [sport, String(matchup).toLowerCase(), market, market === 'Total' ? side.trim()[0]?.toLowerCase() : side.toLowerCase().trim()].join('|');
export function flagBook(picks: any[], date: string): FlagBook {
  const games = new Map<string, { date: string; sport: string; lane: string; key: string; by: Record<string, any> }>();
  for (const p of picks) { if (p.date > date || !CREW6.includes(p.analyst) || /^(void|pass)/i.test(p.status) || p.result === 'Void') continue; const lane = laneOf(p); if (!lane) continue; const k = gameKey(p), g = games.get(k) || { date: p.date, sport: p.sport, lane, key: flagKey(p.sport, p.matchup, p.market, sideOf(p)), by: {} }; games.set(k, g); g.by[p.analyst] ||= p }
  const days = new Map<string, any[]>(); for (const g of games.values()) if (Object.keys(g.by).length > 1) (days.get(g.date) || days.set(g.date, []).get(g.date)!).push(g);
  const red: FlagBook['red'] = [], st = new Map<string, Rec>(), flags: Record<string, Flag> = {}, rec = [true, false].map(good => ({ good, all: zero(), last14: zero(), since: zero() })), from = new Date(Date.parse(date + 'T12:00:00Z') - 14 * 864e5).toISOString().slice(0, 10);
  const groups = (g: any) => { const ns = Object.keys(g.by).sort(), o: string[][] = []; for (let m = 1; m < 1 << ns.length; m++) { const s = ns.filter((_, i) => m & 1 << i); if (s.length > 1) o.push(s) } return o };
  for (const d of [...days.keys()].sort()) {
    for (const g of days.get(d)!) { const hit: Flag[] = [];
      for (const s of groups(g)) { const r = st.get(s.join('+') + '|' + g.sport + '|' + g.lane); if (!r || r.w + r.l < FLAG_MIN) continue; const x = r.w / (r.w + r.l); if (x >= FLAG_RATE && r.net > 0 || x <= 1 - FLAG_RATE && r.net < 0) hit.push({ good: x > .5, names: s, w: r.w, l: r.l, net: r.net }) }
      if (!hit.length || hit.some(h => h.good) && hit.some(h => !h.good)) continue; // one group good, another bad = no flag
      const f = hit.sort((a, b) => b.w + b.l - a.w - a.l)[0]; if (d === date && !(f.good && d >= GREEN_DEAD)) flags[g.key] = f;
      const p: any = Object.values(g.by)[0];
      // Boss 1/1 8:12 AM: tap the red flag in the Key -> its games (last 14 days + tonight)
      if (!f.good && d >= from) red.push({ date: d, sport: p.sport, market: p.market, pick: p.pick, matchup: p.matchup, result: p.result || '', names: f.names, w: f.w, l: f.l });
      if (d < date && /^(W|L|Push)$/.test(p.result)) { const r = rec[f.good ? 0 : 1]; add(r.all, p); if (d >= from) add(r.last14, p); if (d >= GREEN_DEAD) add(r.since, p) } }
    for (const g of days.get(d)!) for (const s of groups(g)) { const p = g.by[s[0]]; if (!/^(W|L|Push)$/.test(p.result)) continue; const k = s.join('+') + '|' + g.sport + '|' + g.lane, r = st.get(k) || zero(); st.set(k, r); add(r, p) }
  }
  return { flags, rec, red };
}
