// King of the Jungle in the paper-slip look (LIVE since 12/16 9:08 PM, Boss: "Yeah, I fuck with it").
// Every play is a head-to-head: the team he bets is ALWAYS on the left, VS, the team it's hunting on the right.
// Orange slip = a Predator game, violet slip = a Prey game, passes too (Boss 12/16 9:01 PM; passes used to be black). Predator and Prey records are never lumped together. No glows.
import { useEffect, useMemo, useState } from 'react';
import { api } from './adapter.ts';
import { useBadgeMap } from './badges.ts';
import { useConflicts, shortTeam } from './conflicts.ts';
import { useLiveData, findGame, evalPick, pickMargin, type Game } from './live.tsx';
import { rowsFor, recOf, coverBy, covered, betResult, lineFor, tip, usd, md, WIN, RISK, type G, type Mode, type PP } from './predprey.tsx';
import { SPORT_EMOJI } from './sportemoji.ts';
import { Box } from './getmoney2.tsx';
import { useFinals, withLive } from './livefinals.ts';
import { jungleBook, type Row } from './junglebook.ts';
import { Scoreboard, Team, minus, num } from './slips.tsx';

const SPORTS = ['CBB', 'NBA', 'CFB', 'NFL'];
const tone = (n: number) => n > 0 ? 'green' : n < 0 ? 'red' : '';
type R3 = { w: number; l: number; p: number };
const net = (r: R3) => r.w * WIN - r.l * RISK, rc = (r: R3) => r.w + '–' + r.l + (r.p ? '–' + r.p : ''), n = (r: R3) => r.w + r.l;
const pct = (r: R3) => n(r) ? ' at ' + Math.round(100 * r.w / n(r)) + '%' : '';

/** Last 6 against the spread, newest first: solid = covered. */
const Dots = ({ seq }: { seq?: string }) => <span className="jg-dots" role="img" aria-label={'Last six: ' + [...String(seq || '')].filter(c => c === 'W').length + ' covers'}>{String(seq || '').padEnd(6, '-').slice(0, 6).split('').map((c, i) => <i key={i} className={c === 'W' ? 'on' : c === '-' ? 'none' : ''} />)}</span>;

// Boss 12/16 9:05 PM: "I should see a zebra, or a pig, or something." Every badge shows on both teams here. On a pass the lion / zebra badge isn't up, so the animal rides on the role tag.
function Side({ name, sport, date, pp, role, bet, pass }: { pass?: boolean; name: string; sport: string; date: string; pp?: PP | null; role: string; bet?: boolean }) {
  const c = pp?.cov6 == null ? null : Number(pp.cov6);
  return <div className={'jg-side' + (bet ? ' bet' : '')}>
    <span className={'jg-role ' + role.toLowerCase()}>{pp?.den && role ? <svg aria-hidden="true" viewBox="0 0 24 18" width="22"><path d="M2 16 1 4l6 5 5-8 5 8 6-5-1 12z" fill="currentColor" /></svg> : null}{pass && role === 'Prey' ? <span className="jg-beast" aria-hidden="true">🦓</span> : pass && role === 'Predator' ? <img className="jg-beast" src="art/den-lion-gold.webp" alt="" /> : null}{role || 'Opponent'}</span>
    <b className="jg-name"><Team name={name} sport={sport} date={date} /></b>
    {pp ? <><Dots seq={pp.last6} /><dl><div><dt>Season</dt><dd>{minus(pp.ats || '')}</dd></div><div><dt>{c != null && c < 0 ? 'Misses by' : 'Covers by'}</dt><dd>{c == null ? '' : num(c)}</dd></div></dl></> : <small>No line history</small>}
  </div>;
}

