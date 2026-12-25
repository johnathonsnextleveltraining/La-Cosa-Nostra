import { Mg } from './margin.tsx';
// "The Shortlist" (Boss 11/24): Hova's daily 3-6 stacked plays, shown under the Heat Map on Numbers Don't Lie.
// Reads every shortlist:<date> row from lcn.settings (op 'shortlists') and keeps the running record with donut charts.
import { useEffect, useState } from 'react';
import { useConflicts, shortTeam } from './conflicts.ts';
import { api } from './adapter.ts';
import { R } from './ranks.tsx';
import { sameTeam } from '../src/lib/den-lines';
import { fetchGames, findGame, evalPick, useTick } from './live.tsx';

export const money = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
export const tone = (n: number) => n > 0 ? 'green' : n < 0 ? 'red' : '';
export const day = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
export type Rec = { w: number; l: number; p: number; pend: number; net: number; risk: number };
export const blank = (): Rec => ({ w: 0, l: 0, p: 0, pend: 0, net: 0, risk: 0 });
export const add = (r: Rec, x: any) => { const res = String(x.result || ''); if (res === 'W') r.w++; else if (res === 'L') r.l++; else if (/^push$/i.test(res)) r.p++; else { r.pend++; return } r.net += Number(x.net_cents) || 0; r.risk += 20000 };


const SQK: Record<string, string> = { 'Hova Da God': 'hova', 'Nino Brown': 'nino', "G' Money": 'g', 'Tommy Sharp': 'sharps', 'Uncle Paulie': 'paulie', 'Vinny Rithmm': 'vinny', 'Big Tony': 'rithmm', 'Johnny Biz': 'johnny' };
const SHORTN: Record<string, string> = { 'Hova Da God': 'Hova', 'Nino Brown': 'Nino', "G' Money": 'G', 'Tommy Sharp': 'Tommy', 'Uncle Paulie': 'Uncle Paulie', 'Vinny Rithmm': 'Vinny', 'Big Tony': 'Big Tony', 'Johnny Biz': 'Boss' };
// Boss 12/5: one flame per signal on a Shortlist / Dog Pound play (play.signals = ['Tommy short dog', ...]).
// Boss 12/23 6:36 AM: killed 3 losing fire signals: Paulie same side (12-15), Tommy money +N gap (4-7), Tommy money: small dog (2-4). They no longer count as flames.
const DEAD_SIG = /^(paulie same side|tommy money \+?\d+ gap|tommy money: small dog)/i;
// Boss 12/23 6:39 AM: G's flame is tight again. It counts only on an NBA dog getting 5+ (75-37) or an NBA favorite (92-68). G on anything else = no flame.
const G_SIG = /^G\b|\bG \+|\+ G\b|\bG on\b/;
const gOk = (x: any) => { if (String(x?.sport) !== 'NBA') return false; const m = String(x?.pick || '').match(/([+-]\d+(?:\.\d+)?)\s*$/); const ln = m ? Number(m[1]) : NaN; return ln >= 5 || ln < 0 };
export const sigs = (x: any): string[] => Array.isArray(x?.signals) ? x.signals.filter(Boolean).map(String).filter((s: string) => !DEAD_SIG.test(s.trim()) && !G_SIG.test(s.trim())) : []; // Boss 12/25: G is the 🦈 Shark badge, not a flame
void gOk;
export const teamOf = (pick: string) => /\b(over|under)\b/i.test(pick) ? '' : String(pick).replace(/\s+ML$/i, '').replace(/\s+[+-]?\d+(?:\.\d+)?\s*$/, '').replace(/\s+PK$/i, '').trim();
export const ouOf = (pick: string) => (String(pick).match(/\b(over|under)\b/i) || [])[1]?.toLowerCase() || '';
// Boss 12/7: Shortlist plays wear every icon they qualify for: steak (road Oven 1H play), ice pick (Freezer team on the road, we're on the home side), gold lion (Apex Predator: road side in King of the Jungle).
function iconsFor(x: any, date: string, kit: any, pp: any, marks?: any) {
  const team = teamOf(x.pick), mu = String(x.matchup || ''); const out = { steak: false, ice: false, gold: false, bone: false };
  if (!team) return out;
  const same = (g: any) => g.sport === x.sport && (g.away + ' at ' + g.home === mu || (sameTeam(team, g.away) || sameTeam(team, g.home)));
  for (const g of (kit?.days || []).find((d: any) => d.date === date)?.games || []) {
    if (!same(g) || g.neutral || !g.play || !sameTeam(team, g.play)) continue;
    /* Boss 12/13: Kitchen oven steak retired */
    if (g.side === 'home' && g.away_tag === 'freezer') out.ice = true;
  }
  for (const g of (pp?.days || []).find((d: any) => d.date === date)?.games || []) {
    if (!same(g) || g.neutral) continue;
    if ((g.away_pp?.tag === 'Predator' || g.home_pp?.tag === 'Prey') && sameTeam(team, g.away)) out.gold = true;
  }
  // Boss 12/8: dog bone = Lions Den worst team at home, we're on the road team.
  for (const r of (marks?.den?.[date] || []) as string[][]) if (r[0] === x.sport && r[1] === 'Worst Home' && r[3] && sameTeam(team, r[3]) && (!mu || mu.split(/\s+at\s+/).some(t => sameTeam(r[2], t)))) out.bone = true;
  return out;
}
function marksFor(x: any, date: string, m: any) {
  if (!m) return { lion: false, lockers: [] as string[] };
  const team = teamOf(x.pick), ou = ouOf(x.pick), mu = String(x.matchup || '');
  const teams = mu.split(/\s+at\s+/);
  const opp = team && teams.length === 2 ? (sameTeam(team, teams[0]) ? teams[1] : sameTeam(team, teams[1]) ? teams[0] : '') : '';
  const den = (m.den?.[date] || []) as string[][];
  const lion = !!team && den.some(([sp, cat, t]) => sp === x.sport && ((/^Best/.test(cat) && sameTeam(team, t)) || (!!opp && /^Worst/.test(cat) && sameTeam(opp, t))));
  const lockers = [...new Set<string>((m.locks || []).filter((l: any) => {
    if (l.date !== date) return false;
    if (team) { if (!['Spread', 'ML'].includes(l.market) || teamOf(l.pick) === '' || !sameTeam(team, teamOf(l.pick))) return false; return !mu || l.matchup === mu || String(l.matchup).split(/\s+at\s+/).some((t: string) => sameTeam(team, t)) }
    return !!mu && l.market === 'Total' && l.matchup === mu && ouOf(l.pick) === ou;
  }).map((l: any) => l.analyst))];
  return { lion, lockers };
}

