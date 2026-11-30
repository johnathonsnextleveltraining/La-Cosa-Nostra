// Boss 11/30: the Lions Den is now PREDATOR & PREY.
// Predator = best against the spread (76%+ goes on the full slate, top 4 per sport in the Den, 5 on a tie).
// Prey = worst against the spread (25% or worse goes on the full slate as a fade, bottom 4 in the Den).
// Kill switch: Predator out after 3 straight ATS losses, Prey out after 3 straight covers.
// Road layer: Predator on the road / Prey at home = lock look. Built daily by lcn.build_predator_prey -> pp:<date>.
// The old Den (Best/Worst Home/Away) is in the retirement home: still built + graded behind the scenes until the 12/7 meeting.
import { useEffect, useMemo, useState } from 'react';
import { api } from './adapter.ts';
import { R } from './ranks.tsx';

const SPORTS = ['CBB', 'NBA', 'CFB', 'NFL'];
const pct = (x: any) => x == null ? '—' : Math.round(Number(x) * 100) + '%';
const md = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const tip = (iso: string) => { try { return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }) } catch { return '' } };

type G = { sport: string; eid: string; start: string; away: string; home: string; play: string; side: 'away' | 'home'; grade: string; why: string; away_pp?: any; home_pp?: any; neutral?: boolean };

// cover margin for the side we played (null = not final / no line)
function graded(g: G, finals: Record<string, any>) {
  const f = finals[g.sport + ':' + g.eid];
  if (!f || f.hscore == null || f.home_spread == null) return null;
  const hm = (Number(f.hscore) - Number(f.ascore)) + Number(f.home_spread);
  const m = g.side === 'home' ? hm : -hm;
  return m > 0 ? 'W' : m < 0 ? 'L' : 'P';
}
const roadSide = (g: G) => g.side === 'away' && !g.neutral;

function Dots({ s }: { s?: string }) {
  return <span className="pp-dots">{String(s || '').split('').map((c, i) => <i key={i} className={c === 'W' ? 'w' : 'l'} />)}</span>;
}

function TeamCard({ t, i, kind, sport }: { t: any; i: number; kind: 'pred' | 'prey'; sport: string }) {
  const road = (t.road_w ?? 0) + (t.road_l ?? 0), home = (t.home_w ?? 0) + (t.home_l ?? 0);
  return <div className={'pp-team ' + kind}>
    <span className="pp-rank">{i + 1}</span>
    <div className="pp-team-main">
      <b><R t={t.team} s={sport} /></b>
      <small>{t.suw}-{t.sul} straight up · {Number(t.avg_cover) > 0 ? '+' : ''}{t.avg_cover} vs the line</small>
      <small>Road {road ? `${t.road_w}-${t.road_l}` : '—'} · Home {home ? `${t.home_w}-${t.home_l}` : '—'} · last 3 <Dots s={t.last3} /></small>
    </div>
    <div className="pp-team-rec"><strong>{t.w}-{t.l}{t.p ? '-' + t.p : ''}</strong><em>{pct(t.pct)} ATS</em></div>
  </div>;
}

function Rec({ label, r }: { label: string; r: { w: number; l: number; p: number } }) {
  const n = r.w + r.l;
  return <div className="pp-rec"><small>{label}</small><b className={r.w > r.l ? 'green' : r.l > r.w ? 'red' : ''}>{r.w}-{r.l}{r.p ? '-' + r.p : ''}</b><em>{n ? Math.round(100 * r.w / n) + '%' : '—'}</em></div>;
}

