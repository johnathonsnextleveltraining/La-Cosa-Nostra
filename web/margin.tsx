// Boss 12/14 12:00 PM: "any time I see a check or X I should know how much they won or lost by" -- every tab, every game.
// <Mg> drops the cover margin under a ✓ / ✕: spread = margin vs the number, total = distance from the total, ML = points won/lost by.
// Final scores come from ESPN once per date (shared cache; today/yesterday refresh every 3 minutes).
import { useEffect, useState } from 'react';
import { fetchGames, findGame, pickMargin, type Game } from './live.tsx';

const cache = new Map<string, { at: number; p: Promise<Record<string, Game>> }>();
const subs = new Set<() => void>();
const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(d);
function gamesFor(date: string): Promise<Record<string, Game>> {
  const recent = date >= ymd(new Date(Date.now() - 864e5));
  const c = cache.get(date);
  if (c && (!recent || Date.now() - c.at < 180e3)) return c.p;
  // G audit 12/14: a failed ESPN fetch is NOT cached (old dates were stuck empty forever) — next call retries
  const p = fetchGames(date).catch(() => { setTimeout(() => { if (cache.get(date)?.p === p) cache.delete(date) }, 15e3); return {} as Record<string, Game> });
  cache.set(date, { at: Date.now(), p });
  p.then(() => subs.forEach(f => f()));
  return p;
}
const done = new Map<string, Record<string, Game>>();
export function useGames(date: string) {
  const [, set] = useState(0);
  useEffect(() => { if (!date) return; let live = true; const f = () => live && set(x => x + 1); subs.add(f); gamesFor(date).then(g => { done.set(date, g); f() }); return () => { live = false; subs.delete(f) } }, [date]);
  return date ? done.get(date) : undefined;
}
export const fmtMargin = (m: number) => (m > 0 ? '+' : m < 0 ? '−' : '') + (Math.abs(m) % 1 ? Math.abs(m).toFixed(1) : String(Math.abs(m)));
export const mktOf = (pick: string, market?: string) => market && /^(Spread|Total|ML)$/.test(market) ? market : /^(over|under)\s/i.test(String(pick).trim()) ? 'Total' : /\sML$/i.test(String(pick).trim()) ? 'ML' : 'Spread';

/** Margin from a known number (badge games already carry it). */
export function MgN({ m, result }: { m?: number | null; result?: string }) {
  if (m == null || isNaN(Number(m)) || !/^(W|L|Push)$/i.test(result || '')) return null;
  return <small className={'mg ' + (m > 0 ? 'green' : m < 0 ? 'red' : '')}>{fmtMargin(Number(m))}</small>;
}
/** Margin for a pick: needs the pick text, the matchup ("Away at Home"), sport and slate date. */
export function Mg({ pick, market, sport, matchup, date, result }: { pick: string; market?: string; sport: string; matchup: string; date: string; result?: string }) {
  const ok = /^(W|L|Push)$/i.test(result || '');
  const games = useGames(ok ? date : '');
  if (!ok || !games || !matchup) return null;
  const p = String(pick || '').replace(/\s+[+-]\d{3,}\s*$/, '').trim();
  const mk = mktOf(p, market);
  const p2 = mk === 'Total' ? ((p.match(/\b(over|under)\s+[\d.]+/i) || [p])[0]) : p;
  const m = pickMargin(p2, mk, findGame(games, sport, matchup));
  return m == null ? null : <small className={'mg ' + (m > 0 ? 'green' : m < 0 ? 'red' : '')}>{fmtMargin(m)}</small>;
}
