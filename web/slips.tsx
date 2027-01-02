// Boss 12/16 7:29 PM: "go ahead and change it up" -> The Short List + Stacking Chips as paper betting slips.
// Cream slips = The Short List, baby blue slips = Stacking Chips. App background stays. NO glows.
// One day strip (last 14 days) drives both lists. Badges always sit beside the team: the big number shrinks to make room.
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { api } from './adapter.ts';
import { useConflicts, shortTeam } from './conflicts.ts';
import { useRanks } from './ranks.tsx';
const slpOne = (b: any) => b.k === 'hog' ? <img key={b.k} className={'slp-b' + ((b as any).hot ? ' slp-hot' : '')} src="art/icon-pumba.webp?v=2" alt="Pumba" title={b.title} /> : b.img ? <img key={b.k} className={'slp-b' + ((b as any).hot ? ' slp-hot' : '')} src={b.img} alt={b.title} title={b.title} /> : <span key={b.k} className={'slp-b slp-be' + ((b as any).hot ? ' slp-hot' : '')} role="img" aria-label={b.title} title={b.title}>{b.emoji}</span>;
import { useBadgeMap, badgesFor, totalBadgesFor, tommyLeak, groupBadges } from './badges.ts';
import { SPORT_EMOJI } from './sportemoji.ts';
import { sameTeam } from '../src/lib/den-lines';
import { findGame, pickMargin, useLiveData, useTick, type Game } from './live.tsx';
import { money, tone, day, blank, add, sigs, teamOf, ouOf, SL_LOGO, marginFor, splitsFor, liveGrade, type Rec } from './shortlist.tsx';

const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(d);
const ago = (n: number) => { const d = new Date(ymd(new Date()) + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10) };
export const minus = (s: any) => String(s ?? '').replace(/-/g, '−');
export const num = (n: number) => String(Math.round(Math.abs(n) * 10) / 10);
const rec = (r: Rec) => r.w + '–' + r.l + (r.p ? '–' + r.p : '');
const pct = (r: Rec) => r.w + r.l ? Math.round(100 * r.w / (r.w + r.l)) : null;
const CHIPS_FROM = '2026-12-29'; // Boss 12/29 9:39 AM: '3 for the money' has its own record; Stacking Chips (12/14-12/28, 26-27) is retired and off the page
export const CREW: [string, string, string][] = [['Hova Da God', 'Hova', 'hova'], ['Nino Brown', 'Nino Brown', 'nino'], ["G' Money", "G' Money", 'g'], ['Big Tony', 'Big Tony', 'tony'], ['Tommy Sharp', 'Tommy Sharp', 'sharps'], ['Uncle Paulie', 'Uncle Paulie', 'paulie']];
const FADE = ['zebra', 'cop', 'rabbit', 'ninojail', 'tonyjail', 'pbad'];
export const marketOf = (pick: string) => ouOf(pick) ? 'Total' : /\sML$/i.test(pick) ? 'ML' : 'Spread';
type CrewRow = [string, string, string, string, string, string, boolean]; // date, sport, matchup, market, pick, analyst, lock