export default function PredPrey({ sport, revision, initial }: { sport: string; revision?: number; initial?: any }) {
  const [res, setRes] = useState<any>(initial ?? null);
  const [err, setErr] = useState('');
  const [view, setView] = useState<'today' | 'last'>('today');
  const [full, setFull] = useState('');
  useEffect(() => { let live = true; api('predprey').then(r => { if (live) { setRes(r); setErr('') } }).catch(e => live && setErr(String(e?.message || e))); return () => { live = false } }, [revision]);

  const finals = useMemo(() => { const o: Record<string, any> = {}; for (const f of res?.recent || []) o[f.sport + ':' + f.eid] = f; return o }, [res]);
  const days: { date: string; games: G[] }[] = res?.days || [];
  const latest = res?.latest;
  const keep = (g: G) => sport === 'All' || g.sport === sport;
  const today = days[0];
  const last = days[1];
  const shownDay = view === 'today' ? today : last;
  const games = (shownDay?.games || []).filter(keep).sort((a, b) => (a.grade === 'LOCK LOOK' ? 0 : 1) - (b.grade === 'LOCK LOOK' ? 0 : 1) || String(a.start).localeCompare(String(b.start)));

  const tally = (gs: G[]) => { const r = { w: 0, l: 0, p: 0 }; for (const g of gs) { const x = graded(g, finals); if (x === 'W') r.w++; else if (x === 'L') r.l++; else if (x === 'P') r.p++ } return r };
  const past = days.slice(1).flatMap(d => d.games.filter(keep));
  const lastNight = tally((last?.games || []).filter(keep));
  const week = tally(past);
  const weekRoad = tally(past.filter(roadSide));
  const weekLocks = tally(past.filter(g => g.grade === 'LOCK LOOK'));

  if (err) return <div className="alert error" role="alert">Predator & Prey didn’t load: {err}</div>;
  if (!res) return <div className="empty"><h2>Loading the hunt…</h2></div>;
  const sps = sport === 'All' ? SPORTS : [sport];

  return <div className="pp">
    <div className="den-banner den-sport-banner">
      <div className="den-lion-frame"><img src={sport === 'All' ? 'art/den-lion.webp' : `art/den-${sport.toLowerCase()}.png`} alt="The Lions Den" /></div>
      <div className="den-banner-title"><span className="eyebrow">{sport === 'All' ? 'ALL SPORTS' : sport} · WHO EATS, WHO GETS EATEN</span><h2>Predator &amp; Prey</h2></div>
      <p className="den-banner-caption">Built {latest?.date ? md(latest.date) : '—'} off every closing line this season</p>
    </div>

    <div className="pp-recs">
      <Rec label="LAST NIGHT" r={lastNight} />
      <Rec label="LAST 7 DAYS" r={week} />
      <Rec label="LOCK LOOKS · 7 DAYS" r={weekLocks} />
      <Rec label="ROAD SIDE · 7 DAYS" r={weekRoad} />
    </div>

    {sps.map(sp => {
      const s = latest?.sports?.[sp]; if (!s) return null;
      return <section key={sp} className="pp-sport">
        {sport === 'All' && <h3 className="pp-sport-h">{sp}</h3>}
        <div className="pp-cols">
          <div className="panel pp-col pred">
            <div className="pp-col-head"><b>🦁 PREDATORS</b><small>BEST AGAINST THE SPREAD · BET THEM</small></div>
            {(s.den_predators || []).map((t: any, i: number) => <TeamCard key={t.team_id} t={t} i={i} kind="pred" sport={sp} />)}
            {!s.den_predators?.length && <p className="den-empty">Not enough games yet.</p>}
          </div>
          <div className="panel pp-col prey">
            <div className="pp-col-head"><b>🍖 PREY</b><small>WORST AGAINST THE SPREAD · FADE THEM</small></div>
            {(s.den_prey || []).map((t: any, i: number) => <TeamCard key={t.team_id} t={t} i={i} kind="prey" sport={sp} />)}
            {!s.den_prey?.length && <p className="den-empty">Not enough games yet.</p>}
          </div>
        </div>
        <button className="pp-full-btn" onClick={() => setFull(full === sp ? '' : sp)}>
          Full slate list: {s.slate_predators?.length || 0} Predators (76%+) · {s.slate_prey?.length || 0} Prey (25% or worse) {full === sp ? '▲' : '▼'}
        </button>
        {full === sp && <div className="pp-full">
          <div><small>PREDATORS 76%+</small>{(s.slate_predators || []).map((t: any) => <span key={t.team_id} className="pp-chip pred">{t.team} {t.w}-{t.l}</span>)}</div>
          <div><small>PREY 25% OR WORSE</small>{(s.slate_prey || []).map((t: any) => <span key={t.team_id} className="pp-chip prey">{t.team} {t.w}-{t.l}</span>)}</div>
          {!!s.killed?.length && <div><small>KILL SWITCH (OFF THE LIST)</small>{s.killed.map((k: any) => <span key={k.team} className="pp-chip off">{k.team} · {k.why}</span>)}</div>}
        </div>}
      </section>;
    })}

    <div className="pp-games-head">
      <h3>On the slate {view === 'today' ? 'tonight' : 'last night'} <span>{shownDay?.date ? md(shownDay.date) : ''}</span></h3>
      <div className="sport-tabs" role="group" aria-label="Tonight or last night">
        <button className={view === 'today' ? 'selected' : ''} aria-pressed={view === 'today'} onClick={() => setView('today')}>Tonight</button>
        <button className={view === 'last' ? 'selected' : ''} aria-pressed={view === 'last'} onClick={() => setView('last')}>Last Night</button>
      </div>
    </div>
    <div className="pp-games">
      {games.map(g => {
        const r = graded(g, finals);
        const tagOf = (pp: any) => pp?.tag ? <em className={'pp-tag ' + (pp.tag === 'Predator' ? 'pred' : 'prey')}>{pp.tag} {pp.ats}</em> : null;
        return <div key={g.sport + g.eid} className={'pp-game' + (r === 'W' ? ' w' : r === 'L' ? ' l' : '')}>
          <div className="pp-game-top"><small>{g.sport} · {tip(g.start)}{g.neutral ? ' · neutral' : ''}</small>{g.grade === 'LOCK LOOK' && <span className="pp-lock">LOCK LOOK</span>}</div>
          <div className="pp-match"><span><R t={g.away} s={g.sport} /> {tagOf(g.away_pp)}</span><span className="pp-at">@</span><span><R t={g.home} s={g.sport} /> {tagOf(g.home_pp)}</span></div>
          <div className="pp-play"><b>{g.sport} {g.play}</b><small>{g.why}</small>{r && <strong className={r === 'W' ? 'green' : r === 'L' ? 'red' : ''}>{r === 'W' ? '✓ COVERED' : r === 'L' ? '✕ MISSED' : 'PUSH'}</strong>}</div>
        </div>;
      })}
      {!games.length && <p className="den-empty">No Predator or Prey on the {sport === 'All' ? '' : sport + ' '}slate {view === 'today' ? 'tonight' : 'last night'}.</p>}
    </div>
  </div>;
}

// Get Money tile: Predator & Prey plays for a day (ATS record, no money)
export function usePredPreyRecord(day: string, sport: string, revision?: number) {
  const [res, setRes] = useState<any>(null);
  useEffect(() => { let live = true; api('predprey').then(r => live && setRes(r)).catch(() => { }); return () => { live = false } }, [revision, day]);
  return useMemo(() => {
    if (!res) return null;
    const finals: Record<string, any> = {}; for (const f of res.recent || []) finals[f.sport + ':' + f.eid] = f;
    const d = (res.days || []).find((x: any) => x.date === day); if (!d) return null;
    const gs = (d.games || []).filter((g: G) => sport === 'All' || g.sport === sport); if (!gs.length) return null;
    const r = { w: 0, l: 0, p: 0, net: null as null, pending: 0 };
    for (const g of gs) { const x = graded(g, finals); if (x === 'W') r.w++; else if (x === 'L') r.l++; else if (x === 'P') r.p++; else r.pending++ }
    return r;
  }, [res, day, sport]);
}