function Hunt({ g, mode, date, game, lines, finals, warn, pass }: { pass?: boolean; g: G; mode: Mode; date: string; game: Game | null; lines: any; finals: any; warn: string }) {
  useBadgeMap();
  const side = (g.side || 'away') as 'away' | 'home', opp = side === 'away' ? 'home' : 'away', team = g[side], foe = g[opp];
  const f = finals[g.sport + ':' + g.eid], bl = g.bet_line != null ? (Number(g.bet_line) > 0 ? '+' : '') + g.bet_line : '', ln = (f?.home_spread != null ? lineFor(g, side, {}, finals) : bl) || lineFor(g, side, lines, finals);
  const p = { pick: team + (ln && ln !== 'PK' ? ' ' + ln : ln === 'PK' ? ' +0' : ''), market: 'Spread' };
  const s = ln ? evalPick(p.pick, 'Spread', game) : '', role = (w: 'away' | 'home') => String(g[(w + '_pp') as 'away_pp' | 'home_pp']?.tag || '');
  // Boss 12/16 9:01 PM: "so I know who got their ass kicked". Says what happened to the Predator / the Prey itself against the spread (a lost fade means the Prey covered).
  const beast = role(side) === (mode === 'pred' ? 'Predator' : 'Prey') ? s : s === 'W' ? 'L' : s === 'L' ? 'W' : s, who = mode === 'pred' ? 'The Predator ' : 'The Prey ';
  const done = s === 'W' || s === 'L' ? who + (beast === 'W' ? 'covered' : 'got its ass kicked') : s === 'Push' ? who + 'pushed' : '';
  return <article className={'slp ' + (mode === 'pred' ? 'pred' : 'prey')}>
    <div className="slp-top"><div><div className="slp-when"><span className="slp-ball" aria-hidden="true">{SPORT_EMOJI[g.sport] || '🏀'}</span><span className={'slp-tag ' + g.sport}>{g.sport}</span><b>{tip(g.start)}</b></div>
      <p className="jg-call">{done || (pass ? (mode === 'pred' ? 'Passed on the Predator' : 'Passed on the Prey') : mode === 'pred' ? 'Bet the Predator' : 'Fade the Prey')}</p></div>
      <div className="slp-line"><span className="slp-num">{minus(ln) || '–'}</span><span>{ln ? '−110' : 'No line'}</span></div></div>
    <Box p={p} g={game} s={s} team={team} cash={pass ? 'No bet' : s === 'W' ? usd(WIN) : s === 'L' ? usd(-RISK) : ''} />
    {!ln && game && game.state !== 'pre' && <div className="slp-res p"><span>No line, no bet</span><Scoreboard g={game} team={team} /></div>}
    <div className="jg-vs"><Side name={team} sport={g.sport} date={date} pp={g[(side + '_pp') as 'away_pp']} role={role(side)} bet pass={pass} /><strong>VS</strong><Side name={foe} sport={g.sport} date={date} pp={g[(opp + '_pp') as 'away_pp']} role={role(opp)} pass={pass} /></div>
    {g.rule_1215 && <p className="jg-why">{pass ? (g.rule_1215 === 'waiting on the line' ? 'The books never put a line on this one.' : g.rule_1215.startsWith('home side') ? (mode === 'pred' ? 'The Predator is at home. You only bet them on the road.' : 'The Prey is on the road. You only fade them at home.') : g.rule_1215 + '.') : g.rule_1215 + '.'}</p>}
    {warn && <p className="slp-warn">⚠️ {warn}</p>}
  </article>;
}

