// Boss 12/14 2:23 PM: the shape-block board. Every graded pick is one block.
//  Shape = tier: Locks = hexagon, High = rectangle, Coin flips = circle.
//  Color = sport: CBB gold, NBA blue, NFL green, CFB turquoise.
//  Wins sit RIGHT of the record/money, solid. Losses sit LEFT, hollow and dull.
//  Won by 10+ = FLUORESCENT (bright fill + light edge, NO glow — Boss hates glows).
//  Lost by 10+ = shaded GRAY (sport-color outline stays).
//  Margins come from lcn.comp_blocks (final scores in lcn.ats_games). Cutoff was 5, Boss moved it to 10.
import { useEffect, useState } from 'react';
import { api } from './adapter.ts';

export const BLK_TIERS = [['lock', '🔒 Locks'], ['high', 'High'], ['low', 'Low'], ['coin', 'Coin flips']] as const;
// Boss 12/29: Low Confidence = PURPLE chips. The chip itself is purple, the stripes and spots carry the sport color.
const PUR = { base: '#7a3fc4', neon: '#b44dff', hi: '#ead6ff' };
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

// Boss 12/15 3:38 AM: poker-chip pieces (v5 mockup). Win = sport color + WHITE stripes/spots, won by 10+ = fluorescent + BLACK stripes/spots,
// lost by 10+ = gray chip with the sport-color rim, regular loss = empty outline on the felt. Thick cartoon outline, no glow.
const SHP: Record<string, { w: number; h: number; d: (o: number) => any }> = {
  lock: { w: 11, h: 11, d: (o: number) => ({ tag: 'polygon', points: [[2.9, .7], [8.1, .7], [10.6, 5.5], [8.1, 10.3], [2.9, 10.3], [.4, 5.5]].map(([x, y]) => x + ',' + (y + o)).join(' ') }) },
  high: { w: 15, h: 9, d: (o: number) => ({ tag: 'rect', x: .6, y: .6 + o, width: 13.8, height: 7.8, rx: 1.2 }) },
  low: { w: 11, h: 11, d: (o: number) => ({ tag: 'circle', cx: 5.5, cy: 5.5 + o, r: 4.9 }) },
  coin: { w: 11, h: 11, d: (o: number) => ({ tag: 'circle', cx: 5.5, cy: 5.5 + o, r: 4.9 }) },
};
const shade = (hex: string, f: number) => { const n = parseInt(hex.slice(1), 16); const m = (x: number) => Math.max(0, Math.min(255, Math.round(f < 0 ? x * (1 + f) : x + (255 - x) * f))); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(m).map(x => x.toString(16).padStart(2, '0')).join('') };
let chipId = 0;
const El = ({ g, ...p }: any) => { const { tag, ...a } = g; const T: any = tag; return <T {...a} {...p} /> };
export function Blk({ t, s, win, big, k = 1.7 }: { t: string; s: string; win: boolean; big: boolean; k?: number }) {
  const sc0 = COL[s] || COL.c, c = t === 'low' ? PUR : sc0, S = SHP[t] || SHP.lock, D = 4, W = S.w + 1.4, H = S.h + D + 1.4, cx = S.w / 2, cy = S.h / 2;
  const per = t === 'high' ? 2.2 : 1.7, ink = '#050608';
  const sc = (f: number, dy = 0) => `translate(0,${dy}) translate(${cx},${cy}) scale(${f}) translate(${-cx},${-cy})`;
  const box = { viewBox: `-0.7 -0.7 ${W} ${H}`, width: W * k, height: H * k };
  if (!win && !big) return <svg {...box}>
    <El g={S.d(D / 2)} fill="#07090b" stroke="#000" strokeWidth={1.6} />
    <El g={S.d(D / 2)} fill="none" stroke={c.base} strokeWidth={1} />
    <El g={S.d(0)} transform={sc(.72, D / 2)} fill="none" stroke={c.base} strokeOpacity={.35} strokeWidth={.9} strokeDasharray={`.9 ${per}`} />
  </svg>;
  const top = !win ? GRAY : big ? c.neon : c.base, side = !win ? '#3b4046' : shade(top, -.45), acc = t === 'low' ? (win ? sc0.neon : '#f2efe6') : win && big ? ink : '#f2efe6';
  const id = 'chip' + (chipId++), stripes: any[] = []; for (let x = -1; x < S.w + 2; x += per * 2.7) stripes.push(<rect key={x} x={x} y={0} width={per * 1.05} height={S.h + D} fill={acc} />);
  return <svg {...box}>
    <defs><clipPath id={id}>{[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => <El key={i} g={S.d(D * i / 8)} />)}</clipPath></defs>
    <El g={S.d(D)} fill={ink} stroke={ink} strokeWidth={1.5} />
    {[8, 7, 6, 5, 4, 3, 2, 1].map(i => <El key={i} g={S.d(D * i / 8)} fill={side} />)}
    <g clipPath={`url(#${id})`}>{stripes}</g>
    <El g={S.d(0)} fill={top} stroke={ink} strokeWidth={1.4} />
    <El g={S.d(0)} transform={sc(.84)} fill="none" stroke={acc} strokeWidth={1.5} strokeDasharray={`${per * .55} ${per}`} />
    <El g={S.d(0)} transform={sc(.56)} fill={shade(top, big && win ? .25 : -.15)} stroke={ink} strokeOpacity={.6} strokeWidth={.45} />
  </svg>;
}

export function BlkLegend({ old }: { old?: boolean }) {
  return <div className="blk-leg">
    {[['c', 'CBB'], ['n', 'NBA'], ['f', 'NFL'], ['t', 'CFB']].map(([k, n]) => <i key={k}><Blk t="coin" s={k} win={false} big /><Blk t="coin" s={k} win={false} big={false} /><Blk t="coin" s={k} win big={false} /><Blk t="coin" s={k} win big /> {n}</i>)}
    <span>chip = win · fluorescent chip with black = won by 10+ · empty outline = loss · gray chip = lost by 10+</span>
    <i><Blk t="lock" s="c" win big={false} /> lock</i><i><Blk t="high" s="c" win big={false} /> high</i>{!old && <i><Blk t="low" s="c" win big={false} /> low (purple)</i>}<i><Blk t="coin" s="c" win big={false} /> coin</i>
  </div>;
}

// One analyst's three tier rows. `cells` = rows from lcn.comp_blocks for that analyst.
export function BlkRows({ cells, old }: { cells: any[]; old?: boolean }) {
  return <div className="blk-rows">{BLK_TIERS.filter(([t]) => t !== 'low' || !old).map(([t, name]) => {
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
    <BlkLegend old={!rows.some(x => x.tier === 'low')} />
    {who.map((r, i) => <div key={r.a} className="blk-card">
      <div className="blk-head"><span className="blk-rank">{i + 1}</span>{pics[r.a] ? <img src={'art/comp-' + pics[r.a] + '.webp?v=' + picV} alt="" /> : null}<b>{r.a}{i === 0 ? ' 👑' : ''}</b><strong className={r.net > 0 ? 'green' : 'red'}>{usd(r.net)}</strong></div>
      <BlkRows cells={r.cells} old={!rows.some(x => x.tier === 'low')} />
    </div>)}
  </div>;
}
