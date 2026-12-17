// Boss 11/30: KING OF THE JUNGLE (was the Lions Den) = Predator & Prey.
// Predator = best against the spread (76%+ on the full slate, top 4 per sport = the Den, 5 on a tie).
// Prey = worst against the spread (25% or worse, fade them; bottom 4 per sport = the Den).
// Kill switch: Predator out after 3 straight ATS losses, Prey out after 3 straight covers.
// Built daily by lcn.build_predator_prey -> pp:<date>. Old Den (Best/Worst Home/Away) lives in the retirement home until the 12/7 meeting.
// Layout (Boss 11/30): PREDATOR / PREY switch + TONIGHT / LAST NIGHT switch; picture on one side, 4 sport boxes (win % + money) on the other;
// then one row per team: Predator green / "at|vs" white / opponent yellow  (Prey red / bettor team sky purple),
// 6 dots for the last 6 games (solid = covered, empty = didn't), ATS record right, money on the last 6 at $200 a game under it.
import { MgN } from './margin.tsx';
import { useEffect, useMemo, useState } from 'react';
import { useFinals, withLive } from './livefinals.ts';
import { api } from './adapter.ts';
import { useConflicts, shortTeam } from './conflicts.ts';
import { R } from './ranks.tsx';
import { DayStrip, SportTag } from './daystrip.tsx';

const SPORTS = ['CBB', 'NBA', 'CFB', 'NFL'];
export const RISK = 20000, WIN = Math.round(20000 * 100 / 110); // $200 at -110 (we don't store the spread price on every game)
export const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
const tone = (n: number) => n > 0 ? 'green' : n < 0 ? 'red' : '';
export const md = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
// Boss 11/30: show the spread only on the team we bet (Predator = the team, Prey = the opponent). Crew price from the morning ESPN/DraftKings snapshot, closing line as a fallback.
const fmtLine = (v: any) => { const n = Number(v); if (v == null || v === '' || !isFinite(n)) return ''; return n === 0 ? 'PK' : (n > 0 ? '+' : '') + n };
export function lineFor(g: G, side: 'away' | 'home', lines: Record<string, any>, finals: Record<string, any>) {
  const l = lines[g.sport + ':' + g.eid];
  if (l) return fmtLine(side === 'home' ? l.hsl : l.asl);
  const f = finals[g.sport + ':' + g.eid];
  if (f?.home_spread != null) return fmtLine(side === 'home' ? Number(f.home_spread) : -Number(f.home_spread));
  return '';
}
// Boss 12/7: the 12/3 gold-lion filter (CBB road Predators covering 5+) is KILLED: 5-0 before the rule, 3-6 live. Gold lion = Apex Predator now.
// CBB only: CFB road Predators covering 8+ went 6-16 and the NBA/NFL samples are too small.
export const tip = (iso: string) => { try { return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) } catch { return '' } };

export type PP = { tag?: string | null; ats?: string; pct?: number; last6?: string; den?: boolean; cov6?: number | null; rec6?: string | null };
// G audit 12/14: play/side/grade come from lcn.build_predator_prey (the team King of the Jungle bets, which side, PASS for home side)
export type G = { sport: string; eid: string; start: string; away: string; home: string; neutral?: boolean; away_pp?: PP; home_pp?: PP; play?: string; side?: 'away' | 'home'; grade?: string; rule_1215?: string; bet_line?: number };
export type Mode = 'pred' | 'prey';
type Row = { g: G; side: 'away' | 'home'; team: string; opp: string; pp: PP; play: boolean };
// Boss 12/7: road side only. Predator on the road or Prey at home = the play (APEX PREDATOR, gold lion); Predator at home / Prey on the road = PASS.
const isPlayOld = (side: 'away' | 'home', g: G, mode: Mode) => !!g.neutral || (mode === 'pred' ? side === 'away' : side === 'home');
// Boss 12/14 5:08 PM (season backtest): from 12/15 the play is whatever lcn.pp_regrade graded — Predator on the road as a DOG (36-26),
// home Prey faded only when the Prey is favored or a dog of +6.5 or less (53-40). Everything else (and no line yet) = PASS.
const RULE_1215 = '2026-12-15';
const isPlay = (side: 'away' | 'home', g: G, mode: Mode, date?: string) => date && date >= RULE_1215
  ? g.grade === 'APEX PREDATOR' && (mode === 'pred' ? g.side === side : g.side !== side)  // Predator row = we bet that team; Prey row = we bet the other team
  : isPlayOld(side, g, mode);

