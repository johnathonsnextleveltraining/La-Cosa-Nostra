// freeze the clock on the night of the snapshot and answer every call from the saved copy
const RealDate = Date, T0 = RealDate.parse((window as any).NIGHT || '2026-12-17T01:46:00Z'), start = RealDate.now();
class D extends RealDate { constructor(...a: any[]) { if (a.length) super(...(a as [any])); else super(T0 + RealDate.now() - start) } static now() { return T0 + RealDate.now() - start } }
(window as any).Date = D;
const real = window.fetch.bind(window); let fx: Promise<any> | null = null;
const old = (f: any, url: string) => { const d = (url.match(/dates=(\d{8})/) || [])[1]; if (!d) return []; const day = d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6), sp = url.includes('/nba/') ? 'NBA' : url.includes('mens-college') ? 'CBB' : url.includes('/nfl/') ? 'NFL' : 'CFB'; const ab = (t: string) => t.split(' ')[0].slice(0, 5).toUpperCase();
  return f.ats_final.filter((r: any[]) => r[0] === day && r[1] === sp).map((r: any[]) => ({ date: '', status: { period: 4, type: { state: 'post', shortDetail: 'Final' } }, competitions: [{ competitors: [{ homeAway: 'home', score: String(r[5]), team: { displayName: r[3], abbreviation: ab(r[3]), location: loc(r[3]) } }, { homeAway: 'away', score: String(r[4]), team: { displayName: r[2], abbreviation: ab(r[2]), location: loc(r[2]) } }] }] })) };
const loc = (t: string) => t.replace(/ (Blue Hens|Delta Devils|Black Knights|Fighting Illini|Golden Eagles|Red Storm|Golden Flashes|Blue Devils|Tar Heels|Mean Green|Big Red|Yellow Jackets|\S+)$/, '');
const load = () => fx ||= real('data.json').then(r => r.json());
const j = (v: any) => new Response(JSON.stringify(v), { headers: { 'content-type': 'application/json' } });
(window as any).fetch = async (u: any, init?: any) => {
  const url = String(u?.url || u);
  if (url.includes('/rpc/')) { const f = await load(), { op, args } = JSON.parse(init.body); if (op === 'sig') return j({ count: f.picks.length, max: 'x', now: '2026-12-17T01:46:00Z' }); if (op === 'revision') return j({ revision: 1 }); if (op === 'picks_after') return j(args?.after ? [] : f.picks); if (op === 'picks_since') return j([]); return j(f[op] ?? []) }
  if (url.includes('site.api.espn.com')) { const f = await load(); return j(url.includes('/rankings') ? { rankings: [] } : { events: url.includes('20261216') ? (url.includes('/nba/') ? f.espn.NBA : url.includes('mens-college') ? f.espn.CBB : []) : old(f, url) }) }
  return real(u, init);
};
