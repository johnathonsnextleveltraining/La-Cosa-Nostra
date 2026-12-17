// Mockup only (not in the live app): the cut-down Numbers Don't Lie on the book as of 12/17 6:20 AM.
const T0 = Date.parse('2026-12-17T12:20:00Z'), RD = Date, s0 = RD.now();
(window as any).Date = class extends RD { constructor(...a: any[]) { if (a.length) super(...(a as [any])); else super(T0 + RD.now() - s0) } static now() { return T0 + RD.now() - s0 } };
const real = window.fetch.bind(window); let d: any;
const hook = () => { const mine = async (u: any, i?: any) => { const url = String(u?.url || u); if (url.includes('/api/ndlbook')) { d ||= real('data.json').then(r => r.json()); return new Response(JSON.stringify((await d)[new URL(url, 'http://x').searchParams.get('range')!])) } if (/espn\.com|\/rpc\//.test(url)) return new Response('{"events":[]}'); return real(u, i) }; (window as any).fetch = mine };
hook();
import('./numbers2.tsx').then(async ({ default: N }) => { hook(); const { createRoot } = await import('react-dom/client'); createRoot(document.getElementById('root')!).render(<main><img className="pv-ban" src="art/banner-ndl.webp" alt="The crew in stripes along the fence" /><div className="pv"><N /></div></main>) });