export default function Jungle2({ sport, setSport, revision }: { sport: string; setSport: (s: string) => void; revision?: number }) {
  const [res, setRes] = useState<any>(null), [book, setBook] = useState<Row[] | null>(null), [sel, setSel] = useState(''), [err, setErr] = useState('');
  const other = useConflicts(revision);
  useEffect(() => { let on = true; api('predprey').then(r => on && setRes(r)).catch(e => on && setErr(String(e?.message || e))); api('jungle_record').then(r => on && Array.isArray(r) && Array.isArray(r[0]) && setBook(r)).catch(() => { }); return () => { on = false } }, [revision]);
  const beat = useFinals();
  const finals = useMemo(() => { const o: Record<string, any> = {}; for (const f of res?.recent || []) o[f.sport + ':' + f.eid] = f;
    return withLive(o, (res?.days || []).slice(0, 2), g => { const v = res?.lines?.[g.sport + ':' + g.eid]?.hsl ?? (g.bet_line == null ? null : g.side === 'home' ? g.bet_line : -g.bet_line); return v == null || v === '' ? null : Number(v) }) }, [res, beat]);
  const days: { date: string; games: G[] }[] = res?.days || [], today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  const day = days.find(d => d.date === sel) || days[0], date = day?.date || today, live = date === today;
  const { games } = useLiveData(date, live ? 120000 : 3600000);
  if (err) return <p className="slp-none">King of the Jungle didn’t load: {err}</p>;
  if (!res || !day) return <p className="slp-none">Loading the hunt…</p>;
  const g0 = (day.games || []).filter(g => sport === 'All' || g.sport === sport), gameOf = (g: G) => findGame(games, g.sport, g.away + ' at ' + g.home) as Game | null;
  const lab = (d: string) => d === today ? 'Tonight' : md(d);
  // a play counts as a Predator play when he's betting the Predator; a Predator hunting a Prey shows once, on the Predator's slip
  const plays = { pred: rowsFor(g0, 'pred', 'All', date).filter(r => r.play).map(r => r.g), prey: rowsFor(g0, 'prey', 'All', date).filter(r => r.play).map(r => r.g) };
  plays.prey = plays.prey.filter(g => !plays.pred.includes(g));
  const on = new Set([...plays.pred, ...plays.prey]), pass = g0.filter(g => !on.has(g)).sort((a, b) => String(a.start).localeCompare(String(b.start)));
  const skip: R3 = { w: 0, l: 0, p: 0 }; for (const g of pass) { const c = covered(g, g.side || 'away', finals); if (c === 'W') skip.w++; else if (c === 'L') skip.l++; else if (c === 'P') skip.p++ }
  const dayRec = (d: { date: string; games: G[] }, m: Mode) => { const r = recOf(d.games || [], [m], sport, finals, d.date); if (d.date === today) for (const g of rowsFor(d.games || [], m, sport, d.date).filter(x => x.play).map(x => x.g)) { if (betResult(covered(g, g.side!, finals), 'pred')) continue; const s = evalPick(g[g.side!] + ' ' + (Number(g.bet_line) > 0 ? '+' : '') + g.bet_line, 'Spread', gameOf(g)); if (s === 'W') { r.w++; r.pend-- } else if (s === 'L') { r.l++; r.pend-- } } return r };
  const warn = (g: G) => { const xs = other(date, g.sport, g.eid, g[g.side || 'away'], 'King of the Jungle'); return xs.length ? xs.map(x => x.list + ' is on ' + shortTeam(x.team)).join(', ') + ': the other side' : '' };
  const { gap, rows: hist } = jungleBook(days, finals, today, book), T = gap ? [['Last 8 days', 0]] : [['Since November 30', 0], ['Last 14 days', 1]];
  const H = (m: Mode, sp: string) => hist.find(x => x.md === m && x.sp === sp);
  const Corner = ({ m, title, img, alt }: { m: Mode; title: string; img: string; alt: string }) => { const h = H(m, sport), a = h && { w: h.w, l: h.l, p: h.p }, b = h && { w: h.w14, l: h.l14, p: h.p14 };
    return <div className={'jg-corner ' + m}><img src={img} alt={alt} /><div><h3>{title}</h3><div className="jg-recs">{T.map(([t, i]) => [t, i ? b : a]).map(([t, r]: any) => <div key={t}><span>{t}</span><strong>{r && n(r) ? rc(r) : 'No plays'}</strong>{r && n(r) ? <b><em className={tone(net(r))}>{usd(net(r))}</em>{pct(r)}</b> : null}</div>)}</div></div></div> };
  const Grid = ({ m, title, note, empty }: { m: Mode; title: string; note: string; empty: string }) => { const r = dayRec(day, m); return <><h2 className="gmx-h">{title} <span>{n(r) ? rc(r) + ', ' + usd(net(r)) : ''}</span></h2><p className="jg-note">{note}</p>
    {plays[m].length ? <div className="slp-grid">{plays[m].map(g => <Hunt key={g.sport + g.eid} g={g} mode={m} date={date} game={gameOf(g)} lines={res.lines || {}} finals={finals} warn={warn(g)} />)}</div> : <p className="slp-none">{empty}</p>}</> };
  const when = live ? 'tonight' : 'that day';
  return <section className="slips gmx jg">
    <h2 className="jg-title">King of the Jungle</h2>
    <div className="jg-face"><Corner m="pred" title="Predators" img="art/kotj-predator.webp" alt="The lion over his kill at sunset" /><strong className="jg-big">VS</strong><Corner m="prey" title="Prey" img="art/kotj-prey.webp" alt="The herd grazing at sunrise" /></div>
    <div className="slp-days jg-days" role="group" aria-label="Pick a day">{days.map(d => { const a = dayRec(d, 'pred'), b = dayRec(d, 'prey'), one = (r: any) => n(r) ? rc(r) : r.pend && d.date === today ? r.pend + ' live' : '–'; return <button key={d.date} type="button" aria-pressed={date === d.date} onClick={() => setSel(d.date)}>{lab(d.date)}<span>Predators <strong>{one(a)}</strong></span><span>Prey <strong>{one(b)}</strong></span></button> })}</div>
    <div className="gmx-tabs" role="group" aria-label="Choose sport">{['All', ...SPORTS].map(s => <button key={s} type="button" aria-pressed={sport === s} onClick={() => setSport(s)}>{s === 'All' ? 'All sports' : SPORT_EMOJI[s] + ' ' + s}</button>)}</div>
    <Grid m="pred" title="Predators on the hunt" note="Best teams against the spread. Bet them on the road, only when they’re getting points." empty={'No Predators to bet ' + when + '.'} />
    <Grid m="prey" title="Prey on the menu" note="Worst teams against the spread. Fade them at home, only when they’re favored or getting 6.5 or less." empty={'No Prey to fade ' + when + '.'} />
    {/* Boss 12/16 8:56 PM: "I want the shit filled out the same way the other shit is filled out." Passes are full slips, they just never count. */}
    {pass.length > 0 && <><h2 className="gmx-h">The passes <span>{pass.length} {pass.length === 1 ? 'game' : 'games'}</span></h2>
      <p className="jg-note">A Predator or a Prey is playing, but the spot doesn’t fit your rule, so it doesn’t count.{n(skip) ? ' If you’d bet them anyway: ' + rc(skip) + ', ' + usd(net(skip)) + '.' : ''}</p>
      <div className="slp-grid">{pass.map(g => <Hunt key={g.sport + g.eid} pass g={g} mode={[g.away_pp?.tag, g.home_pp?.tag].includes('Predator') ? 'pred' : 'prey'} date={date} game={gameOf(g)} lines={res.lines || {}} finals={finals} warn="" />)}</div></>}
    <h2 className="gmx-h">Who eats where</h2>
    <table className="jg-table"><thead><tr><th rowSpan={2}>Sport</th><th colSpan={T.length}>Predators</th><th colSpan={T.length}>Prey</th></tr><tr>{[0, 1].flatMap(k => T.map(([t]) => <th key={k + String(t)}>{String(t).replace('November', 'Nov')}</th>))}</tr></thead>
      <tbody>{SPORTS.map(s => <tr key={s}><th>{SPORT_EMOJI[s]} {s}</th>{(['pred', 'prey'] as Mode[]).flatMap(m => { const h = H(m, s); return [[h?.w, h?.l, h?.p], [h?.w14, h?.l14, h?.p14]].slice(0, T.length).map(([w, l, p], i) => { const r = { w: w || 0, l: l || 0, p: p || 0 }; return <td key={m + i}>{n(r) ? <><b>{rc(r)}</b><em className={tone(Math.round(net(r) / 100))}>{Math.round(net(r) / 100) ? usd(net(r)) : 'Even'}</em></> : '–'}</td> }) })}</tr>)}</tbody></table>
  </section>;
}
