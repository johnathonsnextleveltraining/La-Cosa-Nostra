// Boss 12/29 6:04 AM: Competition #3 = 3 Locks $400, 4 High $300, 6 Low $200 (purple chips), 7 Coin Flips $100. Tiers, dates and champs come from settings rules:competition3_20261229.
// Boss 12/14 11:41 AM: Competition #2 (12/14-12/27). 20 picks a day: 5 Locks $300, 8 High Confidence $200, 7 Coin Flips $100.
// Records start clean on Day 1 (12/14). Scored STRICTLY on money. County Blues art from Nino: banner = cafeteria craps,
// solo shots next to every name, Tommy Sharp (Competition #1 winner) is the reigning champ next to the title.
import { Mg, MgN } from './margin.tsx';
import { useEffect, useState } from 'react';
import { BlkRows, BlkBoard, BlkLegend, useBlocks } from './blocks.tsx';
import { api } from './adapter.ts';
import { compCrew as crew } from '../src/lib/engine.ts';
import { R as RT } from './ranks.tsx';
import { BADGE_INFO } from './badges.ts';

const TIERS = [['lock', 'LOCKS', '$400', 3], ['high', 'HIGH CONFIDENCE', '$300', 4], ['low', 'LOW CONFIDENCE', '$200', 6], ['coin', 'COIN FLIPS', '$100', 7]] as const;
// Reigning champ first, then the ones before him. Tap a champ = every pick from the competition he won.
const CHAMPS = [
  { n: 2, who: 'Nino Brown', from: '2026-12-14', to: '2026-12-27', img: 'comp-nino', tag: '👑 REIGNING CHAMP', line: 'Won Competition #2. Up $4,768 while everybody else was losing their shirt.', alt: 'Nino Brown in the county blues' },
  { n: 1, who: 'Tommy Sharp', from: '2026-12-02', to: '2026-12-13', img: 'comp-champ', tag: '🏆 CHAMP OF #1', line: "Won Competition #1. Walked out the county with everybody's money.", alt: 'Tommy Sharp walking out of County Jail with the money' },
];
const SHORT: Record<string, string> = { 'Hova Da God': 'Hova Da God', 'Nino Brown': 'Nino Brown', "G' Money": 'G’ Money', 'Tommy Sharp': 'Tommy Sharp', 'Uncle Paulie': 'Uncle Paulie', 'Big Tony': 'Big Tony' };
const PIC: Record<string, string> = { 'Hova Da God': 'hova', 'Nino Brown': 'nino', "G' Money": 'g', 'Tommy Sharp': 'sharps', 'Uncle Paulie': 'paulie', 'Big Tony': 'tony' };
const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString();
const md = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const V = '20261229a';

