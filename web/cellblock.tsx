// Boss 12/29 6:24 + 6:30 AM: Locked & Loaded = cell blocks. A = $400 locks, B = $300 high, C = $200 low, D = $100 coin flips (Competition #3 tiers).
// Before 12/29 (Competitions #1/#2) there was no Low tier: locks = A, high = B, coin = D, C sits empty.
// The bars are a real 3D render (docs/art/cell-door.webp over cell-room.webp) — he said the CSS bars looked like a '92 Nintendo game.
import { useEffect, useMemo, useState } from 'react';
import { R } from './ranks.tsx';
import { Mg } from './margin.tsx';
import { DayStrip } from './daystrip.tsx';
import { LiveTag, findGame, useLive } from './live.tsx';
import { useTiers, tierByRisk } from './getmoney3.tsx';

const CREW = ['Hova Da God', 'Nino Brown', "G' Money", 'Tommy Sharp', 'Uncle Paulie', 'Big Tony'], BOSS = 'Johnny Biz';
// Boss 12/29 6:49 AM: Nino's solo shots behind the bars. A = blue jumpsuits, B = black, C = striped, D = orange (Drive "Yard Solo Portraits - Four Inmate Uniforms").
// Files: docs/art/cell-<name>-<a|b|c|d>.webp, background cut out so the crew stands in the cell together.
const CV = '20261229b';
const AN: Record<string, string> = { 'Hova Da God': 'hova', 'Nino Brown': 'nino', "G' Money": 'g', 'Tommy Sharp': 'tommy', 'Uncle Paulie': 'paulie', 'Big Tony': 'tony', 'Johnny Biz': 'johnny' };
const cellPic = (n: string, l: string) => `art/cell-${AN[n]}-${l.toLowerCase()}.webp?v=${CV}`;
// big men stand in the back row, the rest up front; 3 or fewer = one row
const BACK = ['Nino Brown', "G' Money", 'Big Tony'];
function Gang({ ws, l }: { ws: string[]; l: string }) {
  const one = ws.length <= 3, back = one ? [] : ws.filter(n => BACK.includes(n)), front = one ? ws : ws.filter(n => !BACK.includes(n));
  const row = (r: string[], h: number, b: number, z: number) => r.map((n, i) => <img key={n} src={cellPic(n, l)} alt={NM[n]} style={{ height: h + '%', bottom: b + '%', left: (r.length === 1 ? 50 : r.length === 2 ? 30 + i * 40 : 20 + i * 30) + '%', zIndex: z }} />);
  return <span className="cb-gang">{row(back, 50, 37, 1)}{row(front, one ? [82, 82, 66, 54][ws.length] : 50, 7, 2)}</span>;
}
const NM: Record<string, string> = { 'Hova Da God': 'Hova', 'Nino Brown': 'Nino', "G' Money": 'G’ Money', 'Tommy Sharp': 'Tommy', 'Uncle Paulie': 'Uncle Paulie', 'Big Tony': 'Big Tony', 'Johnny Biz': 'Boss' };
const T = ['lock', 'high', 'low', 'coin'], L = ['A', 'B', 'C', 'D'];
const names = (d: string) => d >= '2026-12-29' ? ['$400 locks', '$300 high', '$200 low', '$100 coin flips'] : ['$300 locks', '$200 high', 'Empty back then', '$100 coin flips'];
const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
const tone = (n: number) => n > 0 ? 'green' : n < 0 ? 'red' : '';
const add = (d: string, n: number) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) };
const dead = (p: any) => /void/i.test(p.result || '') || /^pass/i.test(p.status || '');
const team = (s: string) => String(s).trim().replace(/\s+([+\-−]?\d.*|ML.*|PK.*|EVEN.*)$/i, '').toLowerCase();
const sum = (ps: any[]) => { const o = { w: 0, l: 0, p: 0, pend: 0, net: 0 }; for (const p of ps) { if (p._aggregate) { o.w += p.w; o.l += p.l; o.p += p.push; o.pend += p.pending; o.net += Number(p.net) || 0; continue } if (p.result === 'W') o.w++; else if (p.result === 'L') o.l++; else if (p.result === 'Push') o.p++; else o.pend++; o.net += Number(p.net) || 0 } return o };
const rec = (s: any) => s.w + '–' + s.l + (s.p ? '–' + s.p : '');

