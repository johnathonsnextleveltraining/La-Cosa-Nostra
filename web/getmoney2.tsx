// Get Money in the paper-slip look (live 12/16 8:15 PM). Same data as getmoney.tsx, new layout:
// his own tickets first, then the crew in their fixed seats next to the lists + badges, then every other game.
// Paper color = the list a game is on: cream = Short List, baby blue = Stacking Chips, army green = Hit List, BLACK = none of them (Boss: "I don't want this white shit. I want the black shit"). No glows.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { crew, offset, summarize } from '../src/lib/engine';
import { sameTeam } from '../src/lib/den-lines';
import { SPORT_EMOJI } from './sportemoji.ts';
import { useBadgeMap, badgesFor, badgesReady, totalBadgesFor } from './badges.ts';
import { useLiveData, findGame, evalPick, evalH1, pickMargin, type Game } from './live.tsx';
import { teamOf, ouOf } from './shortlist.tsx';
import { CREW, Team, Lock, Scoreboard, minus, num } from './slips.tsx';
import { AnalystSheet, BOSSPIC, SHORT, pic, money, winOf, riskOf, oddsText, timeText, legsOf, yard, themed, ORANGE, isTue, gmDays, gmSpan } from './getmoney.tsx';
import GmKey from './gmkey.tsx';
import { FlagCtx, FlagIcons, FlagWho, useFlagBook, useFlags } from './flags.tsx';

const BOSS = 'Johnny Biz', MK = ['Spread', 'Total', 'ML'];
const tone = (n: number) => n > 0 ? 'green' : n < 0 ? 'red' : '';
const isV = (p: any) => /void/i.test(String(p.result || '')) || /^(pass|void)/i.test(String(p.status || ''));
const FACE: Record<string, string> = Object.fromEntries(CREW.map(([a, , f]) => [a, f]));
const lineOf = (p: any) => /^(.* )?ML\b/i.test(p.pick) || p.market === 'ML' ? 'ML' : (String(p.pick).replace(/\s*\(.*\)$/, '').match(/([+-]?\d+(?:\.\d+)?)\s*$/) || [])[1] || '';

/** Arrow box (live) or check / X box (final) for one pick. */
export function Box({ p, g, s, cash, team }: { p: any; g: Game | null; s: string; cash?: string; team?: string }) {
  const half = /^[12]H /.test(p.market), m = half ? null : pickMargin(p.pick, p.market, g), fin = ['W', 'L', 'Push'].includes(s);
  const cls = fin ? (s === 'W' ? 'w' : s === 'L' ? 'l' : 'p') : 'live ' + (s === 'up' ? 'up' : s === 'down' ? 'down' : '');
  const score = g && g.state !== 'pre' ? g.awayAbbr + ' ' + g.as + ', ' + g.homeAbbr + ' ' + g.hs : '';
  if (!fin && g?.state !== 'in') return null;
  return <div className={'slp-res ' + cls}>
    {fin ? <><span>{s === 'W' ? '✓' : s === 'L' ? '✕' : '∞'}</span><span>{s === 'Push' ? 'Push' : (s === 'W' ? 'Won' : 'Lost') + (m == null ? '' : ' by ' + num(m))}</span>{cash && <span>{cash}</span>}{score && <Scoreboard g={g!} team={team} />}</>
      : <><Scoreboard g={g!} team={team} /><span className="slp-arrow">{(s === 'up' || s === 'down') && <svg aria-hidden="true" viewBox="0 0 20 22"><path d={s === 'up' ? 'M10 1 19 11h-5.5v10h-7V11H1z' : 'M10 21 1 11h5.5V1h7v10H19z'} fill="currentColor" /></svg>}{m != null ? num(m) : ''}</span></>}
  </div>;
}

