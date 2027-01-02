// Get Money, the mix (Boss approved the mockup 12/25 9:41 PM: "Go ahead and make it live").
// Top to bottom: his night + week, the sliding days, the day's games (sport buttons, badges that are up money, a ticker he can drag),
// the opened game (covered by / lost by + points, live winning by / losing by), the crew ranked by wins with poker chips
// (blue = lock win, white = high, green = coin flip) on Nino's animated cards, then his own slips.
// Every badge on this page has to be up money over its last 20 graded games (Boss 12/25: "Only badges in the green make it").
// 65% size on computers (Boss 12/25 9:20 PM). No glows.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { compCrew, offset, summarize } from '../src/lib/engine';
import { sameTeam } from '../src/lib/den-lines';
import { BADGE_INFO, badgesFor, totalBadgesFor, useBadgeMap, useBadgeMarks } from './badges.ts';
import { useLiveData, findGame, evalPick, evalH1, pickMargin, type Game } from './live.tsx';
import { teamOf, ouOf } from './shortlist.tsx';
import { Team, TeamBadges, BadgeFilterCtx, minus, num, setTeamBadgeFilter } from './slips.tsx';
import { money, winOf, riskOf, legsOf, gmDays, gmSpan, SHORT } from './getmoney.tsx';
import { Mine } from './getmoney2.tsx';
import { BadgeWhy } from './badgelog.tsx';
import GmKey from './gmkey.tsx';
import { FlagCtx, useFlagBook } from './flags.tsx';
import { api } from './adapter.ts';
import { SPORT_EMOJI } from './sportemoji.ts';

const BOSS = 'Johnny Biz', MK = ['Spread', 'Total', 'ML'];
const tone = (n: number) => n > 0 ? 'green' : n < 0 ? 'red' : '';
const isV = (p: any) => /void/i.test(String(p.result || '')) || /^(pass|void)/i.test(String(p.status || ''));
const KEY: Record<string, string> = { 'Hova Da God': 'hova', 'Nino Brown': 'nino', "G' Money": 'g', 'Tommy Sharp': 'sharps', 'Uncle Paulie': 'paulie', 'Big Tony': 'tony', [BOSS]: 'johnny' };
const NAME: Record<string, string> = { 'Hova Da God': 'Hova', 'Nino Brown': 'Nino', "G' Money": 'G’ Money', 'Tommy Sharp': 'Tommy', 'Uncle Paulie': 'Paulie', 'Big Tony': 'Big Tony', [BOSS]: 'You' };
const FADE = ['zebra', 'cop', 'rabbit', 'ninojail', 'tonyjail', 'pbad'];
const fx = (n: number) => num(Math.abs(n));
const nick = (t: string) => { const w = String(t || '').split(' '); return w.length > 2 && /^(Trail|Golden|Red|Blue|Green|Rainbow|Fighting|Mean|Crimson|Tar|Blue)$/.test(w[w.length - 2]) ? w.slice(-2).join(' ') : w[w.length - 1] };
const lineOf = (pick: string) => (String(pick).replace(/\s*\(.*\)$/, '').match(/\s([+-]?\d+(?:\.\d+)?)\s*$/) || [])[1] || '';
const md = (d: string, today: string) => d === today ? 'Tonight' : new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const mdS = (d: string) => +d.slice(5, 7) + '/' + +d.slice(8, 10);
const tipCT = (g: Game | null) => g?.start ? new Date(g.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) : '';
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
type Row = { p: any; g: Game | null; s: string };

/* ---------- badge records: last 20 graded games for every badge (bone split by sport, like the KEY) ---------- */
const bk = (k: string, sport: string) => k === 'bone' ? 'bone@' + (sport === 'NBA' ? 'NBA' : sport === 'NFL' ? 'NFL' : 'COL') : k;
const BONE_IMG: Record<string, string> = { 'bone@NBA': 'art/icon-bone-nba.webp', 'bone@NFL': 'art/icon-bone-nfl.webp', 'bone@COL': 'art/icon-bone.webp' };
type Rec = { w: number; l: number; p: number; net: number; games: any[] };
function useBadgeRecs(): Record<string, Rec> {
  const marks = useBadgeMarks();
  return useMemo(() => {
    const by: Record<string, any[]> = {}, seen = new Set<string>();
    for (const m of (marks || []) as any[]) { if (!(m.result === 'W' || m.result === 'L' || m.result === 'Push')) continue; const K = bk(m.k, m.sport), id = K + '|' + m.date + '|' + m.name; if (seen.has(id)) continue; seen.add(id); (by[K] ||= []).push(m) }
    const out: Record<string, Rec> = {};
    for (const [K, ms] of Object.entries(by)) { const last = ms.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0).slice(0, 20); const r: Rec = { w: 0, l: 0, p: 0, net: 0, games: last }; for (const m of last) { if (m.result === 'W') r.w++; else if (m.result === 'L') r.l++; else r.p++; r.net += Number(m.net) || 0 } out[K] = r }
    return out;
  }, [marks]);
}
const bName = (K: string) => K.startsWith('bone@') ? ({ 'bone@NBA': 'NBA Dog Bone', 'bone@NFL': 'NFL Dog Bone', 'bone@COL': 'College Dog Bone' } as any)[K] : (BADGE_INFO as any)[K]?.name || K;
const bIcon = (K: string, size = 34) => { const k = K.split('@')[0], src = BONE_IMG[K] || (BADGE_INFO as any)[k]?.img; return src ? <img src={src} alt="" style={{ width: size, height: size, objectFit: 'contain' }} /> : <span className="gm3-em" style={{ fontSize: size * .78, lineHeight: size + 'px', width: size }} aria-hidden="true">{(BADGE_INFO as any)[k]?.emoji || '•'}</span> };
const lnTxt = (m: any) => m.k === 'shep' && m.sport === 'NBA' ? ' ML' : m.ln == null || /^(Over|Under) /.test(m.name) ? '' : ' ' + (m.ln > 0 ? '+' : '') + (m.ln === 0 ? 'PK' : m.ln);

