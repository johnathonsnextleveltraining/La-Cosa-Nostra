// Get Money in the paper-slip look (mockup for Boss, 12/16). Same data as getmoney.tsx, new layout:
// his own tickets first, then the crew in their fixed seats next to the lists + badges, then every other game.
// Paper color = the list a game is on: cream = Short List, baby blue = Stacking Chips, gray = neither. No glows.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { crew, offset, summarize } from '../src/lib/engine';
import { sameTeam } from '../src/lib/den-lines';
import { SPORT_EMOJI } from './sportemoji.ts';
import { useBadgeMap, badgesFor } from './badges.ts';
import { useLiveData, findGame, evalPick, evalH1, pickMargin, type Game } from './live.tsx';
import { teamOf, ouOf } from './shortlist.tsx';
import { CREW, Team, Lock, minus, num } from './slips.tsx';
import { AnalystSheet, DenCrown, BOSSPIC, SHORT, pic, money, winOf, riskOf, oddsText, timeText, legsOf, yard, themed, ORANGE, isTue, gmDays, gmSpan } from './getmoney.tsx';
import GmKey from './gmkey.tsx';

const BOSS = 'Johnny Biz', MK = ['Spread', 'Total', 'ML'];
const tone = (n: number) => n > 0 ? 'green' : n < 0 ? 'red' : '';
const isV = (p: any) => /void/i.test(String(p.result || '')) || /^(pass|void)/i.test(String(p.status || ''));
const FACE: Record<string, string> = Object.fromEntries(CREW.map(([a, , f]) => [a, f]));
const lineOf = (p: any) => /^(.* )?ML\b/i.test(p.pick) || p.market === 'ML' ? 'ML' : (String(p.pick).replace(/\s*\(.*\)$/, '').match(/([+-]?\d+(?:\.\d+)?)\s*$/) || [])[1] || '';

/** Arrow box (live) or check / X box (final) for one pick. */
function Box({ p, g, s, cash, small }: { p: any; g: Game | null; s: string; cash?: string; small?: any }) {
  const half = /^[12]H /.test(p.market), m = half ? null : pickMargin(p.pick, p.market, g), fin = ['W', 'L', 'Push'].includes(s);
  const cls = fin ? (s === 'W' ? 'w' : s === 'L' ? 'l' : 'p') : 'live ' + (s === 'up' ? 'up' : s === 'down' ? 'down' : '');
  const score = g && g.state !== 'pre' ? g.awayAbbr + ' ' + g.as + ', ' + g.homeAbbr + ' ' + g.hs : '';
  if (!fin && g?.state !== 'in') return null;
  return <div className={'slp-res ' + cls}>
    {fin ? <><span>{s === 'W' ? '✓' : s === 'L' ? '✕' : '∞'}</span><span>{s === 'Push' ? 'Push' : (s === 'W' ? 'Won' : 'Lost') + (m == null ? '' : ' by ' + num(m))}{score && <small>Final {score}</small>}</span>{cash && <span>{cash}</span>}</>
      : <><span>{score}<small>{g!.detail}{small}</small></span><span className="slp-arrow">{(s === 'up' || s === 'down') && <svg aria-hidden="true" viewBox="0 0 20 22"><path d={s === 'up' ? 'M10 1 19 11h-5.5v10h-7V11H1z' : 'M10 21 1 11h5.5V1h7v10H19z'} fill="currentColor" /></svg>}{m != null ? num(m) : ''}</span></>}
  </div>;
}

