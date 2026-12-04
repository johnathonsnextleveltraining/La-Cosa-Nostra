// Boss 11/29: Get Money tiles above the sports menu: Locks, Lions Den, Dog Pound, Shortlist.
// Boss 12/4: the tiles show a RUNNING 7 DAYS (today + the 6 days before), not tonight/last night.
import { useEffect, useState } from 'react';
import { api } from './adapter.ts';
import { usePredPreyRecord } from './predprey.tsx';

const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString();
type Rec = { w: number; l: number; p: number; net: number | null; pending?: number };

function Tile({ icon, name, r }: { icon: any; name: string; r: Rec | null }) {
  const tone = r && r.net != null ? (r.net > 0 ? 'green' : r.net < 0 ? 'red' : '') : '';
  return <div className="gm-tile">
    <div className="gm-tile-icon">{icon}</div>
    <div className="gm-tile-name">{name}</div>
    <div className="gm-tile-rec">{r ? `${r.w}–${r.l}${r.p ? '–' + r.p : ''}` : '—'}</div>
    <div className={'gm-tile-net ' + tone}>{r && r.net != null ? usd(r.net) : r ? '' : 'no plays'}{r?.pending ? <small> · {r.pending} live</small> : null}</div>
  </div>;
}

const shift = (d: string, n: number) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) };
export default function GmTiles({ data, sport, day, den, icons }: { data: any; sport: string; day: string; den: { w: number; l: number; p: number } | null; icons: { locks: any; den: any; dog: any; short: any } }) {
  const days = Array.from({ length: 7 }, (_, i) => shift(day, -i)), inRange = (d: string) => days.includes(d);
  const [lists, setLists] = useState<{ dog: any[]; short: any[] }>({ dog: [], short: [] });
  useEffect(() => { let live = true; Promise.all([api('dogpounds'), api('shortlists')]).then(([d, s]) => { if (live) setLists({ dog: Array.isArray(d) ? d : [], short: Array.isArray(s) ? s : [] }) }).catch(() => {}); return () => { live = false } }, [data?.revision, day]);
  const keep = (x: any) => sport === 'All' || x.sport === sport;
  const fromList = (rows: any[]): Rec | null => {
    const ps = rows.filter(x => inRange(x.date)).flatMap(x => x.plays || []).filter(keep); if (!ps.length) return null;
    const out: Rec = { w: 0, l: 0, p: 0, net: 0, pending: 0 };
    for (const x of ps) { if (x.result === 'W') out.w++; else if (x.result === 'L') out.l++; else if (/push/i.test(x.result || '')) out.p++; else { out.pending!++; continue } out.net! += Number(x.net_cents) || 0 }
    return out;
  };
  const locks = ((): Rec | null => {
    const ls = (data?.lockHistory || []).filter((l: any) => inRange(l.date) && l.analyst !== 'Johnny Biz' && (sport === 'All' || l.sport === sport));
    if (!ls.length) return null;
    const out: Rec = { w: 0, l: 0, p: 0, net: 0, pending: 0 };
    for (const l of ls) { if (l.result === 'W') out.w++; else if (l.result === 'L') out.l++; else if (l.result === 'Push') out.p++; else { out.pending!++; continue } out.net! += Number(l.net) || 0 }
    return out;
  })();
  // Boss 11/30: the Den tile is Predator & Prey now (ATS record, no money)
  const denRec: Rec | null = usePredPreyRecord(days, sport, data?.revision);
  return <><div className="gm-tiles-label">RUNNING 7 DAYS</div><div className="gm-tiles">
    <Tile icon={icons.locks} name="Crew Locks" r={locks} />
    <Tile icon={icons.den} name="King of the Jungle" r={denRec} />
    <Tile icon={icons.dog} name="Dog Pound" r={fromList(lists.dog)} />
    <Tile icon={icons.short} name="Shortlist" r={fromList(lists.short)} />
  </div></>;
}
