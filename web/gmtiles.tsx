import { sportE } from './sportemoji.ts';
// Boss 11/29: Get Money tiles above the sports menu: Locks, Lions Den, Dog Pound, Shortlist.
// Boss 12/4: the tiles follow the Get Money date strip: one day, or the running 7 days.
import { Mg, MgN } from './margin.tsx';
import { useEffect, useState } from 'react';
import { api } from './adapter.ts';
import { usePredPreyRecord } from './predprey.tsx';
import { useKitchenRecord, KitchenAppliances } from './kitchen.tsx';
import { useBadgeMarks } from './badges.ts';
import { R } from './ranks.tsx';
import { useFinals } from './livefinals.ts';
import { liveGrade } from './shortlist.tsx';
import { Opp, Tip } from './opp.tsx';

const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString();
type Rec = { w: number; l: number; p: number; net: number | null; pending?: number };

// Boss 12/13 10:42 PM: tap the White Lion box -> its last 7 days of games
const nt2 = (t: string) => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function WlionGames({ marks, onClose, k = 'wlion', title = 'White Lion', note = 'The lion sits on the road team you bet.' }: { marks: any[]; onClose: () => void; k?: string; title?: string; note?: string }) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  const from = shift(today, -6);
  const [ats, setAts] = useState<any[] | null>(null);
  useEffect(() => { let live = true; api('ats_final', { from: shift(today, -8) }).then((r: any) => live && setAts(Array.isArray(r) ? r : [])).catch(() => live && setAts([])); return () => { live = false } }, []);
  const seen = new Set<string>();
  const rows = (marks || []).filter((m: any) => m.k === k && m.date >= from && m.date <= today).filter((m: any) => { const id = m.date + '|' + m.name; if (seen.has(id)) return false; seen.add(id); return true }).sort((a: any, b: any) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
  const t = { w: 0, l: 0, net: 0 }; for (const m of rows) { if (m.result === 'W') t.w++; else if (m.result === 'L') t.l++; t.net += Number(m.net) || 0 }
  const md = (d: string) => +d.slice(5, 7) + '/' + +d.slice(8, 10);
  const game = (m: any) => (ats || []).find((r: any[]) => r[0] === m.date && r[1] === m.sport && (nt2(r[2]) === nt2(m.name) || nt2(r[3]) === nt2(m.name)));
  return <div className="modal-backdrop" onClick={onClose}><div className="modal gk-modal" role="dialog" aria-label={title + " last 7 days"} onClick={e => e.stopPropagation()}>
    <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
    <span className="eyebrow">GET MONEY</span><h2>{title} · last 7 days</h2>
    <p className="gk-note"><b className={t.w > t.l ? 'green' : t.l > t.w ? 'red' : ''}>{t.w}-{t.l}</b> · {usd(t.net)} at $200 a play. {note}</p>
    {!rows.length ? <p className="gk-games-none">No {title.toLowerCase()} games the last 7 days.</p> : <div className="gk-games wl-games">{rows.map((m: any, i: number) => { const g: any = game(m); const away = g && nt2(g[2]) === nt2(m.name); const opp = g ? (away ? '@ ' + g[3] : 'vs ' + g[2]) : ''; const ln = g && g[6] != null && g[6] !== '' ? (away ? -Number(g[6]) : Number(g[6])) : (m.ln ?? null); const fin = g && g[4] != null ? (away ? g[4] + '-' + g[5] : g[5] + '-' + g[4]) : '';
      return <div key={i} className="gk-game wl-game"><span className="gk-gd">{md(m.date)}</span><span className="gk-gs">{sportE(m.sport)}<Tip pick={m.name} sport={m.sport} date={m.date} /></span><span className="gk-gt"><b>{m.name}{ln != null ? ' ' + (ln > 0 ? '+' : '') + ln : ''}</b>{opp ? <small> {opp}{fin ? ' · ' + fin : ''}</small> : null}</span><span className="mg-col"><span className={'gk-gr ' + (m.result === 'W' ? 'green' : m.result === 'L' ? 'red' : '')}>{m.result === 'W' ? '✓' : m.result === 'L' ? '✕' : m.result === 'Push' ? '∞' : '•'}</span><MgN m={m.mg} result={m.result} /></span><span className={'gk-gn ' + ((m.net || 0) > 0 ? 'green' : (m.net || 0) < 0 ? 'red' : '')}>{m.result ? usd(Number(m.net) || 0) : 'Pending'}</span></div> })}</div>}
  </div></div>;
}
// Boss 12/15 10:30 AM: "instead of going to the page when I click on the short list just give me its games. Same thing for all the other badges or lists on Get Money."
// One pop-up for every tile: the games behind that box for the day(s) on the date strip, ✓/✕ with the margin under it, badges next to the team.
type GRow = { date: string; sport: string; pick: string; matchup?: string; result?: string; by?: number | null; note?: string; market?: string };
export function GamesPop({ title, rows, days, onClose, when: whenIn }: { title: string; rows: GRow[]; days: string[]; onClose: () => void; when?: string }) {
  const md = (d: string) => d ? +d.slice(5, 7) + '/' + +d.slice(8, 10) : '';
  const list = [...rows].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const t = { w: 0, l: 0 }; for (const r of list) { if (r.result === 'W') t.w++; else if (r.result === 'L') t.l++ }
  const when = whenIn || (days.length > 1 ? 'last 7 days' : md(days[0]));
  return <div className="modal-backdrop" onClick={onClose}><div className="modal gk-modal" role="dialog" aria-label={title} onClick={e => e.stopPropagation()}>
    <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
    <span className="eyebrow">GET MONEY</span><h2>{title} · {when}</h2>
    <p className="gk-note"><b className={t.w > t.l ? 'green' : t.l > t.w ? 'red' : ''}>{t.w}-{t.l}</b>{list.length - t.w - t.l > 0 ? ' · ' + (list.length - t.w - t.l) + ' still to play or live' : ''}</p>
    {!list.length ? <p className="gk-games-none">No {title} games {days.length > 1 ? 'the last 7 days' : 'on ' + when}.</p> :
      <div className="gk-games wl-games">{list.map((r, i) => <div key={i} className="gk-game wl-game"><span className="gk-gd">{md(r.date)}</span><span className="gk-gs">{sportE(r.sport)}<Tip pick={r.pick} matchup={r.matchup} sport={r.sport} date={r.date} /></span>
        <span className="gk-gt gp-two"><b><R t={r.pick} s={r.sport} d={r.date} /></b><Opp pick={r.pick} matchup={r.matchup} sport={r.sport} date={r.date} />{r.note ? <small className="gp-note">{r.note}</small> : null}</span>
        <span className="mg-col"><span className={'gk-gr ' + (r.result === 'W' ? 'green' : r.result === 'L' ? 'red' : '')}>{r.result === 'W' ? '✓' : r.result === 'L' ? '✕' : /push/i.test(r.result || '') ? '∞' : '•'}</span>
          {r.by != null ? <MgN m={r.by} result={r.result} /> : r.matchup ? <Mg pick={r.pick} market={r.market} sport={r.sport} matchup={r.matchup} date={r.date} result={r.result} /> : null}</span></div>)}</div>}
  </div></div>;
}
function Tile({ icon, name, r, go }: { icon: any; name: string; r: Rec | null; go?: () => void }) {
  const tone = r && r.net != null ? (r.net > 0 ? 'green' : r.net < 0 ? 'red' : '') : '';
  return <div className={'gm-tile' + (go ? ' gm-tile-go' : '')} role={go ? 'button' : undefined} tabIndex={go ? 0 : undefined} onClick={go}>
    <div className="gm-tile-icon">{icon}</div>
    <div className="gm-tile-name">{name}</div>
    <div className="gm-tile-rec">{r ? `${r.w}–${r.l}${r.p ? '–' + r.p : ''}` : '—'}</div>
    <div className={'gm-tile-net ' + tone}>{r && r.net != null ? usd(r.net) : r ? '' : 'no plays'}{r?.pending ? <small> · {r.pending} live</small> : null}</div>
  </div>;
}