type Row = { p: any; g: Game | null; s: string };
/** Every pick on a game, one colored row per side. */
function Picks({ rows }: { rows: Row[] }) {
  const by = new Map<string, Row & { who: string[] }>();
  for (const r of rows) { const k = r.p.market + '|' + String(r.p.pick).toLowerCase(); const v = by.get(k) || { ...r, who: [] }; if (!v.who.includes(r.p.analyst)) v.who.push(r.p.analyst); by.set(k, v) }
  const list = [...by.values()].sort((a, b) => MK.indexOf(a.p.market) - MK.indexOf(b.p.market) || b.who.length - a.who.length);
  return <div className="gmx-picks">{list.map((r, i) => { const m = /^[12]H /.test(r.p.market) ? null : pickMargin(r.p.pick, r.p.market, r.g), fin = ['W', 'L', 'Push'].includes(r.s);
    return <div key={i} className={'gmx-pick ' + (r.s === 'W' ? 'w' : r.s === 'L' ? 'l' : r.s === 'up' ? 'up' : r.s === 'down' ? 'down' : '')}>
      {r.s && <span className="gmx-st">{fin ? (r.s === 'W' ? '✓' : r.s === 'L' ? '✕' : '∞') : r.s === 'up' ? '▲' : r.s === 'down' ? '▼' : '='}{m != null && <small>{num(m)}</small>}</span>}
      <span className="gmx-pk"><b>{minus(r.p.pick)}</b><small>{minus(oddsText(r.p.odds))}</small></span>
      <span className="gmx-who">{r.who.map(n => n === BOSS ? <DenCrown key={n} size={24} /> : FACE[n] ? <img key={n} src={'art/face-' + FACE[n] + '.webp'} alt={SHORT[n]} title={SHORT[n]} /> : null)}</span></div> })}</div>;
}
const paperOf = (date: string, sport: string, teams: string[]) => { const ks = teams.flatMap(t => badgesFor(date, sport, t).map(b => b.k)); return ks.includes('short') ? '' : ks.includes('chips') ? ' blue' : ' plain' };
const When = ({ sport, g }: { sport: string; g: Game | null }) => <div className="slp-when"><span className="slp-ball" aria-hidden="true">{SPORT_EMOJI[sport] || '🏀'}</span><span className={'slp-tag ' + sport}>{sport}</span>{g?.start && <b>{timeText(g.start)}</b>}</div>;