/** Boss 12/8: donut in the style of his reference slide. Light outer disc, gray track,
 * charcoal outer disc (Boss 12/8: no white), a colored arc for the win %, a solid colored center with the record in white, label under it in the same color. */
// Boss 12/8: colors come from the Dr. Nino picture (Hova + Nino): brass lamp gold, Hova's navy hoodie, the plant green, the lion's amber mane, the mahogany desk.
const SL_COLORS: Record<string, string> = { ALL: '#d4a24c', CBB: '#4e5f8a', NBA: '#7fa43a', CFB: '#dea87b', NFL: '#ffffff' };
// Boss 12/8: NFL ring is white with a red win %; CFB is the diploma parchment from the Dr. Nino picture (dark text so it reads).
const SL_PCT: Record<string, string> = { '#ffffff': '#e31837', '#dea87b': '#3b2414' };
// Boss 12/8: league logos sit on top of each sport ring.
export const SL_LOGO: Record<string, string> = { CBB: 'art/sl-logo-cbb-v2.webp', CFB: 'art/sl-logo-cfb-v2.webp', NBA: 'art/sl-logo-nba-v2.webp', NFL: 'art/sl-logo-nfl-v2.webp' };
const SL_LABEL: Record<string, string> = { '#4e5f8a': '#8fa2d2' };
const SL_EXTRA = ['#d4a24c', '#4e5f8a', '#7fa43a', '#9c4524', '#d98a2b'];
function Donut({ r, size = 150, label, sub, color = SL_COLORS.ALL, logo, pctColor, labelColor }: { r: Rec; size?: number; label: string; sub?: string; color?: string; logo?: string; pctColor?: string; labelColor?: string }) {
  const R0 = 39, C = 2 * Math.PI * R0, n = r.w + r.l;
  const pct = n ? Math.round(100 * r.w / n) : null;
  const len = pct == null ? 0 : C * pct / 100;
  const recTxt = r.w + r.l + r.p ? r.w + '–' + r.l + (r.p ? '–' + r.p : '') : '—';
  return <div className="sl-donut" style={{ width: size }}>
    {logo && <div className="sl-rec-top">{recTxt}</div>}
    <svg viewBox="0 0 100 100" width={size} height={size}>
      <circle cx="50" cy="50" r="48.5" fill="#2b2d31" stroke="#4a4d53" strokeWidth=".6" />
      <circle cx="50" cy="50" r={R0} stroke="#3e4147" strokeWidth="7" fill="none" />
      {len > 0 && <circle cx="50" cy="50" r={R0} fill="none" stroke={color} strokeWidth="7" strokeDasharray={len + ' ' + C} transform="rotate(-90 50 50)" />}
      <circle cx="50" cy="50" r="32" fill={color} />
      {logo ? <>
        <image href={logo} x="34" y="25" width="32" height="30" preserveAspectRatio="xMidYMid meet" />
        <text x="50" y="70.5" textAnchor="middle" className="sl-dn-small" style={{ fontSize: 10.5, fill: pctColor || SL_PCT[color] }}>{pct == null ? '—' : pct + '%'}</text>
      </> : (() => { const fs = recTxt.length <= 4 ? 19 : recTxt.length <= 5 ? 17 : recTxt.length <= 7 ? 14.5 : 12;
        return <><text x="50" y={50 + fs * 0.12} textAnchor="middle" className="sl-dn-big" style={{ fontSize: fs }}>{recTxt}</text>
          <text x="50" y={50 + fs * 0.12 + 12.5} textAnchor="middle" className="sl-dn-small">{pct == null ? 'NO RESULTS' : pct + '%'}</text></> })()}
    </svg>
    <b style={{ color: labelColor || SL_LABEL[color] || color }}>{label}</b>
    {sub && <small className={tone(r.net)}>{sub}</small>}
  </div>;
}
// Boss 12/13 9:07 PM: Hit List circles are by CONFERENCE (his logos). Light centers so the logos read; no glows.
export const CONF_RING: Record<string, { logo?: string; color: string; pct: string; label: string }> = {
  ACC: { logo: 'art/conf-acc.webp', color: '#dfe3ea', pct: '#013ca6', label: '#9fb4dc' },
  'Big Ten': { logo: 'art/conf-b1g.webp', color: '#f4f4f4', pct: '#c5050c', label: '#e07a7e' },
  SEC: { logo: 'art/conf-sec.webp', color: '#0f2f6b', pct: '#f6c04a', label: '#f6c04a' },
  Summit: { logo: 'art/conf-summit.webp', color: '#c9d2e3', pct: '#1e3f8f', label: '#9fb4dc' },
  MAAC: { logo: 'art/conf-maac.webp', color: '#f1e7cf', pct: '#14305e', label: '#e8b84a' },
  Southland: { logo: 'art/conf-southland.webp', color: '#f2f0ea', pct: '#111111', label: '#c9a74e' },
  'Big Sky': { logo: 'art/conf-bigsky.webp', color: '#ece8f4', pct: '#5b2c91', label: '#a98bd6' },
  'Big West': { logo: 'art/conf-bigwest.webp', color: '#eeeeee', pct: '#111111', label: '#b9bcc2' },
};
const CONF_ORDER = ['ACC', 'Big Ten', 'SEC', 'Summit', 'MAAC', 'Southland', 'Big Sky', 'Big West'];
/** Overall record in the middle, every sport placed around it in a circle. */
function DonutWheel({ all, label, sub, bySport, conf }: { all: Rec; label: string; sub: string; bySport: [string, Rec][]; conf?: boolean }) {
  if (conf) return <ConfWheel all={all} label={label} sub={sub} groups={bySport} />;
  // Boss 12/8: sport rings sit out in the four corners; overall record big in the middle.
  // Boss 12/8 (later): sport rings bigger, pushed away from the middle; CBB top left, NBA bottom right.
  const k = bySport.length, W = 960, H = 1040, cx = W / 2, cy = H / 2, big = 260, small = 300, X = 325, Y = 310;
  // Boss 12/8: every sport owns its corner no matter how many sports show up (CBB top left, CFB top right, NFL bottom left, NBA bottom right) — never stacked on the middle.
  const CORNER: Record<string, number> = { CBB: 0, CFB: 1, NFL: 2, NBA: 3 };
  const spot = (i: number) => { const c = CORNER[bySport[i]?.[0]] ?? i % 4; return { x: cx + (c % 2 ? X : -X), y: cy + (c < 2 ? -Y : Y) } };
  return <div className="sl-wheel" style={{ maxWidth: W, aspectRatio: W + ' / ' + H }}>
    <div className="sl-wheel-c" style={{ left: (100 * cx / W) + '%', top: (100 * cy / H) + '%', width: (100 * big / W) + '%' }}><Donut r={all} size={big} label={label} sub={sub} color={SL_COLORS.ALL} /></div>
    {bySport.map(([sp, rr], i) => { const { x, y } = spot(i);
      return <div key={sp} className="sl-wheel-s" style={{ left: (100 * x / W) + '%', top: (100 * y / H) + '%', width: (100 * small / W) + '%' }}><Donut r={rr} size={small} label={sp} sub={money(rr.net)} color={SL_COLORS[sp] || SL_EXTRA[(i + 1) % SL_EXTRA.length]} logo={SL_LOGO[sp]} /></div> })}
  </div>;
}

