import { sportE } from './sportemoji.ts';
import { Opp } from './opp.tsx';
import { R } from './ranks.tsx';
// "Get Money" (Boss 11/17): live sweat board for every game on tonight's card.
// Scores from ESPN every 2 minutes (Boss 12/16). lcn.auto_grade (pg_cron, every 3 min) writes official results as games go final.
import { useEffect, useMemo, useState } from 'react';
import { api } from './adapter.ts';
import { art, crew, offset, summarize } from '../src/lib/engine';
// Boss 11/17: gold crown + BOSS under it marks his tickets (same crown as Locked & Loaded)
export function DenCrown({size=24}:{size?:number}){return <svg width={size} height={size} viewBox="0 0 240 200" fill="currentColor" aria-hidden="true" focusable="false"><defs><path id="den-fleur" d="M0-35C-13-23-16-12-8-4C-19-14-31-7-27 4C-24 13-13 14-10 6C-11 18-5 21 0 22C5 21 11 18 10 6C13 14 24 13 27 4C31-7 19-14 8-4C16-12 13-23 0-35ZM-10 26H10V32H-10Z"/></defs><use href="#den-fleur" transform="translate(120 37) scale(.95)"/><use href="#den-fleur" transform="translate(62 65) scale(.7)"/><use href="#den-fleur" transform="translate(178 65) scale(.7)"/><use href="#den-fleur" transform="translate(18 72) rotate(-22) scale(.58)"/><use href="#den-fleur" transform="translate(222 72) rotate(22) scale(.58)"/><path d="M17 88Q34 126 59 130L59 88Q77 124 97 126L120 69L143 126Q163 124 181 88L181 130Q206 126 223 88L200 157Q120 134 40 157Z"/><path d="M41 164Q120 141 199 164L196 176Q120 156 44 176Z"/><path d="M44 183Q120 163 196 183L194 193Q120 175 46 193Z"/><path d="M120 137L124 143L120 149L116 143Z" fill="#0b0e12"/></svg>}
import { useLiveData, findGame, evalPick, evalH1, pickMargin, fetchGames, type Game } from './live';
// Boss 12/14 2:59 PM: his middle circle on Get Money = his solo County Blues pic
export const BOSSPIC = 'art/comp-boss.webp?v=20261214f';

export const SHORT: Record<string, string> = { 'Hova Da God': 'Hova', 'Nino Brown': 'Nino', "G' Money": 'G’ Money', 'Tommy Sharp': 'Tommy', 'Uncle Paulie': 'Uncle Paulie', 'Vinny Rithmm': 'Vinny', 'Big Tony': 'Big Tony', 'Johnny Biz': 'Johnny Biz' };
export const pic = (n: string) => 'art/jail-' + art[n] + (n === 'Nino Brown' ? '-diesel' : '') + '.webp';
export const money = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
export const winOf = (p: any) => { if (p.toWin != null) return Number(p.toWin); const o = Number(p.odds), r = Number(p.risk ?? 20000); return !o ? 0 : o < 0 ? r * 100 / -o : r * o / 100 };
export const riskOf = (p: any) => Number(p.risk ?? 20000);
export const oddsText = (o: any) => o == null ? '' : Number(o) > 0 ? '+' + o : String(o);
export const timeText = (iso: string) => { try { return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) } catch { return '' } };
const MK = ['Spread', 'Total', 'ML'];
// Boss 11/20: his parlay/teaser legs go on the feed (crown + live-first) for sweating only.
// The ticket row stores legs as matchup 'NBA:Away at Home | CFB:...' and pick 'Team -2 | Over 222'.
// Legs never count in the strip money or record; only the whole ticket gets graded.
export const legsOf = (p: any): any[] => {
  if (p.analyst !== 'Johnny Biz' || !/^(Parlay|Teaser)$/.test(p.market)) return [];
  const ms = String(p.matchup || '').split(' | '), ks = String(p.pick || '').split(' | ');
  if (ms.length < 2 || ms.length !== ks.length) return [];
  return ms.map((m, i) => {
    const mm = m.match(/^([A-Z]{2,4}):\s*(.+)$/), pk = ks[i].trim();
    return { ...p, id: p.id + '#' + i, sport: mm ? mm[1] : p.sport, matchup: (mm ? mm[2] : m).trim(), pick: pk, market: (/(1st half|\b1H\b)/i.test(pk) ? '1H ' : '') + (/^(over|under)\b/i.test(pk) ? 'Total' : /\sML(\s*\((1st half|1H)\))?$/i.test(pk) ? 'ML' : 'Spread'), odds: null, result: '', leg: ms.length };
  });
};
const STATUS: Record<string, string> = { W: '✓', L: '✕', Push: '∞', up: '▲', down: '▼', even: '=' };