export default function CellBlocks({ data, date, onDate, who, setWho, jail, sport }: { data: any; date: string; onDate: (d: string) => void; who: string; setWho: (n: string) => void; jail: (n: string) => string; sport: string }) {
  const today = data.date, live = date === today, games = useLive(date), tiers = useTiers(today, data.revision);
  const [open0, setOpen] = useState('A'), open = open0 === 'yard' && who !== 'yard' ? 'A' : open0, [past, setPast] = useState<{ d: string; rows: any[] }>({ d: '', rows: [] });
  useEffect(() => { if (live) return; let on = true; fetch('/api/day?date=' + date).then(r => r.json()).then(v => on && setPast({ d: date, rows: Array.isArray(v) ? v : [] })).catch(() => on && setPast({ d: date, rows: [] })); return () => { on = false } }, [date, live, data.revision]);
  const loading = !live && past.d !== date;
  const ok = (p: any) => !dead(p) && (sport === 'All' || p.sport === sport);
  const day: any[] = useMemo(() => (live ? data.current || [] : past.d === date ? past.rows : []).filter((p: any) => (p.analyst === BOSS || CREW.includes(p.analyst)) && ok(p)), [data.current, past, date, live, sport]);
  const tier = (p: any) => T.indexOf(tiers.get(p.id) || tierByRisk(p.date || date, Number(p.risk) || 0));
  const mine = day.filter(p => who === 'yard' ? p.analyst !== BOSS : p.analyst === who);
  const key = (p: any) => p.sport + '|' + String(p.matchup).toLowerCase() + '|' + team(p.pick);
  const group = (ps: any[]) => { const m = new Map<string, any[]>(); for (const p of ps) (m.get(key(p)) || m.set(key(p), []).get(key(p))!).push(p); return [...m.values()] };
  const all = useMemo(() => { const m = new Map<string, any[]>(); for (const p of day) if (p.analyst !== BOSS) (m.get(key(p)) || m.set(key(p), []).get(key(p))!).push(p); return m }, [day]);
  const men = (g: any[]) => [...new Set(g.map(p => p.analyst))] as string[];
  const startOf = (p: any) => (findGame(games, p.sport, p.matchup) as any)?.start || '';
  const order = (gs: any[][]) => gs.sort((a, b) => men(b).length - men(a).length || String(startOf(a[0]) || '9').localeCompare(String(startOf(b[0]) || '9')));
  const yard = order([...all.values()].filter(g => men(g).length >= 3));
  const shown = open === 'yard' && who === 'yard' ? yard : order(group(mine.filter(p => L[tier(p)] === open)));
  // the hole: who has lost the most the last 14 finished days
  const hole = useMemo(() => { const from = add(today, -14); return CREW.map(a => ({ a, ...sum((data.performance || []).filter((p: any) => p.analyst === a && p.date >= from && p.date < today && !dead(p))) })).filter(x => x.w + x.l).sort((x, y) => x.net - y.net)[0] }, [data.performance, today]);
  const days = Array.from({ length: 7 }, (_, i) => add(today, -i)).map(d => { const src = d === today ? data.current || [] : data.performance || []; return { date: d, ...sum(src.filter((p: any) => p.date === d && ok(p) && (who === 'yard' ? CREW.includes(p.analyst) : p.analyst === who))) } });
  const nm = names(date), i0 = L.indexOf(open), flat = shown.flat(), S = sum(flat), risk = flat.reduce((s, p) => s + (Number(p.risk) || 0), 0);
  const slip = (g: any[]) => { const p = g[0], ms = men(g), i = tier(p), st = startOf(p), gm: any = findGame(games, p.sport, p.matchup), net = g.reduce((s, x) => s + (Number(x.net) || 0), 0);
    const also = open === 'yard' ? [] : (all.get(key(p)) || []).filter(x => !g.includes(x) && L[tier(x)] !== open);
    const homes = open === 'yard' ? L.map((l, k) => [l, g.filter(x => tier(x) === k)] as [string, any[]]).filter(x => x[1].length) : [];
    return <article key={key(p)} className={'cb-slip ' + (open === 'yard' ? 'y' : L[i].toLowerCase())}>
      <div className="cb-main">
        <div className="cb-top"><b>{p.sport}</b><span>{st ? new Date(st).toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' }) : ''}</span>{gm?.neutral && <span>Neutral site</span>}</div>
        <h3><R t={p.pick} s={p.sport} d={date} /> <span className="cb-odds">{p.odds == null ? '' : (p.odds > 0 ? '+' : '') + p.odds}</span></h3>
        <div className="cb-game"><R t={p.matchup} s={p.sport} d={date} /></div>
        {also.length > 0 && <div className="cb-also">Also: {also.map(x => NM[x.analyst] + ' in ' + L[tier(x)] + '-Block').join(', ')}</div>}
        {homes.length > 0 && <div className="cb-also">{homes.map(([l, xs]) => l + '-Block: ' + xs.map(x => NM[x.analyst]).join(', ')).join(' · ')}</div>}
        {live && <LiveTag lock={{ ...p, card: p.pick + '\n' + p.matchup, frozen: { pick: p.pick, matchup: p.matchup, market: p.market } }} games={games} />}
      </div>
      <div className="cb-side"><div className="cb-faces">{ms.map(n => <img key={n} src={jail(n)} alt={NM[n]} title={NM[n]} />)}</div>
        {p.result ? <div className="cb-res">{g.some(x => x.result !== p.result) ? <b>{rec(sum(g))}</b> : <><b className={p.result === 'W' ? 'green' : p.result === 'L' ? 'red' : ''}>{p.result === 'W' ? '✓' : p.result === 'L' ? '✕' : '∞'}</b><Mg pick={p.pick} market={p.market} sport={p.sport} matchup={p.matchup} date={date} result={p.result} /></>}<strong className={tone(net)}>{usd(net)}</strong></div>
          : <small>{'$' + Math.round(g.reduce((s, x) => s + (Number(x.risk) || 0), 0) / 100).toLocaleString('en-US')}</small>}</div>
    </article> };
  return <div className="cb">
    <DayStrip days={days} sel={date} onSel={onDate} />
    <div className="cb-doors">{L.map((l, i) => { const ps = mine.filter(p => tier(p) === i), ws = [...CREW, BOSS].filter(n => ps.some(p => p.analyst === n)), s = sum(ps), on = open === l;
      return <button key={l} type="button" className={'cb-door ' + l.toLowerCase() + (on ? ' on' : '')} aria-pressed={on} onClick={() => setOpen(l)}>
        <span className="cb-sign">{l}-Block</span>
        <span className="cb-cell"><Gang ws={ws} l={l} /><img className="cb-bars" src="art/cell-door.webp?v=20261229b" alt="" /></span>
        <span className="cb-foot"><b>{nm[i]}</b><small>{ps.length} bet{ps.length === 1 ? '' : 's'}{s.w + s.l + s.p ? <> · {rec(s)} <em className={tone(s.net)}>{usd(s.net)}</em></> : null}</small></span>
      </button> })}</div>
    {who === 'yard' && <div className="cb-extra">
      <button type="button" className={'cb-yard' + (open === 'yard' ? ' on' : '')} aria-pressed={open === 'yard'} onClick={() => setOpen('yard')}><b>The Yard</b><small>{yard.length} bet{yard.length === 1 ? '' : 's'} with 3{date < '2026-12-29' ? ' or more' : ''} of the crew on {yard.length === 1 ? 'it' : 'them'}</small></button>
      {hole && hole.net < 0 && <button type="button" className="cb-hole" onClick={() => setWho(hole.a)}><span className="cb-cell"><Gang ws={[hole.a]} l="D" /><img className="cb-bars" src="art/cell-door.webp?v=20261229b" alt="" /></span><span><b>The Hole: {NM[hole.a]}</b><small>{rec(hole)}, <em className="red">{usd(hole.net)}</em> the last 14 days</small></span></button>}
    </div>}
    <div className="cb-head"><h2>{open === 'yard' && who === 'yard' ? 'The Yard' : `${L[i0 < 0 ? 0 : i0]}-Block${who === 'yard' ? '' : ': ' + NM[who]}`}</h2><span>{flat.length} bet{flat.length === 1 ? '' : 's'}, ${Math.round(risk / 100).toLocaleString('en-US')} put up{S.w + S.l + S.p ? <>, {rec(S)} <em className={tone(S.net)}>{usd(S.net)}</em></> : null}</span></div>
    {loading ? <p className="muted">Pulling the cell doors…</p> : shown.length ? <div className="cb-list">{shown.map(slip)}</div> : <p className="cb-empty">{who === 'yard' ? 'Nobody in this block' : NM[who] + ' has nobody in this block'}{live ? ' yet today.' : ' that day.'}</p>}
  </div>;
}
