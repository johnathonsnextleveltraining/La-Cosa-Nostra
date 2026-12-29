// Boss 12/14 3:49 PM (G' Money audit): flag when two of our lists are on OPPOSITE sides of the same game.
// King of the Jungle vs The Short List vs Stacking Chips. Same game = same date + sport + ESPN event id.
import { useEffect, useState } from 'react';
import { api } from './adapter.ts';

export type Side = { list: string; team: string; pass?: boolean };
type Sides = Record<string, Side[]>; // key: date|SPORT:eid

const teamOf = (pick: string) => /\b(over|under)\b/i.test(pick) ? '' : String(pick || '').replace(/\s+ML$/i, '').replace(/\s+[+-]?\d+(?:\.\d+)?\s*$/, '').replace(/\s+PK$/i, '').trim();
const norm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const k = (date: string, sport: string, eid: any) => date + '|' + sport + ':' + eid;

let cache: Promise<Sides> | null = null, at = 0;
function load(): Promise<Sides> {
  if (cache && Date.now() - at < 120000) return cache;
  at = Date.now();
  cache = (async () => {
    const out: Sides = {};
    const push = (key: string, s: Side) => { if (s.team) (out[key] ||= []).push(s) };
    const [sl, ch, pp] = await Promise.all([api('shortlists').catch(() => []), api('chips').catch(() => []), api('predprey').catch(() => null)]);
    for (const [rows, list] of [[sl, 'The Short List'], [ch, '3 for the money']] as [any, string][])
      for (const d of Array.isArray(rows) ? rows : []) for (const x of d.plays || []) if (x.eid) push(k(d.date, x.sport, x.eid), { list, team: teamOf(x.pick) });
    for (const d of pp?.days || []) for (const g of d.games || []) if (g.eid && g.play) push(k(d.date, g.sport, g.eid), { list: 'King of the Jungle', team: g.play, pass: g.grade === 'PASS' });
    return out;
  })();
  return cache;
}

export function useConflicts(revision?: any) {
  const [sides, setSides] = useState<Sides>({});
  useEffect(() => { let live = true; cache = null; load().then(s => live && setSides(s)).catch(() => { }); return () => { live = false } }, [revision]);
  // Lists on the OTHER side of this game from `team`
  const other = (date: string, sport: string, eid: any, team: string, mine: string): Side[] => {
    if (!eid || !team) return [];
    const t = norm(team);
    return (sides[k(date, sport, eid)] || []).filter(s => s.list !== mine && norm(s.team) !== t)
      .filter((s, i, a) => a.findIndex(z => z.list === s.list) === i);
  };
  // G audit 12/14: does `list` also have this exact side? (Stacking Chips may share max 2 games with The Short List)
  const same = (date: string, sport: string, eid: any, team: string, list: string) => !!eid && !!team && (sides[k(date, sport, eid)] || []).some(s => s.list === list && norm(s.team) === norm(team));
  return Object.assign(other, { same });
}

export const shortTeam = (t: string) => String(t || '').split(' ').slice(0, -1).join(' ') || t;