type Row = { p: any; g: Game | null; s: string };
const paperOf = (date: string, sport: string, teams: string[]) => { if (!badgesReady()) return ' wait'; const ks = teams.flatMap(t => badgesFor(date, sport, t).map(b => b.k as string)); return ks.includes('short') ? '' : ks.includes('chips') || ks.includes('three') ? ' blue' : ks.includes('hit') ? ' hunt' : ' dark' };
// Boss 12/16 8:01 PM: his own bet on neither the Short List, Stacking Chips nor the Hit List = BLACK slip, white letters ("I went dark").
// His SIDE has to be the one on the list; betting against a list play is dark too.
// Until the lists load nobody knows which color it is, so the slip waits in charcoal instead of flashing black (Boss 12/16 8:06 PM: "you made everything black").
const minePaper = (date: string, sport: string, name: string) => { if (!badgesReady()) return ' wait'; const ks = badgesFor(date, sport, name).map(b => b.k as string); return ks.includes('short') ? '' : ks.includes('chips') || ks.includes('three') ? ' blue' : ks.includes('hit') ? ' hunt' : ' dark' };
const When = ({ sport, g, children }: { sport: string; g: Game | null; children?: any }) => <div className="slp-when"><span className="slp-ball" aria-hidden="true">{SPORT_EMOJI[sport] || '🏀'}</span><span className={'slp-tag ' + sport}>{sport}</span>{g?.start && <b>{timeText(g.start)}</b>}{children}</div>;

/** Boss 12/16 7:59 PM: no more "See the crew's picks" button. Who's on his side, VS, who's on the other side. Totals get their own line. */
function Versus({ others, ends, flip, totalFirst, under, line, isLock, board, owner }: { board?: boolean; owner?: Row; line: string; others: Row[]; ends: string[]; flip: boolean; totalFirst: boolean; under: boolean; isLock: (x: Row) => boolean }) {
  // Boss 12/29 1:39 PM ("Why is my lion on all the games"): on a crew member's tickets the ringed face is THAT analyst; his lion only shows on a side he really bet
  const lionOn = (f: (x: Row) => boolean) => owner && others.some(x => x.p.analyst === BOSS && f(x)) ? [<span key="johnny"><img src="art/face-johnny.webp?v=1" alt="You" title="You" /></span>] : [];
  const side = (f: (x: Row) => boolean) => [...lionOn(f), ...CREW.filter(([a]) => others.some(x => x.p.analyst === a && f(x))).map(([a, label, f2]) => <span key={f2}><img src={'art/face-' + f2 + '.webp?v=2'} alt={label} title={label} />{others.some(x => x.p.analyst === a && f(x) && isLock(x)) && <Lock />}</span>)];
  const team = (t: string) => side(x => MK.includes(x.p.market) && !ouOf(x.p.pick) && sameTeam(teamOf(x.p.pick), t)), tot = (o: string) => side(x => x.p.market === 'Total' && ouOf(x.p.pick) === o);
  // Boss 12/16 8:00 PM: his lion and his line are on his side, and his side is ALWAYS on the left
  const own = owner && CREW.find(([a]) => a === owner.p.analyst);
  const lion = own ? <span key="own" className="gmx-lion"><img src={'art/face-' + own[2] + '.webp?v=2'} alt={own[1]} title={own[1]} />{isLock(owner!) && <Lock />}</span> : <span key="boss" className="gmx-lion"><img src="art/face-johnny.webp?v=1" alt="You" title="You" /></span>;
  // Boss 12/16 8:08 PM: the rest of the board reads the same way. Each side also shows the crew's number and how it's doing (✓/✕ with the margin once it's final).
  const info = (f: (x: Row) => boolean): [string, any] => { if (!board) return ['', null]; const xs = others.filter(f), c: Record<string, Row[]> = {}; for (const x of xs) (c[lineOf(x.p)] ||= []).push(x); const top = Object.values(c).sort((a, b) => Number(a[0].p.market === 'ML') - Number(b[0].p.market === 'ML') || b.length - a.length)[0]?.[0]; if (!top) return ['', null];
    const s = top.s, m = pickMargin(top.p.pick, top.p.market, top.g), good = s === 'W' || s === 'up', bad = s === 'L' || s === 'down'; return [' ' + minus(lineOf(top.p)), s ? <span className={'gmx-chip ' + (good ? 'up' : bad ? 'down' : '')}>{s === 'W' ? '✓' : s === 'L' ? '✕' : s === 'up' ? '▲' : s === 'down' ? '▼' : '='}{m == null ? '' : ' ' + num(m)}</span> : null] };
  const isT = (t: string) => (x: Row) => MK.includes(x.p.market) && !ouOf(x.p.pick) && sameTeam(teamOf(x.p.pick), t), isO = (o: string) => (x: Row) => x.p.market === 'Total' && ouOf(x.p.pick) === o;
  const row = (k: string, A: [string, any[]], B: [string, any[]], his: boolean) => { const inf = [A, B].map(([n]) => info(k === 't' ? isT(n) : isO(n.toLowerCase()))); if (board) { A = [A[0] + inf[0][0], A[1]]; B = [B[0] + inf[1][0], B[1]] } if (his && !board) A = [A[0] + ' ' + line, [lion, ...A[1]]]; return A[1].length + B[1].length ? <div className="gmx-vs" key={k}>{[A, B].map(([n, fs], i) => <div key={i} style={{ order: i * 2 }}><b>{n}</b><div className="slp-crew">{fs.length ? fs : <em>Nobody</em>}</div>{inf[i][1]}</div>)}<strong>VS</strong></div> : null };
  const [a, b] = flip ? [ends[1], ends[0]] : ends, [o, u] = under ? ['Under', 'Over'] : ['Over', 'Under'];
  const out = [row('t', [a || '', team(a || '')], [b || '', team(b || '')], !totalFirst), row('o', [o, tot(o.toLowerCase())], [u, tot(u.toLowerCase())], totalFirst)];
  return <>{totalFirst ? out.reverse() : out}</>;
}

