// Boss 12/15 10:45 AM: "I like the pop up for the games that each analyst and each icon has but I want to know who they're playing as well"
// <Opp> = the opponent line under a pick: "@ Duquesne Dukes" (we're on the road team) / "vs NC State Wolfpack" (home) / "UCSD @ St. Thomas" (totals).
import { R } from './ranks.tsx';
import { useGames } from './margin.tsx';
const nm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const team = (pick: string) => String(pick || '').replace(/\s+(ML|[+-]?\d+(\.\d+)?)(\s+[+-]\d{3,})?\s*$/i, '').replace(/\s+ML$/i, '').trim();
const same = (a: string, b: string) => { const x = nm(a), y = nm(b); return !!x && !!y && (x.startsWith(y) || y.startsWith(x)) };
export function oppOf(pick: string, matchup?: string): { opp: string; road: boolean } | null {
  if (!matchup || /^(over|under)\s/i.test(String(pick).trim())) return null;
  const [a, h] = String(matchup).split(/\s+at\s+/); if (!a || !h) return null;
  const t = team(pick);
  if (same(t, a)) return { opp: h, road: true };
  if (same(t, h)) return { opp: a, road: false };
  return null;
}
export function Opp({ pick, matchup, sport, date, className }: { pick: string; matchup?: string; sport: string; date: string; className?: string }) {
  const games = useGames(matchup ? '' : date);
  let mu = matchup;
  if (!mu && games) { const t = team(pick); const g = Object.entries(games).find(([k, v]) => k.startsWith(sport + '|') && (same(t, v.away) || same(t, v.home)))?.[1]; if (g) mu = g.away + ' at ' + g.home }
  if (!mu) return null;
  const o = oppOf(pick, mu);
  if (!o) { const [a, h] = mu.split(/\s+at\s+/); return <span className={'opp ' + (className || '')}><R t={a} s={sport} d={date} /> <em>@</em> <R t={h} s={sport} d={date} /></span> }
  return <span className={'opp ' + (className || '')}><em>{o.road ? '@' : 'vs'}</em> <R t={o.opp} s={sport} d={date} /></span>;
}