/* ---------- competition tiers (lock / high / coin) for the chip stacks ---------- */
const TIERS = ['lock', 'high', 'low', 'coin'];
// Boss 12/29: Competition #3 stakes ($400/$300/$200/$100). Only used until the real tier loads.
export const tierByRisk = (d: string, r: number) => d >= '2026-12-29' ? (r >= 40000 ? 'lock' : r >= 30000 ? 'high' : r >= 20000 ? 'low' : 'coin') : r >= 30000 ? 'lock' : r >= 20000 ? 'high' : 'coin';
export function useTiers(today: string, rev: any): Map<string, string> {
  const [m, setM] = useState<Map<string, string>>(new Map());
  useEffect(() => { let on = true; const from = offset(today, -7);
    Promise.all(compCrew.flatMap(who => TIERS.map(tier => api('comp_tier_ids', { who, tier, from, to: today }).then((ids: any) => (Array.isArray(ids) ? ids : []).map((id: string) => [id, tier] as [string, string])).catch(() => [] as [string, string][]))))
      .then(xs => { if (on) setM(new Map(xs.flat())) });
    return () => { on = false } }, [today, rev]);
  return m;
}

/* ---------- chip stacks ---------- */
const Chip = ({ id, top, side, stripe }: { id: string; top: string; side: string; stripe: string }) => <symbol id={id} viewBox="0 0 30 12"><path d="M1 4.5v3c0 2.2 6.3 4 14 4s14-1.8 14-4v-3z" fill={side} /><path d="M6 9.6v2M15 10.3v1.7M24 9.6v2" stroke={stripe} strokeWidth="3" /><ellipse cx="15" cy="4.5" rx="14" ry="4" fill={top} /><ellipse cx="15" cy="4.5" rx="9.5" ry="2.5" fill="none" stroke={stripe} strokeWidth="1.2" strokeDasharray="3 2.4" /></symbol>;
const Stack = ({ id, chip }: { id: string; chip: string }) => <symbol id={id} viewBox="0 0 30 44">{[32, 25, 18, 11, 4, -3].map(y => <use key={y} href={'#' + chip} y={y} width="30" height="12" />)}</symbol>;
const ChipDefs = () => <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs>
  <Chip id="gm3-cB" top="#2f6fd1" side="#173f80" stripe="#f3e6c8" /><Chip id="gm3-cW" top="#f4efe3" side="#b9b09c" stripe="#2f6fd1" /><Chip id="gm3-cP" top="#7a3fc4" side="#4a2380" stripe="#f3e6c8" /><Chip id="gm3-cG" top="#2f9a4e" side="#1a5a2d" stripe="#f3e6c8" />
  <Stack id="gm3-sB" chip="gm3-cB" /><Stack id="gm3-sW" chip="gm3-cW" /><Stack id="gm3-sP" chip="gm3-cP" /><Stack id="gm3-sG" chip="gm3-cG" /></defs></svg>;
const TC: Record<string, string> = { lock: 'B', high: 'W', low: 'P', coin: 'G' };
const StackIcon = ({ t, cls }: { t: string; cls?: string }) => <svg className={cls} viewBox="0 0 30 44" aria-hidden="true"><use href={'#gm3-s' + t} /></svg>;

/* ---------- the sliding days ---------- */
function Days({ days, view, setView, label }: { days: string[]; view: string; setView: (d: string) => void; label: (d: string) => { top: string; rec: string; net: string; cls: string } }) {
  const order = [...days].reverse(), sel = Math.max(0, order.indexOf(view)), box = useRef<HTMLDivElement>(null), [pos, setPos] = useState(sel), drag = useRef<{ x: number; p: number; moved: boolean } | null>(null);
  useEffect(() => { setPos(sel) }, [sel]);
  const pick = (i: number) => { const d = order[Math.max(0, Math.min(order.length - 1, i))]; if (d && d !== view) setView(d); else setPos(sel) };
  return <div className="gm3-flow" ref={box} role="listbox" aria-label="Pick a day" tabIndex={0}
    onKeyDown={e => { if (e.key === 'ArrowLeft') pick(sel - 1); if (e.key === 'ArrowRight') pick(sel + 1) }}
    onPointerDown={e => { drag.current = { x: e.clientX, p: pos, moved: false }; (e.currentTarget as any).setPointerCapture?.(e.pointerId) }}
    onPointerMove={e => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 6) d.moved = true; if (d.moved) setPos(Math.max(0, Math.min(order.length - 1, d.p - dx / 130))) }}
    onPointerUp={() => { const d = drag.current; drag.current = null; if (d?.moved) pick(Math.round(pos)) }} onPointerCancel={() => { drag.current = null; setPos(sel) }}>
    {order.map((d, i) => { const k = i - pos, a = Math.abs(k), L = label(d), on = i === sel;
      return <div key={d} role="option" aria-selected={on} className={'gm3-day' + (on ? ' sel' : '') + (drag.current ? ' drag' : '')} onClick={() => { if (!drag.current?.moved) pick(i) }}
        style={{ transform: `translateX(${k * (a < 1 ? a : 1) * 150 + (k > 0 ? 1 : -1) * Math.max(0, a - 1) * 60}px) translateZ(${-a * 110}px) rotateY(${Math.max(-55, Math.min(55, -k * 45))}deg)`, opacity: a > 3.2 ? 0 : 1 - a * .18, zIndex: 100 - Math.round(a * 10) }}>
        <small>{L.top}</small><strong>{L.rec}</strong><em className={L.cls}>{L.net}</em></div> })}
  </div>;
}

