// Mockup only (not in the live app): new Get Money on a frozen copy of the night of 12/16.
import './preview-stub.ts';
import './adapter.ts';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import GetMoney2, { GameSlip } from './getmoney2.tsx';
import { FlagCtx } from './flags.tsx';
import GmTiles from './gmtiles.tsx';
import { DenCrown } from './getmoney.tsx';
// the book in this mockup is trimmed, so the flags come precomputed from the full one (12/16, records through 12/15)
const inner = window.fetch; (window as any).fetch = (u: any, i?: any) => String(u?.url || u).includes('/api/flags') ? inner('flags.json') : inner(u, i);
function Red() { const [r, set] = useState<any>(null); useEffect(() => { fetch('/api/flags').then(x => x.json()).then(v => set(v.red)) }, []); if (!r) return null;
  const g: any = { state: 'pre', start: '2026-12-18T01:00:00Z', detail: '', away: 'Green Bay Phoenix', home: 'North Dakota Fighting Hawks', awayAbbr: 'GB', homeAbbr: 'UND', as: 0, hs: 0 };
  return <FlagCtx.Provider value={r.flags}><section className="slips gmx"><h2 className="gmx-h">What a red flag looks like <span>Mockup only: a game on tonight’s card</span></h2><div className="slp-grid gmx-board"><GameSlip x={{ sport: 'CBB', matchup: r.mu, g, rows: r.rows.map((p: any) => ({ p, g, s: '' })) }} date="2026-12-17" locks={new Set()} /></div></section></FlagCtx.Provider> }
function App() {
  const [data, setData] = useState<any>(null), [sport, setSport] = useState('All'), [view, setView] = useState(''), [err, setErr] = useState('');
  useEffect(() => { fetch('/api/state').then(r => r.json()).then(v => v.error ? setErr(v.error) : setData(v)).catch(e => setErr(String(e))) }, []);
  if (!data) return <p style={{ padding: 24, color: '#f6e8cc', fontSize: 18 }}>{err || 'Dealing the cards…'}</p>;
  return <main><picture><source media="(max-width:800px)" srcSet="art/banner-est-2026-sm.webp" /><img className="pv-ban" src="art/banner-est-2026.webp" alt="The crew around the card table" /></picture>
    <div className="pv"><Red /><GetMoney2 data={data} sport={sport} setSport={setSport} view={view} setView={setView} tiles={days => <GmTiles data={data} sport={sport} days={days} den={null} icons={{ locks: null, den: <DenCrown size={34} />, dog: <img src="art/menu-target.webp" alt="" style={{ width: 36 }} />, short: <span style={{ fontSize: 30, lineHeight: 1 }}>📋</span> }} />} /></div></main>;
}
createRoot(document.getElementById('root')!).render(<App />);