// did the team on `side` cover? (null = not final / no line)
// Boss 12/14: how much the side covered by (team's margin vs the closing spread)
export function coverBy(g: G, side: 'away' | 'home', finals: Record<string, any>): number | null {
  const f = finals[g.sport + ':' + g.eid]; if (!f || f.hscore == null || f.home_spread == null) return null;
  const hm = (Number(f.hscore) - Number(f.ascore)) + Number(f.home_spread); return side === 'home' ? hm : -hm;
}
export function covered(g: G, side: 'away' | 'home', finals: Record<string, any>) {
  const f = finals[g.sport + ':' + g.eid];
  if (!f || f.hscore == null || f.home_spread == null) return null;
  const hm = (Number(f.hscore) - Number(f.ascore)) + Number(f.home_spread);
  const m = side === 'home' ? hm : -hm;
  return m > 0 ? 'W' : m < 0 ? 'L' : 'P';
}
// our bet's result: Predator = we bet them; Prey = we fade them
export const betResult = (c: string | null, mode: Mode) => c == null ? null : c === 'P' ? 'P' : mode === 'pred' ? c : (c === 'W' ? 'L' : 'W');
const money6 = (seq: string, mode: Mode) => seq.split('').reduce((t, c) => { const r = betResult(c, mode); return t + (r === 'W' ? WIN : r === 'L' ? -RISK : 0) }, 0);

export function rowsFor(games: G[], mode: Mode, sport: string, date?: string): Row[] {
  const want = mode === 'pred' ? 'Predator' : 'Prey';
  const out: Row[] = [];
  for (const g of games) {
    if (sport !== 'All' && g.sport !== sport) continue;
    if (g.away_pp?.tag === want) out.push({ g, side: 'away', team: g.away, opp: g.home, pp: g.away_pp, play: isPlay('away', g, mode, date) });
    if (g.home_pp?.tag === want) out.push({ g, side: 'home', team: g.home, opp: g.away, pp: g.home_pp, play: isPlay('home', g, mode, date) });
  }
  // Boss 12/1: chronological. Earliest tip on top; same tip -> King of the Jungle first, then the strongest signal.
  return out.sort((a, b) => String(a.g.start).localeCompare(String(b.g.start)) || Number(!!b.pp.den) - Number(!!a.pp.den) || (mode === 'pred' ? (b.pp.pct ?? 0) - (a.pp.pct ?? 0) : (a.pp.pct ?? 0) - (b.pp.pct ?? 0)));
}

// Boss 11/30: records per sport on the page (Get Money's tile = Predator + Prey together)
type Rc = { w: number; l: number; p: number; pend: number; net: number };
export function recOf(games: G[], modes: Mode[], sp: string, finals: Record<string, any>, date?: string): Rc {
  const t: Rc = { w: 0, l: 0, p: 0, pend: 0, net: 0 };
  for (const m of modes) for (const r of rowsFor(games, m, sp, date).filter(x => x.play)) {
    const b = betResult(covered(r.g, r.side, finals), m);
    if (b === 'W') { t.w++; t.net += WIN } else if (b === 'L') { t.l++; t.net -= RISK } else if (b === 'P') t.p++; else t.pend++;
  }
  return t;
}
const add = (a: Rc, b: Rc): Rc => ({ w: a.w + b.w, l: a.l + b.l, p: a.p + b.p, pend: a.pend + b.pend, net: a.net + b.net });
function RecCell({ r }: { r: Rc }) {
  const n = r.w + r.l;
  if (!n) return <td className="kj-rc none">{r.pend ? r.pend + ' live' : '—'}</td>;
  return <td className={'kj-rc ' + (r.w > r.l ? 'green' : r.l > r.w ? 'red' : '')}><b>{r.w}-{r.l}{r.p ? '-' + r.p : ''}</b><em className={tone(r.net)}>{usd(r.net)}</em></td>;
}

function Dots({ seq, mode }: { seq?: string; mode: Mode }) {
  const s = String(seq || '').padEnd(6, '-').slice(0, 6).split('');
  return <span className={'kj-dots ' + mode}>{s.map((c, i) => <i key={i} className={c === 'W' ? 'on' : c === '-' ? 'none' : ''} title={c === 'W' ? 'covered' : c === 'L' ? 'did not cover' : c === 'P' ? 'push' : 'no game'} />)}</span>;
}