/** One of the Boss's tickets. */
export function Mine({ r, rows, date, locks, who, whoName }: { r: Row; rows: Row[]; date: string; locks: Set<string>; who?: string; whoName?: string }) {
  useBadgeMap(); const { p, g, s } = r, el = useRef<HTMLElement>(null);
  const ends = String(p.matchup).split(/\s+at\s+/), ou = ouOf(p.pick), half = (p.market.match(/^[12]H/) || [])[0], team = teamOf(String(p.pick).replace(/\s*\(.*\)$/, '')), road = !!team && sameTeam(team, ends[0] || ''), opp = team ? (road ? ends[1] : ends[0]) : '';
  const ticket = /^(Parlay|Teaser)$/.test(p.market);
  const line = lineOf(p), others = rows.filter(x => x.p.analyst !== (who || BOSS)), fl = useFlags(p.sport, p.matchup, [p.market, ou || team]);
  useLayoutEffect(() => { const a = el.current; if (!a) return; let w = 0;
    const fit = () => { const h = a.querySelector('.slp-team') as HTMLElement, n = a.querySelector('.slp-num') as HTMLElement; if (!h || !n) return; n.style.fontSize = h.style.fontSize = ''; h.classList.remove('one'); if (!h.querySelector('.slp-b')) return; h.classList.add('one'); const ok = () => h.scrollWidth <= h.clientWidth;
      for (let z = 46; z > 28 && !ok();) n.style.fontSize = (z -= 2) + 'px'; for (let z = 25; z > 20 && !ok();) h.style.fontSize = (z -= 1) + 'px'; if (!ok()) { h.classList.remove('one'); h.style.fontSize = ''; n.style.fontSize = '36px' } };
    fit(); w = a.clientWidth; document.fonts?.ready.then(fit); const ro = new ResizeObserver(() => { if (a.clientWidth !== w) { w = a.clientWidth; fit() } }); ro.observe(a); return () => ro.disconnect() });
  if (ticket) return <article className="slp dark"><div className="slp-when"><span className="slp-tag">{p.market}</span></div><ul className="gmx-legs">{String(p.pick).split(' | ').map((l, i) => <li key={i}>{minus(l)}</li>)}</ul><Box p={p} g={null} s={s} cash={money(p.net ?? 0)} /><div className="slp-mine"><Crown /><Stake p={p} s={s} /></div></article>;
  return <article className={'slp' + minePaper(date, p.sport, ou ? String(p.pick).replace(/\s+[-+]\d{3,}.*$/, '').trim() : team)} ref={el}>
    <div className="slp-top"><div><When sport={p.sport} g={g}><FlagIcons on={fl} /></When><FlagWho on={fl} />
      <p className="slp-team" role="heading" aria-level={3}><Team name={ou ? (ou === 'over' ? 'Over' : 'Under') : team} sport={p.sport} date={date} game={p.matchup} /></p>
      <div className="slp-game">{opp ? <>{road ? 'at ' : 'vs '}<Team name={opp} sport={p.sport} date={date} fadeOnly /></> : p.matchup}{half ? ', ' + (half === '1H' ? 'first' : 'second') + ' half' : ''}</div></div>
      <div className="slp-line"><span className="slp-num">{minus(line)}</span><span>{minus(oddsText(p.odds))}</span></div></div>
    <Box p={p} g={g} s={s} team={team} cash={money(p.net ?? (s === 'W' ? winOf(p) : s === 'L' ? -riskOf(p) : 0))} />
    <Versus others={others} owner={who && who !== BOSS ? r : undefined} ends={ends} flip={!ou && !road} totalFirst={!!ou} under={ou === 'under'} line={minus(line)} isLock={x => locks.has([date, x.p.matchup, x.p.market, x.p.pick, x.p.analyst].join('|'))} />
    <div className="slp-mine">{who && who !== BOSS ? <b className="slp-whoname">{whoName || who}</b> : <Crown />}{p.leg ? 'Part of a ' + p.leg + '-leg ticket' : <Stake p={p} s={s} who={who && who !== BOSS ? whoName || who : ''} />}</div>
  </article>;
}
/** Boss 12/16 8:38 PM: once it's final the crown line says what he won or lost, not "$275 to win $250". */
const Stake = ({ p, s, who }: { p: any; s: string; who?: string }) => { const abs = (c: number) => money(Math.abs(c)).slice(1), W = who ? ' ' : 'You ';
  return <>{s === 'W' ? W + 'won ' + abs(p.net ?? winOf(p)) : s === 'L' ? W + 'lost ' + abs(p.net ?? riskOf(p)) : s === 'Push' ? 'Push, money back' : abs(riskOf(p)) + ' to win ' + abs(winOf(p))}</> };