/** Team name with its rank and badges. The badges are glued to the last word so they never land on a line alone. */
/** Boss 12/25: Get Money shows only badges that are up money over their last 20 games. The page sets this while it's open. */
export let teamBadgeFilter: null | ((b: any, sport: string) => boolean) = null;
export const setTeamBadgeFilter = (f: null | ((b: any, sport: string) => boolean)) => { teamBadgeFilter = f };
// Boss 12/27 6:21 PM: an analyst's tickets only wear the badges THAT analyst cashes with — a section can override the page filter
export const BadgeFilterCtx = createContext<null | ((b: any, sport: string) => boolean)>(null);
export function Team({ name, sport, date, skip, fadeOnly, game }: { name: string; sport: string; date: string; skip?: string; fadeOnly?: boolean; game?: string }) {
  useBadgeMap(); const ranks = useRanks(); const ctxF = useContext(BadgeFilterCtx), bf = ctxF || teamBadgeFilter;
  const rk = ranks.find(r => r.sport === sport && r.name.toLowerCase() === name.toLowerCase());
  // Boss 12/21: an Over/Under slip wears the game's totals targets (🎯 Summit Over etc.) on that side
  const ou = /^(over|under)$/i.test(name) && game ? totalBadgesFor(date, sport, game, name).map(x => x.b) : [];
  const bs = (ou.length ? ou : badgesFor(date, sport, name)).filter(b => b.k !== skip && (!fadeOnly || FADE.includes(b.k)) && (!bf || bf(b, sport)));
  const leak = !fadeOnly && bs.length ? tommyLeak(date, sport, name) : '';
  const cut = name.lastIndexOf(' ') + 1;
  return <>{rk && <span className="slp-rk">#{rk.rank} </span>}{name.slice(0, cut)}<span className="slp-keep">{name.slice(cut)}
    {groupBadges(bs).map(it => Array.isArray(it) ? <span key={it[0].combo} className="slp-combo" title="Gold combo: these two together hit 70%+, long run and last 14 days">{it.map(slpOne)}</span> : slpOne(it))}
    {leak && <svg className="slp-b slp-flag" viewBox="0 0 16 16" role="img" aria-label={leak}><title>{leak}</title><rect x="2" y="1" width="1.6" height="14" rx=".8" fill="#12161c" /><path d="M3.6 1.6h9.6l-2.4 3.4 2.4 3.4H3.6z" fill="#1f8a43" /></svg>}
    {bs.some(b => FADE.includes(b.k)) && <span className="slp-fade">FADE</span>}</span></>;
}

// Boss 12/27: crew card backs show the team's badges on their own small line (same filter as Team)
export function TeamBadges({ name, sport, date, game }: { name: string; sport: string; date: string; game?: string }) {
  useBadgeMap(); const ctxF = useContext(BadgeFilterCtx), bf = ctxF || teamBadgeFilter;
  const ou = /^(over|under)$/i.test(name) && game ? totalBadgesFor(date, sport, game, name).map(x => x.b) : [];
  const bs = (ou.length ? ou : badgesFor(date, sport, name)).filter(b => !bf || bf(b, sport));
  if (!bs.length) return null;
  return <span className="gm3-cb">{groupBadges(bs).map(it => Array.isArray(it) ? <span key={it[0].combo} className="slp-combo">{it.map(slpOne)}</span> : slpOne(it))}{bs.some(b => FADE.includes(b.k)) && <span className="slp-fade">FADE</span>}</span>;
}

export const Lock = () => <svg className="slp-lock" role="img" aria-label="locked it" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#12161c" /><path d="M7 9V7.2a3 3 0 0 1 6 0V9" fill="none" stroke="#e3b55c" strokeWidth="1.7" /><rect x="5.6" y="9" width="8.8" height="6.2" rx="1" fill="#e3b55c" /></svg>;

/** Boss 12/16 8:24 PM: "make it look like a scoreboard" (scores ran together as one line of text). Team you bet is on the left. */
export function Scoreboard({ g, team }: { g: Game; team?: string }) {
  const a = [g.awayName || g.awayAbbr, g.as, g.awayAbbr], h = [g.homeName || g.homeAbbr, g.hs, g.homeAbbr], flip = !!team && sameTeam(String(g.home), team);
  return <div className="slp-sb" role="img" aria-label={(g.awayName || g.awayAbbr) + ' ' + g.as + ', ' + (g.homeName || g.homeAbbr) + ' ' + g.hs + ', ' + (g.state === 'post' ? 'final' : g.detail)}>
    {(flip ? [h, a] : [a, h]).map(([n, s, ab], i) => <div key={i} className="slp-sbt"><span className="slp-nm">{n}</span><span className="slp-ab">{ab}</span><strong>{s}</strong></div>)}
    <div className="slp-sbc">{g.state === 'post' ? 'Final' : g.detail}</div></div>;
}

function Slip({ x, date, g, ex, crew, skip, children }: { x: any; date: string; g: Game | null; ex: any; crew: CrewRow[]; skip: string; children?: any }) {
  const pick = String(x.pick || ''), mk = marketOf(pick), ou = ouOf(pick), team = teamOf(pick), mu = String(x.matchup || '');
  const ends = mu.split(/\s+at\s+/), road = !!team && ends.length === 2 && sameTeam(team, ends[0]), opp = team && ends.length === 2 ? (road ? ends[1] : ends[0]) : '';
  const line = mk === 'ML' ? 'ML' : (pick.match(/([+-]?\d+(?:\.\d+)?)\s*$/) || [])[1] || (/\bPK$/i.test(pick) ? 'PK' : '');
  const name = ou ? (ou === 'over' ? 'Over ' : 'Under ') + line : team || pick;
  // who's on this side
  const side = (p: string) => ou ? ouOf(p) === ou : !ouOf(p) && !!team && sameTeam(teamOf(p), team);
  const here = crew.filter(r => r[0] === date && r[1] === x.sport && side(r[4]) && (r[2] === mu || (ends.length === 2 && ends.every(t => r[2].split(/\s+at\s+/).some(z => sameTeam(t, z))))));
  const faces = CREW.map(([a, label, f]) => { const r = here.filter(z => z[5] === a && z[3] === mk); return r.length ? { label, f, lock: r.some(z => z[6]) } : null }).filter(Boolean) as { label: string; f: string; lock: boolean }[];
  const mine = here.filter(r => r[5] === 'Johnny Biz').map(r => r[3] === 'ML' ? 'on the moneyline' : 'at ' + minus((r[4].match(/([+-]?\d+(?:\.\d+)?)\s*$/) || [])[1] || r[4]));
  const sp = splitsFor(x, date, ex), tm = sp?.tom;
  // tickets % on our side from the same Tommy row
  const tr = tm && (ex?.[date]?.splits || []).find((r: any[]) => r[0] === x.sport && r[1] === mu && r[6] === 'Tommy Sharp' && r[2] === tm.mkt);
  const tix = tr ? (tm!.with ? tr[4] : 100 - tr[4]) : null;
  // result / live
  const p2 = ou ? (pick.match(/\b(over|under)\s+[\d.]+/i) || [pick])[0] : pick;
  const res = String(x.result || ''), live = !res && g?.state === 'in';
  const m = res ? marginFor(x, date, ex) ?? pickMargin(p2, mk, g) : live ? pickMargin(p2, mk, g) : null;
  const score = g && g.state !== 'pre' ? g.awayAbbr + ' ' + g.as + ', ' + g.homeAbbr + ' ' + g.hs : '';
  const exg = !score && res ? (ex?.[date]?.games || []).find((r: any[]) => r[0] === x.sport && ends.length === 2 && sameTeam(r[1], ends[0]) && sameTeam(r[2], ends[1])) : null;
  const final = res ? score || (exg ? exg[3] + '–' + exg[4] : '') : '';
  const tip = x.tip_ct || (g?.start ? new Date(g.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) : '');
  const fl = sigs(x);
  // Boss 12/16: badges stay on the team's line. Shrink the big number first, then the name a touch; only a very long name wraps.
  const el = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const a = el.current; if (!a) return; let w = 0;
    const fit = () => {
      const h = a.querySelector('.slp-team') as HTMLElement, n = a.querySelector('.slp-num') as HTMLElement; if (!h || !n) return;
      n.style.fontSize = h.style.fontSize = ''; h.classList.remove('one'); if (!h.querySelector('.slp-b')) return;
      h.classList.add('one'); const ok = () => h.scrollWidth <= h.clientWidth;
      for (let z = 46; z > 28 && !ok();) n.style.fontSize = (z -= 2) + 'px';
      for (let z = 25; z > 20 && !ok();) h.style.fontSize = (z -= 1) + 'px';
      if (!ok()) { h.classList.remove('one'); h.style.fontSize = ''; n.style.fontSize = '36px' }
    };
    fit(); w = a.clientWidth; document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(() => { if (a.clientWidth !== w) { w = a.clientWidth; fit() } }); ro.observe(a); return () => ro.disconnect();
  });
  return <article className="slp" ref={el}>
    <div className="slp-top">
      <div>
        <div className="slp-when"><span className="slp-ball" aria-hidden="true">{SPORT_EMOJI[x.sport] || '🏀'}</span><span className={'slp-tag ' + x.sport}>{x.sport}</span>{tip && <b>{tip}</b>}</div>
        <p className="slp-team" role="heading" aria-level={3}>{(x.eye === 'green' || x.eye === 'red') && <img className="slp-eye" src={'art/target-' + x.eye + '.webp'} alt="" />}<Team name={name} sport={x.sport} date={date} skip={skip} /></p>
        <div className="slp-game">{opp ? <>{road ? 'at ' : 'vs '}<Team name={opp} sport={x.sport} date={date} fadeOnly /></> : mu}</div>
      </div>
      <div className="slp-line"><span className="slp-num">{minus(line)}</span><span>{x.odds == null ? '' : Number(x.odds) > 0 ? '+' + Number(x.odds) : minus(x.odds)}</span></div>
    </div>
    {res ? <div className={'slp-res ' + (res === 'W' ? 'w' : res === 'L' ? 'l' : 'p')}><span>{res === 'W' ? '✓' : res === 'L' ? '✕' : '∞'}</span><span>{/^push$/i.test(res) ? 'Push' : (res === 'W' ? 'Won' : 'Lost') + (m == null ? '' : ' by ' + num(m))}{final && !score && <small>Final {final}</small>}</span><span>{money(Number(x.net_cents) || 0)}</span>{score && <Scoreboard g={g!} team={team} />}</div>
      : live ? <div className={'slp-res live ' + (m != null && m > 0 ? 'up' : m != null && m < 0 ? 'down' : '')}><Scoreboard g={g!} team={team} />{/* Boss 12/16 7:41 PM: arrows, no words. Forest green box + up = covering, burgundy box + down = not, arrow and text white */ m != null && <span className="slp-arrow" aria-label={m === 0 ? 'Dead even' : (m > 0 ? 'Covering by ' : 'Not covering by ') + num(m)}>{m !== 0 && <svg aria-hidden="true" viewBox="0 0 20 22"><path d={m > 0 ? 'M10 1 19 11h-5.5v10h-7V11H1z' : 'M10 21 1 11h5.5V1h7v10H19z'} fill="currentColor" /></svg>}{num(m)}</span>}</div> : null}
    {faces.length > 0 && <div className="slp-crew">{faces.map(f => <span key={f.f}><img src={'art/face-' + f.f + '.webp?v=2'} alt={f.label} title={f.label + (f.lock ? ' (lock)' : '')} />{f.lock && <Lock />}</span>)}</div>}
    {tm && <><div className="slp-money"><span>Tommy’s {tm.mkt === 'ML' && mk !== 'ML' ? 'moneyline ' : ''}money {tm.pct}%</span>{tix != null && <span>Tickets {tix}%</span>}</div>
      <div className="slp-bar"><i style={{ width: tm.pct + '%' }} />{tix != null && <u style={{ left: Math.min(99, tix) + '%' }} />}</div></>}
    {fl.length > 0 && <div className="slp-sig" title={fl.join('\n')}>{fl.map((s, i) => <img key={i} src="art/signal-flame.webp" alt="" />)}<b>{fl.length} signal{fl.length > 1 ? 's' : ''}</b></div>}
    {x.why && <p className="slp-why">{x.why}</p>}
    {children}
    {mine.length > 0 && <div className="slp-mine"><svg aria-hidden="true" viewBox="0 0 24 18" width="30"><path d="M2 16 1 4l6 5 5-8 5 8 6-5-1 12z" fill="#b57a12" /></svg>{(res ? 'You had it ' : 'You’re on it ') + [...new Set(mine)].join(' and ')}</div>}
  </article>;
}

