// Boss 12/7: a game's badges follow it everywhere it shows up in the app.
// Gold lion  = King of the Jungle Apex Predator play (the team to bet, road-side, not neutral)
// Steak      = Cooking in the Kitchen Oven team on the road (bet its first half)
// Ice pick   = Freezer team on the road, so the home team is the first-half play
// Dog bone   = Lions Den 'Worst Home' fade (Boss 12/8): the worst team at home gets fed to the road team. Bone on the road team.
// RULE (Boss 12/8): every badge sits next to the team you are supposed to BET, on every page, the badge's own page included.
// Badges are keyed by date + sport + team, so an old pick never borrows tonight's badge.
import { useEffect, useState } from 'react';
import { api } from './adapter.ts';

export type Badge = { k: 'lion' | 'steak' | 'icepick' | 'bone'; img: string; title: string };
const IMG = { lion: 'art/den-lion-gold.webp', steak: 'art/icon-steak.webp', icepick: 'art/icon-icepick.webp', bone: 'art/icon-bone.webp' };
const TITLE = { lion: 'Apex Predator (King of the Jungle)', steak: 'Cooking: Oven team on the road, bet its first half', icepick: 'Ice pick: Freezer team on the road, bet the home first half', bone: 'Dog bone: Lions Den worst team at home, bet the road team' };

export const normTeam = (s: string) => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');
type Map = Record<string, Badge[]>;            // `${date}|${sport}|${normTeam}` -> badges
let map: Map = {};
let names: Record<string, string[]> = {};      // `${date}|${sport}` -> display names with badges
let loaded = 0, loading: Promise<void> | null = null;
const subs = new Set<() => void>();

function add(date: string, sport: string, team: string, k: Badge['k']) {
  if (!date || !team) return;
  const key = date + '|' + sport + '|' + normTeam(team);
  const arr = map[key] || (map[key] = []);
  if (!arr.some(b => b.k === k)) arr.push({ k, img: IMG[k], title: TITLE[k] });
  const nk = date + '|' + sport; const ns = names[nk] || (names[nk] = []);
  if (!ns.includes(team)) ns.push(team);
}

async function load() {
  map = {}; names = {};
  // King of the Jungle: Predator on the road -> bet the Predator; Prey at home -> bet the road team. Gold lion on the team we bet.
  try {
    const pp: any = await api('predprey');
    for (const day of pp?.days || []) for (const g of day.games || []) {
      if (g.neutral) continue;
      if (g.away_pp?.tag === 'Predator') add(day.date, g.sport, g.away, 'lion');
      if (g.home_pp?.tag === 'Prey') add(day.date, g.sport, g.away, 'lion');
    }
  } catch { }
  // Cooking in the Kitchen: steak = Oven team on the road we bet; ice pick = Freezer team on the road, we bet the home team.
  try {
    const kt: any = await api('kitchen');
    for (const day of kt?.days || []) for (const g of day.games || []) {
      if (g.neutral || !g.side) continue;
      if (g.away_tag === 'oven' && g.side === 'away' && g.play === g.away) add(day.date, g.sport, g.away, 'steak');
      if (g.away_tag === 'freezer' && g.side === 'home' && g.play === g.home) add(day.date, g.sport, g.home, 'icepick');
    }
  } catch { }
  // Lions Den: worst team at home -> bone on the road team we bet.
  try {
    const m: any = await fetch('/api/sl-marks').then(r => r.json());
    for (const [d, rows] of Object.entries<any>(m?.den || {})) for (const r of rows || []) if (r[1] === 'Worst Home' && r[3]) add(d, r[0], r[3], 'bone');
  } catch { }
  loaded = Date.now();
  for (const k of Object.keys(names)) names[k].sort((a, b) => b.length - a.length);
  subs.forEach(f => f());
}
function ensure() {
  if (!loading || Date.now() - loaded > 5 * 60e3) { loading = load(); }
}
export function useBadgeMap() {
  const [, set] = useState(0);
  useEffect(() => { ensure(); const f = () => set(x => x + 1); subs.add(f); const t = setInterval(() => { loading = load() }, 5 * 60e3); return () => { subs.delete(f); clearInterval(t) } }, []);
  return { map, names };
}
/** Badges for one team on one date (sport optional). */
export function badgesFor(date: string | undefined, sport: string | undefined, team: string): Badge[] {
  if (!date) return [];
  if (sport) return map[date + '|' + sport + '|' + normTeam(team)] || [];
  for (const s of ['CBB', 'NBA', 'CFB', 'NFL']) { const b = map[date + '|' + s + '|' + normTeam(team)]; if (b) return b }
  return [];
}
/** Display names that carry a badge on this date (longest first, for text matching). */
export function badgeNames(date: string | undefined, sport?: string): string[] {
  if (!date) return [];
  if (sport) return names[date + '|' + sport] || [];
  return ['CBB', 'NBA', 'CFB', 'NFL'].flatMap(s => names[date + '|' + s] || []);
}
