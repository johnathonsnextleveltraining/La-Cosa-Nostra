// Green flag / red flag on every bet in Get Money (Boss 12/17 6:29 AM). The math is flagBook in ndlbook.ts.
import { createContext, useContext, useEffect, useState } from 'react';
import { flagKey, type FlagBook, type Rec } from './ndlbook.ts';
import { useFinals } from './livefinals.ts';

const NAME: Record<string, string> = { 'Hova Da God': 'Hova', 'Nino Brown': 'Nino', "G' Money": 'G’ Money', 'Tommy Sharp': 'Tommy', 'Uncle Paulie': 'Paulie', 'Big Tony': 'Big Tony' };
export const FlagCtx = createContext<FlagBook | null>(null);
export function useFlagBook(date: string, revision: any): FlagBook | null {
  const [b, set] = useState<{ d: string; v: FlagBook } | null>(null), beat = useFinals();
  useEffect(() => { if (!/^\d{4}-/.test(date)) return; let on = true; fetch('/api/flags?date=' + date).then(r => r.json()).then(v => on && v?.flags && set({ d: date, v })).catch(() => { }); return () => { on = false } }, [date, revision, beat]);
  return b && b.d === date ? b.v : null;
}
export const FlagIcon = ({ good }: { good: boolean }) => <svg className="fl-ic" aria-hidden="true" viewBox="0 0 24 28"><path d="M3 1h2.6v26H3z" fill="currentColor" /><path d="M5.6 3.2c4-2 6.800 1.600 10.600.800 2-.4 4-1.100 5.800-2.100v13c-2 1.100-4 1.800-6 2.100-3.800.6-6.400-2.600-10.400-.8z" fill={good ? '#43b05c' : '#e8452f'} stroke="currentColor" strokeWidth="1.4" /></svg>;
/** The flag for one side of a game. bets = [market, side] pairs to check. */
export function FlagFor({ sport, matchup, bets }: { sport: string; matchup: string; bets: [string, string][] }) {
  const b = useContext(FlagCtx); if (!b) return null;
  return <>{bets.map(([m, s]) => { const f = b.flags[flagKey(sport, matchup, m, s)]; if (!f) return null; const p = Math.round(100 * (f.good ? f.w : f.l) / (f.w + f.l));
    return <span key={m} className={'fl ' + (f.good ? 'go' : 'no')}><span className="fl-top"><FlagIcon good={f.good} /><b>{f.good ? 'Win' : 'Lose'} {p}%{m === 'ML' ? ' on the ML' : ''}</b></span><small>{f.names.map(n => NAME[n]).join(' + ')}, <span className="fl-nw">{f.w}–{f.l}</span></small></span> })}</>;
}
const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
export function FlagKey() {
  const b = useContext(FlagCtx); if (!b) return null; const r = (x: Rec) => <><strong>{x.w}–{x.l}</strong> {usd(x.net)}</>;
  return <div className="fl-key">{b.rec.map(x => <div key={String(x.good)}><FlagIcon good={x.good} /><div><b>{x.good ? 'Green flag' : 'Red flag'}</b><span>{x.good ? 'These analysts win 61% or better together' : 'These analysts lose 61% or more together'}</span><span className="fl-rec"><span>Last 14 days {r(x.last14)}</span><span>All time {r(x.all)}</span></span></div></div>)}</div>;
}