/* ---------- the ticker: drifts by itself, swipe or drag it any time, picks back up 3 s after you let go ---------- */
// Boss 12/27 5:11 PM: the badge row drags with the mouse (and the wheel / arrows) so the hidden badges can be reached
function useDragRow() {
  const el = useRef<HTMLDivElement>(null), [ends, setEnds] = useState<[boolean, boolean]>([false, false]);
  useEffect(() => { const T = el.current; if (!T) return; let x0: number | null = null, s0 = 0, moved = false;
    const upd = () => setEnds([T.scrollLeft > 2, T.scrollLeft + T.clientWidth < T.scrollWidth - 2]);
    const down = (e: PointerEvent) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; x0 = e.clientX; s0 = T.scrollLeft; moved = false };
    const move = (e: PointerEvent) => { if (x0 == null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 5) { moved = true; T.classList.add('grab') } if (moved) T.scrollLeft = s0 - dx };
    const up = () => { if (x0 == null) return; x0 = null; T.classList.remove('grab'); setTimeout(() => { moved = false }, 0) };
    const click = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation() } };
    const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && T.scrollWidth > T.clientWidth) { const before = T.scrollLeft; T.scrollLeft += e.deltaY; if (T.scrollLeft !== before) e.preventDefault() } };
    T.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); T.addEventListener('click', click, true); T.addEventListener('wheel', wheel, { passive: false }); T.addEventListener('scroll', upd, { passive: true });
    const ro = new ResizeObserver(upd); ro.observe(T); if (T.firstElementChild) ro.observe(T.firstElementChild); upd();
    return () => { T.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); T.removeEventListener('click', click, true); T.removeEventListener('wheel', wheel); T.removeEventListener('scroll', upd); ro.disconnect() } }, []);
  const nudge = (d: number) => el.current?.scrollBy({ left: d * Math.max(200, (el.current.clientWidth || 400) * .7), behavior: reduced() ? 'auto' : 'smooth' });
  return { el, ends, nudge };
}
function Ticker({ children, still, paused }: { children: any; still: boolean; paused: boolean }) {
  const el = useRef<HTMLDivElement>(null), dragged = useRef(false);
  useEffect(() => { const T = el.current; if (!T) return; let hold = 0, last = 0, acc = 0, raf = 0, x0: number | null = null, s0 = 0;
    const half = () => (T.firstElementChild as HTMLElement)?.scrollWidth / 2 || 0, touch = () => { hold = performance.now() + 3000 };
    const tick = (t: number) => { const dt = last ? Math.min(50, t - last) : 0; last = t; const stop = T.dataset.still === '1' || T.dataset.paused === '1' || reduced();
      if (!stop && performance.now() > hold) { acc += dt * .035; if (acc >= 1) { const n = Math.floor(acc); acc -= n; T.scrollLeft += n } }
      if (T.dataset.still !== '1') { const h = half(); if (h > 0) { if (T.scrollLeft >= h) T.scrollLeft -= h; else if (T.scrollLeft <= 0 && performance.now() < hold) T.scrollLeft += h } }
      raf = requestAnimationFrame(tick) };
    raf = requestAnimationFrame(tick);
    const down = (e: PointerEvent) => { touch(); if (e.pointerType !== 'mouse') return; x0 = e.clientX; s0 = T.scrollLeft; dragged.current = false };
    const move = (e: PointerEvent) => { if (x0 == null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 5) { dragged.current = true; T.classList.add('grab') } if (dragged.current) { T.scrollLeft = s0 - dx; touch() } };
    const up = () => { if (x0 == null) return; x0 = null; T.classList.remove('grab'); setTimeout(() => { dragged.current = false }, 0) };
    const opts = { passive: true } as any;
    T.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    ['touchstart', 'wheel', 'keydown'].forEach(ev => T.addEventListener(ev, touch, opts));
    const click = (e: MouseEvent) => { if (dragged.current) { e.preventDefault(); e.stopPropagation() } }; T.addEventListener('click', click, true);
    return () => { cancelAnimationFrame(raf); T.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); ['touchstart', 'wheel', 'keydown'].forEach(ev => T.removeEventListener(ev, touch)); T.removeEventListener('click', click, true) } }, []);
  return <div className="gm3-ticker" ref={el} data-still={still ? '1' : '0'} data-paused={paused ? '1' : '0'}><div className="gm3-belt">{children}</div></div>;
}

/* one line for the whole game (Boss 12/25: both sides have to mirror): the line most of the crew took, flipped for the other side */
// Boss 12/27 2:13 AM: badge panel's game rows show ✓ / ✕ + by how much once final (bet side: fades flip)
const nz = (x: any) => String(x || '').toLowerCase().replace(/[^a-z0-9.]/g, '');
function onMargin(x: GameX, t: string, fade: boolean): number | null {
  let m: number | null;
  if (/^(Over|Under) /.test(t)) m = pickMargin(t, 'Total', x.g as any);
  else { const ln = gameLine(x, t); if (!ln) return null; m = pickMargin(t + ' ' + (ln === 'PK' ? 'PK' : ln), 'Spread', x.g as any) }
  return m == null ? null : fade ? -m : m;
}
function gameLine(x: GameX, t: string): string {
  const ends = x.matchup.split(/\s+at\s+/);
  const homeLines = x.rows.filter(r => r.p.market === 'Spread' && !ouOf(r.p.pick)).map(r => { const L = Number(lineOf(r.p.pick)); if (!lineOf(r.p.pick) || isNaN(L)) return null; return sameTeam(teamOf(r.p.pick), ends[1] || '') ? L : sameTeam(teamOf(r.p.pick), ends[0]) ? -L : null }).filter((v): v is number => v != null);
  if (!homeLines.length) return '';
  const homeLine = [...new Set(homeLines)].sort((p, q) => homeLines.filter(v => v === q).length - homeLines.filter(v => v === p).length || Math.abs(p) - Math.abs(q))[0];
  const L = sameTeam(t, ends[1] || '') ? homeLine : sameTeam(t, ends[0]) ? -homeLine : NaN;
  return isNaN(L) ? '' : L === 0 ? 'PK' : (L > 0 ? '+' : '') + L;
}

