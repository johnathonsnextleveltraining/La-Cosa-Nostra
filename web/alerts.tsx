// Boss 12/1: badges. Red count on the bell when a bet goes final or the board is ready.
// Also puts the count on the app icon (installed app) and pops a phone/desktop notification if Boss allowed them.
import { useEffect, useRef, useState } from 'react';
import { api } from './adapter.ts';
import { Bell } from './lucide.tsx';
const KEY = 'lcn-seen-alert';
const seen = () => { try { return Number(localStorage.getItem(KEY) || 0) } catch { return 0 } };
const when = (t: string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' });
export default function Alerts() {
  const [rows, setRows] = useState<any[]>([]), [open, setOpen] = useState(false), [perm, setPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'denied');
  const last = useRef(seen());
  const fresh = rows.filter(r => Number(r.id) > seen());
  useEffect(() => {
    let dead = false;
    const check = async () => {
      try {
        const r: any[] = await api('alerts'); if (dead || !Array.isArray(r)) return; setRows(r);
        const top = Math.max(0, ...r.map(x => Number(x.id)));
        const newOnes = r.filter(x => Number(x.id) > last.current);
        if (newOnes.length && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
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
  const allow = async () => { try { setPerm(await Notification.requestPermission()) } catch { } };
  return <div className="lcn-alerts">
    <button className="icon-button lcn-bell" aria-label={fresh.length ? fresh.length + ' new alerts' : 'Alerts'} onClick={toggle}><Bell size={17} />{fresh.length > 0 && <em className="unread-dot bell-dot">{fresh.length}</em>}</button>
    {open && <div className="lcn-alert-list" role="dialog" aria-label="Alerts">
      <div className="lcn-alert-head"><b>BADGES</b><button className="text-button" onClick={() => setOpen(false)}>Close</button></div>
      {perm !== 'granted' && typeof Notification !== 'undefined' && <button className="text-button lcn-allow" onClick={allow}>Turn on pop-up badges for this device</button>}
      {rows.length ? rows.map(r => <div key={r.id} className={'lcn-alert ' + r.kind + (Number(r.id) > last.current ? '' : '')}><div><strong>{r.title}</strong><span>{r.body}</span></div><time>{when(r.at)}</time></div>) : <p className="muted">No badges yet. Finals and board-ready alerts land here.</p>}
    </div>}
  </div>;
}
