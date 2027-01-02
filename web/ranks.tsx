// Boss 11/19: Top 25 college teams show their rank in bright yellow next to the name, everywhere.
// Ranks come from ESPN's AP poll (college hoops + college football), refreshed hourly, cached on the device.
import { useEffect, useState, Fragment } from 'react';
const gbOne = (b: any) => b.img ? <img key={b.k} className={'gb gb-' + b.k + (b.hot ? ' gb-hot' : '')} src={b.img} alt={b.title} title={b.title} /> : <span key={b.k} className={'gb gb-emoji gb-' + b.k + (b.hot ? ' gb-hot' : '')} role="img" aria-label={b.title} title={b.title}>{b.emoji}</span>;
import { useBadgeMap, badgesFor, badgeNames, tommyLeak, groupBadges } from './badges.ts';

type Ranked = { name: string; rank: number; sport: 'CBB' | 'CFB' };
const URLS: Record<string, string> = {
  CBB: 'https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/rankings',
  CFB: 'https://site.api.espn.com/apis/site/v2/sports/football/college-football/rankings',
};
const KEY = 'lcn-ranks';
let list: Ranked[] = (() => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && Date.now() - v.at < 6 * 3600e3 ? v.list : [] } catch { return [] } })();
let loading: Promise<void> | null = null;
const subs = new Set<() => void>();
async function load() {
  const out: Ranked[] = [];
  for (const [sport, url] of Object.entries(URLS)) {
    try {
      const j = await (await fetch(url)).json();
      const poll = (j.rankings || []).find((r: any) => /AP/i.test(r.name || r.shortName || '')) || (j.rankings || [])[0];
      for (const r of poll?.ranks || []) { const t = r.team || {}; const name = [t.location, t.name].filter(Boolean).join(' ') || t.displayName; if (name && r.current <= 25) out.push({ name, rank: r.current, sport: sport as any }) }
    } catch { }
  }
  if (out.length) { list = out.sort((a, b) => b.name.length - a.name.length); try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), list })) } catch { } subs.forEach(f => f()) }
}
function ensure() { if (!loading) { loading = load(); setInterval(() => { load() }, 3600e3) } }
export function useRanks() { const [, set] = useState(0); useEffect(() => { ensure(); const f = () => set(x => x + 1); subs.add(f); return () => { subs.delete(f) } }, []); return list }

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Text with "#7" in bright yellow in front of every Top 25 college team name it contains,
 *  plus (Boss 12/7) that game's badges (gold lion, steak, ice pick) right after the team name when the date is known.
 *  d = the pick/game date (YYYY-MM-DD). No date = no badges, so old picks never borrow tonight's badge.
 *  no = badge kinds to leave off (the page that owns the badge already draws it). */
export function R({ t, s, d, no }: { t: any; s?: string; d?: string; no?: string[] }) {
  const ranks = useRanks(); useBadgeMap(); const text = String(t ?? '');
  if (!text) return <>{text}</>;
  const pool = ranks.length && (!s || s === 'CBB' || s === 'CFB') ? ranks.filter(r => !s || r.sport === s) : [];
  const bnames = badgeNames(d, s).filter(n => badgesFor(d, s, n).some(b => !no?.includes(b.k)));
  const all = [...new Set([...pool.map(r => r.name), ...bnames])].sort((a, b) => b.length - a.length);
  if (!all.length) return <>{text}</>;
  const re = new RegExp('(' + all.map(esc).join('|') + ')(?![a-z])', 'gi');
  const parts = text.split(re);
  if (parts.length === 1) return <>{text}</>;
  return <>{parts.map((p, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{p}</Fragment>;
    const hit = pool.find(r => r.name.toLowerCase() === p.toLowerCase());
    const bs = badgesFor(d, s, p).filter(b => !no?.includes(b.k));
    const tl = bs.length ? tommyLeak(d, s, p) : '';
    return <Fragment key={i}>{hit && <span className="rk">#{hit.rank}</span>}{p}{groupBadges(bs).map(it => Array.isArray(it) ? <span key={it[0].combo} className="gb-combo" title="Gold combo: these two together hit 70%+, long run and last 14 days">{it.map(gbOne)}</span> : gbOne(it))}{tl && <svg className="gb gb-tflag" viewBox="0 0 16 16" role="img" aria-label={tl}><title>{tl}</title><rect x="2" y="1" width="1.6" height="14" rx=".8" fill="#cfd6de"/><path d="M3.6 1.6h9.6l-2.4 3.4 2.4 3.4H3.6z" fill="#2fbf5b"/></svg>}{bs.some(b => b.k === 'zebra' || b.k === 'cop' || b.k === 'rabbit' || b.k === 'pbad' || b.k === 'ninojail' || b.k === 'tonyjail') && <span className="gb-other">FADE</span>}</Fragment>;
  })}</>;
}
