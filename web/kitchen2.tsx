// Cooking in the Kitchen in the paper-slip look (LIVE 12/17, Boss 5:27 AM "Take it live").
// Boss 12/16 9:18 PM: "whenever I pick the oven, it looks like you're opening the oven door to show me the picks, and the freezer looks like you're opening up the freezer."
// Same rules as kitchen.tsx: NBA only, teams make it off their last 10 first halves, the bet is the FULL-GAME spread, record fresh from 12/14.
// A game with an Oven team against a Freezer team shows in both and counts for both. No glows.
import HotCold from './hotcold.tsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from './adapter.ts';
import { useBadgeMap } from './badges.ts';
import { useConflicts, shortTeam } from './conflicts.ts';
import { fetchGames, findGame, evalPick, type Game } from './live.tsx';
import { tip, usd, md, WIN, RISK } from './predprey.tsx';
import { sameTeam } from '../src/lib/den-lines';
import { Box } from './getmoney2.tsx';
import { useFinals, withLive } from './livefinals.ts';
import { CREW, Scoreboard, Team, minus, num } from './slips.tsx';

const FRESH = '2026-12-14', back = (d: string) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() - 1); return t.toISOString().slice(0, 10) };
type Mode = 'oven' | 'freezer';
type T = { team: string; w: number; l: number; p: number; n: number; cov: number; led: number; seq: string };
type G = { sport: string; eid: string; start: string; away: string; home: string; away_tag?: string | null; home_tag?: string | null; side?: 'away' | 'home' | null; play?: string | null; why: string };
type R3 = { w: number; l: number; p: number };
const n = (r: R3) => r.w + r.l, net = (r: R3) => r.w * WIN - r.l * RISK, rc = (r: R3) => r.w + '–' + r.l + (r.p ? '–' + r.p : ''), tone = (x: number) => x > 0 ? 'green' : x < 0 ? 'red' : '';
const tagOf = (g: G, s: 'away' | 'home') => g[(s + '_tag') as 'away_tag'] || '', other = (s: 'away' | 'home') => s === 'away' ? 'home' as const : 'away' as const;
const inMode = (g: G, m: Mode) => g.away_tag === m || g.home_tag === m;
/** The bet counts for the Oven when we bet an Oven team, for the Freezer when we bet against a Freezer team. */
const counts = (g: G, m: Mode) => !!g.side && (m === 'oven' ? tagOf(g, g.side) === 'oven' : tagOf(g, other(g.side)) === 'freezer');
const fmt = (v: any) => { const x = Number(v); return v == null || v === '' || !isFinite(x) ? '' : x === 0 ? 'PK' : (x > 0 ? '+' : '') + x };
const Dots = ({ seq }: { seq?: string }) => <span className="jg-dots kt2-dots" role="img" aria-label={'Last ten first halves: ' + [...String(seq || '')].filter(c => c === 'W').length + ' covers'}>{String(seq || '').padEnd(10, '-').slice(0, 10).split('').map((c, i) => <i key={i} className={c === 'W' ? 'on' : c === '-' ? 'none' : ''} />)}</span>;

const Faces = ({ fs }: { fs: [string, string][] }) => <div className="slp-crew">{fs.length ? fs.map(([label, f]) => <span key={f}><img src={'art/face-' + f + '.webp?v=2'} alt={label} title={label} /></span>) : <em>Nobody</em>}</div>;
function Side({ name, date, tag, t, bet }: { name: string; date: string; tag: string; t?: T; bet?: boolean }) {
  return <div className={'jg-side' + (bet ? ' bet' : '')}>
    <span className={'jg-role ' + tag}>{tag === 'oven' ? <><img className="jg-beast" src="art/icon-steak.webp" alt="" />Oven</> : tag === 'freezer' ? <><img className="jg-beast" src="art/icon-icepick.webp" alt="" />Freezer</> : 'Opponent'}</span>
    <b className="jg-name"><Team name={name} sport="NBA" date={date} /></b>
    {t && <><Dots seq={t.seq} /><dl><div><dt>1st half</dt><dd>{t.w}–{t.l}{t.p ? '–' + t.p : ''}</dd></div><div><dt>{Number(t.cov) < 0 ? 'Misses by' : 'Covers by'}</dt><dd>{num(Number(t.cov))}</dd></div></dl></>}
  </div>;
}