/* ---------- one opened game ---------- */
type GameX = { sport: string; matchup: string; g: Game | null; rows: Row[] };
function OpenGame({ x, date, green }: { x: GameX; date: string; green: (b: any, sport: string) => boolean }) {
  useBadgeMap(); const g = x.g, ends = x.matchup.split(/\s+at\s+/), st = g?.state || 'pre';
  const onTeam = (t: string) => x.rows.filter(r => MK.includes(r.p.market) && r.p.market !== 'Total' && !ouOf(r.p.pick) && sameTeam(teamOf(r.p.pick), t));
  const lineFor = (t: string, _o: string) => gameLine(x, t);
  const side = (t: string, o: string, away: boolean) => {
    const ln = lineFor(t, o), pts = g && st !== 'pre' ? (away ? g.as : g.hs) : null, m = g && st !== 'pre' ? pickMargin(t + (ln ? ' ' + ln : ''), ln ? 'Spread' : 'ML', g) : null;
    const res = m == null ? null : st === 'post' ? (m > 0 ? 'Covered by ' + fx(m) : m < 0 ? 'Lost by ' + fx(m) : 'Push') : (m > 0 ? 'Winning by ' + fx(m) : m < 0 ? 'Losing by ' + fx(m) : 'Even');
    const who = onTeam(t);
    return <div className={'gm3-side' + (m == null ? '' : m > 0 ? ' cov' : m < 0 ? ' lost' : '')}>
      <div className="gm3-sh"><h4><Team name={t} sport={x.sport} date={date} /></h4>{res && <div className={'gm3-rs' + (st === 'in' ? ' live' : '') + (m! > 0 ? ' cv' : m! < 0 ? ' ls' : ' ps')}><b>{res}</b><span>{pts}</span></div>}</div>
      <div className="gm3-line">{minus(ln) || (who.some(r => r.p.market === 'ML') ? 'ML' : '')}</div>
      {who.length ? <div className="gm3-fs">{[...new Set(who.map(r => r.p.analyst))].map(a => <figure key={a}><img src={'art/face-' + (KEY[a] || 'johnny') + '.webp?v=2'} alt="" /><figcaption>{NAME[a] || a}{who.some(r => r.p.analyst === a && r.p.market === 'ML') && !who.some(r => r.p.analyst === a && r.p.market === 'Spread') ? ' ML' : ''}</figcaption></figure>)}</div> : <div className="gm3-nobody">Nobody on this side</div>}
    </div> };
  const ou = x.rows.filter(r => r.p.market === 'Total'), tb = totalBadgesFor(date, x.sport, x.matchup).filter(({ b }) => green(b, x.sport));
  return <div className="gm3-game"><div className="gm3-gh"><h3>{x.matchup}</h3><div><span className={'slp-tag ' + x.sport}>{x.sport}</span> {st === 'post' && g ? <><span className="gm3-score">{g.as}–{g.hs}</span> Final</> : st === 'in' && g ? <><span className="gm3-live">Live</span> {g.detail}</> : g?.start ? 'Tips ' + tipCT(g) + ' CT' : ''}</div></div>
    <div className="gm3-sides">{side(ends[0], ends[1], true)}<div className="gm3-vs">VS</div>{side(ends[1] || '', ends[0], false)}</div>
    {tb.length > 0 && <div className="gm3-tot">{tb.map(({ side: sd, b }) => <span key={b.k}>{b.img ? <img src={b.img} alt="" /> : b.emoji} {minus(sd)}</span>)}</div>}
    {ou.length > 0 && <div className="gm3-tot">Totals: {ou.map(r => (NAME[r.p.analyst] || r.p.analyst) + ' ' + minus(r.p.pick)).join(' · ')}</div>}
  </div>;
}

/* ---------- one crew card: still, tap = Nino's clip, then it flips to the picks ---------- */
// Boss 12/27 4:04 PM: card backs = live first, then upcoming by tip, finals last
const sortRows = <T extends { s: string; g?: any }>(rows: T[]): T[] => { const rk = (r: T) => r.g?.state === 'in' ? 0 : (r.s === 'W' || r.s === 'L' || r.s === 'Push' || r.g?.state === 'post') ? 2 : 1; return rows.slice().sort((x, y) => rk(x) - rk(y) || String(x.g?.date || '').localeCompare(String(y.g?.date || ''))) };
function CrewCard({ a, rank, rows, date, today, green, first, st, sel, onPick }: { a: string; rank: number; rows: (Row & { tier: string })[]; date: string; today: string; green: (b: any, sport: string) => boolean; first: boolean; st: { live: number; togo: number; still: number; n: number }; sel: boolean; onPick: () => void }) {
  const [on, setOn] = useState(false), [busy, setBusy] = useState(false), v = useRef<HTMLVideoElement>(null), k = KEY[a];
  useEffect(() => { setOn(false); setBusy(false) }, [date]);
  const fin = (s: string) => s === 'W' || s === 'L' || s === 'Push';
  const w = rows.filter(r => r.s === 'W'), l = rows.filter(r => r.s === 'L').length, net = rows.reduce((t, r) => t + (fin(r.s) ? (r.p.net ?? (r.s === 'W' ? winOf(r.p) : r.s === 'L' ? -riskOf(r.p) : 0)) : 0), 0);
  const pend = rows.filter(r => !fin(r.s)), riding = pend.reduce((t, r) => t + winOf(r.p), 0);
  const stacks = w.slice().sort((x, y) => TIERS.indexOf(x.tier) - TIERS.indexOf(y.tier));
  const noMotion = reduced() || (navigator as any).connection?.saveData;
  const tap = () => { if (on || busy || noMotion || !v.current) { setOn(!on); return } const el = v.current; setBusy(true); let done = false;
    const flip = () => { if (done) return; done = true; setBusy(false); setOn(true) }; el.currentTime = 0; el.onended = flip; const p = el.play(); if (p && (p as any).catch) (p as any).catch(flip); setTimeout(flip, 6000) };
  return <div className={'gm3-crew' + (sel ? ' sel' : '')}>
    <div className="gm3-stacks" aria-label={w.length + ' wins'}>{stacks.length ? stacks.map((r, i) => <StackIcon key={i} t={TC[r.tier] || 'G'} />) : <span className="gm3-none">No wins yet</span>}</div>
    <div className="gm3-rk"><b>{rank}</b><span className={tone(net)}>{rows.length ? money(net) : '—'}<small>{w.length}–{l}</small></span></div>
    <button type="button" className={'gm3-mug' + (on ? ' on' : '') + (first && w.length ? ' r1' : '')} aria-label={(NAME[a] || a) + ', ' + (on ? 'tap to flip back' : 'tap to see their picks')} aria-pressed={on} onClick={tap}>
      <div className="gm3-in"><div className="gm3-f">{noMotion ? <img src={'art/end-' + k + '.webp'} alt="" /> : <video ref={v} src={'art/clip-' + k + '.mp4'} poster={'art/end-' + k + '.webp'} muted playsInline preload="auto" aria-hidden="true" />}<span>{a === BOSS ? 'The Boss' : NAME[a] || a}</span></div>
        <div className="gm3-b"><div className="gm3-bh"><b>{a === BOSS ? 'The Boss' : NAME[a] || a}</b><span>{w.length}–{l}{rows.length ? <em className={tone(net)}>{money(net)}</em> : null}</span></div>{rows.length ? <ul>{sortRows(rows).map(r => { const m = pickMargin(r.p.pick, r.p.market, r.g), ou = ouOf(r.p.pick), t = ou ? '' : teamOf(r.p.pick), nick = t ? t.slice(t.lastIndexOf(' ') + 1) : '', ln = t ? minus(lineOf(r.p.pick) || (r.p.market === 'ML' ? 'ML' : '')) : minus(r.p.pick);
          return <li key={r.p.id} className={'gm3-cr t-' + (r.tier || 'coin')}><div className="gm3-cp"><b>{nick}</b> <span>{ln}</span>{t ? <TeamBadges name={t} sport={r.p.sport} date={date} /> : null}</div>
            {r.s === 'W' ? <em className="gm3-cs w"><i>✓</i>{m != null ? 'by ' + fx(m) : ''}</em> : r.s === 'L' ? <em className="gm3-cs l"><i>✕</i>{m != null ? 'by ' + fx(m) : ''}</em> : r.s === 'Push' ? <em className="gm3-cs"><i>P</i></em> : r.g?.state === 'in' ? <em className="gm3-cs live">LIVE</em> : <em className="gm3-cs">{tipCT(r.g).replace(/ ?([AP])M$/, (_, x) => x.toLowerCase())}</em>}</li> })}</ul> : <p className="gm3-cn">No picks.</p>}</div></div>
    </button>
    {/* Boss 12/27 6:21 PM: live / to go / still to win under every card, shadowed so it reads clickable; click = that analyst's tickets at the bottom */}
    <button type="button" className={'gm3-money gm3-st' + (sel ? ' on' : '')} aria-pressed={sel} onClick={onPick} aria-label={'Show ' + (a === BOSS ? 'your' : (NAME[a] || a) + '’s') + ' tickets'}>
      {st.n ? (st.live || st.togo ? <><span><b>{st.live}</b> live</span><span><b>{st.togo}</b> to go</span><span className="gm3-still"><b>{money(st.still).replace(/^[+−-]/, '')}</b> still to win</span></> : <span>All {st.n} graded · see tickets</span>) : <span>{date === today ? 'No tickets tonight' : 'No tickets'}</span>}
    </button>
  </div>;
}