// Boss 12/16 4:24 PM: spread at the end of the team to bet (NBA shepherd = moneyline bet, shows ML + price)
export const lnTxt = (m: any) => m.k === 'shep' && m.sport === 'NBA' || m.k === 'pgood' && m.bet === 'ML' ? (m.odds ? ' ML ' + (m.odds > 0 ? '+' : '') + m.odds : ' ML') : m.ln == null || /^(Over|Under) /.test(m.name) ? '' : ' ' + (m.ln > 0 ? '+' : m.ln === 0 ? '' : '') + (m.ln === 0 ? 'PK' : m.ln);
const shift = (d: string, n: number) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) };
// Boss 12/19: tile names/art for whatever lands in the top 5
import { BADGE_INFO } from './badges.ts';
const LIST_OF: Record<string, string> = { short: 'short', chips: 'chips', three: 'three', hit: 'dog' };
const NOT_TILE = new Set<string>(['alt', 'bso', 'toks', 'icepick', 'cop', 'zebra', 'maac', 'short', 'chips', 'bag', 'bagb', 'eleph', 'trap']);
const TILE_NAME: Record<string, string> = { short: 'Shortlist', chips: 'Stacking Chips', three: '3 for the money', hit: 'The Hit List', wlion: 'White Lion', blion: 'Black Lion', hog: 'Pumba', steak: 'Tiger', shep: "Tommy's Dogs", tpaul: "Paulie's Fire", lion: 'King of the Jungle', eleph: 'Elephant', trap: 'Trap House', bagb: 'Blue Money Bag', bag: 'Money Bag', bone: 'Dog Bone', whistle: 'Ref Crew' };
// Boss 12/22 7:26 AM: the dog bone tiles split by sport like the key (double blue NBA, double yellow NFL, blue+yellow college)
const tk = (m: any) => m.k === 'bone' ? 'bone@' + (m.sport === 'NBA' ? 'NBA' : m.sport === 'NFL' ? 'NFL' : 'COL') : m.k;
Object.assign(TILE_NAME, { 'bone@NBA': 'NBA Dog Bone', 'bone@NFL': 'NFL Dog Bone', 'bone@COL': 'College Dog Bone' });
const TILE_IMG: Record<string, string> = { 'bone@NBA': 'art/icon-bone-nba.webp', 'bone@NFL': 'art/icon-bone-nfl.webp', 'bone@COL': 'art/icon-bone.webp', hog: 'art/icon-pumba.webp?v=2', steak: 'art/icon-tiger.webp', wlion: 'art/den-lion.webp', blion: 'art/den-lion-black.webp', shep: 'art/icon-shepherd.webp', tpaul: 'art/icon-flame-blue.webp', chips: 'art/icon-chips.webp?v=1', hit: 'art/menu-target.webp' };
const tileName = (k: string) => TILE_NAME[k] || (BADGE_INFO as any)[k]?.name?.replace(/^Target: /, '') || k;
const tileIcon = (k: string) => { const src = TILE_IMG[k] || (BADGE_INFO as any)[k]?.img; return src ? <img src={src} alt="" style={{ width: 38, height: 38, objectFit: 'contain' }} /> : <span style={{ fontSize: 30, lineHeight: 1 }}>{(BADGE_INFO as any)[k]?.emoji || '•'}</span> };
export default function GmTiles({ data, sport, days, den, icons, onOpen }: { data: any; sport: string; days: string[]; den: { w: number; l: number; p: number } | null; icons: { locks: any; den: any; dog: any; short: any }; onOpen?: (page: string, anchor?: string) => void }) {
  const inRange = (d: string) => days.includes(d);
  const [lists, setLists] = useState<{ dog: any[]; short: any[]; chips: any[]; three: any[] }>({ dog: [], short: [], chips: [], three: [] });
  // Boss 12/16 7:55 PM: every box re-checks every 2 minutes and settles off ESPN's finals
  const beat = useFinals();
  useEffect(() => { let live = true; const day = (v: any) => (Array.isArray(v) ? v : []).filter((x: any) => inRange(x.date)); Promise.all([api('hitlists'), api('shortlists'), api('chips')]).then(([d, s, c]) => Promise.all([liveGrade(day(d)), liveGrade(day(s)), liveGrade(day(c).filter((x: any) => String(x.date) >= '2026-12-14').map((x: any) => ({ ...x, plays: (x.plays || []).slice(0, String(x.date) >= '2026-12-22' ? 5 : 4) })))])).then(([d, s, c]) => { if (live) setLists({ dog: d, short: s, chips: c.filter((x: any) => String(x.date) < '2026-12-29'), three: c.filter((x: any) => String(x.date) >= '2026-12-29') }) }).catch(() => {}); return () => { live = false } }, [data?.revision, days.join(','), beat]);
  const keep = (x: any) => sport === 'All' || x.sport === sport;
  const [pop, setPop] = useState<null | { title: string; rows: GRow[] }>(null);
  const listRows = (rows: any[]): GRow[] => rows.filter(x => inRange(x.date)).flatMap(x => (x.plays || []).map((p: any) => ({ date: x.date, sport: p.sport, pick: p.pick, matchup: p.matchup, result: /void/i.test(p.result || '') ? '' : (p.result || ''), note: (p.signals || []).join(' · ') }))).filter(keep);
  const badgeRows = (k: string): GRow[] => { const seen = new Set<string>(); return (marks || []).filter((m: any) => tk(m) === k && inRange(m.date) && (sport === 'All' || m.sport === sport)).filter((m: any) => { const id = m.date + '|' + m.name; if (seen.has(id)) return false; seen.add(id); return true })
    .map((m: any) => ({ date: m.date, sport: m.sport, pick: m.name + lnTxt(m), matchup: m.game || m.matchup, result: m.result || '', by: m.mg ?? null })) };
  const fromList = (rows: any[]): Rec | null => {
    const ps = rows.filter(x => inRange(x.date)).flatMap(x => x.plays || []).filter(keep); if (!ps.length) return null;
    const out: Rec = { w: 0, l: 0, p: 0, net: 0, pending: 0 };
    for (const x of ps) { if (x.result === 'W') out.w++; else if (x.result === 'L') out.l++; else if (/push/i.test(x.result || '')) out.p++; else if (/void/i.test(x.result || '')) continue; else { out.pending!++; continue } out.net! += Number(x.net_cents) || 0 }
    return out;
  };
  const _locks = ((): Rec | null => {
    const ls = (data?.lockHistory || []).filter((l: any) => inRange(l.date) && l.analyst !== 'Johnny Biz' && (sport === 'All' || l.sport === sport));
    if (!ls.length) return null;
    const out: Rec = { w: 0, l: 0, p: 0, net: 0, pending: 0 };
    for (const l of ls) { if (l.result === 'W') out.w++; else if (l.result === 'L') out.l++; else if (l.result === 'Push') out.p++; else if (/void/i.test(l.result || '') || /^pass/i.test(l.status || '')) continue; else { out.pending!++; continue } out.net! += Number(l.net) || 0 }
    return out;
  })();
  // Boss 11/30: the Den tile is Predator & Prey now (ATS record, no money)
  const denRec: Rec | null = usePredPreyRecord(days, sport, data?.revision);
  // Boss 12/7: Kitchen box next to the Shortlist (first-half plays)
  const kitRec: Rec | null = useKitchenRecord(days, sport, data?.revision);
  // Boss 12/13 10:40 PM: White Lion box (badge record for the days on the strip)
  const marks = useBadgeMarks(); const [wlOpen, setWlOpen] = useState(false);
  // Boss 12/14 8:33 AM: make room for Pumba (warthog badge box)
  const [pbOpen, setPbOpen] = useState(false);
  const badgeRec = (k: string): Rec | null => { const ms = (marks || []).filter((m: any) => tk(m) === k && inRange(m.date) && (sport === 'All' || m.sport === sport)); if (!ms.length) return null;
    const out: Rec = { w: 0, l: 0, p: 0, net: 0, pending: 0 }; const seen = new Set<string>();
    for (const m of ms) { const id = m.date + '|' + m.name; if (seen.has(id)) continue; seen.add(id); if (m.result === 'W') out.w++; else if (m.result === 'L') out.l++; else if (m.result === 'Push') out.p++; else { out.pending!++; continue } out.net! += Number(m.net) || 0 }
    return out };
  const pb = badgeRec('hog');
  // Boss 12/14 8:38 PM: Stacking Chips next to the Shortlist + a Tiger box (badge 'steak' = the tiger)
  const tg = badgeRec('steak'); const [tgOpen, setTgOpen] = useState(false);
  const wl = ((): Rec | null => { const ms = (marks || []).filter((m: any) => m.k === 'wlion' && inRange(m.date) && (sport === 'All' || m.sport === sport)); if (!ms.length) return null;
    const out: Rec = { w: 0, l: 0, p: 0, net: 0, pending: 0 }; const seen = new Set<string>();
    for (const m of ms) { const id = m.date + '|' + m.name; if (seen.has(id)) continue; seen.add(id); if (m.result === 'W') out.w++; else if (m.result === 'L') out.l++; else if (m.result === 'Push') out.p++; else { out.pending!++; continue } out.net! += Number(m.net) || 0 }
    return out })();
  // Boss 12/19: rank every live list/badge by money the last 14 days (never the season)
  const from14 = shift(new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' }), -13);
  const net14: Record<string, number> = {}; const n14: Record<string, number> = {}; { const seen = new Set<string>(); for (const m of (marks || []) as any[]) { if (m.date < from14 || NOT_TILE.has(m.k) || !(m.result === 'W' || m.result === 'L' || m.result === 'Push')) continue; const K = tk(m); const id = K + '|' + m.date + '|' + m.name; if (seen.has(id)) continue; seen.add(id); net14[K] = (net14[K] || 0) + (Number(m.net) || 0); if (m.result !== 'Push') n14[K] = (n14[K] || 0) + 1 } }
  // Boss 12/19 5:04 PM: tap a box -> that badge's games for the DAY (the day picked on the strip; running-7 mode = today)
  const popDay = [...days].sort().pop() as string;
  const top5 = Object.keys(net14).filter(k => (n14[k] || 0) >= 6 /* Boss 12/22 7:05 AM: 6 graded games in 14 days to get a seat (was 8) */).sort((a, b) => net14[b] - net14[a])
    // Boss 12/22 7:03 AM: a top-6 badge/list with NO qualifying games TODAY drops off; the next money maker moves up
    .filter(k => { const td = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' }); if (LIST_OF[k]) return ((lists as any)[LIST_OF[k]] || []).some((x: any) => x.date === td && (x.plays || []).length); return ((marks || []) as any[]).some(m => tk(m) === k && m.date === td) })
    .slice(0, 6); // Boss 12/19 5:04 PM: top SIX so the two columns are even
  // Boss 12/24 2:57 AM: looking back (a past day or the running 7) -> EVERY badge/list that had games on those days, with its record for them; tap for the games
  const todayCT = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  const past = !(days.length === 1 && days[0] === todayCT);
  const pastKeys = !past ? [] : (() => { const ks = new Set<string>(); for (const m of (marks || []) as any[]) { if (!inRange(m.date) || NOT_TILE.has(m.k) || (sport !== 'All' && m.sport !== sport)) continue; const K = tk(m); if (LIST_OF[K]) continue; ks.add(K) }
    for (const K of Object.keys(LIST_OF)) if (((lists as any)[LIST_OF[K]] || []).some((x: any) => inRange(x.date) && (x.plays || []).length)) ks.add(K);
    const rec = (K: string) => LIST_OF[K] ? fromList((lists as any)[LIST_OF[K]]) : badgeRec(K);
    return [...ks].map(K => ({ K, r: rec(K) })).filter(x => x.r).sort((a, b) => ((b.r!.net || 0) - (a.r!.net || 0)) || ((b.r!.w - b.r!.l) - (a.r!.w - a.r!.l))) })();
  const allRows = (k: string) => (LIST_OF[k] ? listRows((lists as any)[LIST_OF[k]]) : badgeRows(k));
  if (past) return <><div className="gm-tiles-label">EVERY BADGE THAT HAD GAMES · {days.length > 1 ? 'RUNNING 7 DAYS' : new Date(days[0] + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).toUpperCase()} · {pastKeys.length}</div><div className="gm-tiles">
    {pastKeys.map(({ K, r }) => <Tile key={K} icon={tileIcon(K)} name={tileName(K)} r={r} go={() => setPop({ title: tileName(K), rows: allRows(K) })} />)}
    {!pastKeys.length && <p className="gk-games-none">No badge games on {days.length > 1 ? 'these days' : 'this day'}.</p>}
  </div>{pop && <GamesPop title={pop.title} rows={pop.rows} days={days} onClose={() => setPop(null)} />}</>;
  return <><div className="gm-tiles-label">TOP 6 MONEY MAKERS · LAST 14 DAYS · {days.length > 1 ? 'RUNNING 7 DAYS' : days[0] === data?.date ? 'TODAY' : new Date(days[0] + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).toUpperCase()}</div><div className="gm-tiles">
    {/* Boss 12/19 6:41 AM: Get Money shows ONLY the top 5 money makers of the LAST 14 DAYS (lists + badges, re-ranked live).
        The boxes still show the record for the days on the date strip; tap one for its games. Everything else lives in the KEY. */}
    {top5.map(k => <Tile key={k} icon={tileIcon(k)} name={tileName(k)} r={LIST_OF[k] ? fromList((lists as any)[LIST_OF[k]]) : badgeRec(k)} go={() => setPop({ title: tileName(k), rows: (LIST_OF[k] ? listRows((lists as any)[LIST_OF[k]]) : badgeRows(k)).filter(r => r.date === popDay) })} />)}
  </div>{pop && <GamesPop title={pop.title} rows={pop.rows} days={[popDay]} onClose={() => setPop(null)} />}{wlOpen && <WlionGames marks={marks} onClose={() => setWlOpen(false)} />}{pbOpen && <WlionGames marks={marks} k="hog" title="Pumba" note="The warthog sits on the dog you bet." onClose={() => setPbOpen(false)} />}{tgOpen && <WlionGames marks={marks} k="steak" title="Tiger" note="The tiger sits on the team you bet." onClose={() => setTgOpen(false)} />}</>;
}