const Crown = () => <svg aria-hidden="true" viewBox="0 0 24 18" width="30"><path d="M2 16 1 4l6 5 5-8 5 8 6-5-1 12z" fill="#b57a12" /></svg>;

/** Any other game on the board. */
export function GameSlip({ x, date, locks }: { locks: Set<string>; x: { sport: string; matchup: string; g: Game | null; rows: Row[] }; date: string }) {
  useBadgeMap(); const g = x.g, ends = x.matchup.split(/\s+at\s+/), on = g && g.state !== 'pre', fl = useFlags(x.sport, x.matchup);
  const T = (name: string, pts: number, win: boolean) => <div className={'gmx-t' + (on && !win ? ' off' : '')}><span><Team name={name} sport={x.sport} date={date} /></span>{on && <strong>{pts}</strong>}</div>;
  return <article className={'slp' + paperOf(date, x.sport, ends)}>
    <div className="gmx-gh"><When sport={x.sport} g={on ? null : g}><FlagIcons on={fl} /></When>{g?.state === 'in' ? <b className="gmx-live">{g.detail}</b> : g?.state === 'post' ? <b>Final</b> : null}</div><FlagWho on={fl} />
    {T(ends[0], g?.as || 0, !on || g!.as >= g!.hs)}{T(ends[1] || '', g?.hs || 0, !on || g!.hs >= g!.as)}
    {/* Boss 12/21 2:25 PM: totals targets (🎯 Summit Over...) live on the game, not a team, so they get their own line */}
    {totalBadgesFor(date, x.sport, x.matchup).map(({ side, b }) => <div key={b.k} className="gmx-t gmx-tt"><span>{minus(side)}<span className="slp-keep">{b.img ? <img className="slp-b" src={b.img} alt={b.title} title={b.title} /> : <span className="slp-b slp-be" role="img" aria-label={b.title} title={b.title}>{b.emoji}</span>}</span></span></div>)}
    <Versus board others={x.rows} ends={ends} flip={false} totalFirst={false} under={false} line="" isLock={r => locks.has([date, r.p.matchup, r.p.market, r.p.pick, r.p.analyst].join('|'))} />
  </article>;
}

