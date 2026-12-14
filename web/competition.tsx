// Boss 12/1: The Competition (12/2-12/15). 35 picks a day: 15 Coin Flips $100, 15 High Confidence $200, 5 Locks $300.
import { useEffect, useState } from 'react';
import { api } from './adapter.ts';
import { compCrew as crew, art } from '../src/lib/engine.ts';
import { R as RT } from './ranks.tsx';

const TIERS = [['lock', 'LOCKS', '$300'], ['high', 'HIGH CONFIDENCE', '$200'], ['coin', 'COIN FLIPS', '$100']] as const;
const SHORT: Record<string, string> = { 'Hova Da God': 'Hova', 'Nino Brown': 'Nino', "G' Money": 'G’ Money', 'Tommy Sharp': 'Tommy Sharp', 'Uncle Paulie': 'Uncle Paulie', 'Vinny Rithmm': 'Vinny Rithmm' };
const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString();
const md = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export default function Competition({ revision }: { revision?: number }) {
  const [res, setRes] = useState<any>(null), [err, setErr] = useState('');
  // Boss 12/4: tap a box -> that analyst's picks in that tier, by day
  const [open, setOpen] = useState<{ a: string; t: string } | null>(null), [list, setList] = useState<any[] | null>(null);
  // Boss 12/4: one day per page, swipe sideways between days (oldest on the left, starts on the newest)
  const [di, setDi] = useState(0), [tx, setTx] = useState<number | null>(null);
  useEffect(() => { if (!open || !res) return; let live = true; setList(null); fetch('/api/comp-picks?' + new URLSearchParams({ who: open.a, tier: open.t, start: res.rules?.start || '', end: res.rules?.end || '' }), { cache: 'no-store' }).then(r => r.json()).then(v => { if (!live) return; const a = Array.isArray(v) ? v : []; setList(a); setDi(Math.max(0, new Set(a.map((p: any) => p.date)).size - 1)) }).catch(() => live && setList([])); return () => { live = false } }, [open, res]);
  useEffect(() => { let live = true; api('competition').then(r => { if (live) setRes(r) }).catch(e => setErr(String(e.message || e))); return () => { live = false } }, [revision]);
  if (err) return <div className="alert error">{err}</div>;
  if (!res) return <p className="muted">Loading the scoreboard…</p>;
  const R = res.rules || {}, T = R.targets || {};
  const start = R.start, end = R.end, today = res.today;
  const dayN = today < start ? 0 : Math.min(14, Math.round((Date.parse(today) - Date.parse(start)) / 864e5) + 1);
  const cell = (a: string, t: string) => (res.rows || []).find((r: any) => r.analyst === a && r.tier === t) || { w: 0, l: 0, p: 0, pending: 0, net: 0, risk: 0 };
  const pct = (c: any) => c.w + c.l ? 100 * c.w / (c.w + c.l) : null;
  const grade = (t: string, p: number | null) => p == null ? '' : p >= (T[t]?.aplus ?? 99) && t !== 'coin' ? 'aplus' : p >= (T[t]?.pass ?? 99) ? 'pass' : p >= 52.4 ? 'meh' : 'fail';
  const rows = crew.map(a => {
    const c = Object.fromEntries(TIERS.map(([t]) => [t, cell(a, t)])) as any;
    const net = TIERS.reduce((s, [t]) => s + Number(c[t].net || 0), 0);
    const pl = pct(c.lock), pc = pct(c.coin), ph = pct(c.high);
    const n = (x: any) => x.w + x.l;
    const ladder = n(c.lock) >= 5 && n(c.coin) >= 5 && pl != null && pc != null && pl < pc ? 'demoted' : n(c.high) >= 5 && n(c.coin) >= 5 && ph != null && pc != null && ph < pc ? 'wobbly' : '';
    return { a, c, net, ladder };
  }).sort((x, y) => y.net - x.net);
  return <div className="comp">
    <div className="comp-head">
      <div><b>{dayN === 0 ? 'STARTS ' + (start ? md(start).toUpperCase() : 'TOMORROW') : 'DAY ' + dayN + ' OF 14'}</b><small>{start && end ? md(start) + ' – ' + md(end) : ''} · 35 picks a day · prove it</small></div>
      <div className="comp-bar"><span style={{ width: (100 * dayN / 14) + '%' }} /></div>
    </div>
    <div className="comp-targets">{TIERS.map(([t, name, amt]) => <div key={t} className={'comp-t ' + t}><small>{name}</small><b>{amt}</b><span>{t === 'lock' ? 5 : 15} a day</span><em>pass {T[t]?.pass ?? '—'}% · A+ {T[t]?.aplus ?? '—'}%{t !== 'coin' ? '+' : ''}</em></div>)}</div>
    <div className="comp-list">{rows.map((r, i) => <div key={r.a} className={'comp-row' + (r.ladder === 'demoted' ? ' demoted' : '')}>
      <div className="comp-who"><span className="comp-rank">{i + 1}</span><img src={'art/mafia-' + art[r.a] + '.webp'} alt="" /><div><b>{SHORT[r.a] || r.a}</b><strong className={r.net > 0 ? 'green' : r.net < 0 ? 'red' : ''}>{usd(r.net)}</strong>{r.ladder === 'demoted' ? <small className="red">⚠️ locks worse than coin flips: DEMOTED</small> : r.ladder === 'wobbly' ? <small>⚠️ high confidence worse than coin flips</small> : null}</div></div>
      <div className="comp-cells">{TIERS.map(([t, name]) => { const c = r.c[t], p = pct(c), g = grade(t, p); return <div key={t} className={'comp-cell hm-click ' + g} role="button" onClick={() => setOpen({ a: r.a, t })}>
        <small>{t === 'lock' ? '🔒 LOCKS' : t === 'high' ? 'HIGH' : 'FLIPS'}</small>
        <b>{c.w}–{c.l}{c.p ? '–' + c.p : ''}</b>
        <strong>{p == null ? '—' : p.toFixed(1) + '%'}</strong>
        <em className={c.net > 0 ? 'green' : c.net < 0 ? 'red' : ''}>{c.w + c.l + c.p ? usd(Number(c.net)) : ''}{c.pending ? ' · ' + c.pending + ' live' : ''}</em>
      </div> })}</div>
    </div>)}</div>
    {open && <div className="gm-sheet-wrap" onClick={() => setOpen(null)}><div className="gm-sheet" onClick={e => e.stopPropagation()}>
      <div className="gm-sheet-head"><img src={'art/mafia-' + art[open.a] + '.webp'} alt="" /><div><b>{SHORT[open.a] || open.a}</b><small>{(TIERS.find(x => x[0] === open.t) || [])[1]} · {(TIERS.find(x => x[0] === open.t) || [])[2]} a pick · The Competition</small></div><button onClick={() => setOpen(null)} aria-label="Close">✕</button></div>
      {list == null ? <p className="muted">Pulling the picks…</p> : !list.length ? <p className="muted">No picks in this tier yet.</p> :
        (() => { const days = [...new Set(list.map(p => p.date))].sort(); const k = Math.min(di, days.length - 1), d = days[k]; const ps = list.filter(p => p.date === d); const w = ps.filter(p => p.result === 'W').length, l = ps.filter(p => p.result === 'L').length, n = ps.reduce((s, p) => s + (Number(p.net) || 0), 0);
          const go = (x: number) => setDi(Math.max(0, Math.min(days.length - 1, x)));
          return <div className="comp-day" onTouchStart={e => setTx(e.touches[0].clientX)} onTouchEnd={e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; setTx(null); if (dx < -40) go(k + 1); else if (dx > 40) go(k - 1) }}>
            <div className="comp-day-head"><button className="comp-nav" disabled={k === 0} onClick={() => go(k - 1)} aria-label="Previous day">‹</button><b>{new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })}</b><span>{w}–{l}{ps.length - w - l ? ' · ' + (ps.length - w - l) + ' pending' : ''}</span><em className={n > 0 ? 'green' : n < 0 ? 'red' : ''}>{w + l ? usd(n) : ''}</em><button className="comp-nav" disabled={k === days.length - 1} onClick={() => go(k + 1)} aria-label="Next day">›</button></div>
            <div className="comp-dots">{days.map((x, i) => <i key={x} className={i === k ? 'on' : ''} onClick={() => go(i)} />)}</div>
            {ps.map((p: any) => <div key={p.id} className={'gm-sheet-row ' + (p.result === 'W' ? 'win' : p.result === 'L' ? 'lose' : '')}><span className="gm-mark">{p.result === 'W' ? '✓' : p.result === 'L' ? '✕' : /push/i.test(p.result) ? '∞' : '•'}</span><div className="gm-sheet-pick"><b><span className="sl-sport">{p.sport}</span> <RT t={p.pick} s={p.sport} d={p.date} /></b> <small>{p.odds > 0 ? '+' + p.odds : p.odds}</small><small className="gm-sheet-game"><RT t={p.matchup} s={p.sport} d={p.date} /></small></div><em className={'comp-net ' + (Number(p.net) > 0 ? 'green' : Number(p.net) < 0 ? 'red' : '')}>{p.result ? usd(Number(p.net) || 0) : ''}</em></div>)}
          </div> })()}
    </div></div>}
    <p className="muted comp-note">Gold = A+ · Green = passing · Yellow = beating the juice (52.4%) but under the bar · Red = losing money. Each tier has to beat the one below it: locks worse than coin flips = demoted. Two weeks is about 70 locks each, enough to catch who's broken, not enough to crown who's great.</p>
  </div>;
}
