// Boss 12/16 7:55 PM: "I need the badges updated every 2 minutes, same way that the scores do."
// One shared 2-minute pull of ESPN for last night + today. Badges, the Get Money boxes, King of the Jungle and the Kitchen all
// settle off these finals right away. Unofficial until the book has the real final (the book always wins when it has a result).
import { useEffect, useState } from 'react';
import { fetchGames, findGame, pickMargin, type Game } from './live.tsx';

export const EVERY = 120000;
const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(d);
const back = (d: string) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() - 1); return t.toISOString().slice(0, 10) };
let store: Record<string, Record<string, Game>> = {}, at = 0, busy: Promise<void> | null = null, timer: any = null;
const subs = new Set<() => void>();
export function pull(): Promise<void> {
  if (busy) return busy;
  return busy = (async () => {
    const t = ymd(new Date()), next: typeof store = {};
    await Promise.all([t, back(t)].map(async d => { const g = await fetchGames(d).catch(() => ({})); next[d] = Object.keys(g).length ? g : store[d] || {} }));
    store = next; at = Date.now(); subs.forEach(f => f());
  })().finally(() => { busy = null });
}
/** Runs f after every pull. One timer for the whole app; it rests while the app is in the background. */
export function onFinals(f: () => void) {
  subs.add(f);
  if (Date.now() - at > EVERY) pull();
  if (!timer) { timer = setInterval(() => { if (subs.size && document.visibilityState === 'visible') pull() }, EVERY); document.addEventListener('visibilitychange', () => { if (subs.size && document.visibilityState === 'visible' && Date.now() - at > 30000) pull() }) }
  return () => { subs.delete(f) };
}
export function useFinals() { const [n, set] = useState(0); useEffect(() => onFinals(() => set(x => x + 1)), []); return n }
const nt = (s: string) => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');
/** Finished game for a date: by matchup, or by one team's name. */
export function finalFor(date: string, sport: string, matchup?: string, team?: string): Game | null {
  const gs = store[date]; if (!gs) return null;
  let g = matchup ? findGame(gs, sport, matchup) as Game | null : null;
  if (!g && team) g = Object.entries(gs).find(([k, v]) => k.startsWith(sport + '|') && (nt(v.away) === nt(team) || nt(v.home) === nt(team)))?.[1] || null;
  return g && g.state === 'post' ? g : null;
}
/** Book finals + tonight's ESPN finals, in the book's shape. line(g) = the home team's spread for that game. */
export function withLive(finals: Record<string, any>, days: any[], line: (g: any) => number | null) {
  const out = { ...finals };
  for (const d of days) for (const g of d.games || []) { const k = g.sport + ':' + g.eid; if (out[k]?.hscore != null) continue;
    const f = finalFor(d.date, g.sport, g.away + ' at ' + g.home); if (!f) continue;
    const m = pickMargin(g.home + ' ML', 'ML', f); if (m == null) continue; // home margin, whichever way ESPN lists the game
    const l = line(g); out[k] = { sport: g.sport, eid: g.eid, ascore: 0, hscore: m, home_spread: l == null || isNaN(l) ? null : l, live: true } }
  return out;
}