function Plate({ g, mode, date, when, game, line, stat, picks, warn }: { g: G; mode: Mode; date: string; when?: string; game: Game | null; line: string; stat: Record<string, T>; picks: any[]; warn: string }) {
  useBadgeMap();
  const side = g.side || (tagOf(g, 'away') === mode ? 'away' : 'home'), opp = other(side), team = g[side], foe = g[opp], pass = !g.side;
  const pk = { pick: team + (line === 'PK' ? ' +0' : ' ' + line), market: 'Spread' }, s = line ? evalPick(pk.pick, 'Spread', game) : '';
  const done = s === 'Push' ? 'Pushed' : s !== 'W' && s !== 'L' ? '' : mode === 'oven' ? (s === 'W' ? 'The Oven cooked' : 'The Oven burnt it') : s === 'W' ? 'The Freezer stayed cold' : 'The Freezer thawed out';
  const faces = (t: string): [string, string][] => CREW.filter(([a]) => picks.some(p => p.analyst === a && sameTeam(String(p.selection).replace(/\s+(ML|PK|[-+]?\d+(\.\d+)?)$/i, ''), t))).map(([, label, f]) => [label, f]);
  return <article className={'slp ' + (mode === 'oven' ? 'oven' : 'frz')}>
    <div className="slp-top"><div><div className="slp-when"><span className="slp-ball" aria-hidden="true">🏀</span><span className="slp-tag NBA">NBA</span><b>{when || tip(g.start)}</b></div>
      <p className="jg-call">{pass ? 'Passed' : done || (mode === 'oven' ? 'Bet the Oven team' : 'Bet against the Freezer team')}</p></div>
      <div className="slp-line"><span className="slp-num">{minus(line) || '–'}</span><span>{line ? '−110' : 'No line'}</span></div></div>
    <Box p={pk} g={game} s={s} team={team} cash={pass ? 'No bet' : s === 'W' ? usd(WIN) : s === 'L' ? usd(-RISK) : ''} />
    {!line && game && game.state !== 'pre' && <div className="slp-res p"><span>No line, no bet</span><Scoreboard g={game} team={team} /></div>}
    <div className="jg-vs"><Side name={team} date={date} tag={tagOf(g, side)} t={stat[team]} bet /><strong>VS</strong><Side name={foe} date={date} tag={tagOf(g, opp)} t={stat[foe]} /></div>
    {faces(team).length + faces(foe).length > 0 && <div className="kt2-crew"><Faces fs={faces(team)} /><Faces fs={faces(foe)} /></div>}
    {warn && <p className="slp-warn">⚠️ {warn}</p>}
  </article>;
}

// Boss 12/16 9:26 PM: the drawn doors looked like "an upside down notepad". These are filmed: a 3D stove and a 3D freezer (art-source/kitchen-3d), 20 frames each, shut to open.
const LAST = 19, reel: Partial<Record<Mode, Promise<HTMLImageElement[]>>> = {};
const pic = (m: Mode, f: string) => 'art/k3-' + m + '-' + f + '.webp?v=2';
const load = (src: string) => { const i = new Image(); i.src = src; return i.decode().then(() => i, () => i) };
const film = (m: Mode) => reel[m] ||= Promise.all([load(pic(m, 'shut')), ...Array.from({ length: LAST - 1 }, (_, i) => load(pic(m, String(i + 1).padStart(2, '0')))), load(pic(m, 'open'))]);
function Film({ mode, open, onSettled }: { mode: Mode; open: boolean; onSettled: (open: boolean) => void }) {
  const cv = useRef<HTMLCanvasElement>(null), at = useRef(0), was = useRef(mode);
  useEffect(() => { film('oven').then(() => film('freezer')) }, []);
  useEffect(() => { let raf = 0, live = true; if (was.current !== mode) { was.current = mode; at.current = 0 } const goal = open ? LAST : 0; onSettled(false);
    film(mode).then(fs => { if (!live) return; const c = cv.current!, x = c.getContext('2d')!, draw = (i: number) => { const f = fs[i]; if (f.naturalWidth) x.drawImage(f, 0, 0, c.width, c.height) };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) at.current = goal; draw(Math.round(at.current)); let t0 = performance.now();
      const step = (t: number) => { if (!live) return; const d = Math.max(0, t - t0) / 1000 * (open ? 17 : 38); t0 = t; at.current = open ? Math.min(goal, at.current + d) : Math.max(goal, at.current - d); draw(Math.round(at.current)); if (at.current !== goal) raf = requestAnimationFrame(step); else if (open) onSettled(true) }; raf = requestAnimationFrame(step) });
    return () => { live = false; cancelAnimationFrame(raf) } }, [mode, open]);
  return <><img src={pic(mode, 'shut')} alt={mode === 'oven' ? 'A steel stove with red knobs' : 'A steel double-door freezer'} /><canvas key={mode} ref={cv} width={1440} height={810} aria-hidden="true" /></>;
}

