// Boss 12/1: badges. Red count on the bell when a bet goes final or the board is ready.
// Also puts the count on the app icon (installed app) and pops a phone/desktop notification if Boss allowed them.
import { useEffect, useRef, useState } from 'react';
import { api } from './adapter.ts';
import { Bell } from './lucide.tsx';
const KEY = 'lcn-seen-alert';
const seen = () => { try { return Number(localStorage.getItem(KEY) || 0) } catch { return 0 } };
const b64 = (k: string) => { const p = '='.repeat((4 - k.length % 4) % 4), r = atob((k + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))) };
// Real phone push (works with the app closed). iPhone: the app must be added to the Home Screen and opened from there.
export async function subscribePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('This browser can\'t do push. On iPhone: Share → Add to Home Screen, then open LCN from the home screen icon.');
  const reg = await navigator.serviceWorker.register('sw.js?v=3', { updateViaCache: 'none' }); try { await reg.update() } catch { } await navigator.serviceWorker.ready;
  const { key } = await api('push_key');
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) });
  await api('push_sub', { ...sub.toJSON(), ua: navigator.userAgent });
}
const when = (t: string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' });
export default function Alerts() {
  const [rows, setRows] = useState<any[]>([]), [open, setOpen] = useState(false), [perm, setPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'denied');
  const last = useRef(seen());
  const fresh = rows.filter(r => Number(r.id) > seen());
  useEffect(() => {
    let dead = false;
    const check = async () => {
      try {
        const all: any[] = await api('alerts'); if (dead || !Array.isArray(all)) return; const r = all.slice(0, 5); setRows(r); // Boss 12/1: bell keeps the last 5 only
        const top = Math.max(0, ...r.map(x => Number(x.id)));
        const newOnes = r.filter(x => Number(x.id) > last.current);
        if (false && newOnes.length) {
          try { const reg = await navigator.serviceWorker?.getRegistration(); newOnes.slice(0, 3).forEach(x => reg ? reg.showNotification(x.title, { body: x.body, icon: 'icon-192.png', tag: 'lcn-' + x.id }) : new Notification(x.title, { body: x.body, icon: 'icon-192.png' })) } catch { }
        }
        last.current = Math.max(last.current, top);
        const n = r.filter(x => Number(x.id) > seen()).length;
        try { n ? (navigator as any).setAppBadge?.(n) : (navigator as any).clearAppBadge?.() } catch { }
      } catch { }
    };
    check(); const t = setInterval(check, 60000); document.addEventListener('visibilitychange', check);
    return () => { dead = true; clearInterval(t); document.removeEventListener('visibilitychange', check) };
  }, []);
  const toggle = () => {
    const o = !open; setOpen(o);
    if (o && rows.length) { const top = Math.max(0, ...rows.map(x => Number(x.id))); try { localStorage.setItem(KEY, String(top)); (navigator as any).clearAppBadge?.() } catch { } }
  };
  const [pmsg, setPmsg] = useState('');
  const allow = async () => { try { const p = await Notification.requestPermission(); setPerm(p); if (p !== 'granted') { setPmsg('Blocked. Turn notifications on for LCN in your phone settings.'); return } await subscribePush(); setPmsg('✅ Pop-ups are on for this device.') } catch (e: any) { setPmsg(String(e.message || e)) } };
  useEffect(() => { if (typeof Notification !== 'undefined' && Notification.permission === 'granted') subscribePush().catch(() => { }) }, []);
  return <div className="lcn-alerts">
    <button className="icon-button lcn-bell" aria-label={fresh.length ? fresh.length + ' new alerts' : 'Alerts'} onClick={toggle}><Bell size={17} />{fresh.length > 0 && <em className="unread-dot bell-dot">{fresh.length}</em>}</button>
    {open && <div className="lcn-alert-list" role="dialog" aria-label="Alerts">
      <div className="lcn-alert-head"><b>BADGES</b><button className="text-button" onClick={() => setOpen(false)}>Close</button></div>
      {perm !== 'granted' && <button className="text-button lcn-allow" onClick={allow}>Turn on pop-up badges for this device</button>}{pmsg && <p className="muted lcn-pmsg">{pmsg}</p>}
      {rows.length ? rows.map(r => <div key={r.id} className={'lcn-alert ' + r.kind + (Number(r.id) > last.current ? '' : '')}><div><strong>{r.title}</strong><span>{r.body}</span></div><time>{when(r.at)}</time></div>) : <p className="muted">No badges yet. Finals and board-ready alerts land here.</p>}
    </div>}
  </div>;
}