export default function GetMoney3({ data, sport, setSport, view: pv, setView: psv }: { data: any; sport: string; setSport: (s: string) => void; view?: string; setView?: (v: string) => void }) {
  const [lv, setLv] = useState(''), today = data.date, view0 = (pv ?? lv) || today, view = view0 === '7d' ? today : view0, setView = psv ?? setLv, live = view === today;
  const { games, stamp, reload } = useLiveData(view, live ? 120000 : 3600000);
  useBadgeMap(); const recs = useBadgeRecs(); const allMarks = useBadgeMarks(); const graded = useMemo(() => { const o = new Map<string, any>(); for (const m of (allMarks || []) as any[]) if (m.result === 'W' || m.result === 'L' || m.result === 'Push') o.set(bk(m.k, m.sport) + '|' + m.date + '|' + m.sport + '|' + nz(m.name), m); return o }, [allMarks]);
  const green = (b: any, sp: string) => (recs[bk(b.k, sp)]?.net || 0) > 0;
  setTeamBadgeFilter(green); useEffect(() => () => setTeamBadgeFilter(null), []);
  const tiers = useTiers(today, data.revision);
  const bRow = useDragRow();
  const [selA, setSelA] = useState(''), tkRef = useRef<HTMLDivElement>(null), [whoRec, setWhoRec] = useState<Record<string, any> | null>(null);
  useEffect(() => { let on = true; setWhoRec(null); if (!selA) return; fetch('/api/who-badges?a=' + encodeURIComponent(selA)).then(r => r.json()).then(v => on && setWhoRec(v || {})).catch(() => on && setWhoRec({})); return () => { on = false } }, [selA, data.revision, (allMarks || []).length]);
  const [past, setPast] = useState<{ d: string; rows: any[] }>({ d: '', rows: [] }), [locks, setLocks] = useState<Set<string>>(new Set()), [openM, setOpenM] = useState(''), [openB, setOpenB] = useState(''), [l20, setL20] = useState(false), [shownB, setShownB] = useState(''), [bOut, setBOut] = useState(false), [shownM, setShownM] = useState(''), [mOut, setMOut] = useState(false);
  // Boss 12/27 2:58 AM: an opened game slides up from the bottom, slides out to the right on close
  useEffect(() => { if (openM) { setShownM(openM); setMOut(false); return } if (!shownM) return; if (reduced()) { setShownM(''); return } setMOut(true); const t = setTimeout(() => { setShownM(''); setMOut(false) }, 280); return () => clearTimeout(t) }, [openM]);
  // Boss 12/27 2:53 AM: badge panel slides in from the left on open, slides out to the right on close
  useEffect(() => { if (openB) { setShownB(openB); setBOut(false); return } if (!shownB) return; if (reduced()) { setShownB(''); return } setBOut(true); const t = setTimeout(() => { setShownB(''); setBOut(false) }, 280); return () => clearTimeout(t) }, [openB]);
  useEffect(() => { let on = true; fetch('/api/sl-crew').then(r => r.json()).then(v => on && Array.isArray(v) && setLocks(new Set(v.filter(x => x[6]).map(x => [x[0], x[2], x[3], x[4], x[5]].join('|'))))).catch(() => { }); return () => { on = false } }, [data.revision]);
  useEffect(() => { if (live) return; let on = true; fetch('/api/day?date=' + view).then(r => r.json()).then(v => on && setPast({ d: view, rows: Array.isArray(v) ? v : [] })).catch(() => { }); return () => { on = false } }, [view, data.revision]);
  useEffect(() => { setOpenM(''); setOpenB('') }, [view, sport]);
  const src: any[] = live ? data.current || [] : past.d === view ? past.rows : [];
  const loading = !live && past.d !== view;
  // every row of the day (all sports), then the sport filter
  const allDay: Row[] = useMemo(() => (src as any[]).filter((p: any) => [...compCrew, BOSS].includes(p.analyst) && !isV(p)).flatMap(p => MK.includes(p.market) || /^[12]H /.test(p.market) || !live ? [p] : legsOf(p).length ? legsOf(p) : [p]).map(p => { const g = findGame(games, p.sport, p.matchup) as Game | null; return { p, g, s: p.result || (/^1H /.test(p.market) ? evalH1(p.pick, p.market, g) : /^2H /.test(p.market) || !MK.includes(p.market) ? '' : evalPick(p.pick, p.market, g)) } }), [src, games]);
  const fits = (sp: string) => sport === 'All' || sp === sport;
  const rows = allDay.filter(r => fits(r.p.sport) || (r.p.analyst === BOSS && /^(Parlay|Teaser)$/.test(r.p.market)));
  const key = (p: any) => p.sport + '|' + String(p.matchup).toLowerCase();
  // the day's games (from every pick on the board)
  const gamesAll = useMemo(() => { const M = new Map<string, GameX>(); for (const r of allDay) { if (!MK.includes(r.p.market) || !r.p.matchup || !/\sat\s/i.test(r.p.matchup)) continue; const k = key(r.p), v = M.get(k) || { sport: r.p.sport, matchup: r.p.matchup, g: r.g, rows: [] as Row[] }; v.rows.push(r); M.set(k, v) } return [...M.values()].sort((a, b) => String(a.g?.start || '9').localeCompare(String(b.g?.start || '9')) || a.matchup.localeCompare(b.matchup)) }, [allDay]);
  const gs = gamesAll.filter(x => fits(x.sport));
  const count = (s: string) => s === 'All' ? gamesAll.length : gamesAll.filter(x => x.sport === s).length;
  // badges in play on the day's games, up money only
  const inPlay = useMemo(() => { const out: Record<string, { x: GameX; t: string; fade: boolean }[]> = {};
    for (const x of gs) { for (const t of x.matchup.split(/\s+at\s+/)) for (const b of badgesFor(view, x.sport, t)) { if (!green(b, x.sport)) continue; const K = bk(b.k, x.sport); (out[K] ||= []).push({ x, t, fade: FADE.includes(b.k) }) }
      for (const { side, b } of totalBadgesFor(view, x.sport, x.matchup)) { if (!green(b, x.sport)) continue; const K = bk(b.k, x.sport); (out[K] ||= []).push({ x, t: side, fade: false }) } }
    return out }, [gs, view, recs]);
  const bKeys = Object.keys(inPlay).sort((a, b) => (recs[b]?.net || 0) - (recs[a]?.net || 0));
  // the crew for the day: competition picks only, ranked by wins (money breaks ties)
  const dayHasTiers = allDay.some(r => tiers.has(r.p.id));
  const crewRows = (a: string) => rows.filter(r => r.p.analyst === a && MK.includes(r.p.market) && (dayHasTiers ? tiers.has(r.p.id) : true)).map(r => ({ ...r, tier: tiers.get(r.p.id) || tierByRisk(String(r.p.date || view), Number(r.p.risk)) })).sort((x, y) => String(x.g?.start || '').localeCompare(String(y.g?.start || '')));
  // Boss 12/27 6:21 PM: his card is in the row too (his 4 biggest bets are his locks)
  const bossRows = (() => { const rs = rows.filter(r => r.p.analyst === BOSS && !r.p.leg && MK.includes(r.p.market)); const top = new Set(rs.slice().sort((x, y) => (riskOf(y.p) || 0) - (riskOf(x.p) || 0)).slice(0, 4).map(r => r.p.id)); return rs.map(r => ({ ...r, tier: top.has(r.p.id) ? 'lock' : Number(r.p.risk) >= 20000 ? 'high' : 'coin' })).sort((x, y) => String(x.g?.start || '').localeCompare(String(y.g?.start || ''))) })();
  const board = [...compCrew, BOSS].map(a => { const rs = a === BOSS ? bossRows : crewRows(a), w = rs.filter(r => r.s === 'W').length, net = rs.reduce((t, r) => t + (['W', 'L', 'Push'].includes(r.s) ? (r.p.net ?? (r.s === 'W' ? winOf(r.p) : r.s === 'L' ? -riskOf(r.p) : 0)) : 0), 0); return { a, rs, w, net } }).sort((x, y) => y.w - x.w || y.net - x.net);
  // his own slips
  const mine = rows.filter(r => r.p.analyst === BOSS).sort((a, b) => String(a.g?.start || '').localeCompare(String(b.g?.start || '')));
  // Boss 12/27 6:21 PM: whose tickets show at the bottom (his by default), each card's live / to go / still to win, and that analyst's badge record
  const fin2 = (x: string) => x === 'W' || x === 'L' || x === 'Push';
  const ticketsOf = (a: string) => a === BOSS ? mine : rows.filter(r => r.p.analyst === a && MK.includes(r.p.market)).sort((x, y) => String(x.g?.start || '').localeCompare(String(y.g?.start || '')));
  const stOf = (a: string) => { const rs = ticketsOf(a).filter(r => !r.p.leg); let lv = 0, tg = 0, still = 0; for (const r of rs) { if (fin2(r.s) || r.g?.state === 'post') continue; if (r.g?.state === 'in') lv++; else tg++; still += winOf(r.p) } return { live: lv, togo: tg, still, n: rs.length } };
  const selRows = ticketsOf(selA);
  // his top 5 money-making badges (8+ graded games, 55%+ winners, up money) are the only ones his tickets wear
  const top5 = useMemo(() => Object.entries(whoRec || {}).filter(([, r]: any) => r.w + r.l >= 8 && r.w / (r.w + r.l) >= .55 && r.net > 0).sort((x: any, y: any) => y[1].net - x[1].net).slice(0, 5), [whoRec]);
  const top5k = useMemo(() => new Set(top5.map(([k]) => k)), [top5]);
  // records up top (same math as before: tonight settles live, past days from the book, week = Monday on)
  const tally = (rs: Row[]) => { const t = { w: 0, l: 0, p: 0, net: 0 }; for (const { p, s } of rs) { if (p.leg) continue; if (s === 'W') { t.w++; t.net += p.net ?? winOf(p) } else if (s === 'L') { t.l++; t.net += p.net ?? -riskOf(p) } else if (s === 'Push') t.p++ } return t };
  const wag = (ds: string[]) => { const t = { w: 0, l: 0, p: 0, net: 0, n: 0 }; for (const m of data.myWagers || []) if (ds.includes(m.date) && !/void/i.test(m.result || '') && fits(m.sport || sport)) { t.n++; if (m.result === 'W') t.w++; else if (m.result === 'L') t.l++; else if (m.result === 'Push') t.p++; t.net += m.net || 0 } return t };
  const meLive = tally(mine), me = live ? meLive : (x => ({ ...x }))(wag([view]));
  const mon = offset(view, -((new Date(view + 'T12:00:00Z').getUTCDay() + 6) % 7)), wkDays = Array.from({ length: 7 }, (_, i) => offset(mon, i)).filter(d => d <= today && !(live && d === today));
  const w0 = wag(wkDays), wk = live ? { w: w0.w + meLive.w, l: w0.l + meLive.l, p: w0.p + meLive.p, net: w0.net + meLive.net } : w0, rc = (r: any) => r.w + '–' + r.l + (r.p ? '–' + r.p : '');
  const lastBet = live && !mine.length ? [...gmDays(today)].slice(1).find(d => wag([d]).n) : '';
  const head = lastBet ? { lab: 'Last night you bet (' + mdS(lastBet) + ')', r: wag([lastBet]) } : { lab: live ? 'Your night' : md(view, today), r: me };
  const days = gmDays(today), dayLabel = (d: string) => { const r = d === today && live ? { ...meLive, n: mine.length } : wag([d]); return { top: md(d, today), rec: r.n ? rc(r) : 'No bets', net: r.n ? money(r.net) : d === today ? 'You sat out' : '—', cls: r.n ? tone(r.net) : '' } };
  const flags = useFlagBook(view, data.revision);
  const opened = gs.find(x => x.matchup === shownM) || null;
  const stTxt = (x: GameX) => x.g?.state === 'post' ? nick(x.matchup.split(/\s+at\s+/)[0]) + ' ' + x.g.as + ', ' + nick(x.matchup.split(/\s+at\s+/)[1]) + ' ' + x.g.hs : x.g?.state === 'in' ? <span className="gm3-live">Live</span> : <b>{tipCT(x.g) || 'TBD'}</b>;
  const tk = (x: GameX, dup?: boolean) => { const e = x.matchup.split(/\s+at\s+/); return <button key={x.sport + x.matchup + (dup ? '#' : '')} type="button" tabIndex={dup ? -1 : undefined} aria-hidden={dup || undefined} className="gm3-tk" aria-expanded={openM === x.matchup} onClick={() => setOpenM(openM === x.matchup ? '' : x.matchup)}>
    <b>{x.sport} {nick(e[0])} at {nick(e[1])}</b><span className="gm3-tbd">{e.flatMap(t => badgesFor(view, x.sport, t).filter(b => green(b, x.sport))).slice(0, 5).map((b, i) => <span key={i}>{bIcon(bk(b.k, x.sport), 22)}</span>)}</span><span>{stTxt(x)} · {x.rows.filter(r => r.p.analyst !== BOSS).length} crew picks</span></button> };
  const B = shownB && inPlay[shownB] && recs[shownB] ? { K: shownB, r: recs[shownB], on: inPlay[shownB] } : null;
  return <FlagCtx.Provider value={flags}><section className="slips gm3">
    <ChipDefs />
    <div className="gm3-head"><h2>Get Money</h2>
      <div className="gm3-stat"><small>{head.lab}</small><strong>{(head.r as any).n === 0 && !lastBet && !live ? 'No bets' : rc(head.r)}</strong><em className={tone(head.r.net)}>{money(head.r.net)}</em></div>
      <div className="gm3-stat"><small>{live || wkDays.includes(today) ? 'Your week' : 'That week'}</small><strong>{rc(wk)}</strong><em className={tone(wk.net)}>{money(wk.net)}</em></div></div>
    {/* Boss 12/26 6:24 AM: back to the old day buttons instead of the slide deck */}
    <div className="slp-days gm3-days" role="group" aria-label="Pick a day">{days.map(d => { const L = dayLabel(d); return <button key={d} type="button" aria-pressed={view === d} onClick={() => setView(d)}>{d === today ? 'Tonight' : md(d, today)}<strong>{L.rec}</strong><span className={L.cls}>{L.net}</span></button> })}
      {(() => { const t = wag(gmSpan(today, '7d').filter(d => !(live && d === today))), x = { w: t.w + (live ? meLive.w : 0), l: t.l + (live ? meLive.l : 0), p: t.p + (live ? meLive.p : 0), net: t.net + (live ? meLive.net : 0) }; return <div className="gm3-7d" aria-label="Last 7 days">Last 7 days<strong>{x.w + x.l + x.p ? rc(x) : 'No bets'}</strong><span className={tone(x.net)}>{money(x.net)}</span></div> })()}</div>

    <h2 className="gm3-h">{live ? 'Tonight’s games' : 'Games, ' + md(view, today)}</h2>
    <div className="gm3-sports" role="group" aria-label="Pick a sport">{['All', 'NBA', 'NFL', 'CBB', 'CFB'].map(s => <button key={s} type="button" aria-pressed={sport === s} disabled={s !== 'All' && !count(s) && sport !== s} onClick={() => setSport(s)}>{s}<span>{count(s)}</span></button>)}</div>
    <div className="gm3-brow2">{bRow.ends[0] && <button type="button" className="gm3-arr l" aria-label="More badges to the left" onClick={() => bRow.nudge(-1)}>‹</button>}<div className="gm3-bip" ref={bRow.el}>{bKeys.map(K => { const r = recs[K]; return <button key={K} type="button" className="gm3-bb" aria-expanded={openB === K} onClick={() => { setOpenB(openB === K ? '' : K); setL20(false) }}>{bIcon(K)}<div><b>{bName(K)} · {inPlay[K].length}</b><span className={tone(r.net)}>{r.w}–{r.l}, {money(r.net)}</span></div></button> })}
      {!bKeys.length && !loading && <span className="gm3-dim">No badges in the green on {live ? 'tonight’s' : 'these'} games{sport === 'All' ? '' : ' in ' + sport}.</span>}<span className="gm3-key"><GmKey /></span></div>{bRow.ends[1] && <button type="button" className="gm3-arr r" aria-label="More badges to the right" onClick={() => bRow.nudge(1)}>›</button>}</div>
    {B && <div className="gm3-bwrap"><div key={B.K} className={'gm3-bpanel ' + (bOut ? 'gm3-bout' : 'gm3-bin')}><div className="gm3-btop">{bIcon(B.K, 52)}<div><h3>{bName(B.K)}</h3></div></div>
      <BadgeWhy k={B.K} />{/* Boss 12/30: the rule, when we updated it, why */}
      <div className="gm3-bnum"><div><small>Last {B.r.games.length} game{B.r.games.length === 1 ? '' : 's'}</small><strong>{rc(B.r)}</strong></div><div><small>Money</small><strong className={tone(B.r.net)}>{money(B.r.net)}</strong></div><div><small>Win rate</small><strong>{B.r.w + B.r.l ? Math.round(100 * B.r.w / (B.r.w + B.r.l)) : 0}%</strong></div></div>
      <div className="gm3-strip" aria-hidden="true">{B.r.games.slice().reverse().map((m: any, i: number) => <i key={i} className={m.result === 'Push' ? 'P' : m.result} />)}</div>
      <h4>{live ? 'On tonight' : 'On ' + md(view, today)}</h4><div className="gm3-tg">{B.on.map(({ x, t, fade }, i) => <button key={i} type="button" onClick={() => { setOpenM(x.matchup); setTimeout(() => document.querySelector('.gm3-game')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }), 50) }}><span><span className={'slp-tag ' + x.sport}>{x.sport}</span> {fade ? 'Fade ' : ''}{minus(t)}{(() => { const g0 = x.g?.state === 'post' ? graded.get(B.K + '|' + view + '|' + x.sport + '|' + nz(t)) : null; const ln = /^(Over|Under) /.test(t) ? '' : g0 && g0.ln != null ? (g0.ln === 0 ? 'PK' : (g0.ln > 0 ? '+' : '') + g0.ln) : gameLine(x, t); return ln ? <b className="gm3-ln"> {minus(ln)}</b> : null })()} <small>· {nick(x.matchup.split(/\s+at\s+/)[0])} at {nick(x.matchup.split(/\s+at\s+/)[1])}</small></span><span>{x.g?.state === 'post' ? (() => { const gm = graded.get(B.K + '|' + view + '|' + x.sport + '|' + nz(t)); const m = gm ? (gm.result === 'Push' ? 0 : (gm.result === 'W' ? 1 : -1) * Math.max(Math.abs(Number(gm.mg) || 0), 0.0001)) : onMargin(x, t, fade); return m == null ? 'Final' : m > 0 ? <em className="gm3-res green"><b className="gm3-mk">✓</b> by {fx(m)}</em> : m < 0 ? <em className="gm3-res red"><b className="gm3-mk">✕</b> by {fx(m)}</em> : <em className="gm3-res"><b className="gm3-mk">P</b></em> })() : x.g?.state === 'in' ? <span className="gm3-live">Live</span> : tipCT(x.g)}</span></button>)}</div>
      <button type="button" className="gm3-more" aria-expanded={l20} onClick={() => setL20(!l20)}>{l20 ? 'Hide them' : 'See the last ' + (B.r.games.length === 1 ? 'game' : B.r.games.length + ' games')}</button>
      {l20 && <div className="gm3-l20">{B.r.games.map((m: any, i: number) => <div key={i}><span>{mdS(m.date)}</span><span><span className={'slp-tag ' + m.sport}>{m.sport}</span> {FADE.includes(m.k) ? 'Fade ' : ''}{m.name}{lnTxt(m)}</span><em className={m.result === 'W' ? 'green' : m.result === 'L' ? 'red' : ''}><b className="gm3-mk">{m.result === 'W' ? '✓' : m.result === 'L' ? '✕' : 'P'}</b>{m.mg != null ? ' by ' + fx(m.mg) : ''} <span className="gm3-mn">{money(Number(m.net) || 0)}</span></em></div>)}</div>}
    </div></div>}
    <p className="gm3-hint">Tap a game to see who’s on each side. Swipe the strip to move it yourself.</p>
    {loading ? <p className="slp-none">Pulling the picks…</p> : gs.length ? <Ticker still={gs.length < 5} paused={!!openM}>{gs.map(x => tk(x))}{gs.length >= 5 && gs.map(x => tk(x, true))}</Ticker> : <p className="slp-none">No {sport === 'All' ? '' : sport + ' '}games {live ? 'tonight' : 'this day'}.</p>}
    {opened && <div className="gm3-bwrap gm3-gwrap"><div key={opened.matchup} className={mOut ? 'gm3-gout' : 'gm3-gin'}><OpenGame x={opened} date={view} green={green} /></div></div>}

    <h2 className="gm3-h">{live ? 'The crew tonight' : 'The crew, ' + md(view, today)}</h2>
    <p className="gm3-hint">One stack for every win. <span className="gm3-lg"><StackIcon t="B" /> Lock</span> <span className="gm3-lg"><StackIcon t="W" /> High</span> <span className="gm3-lg"><StackIcon t="P" /> Low</span> <span className="gm3-lg"><StackIcon t="G" /> Flip</span> Tap a card to see their picks.</p>
    <div className="gm3-podium">{board.map((c, i) => <CrewCard key={c.a} a={c.a} rank={i + 1} rows={c.rs} date={view} today={today} green={green} first={i === 0} st={stOf(c.a)} sel={selA === c.a} onPick={() => { const nx = selA === c.a ? '' : c.a; setSelA(nx); if (!nx) return; setTimeout(() => tkRef.current?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }), 60) }} />)}</div>

    <div ref={tkRef} />
    {selA && <>
    <h2 className="gm3-h">{(selA === BOSS ? 'Your slips' : (NAME[selA] || selA) + '’s tickets') + (live ? ' tonight' : ', ' + md(view, today))}<button type="button" className="gm3-back" onClick={() => setSelA('')}>Close</button></h2>
    {whoRec && <div className="gm3-top5"><span>{selA === BOSS ? 'Your' : (NAME[selA] || selA) + '’s'} top money badges, the only ones on these tickets:</span>{top5.length ? top5.map(([k, r]: any) => <span key={k} className="gm3-t5">{bIcon(k, 22)}<b>{bName(k)}</b><em>{r.w}–{r.l} · {money(r.net)}</em></span>) : <em> none yet</em>}</div>}
    <BadgeFilterCtx.Provider value={!whoRec ? (() => false) : (b: any, sp: string) => top5k.has(bk(b.k, sp))}>
    {selRows.length ? <div key={selA} className="slp-grid gmx-first gm3-tix">{selRows.map(r => <Mine key={r.p.id} r={r} date={view} locks={locks} who={selA} whoName={NAME[selA] || selA} rows={allDay.filter(x => key(x.p) === key(r.p) && MK.includes(x.p.market))} />)}</div> : <p className="slp-none">{loading ? 'Pulling the picks…' : selA === BOSS ? (live ? 'No tickets in yet tonight.' : 'No bets this day' + (sport === 'All' ? '' : ' in ' + sport) + '.') : (NAME[selA] || selA) + ' has no tickets ' + (live ? 'tonight' : 'this day') + (sport === 'All' ? '' : ' in ' + sport) + '.'}</p>}
    </BadgeFilterCtx.Provider>
    </>}
    {live && <button type="button" className="gmx-ref" onClick={reload}>{stamp ? 'Updated ' + new Date(stamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) + '. Refresh now' : 'Loading scores'}</button>}
  </section></FlagCtx.Provider>;
}
