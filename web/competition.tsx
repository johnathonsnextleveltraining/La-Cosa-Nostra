// Boss 12/14 11:41 AM: Competition #2 (12/14-12/28). 20 picks a day: 5 Locks $300, 8 High Confidence $200, 7 Coin Flips $100.
// Records start clean on Day 1 (12/14). Scored STRICTLY on money. County Blues art from Nino: banner = cafeteria craps,
// solo shots next to every name, Tommy Sharp (Competition #1 winner) is the reigning champ next to the title.
import { useEffect, useState } from 'react';
import { api } from './adapter.ts';
import { compCrew as crew } from '../src/lib/engine.ts';
import { R as RT } from './ranks.tsx';

const TIERS = [['lock', 'LOCKS', '$300', 5], ['high', 'HIGH CONFIDENCE', '$200', 8], ['coin', 'COIN FLIPS', '$100', 7]] as const;
const SHORT: Record<string, string> = { 'Hova Da God': 'Hova Da God', 'Nino Brown': 'Nino Brown', "G' Money": 'G’ Money', 'Tommy Sharp': 'Tommy Sharp', 'Uncle Paulie': 'Uncle Paulie', 'Big Tony': 'Big Tony' };
const PIC: Record<string, string> = { 'Hova Da God': 'hova', 'Nino Brown': 'nino', "G' Money": 'g', 'Tommy Sharp': 'sharps', 'Uncle Paulie': 'paulie', 'Big Tony': 'tony' };
const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString();
const md = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const V = '20261214c';

