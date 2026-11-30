// Boss 11/29: Get Money tiles above the sports menu: Locks, Lions Den, Dog Pound, Shortlist.
// They follow the TONIGHT / LAST NIGHT switch: tonight's record so far, or last night's final.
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

export default function GmTiles({ data, sport, day, den, icons }: { data: any; sport: string; day: string; den: { w: number; l: number; p: number } | null; icons: { locks: any; den: any; dog: any; short: any } }) {
  const [lists, setLists] = useState<{ dog: any[]; short: any[] }>({ dog: [], short: [] });
  useEffect(() => { let live = true; Promise.all([api('dogpounds'), api('shortlists')]).then(([d, s]) => { if (live) setLists({ dog: Array.isArray(d) ? d : [], short: Array.isArray(s) ? s : [] }) }).catch(() => {}); return () => { live = false } }, [data?.revision, day]);
  const keep = (x: any) => sport === 'All' || x.sport === sport;
  const fromList = (rows: any[]): Rec | null => {
    const r = rows.find(x => x.date === day); if (!r) return null;
    const ps = (r.plays || []).filter(keep); if (!ps.length) return null;
    const out: Rec = { w: 0, l: 0, p: 0, net: 0, pending: 0 };
    for (const x of ps) { if (x.result === 'W') out.w++; else if (x.result === 'L') out.l++; else if (/push/i.test(x.result || '')) out.p++; else { out.pending!++; continue } out.net! += Number(x.net_cents) || 0 }
    return out;
  };
  const locks = ((): Rec | null => {
    const ls = (data?.lockHistory || []).filter((l: any) => l.date === day && l.analyst !== 'Johnny Biz' && (sport === 'All' || l.sport === sport));
    if (!ls.length) return null;
    const out: Rec = { w: 0, l: 0, p: 0, net: 0, pending: 0 };
    for (const l of ls) { if (l.result === 'W') out.w++; else if (l.result === 'L') out.l++; else if (l.result === 'Push') out.p++; else { out.pending!++; continue } out.net! += Number(l.net) || 0 }
    return out;
  })();
  // Boss 11/30: the Den tile is Predator & Prey now (ATS record, no money)
  const denRec: Rec | null = usePredPreyRecord(day, sport, data?.revision);
  return <div className="gm-tiles">
    <Tile icon={icons.locks} name="Crew Locks" r={locks} />
    <Tile icon={icons.den} name="King of the Jungle" r={denRec} />
    <Tile icon={icons.dog} name="Dog Pound" r={fromList(lists.dog)} />
    <Tile icon={icons.short} name="Shortlist" r={fromList(lists.short)} />
  </div>;
}
