// Boss 12/7: COOKING IN THE KITCHEN — first-half (1H) bets.
// OVEN = teams with the best 1H cover record over their last 10 games (bet their 1H).
// FREEZER = teams getting killed in the 1H over their last 10 (bet against them in the 1H).
// CBB = small conferences only; NBA = everybody. Kill switch: Oven out after 3 straight 1H losses, Freezer out after 3 straight 1H covers.
// 1H line = half the closing full-game spread (estimate; real 1H lines aren't stored). Built daily by lcn.build_kitchen -> kitchen:<date>.
import { MgN } from './margin.tsx';
import { useEffect, useMemo, useState } from 'react';
import { useFinals, withLive } from './livefinals.ts';
import { api } from './adapter.ts';
import { R } from './ranks.tsx';
import { DayStrip, SportTag } from './daystrip.tsx';

// Boss 12/13 10:34 PM kitchen clean: college Kitchen thrown out (1H 28-31, full 25-34). NBA only, FULL-GAME spreads, fresh record from 12/14.
const SPORTS = ['NBA'];
const FRESH = '2026-12-14';
const RISK = 20000, WIN = Math.round(20000 * 100 / 110);
const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
const tone = (n: number) => n > 0 ? 'green' : n < 0 ? 'red' : '';
const md = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const tip = (iso: string) => { try { return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) } catch { return '' } };
type Mode = 'oven' | 'freezer';
// Boss 12/7: crew faces in the striped jumpsuits (lineup portraits) under the team we're betting
const JAIL: Record<string, string> = { 'Hova Da God': 'hova', "G' Money": 'g', 'Nino Brown': 'nino-diesel', 'Paulie Publix': 'paulie', 'Rithmm': 'vinny', 'Big Tony': 'rithmm', 'Sharp Syndicate': 'sharps' };
const norm = (t: string) => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function Crew({ names }: { names: string[] }) {
  if (!names.length) return <small className="kt-crew-none">No crew on this side</small>;
  return <span className="kt-crew">{names.map(n => JAIL[n] ? <img key={n} src={'art/jail-' + JAIL[n] + '.webp'} alt={n} title={n} /> : <em key={n}>{n}</em>)}</span>;
}
type T = { team: string; team_id: string; n: number; w: number; l: number; p: number; pct: number; cov: number; led: number; seq: string };
type G = { sport: string; eid: string; start: string; away: string; home: string; away_tag?: string | null; home_tag?: string | null; side?: 'away' | 'home' | null; play?: string | null; why: string; neutral?: boolean };

// did the side we played cover the 1H number (half the full spread)?
function graded(g: G, finals: Record<string, any>) {
  const f = finals[g.sport + ':' + g.eid];
  if (!g.side || !f || f.hscore == null || f.ascore == null || f.home_spread == null) return null;
  const hm = (Number(f.hscore) - Number(f.ascore)) + Number(f.home_spread);  // Boss 12/13: full-game spread now
  const m = g.side === 'home' ? hm : -hm;
  return m > 0 ? 'W' : m < 0 ? 'L' : 'P';
}
// Boss 12/12 5:45 AM: no fake "pending". A game that hasn't tipped is on deck, not live; a final with no line is no action.
function notYet(g: any, finals: Record<string, any>): '' | 'up' | 'noaction' {
  const f = finals[g.sport + ':' + g.eid];
  if (f && f.home_spread == null) return 'noaction';
  if (g.start && Date.parse(g.start) > Date.now()) return 'up';
  return '';
}
function Dots({ seq, mode }: { seq?: string; mode: Mode }) {
  const s = String(seq || '').padEnd(10, '-').slice(0, 10).split('');
  return <span className={'kt-dots ' + mode}>{s.map((c, i) => <i key={i} className={c === 'W' ? 'on' : c === '-' ? 'none' : ''} title={c === 'W' ? 'covered the 1H' : c === 'L' ? 'lost the 1H' : c === 'P' ? 'push' : ''} />)}</span>;
}