/** One analyst's pick on a past day (Boss 12/17 2:41 AM): short slip, the result first, no hunting down the board for it. */
function PastSlip({ r, rows, date, who }: { r: Row; rows: Row[]; date: string; who: string }) {
  useBadgeMap(); const { p, g, s } = r, ends = String(p.matchup).split(/\s+at\s+/), ou = ouOf(p.pick), team = teamOf(String(p.pick).replace(/\s*\(.*\)$/, '')), road = !!team && sameTeam(team, ends[0] || ''), opp = team ? (road ? ends[1] : ends[0]) : '';
  const half = (p.market.match(/^[12]H/) || [])[0], m = half ? null : pickMargin(p.pick, p.market, g), fin = ['W', 'L', 'Push'].includes(s), net = p.net ?? (s === 'W' ? winOf(p) : s === 'L' ? -riskOf(p) : 0);
  const same = (x: Row) => x.p.analyst !== who && x.p.sport === p.sport && String(x.p.matchup).toLowerCase() === String(p.matchup).toLowerCase() && (ou ? ouOf(x.p.pick) === ou : !ouOf(x.p.pick) && sameTeam(teamOf(x.p.pick), team));
  const wit = rows.filter(same).map(x => x.p.analyst), faces = CREW.filter(([a]) => wit.includes(a));
  if (/^(Parlay|Teaser)$/.test(p.market)) return <article className="slp gmx-past dark"><div className="slp-when"><span className="slp-tag">{p.market}</span></div><ul className="gmx-legs">{String(p.pick).split(' | ').map((l, i) => <li key={i}>{minus(l)}</li>)}</ul>{fin && <Box p={p} g={null} s={s} cash={money(net)} />}</article>;
  return <article className={'slp gmx-past' + minePaper(date, p.sport, ou ? String(p.pick).replace(/\s+[-+]\d{3,}.*$/, '').trim() : team)}>
    <div className={'slp-res ' + (s === 'W' ? 'w' : s === 'L' ? 'l' : 'p')}><span>{s === 'W' ? '✓' : s === 'L' ? '✕' : '∞'}</span><span>{!fin ? 'No result yet' : s === 'Push' ? 'Push' : (s === 'W' ? 'Won' : 'Lost') + (m == null ? '' : ' by ' + num(m))}</span><span>{fin ? money(net) : ''}</span></div>
    <div className="slp-top"><div><p className="slp-team" role="heading" aria-level={3}><Team name={ou ? (ou === 'over' ? 'Over' : 'Under') : team} sport={p.sport} date={date} game={p.matchup} /></p>
      <div className="slp-game">{opp ? <>{road ? 'at ' : 'vs '}<Team name={opp} sport={p.sport} date={date} fadeOnly /></> : p.matchup}{half ? ', ' + (half === '1H' ? 'first' : 'second') + ' half' : ''}</div></div>
      <div className="slp-line"><span className="slp-num">{minus(lineOf(p))}</span><span>{minus(oddsText(p.odds))}</span></div></div>
    <div className="gmx-pf"><span className="slp-ball" aria-hidden="true">{SPORT_EMOJI[p.sport] || '🏀'}</span><span className={'slp-tag ' + p.sport}>{p.sport}</span>{g && g.state === 'post' && <b>{g.awayAbbr} {g.as}, {g.homeAbbr} {g.hs}</b>}{/* Boss 12/22 4:51 PM: start time on every analyst game */}{g && g.state !== 'post' && (g as any).start && <b className="gmx-tip">{g.state === 'in' ? (g as any).detail || 'Live' : '⏰ ' + new Date((g as any).start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) + ' CT'}</b>}</div>
    {(faces.length > 0 || wit.includes(BOSS)) && <div className="gmx-with"><span>Same side</span><div className="slp-crew">{wit.includes(BOSS) && <span><img src="art/face-johnny.webp?v=1" alt="You" title="You" /></span>}{faces.map(([, label, f]) => <span key={f}><img src={'art/face-' + f + '.webp?v=2'} alt={label} title={label} /></span>)}</div></div>}
  </article>;
}

