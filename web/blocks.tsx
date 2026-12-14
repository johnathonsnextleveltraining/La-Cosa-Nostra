// Boss 12/14 2:23 PM: the shape-block board. Every graded pick is one block.
//  Shape = tier: Locks = hexagon, High = rectangle, Coin flips = circle.
//  Color = sport: CBB gold, NBA blue, NFL green, CFB turquoise.
//  Wins sit RIGHT of the record/money, solid. Losses sit LEFT, hollow and dull.
//  Won by 10+ = FLUORESCENT (bright fill + light edge, NO glow — Boss hates glows).
//  Lost by 10+ = shaded GRAY (sport-color outline stays).
//  Margins come from lcn.comp_blocks (final scores in lcn.ats_games). Cutoff was 5, Boss moved it to 10.
import { useEffect, useState } from 'react';
import { api } from './adapter.ts';

export const BLK_TIERS = [['lock', '🔒 Locks'], ['high', 'High'], ['coin', 'Coin flips']] as const;
const COL: Record<string, { base: string; neon: string; hi: string }> = {
  n: { base: '#2563a8', neon: '#29b6ff', hi: '#c9f0ff' },
  f: { base: '#2b7a3f', neon: '#39ff14', hi: '#d8ffcc' },
  c: { base: '#a8841f', neon: '#ffd60a', hi: '#fff4b8' },
  t: { base: '#1f8a80', neon: '#00ffd5', hi: '#c8fff5' },
};
const GRAY = '#6b7178';
const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString();

type Tok = { s: string; big: boolean };
const parse = (s: string): Tok[] => { const o: Tok[] = []; for (const c of s || '') { if (c === '!' || c === '~') { if (o.length) o[o.length - 1].big = true } else o.push({ s: c, big: false }) } return o };

export function Blk({ t, s, win, big }: { t: string; s: string; win: boolean; big: boolean }) {
  const c = COL[s] || COL.c;
  const p: any = !win ? { fill: big ? GRAY : 'none', stroke: c.base, strokeOpacity: 0.6, strokeWidth: 1.1 }
    : big ? { fill: c.neon, stroke: c.hi, strokeWidth: 1.1 } : { fill: c.base };
  if (t === 'high') return <svg width="15" height="9" viewBox="0 0 15 9"><rect x="0.6" y="0.6" width="13.8" height="7.8" rx="1" {...p} /></svg>;
  if (t === 'coin') return <svg width="11" height="11" viewBox="0 0 11 11"><circle cx="5.5" cy="5.5" r="4.9" {...p} /></svg>;
  return <svg width="11" height="11" viewBox="0 0 11 11"><polygon points="2.9,0.7 8.1,0.7 10.6,5.5 8.1,10.3 2.9,10.3 0.4,5.5" {...p} /></svg>;
}

export function BlkLegend() {
  return <div className="blk-leg">
    {[['c', 'CBB'], ['n', 'NBA'], ['f', 'NFL'], ['t', 'CFB']].map(([k, n]) => <i key={k}><Blk t="coin" s={k} win={false} big /><Blk t="coin" s={k} win={false} big={false} /><Blk t="coin" s={k} win big={false} /><Blk t="coin" s={k} win big /> {n}</i>)}
    <span>gray = lost by 10+ · hollow = loss · solid = win · fluorescent = won by 10+</span>
    <i><Blk t="lock" s="c" win big={false} /> lock</i><i><Blk t="high" s="c" win big={false} /> high</i><i><Blk t="coin" s="c" win big={false} /> coin</i>
  </div>;
}

// One analyst's three tier rows. `cells` = rows from lcn.comp_blocks for that analyst.
export function BlkRows({ cells }: { cells: any[] }) {
  return <div className="blk-rows">{BLK_TIERS.map(([t, name]) => {
    const c = cells.find(x => x.tier === t) || { w: 0, l: 0, net: 0, ws: '', ls: '' };
    const n = Number(c.net || 0);
    return <div key={t} className="blk-row">
      <div className="blk-l">{parse(c.ls).map((x, i) => <Blk key={i} t={t} s={x.s} win={false} big={x.big} />)}</div>
      <div className="blk-c">{name}<b>{c.w}–{c.l}</b><span className={n > 0 ? 'green' : n < 0 ? 'red' : ''}>{c.w + c.l ? usd(n) : '$0'}</span></div>
      <div className="blk-w">{parse(c.ws).map((x, i) => <Blk key={i} t={t} s={x.s} win big={x.big} />)}</div>
    </div>;
  })}</div>;
}

export function useBlocks(from?: string, to?: string, revision?: number) {
  const [rows, setRows] = useState<any[] | null>(null);
  useEffect(() => { if (!from || !to) return; let live = true; api('comp_blocks', { from, to, cut: 10 }).then(r => { if (live) setRows(r?.rows || []) }).catch(() => live && setRows([])); return () => { live = false } }, [from, to, revision]);
  return rows;
}

// Full board for a past competition (used by the reigning-champ popup).
export function BlkBoard({ from, to, pics, picV }: { from: string; to: string; pics: Record<string, string>; picV: string }) {
  const rows = useBlocks(from, to);
  if (rows == null) return <p className="muted">Pulling every pick…</p>;
  const who = [...new Set(rows.map(r => r.analyst))].map(a => {
    const cells = rows.filter(r => r.analyst === a);
    return { a, cells, net: cells.reduce((s, c) => s + Number(c.net || 0), 0) };
  }).sort((x, y) => y.net - x.net);
  return <div className="blk-board">
    <BlkLegend />
    {who.map((r, i) => <div key={r.a} className="blk-card">
      <div className="blk-head"><span className="blk-rank">{i + 1}</span>{pics[r.a] ? <img src={'art/comp-' + pics[r.a] + '.webp?v=' + picV} alt="" /> : null}<b>{r.a}{i === 0 ? ' 👑' : ''}</b><strong className={r.net > 0 ? 'green' : 'red'}>{usd(r.net)}</strong></div>
      <BlkRows cells={r.cells} />
    </div>)}
  </div>;
}
