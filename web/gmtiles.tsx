// Boss 11/29: Get Money tiles above the sports menu: Locks, Lions Den, Dog Pound, Shortlist.
// Boss 12/4: the tiles follow the Get Money date strip: one day, or the running 7 days.
import { useEffect, useState } from 'react';
import { api } from './adapter.ts';
import { usePredPreyRecord } from './predprey.tsx';
import { useKitchenRecord, KitchenAppliances } from './kitchen.tsx';
import { useBadgeMarks } from './badges.ts';

const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString();
type Rec = { w: number; l: number; p: number; net: number | null; pending?: number };

function Tile({ icon, name, r, go }: { icon: any; name: string; r: Rec | null; go?: () => void }) {
  const tone = r && r.net != null ? (r.net > 0 ? 'green' : r.net < 0 ? 'red' : '') : '';
  return <div className={'gm-tile' + (go ? ' gm-tile-go' : '')} role={go ? 'button' : undefined} tabIndex={go ? 0 : undefined} onClick={go}>
    <div className="gm-tile-icon">{icon}</div>
    <div className="gm-tile-name">{name}</div>
    <div className="gm-tile-rec">{r ? `${r.w}–${r.l}${r.p ? '–' + r.p : ''}` : '—'}</div>
    <div className={'gm-tile-net ' + tone}>{r && r.net != null ? usd(r.net) : r ? '' : 'no plays'}{r?.pending ? <small> · {r.pending} live</small> : null}</div>
  </div>;
}

const shift = (d: string, n: number) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) };
export default function GmTiles({ data, sport, days, den, icons, onOpen }: { data: any; sport: string; days: string[]; den: { w: number; l: number; p: number } | null; icons: { locks: any; den: any; dog: any; short: any }; onOpen?: (page: string, anchor?: string) => void }) {
  const inRange = (d: string) => days.includes(d);
  const [lists, setLists] = useState<{ dog: any[]; short: any[] }>({ dog: [], short: [] });
  useEffect(() => { let live = true; Promise.all([api('hitlists'), api('shortlists')]).then(([d, s]) => { if (live) setLists({ dog: Array.isArray(d) ? d : [], short: Array.isArray(s) ? s : [] }) }).catch(() => {}); return () => { live = false } }, [data?.revision, days.join(',')]);
  const keep = (x: any) => sport === 'All' || x.sport === sport;
  const fromList = (rows: any[]): Rec | null => {
    const ps = rows.filter(x => inRange(x.date)).flatMap(x => x.plays || []).filter(keep); if (!ps.length) return null;
    const out: Rec = { w: 0, l: 0, p: 0, net: 0, pending: 0 };
    for (const x of ps) { if (x.result === 'W') out.w++; else if (x.result === 'L') out.l++; else if (/push/i.test(x.result || '')) out.p++; else if (/void/i.test(x.result || '')) continue; else { out.pending!++; continue } out.net! += Number(x.net_cents) || 0 }
    return out;
  };
  const _locks = ((): Rec | null => {
    const ls = (data?.lockHistory || []).filter((l: any) => inRange(l.date) && l.analyst !== 'Johnny Biz' && (sport === 'All' || l.sport === sport));
    if (!ls.length) return null;
    const out: Rec = { w: 0, l: 0, p: 0, net: 0, pending: 0 };
    for (const l of ls) { if (l.result === 'W') out.w++; else if (l.result === 'L') out.l++; else if (l.result === 'Push') out.p++; else if (/void/i.test(l.result || '') || /^pass/i.test(l.status || '')) continue; else { out.pending!++; continue } out.net! += Number(l.net) || 0 }
    return out;
  })();
  // Boss 11/30: the Den tile is Predator & Prey now (ATS record, no money)
  const denRec: Rec | null = usePredPreyRecord(days, sport, data?.revision);
  // Boss 12/7: Kitchen box next to the Shortlist (first-half plays)
  const kitRec: Rec | null = useKitchenRecord(days, sport, data?.revision);
  // Boss 12/13 10:40 PM: White Lion box (badge record for the days on the strip)
  const marks = useBadgeMarks();
  const wl = ((): Rec | null => { const ms = (marks || []).filter((m: any) => m.k === 'wlion' && inRange(m.date) && (sport === 'All' || m.sport === sport)); if (!ms.length) return null;
    const out: Rec = { w: 0, l: 0, p: 0, net: 0, pending: 0 }; const seen = new Set<string>();
    for (const m of ms) { const id = m.date + '|' + m.name; if (seen.has(id)) continue; seen.add(id); if (m.result === 'W') out.w++; else if (m.result === 'L') out.l++; else if (m.result === 'Push') out.p++; else { out.pending!++; continue } out.net! += Number(m.net) || 0 }
    return out })();
  return <><div className="gm-tiles-label">{days.length > 1 ? 'RUNNING 7 DAYS' : days[0] === data?.date ? 'TODAY' : new Date(days[0] + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).toUpperCase()}</div><div className="gm-tiles">
    {/* Boss 12/13 10:40 PM: Crew Locks box removed ("yall shit is worthless at this point"); White Lion box added */}
    <Tile icon={icons.short} name="Shortlist" r={fromList(lists.short)} go={onOpen && (() => onOpen('The Hit List', 'the-shortlist'))} />
    <Tile icon={icons.dog} name="The Hit List" r={fromList(lists.dog)} go={onOpen && (() => onOpen('The Hit List'))} />
    <Tile icon={<img src="art/den-lion.webp" alt="" style={{ width: 34, height: 34, objectFit: 'contain' }} />} name="White Lion" r={wl} />
    <Tile icon={icons.den} name="King of the Jungle" r={denRec} go={onOpen && (() => onOpen('King of the Jungle'))} />
    <Tile icon={<KitchenAppliances size={30} />} name="The Kitchen" r={kitRec} go={onOpen && (() => onOpen('Cooking in the Kitchen'))} />
  </div></>;
}