export default function Competition({ revision }: { revision?: number }) {
  const [res, setRes] = useState<any>(null), [err, setErr] = useState('');
  const [open, setOpen] = useState<{ a: string; t: string } | null>(null), [list, setList] = useState<any[] | null>(null);
  const [di, setDi] = useState(0), [tx, setTx] = useState<number | null>(null);
  useEffect(() => { if (!open || !res) return; let live = true; setList(null); fetch('/api/comp-picks?' + new URLSearchParams({ who: open.a, tier: open.t, start: res.rules?.start || '', end: res.rules?.end || '' }), { cache: 'no-store' }).then(r => r.json()).then(v => { if (!live) return; const a = Array.isArray(v) ? v : []; setList(a); setDi(Math.max(0, new Set(a.map((p: any) => p.date)).size - 1)) }).catch(() => live && setList([])); return () => { live = false } }, [open, res]);
  useEffect(() => { let live = true; api('competition').then(r => { if (live) setRes(r) }).catch(e => setErr(String(e.message || e))); return () => { live = false } }, [revision]);
  if (err) return <div className="alert error">{err}</div>;
  if (!res) return <p className="muted">Loading the scoreboard…</p>;
  const R = res.rules || {};
  const start = R.start, end = R.end, today = res.today;
  const total = start && end ? Math.round((Date.parse(end) - Date.parse(start)) / 864e5) + 1 : 15;
  const dayN = today < start ? 0 : Math.min(total, Math.round((Date.parse(today) - Date.parse(start)) / 864e5) + 1);
  const champ = R.champion || 'Tommy Sharp';
  const cell = (a: string, t: string) => (res.rows || []).find((r: any) => r.analyst === a && r.tier === t) || { w: 0, l: 0, p: 0, pending: 0, net: 0, risk: 0 };
  const daily = (a: string) => (res.daily || []).filter((x: any) => x.analyst === a).sort((x: any, y: any) => x.d < y.d ? -1 : 1);
  const rows = crew.map(a => {
    const c = Object.fromEntries(TIERS.map(([t]) => [t, cell(a, t)])) as any;
    const net = TIERS.reduce((s, [t]) => s + Number(c[t].net || 0), 0);
    const w = TIERS.reduce((s, [t]) => s + c[t].w, 0), l = TIERS.reduce((s, [t]) => s + c[t].l, 0), pend = TIERS.reduce((s, [t]) => s + c[t].pending, 0);
    return { a, c, net, w, l, pend, days: daily(a) };
  }).sort((x, y) => y.net - x.net || y.w - x.w);
  const lead = rows[0]?.net || 0;
  return <div className="comp comp2">
    <div className="comp2-top">
      <div className="comp2-champ">
        <img src={'art/comp-champ.webp?v=' + V} alt={champ + ', the reigning champ'} />
        <div><small>👑 REIGNING CHAMP</small><b>{SHORT[champ] || champ}</b><em>Won Competition #1</em></div>
      </div>
      <div className="comp2-day">
        <b>{dayN === 0 ? 'STARTS ' + (start ? md(start).toUpperCase() : 'TOMORROW') : 'DAY ' + dayN + ' OF ' + total}</b>
        <small>Competition #2 · {start && end ? md(start) + ' – ' + md(end) : ''}</small>
        <div className="comp-bar"><span style={{ width: (100 * dayN / total) + '%' }} /></div>
      </div>
    </div>
    <div className="comp-targets">{TIERS.map(([t, name, amt, n]) => <div key={t} className={'comp-t ' + t}><small>{name}</small><b>{amt}</b><span>{n} a day</span></div>)}</div>
    <p className="comp2-rule">20 picks a day. <b>Only the money counts.</b></p>
    <div className="comp-list">{rows.map((r, i) => {
      const max = Math.max(1, ...r.days.map((d: any) => Math.abs(Number(d.net))));
      return <div key={r.a} className={'comp-row comp2-row' + (i === 0 && r.net > 0 ? ' leader' : '')}>
        <div className="comp2-who">
          <span className="comp-rank">{i + 1}</span>
          <img src={'art/comp-' + PIC[r.a] + '.webp?v=' + V} alt={SHORT[r.a] || r.a} />
          <div className="comp2-name">
            <b>{SHORT[r.a] || r.a}{r.a === champ ? <span className="comp2-crown" title="Reigning champ">👑</span> : null}</b>
            <small>{r.w}–{r.l}{r.pend ? ' · ' + r.pend + ' live' : ''}{i > 0 && lead !== r.net ? ' · ' + usd(r.net - lead).replace('−', '') + ' back' : ''}</small>
          </div>
          <strong className={'comp2-money ' + (r.net > 0 ? 'green' : r.net < 0 ? 'red' : '')}>{usd(r.net)}</strong>
        </div>
        {r.days.length > 0 && <div className="comp2-days">{r.days.map((d: any) => <i key={d.d} title={md(d.d) + ' ' + usd(Number(d.net))} className={Number(d.net) >= 0 ? 'up' : 'down'} style={{ height: Math.max(3, 24 * Math.abs(Number(d.net)) / max) + 'px' }} />)}</div>}
        <div className="comp-cells">{TIERS.map(([t]) => { const c = r.c[t]; return <div key={t} className={'comp-cell hm-click ' + (Number(c.net) > 0 ? 'pass' : Number(c.net) < 0 ? 'fail' : '')} role="button" onClick={() => setOpen({ a: r.a, t })}>
          <small>{t === 'lock' ? '🔒 LOCKS' : t === 'high' ? 'HIGH' : 'FLIPS'}</small>
          <strong className={Number(c.net) > 0 ? 'green' : Number(c.net) < 0 ? 'red' : ''}>{c.w + c.l + c.p ? usd(Number(c.net)) : '$0'}</strong>
          <em>{c.w}–{c.l}{c.p ? '–' + c.p : ''}{c.pending ? ' · ' + c.pending + ' live' : ''}</em>
        </div> })}</div>
      </div> })}</div>
    {open && <div className="gm-sheet-wrap" onClick={() => setOpen(null)}><div className="gm-sheet" onClick={e => e.stopPropagation()}>
      <div className="gm-sheet-head"><img src={'art/comp-' + PIC[open.a] + '.webp?v=' + V} alt="" /><div><b>{SHORT[open.a] || open.a}</b><small>{(TIERS.find(x => x[0] === open.t) || [])[1]} · {(TIERS.find(x => x[0] === open.t) || [])[2]} a pick · Competition #2</small></div><button onClick={() => setOpen(null)} aria-label="Close">✕</button></div>
      {list == null ? <p className="muted">Pulling the picks…</p> : !list.length ? <p className="muted">No picks in this tier yet.</p> :
        (() => { const days = [...new Set(list.map(p => p.date))].sort(); const k = Math.min(di, days.length - 1), d = days[k]; const ps = list.filter(p => p.date === d); const w = ps.filter(p => p.result === 'W').length, l = ps.filter(p => p.result === 'L').length, n = ps.reduce((s, p) => s + (Number(p.net) || 0), 0);
          const go = (x: number) => setDi(Math.max(0, Math.min(days.length - 1, x)));
          return <div className="comp-day" onTouchStart={e => setTx(e.touches[0].clientX)} onTouchEnd={e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; setTx(null); if (dx < -40) go(k + 1); else if (dx > 40) go(k - 1) }}>
            <div className="comp-day-head"><button className="comp-nav" disabled={k === 0} onClick={() => go(k - 1)} aria-label="Previous day">‹</button><b>{new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })}</b><span>{w}–{l}{ps.length - w - l ? ' · ' + (ps.length - w - l) + ' on deck' : ''}</span><em className={n > 0 ? 'green' : n < 0 ? 'red' : ''}>{w + l ? usd(n) : ''}</em><button className="comp-nav" disabled={k === days.length - 1} onClick={() => go(k + 1)} aria-label="Next day">›</button></div>
            <div className="comp-dots">{days.map((x, i) => <i key={x} className={i === k ? 'on' : ''} onClick={() => go(i)} />)}</div>
            {ps.map((p: any) => <div key={p.id} className={'gm-sheet-row ' + (p.result === 'W' ? 'win' : p.result === 'L' ? 'lose' : '')}><span className="gm-mark">{p.result === 'W' ? '✓' : p.result === 'L' ? '✕' : /push/i.test(p.result) ? '∞' : '•'}</span><div className="gm-sheet-pick"><b><span className="sl-sport">{p.sport}</span> <RT t={p.pick} s={p.sport} d={p.date} /></b> <small>{p.odds > 0 ? '+' + p.odds : p.odds}</small><small className="gm-sheet-game"><RT t={p.matchup} s={p.sport} d={p.date} /></small></div><em className={'comp-net ' + (Number(p.net) > 0 ? 'green' : Number(p.net) < 0 ? 'red' : '')}>{p.result ? usd(Number(p.net) || 0) : ''}</em></div>)}
          </div> })()}
    </div></div>}
  </div>;
}