// Boss 12/4: date strip instead of TONIGHT / LAST NIGHT: six single-day boxes (today back 5 days) + a LAST 7 DAYS box.
// Today = the live sweat board; any past day (or the 7-day box) = records and money for that span.
export const gmDays = (today: string) => Array.from({ length: 6 }, (_, i) => offset(today, -i));
export const gmSpan = (today: string, v: string) => v === '7d' ? Array.from({ length: 7 }, (_, i) => offset(today, -i)) : [v || today];
export default function GetMoney({ data, sport, den, view: pv, setView: psv }: { data: any; sport: string; den?: { w: number; l: number; p: number }; view?: string; setView?: (v: string) => void }) {
  const [lv, setLv] = useState<string>('');
  const today = data.date, view = (pv ?? lv) || today, setView = psv ?? setLv;
  const lab = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }).toUpperCase();
  const num = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', timeZone: 'UTC' });
  return <>
    <div className="gm-days" role="tablist" aria-label="Pick a day">
      {gmDays(today).map(d => <button key={d} role="tab" aria-selected={view === d} className={view === d ? 'on' : ''} onClick={() => setView(d)}><small>{d === today ? 'TODAY' : lab(d)}</small><b>{num(d)}</b></button>)}
      <button role="tab" aria-selected={view === '7d'} className={'gm-days-7' + (view === '7d' ? ' on' : '')} onClick={() => setView('7d')}><small>LAST</small><b>7 DAYS</b></button>
    </div>
    {view === today ? <Tonight data={data} sport={sport} /> : <LastNight data={data} sport={sport} den={den} days={gmSpan(today, view)} />}
  </>;
}