// Boss 12/13: conference rings sit on a circle around the overall record (works for any number of conferences).
function ConfWheel({ all, label, sub, groups }: { all: Rec; label: string; sub: string; groups: [string, Rec][] }) {
  const W = 1000, H = 1120, cx = W / 2, cy = H / 2 + 20, big = 260, small = groups.length > 6 ? 190 : 230, RR = groups.length > 6 ? 390 : 380; const n = Math.max(groups.length, 1);
  return <div className="sl-wheel sl-wheel-conf" style={{ maxWidth: W, aspectRatio: W + ' / ' + H }}>
    <div className="sl-wheel-c" style={{ left: (100 * cx / W) + '%', top: (100 * cy / H) + '%', width: (100 * big / W) + '%' }}><Donut r={all} size={big} label={label} sub={sub} color={SL_COLORS.ALL} /></div>
    {groups.map(([cf, rr], i) => { const a = -Math.PI / 2 + 2 * Math.PI * i / n, x = cx + RR * Math.cos(a), y = cy + RR * Math.sin(a) * 1.02; const c = CONF_RING[cf] || { color: '#4e5f8a', pct: '#fff', label: '#8fa2d2' };
      return <div key={cf} className="sl-wheel-s" style={{ left: (100 * x / W) + '%', top: (100 * y / H) + '%', width: (100 * small / W) + '%' }}><Donut r={rr} size={small} label={cf} sub={money(rr.net)} color={c.color} logo={c.logo} pctColor={c.pct} labelColor={(c as any).label} /></div> })}
  </div>;
}
// Boss 12/13 9:07 PM: how much the bet won/lost by (cover margin) under the ✓ / ✕, and Tommy's money % / Paulie's tickets % on our side.
function splitTeams(mu: string) { const t = String(mu || '').split(/\s+at\s+/); return t.length === 2 ? t : null }
export function marginFor(x: any, date: string, ex: any): number | null {
  const d = ex?.[date]; if (!d) return null; const t = splitTeams(x.matchup); if (!t) return null;
  const g = (d.games || []).find((r: any[]) => r[0] === x.sport && sameTeam(r[1], t[0]) && sameTeam(r[2], t[1])); if (!g) return null;
  const as = Number(g[3]), hs = Number(g[4]); if (isNaN(as) || isNaN(hs)) return null; const pick = String(x.pick || '');
  const ou = ouOf(pick); if (ou) { const ln = Number((pick.match(/(\d+(?:\.\d+)?)\s*$/) || [])[1]); if (isNaN(ln)) return null; const m = as + hs - ln; return ou === 'over' ? m : -m }
  const team = teamOf(pick); const home = sameTeam(team, t[1]); if (!home && !sameTeam(team, t[0])) return null;
  const ln = /\sML$/i.test(pick) || /\sPK$/i.test(pick) ? 0 : Number((pick.match(/([+-]\d+(?:\.\d+)?)\s*$/) || [])[1] || 0);
  return (home ? hs - as : as - hs) + ln;
}
const isTom = (a: string) => a === 'Sharp Syndicate' || a === 'Tommy Sharp', isPau = (a: string) => a === 'Paulie Publix' || a === 'Uncle Paulie';
export function splitsFor(x: any, date: string, ex: any) {
  const d = ex?.[date]; if (!d) return null; const pick = String(x.pick || ''), ou = ouOf(pick), team = teamOf(pick);
  const rows = (d.splits || []).filter((r: any[]) => r[0] === x.sport && r[1] === x.matchup);
  const mine = (sel: string) => ou ? ouOf(sel) === ou : !!team && sameTeam(teamOf(sel), team);
  const pickM = ou ? 'Total' : 'Spread';
  const tom = rows.filter((r: any[]) => isTom(r[6]) && (ou ? r[2] === 'Total' : r[2] !== 'Total')).sort((a: any[], b: any[]) => (a[2] === pickM ? 0 : 1) - (b[2] === pickM ? 0 : 1))[0];
  const pau = rows.find((r: any[]) => isPau(r[6]) && r[2] === pickM) || rows.find((r: any[]) => isPau(r[6]) && (ou ? r[2] === 'Total' : r[2] !== 'Total'));
  const t = tom ? { pct: mine(tom[3]) ? tom[5] : 100 - tom[5], with: mine(tom[3]), mkt: tom[2] } : null;
  const pl = pau ? { pct: mine(pau[3]) ? pau[4] : 100 - pau[4], mkt: pau[2] } : null;
  return t || pl ? { tom: t, pau: pl } : null;
}
const fmtM = (m: number) => (m > 0 ? '+' : m < 0 ? '−' : '') + (Math.abs(m) % 1 ? Math.abs(m).toFixed(1) : String(Math.abs(m)));
const mkt = (pick: string) => /\b(over|under)\b/i.test(pick) ? 'Total' : /\sML$/i.test(pick) ? 'ML' : 'Spread';
export async function liveGrade(rows: any[]) {
  const recent = rows.filter(s => (s.plays || []).some((x: any) => !x.result));
  const games: Record<string, any> = {}; await Promise.all(recent.map(async s => { try { games[s.date] = await fetchGames(s.date) } catch { } }));
  return rows.map(s => !games[s.date] ? s : { ...s, plays: (s.plays || []).map((x: any) => {
    if (x.result || x.half) return x; const pick = String(x.pick || ''), m = mkt(pick); const p2 = m === 'Total' ? (pick.match(/\b(over|under)\s+[\d.]+/i) || [pick])[0] : pick;
    const r = evalPick(p2, m, findGame(games[s.date], x.sport, x.matchup) as any); if (!['W', 'L', 'Push'].includes(r)) return x;
    const o = Number(x.odds) || -110, risk = Number(s.risk_cents) || 20000; const net = r === 'W' ? Math.round(o > 0 ? risk * o / 100 : risk * 100 / -o) : r === 'L' ? -risk : 0;
    return { ...x, result: r, net_cents: net, live: true } }) });
}
// Boss 11/28 (v5): always 16 circles, by sport, not by game.
// Gold side (right), top to bottom: CBB/NBA/CFB/NFL Spread (we took the points) then CBB/NBA/CFB/NFL Dog (ML, took the dog outright).
// The color runs gold (spread) into bright yellow (ML) down the arc.
// Gray side (left) mirrors it: Spread = the favorite covered on our spread bets, Fav = the favorite won outright on our ML bets.
// The color runs gray into dark charcoal.
// Size: every win makes the circle bigger, every loss smaller (for gray, a win = the favorite covered or won).
// Lines tie each gold circle to its matching gray circle (CBB Spread to CBB Spread, CBB Dog to CBB Fav).
// Records: Spread on the top row, Moneyline on the bottom row.
const mixHex = (a: string, b: string, t: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
export function DogRing({ plays, size = 560 }: { plays: { date: string; x: any }[]; size?: number }) {
  const done = plays.filter(p => p.x.result === 'W' || p.x.result === 'L');
  const SP = ['CBB', 'NBA', 'CFB', 'NFL'], isML = (x: any) => mkt(String(x.pick || '')) === 'ML';
  const tally = (sp: string, ml: boolean) => { const g = done.filter(p => p.x.sport === sp && isML(p.x) === ml); return { w: g.filter(p => p.x.result === 'W').length, l: g.filter(p => p.x.result === 'L').length, net: g.reduce((t, p) => t + (Number(p.x.net_cents) || 0), 0) } };
  const slots = [...SP.map(sp => ({ sp, ml: false })), ...SP.map(sp => ({ sp, ml: true }))];
  const C = size / 2, R0 = size * 0.32, P = 92, span = Math.PI * 0.8;
  const pos = (i: number, mid: number, dir: number) => { const a = mid + dir * (-span / 2 + span * i / 7); return { a, cx: C + R0 * Math.cos(a), cy: C + R0 * Math.sin(a) } };
  // Size scales to the biggest edge on the ring so a full month of games doesn't max every circle out.
  const top = Math.max(3, ...slots.map(sl => { const t = tally(sl.sp, sl.ml); return Math.abs(t.w - t.l) }));
  const rad = (w: number, l: number) => Math.max(6, Math.min(38, 18 + 18 * (w - l) / top));
  const gold = slots.map((s, i) => { const t = tally(s.sp, s.ml); return { ...s, ...pos(i, 0, 1), w: t.w, l: t.l, side: 'dog', name: s.ml ? 'Dog' : 'Spread', color: mixHex('#c9a24a', '#ffe23a', i / 7) } });
  const gray = slots.map((s, i) => { const t = tally(s.sp, s.ml); return { ...s, ...pos(i, Math.PI, -1), w: t.l, l: t.w, side: 'fav', name: s.ml ? 'Fav' : 'Spread', color: mixHex('#9aa0a8', '#2e3136', i / 7) } });
  const rec = (sp: string, ml: boolean) => { const t = tally(sp, ml); return <div key={sp} className="dp-rec"><b>{sp}</b><span>{t.w}–{t.l}</span><small className={tone(t.net)}>{t.w + t.l ? money(t.net) : '—'}</small></div> };
  return <div className="dp-ring">
    <svg viewBox={`${-P} ${-P} ${size + 2 * P} ${size + 2 * P}`} width="100%" role="img" aria-label="Dog Pound ring by sport">
      {gold.map((g, i) => { const f = gray[i], n = g.w + g.l; return <path key={i} d={`M${g.cx},${g.cy} Q${C},${C} ${f.cx},${f.cy}`} fill="none" stroke={g.w >= g.l && n ? g.color : '#8a8f98'} strokeOpacity={n ? 0.55 : 0.15} strokeWidth={n ? Math.min(6, 1 + n * 0.6) : 1} /> })}
      {[...gold, ...gray].map((n, i) => { const rr = rad(n.w, n.l), lx = C + (R0 + rr + 8) * Math.cos(n.a), ly = C + (R0 + rr + 8) * Math.sin(n.a), deg = n.a * 180 / Math.PI, flip = Math.cos(n.a) < 0, dog = n.side === 'dog';
        return <g key={i}><title>{`${n.sp} ${n.name}: ${n.w}–${n.l}`}</title>
          <circle cx={n.cx} cy={n.cy} r={rr} fill={n.color} stroke={dog ? '#0f1114' : '#6b7078'} strokeWidth="1" />
          <text x={lx} y={ly} className={'dp-lbl ' + (dog ? 'w' : 'l')} textAnchor={flip ? 'end' : 'start'} dominantBaseline="middle" transform={`rotate(${flip ? deg + 180 : deg} ${lx} ${ly})`}>{n.sp} {n.name} {n.w}–{n.l}</text></g> })}
    </svg>
    <h3 className="dp-title">When we bet on the dogs, this is how they eat</h3>
    <div className="dp-row-lbl">SPREAD · WE TOOK THE POINTS</div>
    <div className="dp-recs">{SP.map(sp => rec(sp, false))}</div>
    <div className="dp-row-lbl">MONEYLINE · WE TOOK THE DOG TO WIN</div>
    <div className="dp-recs">{SP.map(sp => rec(sp, true))}</div>
    <div className="dp-key"><span><i style={{ background: '#c9a24a' }} />Dog covered</span><span><i style={{ background: '#ffe23a' }} />Dog won outright</span><span><i style={{ background: '#9aa0a8' }} />Fav covered</span><span><i style={{ background: '#2e3136', border: '1px solid #6b7078' }} />Fav won outright</span><span>More wins = bigger circle</span></div>
  </div>;
}
// Boss 11/28: the same card runs two lists on the Dog Pound page: The Shortlist (op 'shortlists') and Who's in the Dog Pound (op 'dogpounds').
export default function Shortlist({ noWheel, photo, photoAlt, groupBy = 'sport', revision, sports, op = 'shortlists', title = <>📋 The Shortlist <span>HOVA'S STACKED PLAYS · ALL TIME</span></>, label = 'Shortlist record', note = '$200 a play at the shortlist price. Every play needs Tommy Sharp’s money on it.', empty = 'No shortlist plays' }: { noWheel?: boolean; photo?: string; photoAlt?: string; groupBy?: 'sport' | 'conf'; revision: any; sports: string[]; op?: string; title?: any; label?: string; note?: string; empty?: string }) {
  const [ex, setEx] = useState<any>(null); const [rows, setRows] = useState<any[] | null>(null), [err, setErr] = useState(''), [open, setOpen] = useState(''), [marks, setMarks] = useState<any>(null), [kit, setKit] = useState<any>(null), [pp, setPp] = useState<any>(null);
  useEffect(() => { let live = true; api('kitchen').then(v => live && setKit(v)).catch(() => { }); api('predprey').then(v => live && setPp(v)).catch(() => { }); return () => { live = false } }, [revision]);
  useEffect(() => { let live = true; fetch('/api/sl-marks').then(r => r.json()).then(v => live && v && !v.error && setMarks(v)).catch(() => { }); return () => { live = false } }, [revision]);
  const tick = useTick();
  useEffect(() => { if (!rows) return; let live = true; api('sl_extras', { dates: rows.slice(0, 40).map((r: any) => r.date) }).then(v => live && v && !v.error && setEx(v)).catch(() => { }); return () => { live = false } }, [rows?.length, revision]);
  // Boss 11/24: grade shortlist plays live from ESPN finals; the nightly grader makes them official.
  const other = useConflicts(revision); // Boss 12/14: flag when another list is on the other side
  const mine = op === 'chips' ? 'Stacking Chips' : op === 'shortlists' ? 'The Short List' : '';
  useEffect(() => { let live = true; api(op).then(async v => { if (!live) return; if (!Array.isArray(v)) { setErr(v?.error || 'Could not load this list'); return } setRows(v); const out = await liveGrade(v); if (live) setRows(out) }).catch(e => live && setErr(String(e))); return () => { live = false } }, [revision, tick, op]);
  const head = <div className="section-title"><h2>{title}</h2></div>;
  if (err) return <>{head}<p className="ndl-note">{err}</p></>;
  if (!rows) return <>{head}<p className="ndl-note">Pulling the list…</p></>;
  const keep = (x: any) => !sports.length || sports.includes(x.sport);
  // G audit 12/14: Stacking Chips is a fresh test from Dec 14 — never count anything older, and hold the max-4 cap on screen too
  const days = rows.filter(s => op !== 'chips' || String(s.date) >= '2026-12-14').map(s => ({ date: s.date as string, plays: ((s.plays || []) as any[]).filter(keep).slice(0, op === 'chips' ? (String(s.date) >= '2026-12-22' ? 5 : 4) : 99) })) /* Boss 12/22: Chips back at 5 plays */.filter(s => s.plays.length);
  const all = blank(), bySport: Record<string, Rec> = {};
  // Boss 12/7: Kitchen 1H plays (Oven vs Freezer) keep their own record, out of the full-game Shortlist record
  const h1 = blank();
  for (const s of days) for (const x of s.plays) { if (x.half) { add(h1, x); continue } add(all, x); const gk = groupBy === 'conf' ? String(x.conf || 'Other') : x.sport; add(bySport[gk] ||= blank(), x) }
  const latest = days[0]; const shown = (open && days.some(d => d.date === open)) ? open : latest?.date; // Boss 11/29: a day picked under All Sports may have no plays in the sport filter; fall back to the latest day that does
  const roi = all.risk ? Math.round(1000 * all.net / all.risk) / 10 : null;
  return <>{head}
    <div className="panel sl-panel">
      {!days.length ? <>{groupBy === 'conf' && (() => { const w = <ConfWheel all={all} label={label} sub="Starts tonight" groups={CONF_ORDER.map(c => [c, blank()] as [string, Rec])} />; return photo ? <div className="sl-top"><img className="sl-top-img" src={photo} alt={photoAlt || ''} /><div className="sl-top-wheel">{w}</div></div> : w })()}<p className="ndl-note">{empty}{sports.length ? ' for ' + sports.join(' + ') : ''} yet.</p></> : <>
        {noWheel ? /* Boss 12/14 2:50 PM: no circle graphs on Stacking Chips — just the record line */ <p className="sl-h1 sl-recline">{label}: <b className={all.w > all.l ? 'green' : all.l > all.w ? 'red' : ''}>{all.w}-{all.l}{all.p ? '-' + all.p : ''}</b> · {money(all.net)}{roi != null ? ' · ROI ' + roi + '%' : ''}{all.pend ? ' · ' + all.pend + ' pending' : ''}</p> : (() => { const wheel = <DonutWheel all={all} conf={groupBy === 'conf'} label={label} sub={money(all.net) + (roi != null ? ' · ROI ' + roi + '%' : '') + (all.pend ? ' · ' + all.pend + ' pending' : '')} bySport={groupBy === 'conf' ? [...CONF_ORDER.map(c => [c, bySport[c] || blank()] as [string, Rec]), ...Object.entries(bySport).filter(([k]) => !CONF_ORDER.includes(k))] : Object.entries(bySport).sort(([a], [b]) => { const o = ['CBB', 'CFB', 'NFL', 'NBA']; return (o.indexOf(a) + 1 || 9) - (o.indexOf(b) + 1 || 9) || a.localeCompare(b) })} />;
          /* Boss 12/13: Nino's square picture on half the screen, the five circles on the other half, before the day's list */
          return photo ? <div className="sl-top"><img className="sl-top-img" src={photo} alt={photoAlt || ''} /><div className="sl-top-wheel">{wheel}</div></div> : wheel })()}
        {(h1.w + h1.l + h1.p + h1.pend) > 0 && <p className="sl-h1">🔥 Kitchen 1H plays (Oven vs Freezer, kept separate): <b className={h1.w > h1.l ? 'green' : h1.l > h1.w ? 'red' : ''}>{h1.w}-{h1.l}{h1.p ? '-' + h1.p : ''}</b> · {money(h1.net)}{h1.pend ? ' · ' + h1.pend + ' pending' : ''}</p>}
        {op === 'dogpounds' && <DogRing plays={days.flatMap(d => d.plays.map(x => ({ date: d.date, x })))} />}
        <div className="sl-days">{days.map(s => { const r = blank(); s.plays.forEach(x => add(r, x)); return <button key={s.date} className={'sl-day' + (shown === s.date ? ' on' : '')} onClick={() => setOpen(s.date)}>
          <span>{day(s.date)}</span><b>{r.w + r.l + r.p ? r.w + '–' + r.l + (r.p ? '–' + r.p : '') : 'Live'}</b><small className={tone(r.net)}>{r.w + r.l ? money(r.net) : r.pend + ' pending'}</small></button> })}</div>
        {days.filter(s => s.date === shown).map(s => <div key={s.date} className="sl-plays">
          {s.plays.map((x, i) => { const mk = marksFor(x, s.date, marks), ic = iconsFor(x, s.date, kit, pp, marks); return <div key={i} className={'sl-play ' + (x.result === 'W' ? 'win' : x.result === 'L' ? 'lose' : '')}>
            <span className="sl-markcol"><span className={'lg-mark ' + (x.result === 'W' ? 'w' : x.result === 'L' ? 'l' : 'p')}>{x.result === 'W' ? '✓' : x.result === 'L' ? '✕' : /^push$/i.test(x.result || '') ? '∞' : '•'}</span>{(() => { const m = x.result ? marginFor(x, s.date, ex) : null; return m == null ? (x.result && x.matchup ? <Mg pick={x.pick} sport={x.sport} matchup={x.matchup} date={s.date} result={/^push$/i.test(x.result) ? 'Push' : x.result} /> : null) /* Boss 12/14 8:50 PM: tonight's finals aren't in the book's scores yet -> ESPN */ : <small className={'sl-margin ' + (m > 0 ? 'green' : m < 0 ? 'red' : '')}>{fmtM(m)}</small> })()}</span>
            <div className="sl-main"><b>{op === 'chips' && x.gorilla && /* Boss 12/22 5:42 AM: gorilla = Nino on the same side as Tommy on a Chips play (Tommy locks + Nino 32-24, 10-3 last 2 wks) */ <img className="sl-eye" src="art/icon-gorilla.webp" alt="Nino agrees" title="Gorilla: Nino is on the same side as Tommy" />}{(x.eye === 'green' || x.eye === 'red') && <img className="sl-eye" src={'art/target-' + x.eye + '.webp'} alt="" title={x.eye === 'green' ? 'Green bullseye: Tommy AND Paulie on this 🎯 side' : 'Red bullseye: Paulie on this 🎯 side, his money 0-9 points over his tickets'} />}<span className="sl-sport">{x.sport}</span> <R t={x.pick} s={x.sport} /> <em>{x.odds > 0 ? '+' + x.odds : x.odds}</em></b><small>{x.matchup ? <R t={x.matchup} s={x.sport} /> : null}{x.tip_ct ? ' · ' + x.tip_ct : ''}</small>{(() => { const sp = splitsFor(x, s.date, ex); return sp ? <div className="sl-splits">{sp.tom && <span className="sl-split">💰 Tommy’s money <b>{sp.tom.pct}%</b>{!sp.tom.with ? <i> (he’s on the other side)</i> : sp.tom.mkt === 'ML' ? <i> (moneyline)</i> : null}</span>}{sp.pau && <span className="sl-split">🎟 Paulie’s tickets <b>{sp.pau.pct}%</b></span>}</div> : null })()}{(ic.steak || ic.ice || ic.gold || ic.bone || sigs(x).length > 0) && <div className="sl-marks">{sigs(x).length > 0 && <span className="sl-sig" title={sigs(x).join('\n')}>{sigs(x).map((g, k) => <img key={k} src="art/signal-flame.webp" alt="" title={g} />)}<small>{sigs(x).length} signal{sigs(x).length > 1 ? 's' : ''}: {sigs(x).join(' · ')}</small></span>}{ic.gold && <span className="sl-den gold"><img src="art/den-lion-gold.webp" alt="" />APEX PREDATOR</span>}{ic.bone && <span className="sl-den bone"><img src="art/icon-bone.webp" alt="" />FADE THE WORST</span>}{ic.steak && <span className="sl-den steak"><img src="art/icon-steak.webp" alt="" />THE OVEN</span>}{ic.ice && <span className="sl-den ice"><img src="art/icon-icepick.webp" alt="" />THE FREEZER</span>}{/* Boss 12/13: locks badge removed from the Shortlist */}</div>}{x.final && <small className="sl-final">Final: {x.final}</small>}<p>{x.why}</p>{op === 'chips' && other.same(s.date, x.sport, x.eid, teamOf(x.pick), 'The Short List') && (() => { const n = s.plays.filter((y: any) => other.same(s.date, y.sport, y.eid, teamOf(y.pick), 'The Short List')).length; return <span className={'xlist-shared' + (n > 2 ? ' over' : '')}>{n > 2 ? '⛔ ' + n + ' games shared with The Short List today: the max is 2' : '↔ Also on The Short List (' + n + ' of 2 shared allowed)'}</span> })()}{mine && (() => { const xs = other(s.date, x.sport, x.eid, teamOf(x.pick), mine); return xs.length ? <span className="xlist-warn">⚠️ {xs.map(z => z.list + ' is on ' + shortTeam(z.team) + (z.pass ? ' (a pass there)' : '')).join(' · ')}: the OTHER side of this game</span> : null })()}</div>
            <strong className={tone(Number(x.net_cents) || 0)}>{x.result ? money(Number(x.net_cents) || 0) : 'Pending'}</strong>
          </div> })}
        </div>)}
        <p className="ndl-note">{note}</p>
      </>}
    </div></>;
}
