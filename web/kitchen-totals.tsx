// Boss 12/7: Cooking in the Kitchen — TOTALS side (starts 12/8). Built daily by lcn.build_kitchen_totals -> kitchen_totals:<date>.
// OVEN = teams that go Over 67%+ of the time (season record to the O/U, 6+ games). FREEZER = Under 67%+. Dots = last 10 games to the O/U.
// CBB = Power 5 only (ACC, Big Ten, Big 12, SEC, Big East): Oven team -> Over, Freezer team -> Under, plus two Under lanes
//   (P5 v P5 spread 7-14.5; P5 v small school spread under 7). NBA = fade the lean (study:nba_team_ou_lean_20261207).
import { useEffect, useMemo, useState } from 'react';
import { api } from './adapter.ts';
import { R } from './ranks.tsx';
import { DayStrip, SportTag } from './daystrip.tsx';
import { fetchGames } from './live.tsx';
import { KitchenAppliances } from './kitchen.tsx';

type Mode = 'oven' | 'freezer';
const SPORTS = ['CBB', 'NBA'];
const RISK = 20000, WIN = Math.round(20000 * 100 / 110);
const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
const tone = (n: number) => n > 0 ? 'green' : n < 0 ? 'red' : '';
const md = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

// lit dot = the game went the way this side bets (Oven: over, Freezer: under)
function Dots({ seq, mode }: { seq?: string | null; mode: Mode }) {
  const want = mode === 'oven' ? 'O' : 'U';
  const s = String(seq || '').padEnd(10, '-').slice(0, 10).split('');
  return <span className={'kt-dots ' + mode}>{s.map((c, i) => <i key={i} className={c === want ? 'on' : c === '-' ? 'none' : ''} title={c === 'O' ? 'went over' : c === 'U' ? 'went under' : c === 'P' ? 'push' : ''} />)}</span>;
}
function graded(g: any, finals: Record<string, any>) {
  const f = finals[g.sport + ':' + g.eid];
  if (!g.play || !f || f.hscore == null || g.total == null) return null;
  const d = Number(f.ascore) + Number(f.hscore) - Number(g.total);
  if (d === 0) return 'P';
  return (/^Over/i.test(g.play) ? d > 0 : d < 0) ? 'W' : 'L';
}

