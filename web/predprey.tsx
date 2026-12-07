// Boss 11/30: KING OF THE JUNGLE (was the Lions Den) = Predator & Prey.
// Predator = best against the spread (76%+ on the full slate, top 4 per sport = the Den, 5 on a tie).
// Prey = worst against the spread (25% or worse, fade them; bottom 4 per sport = the Den).
// Kill switch: Predator out after 3 straight ATS losses, Prey out after 3 straight covers.
// Built daily by lcn.build_predator_prey -> pp:<date>. Old Den (Best/Worst Home/Away) lives in the retirement home until the 12/7 meeting.
// Layout (Boss 11/30): PREDATOR / PREY switch + TONIGHT / LAST NIGHT switch; picture on one side, 4 sport boxes (win % + money) on the other;
// then one row per team: Predator green / "at|vs" white / opponent yellow  (Prey red / bettor team sky purple),
// 6 dots for the last 6 games (solid = covered, empty = didn't), ATS record right, money on the last 6 at $200 a game under it.
import { useEffect, useMemo, useState } from 'react';
import { api } from './adapter.ts';
import { R } from './ranks.tsx';
import { SportMark } from './sporticons.tsx';

const SPORTS = ['CBB', 'NBA', 'CFB', 'NFL'];
const RISK = 20000, WIN = Math.round(20000 * 100 / 110); // $200 at -110 (we don't store the spread price on every game)
const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
const tone = (n: number) => n > 0 ? 'green' : n < 0 ? 'red' : '';
const md = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
// Boss 11/30: show the spread only on the team we bet (Predator = the team, Prey = the opponent). Crew price from the morning ESPN/DraftKings snapshot, closing line as a fallback.
const fmtLine = (v: any) => { const n = Number(v); if (v == null || v === '' || !isFinite(n)) return ''; return n === 0 ? 'PK' : (n > 0 ? '+' : '') + n };
function lineFor(g: G, side: 'away' | 'home', lines: Record<string, any>, finals: Record<string, any>) {
  const l = lines[g.sport + ':' + g.eid];
  if (l) return fmtLine(side === 'home' ? l.hsl : l.asl);
  const f = finals[g.sport + ':' + g.eid];
  if (f?.home_spread != null) return fmtLine(side === 'home' ? Number(f.home_spread) : -Number(f.home_spread));
  return '';
}
// Boss 12/3: gold lion = a true Predator ON THE ROAD covering by 5+ a game over its last 6 (CBB road Predators: 13-6 at 5+, 4-4 under; study:road_predator_cov5_20261203).
// CBB only: CFB road Predators covering 8+ went 6-16 and the NBA/NFL samples are too small.
export const isHunt = (g: { sport: string; neutral?: boolean }, side: 'away' | 'home', pp?: PP) => g.sport === 'CBB' && side === 'away' && !g.neutral && pp?.tag === 'Predator' && pp?.cov6 != null && Number(pp.cov6) >= 5;
const tip = (iso: string) => { try { return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) } catch { return '' } };

type PP = { tag?: string | null; ats?: string; pct?: number; last6?: string; den?: boolean; cov6?: number | null; rec6?: string | null };
type G = { sport: string; eid: string; start: string; away: string; home: string; neutral?: boolean; away_pp?: PP; home_pp?: PP };
type Mode = 'pred' | 'prey';
type Row = { g: G; side: 'away' | 'home'; team: string; opp: string; pp: PP; play: boolean };
// Boss 12/7: road side only. Predator on the road or Prey at home = the play (ROARING LION, gold lion); Predator at home / Prey on the road = PASS.
const isPlay = (side: 'away' | 'home', g: G, mode: Mode) => !!g.neutral || (mode === 'pred' ? side === 'away' : side === 'home');

// did the team on `side` cover? (null = not final / no line)
function covered(g: G, side: 'away' | 'home', finals: Record<string, any>) {
  const f = finals[g.sport + ':' + g.eid];
  if (!f || f.hscore == null || f.home_spread == null) return null;
  const hm = (Number(f.hscore) - Number(f.ascore)) + Number(f.home_spread);
  const m = side === 'home' ? hm : -hm;
  return m > 0 ? 'W' : m < 0 ? 'L' : 'P';
}
// our bet's result: Predator = we bet them; Prey = we fade them
const betResult = (c: string | null, mode: Mode) => c == null ? null : c === 'P' ? 'P' : mode === 'pred' ? c : (c === 'W' ? 'L' : 'W');
const money6 = (seq: string, mode: Mode) => seq.split('').reduce((t, c) => { const r = betResult(c, mode); return t + (r === 'W' ? WIN : r === 'L' ? -RISK : 0) }, 0);

