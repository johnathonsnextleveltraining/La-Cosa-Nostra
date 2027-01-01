// Green flag / red flag on every bet in Get Money (Boss 12/17 6:29 AM). The math is flagBook in ndlbook.ts.
import { createContext, useContext, useEffect, useState } from 'react';
import { flagKey, type Flag, type FlagBook, type Rec } from './ndlbook.ts';
import { useFinals } from './livefinals.ts';

const NAME: Record<string, string> = { 'Hova Da God': 'Hova', 'Nino Brown': 'Nino', "G' Money": 'G’ Money', 'Tommy Sharp': 'Tommy', 'Uncle Paulie': 'Paulie', 'Big Tony': 'Big Tony' };
export const FlagCtx = createContext<FlagBook | null>(null);
export function useFlagBook(date: string, revision: any): FlagBook | null {
  const [b, set] = useState<{ d: string; v: FlagBook } | null>(null), beat = useFinals();
  useEffect(() => { if (!/^\d{4}-/.test(date)) return; let on = true; fetch('/api/flags?date=' + date).then(r => r.json()).then(v => on && v?.flags && set({ d: date, v })).catch(() => { }); return () => { on = false } }, [date, revision, beat]);
  return b && b.d === date ? b.v : null;
}
// Boss 12/17 6:58 AM: a pennant on a gray pole, next to the time. Drawn here (his sample was a stock picture). Shading only, no glow.
export const FlagIcon = ({ good }: { good: boolean }) => { const id = good ? 'flg' : 'flr', [a, b, c] = good ? ['#0f7d36', '#97cc2b', '#0b8a3b'] : ['#a5120f', '#ff6a3c', '#b81712'];
  return <svg className="fl-ic" role="img" aria-label={good ? 'Green flag' : 'Red flag'} viewBox="0 0 40 46"><defs><linearGradient id={id}><stop offset="0" stopColor={a} /><stop offset=".36" stopColor={b} /><stop offset=".8" stopColor={c} /></linearGradient></defs><path d="M4.500 4.500C13 .8 18.500 4 24 8c5 3.500 9 4.800 15 5.500-5.500 2.500-9 6.500-14.500 9.200C17.500 26 12 21.800 4.500 25z" fill={'url(#' + id + ')'} /><path d="M1.500 2h3v42h-3z" fill="#8b9199" /></svg> };
type On = { f: Flag; on: string; his: boolean };
/** Every flag on a game. his = [market, side] of the Boss's own bet, so his flag comes first and reads without a team name. */
export function useFlags(sport: string, matchup: string, his?: [string, string]): On[] {
  const b = useContext(FlagCtx); if (!b) return []; const ends = matchup.split(/\s+at\s+/), out: On[] = [];
  for (const [m, s, on] of [...ends.flatMap(t => [['Spread', t, t], ['ML', t, t + ' ML']]), ['Total', 'over', 'the Over'], ['Total', 'under', 'the Under']]) { const k = flagKey(sport, matchup, m, s), f = b.flags[k]; if (f) out.push({ f, on, his: !!his && flagKey(sport, matchup, his[0], his[1]) === k }) }
  return out.sort((x, y) => Number(y.his) - Number(x.his));
}
export const FlagIcons = ({ on }: { on: On[] }) => <>{on.map((x, i) => <FlagIcon key={i} good={x.f.good} />)}</>;
/** Under the ball and the time: which analysts, their record together and win %. */
export const FlagWho = ({ on }: { on: On[] }) => on.length ? <div className="fl-who">{on.map(({ f, on: w, his }, i) => <p key={i}>{on.length > 1 && <FlagIcon good={f.good} />}<span><b>{f.names.map(n => NAME[n]).join(' + ')}</b> <strong>{f.w}–{f.l}, {Math.round(100 * f.w / (f.w + f.l))}%</strong>{!his && <small>on {w}</small>}</span></p>)}</div> : null;
const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
export function FlagKey({ onOpen }: { onOpen: (rows: any[]) => void }) {
  const b = useContext(FlagCtx); if (!b) return null; const r = (x: Rec) => <><strong>{x.w}–{x.l}</strong> {usd(x.net)}</>;
  const x = b.rec.find(x => !x.good); if (!x) return null;
  const go = () => onOpen((b.red || []).map(g => ({ date: g.date, sport: g.sport, market: g.market, pick: g.pick, matchup: g.matchup, result: g.result, note: g.names.map(n => NAME[n]).join(' + ') + ', ' + g.w + '–' + g.l + ' together' })));
  const tonight = Object.values(b.flags).filter(f => !f.good).length;
  return <div className="fl-key"><div className="gk-tap" role="button" tabIndex={0} aria-label="Show the red flag games" onClick={go} onKeyDown={e => { if (e.key === 'Enter') go() }}><FlagIcon good={false} /><div><b>Red flag</b><span>These analysts lose 61% or more together. The record is from betting their side anyway.</span><span className="fl-rec"><span>Last 14 days {r(x.last14)}</span><span>All time {r(x.all)}</span></span><span className="gk-today">{tonight ? tonight + ' game' + (tonight > 1 ? 's' : '') + ' today ›' : 'See the games ›'}</span></div></div></div>;
}
/** The dead green flag, in the Retired drawer, still counting. */
export function DeadGreenFlag() {
  const b = useContext(FlagCtx), x = b?.rec.find(x => x.good); if (!x) return null; const r = (x: Rec) => <><strong>{x.w}–{x.l}</strong> {usd(x.net)}</>;
  return <div className="gk-row"><span className="gk-icon"><FlagIcon good /></span><div><b>Green flag · KILLED 1/1</b><p>Analysts who win 61% or better together were on the same side. You killed it at 40–49 over its last 14 days.</p><p>Since we killed it: {x.since.w + x.since.l ? r(x.since) : 'no graded games yet'}</p><p>Last 14 days: {r(x.last14)} · All time: {r(x.all)}</p></div></div>;
}