/** One of the Boss's tickets. */
function Mine({ r, rows, date, locks }: { r: Row; rows: Row[]; date: string; locks: Set<string> }) {
  useBadgeMap(); const { p, g, s } = r, [open, setOpen] = useState(false), el = useRef<HTMLElement>(null);
  const ends = String(p.matchup).split(/\s+at\s+/), ou = ouOf(p.pick), half = (p.market.match(/^[12]H/) || [])[0], team = teamOf(String(p.pick).replace(/\s*\(.*\)$/, '')), road = !!team && sameTeam(team, ends[0] || ''), opp = team ? (road ? ends[1] : ends[0]) : '';
  const ticket = /^(Parlay|Teaser)$/.test(p.market);
  const on = rows.filter(x => x.p.analyst !== BOSS && x.p.market === p.market && (ou ? ouOf(x.p.pick) === ou : !ouOf(x.p.pick) && sameTeam(teamOf(x.p.pick), team)));
  const line = lineOf(p), others = rows.filter(x => x.p.analyst !== BOSS);
  useLayoutEffect(() => { const a = el.current; if (!a) return; let w = 0;
    const fit = () => { const h = a.querySelector('.slp-team') as HTMLElement, n = a.querySelector('.slp-num') as HTMLElement; if (!h || !n) return; n.style.fontSize = h.style.fontSize = ''; h.classList.remove('one'); if (!h.querySelector('.slp-b')) return; h.classList.add('one'); const ok = () => h.scrollWidth <= h.clientWidth;
      for (let z = 46; z > 28 && !ok();) n.style.fontSize = (z -= 2) + 'px'; for (let z = 25; z > 20 && !ok();) h.style.fontSize = (z -= 1) + 'px'; if (!ok()) { h.classList.remove('one'); h.style.fontSize = ''; n.style.fontSize = '36px' } };
    fit(); w = a.clientWidth; document.fonts?.ready.then(fit); const ro = new ResizeObserver(() => { if (a.clientWidth !== w) { w = a.clientWidth; fit() } }); ro.observe(a); return () => ro.disconnect() });
  if (ticket) return <article className="slp plain"><div className="slp-when"><span className="slp-tag">{p.market}</span></div><ul className="gmx-legs">{String(p.pick).split(' | ').map((l, i) => <li key={i}>{minus(l)}</li>)}</ul><Box p={p} g={null} s={s} cash={money(p.net ?? 0)} /><div className="slp-mine"><Crown />{money(riskOf(p)).slice(1)} to win {money(winOf(p)).slice(1)}</div></article>;
  return <article className={'slp' + paperOf(date, p.sport, [team])} ref={el}>
    <div className="slp-top"><div><When sport={p.sport} g={g} />
      <p className="slp-team" role="heading" aria-level={3}><Team name={ou ? (ou === 'over' ? 'Over' : 'Under') : team} sport={p.sport} date={date} /></p>
      <div className="slp-game">{opp ? <>{road ? 'at ' : 'vs '}<Team name={opp} sport={p.sport} date={date} fadeOnly /></> : p.matchup}{half ? ', ' + (half === '1H' ? 'first' : 'second') + ' half' : ''}</div></div>
      <div className="slp-line"><span className="slp-num">{minus(line)}</span><span>{minus(oddsText(p.odds))}</span></div></div>
    <Box p={p} g={g} s={s} cash={money(p.net ?? (s === 'W' ? winOf(p) : s === 'L' ? -riskOf(p) : 0))} />
    {on.length > 0 && <div className="slp-crew">{CREW.filter(([a]) => on.some(x => x.p.analyst === a)).map(([a, label, f]) => <span key={f}><img src={'art/face-' + f + '.webp'} alt={label} title={label} />{on.some(x => x.p.analyst === a && locks.has([date, x.p.matchup, x.p.market, x.p.pick, a].join('|'))) && <Lock />}</span>)}</div>}
    {others.length > 0 && <><button type="button" className="gmx-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide the crew’s picks' : 'See the crew’s ' + others.length + (others.length === 1 ? ' pick' : ' picks')}</button>{open && <Picks rows={others} />}</>}
    <div className="slp-mine"><Crown />{p.leg ? 'Part of a ' + p.leg + '-leg ticket' : money(riskOf(p)).slice(1) + ' to win ' + money(winOf(p)).slice(1)}</div>
  </article>;
}
const Crown = () => <svg aria-hidden="true" viewBox="0 0 24 18" width="30"><path d="M2 16 1 4l6 5 5-8 5 8 6-5-1 12z" fill="#b57a12" /></svg>;

/** Any other game on the board. Live games open on their own. */
function GameSlip({ x, date }: { x: { sport: string; matchup: string; g: Game | null; rows: Row[] }; date: string }) {
  useBadgeMap(); const g = x.g, [o, setO] = useState<boolean | null>(null), open = o ?? g?.state === 'in', ends = x.matchup.split(/\s+at\s+/), on = g && g.state !== 'pre';
  const fin = x.rows.every(r => ['W', 'L', 'Push'].includes(r.s));
  const up = x.rows.filter(r => r.s === 'W' || r.s === 'up').length, dn = x.rows.filter(r => r.s === 'L' || r.s === 'down').length, n = x.rows.length;
  const T = ({ name, pts, win }: { name: string; pts: number; win: boolean }) => <div className={'gmx-t' + (on && !win ? ' off' : '')}><span><Team name={name} sport={x.sport} date={date} /></span>{on && <strong>{pts}</strong>}</div>;
  return <article className={'slp' + paperOf(date, x.sport, ends)}>
    <div className="gmx-gh"><When sport={x.sport} g={on ? null : g} />{g?.state === 'in' ? <b className="gmx-live">{g.detail}</b> : g?.state === 'post' ? <b>Final</b> : null}</div>
    <T name={ends[0]} pts={g?.as || 0} win={!on || g!.as >= g!.hs} /><T name={ends[1] || ''} pts={g?.hs || 0} win={!on || g!.hs >= g!.as} />
    {open ? <Picks rows={x.rows} /> : null}
    <button type="button" className="gmx-more" aria-expanded={open} onClick={() => setO(!open)}>{open ? 'Hide picks' : n + (n === 1 ? ' pick' : ' picks') + (up || dn ? ', ' + up + (fin ? ' won, ' : ' cashing, ') + dn + (fin ? ' lost' : ' losing') : '')}</button>
  </article>;
}

const SEAT: Record<string, string> = { 'Tommy Sharp': 'p0', 'Uncle Paulie': 'p1', 'Nino Brown': 'p2', 'Hova Da God': 'p3', "G' Money": 'p4', 'Big Tony': 'p5', [BOSS]: 'pb' };
export default function GetMoney2({ data, sport, setSport, view: pv, setView: psv, tiles }: { data: any; sport: string; setSport: (s: string) => void; view?: string; setView?: (v: string) => void; tiles: (days: string[]) => any }) {
  const [lv, setLv] = useState(''), today = data.date, view = (pv ?? lv) || today, setView = psv ?? setLv, week = view === '7d', live = view === today;
  const { games, stamp, reload } = useLiveData(week ? today : view, live ? 60000 : 3600000);
  const [past, setPast] = useState<{ d: string; rows: any[] }>({ d: '', rows: [] }), [sheet, setSheet] = useState(''), [locks, setLocks] = useState<Set<string>>(new Set());
  useEffect(() => { let on = true; fetch('/api/sl-crew').then(r => r.json()).then(v => on && Array.isArray(v) && setLocks(new Set(v.filter(x => x[6]).map(x => [x[0], x[2], x[3], x[4], x[5]].join('|'))))).catch(() => { }); return () => { on = false } }, [data.revision]);
  useEffect(() => { if (live || week) return; let on = true; fetch('/api/day?date=' + view).then(r => r.json()).then(v => on && setPast({ d: view, rows: Array.isArray(v) ? v : [] })).catch(() => { }); return () => { on = false } }, [view, data.revision]);
  const fits = (p: any) => sport === 'All' || p.sport === sport || (p.analyst === BOSS && /^(Parlay|Teaser)$/.test(p.market));
  const src: any[] = live ? data.current || [] : week ? [] as any[] : past.d === view ? past.rows : [];
  const all: Row[] = useMemo(() => (src as any[]).filter((p: any) => [...crew, BOSS].includes(p.analyst) && !isV(p) && fits(p)).flatMap(p => MK.includes(p.market) || /^[12]H /.test(p.market) || !live ? [p] : legsOf(p).length ? legsOf(p) : [p]).map(p => { const g = findGame(games, p.sport, p.matchup) as Game | null; return { p, g, s: p.result || (/^1H /.test(p.market) ? evalH1(p.pick, p.market, g) : /^2H /.test(p.market) || !MK.includes(p.market) ? '' : evalPick(p.pick, p.market, g)) } }), [src, games, sport]);
  const order = (g: Game | null) => !g ? 2 : g.state === 'in' ? 0 : g.state === 'pre' ? 1 : 3, st = (g: Game | null) => String(g?.start || '');
  const key = (p: any) => p.sport + '|' + String(p.matchup).toLowerCase();
  const mine = all.filter(r => r.p.analyst === BOSS).sort((a, b) => order(a.g) - order(b.g) || st(a.g).localeCompare(st(b.g)));
  const my = new Set(mine.map(r => key(r.p))), board = new Map<string, { sport: string; matchup: string; g: Game | null; rows: Row[] }>();
  for (const r of all) { if (my.has(key(r.p)) || !MK.includes(r.p.market)) continue; const k = key(r.p), v = board.get(k) || { sport: r.p.sport, matchup: r.p.matchup, g: r.g, rows: [] as Row[] }; v.rows.push(r); board.set(k, v) }
  const list = [...board.values()].sort((a, b) => order(a.g) - order(b.g) || st(a.g).localeCompare(st(b.g)) || a.matchup.localeCompare(b.matchup));
  const groups: [string, typeof list][] = live ? [['Going right now', list.filter(x => x.g?.state === 'in')], ['Still to tip', list.filter(x => !x.g || x.g.state === 'pre')], ['Finished', list.filter(x => x.g?.state === 'post')]] : [['The rest of the board', list]];
  // records
  const span = gmSpan(today, view), tally = (rows: Row[]) => { const t = { w: 0, l: 0, p: 0, up: 0, down: 0, left: 0, net: 0, riding: 0 }; for (const { p, s } of rows) { if (p.leg) continue; if (s === 'W') { t.w++; t.net += p.net ?? winOf(p) } else if (s === 'L') { t.l++; t.net += p.net ?? -riskOf(p) } else if (s === 'Push') t.p++; else { t.riding += riskOf(p); if (s === 'up') t.up++; else if (s === 'down') t.down++; else t.left++ } } return t };
  const perf = (who: string) => { const s = summarize((data.performance || []).filter((r: any) => r.analyst === who && span.includes(r.date) && (sport === 'All' || r.sport === sport))); return { w: s.w, l: s.l, p: s.push, net: s.net, up: 0, down: 0, left: s.pending, riding: 0 } };
  const stat = (who: string) => live ? tally(all.filter(r => r.p.analyst === who)) : perf(who);
  const wag = (ds: string[]) => { const t = { w: 0, l: 0, p: 0, net: 0, n: 0 }; for (const m of data.myWagers || []) if (ds.includes(m.date) && !/void/i.test(m.result || '')) { t.n++; if (m.result === 'W') t.w++; else if (m.result === 'L') t.l++; else if (m.result === 'Push') t.p++; t.net += m.net || 0 } return t };
  const me = stat(BOSS), seven = wag(gmSpan(today, '7d')), rc = (r: any) => r.w + '–' + r.l + (r.p ? '–' + r.p : '');
  const dl = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const face = (n: string) => week ? yard(n) : live ? (isTue(today) && ORANGE(n) ? ORANGE(n) as string : n === BOSS ? BOSSPIC : pic(n)) : themed(n, view);
  return <section className="slips gmx">
    <div className="gmx-head"><div><h2>Get Money</h2><p>{live ? 'Scores update every minute.' : week ? 'The last 7 days.' : dl(view) + '.'} <GmKey /></p></div>
      <div className="slp-recs"><div><span>{live ? 'Your night' : week ? 'Your week' : 'Your day'}</span><strong>{rc(me)}</strong><b><em className={tone(me.net)}>{money(me.net)}</em></b></div>
        {live ? <div><span>Still riding</span><strong>{money(me.riding).slice(1)}</strong><b>{me.up + me.down + me.left} {me.up + me.down + me.left === 1 ? 'ticket' : 'tickets'}{me.up || me.down ? ', ' + me.up + ' up, ' + me.down + ' down' : ''}</b></div> : null}
        {!week && <div className="gmx-wk"><span>Last 7 days</span><strong>{rc(seven)}</strong><b><em className={tone(seven.net)}>{money(seven.net)}</em></b></div>}</div></div>
    <div className="slp-days" role="group" aria-label="Pick a day">{[...gmDays(today), '7d'].map(d => { const r = wag(d === '7d' ? gmSpan(today, '7d') : [d]), t = d === today && live ? me : r; return <button key={d} type="button" aria-pressed={view === d} onClick={() => setView(d)}>{d === '7d' ? 'Last 7 days' : d === today ? 'Tonight' : dl(d)}<strong>{r.n ? rc(t) : 'No bets'}</strong><span className={r.n ? tone(t.net) : ''}>{r.n ? money(t.net) : 'You sat out'}</span></button> })}</div>
    <div className="gmx-tabs" role="group" aria-label="Choose sport">{['All', 'NBA', 'NFL', 'CBB', 'CFB'].map(s => <button key={s} type="button" aria-pressed={sport === s} onClick={() => setSport(s)}>{s === 'All' ? 'All sports' : SPORT_EMOJI[s] + ' ' + s}</button>)}</div>
    {!week && <><h2 className="gmx-h"><DenCrown size={34} /> Your bets</h2>
      {mine.length ? <div className="slp-grid">{mine.map(r => <Mine key={r.p.id} r={r} date={view} locks={locks} rows={all.filter(x => key(x.p) === key(r.p) && MK.includes(x.p.market))} />)}</div> : <p className="slp-none">{live ? 'No tickets in yet tonight.' : 'You had no bets this day.'}</p>}</>}
    <div className="gmx-two"><div><h2 className="gmx-h">The crew</h2>
      <div className="gmx-ring">{[...crew, BOSS].filter(n => SEAT[n]).map(n => { const t = stat(n); return <button key={n} type="button" className={'gmx-seat ' + SEAT[n]} onClick={() => !week && setSheet(n)} aria-label={'See ' + SHORT[n] + '’s picks'}>
        <img src={face(n)} alt="" onError={(e: any) => { e.currentTarget.onerror = null; e.currentTarget.src = n === BOSS ? BOSSPIC : pic(n) }} />
        <b>{n === BOSS ? 'Boss' : SHORT[n]}</b><span className={'gmx-net ' + (t.net > 0 ? 'up' : t.net < 0 ? 'down' : '')}><strong>{rc(t)}</strong>{money(t.net)}</span>
        <small>{live ? (t.up || t.down ? <>{t.up}▲ {t.down}▼ live</> : t.left ? t.left + ' to go' : 'done') : ''}&nbsp;</small></button> })}</div></div>
      <div><h2 className="gmx-h">Lists and badges</h2>{tiles(span)}</div></div>
    {sheet && <AnalystSheet data={data} name={sheet} date={view} sport={sport} games={live ? games : null} onClose={() => setSheet('')} />}
    {groups.map(([t, xs]) => xs.length ? <div key={t}><h2 className="gmx-h">{t} <span>{xs.length} {xs.length === 1 ? 'game' : 'games'}</span></h2><div className="slp-grid gmx-board">{xs.map(x => <GameSlip key={x.sport + x.matchup} x={x} date={view} />)}</div></div> : null)}
    {live && <button type="button" className="gmx-ref" onClick={reload}>{stamp ? 'Updated ' + new Date(stamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) + '. Refresh now' : 'Loading scores'}</button>}
  </section>;
}
