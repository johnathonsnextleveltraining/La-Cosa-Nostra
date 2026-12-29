// Boss 12/27 4:21 PM: Paid in Full calendar — tap a day to see every bet that analyst had that day.
// Rows: sport, team + line, price, tier (lock/high/flip; Boss = his 4 biggest bets), stake, result (✓/✕ by X + money) or tip/LIVE.
import { useEffect, useMemo, useState } from 'react';
import { useLiveData, findGame, evalPick, evalH1, pickMargin, type Game } from './live.tsx';
import { teamOf, ouOf } from './shortlist.tsx';
import { TeamBadges, minus, num } from './slips.tsx';
import { money, winOf, riskOf } from './getmoney.tsx';
import { api } from './adapter.ts';

const BOSS = 'Johnny Biz', TIERS = ['lock', 'high', 'low', 'coin'];
const TL: Record<string, string> = { lock: 'Lock', high: 'High', low: 'Low', coin: 'Flip' };
const NAME: Record<string, string> = { 'Hova Da God': 'Hova', 'Nino Brown': 'Nino', "G' Money": 'G’ Money', 'Tommy Sharp': 'Tommy', 'Uncle Paulie': 'Paulie', 'Big Tony': 'Big Tony', [BOSS]: 'Boss' };
const isV = (p: any) => /void/i.test(String(p.result || '')) || /^(pass|void)/i.test(String(p.status || ''));
const fin = (s: string) => s === 'W' || s === 'L' || s === 'Push';
const tipCT = (g: Game | null) => g?.start ? new Date(g.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) : '';
const odds = (o: any) => o == null || o === '' ? '' : (Number(o) > 0 ? '+' : '−') + Math.abs(Number(o));
const lineOf = (pick: string) => (String(pick).replace(/\s*\(.*\)$/, '').match(/\s([+-]?\d+(?:\.\d+)?)\s*$/) || [])[1] || '';
const dayName = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });

export default function PifDay({ analyst, date, today, onClose }: { analyst: string; date: string; today: string; onClose: () => void }) {
  const [rows, setRows] = useState<any[] | null>(null), [tiers, setTiers] = useState<Map<string, string>>(new Map()), [out, setOut] = useState(false);
  const { games } = useLiveData(date, date === today ? 120000 : 3600000);
  useEffect(() => { let on = true; setRows(null); fetch('/api/day?date=' + date).then(r => r.json()).then(v => on && setRows(Array.isArray(v) ? v : [])).catch(() => on && setRows([])); return () => { on = false } }, [date]);
  useEffect(() => { let on = true; setTiers(new Map()); if (analyst === BOSS) return;
    Promise.all(TIERS.map(tier => api('comp_tier_ids', { who: analyst, tier, from: date, to: date }).then((ids: any) => (Array.isArray(ids) ? ids : []).map((id: string) => [id, tier] as [string, string])).catch(() => [] as [string, string][])))
      .then(xs => { if (on) setTiers(new Map(xs.flat())) });
    return () => { on = false } }, [analyst, date]);
  const list = useMemo(() => {
    const mine = (rows || []).filter(p => p.analyst === analyst && !isV(p)).map(p => {
      const g = /^[12]H /.test(p.market) ? null : findGame(games, p.sport, p.matchup) as Game | null;
      const s = (p.result && !/void/i.test(p.result) ? p.result : '') || (/^1H /.test(p.market) ? evalH1(p.pick, p.market, g) : /^2H /.test(p.market) || !['Spread', 'Total', 'ML'].includes(p.market) ? '' : evalPick(p.pick, p.market, g));
      return { p, g, s, m: pickMargin(p.pick, p.market, g) };
    });
    // Boss's locks = his 4 most expensive bets that day (11/26 rule)
    const bossLocks = analyst === BOSS ? new Set(mine.slice().sort((a, b) => (riskOf(b.p) || 0) - (riskOf(a.p) || 0)).slice(0, 4).map(r => r.p.id)) : null;
    const tierOf = (p: any) => bossLocks ? (bossLocks.has(p.id) ? 'lock' : '') : tiers.get(p.id) || '';
    const rk = (r: any) => r.g?.state === 'in' ? 0 : fin(r.s) || r.g?.state === 'post' ? 2 : 1;
    return mine.map(r => ({ ...r, t: tierOf(r.p) })).sort((a, b) => TIERS.indexOf(a.t || 'zz') - TIERS.indexOf(b.t || 'zz') || rk(a) - rk(b) || String(a.g?.start || '9').localeCompare(String(b.g?.start || '9')));
  }, [rows, games, tiers, analyst]);
  const w = list.filter(r => r.s === 'W').length, l = list.filter(r => r.s === 'L').length, pu = list.filter(r => r.s === 'Push').length;
  const net = list.reduce((t, r) => t + (fin(r.s) ? (r.p.net ?? (r.s === 'W' ? winOf(r.p) : r.s === 'L' ? -riskOf(r.p) : 0)) : 0), 0);
  const pend = list.filter(r => !fin(r.s)), riding = pend.reduce((t, r) => t + winOf(r.p), 0), staked = list.reduce((t, r) => t + (riskOf(r.p) || 0), 0);
  const close = () => { if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) { onClose(); return } setOut(true); setTimeout(onClose, 260) };
  const groups = TIERS.concat(['']).map(t => ({ t, rs: list.filter(r => r.t === t) })).filter(g => g.rs.length);
  return <section className={'pifd ' + (out ? 'pifd-out' : 'pifd-in')} aria-label={(NAME[analyst] || analyst) + ' bets on ' + dayName(date)}>
    <header className="pifd-h">
      <div><span className="pifd-who">{NAME[analyst] || analyst}</span><h3>{dayName(date)}</h3></div>
      <div className="pifd-sum">
        <div><small>Record</small><b>{w}–{l}{pu ? '–' + pu : ''}</b></div>
        <div><small>Money</small><b className={net > 0 ? 'profit' : net < 0 ? 'loss' : 'flat'}>{money(net)}</b></div>
        <div><small>Put up</small><b>{money(staked).replace(/^[+−-]/, '')}</b></div>
        {pend.length > 0 && <div><small>Still riding</small><b>{pend.length} · {money(riding).replace(/^[+−-]/, '')}</b></div>}
      </div>
      <button type="button" className="pifd-x" aria-label="Close this day" onClick={close}>✕</button>
    </header>
    {rows === null ? <p className="pifd-none">Pulling the slips…</p> : !list.length ? <p className="pifd-none">No bets this day.</p> :
      groups.map(gp => <div key={gp.t || 'x'} className="pifd-grp">
        {(groups.length > 1 || gp.t) && <h4 className={'t-' + (gp.t || 'none')}>{gp.t ? (analyst === BOSS ? 'Locks (your 4 biggest)' : TL[gp.t] + (gp.t === 'coin' ? 's' : 's')) : analyst === BOSS ? 'The rest' : 'Other'} <span>{gp.rs.length}</span></h4>}
        <ul>{gp.rs.map(({ p, g, s, m, t }) => { const ou = ouOf(p.pick), tm = ou ? '' : teamOf(p.pick), ln = tm ? minus(lineOf(p.pick) || (p.market === 'ML' ? 'ML' : '')) : minus(p.pick);
          const mny = fin(s) ? (p.net ?? (s === 'W' ? winOf(p) : s === 'L' ? -riskOf(p) : 0)) : 0;
          return <li key={p.id} className={'pifd-r t-' + (t || 'none') + (s === 'W' ? ' w' : s === 'L' ? ' l' : '')}>
            <span className={'slp-tag ' + p.sport}>{p.sport}</span>
            <div className="pifd-p"><b>{tm || ln}</b>{tm ? <span className="pifd-ln"> {ln}</span> : null}{p.odds != null && <span className="pifd-o"> {odds(p.odds)}</span>}
              {tm ? <TeamBadges name={tm} sport={p.sport} date={date} /> : null}
              <small>{String(p.matchup || '').replace(/\s+at\s+/, ' @ ')}{p.market !== 'Spread' && p.market !== 'Total' ? ' · ' + (p.market === 'ML' ? 'Moneyline' : p.market) : ''}</small></div>
            <div className="pifd-stk"><small>{t ? (analyst === BOSS ? 'Lock' : TL[t]) : 'Bet'}</small><b>{money(riskOf(p) || 0).replace(/^[+−-]/, '')}</b></div>
            <div className="pifd-res">{s === 'W' ? <><b className="w"><i>✓</i>{m != null ? 'by ' + num(Math.abs(m)) : ''}</b><span className="profit">{money(mny)}</span></>
              : s === 'L' ? <><b className="l"><i>✕</i>{m != null ? 'by ' + num(Math.abs(m)) : ''}</b><span className="loss">{money(mny)}</span></>
              : s === 'Push' ? <><b><i>P</i>push</b><span className="flat">$0</span></>
              : g?.state === 'in' ? <><b className="live">LIVE</b><span>to win {money(winOf(p)).replace(/^[+−-]/, '')}</span></>
              : <><b>{tipCT(g) || 'Pending'}</b><span>to win {money(winOf(p)).replace(/^[+−-]/, '')}</span></>}</div>
          </li> })}</ul>
      </div>)}
  </section>;
}