// Boss 12/9: last-10 record in the direction this side bets (Oven = overs-unders, Freezer = unders-overs)
const l10 = (seq: string | null | undefined, mode: Mode) => { const s = String(seq || '').slice(0, 10); if (!s) return ''; const o = (s.match(/O/g) || []).length, u = (s.match(/U/g) || []).length; return mode === 'oven' ? o + '-' + u : u + '-' + o };
const nm = (t: string) => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export default function KitchenTotals({ sport, revision, mode, sel, onSel }: { sport: string; revision?: number; mode: Mode; sel: string; onSel: (d: string) => void }) {
  const [res, setRes] = useState<any>(null), [err, setErr] = useState('');
  // Boss 12/9: tonight's NBA schedule (ESPN) so two Freezer teams playing each other get bracketed: NBA fade the lean = PLAY THE OVER
  const [nbaGames, setNbaGames] = useState<{ away: string; home: string; start: string }[]>([]);
  useEffect(() => { let live = true; const d = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' }); fetchGames(d).then(g => { if (live) setNbaGames(Object.entries(g).filter(([k]) => k.startsWith('NBA|')).map(([, x]) => ({ away: x.away, home: x.home, start: x.start }))) }).catch(() => { }); return () => { live = false } }, [revision]);
  useEffect(() => { let live = true; api('kitchen_totals').then(r => { if (live) { setRes(r); setErr('') } }).catch(e => live && setErr(String(e?.message || e))); return () => { live = false } }, [revision]);
  const finals = useMemo(() => { const o: Record<string, any> = {}; for (const f of res?.finals || []) o[f.sport + ':' + f.eid] = f; return o }, [res]);
  if (err) return <div className="alert error" role="alert">Kitchen totals didn’t load: {err}</div>;
  if (!res) return <div className="empty"><h2>Preheating…</h2></div>;
  const days: any[] = res.days || [];
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  const day = days.find(d => d.date === sel) || days.find(d => d.date === today) || days[0];
  const latest = days[0];
  const sps = SPORTS.filter(s => sport === 'All' || s === sport);
  const dayWord = !day ? '' : day.date === today ? 'TONIGHT · ' + md(day.date).toUpperCase() : md(day.date).toUpperCase();
  const strip = days.map(d => { const t = { date: d.date, w: 0, l: 0, p: 0, pend: 0, up: 0, net: 0 }; for (const g of (d.games || []).filter((x: any) => x.play && sps.includes(x.sport))) { const r = graded(g, finals); if (!r && g.start && Date.parse(g.start) > Date.now()) { t.up++; continue } if (r === 'W') { t.w++; t.net += WIN } else if (r === 'L') { t.l++; t.net -= RISK } else if (r === 'P') t.p++; else t.pend++ } return t });
  const all: any[] = (day?.games || []).filter((g: any) => sps.includes(g.sport));
  const mine = all.filter(g => g.play ? (mode === 'oven' ? /^Over/i.test(g.play) : /^Under/i.test(g.play)) : true);
  const box = (sp: string) => { const t = { w: 0, l: 0, pend: 0, up: 0, net: 0 }; for (const g of all.filter(x => x.sport === sp && x.play)) { const r = graded(g, finals); if (!r && g.start && Date.parse(g.start) > Date.now()) { t.up++; continue } if (r === 'W') { t.w++; t.net += WIN } else if (r === 'L') { t.l++; t.net -= RISK } else if (r !== 'P') t.pend++ } return t };
  const cls = (tag?: string | null) => tag === 'oven' ? 'kt-ou-oven' : tag === 'freezer' ? 'kt-ou-freezer' : '';

  return <>
    <DayStrip days={strip} sel={day?.date || ''} onSel={onSel} />
    <div className="kt-boxes">
      {sps.map(sp => { const t = box(sp), n = t.w + t.l; return <div key={sp} className="kj-box">
        <span className="sl-sport kj-box-tag">{sp}</span>
        <b className={n ? (t.w > t.l ? 'green' : t.l > t.w ? 'red' : '') : ''}>{n ? Math.round(100 * t.w / n) + '%' : '—'}</b>
        <em className={tone(t.net)}>{n ? usd(t.net) : t.pend ? t.pend + ' live' : t.up ? t.up + ' on deck' : 'no plays'}</em>
        {n > 0 && <span>O/U {t.w}-{t.l}{t.pend ? ' · ' + t.pend + ' left' : ''}</span>}
      </div> })}
    </div>

    <div className="kj-list-head">
      <h3>{mode === 'oven' ? 'Overs' : 'Unders'} <span>{dayWord}</span></h3>
      <small>Full-game totals · {mode === 'oven' ? 'bet the Over' : 'bet the Under'} · $200 a game</small>
    </div>
    <div className="kj-list">
      {mine.map(g => { const r = graded(g, finals); return <div key={g.sport + g.eid} className={'kj-row' + (!g.play ? ' pass' : '') + (r === 'W' ? ' w' : r === 'L' ? ' l' : '')}>
        <span className="kj-hunt-gap" />
        <div className="kj-teams">
          <small>{g.tip || ''} · {g.why}</small>
          <b className={'kt-opp ' + cls(g.away_tag)}><SportTag sport={g.sport} /><R t={g.away} s={g.sport} d={g.date} />{g.a_rec ? <span className="kj-line"> {g.a_rec} O/U</span> : null}{g.a_seq ? <span className={'kt-l10 ' + mode}> {l10(g.a_seq, mode)} {mode === 'oven' ? 'OVER' : 'UNDER'} L10</span> : null}</b>
          {g.a_seq && <Dots seq={g.a_seq} mode={mode} />}
          <span className="kj-at">at</span>
          <b className={'kt-opp ' + cls(g.home_tag)}><R t={g.home} s={g.sport} d={g.date} />{g.h_rec ? <span className="kj-line"> {g.h_rec} O/U</span> : null}{g.h_seq ? <span className={'kt-l10 ' + mode}> {l10(g.h_seq, mode)} {mode === 'oven' ? 'OVER' : 'UNDER'} L10</span> : null}</b>
          {g.h_seq && <Dots seq={g.h_seq} mode={mode} />}
        </div>
        <div className="kj-right">
          {!g.play && <span className="kj-caution" title="Mixed signals: not a play">⚠️</span>}
          <strong className="kt-play">{g.play ? g.play.toUpperCase() : 'PASS'}</strong>
          {r && <span className={'kj-res ' + (r === 'W' ? 'green' : r === 'L' ? 'red' : '')}>{r === 'W' ? '✓ CASHED' : r === 'L' ? '✕ LOST' : 'PUSH'}</span>}
        </div>
      </div> })}
      {!mine.length && <p className="den-empty">{day ? 'No ' + (mode === 'oven' ? 'Overs' : 'Unders') + (day.date === today ? ' tonight' : ' that day') + '.' : 'Kitchen totals start Tue Dec 8.'}</p>}
    </div>

    {sps.map(sp => { const full: any[] = latest?.sports?.[sp]?.[mode] || [];
      // Boss 12/9: NBA fade the lean - two Freezer teams playing each other tonight = PLAY THE OVER. Bracket them together.
      const rankOf = (t: string) => full.findIndex(x => nm(x.team) === nm(t));
      const pairs = sp === 'NBA' && mode === 'freezer' ? nbaGames.filter(g => rankOf(g.away) >= 0 && rankOf(g.home) >= 0) : [];
      const paired = new Set(pairs.flatMap(g => [nm(g.away), nm(g.home)]));
      const list = full.filter(t => !paired.has(nm(t.team)));
      const teamRow = (t: any) => <div key={t.team} className="kj-row kt-team-row">
          <span className={'pp-rank kt-rank ' + mode}>{rankOf(t.team) + 1}</span>
          <div className="kj-teams">
            <b className="kt-team"><R t={t.team} s={sp} /></b>
            <small>{Number(t.avgd) > 0 ? '+' : ''}{Number(t.avgd).toFixed(1)} pts vs the total per game · last 10: {l10(t.seq, mode)}</small>
            <Dots seq={t.seq} mode={mode} />
          </div>
          <div className="kj-right"><strong className="kt-rec">{mode === 'oven' ? t.o + '-' + t.u : t.u + '-' + t.o}</strong><small>{mode === 'oven' ? 'to the Over' : 'to the Under'}</small></div>
        </div>;
      return <section key={sp} className="kt-sec">
      <div className="kj-list-head"><h3>{mode === 'oven' ? '🔥 The Oven' : '🧊 The Freezer'} · {sp} totals</h3><small>{mode === 'oven' ? 'Over' : 'Under'} 67%+ of the time this season{sp === 'CBB' ? ' · Power 5' : ''}</small></div>
      <div className="kj-list">
        {pairs.map(g => <div key={g.away + g.home} className="kt-pair">
          <div className="kt-pair-teams">{teamRow(full[rankOf(g.away)])}{teamRow(full[rankOf(g.home)])}</div>
          <div className="kt-pair-bracket" aria-hidden="true" />
          <div className="kt-pair-call">
            <KitchenAppliances size={30} />
            <strong>* PLAY THE OVER</strong>
            <small>{g.away.split(' ').pop()} at {g.home.split(' ').pop()}{g.start ? ' · ' + new Date(g.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) : ''}</small>
          </div>
        </div>)}
        {list.map(teamRow)}
        {!full.length && <p className="den-empty">{latest ? 'No ' + sp + ' team is at 67% yet.' : 'Starts Tue Dec 8.'}</p>}
      </div>
    </section> })}
    <p className="kt-note">Oven = Over 67%+ of the time · Freezer = Under 67%+ (season record to the O/U, 6+ games). College: Power 5 only, plus two Under lanes (P5 vs P5 with a 7–14.5 spread; P5 vs a small school with a spread under 7). NBA: fade the lean — two Under teams = bet the Over, two Over teams = bet the Under. Mixed signals = pass.</p>
  </>;
}