export default function PredPrey({ sport, revision, initial }: { sport: string; revision?: number; initial?: any }) {
  const [res, setRes] = useState<any>(initial ?? null);
  const [err, setErr] = useState('');
  const [mode, setMode] = useState<Mode>('pred');
  const [sel, setSel] = useState('');  // Boss 12/9: day cards replace TONIGHT / LAST NIGHT
  const other = useConflicts(revision); // Boss 12/14: flag when another list is on the other side
  useEffect(() => { if (initial) return; let live = true; api('predprey').then(r => { if (live) { setRes(r); setErr('') } }).catch(e => live && setErr(String(e?.message || e))); return () => { live = false } }, [revision]);

  const beat = useFinals();
  // Boss 12/16 8:56 PM: "right now, after you update this, I want to be able to see what happened" -> tonight's finals settle here right away (the book's own result still wins)
  const finals = useMemo(() => { const o: Record<string, any> = {}; for (const f of res?.recent || []) o[f.sport + ':' + f.eid] = f;
    return withLive(o, (res?.days || []).slice(0, 2), g => { const v = res?.lines?.[g.sport + ':' + g.eid]?.hsl; return v == null || v === '' ? null : Number(v) }) }, [res, beat]);
  if (err) return <div className="alert error" role="alert">King of the Jungle didn’t load: {err}</div>;
  if (!res) return <div className="empty"><h2>Loading the hunt…</h2></div>;

  const days: { date: string; games: G[] }[] = res.days || [];
  const day = days.find(d => d.date === sel) || days[0];
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  const dayWord = !day ? '' : day.date === today ? 'TONIGHT' : md(day.date).toUpperCase();
  // Boss 12/14 5:01 PM: Predators and Prey get SEPARATE records — the strip and boxes follow the PREDATOR / PREY switch, never lumped together
  const strip = days.map(d => { const r = recOf(d.games || [], [mode], sport, finals, d.date); return { date: d.date, ...r } });
  const rows = rowsFor(day?.games || [], mode, sport, day?.date);
  const all = rowsFor(day?.games || [], mode, 'All', day?.date);
  const box = (sp: string) => recOf(day?.games || [], [mode], sp, finals, day?.date);

  return <div className={'kj ' + mode}>
    <div className="kj-switches">
      <div className="kj-switch" role="tablist" aria-label="Predator or Prey">
        <button role="tab" aria-selected={mode === 'pred'} className={'pred' + (mode === 'pred' ? ' on' : '')} onClick={() => setMode('pred')}>PREDATOR</button>
        <button role="tab" aria-selected={mode === 'prey'} className={'prey' + (mode === 'prey' ? ' on' : '')} onClick={() => setMode('prey')}>PREY</button>
      </div>
    </div>
    <DayStrip days={strip} sel={day?.date || ''} onSel={setSel} />

    <div className="kj-hero">
      <img className="kj-pic" key={mode} src={mode === 'pred' ? 'art/kotj-predator.webp' : 'art/kotj-prey.webp'} alt={mode === 'pred' ? 'The Predator' : 'The Prey'} />
      <div className="kj-boxes">
        {SPORTS.map(sp => {
          const t = box(sp), n = t.w + t.l;
          return <div key={sp} className={'kj-box' + (sport === sp ? ' sel' : '')}>
            <span className="sl-sport kj-box-tag">{sp}</span>
            <strong className={'kj-box-rec ' + (n ? (t.w > t.l ? 'green' : t.l > t.w ? 'red' : '') : '')}>{n ? `${t.w}-${t.l}${t.p ? '-' + t.p : ''}` : '—'}</strong>
            <b className={n ? (t.w > t.l ? 'green' : t.l > t.w ? 'red' : '') : ''}>{n ? Math.round(100 * t.w / n) + '%' : t.pend ? t.pend + ' live' : 'no plays'}</b>
            <em className={tone(t.net)}>{n ? usd(t.net) : ''}</em>
            {n > 0 && t.pend > 0 && <span>{t.pend} still live</span>}
          </div>;
        })}
      </div>
    </div>

    {(() => {
      const g = day?.games || [];
      const allDays = days.filter(d => !day || d.date <= day.date);
      const row = (sp: string) => {
        const pr = recOf(g, ['pred'], sp, finals, day?.date), py = recOf(g, ['prey'], sp, finals, day?.date);
        const z = { w: 0, l: 0, p: 0, pend: 0, net: 0 } as Rc;
        const atPr = allDays.reduce((t, d) => add(t, recOf(d.games || [], ['pred'], sp, finals, d.date)), { ...z });
        const atPy = allDays.reduce((t, d) => add(t, recOf(d.games || [], ['prey'], sp, finals, d.date)), { ...z });
        return <tr key={sp} className={sport === sp ? 'sel' : ''}><th>{sp === 'All' ? 'ALL' : sp}</th><RecCell r={pr} /><RecCell r={py} /><RecCell r={{ ...atPr, pend: 0 }} /><RecCell r={{ ...atPy, pend: 0 }} /></tr>;
      };
      return <table className="kj-recs">
        <thead><tr><th></th><th>PREDATOR<br /><small>{day && day.date === today ? 'TONIGHT' : 'THAT DAY'}</small></th><th>PREY<br /><small>{day && day.date === today ? 'TONIGHT' : 'THAT DAY'}</small></th><th>PREDATOR<br /><small>ALL TIME</small></th><th>PREY<br /><small>ALL TIME</small></th></tr></thead>
        <tbody>{[...SPORTS, 'All'].map(row)}</tbody>
      </table>;
    })()}

    <div className="kj-list-head">
      <h3>{mode === 'pred' ? 'Predators on the hunt' : 'Prey on the menu'} <span>{dayWord}{day?.date && day.date === today ? ' · ' + md(day.date).toUpperCase() : ''}</span></h3>
      <small>{day?.date && day.date >= RULE_1215 ? (mode === 'pred' ? 'Bet them on the road ONLY when they get points' : 'Fade them at home ONLY when they\'re favored or a dog of +6.5 or less') : (mode === 'pred' ? 'Bet them on the road' : 'Bet against them at home')} · everything else is a pass · last 6 games · money at $200 a game</small>
    </div>
    <div className="kj-list">
      {rows.map(r => {
        const c = betResult(covered(r.g, r.side, finals), mode);
        const m6 = money6(String(r.pp.last6 || ''), mode);
        const word = r.side === 'away' && !r.g.neutral ? 'at' : 'vs';
        const tl = lineFor(r.g, r.side, res.lines || {}, finals), ol = lineFor(r.g, r.side === 'away' ? 'home' : 'away', res.lines || {}, finals);
        // Boss 12/7: APEX PREDATOR = every road-side play (Predator on the road / Prey at home). Gold lion marks it.
        const hunt = r.play && !r.g.neutral;
        return <div key={r.g.sport + r.g.eid + r.side} className={'kj-row' + (!r.play ? ' pass' : '') + (c === 'W' ? ' w' : c === 'L' ? ' l' : '') + (hunt ? ' hunt' : '')}>
          {/* Boss 12/9: no big lion here — the small badge next to the team you bet is enough */}
          <div className="kj-teams">
            <small>{tip(r.g.start)}{r.pp.den ? ' · 👑 KING OF THE JUNGLE' : ''}{hunt ? <span className="kj-hunt-tag"> · APEX PREDATOR</span> : ''}</small>
            <b className="kj-team"><SportTag sport={r.g.sport} /><R t={r.team} s={r.g.sport} d={day?.date} />{mode === 'pred' && tl && <span className="kj-line"> {tl}</span>}</b>
            <span className="kj-at">{word}</span>
            <b className="kj-opp"><R t={r.opp} s={r.g.sport} d={day?.date} />{mode === 'prey' && ol && <span className="kj-line"> {ol}</span>}</b>
            <Dots seq={r.pp.last6} mode={mode} />
            {day?.date && day.date >= RULE_1215 && r.g.rule_1215 ? <small className={'kj-why ' + (r.play ? 'go' : 'pass')}>{r.play ? '✅ ' : '⛔ '}{r.g.rule_1215}</small> : null}
            {(() => { const xs = other(day?.date || '', r.g.sport, r.g.eid, String(r.g.play || ''), 'King of the Jungle'); return xs.length ? <span className="xlist-warn">⚠️ {xs.map(x => x.list + ' is on ' + shortTeam(x.team)).join(' · ')}: the OTHER side{!r.play ? ' (this one is a pass here)' : ''}</span> : null })()}
          </div>
          {/* Boss 12/1: big number = how much they beat (Predator) / miss (Prey) the spread by, avg of the last 6 */}
          {r.pp.cov6 != null && <div className={'kj-cov ' + (Number(r.pp.cov6) > 0 ? 'green' : Number(r.pp.cov6) < 0 ? 'red' : '')}>
            <strong>{Number(r.pp.cov6) > 0 ? '+' : ''}{Number(r.pp.cov6).toFixed(1)}</strong>
            <small>{mode === 'pred' ? 'COVERS BY' : 'LOSES ATS BY'}</small>
          </div>}
          <div className="kj-right">
            {!r.play && <span className="kj-caution" title={r.g.rule_1215 || 'Not a play tonight'}>⚠️</span>}
            <em className={'kj-m6 ' + tone(m6)}>{usd(m6)}</em>
            <strong className="kj-rec6">{r.pp.rec6 || ''}</strong>
            <small>last 6{r.pp.ats ? ' · season ' + r.pp.ats : ''}</small>
            {c && <span className="mg-col"><span className={'kj-res ' + (c === 'W' ? 'green' : c === 'L' ? 'red' : '')}>{c === 'W' ? '✓ CASHED' : c === 'L' ? '✕ LOST' : 'PUSH'}</span>{(() => { const v = coverBy(r.g, r.side, finals); return <MgN m={v == null ? null : mode === 'pred' ? v : -v} result={c === 'P' ? 'Push' : c} /> })()}</span>}
          </div>
        </div>;
      })}
      {!rows.length && <p className="den-empty">No {mode === 'pred' ? 'Predators' : 'Prey'} {sport !== 'All' ? 'in ' + sport + ' ' : ''}{day && day.date === today ? 'on the slate tonight' : 'played that day'}.</p>}
    </div>
  </div>;
}

