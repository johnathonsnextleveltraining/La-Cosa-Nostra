// Boss 12/9: day cards with the record + money for each day (same look as the Shortlist / Get Money).
// Used on King of the Jungle and Cooking in the Kitchen in place of the TONIGHT / LAST NIGHT switch.
export type DayRec = { date: string; w: number; l: number; p: number; pend: number; up?: number; net: number };
const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
const tone = (n: number) => n > 0 ? 'green' : n < 0 ? 'red' : '';
const label = (d: string, today: string) => d === today ? 'Today' : new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

// Boss 12/17 3:07 AM: the "Last N days" box looked like a button and did nothing. With onAll it opens every game from those days (sel = 'all').
export function DayStrip({ days, sel, onSel, onAll }: { days: DayRec[]; sel: string; onSel: (d: string) => void; onAll?: () => void }) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  const all = days.reduce((t, d) => ({ w: t.w + d.w, l: t.l + d.l, p: t.p + d.p, net: t.net + d.net }), { w: 0, l: 0, p: 0, net: 0 });
  const n = all.w + all.l;
  return <div className="sl-days ds-days">
    <button type="button" className={'sl-day ds-total' + (sel === 'all' ? ' on' : '') + (onAll ? ' go' : '')} disabled={!onAll} onClick={onAll} aria-pressed={onAll ? sel === 'all' : undefined} title={'All ' + days.length + ' days on the board'}>
      <span>Last {days.length} days</span>
      <b className={all.w > all.l ? 'green' : all.l > all.w ? 'red' : ''}>{n + all.p ? all.w + '–' + all.l + (all.p ? '–' + all.p : '') : '—'}</b>
      <small className={tone(all.net)}>{n ? usd(all.net) + ' · ' + Math.round(100 * all.w / n) + '%' : 'no plays'}</small>
    </button>
    {days.map(d => <button key={d.date} className={'sl-day' + (sel === d.date ? ' on' : '')} onClick={() => onSel(d.date)} aria-pressed={sel === d.date}>
      <span>{label(d.date, today)}</span>
      <b>{d.w + d.l + d.p ? d.w + '–' + d.l + (d.p ? '–' + d.p : '') : d.pend ? 'Live' : '—'}</b>
      <small className={tone(d.net)}>{d.w + d.l ? usd(d.net) + (d.pend ? ' · ' + d.pend + ' live' : '') : d.pend ? d.pend + ' live' : d.up ? d.up + ' on deck' : 'no plays'}</small>
    </button>)}
  </div>;
}
export const SportTag = ({ sport }: { sport: string }) => <span className="sl-sport">{sport}</span>;