export default function Kitchen({ sport, revision }: { sport: string; revision?: number }) {
  const [res, setRes] = useState<any>(null);
  const [err, setErr] = useState('');
  const [mode, setMode] = useState<Mode>('oven');
  const [sel, setSel] = useState('');  // Boss 12/9: day cards replace TONIGHT / LAST NIGHT
  // G audit 12/14: dead 'bet' (1H vs totals) switch removed — totals were killed 12/13, only one view left
  useEffect(() => { let live = true; api('kitchen').then(r => { if (live) { setRes(r); setErr('') } }).catch(e => live && setErr(String(e?.message || e))); return () => { live = false } }, [revision]);
  // 12/17: games settle here off ESPN's finals every 2 minutes too, same as the Get Money box (it used to wait for the book)
  const beat = useFinals(), [lines, setLines] = useState<any>({});
  useEffect(() => { let live = true; api('predprey').then(r => live && setLines(r?.lines || {})).catch(() => { }); return () => { live = false } }, [revision]);
  const finals = useMemo(() => { const o: Record<string, any> = {}; for (const f of res?.finals || []) o[f.sport + ':' + f.eid] = f;
    return withLive(o, (res?.days || []).slice(0, 2), g => { const v = lines?.[g.sport + ':' + g.eid]?.hsl; return v == null || v === '' ? null : Number(v) }) }, [res, lines, beat]);
  if (err) return <div className="alert error" role="alert">The Kitchen didn’t load: {err}</div>;
  if (!res) return <div className="empty"><h2>Preheating…</h2></div>;

  // Boss 12/13: the team lists always show (latest build); only the RECORD starts fresh on 12/14
  const allDays: any[] = res.days || [];
  const days: any[] = allDays.filter((d: any) => String(d.date) >= FRESH);
  const latest = allDays[0];
  const every = sel === 'all' && days.length > 0; // Boss 12/17 3:07 AM: tap "Last N days" = every game from those days
  const day = allDays.find(d => d.date === sel) || allDays[0];
  const sps = SPORTS.filter(s => sport === 'All' || s === sport);
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  const dayWord = every ? 'LAST ' + days.length + ' DAYS' : !day ? '' : day.date === today ? 'TONIGHT · ' + md(day.date).toUpperCase() : md(day.date).toUpperCase();
  const strip = days.map(d => { const t = { date: d.date, w: 0, l: 0, p: 0, pend: 0, up: 0, net: 0 }; for (const g of (d.games || []).filter((x: G) => x.side && sps.includes(x.sport))) { const r = graded(g, finals); const ny = r ? '' : notYet(g, finals); if (ny) { if (ny === 'up') t.up++; continue } if (r === 'W') { t.w++; t.net += WIN } else if (r === 'L') { t.l++; t.net -= RISK } else if (r === 'P') t.p++; else t.pend++ } return t });
  const plays: (G & { on?: string })[] = (every ? days : day ? [day] : []).flatMap((d: any) => (d.games || []).map((g: G) => ({ ...g, on: d.date }))).filter((g: G) => sps.includes(g.sport));
  // which analysts picked the team we're betting (spread or ML), by game
  const onSide = (g: G & { on?: string }, team: string) => [...new Set<string>((res.picks || []).filter((p: any) => p.date === g.on && p.sport === g.sport && norm(p.matchup) === norm(g.away + ' at ' + g.home)
    && norm(String(p.selection).replace(/\s+ML$/i, '').replace(/\s+[-+]?\d+(\.\d+)?$/, '').replace(/\s+PK$/i, '')) === norm(team)).map((p: any) => p.analyst))];
  const stat: Record<string, T> = {};
  for (const d of every ? days : [day]) for (const sp of SPORTS) for (const k of ['oven', 'freezer']) for (const t of (d?.sports?.[sp]?.[k] || [])) stat[d.date + ':' + sp + ':' + t.team] = t;
  // Boss 12/7: ranked by how much they cover (Oven, biggest first) / miss (Freezer, worst first) the 1H number by
  const hotTeam = (g: G) => mode === 'oven' ? (g.away_tag === 'oven' ? g.away : g.home) : (g.away_tag === 'freezer' ? g.away : g.home);
  const covOf = (g: G & { on?: string }) => Number(stat[g.on + ':' + g.sport + ':' + hotTeam(g)]?.cov ?? 0);
  const mine = plays.filter(g => mode === 'oven' ? (g.away_tag === 'oven' || g.home_tag === 'oven') : (g.away_tag === 'freezer' || g.home_tag === 'freezer'))
    .sort((a, b) => String(b.on).localeCompare(String(a.on)) || (mode === 'oven' ? covOf(b) - covOf(a) : covOf(a) - covOf(b)));
  // Boss 12/7: big number like the Jungle = avg points they beat (Oven) / miss (Freezer) the 1H number by, last 10
  const Cov = ({ t }: { t?: T }) => t && t.cov != null ? <div className={'kj-cov ' + (Number(t.cov) > 0 ? 'green' : Number(t.cov) < 0 ? 'red' : '')}>
    <strong>{Number(t.cov) > 0 ? '+' : ''}{Number(t.cov).toFixed(1)}</strong><small>{Number(t.cov) >= 0 ? '1H FORM · COVERS BY' : '1H FORM · LOSES BY'}</small></div> : null;

  const box = (sp: string) => {
    const t = { w: 0, l: 0, pend: 0, up: 0, net: 0 };
    if (!every && (!day || String(day.date) < FRESH)) return t;  // Boss 12/13: no record before the fresh start
    for (const g of plays.filter(x => x.sport === sp && x.side)) { const r = graded(g, finals); const ny = r ? '' : notYet(g, finals); if (ny) { if (ny === 'up') t.up++; continue } if (r === 'W') { t.w++; t.net += WIN } else if (r === 'L') { t.l++; t.net -= RISK } else if (r !== 'P') t.pend++ }
    return t;
  };

  return <div className={'kt ' + mode}>
    <div className="kj-switches">
      {/* Boss 12/13 10:09 PM: Kitchen TOTALS killed (15-20, nothing held up). 1H spreads only. */}
      <div className="kj-switch" role="tablist" aria-label="Oven or Freezer">
        <button role="tab" aria-selected={mode === 'oven'} className={'oven' + (mode === 'oven' ? ' on' : '')} onClick={() => setMode('oven')}>🔥 THE OVEN</button>
        <button role="tab" aria-selected={mode === 'freezer'} className={'freezer' + (mode === 'freezer' ? ' on' : '')} onClick={() => setMode('freezer')}>🧊 THE FREEZER</button>
      </div>
    </div>

    <>
    <DayStrip days={strip} sel={every ? 'all' : day?.date || ''} onSel={setSel} onAll={() => setSel('all')} />
    <div className="kt-boxes">
      {sps.map(sp => { const t = box(sp), n = t.w + t.l; return <div key={sp} className="kj-box">
        <span className="sl-sport kj-box-tag">{sp}</span>
        <b className={n ? (t.w > t.l ? 'green' : t.l > t.w ? 'red' : '') : ''}>{n ? Math.round(100 * t.w / n) + '%' : '—'}</b>
        <em className={tone(t.net)}>{n ? usd(t.net) : t.pend ? t.pend + ' live' : t.up ? t.up + ' on deck' : 'no plays'}</em>
        {n > 0 && <span>{t.w}-{t.l}{t.pend ? ' · ' + t.pend + ' left' : ''}</span>}
      </div> })}
    </div>

    <div className="kj-list-head">
      <h3>{mode === 'oven' ? 'Cooking' : 'Iced'} <span>{dayWord}</span></h3>
      <small>NBA · FULL-GAME spread · {mode === 'oven' ? 'bet the Oven team' : 'bet against the Freezer team'} · $200 a game</small>
    </div>
    <div className="kj-list">
      {mine.map(g => {
        const r = graded(g, finals);
        const hot = mode === 'oven' ? (g.away_tag === 'oven' ? 'away' : 'home') : (g.away_tag === 'freezer' ? 'away' : 'home');
        const team = hot === 'away' ? g.away : g.home, opp = hot === 'away' ? g.home : g.away;
        const word = hot === 'away' && !g.neutral ? 'at' : 'vs';
        // Boss 12/7: the seared steak marks the Oven team we're betting (like the gold lion in the Jungle)
        const cooking = mode === 'oven' && g.side === 'away' && !g.neutral && g.play === team;  // Boss 12/7: steak only on Oven teams on the ROAD
        // Boss 12/7: ice pick = the Freezer team is ON THE ROAD (we take the home team's 1H). Fading road Freezer teams: 50-40; at home only 38-43.
        const chilled = mode === 'freezer' && g.side === 'home' && !g.neutral && g.play === opp;
        return <div key={g.on + g.sport + g.eid} className={'kj-row' + (!g.side ? ' pass' : '') + (r === 'W' ? ' w' : r === 'L' ? ' l' : '') + (cooking ? ' cooking' : '')}>
          <span className="kj-hunt-gap" />
          <div className="kj-teams">
            <small>{every ? (g.on === today ? 'Today' : md(g.on || '')) + ', ' : ''}{tip(g.start)} · {g.why}</small>
            <b className="kt-team"><SportTag sport={g.sport} /><R t={team} s={g.sport} d={g.on} /></b>
            {g.side && g.play === team && <Crew names={onSide(g, team)} />}
            <span className="kj-at">{word}</span>
            <b className="kt-opp"><R t={opp} s={g.sport} d={g.on} /></b>
            {g.side && g.play === opp && <Crew names={onSide(g, opp)} />}
            <Dots seq={stat[g.on + ':' + g.sport + ':' + team]?.seq} mode={mode} />
          </div>
          <Cov t={stat[g.on + ':' + g.sport + ':' + team]} />
          <div className="kj-right">
            {cooking && <span className="kt-steak-inline" role="img" aria-label="Cooking: bet this team, full-game spread" title="Cooking: bet this team, full-game spread">🔥</span>}
            {chilled && <img className="kt-steak-inline" src="art/icon-icepick.webp" alt="Ice pick: Freezer team on the road, bet the home team" title="Ice pick: Freezer team on the road, bet the home team" />}
            <strong className="kt-play">{g.play ? g.play + ' (full game)' : 'PASS'}</strong>
            {r && <span className="mg-col"><span className={'kj-res ' + (r === 'W' ? 'green' : r === 'L' ? 'red' : '')}>{r === 'W' ? '✓ CASHED' : r === 'L' ? '✕ LOST' : 'PUSH'}</span>{(() => { const f = finals[g.sport + ':' + g.eid]; if (!f || f.home_spread == null) return null; const hm = (Number(f.hscore) - Number(f.ascore)) + Number(f.home_spread); return <MgN m={g.side === 'home' ? hm : -hm} result={r === 'P' ? 'Push' : r} /> })()}</span>}
          </div>
        </div>;
      })}
      {!mine.length && <p className="den-empty">No {mode === 'oven' ? 'Oven' : 'Freezer'} teams {every ? 'the last ' + days.length + ' days' : day && day.date === today ? 'on the slate tonight' : 'played that day'}.</p>}
    </div>

    {sps.map(sp => { const list: T[] = [...(latest?.sports?.[sp]?.[mode] || [])].sort((a: T, b: T) => mode === 'oven' ? Number(b.cov) - Number(a.cov) : Number(a.cov) - Number(b.cov)); return <section key={sp} className="kt-sec">
      <div className="kj-list-head"><h3>{mode === 'oven' ? '🔥 The Oven' : '🧊 The Freezer'} · {sp}</h3><small>{mode === 'oven' ? 'Best' : 'Worst'} first-half cover record, last 10 games{sp === 'CBB' ? ' · small conferences' : ''}</small></div>
      <div className="kj-list">
        {list.map((t, i) => <div key={t.team_id} className="kj-row kt-team-row">
          <span className={'pp-rank kt-rank ' + mode}>{i + 1}</span>
          <div className="kj-teams">
            <b className="kt-team"><R t={t.team} s={sp} /></b>
            <small>Led at half {t.led} of {t.n}</small>
            <Dots seq={t.seq} mode={mode} />
          </div>
          <Cov t={t} />
          <div className="kj-right"><strong className="kt-rec">{t.w}-{t.l}{t.p ? '-' + t.p : ''}</strong><small>1H form, last {t.n}</small></div>
        </div>)}
        {!list.length && <p className="den-empty">Not enough games yet.</p>}
      </div>
    </section> })}
    <p className="kt-note">NBA only. Teams make the Oven / Freezer off their first-half cover record (last 10), but we bet the FULL-GAME spread: the same NBA sides went 28-17 full game vs 21-24 in the first half. Fresh record from Dec 14; the college Kitchen is retired.</p>
    </>
  </div>;
}