export default function Competition({ revision }: { revision?: number }) {
  const [res, setRes] = useState<any>(null), [err, setErr] = useState('');
  const [open, setOpen] = useState<{ a: string; t: string } | null>(null), [list, setList] = useState<any[] | null>(null);
  const [di, setDi] = useState(0), [tx, setTx] = useState<number | null>(null);
  const [hist, setHist] = useState(0); const past = CHAMPS.find(c => c.n === hist);
  useEffect(() => { if (!open || !res) return; let live = true; setList(null); fetch('/api/comp-picks?' + new URLSearchParams({ who: open.a, tier: open.t, start: res.rules?.start || '', end: res.rules?.end || '' }), { cache: 'no-store' }).then(r => r.json()).then(v => { if (!live) return; const a = Array.isArray(v) ? v : []; setList(a); setDi(Math.max(0, new Set(a.map((p: any) => p.date)).size - 1)) }).catch(() => live && setList([])); return () => { live = false } }, [open, res]);
  useEffect(() => { let live = true; api('competition').then(r => { if (live) setRes(r) }).catch(e => setErr(String(e.message || e))); return () => { live = false } }, [revision]);
  const blkRows = useBlocks(res?.rules?.start, res?.rules?.end, revision);
  if (err) return <div className="alert error">{err}</div>;
  if (!res) return <p className="muted">Loading the scoreboard…</p>;
  const R = res.rules || {};
  const start = R.start, end = R.end, today = res.today;
  const total = start && end ? Math.round((Date.parse(end) - Date.parse(start)) / 864e5) + 1 : 15;
  const dayN = today < start ? 0 : Math.min(total, Math.round((Date.parse(today) - Date.parse(start)) / 864e5) + 1);
  const champ = R.champion || 'Nino Brown';
  const cell = (a: string, t: string) => (res.rows || []).find((r: any) => r.analyst === a && r.tier === t) || { w: 0, l: 0, p: 0, pending: 0, net: 0, risk: 0 };
  const daily = (a: string) => (res.daily || []).filter((x: any) => x.analyst === a).sort((x: any, y: any) => x.d < y.d ? -1 : 1);
  const rows = crew.map(a => {
    const c = Object.fromEntries(TIERS.map(([t]) => [t, cell(a, t)])) as any;
    const net = TIERS.reduce((s, [t]) => s + Number(c[t].net || 0), 0);
    const w = TIERS.reduce((s, [t]) => s + c[t].w, 0), l = TIERS.reduce((s, [t]) => s + c[t].l, 0), pend = TIERS.reduce((s, [t]) => s + c[t].pending, 0);
    return { a, c, net, w, l, pend, days: daily(a).filter((d: any) => Number(d.net) !== 0) };
  }).sort((x, y) => y.net - x.net || y.w - x.w);
  const lead = rows[0]?.net || 0;
  const blk = blkRows || [];
  return <div className="comp comp2">
    <div className="comp2-top">
      <div className="comp3-champs">{CHAMPS.map((c, i) => <button type="button" key={c.n} className={'comp3-champ' + (i === 0 ? ' now' : '')} aria-label={'See how Competition #' + c.n + ' went down'} onClick={() => setHist(c.n)}>
        <img src={'art/' + c.img + '.webp?v=' + V} alt={c.alt} />
        <span><small>{c.tag}</small><b>{SHORT[c.who] || c.who}</b><em>{c.line}</em><i>Every pick from #{c.n} ›</i></span>
      </button>)}</div>
      <div className="comp2-day">
        <b>{dayN === 0 ? 'STARTS ' + (start ? md(start).toUpperCase() : 'TOMORROW') : 'DAY ' + dayN + ' OF ' + total}</b>
        <small>Competition #3 · {start && end ? md(start) + ' – ' + md(end) : ''}</small>
        <div className="comp-bar"><span style={{ width: (100 * dayN / total) + '%' }} /></div>
      </div>
    </div>
    <div className="comp-targets">{TIERS.map(([t, name, amt, n]) => <div key={t} className={'comp-t ' + t}><small>{name}</small><b>{amt}</b><span>{n} a day</span></div>)}</div>
    <div className="comp-list">{rows.map((r, i) => {
      const max = Math.max(1, ...r.days.map((d: any) => Math.abs(Number(d.net))));
      return <div key={r.a} className={'comp-row comp2-row' + (i === 0 && r.net > 0 ? ' leader' : '')}>
        <div className="comp2-head">
        <div className="comp2-pic"><span className="comp-rank">{i + 1}</span><img src={'art/comp-' + PIC[r.a] + '.webp?v=' + V} alt={SHORT[r.a] || r.a} /></div>
        <div className="comp2-side">
        <div className="comp2-who">
          <div className="comp2-name">
            <b>{SHORT[r.a] || r.a}{r.a === champ ? <span className="comp2-crown" title="Reigning champ">👑</span> : null}</b>
            <small>{r.w}–{r.l}{r.pend ? ' · ' + r.pend + ' live' : ''}{i > 0 && lead !== r.net ? ' · ' + usd(r.net - lead).replace('−', '') + ' back' : ''}</small>
          </div>
          <strong className={'comp2-money ' + (r.net > 0 ? 'green' : r.net < 0 ? 'red' : '')}>{usd(r.net)}</strong>
        </div>
        {r.days.length > 0 && <div className="comp2-days">{r.days.map((d: any) => <i key={d.d} title={md(d.d) + ' ' + usd(Number(d.net))} className={Number(d.net) >= 0 ? 'up' : 'down'} style={{ height: Math.max(3, 24 * Math.abs(Number(d.net)) / max) + 'px' }} />)}</div>}
        <div className="comp-cells">{TIERS.map(([t]) => { const c = r.c[t]; return <div key={t} className={'comp-cell hm-click k-' + t + ' ' + (Number(c.net) > 0 ? 'pass' : Number(c.net) < 0 ? 'fail' : '')} role="button" onClick={() => setOpen({ a: r.a, t })}>
          <small>{t === 'lock' ? '🔒 LOCKS' : t === 'high' ? 'HIGH' : t === 'low' ? 'LOW' : 'FLIPS'}</small>
          <strong className={Number(c.net) > 0 ? 'green' : Number(c.net) < 0 ? 'red' : ''}>{c.w + c.l + c.p ? usd(Number(c.net)) : '$0'}</strong>
          <em>{c.w}–{c.l}{c.p ? '–' + c.p : ''}{c.pending ? ' · ' + c.pending + ' live' : ''}</em>
        </div> })}</div>
        </div></div>
        <BlkRows cells={blk.filter((x: any) => x.analyst === r.a)} />
      </div> })}</div>
    {blkRows && blkRows.length > 0 && <BlkLegend />}
    {past && <div className="gm-sheet-wrap" onClick={() => setHist(0)}><div className="gm-sheet blk-sheet" onClick={e => e.stopPropagation()}>
      <div className="gm-sheet-head"><img src={'art/' + past.img + '.webp?v=' + V} alt="" /><div><b>Competition #{past.n}</b><small>{md(past.from)} – {md(past.to)} · {SHORT[past.who] || past.who} took it · every graded pick</small></div><button onClick={() => setHist(0)} aria-label="Close">✕</button></div>
      <BlkBoard from={past.from} to={past.to} pics={PIC} picV={V} />
    </div></div>}
    {open && <div className="gm-sheet-wrap" onClick={() => setOpen(null)}><div className="gm-sheet" onClick={e => e.stopPropagation()}>
      <div className="gm-sheet-head"><img src={'art/comp-' + PIC[open.a] + '.webp?v=' + V} alt="" /><div><b>{SHORT[open.a] || open.a}</b><small>{(TIERS.find(x => x[0] === open.t) || [])[1]} · {(TIERS.find(x => x[0] === open.t) || [])[2]} a pick · Competition #3</small></div><button onClick={() => setOpen(null)} aria-label="Close">✕</button></div>
      {list == null ? <p className="muted">Pulling the picks…</p> : !list.length ? <p className="muted">No picks in this tier yet.</p> :
        (() => { const days = [...new Set(list.map(p => p.date))].sort(); const k = Math.min(di, days.length - 1), d = days[k]; const ps = list.filter(p => p.date === d); const w = ps.filter(p => p.result === 'W').length, l = ps.filter(p => p.result === 'L').length, n = ps.reduce((s, p) => s + (Number(p.net) || 0), 0);
          const go = (x: number) => setDi(Math.max(0, Math.min(days.length - 1, x)));
          return <div className="comp-day" onTouchStart={e => setTx(e.touches[0].clientX)} onTouchEnd={e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; setTx(null); if (dx < -40) go(k + 1); else if (dx > 40) go(k - 1) }}>
            <div className="comp-day-head"><button className="comp-nav" disabled={k === 0} onClick={() => go(k - 1)} aria-label="Previous day">‹</button><b>{new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })}</b><span>{w}–{l}{ps.length - w - l ? ' · ' + (ps.length - w - l) + ' on deck' : ''}</span><em className={n > 0 ? 'green' : n < 0 ? 'red' : ''}>{w + l ? usd(n) : ''}</em><button className="comp-nav" disabled={k === days.length - 1} onClick={() => go(k + 1)} aria-label="Next day">›</button></div>
            <div className="comp-dots">{days.map((x, i) => <i key={x} className={i === k ? 'on' : ''} onClick={() => go(i)} />)}</div>
            {ps.map((p: any) => <div key={p.id} className={'gm-sheet-row ' + (p.result === 'W' ? 'win' : p.result === 'L' ? 'lose' : '')}><span className="mg-col"><span className="gm-mark">{p.result === 'W' ? '✓' : p.result === 'L' ? '✕' : /push/i.test(p.result) ? '∞' : '•'}</span><Mg pick={p.pick} market={p.market} sport={p.sport} matchup={p.matchup} date={p.date} result={p.result} /></span><div className="gm-sheet-pick"><b><span className="sl-sport">{p.sport}</span> <RT t={p.pick} s={p.sport} d={p.date} /></b> <small>{p.odds > 0 ? '+' + p.odds : p.odds}</small><small className="gm-sheet-game"><RT t={p.matchup} s={p.sport} d={p.date} /></small></div><em className={'comp-net ' + (Number(p.net) > 0 ? 'green' : Number(p.net) < 0 ? 'red' : '')}>{p.result ? usd(Number(p.net) || 0) : ''}</em></div>)}
          </div> })()}
    </div></div>}
  </div>;
}