/** Both lists for one day (own component so scores never carry over between days). */
function Day({ date, sl, ch, ex, crew, revision, chipsRec, art }: { date: string; sl: any[]; ch: any[]; ex: any; crew: CrewRow[]; revision: any; chipsRec: Rec; art: string }) {
  const { games } = useLiveData(date, date >= ago(1) ? 60000 : 3600000);
  const other = useConflicts(revision);
  const warn = (x: any, mine: string) => { const xs = other(date, x.sport, x.eid, teamOf(x.pick), mine); return xs.length ? <p className="slp-warn">⚠️ {xs.map(z => z.list + ' is on ' + shortTeam(z.team) + (z.pass ? ' (a pass there)' : '')).join(', ')}: the other side of this game</p> : null };
  const shared = ch.filter(y => other.same(date, y.sport, y.eid, teamOf(y.pick), 'The Short List')).length;
  return <>
    {sl.length ? <div className="slp-grid">{sl.map((x, i) => <Slip key={i} x={x} date={date} g={findGame(games, x.sport, x.matchup) as Game | null} ex={ex} crew={crew} skip="short">{warn(x, 'The Short List')}</Slip>)}</div> : <p className="slp-none">No Gorilla ℞ plays this day.</p>}
    <div id="stacking-chips" style={{ scrollMarginTop: 120 }} />
    <ChipsHead r={chipsRec} art={art} />
    {ch.length ? <div className="slp-grid chips">{ch.map((x, i) => <Slip key={i} x={x} date={date} g={findGame(games, x.sport, x.matchup) as Game | null} ex={ex} crew={crew} skip="three">{warn(x, '3 for the money')}{date < '2026-12-29' && shared > 2 && other.same(date, x.sport, x.eid, teamOf(x.pick), 'The Short List') && <p className="slp-warn">⛔ {shared} games shared with The Short List today: the max is 2</p>}</Slip>)}</div> : <p className="slp-none">{date < CHIPS_FROM ? '3 for the money started December 29.' : 'No 3 for the money plays this day.'}</p>}
  </>;
}
function ChipsHead({ r, art }: { r: Rec; art: string }) {
  return <div className="slp-head slp-chips-head"><img src="art/chips-crew.webp?v=20261229" alt="Nino holding Paulie and Tommy apart at the bar" />
    <div><h2>3 for the money 💵</h2><div className="slp-recs"><div><span>Since December 29</span><strong>{rec(r)}</strong><b><em className={tone(r.net)}>{money(r.net)}</em>{pct(r) != null && ' at ' + pct(r) + '%'}</b></div></div></div></div>;
}