// Boss 11/26: last night uses the same tall boxes as tonight, with Nino's "Morning After" portraits,
// and four records up top: Shortlist, Locks, Lions Den, Crew.
const morning = (n: string) => 'art/morning-' + art[n] + '.webp';
// Boss 12/14 3:06 PM: looking back, every day of the week gets its own theme for the crew's pics.
// Sun County Blues · Mon mugshots · Tue mafia · Wed the vault · Thu morning suits · Fri Paid in Full · Sat Numbers Don't Lie. (No 'lounge' set: it has a glow ring.)
// Boss 12/14 3:20 PM: LAST 7 DAYS = orange jumpsuits (solo cuts from the yard-crew pic). Big Tony isn't in that pic yet -> his mugshot.
const YARD: Record<string, string> = { 'Hova Da God': 'hova', 'Nino Brown': 'nino', "G' Money": 'g', 'Tommy Sharp': 'sharps', 'Uncle Paulie': 'paulie', 'Vinny Rithmm': 'vinny', 'Johnny Biz': 'johnny', 'Big Tony': 'tony' };
// Boss 12/15 7:52 PM: Last 7 Days = Nino's new "Mafia" portraits (fresh out of jail, just hit a lick). Vinny keeps his yard pic.
const MAFIA7 = new Set(['hova', 'nino', 'g', 'sharps', 'paulie', 'johnny', 'tony']);
export const yard = (n: string) => YARD[n] ? (MAFIA7.has(YARD[n]) ? 'art/mafia7-' + YARD[n] + '.webp?v=1' : 'art/yard-' + YARD[n] + '.webp?v=20261214i') : pic(n);
const THEME = ['comp', 'jail', 'mafia', 'vault', 'morning', 'pif', 'ndl'];
// Boss 12/15 8:24 PM: Tuesday is the day the crew gets its ass kicked (-$23K) -> Tuesdays = Nino's orange-jumpsuit lineup (today and past Tuesdays).
export const ORANGE = (n: string) => YARD[n] && YARD[n] !== 'vinny' ? 'art/orange-' + YARD[n] + '.webp?v=1' : null;
export const isTue = (date: string) => new Date(date + 'T12:00:00Z').getUTCDay() === 2;
export const themed = (n: string, date: string) => {
  if (isTue(date) && ORANGE(n)) return ORANGE(n) as string;
  const t = THEME[new Date(date + 'T12:00:00Z').getUTCDay()];
  if (t === 'comp') return 'art/comp-' + (n === 'Johnny Biz' ? 'boss' : n === 'Big Tony' ? 'tony' : art[n]) + '.webp?v=20261214f';
  return 'art/' + t + '-' + art[n] + (t === 'jail' && n === 'Nino Brown' ? '-diesel' : '') + '.webp';
};
export function LastNight({ data, sport, den, days }: { data: any; sport: string; den?: { w: number; l: number; p: number }; days?: string[] }) {
  const span = days && days.length ? days : [offset(data.date, -1)], yest = span[0], multi = span.length > 1;
  const fits = (r: any) => span.includes(r.date) && (sport === 'All' || r.sport === sport);
  const perf = (data.performance || []).filter(fits);
  const lockRows = (data.locks || []).filter(fits);
  const names = [...crew, 'Johnny Biz'];
  const rows = names.map(n => ({ n, s: summarize(perf.filter((p: any) => p.analyst === n)) })).filter(r => r.s.count).sort((a, b) => b.s.net - a.s.net);
  const crewTot = summarize(perf.filter((p: any) => crew.includes(p.analyst)));
  const lockTot = summarize(lockRows.filter((l: any) => crew.includes(l.analyst)));
  // G audit 12/14: removed an unused Shortlist fetch here (its boxes were taken off 11/29) — it ran on every day/sport switch
  const [sheet, setSheet] = useState('');
  const rec = (x: any) => x.w + '–' + x.l + ((x.push ?? x.p) ? '–' + (x.push ?? x.p) : '');
  const tone = (n: number) => n > 0 ? 'green' : n < 0 ? 'red' : '';
  const wl = (x: any) => x.w > x.l ? 'green' : x.l > x.w ? 'red' : '';
  const day = new Date(yest + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  return <div className="gm gm-last">
    <div className="gm-bar"><div><span>{multi ? 'LAST 7 DAYS' : yest === offset(data.date, -1) ? 'LAST NIGHT' : 'THAT NIGHT'}</span> <b>{multi ? new Date(span[span.length - 1] + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) + ' – ' + day : day}</b>{sport !== 'All' ? <> · <b>{sport}</b></> : null}</div></div>
    {/* Boss 11/29: last night's Shortlist/Locks/Den/Crew boxes removed — the Get Money tiles up top show last night now */}
    {rows.length ? <Ring extra="gm-strip-last" items={rows} box={(r, cls) => r ? <div key={r.n} role="button" tabIndex={0} onClick={() => !multi && setSheet(r.n)} className={'gm-box ' + (multi ? '' : 'gm-tap ') + cls + (r.n === 'Johnny Biz' ? ' boss' : '')}>
      <img key={(multi ? 'all' : yest) + r.n} src={multi ? yard(r.n) : themed(r.n, yest)} onError={(e: any) => { e.currentTarget.onerror = null; e.currentTarget.src = r.n === 'Johnny Biz' ? BOSSPIC : pic(r.n) }} alt="" />
      <span>{SHORT[r.n]}</span>
      <b>{rec(r.s)}</b>
      <strong className={tone(r.s.net)}>{money(r.s.net)}</strong>
      <small>{r.s.pending ? r.s.pending + ' pending' : 'done'}</small>
    </div> : <div key="boss" className={'gm-box boss ' + cls}><img src={multi ? yard('Johnny Biz') : themed('Johnny Biz', yest)} alt="" /><span>Johnny Biz</span><b>—</b><small>no bets</small></div>} /> : <p className="muted">Nothing settled {multi ? 'in the last 7 days' : 'that night'}{sport !== 'All' ? ' in ' + sport : ''}.</p>}
    {sheet && <AnalystSheet data={data} name={sheet} date={yest} sport={sport} games={null} onClose={() => setSheet('')} />}
  </div>;
}


// Boss 12/1: his square in the middle, the crew in fixed seats around him.
function Ring<T extends { n: string }>({ items, box, extra = '' }: { items: T[]; box: (x: T | null, cls: string) => any; extra?: string }) {
  // Boss 12/1: fixed seats. Tommy + Uncle Paulie above, Nino left, Hova right, G + Big Tony below.
  const SEAT: Record<string, string> = { 'Tommy Sharp': 'p0', 'Uncle Paulie': 'p1', 'Nino Brown': 'p2', 'Hova Da God': 'p3', "G' Money": 'p4', 'Big Tony': 'p5' };
  const boss = items.find(x => x.n === 'Johnny Biz') || null, crewI = items.filter(x => SEAT[x.n]);
  return <div className={'gm-strip gm-ring ' + extra}>{crewI.map(x => box(x, SEAT[x.n]))}{box(boss, 'pb')}</div>;
}

function Tonight({ data, sport }: { data: any; sport: string }) {
  const { games, stamp, reload } = useLiveData(data.date, 120000);
  const [sheet, setSheet] = useState('');
  const names = [...crew, 'Johnny Biz'];
  const picks = useMemo(() => (data.current || []).flatMap((p: any) => MK.includes(p.market) || /^[12]H /.test(p.market) ? [p] : legsOf(p)).filter((p: any) => names.includes(p.analyst) && (MK.includes(p.market) || (p.analyst === 'Johnny Biz' && /^[12]H /.test(p.market))) && (sport === 'All' || p.sport === sport)), [data.current, sport]);

  // Boss 12/2: his first-half tickets count as pending until graded (no live full-game read on a 1H bet)
  // Boss 12/10: "If picks get voided then take them off the fucking slate" — voided/passed picks never show on Get Money
  const rows = picks.filter((p: any) => !/void/i.test(String(p.result || '')) && !/^pass/i.test(String(p.status || ''))).map((p: any) => { const g = findGame(games, p.sport, p.matchup); return { p, g, s: (p.result && !/void/i.test(p.result) ? p.result : '') || (/^1H /.test(p.market) ? evalH1(p.pick, p.market, g) : /^2H /.test(p.market) ? '' : evalPick(p.pick, p.market, g)) } });

  // Top strip: each analyst's night so far (finals count, live shown as up/down)
  const strip = names.map(n => {
    const mine = rows.filter((r: any) => r.p.analyst === n && !r.p.leg);
    const t = { w: 0, l: 0, push: 0, up: 0, down: 0, net: 0, left: 0 };
    for (const r of mine) {
      if (r.s === 'W') { t.w++; t.net += winOf(r.p) } else if (r.s === 'L') { t.l++; t.net -= riskOf(r.p) } else if (r.s === 'Push') t.push++;
      else if (r.s === 'up') t.up++; else if (r.s === 'down') t.down++; else t.left++;
    }
    return { n, ...t, count: mine.length };
  }).filter(x => x.count);

  // Games: live first, then upcoming by tip time, then finals
  const byGame = new Map<string, any>();
  for (const r of rows) { const k = r.p.sport + '|' + r.p.matchup.toLowerCase(); const g = byGame.get(k) || { k, sport: r.p.sport, matchup: r.p.matchup, g: r.g, rows: [] }; g.rows.push(r); if (!g.g && r.g) g.g = r.g; byGame.set(k, g) }
  const isBoss = (x: any) => x.rows.some((r: any) => r.p.analyst === 'Johnny Biz');
  // Boss 11/17: live games with his real tickets go first
  const order = (x: any) => !x.g ? 4 : x.g.state === 'in' ? (isBoss(x) ? 0 : 1) : x.g.state === 'pre' ? 2 : 3;
  const list = [...byGame.values()].sort((a, b) => order(a) - order(b) || String(a.g?.start || '').localeCompare(String(b.g?.start || '')) || a.matchup.localeCompare(b.matchup));
  const live = list.filter(x => x.g?.state === 'in').length, fin = list.filter(x => x.g?.state === 'post').length, pre = list.length - live - fin;

  return <div className="gm">
    <div className="gm-bar">
      <div><span className={live ? 'live-dot' : ''}>{live ? 'LIVE' : 'TONIGHT'}</span> <b>{live} going</b> · <b>{pre} to go</b> · <b>{fin} final</b></div>
      <button onClick={reload}>{stamp ? 'Updated ' + new Date(stamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) : 'Loading scores…'} ↻</button>
    </div>
    <Ring items={strip} box={(x, cls) => x ? <div key={x.n} role="button" tabIndex={0} onClick={() => setSheet(x.n)} className={'gm-box gm-tap ' + cls + (x.n === 'Johnny Biz' ? ' boss' : '')}>
      <img src={isTue(data.date) && ORANGE(x.n) ? ORANGE(x.n) as string : x.n === 'Johnny Biz' ? BOSSPIC : pic(x.n)} alt="" />
      <span>{SHORT[x.n]}</span>
      <b>{x.w}–{x.l}{x.push ? '–' + x.push : ''}</b>
      <strong className={x.net > 0 ? 'green' : x.net < 0 ? 'red' : ''}>{money(x.net)}</strong>
      <small>{x.up || x.down ? <><em className="green">{x.up}▲</em> <em className="red">{x.down}▼</em> live</> : x.left ? x.left + ' to go' : 'done'}</small>
    </div> : <div key="boss" className={'gm-box boss ' + cls}><img src={BOSSPIC} alt="" /><span>Johnny Biz</span><b>—</b><small>no bets yet</small></div>} />
    {sheet && <AnalystSheet data={data} name={sheet} date={data.date} sport={sport} games={games} onClose={() => setSheet('')} />}
    <div className="gm-games">{list.map(x => <GameCard key={x.k} x={x} />)}</div>
    {!list.length && <p className="muted">No picks on tonight's card for this sport.</p>}
  </div>;
}

function GameCard({ x }: { x: any }) {
  const g: Game | null = x.g;
  const [away, home] = x.matchup.split(/\s+at\s+/);
  const groups = new Map<string, any>();
  for (const r of x.rows) { const k = r.p.market + '|' + r.p.pick.toLowerCase() + (r.p.leg ? '|leg' : ''); const v = groups.get(k) || { market: r.p.market, pick: r.p.pick, odds: r.p.odds, s: r.s, leg: r.p.leg || 0, who: [] as string[] }; if (!v.who.includes(r.p.analyst)) v.who.push(r.p.analyst); groups.set(k, v) }
  const [openUser, setOpen] = useState<boolean | null>(null);
  const open = openUser ?? g?.state === 'in';
  const sides = [...groups.values()].sort((a, b) => MK.indexOf(a.market) - MK.indexOf(b.market) || b.who.length - a.who.length);
  const up = sides.filter(sd => sd.s === 'W' || sd.s === 'up').length, dn = sides.filter(sd => sd.s === 'L' || sd.s === 'down').length;
  const boss = x.rows.some((r: any) => r.p.analyst === 'Johnny Biz');
  return <section className={'gm-game ' + (g?.state === 'in' ? 'live' + (boss ? ' gm-mine' : '') : g?.state === 'post' ? 'final' : '')}>
    <div className="gm-head" role="button" tabIndex={0} onClick={() => setOpen(!open)}>
      <small>{sportE(x.sport)}</small>
      {g?.state === 'in' ? <span className="gm-state"><span className="live-dot">LIVE</span> {g.detail}</span> : g?.state === 'post' ? <span className="gm-state">FINAL</span> : <span className="gm-state">{g?.start ? timeText(g.start) : 'Time TBD'}</span>}
    </div>
    <div className="gm-score" role="button" tabIndex={0} onClick={() => setOpen(!open)}>
      <div><span><R t={g?.away || away} s={x.sport} d={x.rows[0]?.p?.date}/></span><b>{g && g.state !== 'pre' ? g.as : ''}</b></div>
      <div><span><R t={g?.home || home} s={x.sport} d={x.rows[0]?.p?.date}/></span><b>{g && g.state !== 'pre' ? g.hs : ''}</b></div>
    </div>
    {!open && <button className="gm-more" onClick={() => setOpen(true)}>{sides.length} picks{boss ? ' · 👑 BOSS on it' : ''}{up || dn ? ' · ' + up + ' cashing · ' + dn + ' losing' : ''} ▾</button>}
    {open && <div className="gm-sides">{sides.map(sd => <div key={sd.market + sd.pick} className={'gm-side ' + (sd.s === 'W' || sd.s === 'up' ? 'win' : sd.s === 'L' || sd.s === 'down' ? 'lose' : '')}>
      {/* Boss 12/14 8:50 PM (repeat): every ✓ / ✕ on a final shows how much it won or lost by, right under it */}
      {(() => { const fin = sd.s === 'W' || sd.s === 'L' || sd.s === 'Push'; const mg = fin && !sd.leg ? pickMargin(sd.pick, sd.market, g || null) : null; const t = mg == null ? '' : (mg > 0 ? '+' : mg < 0 ? '−' : '') + (Math.abs(mg) % 1 ? Math.abs(mg).toFixed(1) : String(Math.abs(mg)));
        return <span className={'gm-mark' + (t ? ' gm-mark-col' : '')}>{STATUS[sd.s] || tipOf(g)}{t && <small className={'gm-by ' + (mg! > 0 ? 'green' : mg! < 0 ? 'red' : '')}>{t}</small>}</span> })()}
      <div className="gm-pick"><b><R t={sd.pick} s={x.sport} d={x.rows[0]?.p?.date}/></b> <small>{sd.leg ? sd.leg + '-leg ticket · ' : oddsText(sd.odds) + ' · '}{sd.market === 'ML' ? 'Moneyline' : sd.market}</small></div>
      <div className="gm-who">{sd.who.map((n: string) => n === 'Johnny Biz' ? <span key={n} className="gm-boss"><DenCrown size={22}/><small>BOSS</small></span> : <img key={n} src={pic(n)} alt={SHORT[n]} title={SHORT[n]} />)}</div>
    </div>)}</div>}
  </section>;
}

// Boss 11/26: tap an analyst on Get Money -> their picks, who agrees, and how that crew hits together.
const sideKey = (p: any) => p.market === 'Total' ? String(p.pick).trim().split(/\s+/)[0].toLowerCase() : String(p.pick).replace(/\s*([+\-−]\d+(\.\d+)?|ML|PK)\s*$/i, '').toLowerCase().trim();
const gameKey = (p: any) => p.sport + '|' + String(p.matchup).toLowerCase() + '|' + p.market + '|' + sideKey(p);

// Boss 12/22 4:58 PM: where the white dot was, show the game's start time (live games say LIVE)
const tipOf = (g: any) => { if (g?.state === 'in') return <small className="gm-tip live">LIVE</small>; if (g?.state === 'pre' && g.start) { const [t, ap] = new Date(g.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }).split(' '); return <small className="gm-tip">{t}<br />{ap}</small> } return '•' };
export function AnalystSheet({ data, name, date, sport, games, onClose }: { data: any; name: string; date: string; sport: string; picks?: any; games: any; onClose: () => void }) {
  const [rows, setRows] = useState<any[] | null>(null);
  const [sp, setSp] = useState(sport);
  // Boss 12/11: past days open with no live games -> fetch that day's finals so the points-by shows under the check / x
  const [pastG, setPastG] = useState<any>(null);
  useEffect(() => { if (games) return; let dead = false; fetchGames(date).then(g => { if (!dead) setPastG(g) }).catch(() => { }); return () => { dead = true } }, [date, games]);
  useEffect(() => { setRows(null); fetch('/api/sheet?date=' + date + '&who=' + encodeURIComponent(name), { cache: 'no-store' }).then(r => r.json()).then(v => setRows(Array.isArray(v) ? v : [])).catch(() => setRows([])) }, [date, name, data?.revision]);
  const sportsHere = ['NBA', 'NFL', 'CBB', 'CFB'].filter(x => (rows || []).some((r: any) => r.sport === x));
  const mine = (rows || []).filter((r: any) => (sp === 'All' || r.sport === sp) && !/void/i.test(String(r.result || '')) && !/^pass/i.test(String(r.status || ''))).map((r: any) => ({ ...r, st: (r.result && !/void/i.test(r.result) ? r.result : '') || (games ? (/^1H /.test(r.market) ? evalH1(r.pick, r.market, findGame(games, r.sport, r.matchup)) : /^2H /.test(r.market) ? '' : evalPick(r.pick, r.market, findGame(games, r.sport, r.matchup))) : '') }))
    // Boss 12/23 5:44 PM: an analyst's games for the night go in start-time order
    .sort((a: any, b: any) => { const GG = games || pastG; const ta = String((GG && findGame(GG, a.sport, a.matchup))?.start || '9'), tb = String((GG && findGame(GG, b.sport, b.matchup))?.start || '9'); return ta.localeCompare(tb) || String(a.matchup).localeCompare(b.matchup) || b.others.length - a.others.length });
  // Boss 11/26: silver crown = the best-earning group on this sheet; gold crown + BOSS = Boss is on that side
  const day = new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const laneTxt = (r: any) => String(r.lane || '').replace('ML chalk -300+', 'ML −300 or worse').replace('ML longshot +400', 'ML +400 or more').replace('Fav spread', 'Favorite spread');
  return <div className="gm-sheet-wrap" onClick={onClose}><div className="gm-sheet" onClick={e => e.stopPropagation()}>
    <div className="gm-sheet-head"><img src={name === 'Johnny Biz' ? BOSSPIC : pic(name)} alt="" /><div><b>{SHORT[name]}</b><small>{day} · {mine.length} picks</small></div><div className="gm-sheet-sports">{['All', ...sportsHere].map(x => <button key={x} className={sp === x ? 'on' : ''} onClick={() => setSp(x)}>{x === 'All' ? 'ALL' : x}</button>)}</div><button onClick={onClose} aria-label="Close">✕</button></div>
    {rows === null ? <p className="muted">Loading…</p> : !mine.length ? <p className="muted">No picks{sp !== 'All' ? ' in ' + sp : ''}.</p> :
    mine.map((r: any) => { const n = r.w + r.l, has = n >= 5; return <div key={r.id} className={'gm-sheet-row ' + (r.st === 'W' || r.st === 'up' ? 'win' : r.st === 'L' || r.st === 'down' ? 'lose' : '')}>
      {(() => { const G = games || pastG; const g = G && !/^[12]H /.test(r.market) ? findGame(G, r.sport, r.matchup) : null; const mg = pickMargin(r.pick, r.market, g); const t = mg == null ? '' : (mg > 0 ? '+' : mg < 0 ? '−' : '') + String(Math.abs(mg)); /* Boss 12/11: points won/lost by under the ✓ / ✕ */
        return <span className="gm-mark gm-mark-col">{STATUS[r.st] || tipOf(g)}{t && <small className={'gm-by ' + (mg! > 0 ? 'green' : mg! < 0 ? 'red' : '')}>{t}</small>}</span> })()}
      <div className="gm-sheet-pick"><b><R t={r.pick} s={r.sport} d={r.date || date} /></b> <small>{oddsText(r.odds)} · {sportE(r.sport)}</small><Opp className="gm-sheet-opp" pick={r.pick} matchup={r.matchup} sport={r.sport} date={r.date || date} />
        <div className="gm-sheet-agree">{r.others.length ? r.others.map((x: string) => x === 'Johnny Biz' ? <span key={x} className="gm-boss gm-sheet-boss"><DenCrown size={20} /><small>BOSS</small></span> : <img key={x} src={pic(x)} alt={SHORT[x]} title={SHORT[x]} />) : null}<em>{(r.solo ? 'Riding solo · ' : '') + (has ? r.w + '–' + r.l + (r.solo ? '' : ' together') + ' · ' + laneTxt(r) + ' · 60 days' : 'under 5 games in ' + laneTxt(r))}</em></div>
      </div>
      {has ? <div className="gm-sheet-rate">{/* Boss 12/9: silver crown killed — the money bag badge does that job now */}<strong className={r.w > r.l ? 'green' : r.l > r.w ? 'red' : ''}>{Math.round(100 * r.w / n)}%</strong><small className={r.net > 0 ? 'green' : r.net < 0 ? 'red' : ''}>{money(r.net)}</small></div> : <div />}
    </div> })}
  </div></div>;
}