function rowsFor(games: G[], mode: Mode, sport: string): Row[] {
  const want = mode === 'pred' ? 'Predator' : 'Prey';
  const out: Row[] = [];
  for (const g of games) {
    if (sport !== 'All' && g.sport !== sport) continue;
    if (g.away_pp?.tag === want) out.push({ g, side: 'away', team: g.away, opp: g.home, pp: g.away_pp, play: isPlay('away', g, mode) });
    if (g.home_pp?.tag === want) out.push({ g, side: 'home', team: g.home, opp: g.away, pp: g.home_pp, play: isPlay('home', g, mode) });
  }
  // Boss 12/1: chronological. Earliest tip on top; same tip -> King of the Jungle first, then the strongest signal.
  return out.sort((a, b) => String(a.g.start).localeCompare(String(b.g.start)) || Number(!!b.pp.den) - Number(!!a.pp.den) || (mode === 'pred' ? (b.pp.pct ?? 0) - (a.pp.pct ?? 0) : (a.pp.pct ?? 0) - (b.pp.pct ?? 0)));
}

// Boss 11/30: records per sport on the page (Get Money's tile = Predator + Prey together)
type Rc = { w: number; l: number; p: number; pend: number; net: number };
function recOf(games: G[], modes: Mode[], sp: string, finals: Record<string, any>): Rc {
  const t: Rc = { w: 0, l: 0, p: 0, pend: 0, net: 0 };
  for (const m of modes) for (const r of rowsFor(games, m, sp).filter(x => x.play)) {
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
  const [view, setView] = useState<'today' | 'last'>('today');
  useEffect(() => { if (initial) return; let live = true; api('predprey').then(r => { if (live) { setRes(r); setErr('') } }).catch(e => live && setErr(String(e?.message || e))); return () => { live = false } }, [revision]);

  const finals = useMemo(() => { const o: Record<string, any> = {}; for (const f of res?.recent || []) o[f.sport + ':' + f.eid] = f; return o }, [res]);
  if (err) return <div className="alert error" role="alert">King of the Jungle didn’t load: {err}</div>;
  if (!res) return <div className="empty"><h2>Loading the hunt…</h2></div>;

  const days: { date: string; games: G[] }[] = res.days || [];
  const day = view === 'today' ? days[0] : days[1];
  const rows = rowsFor(day?.games || [], mode, sport);
  const all = rowsFor(day?.games || [], mode, 'All');
  // Boss 11/30: the trophy boxes show Predator + Prey together for the night (same as Get Money): record, win %, money
  const box = (sp: string) => recOf(day?.games || [], ['pred', 'prey'], sp, finals);

  return <div className={'kj ' + mode}>
    <div className="kj-switches">
      <div className="kj-switch" role="tablist" aria-label="Predator or Prey">
        <button role="tab" aria-selected={mode === 'pred'} className={'pred' + (mode === 'pred' ? ' on' : '')} onClick={() => setMode('pred')}>PREDATOR</button>
        <button role="tab" aria-selected={mode === 'prey'} className={'prey' + (mode === 'prey' ? ' on' : '')} onClick={() => setMode('prey')}>PREY</button>
      </div>
      <div className="kj-switch" role="tablist" aria-label="Tonight or last night">
        <button role="tab" aria-selected={view === 'today'} className={view === 'today' ? 'on' : ''} onClick={() => setView('today')}>TONIGHT</button>
        <button role="tab" aria-selected={view === 'last'} className={view === 'last' ? 'on' : ''} onClick={() => setView('last')}>LAST NIGHT</button>
      </div>
    </div>

    <div className="kj-hero">
      <img className="kj-pic" key={mode} src={mode === 'pred' ? 'art/kotj-predator.webp' : 'art/kotj-prey.webp'} alt={mode === 'pred' ? 'The Predator' : 'The Prey'} />
      <div className="kj-boxes">
        {SPORTS.map(sp => {
          const t = box(sp), n = t.w + t.l;
          return <div key={sp} className={'kj-box' + (sport === sp ? ' sel' : '')}>
            <SportMark sport={sp} size={44} />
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
      const allDays = days.slice(view === 'today' ? 0 : 1);
      const row = (sp: string) => {
        const pr = recOf(g, ['pred'], sp, finals), py = recOf(g, ['prey'], sp, finals);
        const at = allDays.reduce((t, d) => add(t, recOf(d.games || [], ['pred', 'prey'], sp, finals)), { w: 0, l: 0, p: 0, pend: 0, net: 0 } as Rc);
        return <tr key={sp} className={sport === sp ? 'sel' : ''}><th>{sp === 'All' ? 'ALL' : sp}</th><RecCell r={pr} /><RecCell r={py} /><RecCell r={add(pr, py)} /><RecCell r={{ ...at, pend: 0 }} /></tr>;
      };
      return <table className="kj-recs">
        <thead><tr><th></th><th>PREDATOR</th><th>PREY</th><th>{view === 'today' ? 'TONIGHT' : 'LAST NIGHT'}</th><th>ALL TIME</th></tr></thead>
        <tbody>{[...SPORTS, 'All'].map(row)}</tbody>
      </table>;
    })()}

    <div className="kj-list-head">
      <h3>{mode === 'pred' ? 'Predators on the hunt' : 'Prey on the menu'} <span>{view === 'today' ? 'TONIGHT' : 'LAST NIGHT'}{day?.date ? ' · ' + md(day.date).toUpperCase() : ''}</span></h3>
      <small>{mode === 'pred' ? 'Bet them on the road' : 'Bet against them at home'} · home-side games are a pass · last 6 games · money at $200 a game</small>
    </div>
    <div className="kj-list">
      {rows.map(r => {
        const c = betResult(covered(r.g, r.side, finals), mode);
        const m6 = money6(String(r.pp.last6 || ''), mode);
        const word = r.side === 'away' && !r.g.neutral ? 'at' : 'vs';
        const tl = lineFor(r.g, r.side, res.lines || {}, finals), ol = lineFor(r.g, r.side === 'away' ? 'home' : 'away', res.lines || {}, finals);
        // Boss 12/7: ROARING LION = every road-side play (Predator on the road / Prey at home). Gold lion marks it.
        const hunt = r.play && !r.g.neutral;
        return <div key={r.g.sport + r.g.eid + r.side} className={'kj-row' + (!r.play ? ' pass' : '') + (c === 'W' ? ' w' : c === 'L' ? ' l' : '') + (hunt ? ' hunt' : '')}>
          {hunt ? <img className="kj-hunt" src="art/den-lion-gold.webp" alt="Roaring Lion" title="Roaring Lion: the play" /> : <SportMark sport={r.g.sport} size={46} />}
          <div className="kj-teams">
            <small>{tip(r.g.start)}{r.pp.den ? ' · 👑 KING OF THE JUNGLE' : ''}{hunt ? <span className="kj-hunt-tag"> · ROARING LION</span> : ''}{!r.play ? ' · PASS (home side)' : ''}</small>
            <b className="kj-team"><R t={r.team} s={r.g.sport} />{mode === 'pred' && tl && <span className="kj-line"> {tl}</span>}</b>
            <span className="kj-at">{word}</span>
            <b className="kj-opp"><R t={r.opp} s={r.g.sport} />{mode === 'prey' && ol && <span className="kj-line"> {ol}</span>}</b>
            <Dots seq={r.pp.last6} mode={mode} />
          </div>
          {/* Boss 12/1: big number = how much they beat (Predator) / miss (Prey) the spread by, avg of the last 6 */}
          {r.pp.cov6 != null && <div className={'kj-cov ' + (Number(r.pp.cov6) > 0 ? 'green' : Number(r.pp.cov6) < 0 ? 'red' : '')}>
            <strong>{Number(r.pp.cov6) > 0 ? '+' : ''}{Number(r.pp.cov6).toFixed(1)}</strong>
            <small>{mode === 'pred' ? 'COVERS BY' : 'LOSES ATS BY'}</small>
          </div>}
          <div className="kj-right">
            <em className={'kj-m6 ' + tone(m6)}>{usd(m6)}</em>
            <strong className="kj-rec6">{r.pp.rec6 || ''}</strong>
            <small>last 6{r.pp.ats ? ' · season ' + r.pp.ats : ''}</small>
            {c && <span className={'kj-res ' + (c === 'W' ? 'green' : c === 'L' ? 'red' : '')}>{c === 'W' ? '✓ CASHED' : c === 'L' ? '✕ LOST' : 'PUSH'}</span>}
          </div>
        </div>;
      })}
      {!rows.length && <p className="den-empty">No {mode === 'pred' ? 'Predators' : 'Prey'} {sport !== 'All' ? 'in ' + sport + ' ' : ''}{view === 'today' ? 'on the slate tonight' : 'played last night'}.</p>}
    </div>
  </div>;
}

// Get Money tile: Predator & Prey plays (bet Predators + fade Prey, ATS record, money at $200 a play).
// Boss 12/4: the tile can cover several days (running 7 days): pass one date or a list.
export function usePredPreyRecord(day: string | string[], sport: string, revision?: number) {
  const [res, setRes] = useState<any>(null);
  const key = Array.isArray(day) ? day.join(',') : day;
  useEffect(() => { let live = true; api('predprey').then(r => live && setRes(r)).catch(() => { }); return () => { live = false } }, [revision, key]);
  return useMemo(() => {
    if (!res) return null;
    const want = new Set(Array.isArray(day) ? day : [day]);
    const finals: Record<string, any> = {}; for (const f of res.recent || []) finals[f.sport + ':' + f.eid] = f;
    const ds = (res.days || []).filter((x: any) => want.has(x.date)); if (!ds.length) return null;
    const rs = ds.flatMap((d: any) => [...rowsFor(d.games || [], 'pred', sport).filter(r => r.play).map(r => ['pred', r] as const), ...rowsFor(d.games || [], 'prey', sport).filter(r => r.play).map(r => ['prey', r] as const)]);
    if (!rs.length) return null;
    const t = { w: 0, l: 0, p: 0, net: 0, pending: 0 };
    for (const [m, r] of rs) { const b = betResult(covered(r.g, r.side, finals), m); if (b === 'W') { t.w++; t.net += WIN } else if (b === 'L') { t.l++; t.net -= RISK } else if (b === 'P') t.p++; else t.pending++ }
    return t;
  }, [res, key, sport]);
}