const RING: Record<string, string> = { CBB: '#8fa2d2', CFB: '#dea87b', NFL: '#ffffff', NBA: '#8fb84a' };
export default function Slips({ revision, sports, chipsPicture }: { revision: any; sports: string[]; chipsPicture: string }) {
  const [sl, setSl] = useState<any[] | null>(null), [ch, setCh] = useState<any[]>([]), [err, setErr] = useState(''), [open, setOpen] = useState(''), [ex, setEx] = useState<any>(null), [crew, setCrew] = useState<CrewRow[]>([]);
  const tick = useTick(), strip = useRef<HTMLDivElement>(null);
  useEffect(() => { let on = true;
    // Boss 12/29 meeting: the Short List is DONE; this slot is now the Gorilla ℞ (G + Nino: both locked, or Nino lock/high with G coin-flipping it)
    api('gnlists').then(async v => { if (!on) return; if (!Array.isArray(v)) { setErr(v?.error || 'Could not load this list'); return } setErr(''); setSl(p => p || v); const o = await liveGrade(v); if (on) setSl(o) }).catch(e => on && setErr(String(e?.message || e)));
    api('chips').then(async v => { if (!on || !Array.isArray(v)) return; const r = v.filter((s: any) => String(s.date) >= CHIPS_FROM).map((s: any) => ({ ...s, plays: (s.plays || []).slice(0, String(s.date) >= '2026-12-22' ? 5 : 4) })); setCh(p => p.length ? p : r); const o = await liveGrade(r); if (on) setCh(o) }).catch(() => { });
    return () => { on = false } }, [revision, tick]);
  useEffect(() => { let on = true; fetch('/api/sl-crew').then(r => r.json()).then(v => on && Array.isArray(v) && setCrew(v)).catch(() => { }); return () => { on = false } }, [revision]);
  const keep = (x: any) => !sports.length || sports.includes(x.sport);
  const plays = (rows: any[] | null, d: string) => (((rows || []).find(s => s.date === d)?.plays || []) as any[]).filter(keep);
  const from = ago(14), today = ago(0);
  const dates = [...new Set([today, ...(sl || []).map(s => String(s.date)), ...ch.map(s => String(s.date))])].filter(d => d >= from && (d === today || plays(sl, d).length || plays(ch, d).length)).sort().reverse(); // 12/29: tonight always shows, even with no plays, so the page never opens on yesterday
  const key = dates.join();
  useEffect(() => { if (!key) return; let on = true; api('sl_extras', { dates: key.split(',') }).then(v => on && v && !v.error && setEx(v)).catch(() => { }); return () => { on = false } }, [key, revision]);
  if (err && !sl) return <p className="ndl-note">{err}</p>;
  if (!sl) return <p className="ndl-note">Pulling the list…</p>;
  const all = blank(), l14 = blank(), by: Record<string, [Rec, Rec]> = {}, chips = blank();
  for (const s of sl) for (const x of (s.plays || []).filter(keep)) { if (x.half) continue; add(all, x); const b = by[x.sport] ||= [blank(), blank()]; add(b[0], x); if (s.date >= from) { add(l14, x); add(b[1], x) } }
  for (const s of ch) for (const x of (s.plays || []).filter(keep)) add(chips, x);
  const shown = dates.includes(open) ? open : dates[0] || '';
  const dayRec = (d: string) => { const r = blank(); plays(sl, d).forEach(x => add(r, x)); return r };
  const label = (d: string) => d === today ? 'Tonight' : day(d);
  const r0 = dayRec(shown), settled = r0.w + r0.l + r0.p;
  const Top = ({ t, r }: { t: string; r: Rec }) => <div><span>{t}</span><strong>{rec(r)}</strong><b><em className={tone(r.net)}>{money(r.net)}</em>{pct(r) != null && ' at ' + pct(r) + '%'}</b></div>;
  return <section className="slips">
    <div className="slp-head"><img src="art/gorilla-rx.webp?v=20261229" alt="Nino with the clipboard and G in the tank picking the Gorilla prescription" />
      <div><h2>Gorilla ℞</h2><p className="slp-rx">G and Nino both lock the same team, or Nino locks it or has it high and G coin-flips it.</p><div className="slp-recs"><Top t="All time" r={all} /><Top t="Last 14 days" r={l14} /></div></div></div>
    {!dates.length ? <p className="slp-none">No Gorilla ℞ plays{sports.length ? ' for ' + sports.join(' + ') : ''} in the last 14 days.</p> : <>
      <div className="slp-days" ref={strip} role="group" aria-label="Pick a day">{dates.map(d => { const r = dayRec(d), n = r.w + r.l + r.p; return <button key={d} type="button" aria-pressed={d === shown} onClick={e => { setOpen(d); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' }) }}>
        {label(d)}<strong>{n ? rec(r) : r.pend}</strong><span className={n ? tone(r.net) : ''}>{n ? money(r.net) : r.pend === 1 ? 'play' : 'plays'}</span></button> })}</div>
      <p className="slp-sum">{settled ? label(shown) + ': ' + rec(r0) + ', ' + (r0.net > 0 ? 'up ' : r0.net < 0 ? 'down ' : 'even ') + (r0.net ? money(r0.net).slice(1) : '') + (r0.pend ? ', ' + r0.pend + ' still to go' : '') : r0.pend + (r0.pend === 1 ? ' play' : ' plays') + '. The crown marks the ones you bet.'}</p>
      <Day key={shown} date={shown} sl={plays(sl, shown)} ch={plays(ch, shown)} ex={ex} crew={crew} revision={revision} chipsRec={chips} art={chipsPicture} />
    </>}
    <h2 className="slp-eat">Where the Gorilla ℞ eats</h2>
    <div className="slp-rings">{['CBB', 'CFB', 'NFL', 'NBA'].filter(s => by[s]).map(s => { const [a, b] = by[s], p = pct(a) || 0; return <div key={s}>
      <svg role="img" aria-label={s + ' ' + rec(a) + ', ' + p + ' percent'} viewBox="0 0 100 100"><circle cx="50" cy="50" r="43" fill="none" stroke="#2b313a" strokeWidth="9" /><circle cx="50" cy="50" r="43" fill="none" stroke={RING[s]} strokeWidth="9" strokeDasharray={(270.2 * p / 100).toFixed(1) + ' 271'} transform="rotate(-90 50 50)" /><image href={SL_LOGO[s]} x="30" y="20" width="40" height="36" /><text x="50" y="75" textAnchor="middle" fill="#f6e8cc" fontSize="17">{p}%</text></svg>
      <b>{s} {rec(a)}</b><b className={tone(a.net)}>{money(a.net)}</b><small>Last 14 days<br />{b.w + b.l + b.p ? rec(b) + ', ' + money(b.net) : 'No plays'}</small></div> })}</div>
  </section>;
}