// Boss 12/14 12:00 PM: the badges that still have to prove themselves, in a line next to THE COMPETITION title.
// Tap the line = the Badge Competition (fresh from 12/14, money only). Tap a badge = its games, with the won/lost-by margin.
const BADGE_KINDS = ['steak', 'hog', 'cop', 'zebra', 'wlion'] as const; // Boss 1/1: Trap and Elephant killed // Boss 12/14 12:40: 7th = the elephant
const BADGE_FROM = '2026-12-14';
const FADE_K = ['zebra', 'cop', 'rabbit', 'ninojail', 'tonyjail', 'pbad'];
function BIcon({ k, size = 28 }: { k: string; size?: number }) {
  const b: any = (BADGE_INFO as any)[k] || {};
  return b.img ? <img className="bc-ic" src={b.img} alt={b.name} title={b.name} style={{ width: size, height: size }} /> : <span className="bc-ic bc-emoji" role="img" aria-label={b.name} title={b.name} style={{ fontSize: size * 0.8 }}>{b.emoji}</span>;
}
const BNAME: Record<string, string> = { steak: 'Tiger', hog: 'Pumba', trap: 'Trap', cop: 'Police car', zebra: 'Zebra', wlion: 'White lion', eleph: 'Elephant' };
export function BadgeRow() {
  const [open, setOpen] = useState(false), [marks, setMarks] = useState<any[] | null>(null), [pick, setPick] = useState<string | null>(null);
  useEffect(() => { if (!open || marks) return; fetch('/api/badges-all', { cache: 'no-store' }).then(r => r.json()).then(v => setMarks(v?.marks || [])).catch(() => setMarks([])) }, [open]);
  const rows = (marks || []).filter((m: any) => (BADGE_KINDS as readonly string[]).includes(m.k) && m.date >= BADGE_FROM);
  const seen = new Set<string>(); const uniq = rows.filter((m: any) => { const id = m.k + '|' + m.date + '|' + m.sport + '|' + String(m.name || '').toLowerCase().replace(/[^a-z0-9]/g, ''); /* G audit 12/14: normalized so 'St. Mary's' / 'St Marys' don't count twice */ if (seen.has(id)) return false; seen.add(id); return true });
  const board = BADGE_KINDS.map(k => { const g = uniq.filter((m: any) => m.k === k); const t = { k, w: 0, l: 0, p: 0, pend: 0, net: 0, games: g }; for (const m of g) { if (m.result === 'W') t.w++; else if (m.result === 'L') t.l++; else if (m.result === 'Push') t.p++; else t.pend++; t.net += m.result ? Number(m.net) || 0 : 0 } return t }).sort((a, b) => b.net - a.net || b.w - a.w);
  const sel = board.find(b => b.k === pick);
  return <>
    <button className="bc-row" onClick={() => { setOpen(true); setPick(null) }} aria-label="Open the Badge Competition">
      <small>PROVE IT</small><span>{BADGE_KINDS.map(k => <BIcon key={k} k={k} size={30} />)}</span>
    </button>
    {open && <div className="gm-sheet-wrap" onClick={() => setOpen(false)}><div className="gm-sheet bc-sheet" onClick={e => e.stopPropagation()}>
      <div className="gm-sheet-head">{sel ? <BIcon k={sel.k} size={40} /> : <span className="bc-head-ic">🏁</span>}<div><b>{sel ? BNAME[sel.k] : 'The Badge Competition'}</b><small>{sel ? (sel.w + '–' + sel.l + (sel.p ? '–' + sel.p : '') + ' · ' + usd(sel.net) + ' · $200 a game') : 'Fresh from Dec 14 · money only · $200 a game'}</small></div>{sel ? <button onClick={() => setPick(null)} aria-label="Back">‹</button> : null}<button onClick={() => setOpen(false)} aria-label="Close">✕</button></div>
      {marks == null ? <p className="muted">Pulling the badges…</p> : !sel ? <div className="bc-board">{board.map((b, i) => <button key={b.k} className={'bc-line ' + (b.net > 0 ? 'up' : b.net < 0 ? 'down' : '')} onClick={() => setPick(b.k)}>
          <span className="comp-rank">{i + 1}</span><BIcon k={b.k} size={36} /><span className="bc-nm"><b>{BNAME[b.k]}</b><small>{b.w}–{b.l}{b.p ? '–' + b.p : ''}{b.pend ? ' · ' + b.pend + ' on deck' : ''}</small></span><strong className={b.net > 0 ? 'green' : b.net < 0 ? 'red' : ''}>{usd(b.net)}</strong></button>)}</div>
        : !sel.games.length ? <p className="muted">No {BNAME[sel.k]} games yet.</p> : <div>{[...sel.games].sort((a: any, b: any) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0).map((m: any, i: number) => <div key={i} className={'gm-sheet-row ' + (m.result === 'W' ? 'win' : m.result === 'L' ? 'lose' : '')}>
          <span className="mg-col"><span className="gm-mark">{m.result === 'W' ? '✓' : m.result === 'L' ? '✕' : m.result === 'Push' ? '∞' : '•'}</span><MgN m={m.mg} result={m.result} /></span>
          <div className="gm-sheet-pick"><b><span className="sl-sport">{m.sport}</span> {FADE_K.includes(m.k) ? 'Fade ' + m.name : m.name}</b><small className="gm-sheet-game">{md(m.date)}</small></div>
          <em className={'comp-net ' + (Number(m.net) > 0 ? 'green' : Number(m.net) < 0 ? 'red' : '')}>{m.result ? usd(Number(m.net) || 0) : 'On deck'}</em></div>)}</div>}
    </div></div>}
  </>;
}