// Get Money tile: Predator & Prey plays (bet Predators + fade Prey, ATS record, money at $200 a play).
// Boss 12/4: the tile can cover several days (running 7 days): pass one date or a list.
export function usePredPreyRecord(day: string | string[], sport: string, revision?: number) {
  const [res, setRes] = useState<any>(null), beat = useFinals();
  const key = Array.isArray(day) ? day.join(',') : day;
  useEffect(() => { let live = true; api('predprey').then(r => live && setRes(r)).catch(() => { }); return () => { live = false } }, [revision, key]);
  return useMemo(() => {
    if (!res) return null;
    const want = new Set(Array.isArray(day) ? day : [day]);
    const book: Record<string, any> = {}; for (const f of res.recent || []) book[f.sport + ':' + f.eid] = f;
    const finals = withLive(book, (res.days || []).filter((x: any) => want.has(x.date)), g => { const v = res.lines?.[g.sport + ':' + g.eid]?.hsl ?? g.hsl; return v == null || v === '' ? null : Number(v) });
    const ds = (res.days || []).filter((x: any) => want.has(x.date)); if (!ds.length) return null;
    const rs = ds.flatMap((d: any) => [...rowsFor(d.games || [], 'pred', sport, d.date).filter(r => r.play).map(r => ['pred', r] as const), ...rowsFor(d.games || [], 'prey', sport, d.date).filter(r => r.play).map(r => ['prey', r] as const)]);
    if (!rs.length) return null;
    const t: any = { w: 0, l: 0, p: 0, net: 0, pending: 0, games: [] as any[] };
    // Boss 12/15 10:30 AM: Get Money tile taps open the games themselves (not the page)
    for (const [m, r] of rs) { const bs: 'away' | 'home' = m === 'pred' ? r.side : (r.side === 'away' ? 'home' : 'away'); const f = finals[r.g.sport + ':' + r.g.eid];
      const hsl = f?.home_spread != null ? Number(f.home_spread) : (r.g as any).hsl != null ? Number((r.g as any).hsl) : null; const ln = hsl == null ? null : bs === 'home' ? hsl : -hsl;
      const b0 = betResult(covered(r.g, r.side, finals), m); const by = coverBy(r.g, bs, finals);
      t.games.push({ date: ds.find((d: any) => (d.games || []).includes(r.g))?.date, sport: r.g.sport, pick: (bs === 'home' ? r.g.home : r.g.away) + (ln != null ? ' ' + (ln > 0 ? '+' : '') + ln : ''), matchup: r.g.away + ' at ' + r.g.home, result: b0 === 'P' ? 'Push' : b0 || '', by, note: m === 'pred' ? 'Predator' : 'Prey fade', start: r.g.start }) }
    for (const [m, r] of rs) {
      const b = betResult(covered(r.g, r.side, finals), m);
      if (b === 'W') { t.w++; t.net += WIN } else if (b === 'L') { t.l++; t.net -= RISK } else if (b === 'P') t.p++;
      else {
        // Boss 12/10: no-line finals are no action; games that haven't tipped aren't live
        const f = finals[r.g.sport + ':' + r.g.eid];
        if (f && f.home_spread == null) continue;
        if (r.g.start && Date.parse(r.g.start) > Date.now()) continue;
        t.pending++;
      }
    }
    return t;
  }, [res, key, sport, beat]);
}