// Boss 12/7 4:24 PM: Get Money tile for the Kitchen (first-half plays), same grading as this page.
export function useKitchenRecord(day: string | string[], sport: string, revision?: number) {
  const [res, setRes] = useState<any>(null), beat = useFinals(), [lines, setLines] = useState<any>({});
  useEffect(() => { let live = true; api('predprey').then(r => live && setLines(r?.lines || {})).catch(() => { }); return () => { live = false } }, [revision]);
  const key = Array.isArray(day) ? day.join(',') : day;
  useEffect(() => { let live = true; api('kitchen').then(r => live && setRes(r)).catch(() => { }); return () => { live = false } }, [revision, key]);
  return useMemo(() => {
    if (!res) return null;
    const want = new Set(Array.isArray(day) ? day : [day]);
    const book: Record<string, any> = {}; for (const f of res.finals || []) book[f.sport + ':' + f.eid] = f;
    const finals = withLive(book, (res.days || []).filter((x: any) => want.has(x.date)), g => { const v = lines?.[g.sport + ':' + g.eid]?.hsl; return v == null || v === '' ? null : Number(v) });
    const gs: G[] = (res.days || []).filter((x: any) => want.has(x.date) && String(x.date) >= FRESH).flatMap((x: any) => x.games || []).filter((g: G) => g.side && SPORTS.includes(g.sport) && (sport === 'All' || g.sport === sport));
    if (!gs.length) return null;
    const t: any = { w: 0, l: 0, p: 0, net: 0, pending: 0, games: [] as any[] };
    // Boss 12/15 10:30 AM: Get Money tile taps open the games themselves (not the page)
    for (const g of gs) { const f = finals[g.sport + ':' + g.eid]; const hsl = f?.home_spread != null ? Number(f.home_spread) : null; const ln = hsl == null || !g.side ? null : g.side === 'home' ? hsl : -hsl;
      const r0 = graded(g, finals); const by = f && f.hscore != null && hsl != null && g.side ? ((Number(f.hscore) - Number(f.ascore)) + hsl) * (g.side === 'home' ? 1 : -1) : null;
      t.games.push({ date: (res.days || []).find((x: any) => (x.games || []).includes(g))?.date, sport: g.sport, pick: (g.play || (g.side === 'home' ? g.home : g.away)) + (ln != null ? ' ' + (ln > 0 ? '+' : '') + ln : ''), matchup: g.away + ' at ' + g.home, result: r0 === 'P' ? 'Push' : r0 || '', by, note: g.why, start: (g as any).start }) }
    for (const g of gs) {
      const r = graded(g, finals);
      if (r === 'W') { t.w++; t.net += WIN } else if (r === 'L') { t.l++; t.net -= RISK } else if (r === 'P') t.p++;
      else {
        // Boss 12/10: no "live" ghosts. A final with no betting line (non-D1 opponent) is no action; a game that hasn't tipped isn't live.
        const f = finals[g.sport + ':' + g.eid];
        if (f && f.home_spread == null) continue;
        if ((g as any).start && Date.parse((g as any).start) > Date.now()) continue;
        t.pending++;
      }
    }
    return t;
  }, [res, key, sport, lines, beat]);
}
// Boss 12/7: kitchen icon - gold dishwasher, black stove + hood, silver fridge (drawn here, no glow)
export function KitchenAppliances({ size = 36 }: { size?: number }) {
  return <svg width={size * 1.4} height={size} viewBox="0 0 70 50" aria-hidden="true">
    {/* dishwasher - gold */}
    <rect x="2" y="24" width="18" height="24" rx="1.5" fill="#d4a64a" />
    <rect x="2" y="24" width="18" height="5" fill="#a87f2e" />
    <rect x="5" y="25.6" width="7" height="1.6" rx=".8" fill="#f3d98f" />
    <rect x="15" y="25.2" width="3" height="2.4" fill="#f3d98f" />
    {/* stove + hood - black with a steel edge so it shows on the dark page */}
    <path d="M27 8 h8 v5 h8 l3 6 h-30 l3 -6 h8 z" fill="#0b0b0c" stroke="#9aa1a8" strokeWidth="1" strokeLinejoin="round" />
    <rect x="22" y="24" width="22" height="24" rx="1.5" fill="#0b0b0c" stroke="#9aa1a8" strokeWidth="1" />
    <line x1="22" y1="30" x2="44" y2="30" stroke="#9aa1a8" strokeWidth="1" />
    <circle cx="26.5" cy="27" r="1.2" fill="#9aa1a8" /><circle cx="30.5" cy="27" r="1.2" fill="#9aa1a8" /><circle cx="35.5" cy="27" r="1.2" fill="#9aa1a8" /><circle cx="39.5" cy="27" r="1.2" fill="#9aa1a8" />
    <rect x="25.5" y="33" width="15" height="11" rx="1" fill="none" stroke="#9aa1a8" strokeWidth="1" />
    {/* fridge - silver */}
    <rect x="47" y="6" width="21" height="42" rx="2" fill="#c3c8ce" />
    <line x1="47" y1="21" x2="68" y2="21" stroke="#7d848c" strokeWidth="1.2" />
    <rect x="50" y="10" width="1.6" height="7" rx=".8" fill="#7d848c" /><rect x="50" y="24" width="1.6" height="10" rx=".8" fill="#7d848c" />
  </svg>;
}