const SEAT: Record<string, string> = { 'Tommy Sharp': 'p0', 'Uncle Paulie': 'p1', 'Nino Brown': 'p2', 'Hova Da God': 'p3', "G' Money": 'p4', 'Big Tony': 'p5', [BOSS]: 'pb' };
export default function GetMoney2({ data, sport, setSport, view: pv, setView: psv, tiles }: { data: any; sport: string; setSport: (s: string) => void; view?: string; setView?: (v: string) => void; tiles: (days: string[]) => any }) {
  const [lv, setLv] = useState(''), today = data.date, view = (pv ?? lv) || today, setView = psv ?? setLv, week = view === '7d', live = view === today;
  const { games, stamp, reload } = useLiveData(week ? today : view, live ? 120000 : 3600000);
  const [past, setPast] = useState<{ d: string; rows: any[] }>({ d: '', rows: [] }), [sheet, setSheet] = useState(''), [who, setWho] = useState(''), [whole, setWhole] = useState(false), spot = useRef<HTMLDivElement>(null), [locks, setLocks] = useState<Set<string>>(new Set());
  useEffect(() => { let on = true; fetch('/api/sl-crew').then(r => r.json()).then(v => on && Array.isArray(v) && setLocks(new Set(v.filter(x => x[6]).map(x => [x[0], x[2], x[3], x[4], x[5]].join('|'))))).catch(() => { }); return () => { on = false } }, [data.revision]);
  useEffect(() => { if (live || week) return; let on = true; fetch('/api/day?date=' + view).then(r => r.json()).then(v => on && setPast({ d: view, rows: Array.isArray(v) ? v : [] })).catch(() => { }); return () => { on = false } }, [view, data.revision]);
  const fits = (p: any) => sport === 'All' || p.sport === sport || (p.analyst === BOSS && /^(Parlay|Teaser)$/.test(p.market));
  const src: any[] = live ? data.current || [] : week ? [] as any[] : past.d === view ? past.rows : [];
  const all: Row[] = useMemo(() => (src as any[]).filter((p: any) => [...crew, BOSS].includes(p.analyst) && !isV(p) && fits(p)).flatMap(p => MK.includes(p.market) || /^[12]H /.test(p.market) || !live ? [p] : legsOf(p).length ? legsOf(p) : [p]).map(p => { const g = findGame(games, p.sport, p.matchup) as Game | null; return { p, g, s: p.result || (/^1H /.test(p.market) ? evalH1(p.pick, p.market, g) : /^2H /.test(p.market) || !MK.includes(p.market) ? '' : evalPick(p.pick, p.market, g)) } }), [src, games, sport]);
  const order2 = (g: Game | null) => !g ? 3 : g.state === 'in' ? 0 : g.state === 'post' ? 1 : 2;
  const order = (g: Game | null) => !g ? 2 : g.state === 'in' ? 0 : g.state === 'pre' ? 1 : 3, st = (g: Game | null) => String(g?.start || '');
  const key = (p: any) => p.sport + '|' + String(p.matchup).toLowerCase();
  const mine = all.filter(r => r.p.analyst === BOSS).sort((a, b) => order2(a.g) - order2(b.g) || st(a.g).localeCompare(st(b.g)));
  const my = new Set(mine.map(r => key(r.p))), board = new Map<string, { sport: string; matchup: string; g: Game | null; rows: Row[] }>();
  for (const r of all) { if (my.has(key(r.p)) || !MK.includes(r.p.market)) continue; const k = key(r.p), v = board.get(k) || { sport: r.p.sport, matchup: r.p.matchup, g: r.g, rows: [] as Row[] }; v.rows.push(r); board.set(k, v) }
  const list = [...board.values()].sort((a, b) => order(a.g) - order(b.g) || st(a.g).localeCompare(st(b.g)) || a.matchup.localeCompare(b.matchup));
  const groups: [string, typeof list][] = live ? [['Going right now', list.filter(x => x.g?.state === 'in')], ['Finished', list.filter(x => x.g?.state === 'post')], ['Still to tip', list.filter(x => !x.g || x.g.state === 'pre')]] /* Boss 12/22 6:07 PM: live, then finals, then not tipped at the very bottom */ : [['The rest of the board', list]];
  // records
  const span = gmSpan(today, view), tally = (rows: Row[]) => { const t = { w: 0, l: 0, p: 0, up: 0, down: 0, left: 0, net: 0, riding: 0 }; for (const { p, s } of rows) { if (p.leg) continue; if (s === 'W') { t.w++; t.net += p.net ?? winOf(p) } else if (s === 'L') { t.l++; t.net += p.net ?? -riskOf(p) } else if (s === 'Push') t.p++; else { t.riding += riskOf(p); if (s === 'up') t.up++; else if (s === 'down') t.down++; else t.left++ } } return t };
  const perf = (who: string) => { const s = summarize((data.performance || []).filter((r: any) => r.analyst === who && span.includes(r.date) && (sport === 'All' || r.sport === sport))); return { w: s.w, l: s.l, p: s.push, net: s.net, up: 0, down: 0, left: s.pending, riding: 0 } };
  const stat = (who: string) => live ? tally(all.filter(r => r.p.analyst === who)) : perf(who);
  const wag = (ds: string[]) => { const t = { w: 0, l: 0, p: 0, net: 0, n: 0 }; for (const m of data.myWagers || []) if (ds.includes(m.date) && !/void/i.test(m.result || '')) { t.n++; if (m.result === 'W') t.w++; else if (m.result === 'L') t.l++; else if (m.result === 'Push') t.p++; t.net += m.net || 0 } return t };
  const me = stat(BOSS),
    // Boss 12/16 7:56 PM: his week (Monday on, same as the Cash page) sits right next to his night. Tonight counts as it settles.
    anchor = week ? today : view, mon = offset(anchor, -((new Date(anchor + 'T12:00:00Z').getUTCDay() + 6) % 7)), wkDays = Array.from({ length: 7 }, (_, i) => offset(mon, i)).filter(d => d <= today && !(live && d === today)),
    w0 = wag(wkDays), wk = live ? { w: w0.w + me.w, l: w0.l + me.l, p: w0.p + me.p, net: w0.net + me.net } : w0, rc = (r: any) => r.w + '–' + r.l + (r.p ? '–' + r.p : '');
  const dl = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const face = (n: string) => week ? yard(n) : live ? (isTue(today) && ORANGE(n) ? ORANGE(n) as string : n === BOSS ? BOSSPIC : pic(n)) : themed(n, view);
  // Boss 12/17 2:41 AM, past days: record and money, then every analyst; tap one and their games open right there. No digging through the board.
  const pickWho = (n: string) => { const go = n === who ? '' : n; setWho(go); if (go) setTimeout(() => { const e = spot.current; if (e && e.getBoundingClientRect().top > innerHeight * .55) e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }) }, 60) };
  const his = who && !live && !week ? all.filter(r => r.p.analyst === who).sort((a, b) => st(a.g).localeCompare(st(b.g)) || String(a.p.matchup).localeCompare(b.p.matchup)) : [];
  const seats = (cls: string) => <div className={cls}>{(live ? [...crew, BOSS] : [BOSS, ...crew]).filter(n => SEAT[n]).map(n => { const t = stat(n), on = !live && !week && who === n; return <button key={n} type="button" className={'gmx-seat ' + (live ? SEAT[n] : n === BOSS ? 'pb' : '') + (on ? ' on' : '')} disabled={week} aria-pressed={live || week ? undefined : on} onClick={() => live ? setSheet(n) : pickWho(n)} aria-label={'See ' + SHORT[n] + '’s picks'}>
        <img src={face(n)} alt="" onError={(e: any) => { e.currentTarget.onerror = null; e.currentTarget.src = n === BOSS ? BOSSPIC : pic(n) }} />
        <b>{n === BOSS ? 'Boss' : SHORT[n]}</b><span className={'gmx-net ' + (t.net > 0 ? 'up' : t.net < 0 ? 'down' : '')}><strong>{rc(t)}</strong>{money(t.net)}</span>
        {live && <small>{t.up || t.down ? <>{t.up}▲ {t.down}▼ live</> : t.left ? t.left + ' to go' : 'done'}&nbsp;</small>}</button> })}</div>;
  const flags = useFlagBook(live || whole ? view : today, data.revision) /* a past day with the board shut shows no flags, so the KEY gets today's records */;
  return <FlagCtx.Provider value={flags}><section className="slips gmx">
    <div className="gmx-head"><div><h2>Get Money</h2><p>{live ? 'Scores and badges update every 2 minutes.' : week ? 'The last 7 days.' : dl(view) + '.'}</p></div>
      <div className="slp-recs"><div><span>{live ? 'Your night' : week ? 'Last 7 days' : 'Your day'}</span><strong>{rc(me)}</strong><b><em className={tone(me.net)}>{money(me.net)}</em></b></div>
        {!week && <div><span>{live || wkDays.includes(today) ? 'Your week' : 'That week'}</span><strong>{rc(wk)}</strong><b><em className={tone(wk.net)}>{money(wk.net)}</em></b></div>}
        {live ? <div><span>Still riding</span><strong>{money(me.riding).slice(1)}</strong><b>{me.up + me.down + me.left} {me.up + me.down + me.left === 1 ? 'ticket' : 'tickets'}{me.up || me.down ? ', ' + me.up + ' up, ' + me.down + ' down' : ''}</b></div> : null}