export default function Kitchen2({ revision }: { revision?: number }) {
  const [res, setRes] = useState<any>(null), [book, setBook] = useState<any[]>([]), [lines, setLines] = useState<any>({}), [err, setErr] = useState(''), [sel, setSel] = useState('');
  const [mode, setMode] = useState<Mode>('oven'), [open, setOpen] = useState(false), stage = useRef<HTMLDivElement>(null), touched = useRef(false), timer = useRef<any>(null), [inside, setInside] = useState(false), [cols, setCols] = useState(1);
  const clash = useConflicts(revision), beat = useFinals();
  useEffect(() => { let on = true; api('kitchen').then(r => on && setRes(r)).catch(e => on && setErr(String(e?.message || e))); api('kitchen_record').then(r => on && Array.isArray(r) && setBook(r)).catch(() => { }); api('predprey').then(r => on && setLines(r?.lines || {})).catch(() => { }); return () => { on = false } }, [revision]);
  const finals = useMemo(() => { const o: Record<string, any> = {}; for (const f of res?.finals || []) o[f.sport + ':' + f.eid] = f;
    return withLive(o, (res?.days || []).slice(0, 2), g => { const v = lines[g.sport + ':' + g.eid]?.hsl; return v == null || v === '' ? null : Number(v) }) }, [res, lines, beat]);
  const days: any[] = (res?.days || []).filter((d: any) => d.date >= FRESH), today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  // Boss 12/17 3:07 AM: the "last days" box opens every game from all the days on the page
  const every = sel === 'all' && days.length > 0, day = days.find(d => d.date === sel) || days[0], date = day?.date || today;
  // each shown day keeps its own scores, so a slip never reads another night's game. Today refreshes every 2 minutes, settled days load once.
  const [scores, setScores] = useState<Record<string, Record<string, Game>>>({}), want = (every ? days.map(d => d.date) : day ? [date] : []).join();
  useEffect(() => { let on = true; for (const d of want.split(',').filter(Boolean)) if (d >= back(today) || !scores[d]) fetchGames(d).then(v => { if (on && Object.keys(v).length) setScores(o => ({ ...o, [d]: v })) }).catch(() => { }); return () => { on = false } }, [want, beat]);
  // the Oven opens by itself the first time it's on the screen; after that the doors only move when he picks one
  useEffect(() => { const el = stage.current; if (!el || touched.current) return; const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && !touched.current) { touched.current = true; timer.current = setTimeout(() => setOpen(true), 450); io.disconnect() } }, { threshold: .3 }); io.observe(el); return () => io.disconnect() }, [!!res]);
  useEffect(() => { const el = stage.current; if (!el) return; const ro = new ResizeObserver(() => setCols(el.clientWidth >= 1000 ? 3 : el.clientWidth >= 660 ? 2 : 1)); ro.observe(el); return () => ro.disconnect() }, [!!res]);
  if (err) return <p className="slp-none">The Kitchen didn’t load: {err}</p>;
  if (!res || !day) return <p className="slp-none">Preheating…</p>;

  const show = (m: Mode) => { touched.current = true; clearTimeout(timer.current); const el = stage.current, top = el?.getBoundingClientRect().top ?? 0;
    if (m !== mode) { setOpen(false); timer.current = setTimeout(() => { setMode(m); timer.current = setTimeout(() => setOpen(true), 90) }, open ? 640 : 60) } else setOpen(!open || top > innerHeight * .6);
    if (el && (top > innerHeight * .45 || top < 0)) window.scrollBy({ top: top - 110, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) };
  const nba = (d: any): G[] => (d.games || []).filter((g: G) => g.sport === 'NBA');
  const lineOf = (g: G, s: 'away' | 'home') => { const l = lines[g.sport + ':' + g.eid], f = finals[g.sport + ':' + g.eid]; const h = f?.home_spread ?? (l?.hsl === '' ? null : l?.hsl); return h == null ? '' : fmt(s === 'home' ? Number(h) : -Number(h)) };
  // ESPN first; if it has nothing (an old night, a bad pull) the slip shows the book's own final, so a slip always agrees with the record
  const gameOf = (g: G, on: string): Game | null => { const e = findGame(scores[on] || {}, g.sport, g.away + ' at ' + g.home) as Game | null; if (e && (e.state !== 'pre' || on >= today)) return e;
    const f = (res.finals || []).find((x: any) => x.sport === g.sport && String(x.eid) === String(g.eid)), ab = (t: string) => t.split(' ').pop()!; return f?.hscore == null ? e : { away: g.away, home: g.home, awayAbbr: ab(g.away), homeAbbr: ab(g.home), as: Number(f.ascore), hs: Number(f.hscore), state: 'post', detail: 'Final', start: g.start } as any };
  const res1 = (g: G) => { const f = finals[g.sport + ':' + g.eid]; if (!g.side || !f || f.hscore == null || f.home_spread == null) return ''; const m = (Number(f.hscore) - Number(f.ascore) + Number(f.home_spread)) * (g.side === 'home' ? 1 : -1); return m > 0 ? 'W' : m < 0 ? 'L' : 'P' };
  const recOn = (ds: any[], m: Mode) => { const r = { w: 0, l: 0, p: 0 }; for (const d of ds) for (const g of nba(d)) if (counts(g, m)) { const x = res1(g); if (x === 'W') r.w++; else if (x === 'L') r.l++; else if (x === 'P') r.p++ } return r };
  // older than the days on the page: settled days from the book
  const since = (m: Mode) => { const r = recOn(days, m), first = days[days.length - 1].date; for (const [d, k, w, l, p] of book) if (k === m && d >= FRESH && d < first) { r.w += w; r.l += l; r.p += p } return r };
  const statOf = (d: any) => { const o: Record<string, T> = {}; for (const k of ['oven', 'freezer']) for (const t of d.sports?.NBA?.[k] || []) o[t.team] = t; return o }, stats: Record<string, Record<string, T>> = Object.fromEntries(days.map(d => [d.date, statOf(d)]));
  const list = (every ? days : [day]).flatMap(d => nba(d).filter(g => inMode(g, mode)).map(g => ({ g, on: String(d.date) })).sort((a, b) => String(a.g.start).localeCompare(String(b.g.start)) || a.g.eid.localeCompare(b.g.eid)));
  const picksOn = (g: G, on: string) => (res.picks || []).filter((p: any) => p.date === on && p.sport === g.sport && p.matchup.split(/\s+at\s+/).every((t: string) => sameTeam(t, g.away) || sameTeam(t, g.home)));
  const warn = (g: G, on: string) => { if (!g.side) return ''; const xs = clash(on, g.sport, g.eid, g[g.side], 'Cooking in the Kitchen'); return xs.length ? xs.map(x => x.list + ' is on ' + shortTeam(x.team)).join(', ') + ': the other side' : '' };
  const span = 'Last ' + days.length + (days.length === 1 ? ' day' : ' days'), lab = every ? span : date === today ? 'Tonight' : md(date), when = every ? 'those days' : date === today ? 'tonight' : 'that day', nm = (m: Mode) => m === 'oven' ? 'The Oven' : 'The Freezer', shown = every ? days : [day], tr = recOn(shown, mode);
  const Corner = ({ m }: { m: Mode }) => { const a = since(m), b = recOn(shown, m), on = open && mode === m, c = shown.flatMap(nba).filter(g => inMode(g, m)).length;
    return <button type="button" className={'jg-corner kt2-corner ' + m} aria-expanded={on} aria-controls="kitchen-door" onClick={() => show(m)}><img src={'art/kitchen-' + m + '.webp?v=2'} alt={m === 'oven' ? 'Johnny Biz working the stove' : 'Uncle Paulie laid up on top of the freezer'} /><span className="kt2-in"><strong className="kt2-nm">{nm(m)}</strong>
      <span className="jg-recs"><span><span>Since December 14</span><strong>{n(a) ? rc(a) : 'No plays'}</strong>{n(a) ? <b><em className={tone(net(a))}>{usd(net(a))}</em> at {Math.round(100 * a.w / n(a))}%</b> : null}</span>
        <span><span>{lab}</span><strong>{n(b) ? rc(b) : c ? c + (c === 1 ? ' game' : ' games') : 'Empty'}</strong>{n(b) ? <b><em className={tone(net(b))}>{usd(net(b))}</em></b> : null}</span></span>
      <span className="kt2-go">{on ? 'Shut it' : 'Open it'}</span></span></button> };
  const Menu = ({ m }: { m: Mode }) => { const xs: T[] = [...(days[0].sports?.NBA?.[m] || [])].sort((a, b) => m === 'oven' ? b.cov - a.cov : a.cov - b.cov);
    return <div><h2 className="gmx-h"><HotCold kind={m === 'oven' ? 'hot' : 'cold'}>{m === 'oven' ? 'Who’s Hot' : 'Who’s Cold'}</HotCold></h2><p className="jg-note">{m === 'oven' ? 'Best' : 'Worst'} first-half teams over their last 10 games.</p>
      <ol className={'kt2-menu ' + m}>{xs.map(t => <li key={t.team}><b>{t.team}</b><Dots seq={t.seq} /><span>{t.w}–{t.l}{t.p ? '–' + t.p : ''}</span><em>{t.cov > 0 ? '+' : '−'}{num(t.cov)}</em></li>)}</ol></div> };
  return <section className="slips gmx jg kt2">
    <h2 className="jg-title">Cooking in the Kitchen</h2>
    <div className="jg-face">{Corner({ m: 'oven' })}<strong className="jg-big">OR</strong>{Corner({ m: 'freezer' })}</div>
    <div className="slp-days jg-days" role="group" aria-label="Pick a day">{days.length > 1 && <button type="button" aria-pressed={every} onClick={() => setSel('all')}>{span}{(['oven', 'freezer'] as Mode[]).map(m => { const r = recOn(days, m); return <span key={m}>{nm(m).slice(4)} <strong>{n(r) ? rc(r) : '–'}</strong></span> })}</button>}{days.map(d => <button key={d.date} type="button" aria-pressed={!every && date === d.date} onClick={() => setSel(d.date)}>{d.date === today ? 'Tonight' : md(d.date)}{(['oven', 'freezer'] as Mode[]).map(m => { const r = recOn([d], m); return <span key={m}>{nm(m).slice(4)} <strong>{n(r) ? rc(r) : '–'}</strong></span> })}</button>)}</div>
    <div className="k3-head"><h2 className="gmx-h"><HotCold key={mode} kind={mode === 'oven' ? 'hot' : 'cold'}>{nm(mode)}</HotCold> <span>{lab} {n(tr) ? rc(tr) + ', ' + usd(net(tr)) : list.length + (list.length === 1 ? ' game' : ' games')}</span></h2><p className="jg-note">{mode === 'oven' ? 'Hot first-half teams. Bet them on the full-game spread.' : 'Ice-cold first-half teams. Bet against them on the full-game spread.'}</p></div>
    <div ref={stage} className={'k3 ' + mode + (open ? ' open' : '') + (inside ? ' in' : '')}>
      <div className="k3-film"><Film mode={mode} open={open} onSettled={setInside} />{!open && <button type="button" className="k3-tap" aria-label={'Open ' + nm(mode)} onClick={() => show(mode)}><span>Open it</span></button>}</div>
      {inside && <div className="k3-racks" id="kitchen-door">{list.length ? Array.from({ length: Math.ceil(list.length / cols) }, (_, r) => <div className="k3-bay" key={r} style={{ gridTemplateColumns: 'repeat(' + cols + ',minmax(0,1fr))', animationDelay: Math.min(r, 3) * 90 + 'ms' }}>{list.slice(r * cols, r * cols + cols).map(({ g, on }) => <Plate key={on + g.eid} g={g} mode={mode} date={on} game={gameOf(g, on)} when={every && on !== today ? md(on).replace(/^\w+, /, '') : ''} line={lineOf(g, g.side || (tagOf(g, 'away') === mode ? 'away' : 'home'))} stat={stats[on]} picks={picksOn(g, on)} warn={warn(g, on)} />)}</div>) : <div className="k3-bay"><p className="ko-empty">{mode === 'oven' ? 'Nothing in the Oven ' : 'Nothing in the Freezer '}{when}.</p></div>}</div>}
    </div>
    <div className="gmx-two">{Menu({ m: 'oven' })}{Menu({ m: 'freezer' })}</div>
  </section>;
}