</div></div>
    <div className="slp-days" role="group" aria-label="Pick a day">{[...gmDays(today), '7d'].map(d => { const r = wag(d === '7d' ? gmSpan(today, '7d') : [d]), t = d === today && live ? me : r; return <button key={d} type="button" aria-pressed={view === d} onClick={() => setView(d)}>{d === '7d' ? 'Last 7 days' : d === today ? 'Tonight' : dl(d)}<strong>{r.n ? rc(t) : 'No bets'}</strong><span className={r.n ? tone(t.net) : ''}>{r.n ? money(t.net) : 'You sat out'}</span></button> })}</div>
    <div className="gmx-tabs" role="group" aria-label="Choose sport">{['All', 'NBA', 'NFL', 'CBB', 'CFB'].map(s => <button key={s} type="button" aria-pressed={sport === s} onClick={() => setSport(s)}>{s === 'All' ? 'All sports' : SPORT_EMOJI[s] + ' ' + s}</button>)}</div>
    {!live && <><h2 className="gmx-h">The crew {!week && <span>Tap a face to see their games</span>}</h2>{seats('gmx-row')}
      {!week && who && <div ref={spot} className="gmx-spot"><h2 className="gmx-h">{who === BOSS ? 'Your games' : SHORT[who] + '’s games'} <span>{(x => rc(x) + ', ' + money(x.net))(stat(who))}</span><button type="button" onClick={() => setWho('')}>Close</button></h2>
        {past.d !== view ? <p className="slp-none">Pulling the picks…</p> : his.length ? <div className="gmx-pgrid">{his.map(r => <PastSlip key={r.p.id} r={r} rows={all} date={view} who={who} />)}</div> : <p className="slp-none">{who === BOSS ? 'You had no bets' : 'No picks'}{sport === 'All' ? '' : ' in ' + sport} this day.</p>}</div>}
      <h2 className="gmx-h gmx-h-key">Lists and badges <GmKey /></h2>{tiles(span)}
      {!week && list.length > 0 && <><button type="button" className="gmx-whole" aria-expanded={whole} onClick={() => setWhole(!whole)}>{whole ? 'Hide the board' : 'See every other game, ' + list.length + ' on the board'}</button></>}</>}
    {live && <>{/* Boss 12/22 6:07 PM: under the gold bar: badges, then the crew, then his games, then live / final / not tipped */}
      <h2 className="gmx-h gmx-h-key">Lists and badges <GmKey /></h2>{tiles(span)}
      <h2 className="gmx-h">The crew</h2>{seats('gmx-row') /* Boss 12/22 6:33 PM: today's faces same size as the other days */}
      <h2 className="gmx-h">Your games</h2>
      {mine.length ? <div className="slp-grid gmx-first">{mine.map(r => <Mine key={r.p.id} r={r} date={view} locks={locks} rows={all.filter(x => key(x.p) === key(r.p) && MK.includes(x.p.market))} />)}</div> : <p className="slp-none">No tickets in yet tonight.</p>}</>}
    {sheet && <AnalystSheet data={data} name={sheet} date={view} sport={sport} games={live ? games : null} onClose={() => setSheet('')} />}
    {(live || whole) && groups.map(([t, xs]) => xs.length ? <div key={t}><h2 className="gmx-h">{t} <span>{xs.length} {xs.length === 1 ? 'game' : 'games'}</span></h2><div className="slp-grid gmx-board">{xs.map(x => <GameSlip key={x.sport + x.matchup} x={x} date={view} locks={locks} />)}</div></div> : null)}
    {live && <button type="button" className="gmx-ref" onClick={reload}>{stamp ? 'Updated ' + new Date(stamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) + '. Refresh now' : 'Loading scores'}</button>}
  </section></FlagCtx.Provider>;
}
