// Numbers Don't Lie, cut down (MOCKUP for Boss 12/17 6:13 AM: "more concise and to the point... everywhere and nowhere at the same time"; not live).
// Four answers, in order: who to ride, who's making money, what's cashing, does it help when they agree. The old page had 16 sections. No glows.
import { useEffect, useState } from 'react';
import { topSpots, LANES, CREW6, type Book, type Play, type Rec, type Spot } from './ndlbook.ts';
import { CREW, minus } from './slips.tsx';
import { usd } from './predprey.tsx';
import { useFinals } from './livefinals.ts';

const RANGES: [string, string, string][] = [['7', 'Last 7 days', 'Last 7'], ['30', 'Last 30 days', 'Last 30'], ['all', 'All time', 'All time']], SPORTS = ['All', 'CBB', 'NBA', 'NFL', 'CFB'];
const NAME: Record<string, string> = { 'Hova Da God': 'Hova', 'Nino Brown': 'Nino', "G' Money": 'G’ Money', 'Tommy Sharp': 'Tommy', 'Uncle Paulie': 'Paulie', 'Big Tony': 'Big Tony' };
const face = (n: string) => 'art/face-' + (n === 'Johnny Biz' ? 'johnny' : CREW.find(c => c[0] === n)![2]) + '.webp?v=2';
const sum = (rs: Rec[]): Rec => rs.reduce((a, r) => ({ w: a.w + r.w, l: a.l + r.l, p: a.p + r.p, net: a.net + r.net }), { w: 0, l: 0, p: 0, net: 0 });
const n = (r: Rec) => r.w + r.l, rc = (r: Rec) => r.w.toLocaleString() + '–' + r.l.toLocaleString(), pct = (r: Rec) => n(r) ? Math.round(100 * r.w / n(r)) + '%' : '–', tone = (x: number) => x > 0 ? 'green' : x < 0 ? 'red' : '';
const laneSay = (l: string) => l.replace('ML', 'moneyline').replace(/^[A-Z](?!L)/, c => c.toLowerCase());
const and = (xs: string[]) => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
const Faces = ({ names }: { names: string[] }) => <span className="nd-faces">{names.map(x => <img key={x} src={face(x)} alt={NAME[x]} title={NAME[x]} />)}</span>;
const short = (c: number) => Math.abs(c) >= 1e6 ? (c < 0 ? '−' : '+') + '$' + (Math.abs(c) / 1e5).toFixed(1) + 'K' : usd(c);
const price = (o: number | null) => o == null ? '' : o > 0 ? '+' + o : minus(o);

function Plays({ ps, faces }: { ps: Play[]; faces?: boolean }) {
  return <ul className="nd-plays">{ps.map((p, i) => <li key={i}><div><b>{p.pick.replace(/-(?=\d)/g, '−')}</b><small>{p.sport}, {p.matchup}</small></div>{faces && <Faces names={p.names} />}<span>{p.result ? (p.result === 'W' ? '✓ Won' : p.result === 'L' ? '✕ Lost' : 'Push') : price(p.odds)}</span></li>)}</ul>;
}
function Receipt({ good, spots, book }: { good: boolean; spots: Spot[]; book: Book }) {
  const [open, setOpen] = useState(''), all = book.range === 'all';
  const on = (s: Spot) => book.tonight.filter(t => t.sport === s.sport && t.lane === s.lane && s.names.every(x => t.names.includes(x)));
  const rows = spots.map(s => ({ s, t: on(s) })).sort((a, b) => Number(!!b.t.length) - Number(!!a.t.length)).slice(0, 3);
  return <section className={'nd-rcpt ' + (good ? 'ride' : 'skip')}>
    <div className="nd-hd"><h2>{good ? 'Ride these' : 'Leave these alone'}</h2><p>{good ? 'Making money' : 'Losing money'}{all ? ' over the long haul' : ' now, and over the long haul too'}</p></div>
    {rows.map(({ s, t }) => { const k = s.names.join() + s.sport + s.lane; return <div className="nd-spot" key={k}>
      <Faces names={s.names} />
      <div className="nd-what"><b>{and(s.names.map(x => NAME[x]))} on {s.sport} {laneSay(s.lane)}</b><span>{rc(s.now)}, {pct(s.now)}{!all && <> <small>All time {rc(s.all)}, {usd(s.all.net)}</small></>}</span></div>
      <strong>{usd(s.now.net)}</strong>
      {t.length > 0 && <button type="button" aria-expanded={open === k} onClick={() => setOpen(open === k ? '' : k)}>{t.length} on tonight’s card<i aria-hidden="true">{open === k ? '−' : '+'}</i></button>}
      {open === k && <Plays ps={t} />}
    </div> })}
    {!rows.length && <p className="nd-none">{good ? 'Nobody is hot and up over the long haul here.' : 'Nobody is cold and down over the long haul here.'} Try another sport or more days.</p>}
  </section>;
}

export default function Numbers2({ revision }: { revision?: any }) {
  const [range, setRange] = useState('30'), [sport, setSport] = useState('All'), [book, setBook] = useState<Book | null>(null), [err, setErr] = useState(''), [who, setWho] = useState(''), [cell, setCell] = useState('');
  const beat = useFinals();
  useEffect(() => { let on = true; fetch('/api/ndlbook?range=' + range).then(r => r.json()).then(v => { if (!on) return; if (v?.cells) { setBook(v); setErr('') } else setErr(v?.error || 'no numbers came back') }).catch(e => on && setErr(String(e?.message || e))); return () => { on = false } }, [range, revision, beat]);
  if (err && !book) return <p className="slp-none">The numbers didn’t load: {err}</p>;
  if (!book) return <p className="slp-none">Running the numbers…</p>;
  const ok = (s: string) => sport === 'All' || s === sport, cs = book.cells.filter(c => ok(c.sport)), crew = sum(cs.map(c => c.now)), span = RANGES.find(r => r[0] === book.range)![1];
  const rank = CREW6.map(a => ({ a, r: sum(cs.filter(c => c.who === a).map(c => c.now)) })).filter(x => n(x.r)).sort((x, y) => y.r.net - x.r.net), hi = Math.max(0, ...rank.map(x => x.r.net)), lo = Math.max(0, ...rank.map(x => -x.r.net)), wide = hi + lo || 1, axis = 100 * lo / wide;
  const you = sum(book.boss.filter(b => ok(b.sport)).map(b => b.now)), cols = SPORTS.slice(1).filter(s => ok(s) && book.cells.some(c => c.sport === s));
  const at = (s: string, l: string) => sum(book.cells.filter(c => c.sport === s && c.lane === l).map(c => c.now)), [cs0, cl0] = cell.split('|'), shown = cell && cols.includes(cs0);
  const agree = [1, 2, 3, 4, 5].map(k => ({ k, r: sum(book.agree.filter(a => a.n === k && ok(a.sport)).map(a => a.now)) })).filter(x => n(x.r));
  const lanesOf = (a: string) => cs.filter(c => c.who === a && c.lane !== 'Other' && n(c.now) >= Math.min(10, book.min)).sort((x, y) => y.now.net - x.now.net);
  return <section className="slips gmx nd">
    <h2 className="jg-title">Numbers Don’t Lie</h2>
    <div className="nd-pick"><div className="gmx-tabs" role="group" aria-label="How far back">{RANGES.map(([k, , t]) => <button key={k} type="button" aria-pressed={range === k} onClick={() => setRange(k)}>{t}</button>)}</div>
      <div className="gmx-tabs" role="group" aria-label="Choose sport">{SPORTS.map(s => <button key={s} type="button" aria-pressed={sport === s} onClick={() => setSport(s)}>{s}</button>)}</div></div>
    <div className="nd-two"><Receipt good spots={topSpots(book.spots, true, sport)} book={book} /><Receipt good={false} spots={topSpots(book.spots, false, sport)} book={book} /></div>

    <h2 className="gmx-h">Who’s making money <span>{span}</span></h2>
    <ol className="nd-rank">{rank.map(({ a, r }) => { const L = lanesOf(a), b = L[0], z = L[L.length - 1]; return <li key={a}><button type="button" aria-expanded={who === a} onClick={() => setWho(who === a ? '' : a)}>
      <img src={face(a)} alt="" /><span className="nd-nm"><b>{NAME[a]}</b><small>{rc(r)}, {pct(r)}</small></span><span className="nd-bar" aria-hidden="true"><i className={r.net < 0 ? 'dn' : 'up'} style={{ width: 100 * Math.abs(r.net) / wide + '%', [r.net < 0 ? 'right' : 'left']: (r.net < 0 ? 100 - axis : axis) + '%' }} /><u style={{ left: axis + '%' }} /></span><strong className={tone(r.net)}>{usd(r.net)}</strong></button>
      {who === a && <div className="nd-more">{b && b.now.net > 0 && <p><span>Best at</span><b>{b.sport} {laneSay(b.lane)}</b><em className="green">{rc(b.now)}, {usd(b.now.net)}</em></p>}{z && z.now.net < 0 && <p><span>Worst at</span><b>{z.sport} {laneSay(z.lane)}</b><em className="red">{rc(z.now)}, {usd(z.now.net)}</em></p>}{!L.length && <p><span>Not enough plays yet to say</span></p>}</div>}</li> })}</ol>
    <p className="nd-sum"><span>Whole crew <b>{rc(crew)}</b> <b className={tone(crew.net)}>{usd(crew.net)}</b></span>{n(you) > 0 && <span><img src={face('Johnny Biz')} alt="" />Your real tickets <b>{rc(you)}</b> <b className={tone(you.net)}>{usd(you.net)}</b></span>}</p>

    <h2 className="gmx-h">What’s cashing <span>Tap a box to see who</span></h2>
    <div className="nd-grid" style={{ gridTemplateColumns: 'minmax(74px,1.1fr) repeat(' + cols.length + ',minmax(0,1fr))' }}><span />{cols.map(s => <b key={s}>{s}</b>)}
      {LANES.map(l => [<b className="nd-lane" key={l}>{l}</b>, ...cols.map(s => { const r = at(s, l), k = s + '|' + l, thin = n(r) < book.min; return n(r) ? <button key={k} type="button" className={thin ? 'thin' : r.net > 0 ? 'up' : 'dn'} aria-pressed={cell === k} aria-label={s + ' ' + l + ', ' + pct(r) + ', ' + usd(r.net)} onClick={() => setCell(cell === k ? '' : k)}><strong>{pct(r)}</strong><small>{short(r.net)}</small></button> : <span className="nd-no" key={k}>–</span> })])}</div>
    {shown && <div className="nd-cell"><h3>{cs0} {laneSay(cl0)}</h3><ul>{book.cells.filter(c => c.sport === cs0 && c.lane === cl0).sort((a, b) => b.now.net - a.now.net).map(c => <li key={c.who}><img src={face(c.who)} alt="" /><b>{NAME[c.who]}</b><span>{rc(c.now)}, {pct(c.now)}</span><em className={tone(c.now.net)}>{usd(c.now.net)}</em></li>)}</ul>
      {(() => { const t = book.tonight.filter(x => x.sport === cs0 && x.lane === cl0); return t.length ? <><h3>On tonight’s card</h3><Plays ps={t} faces /></> : <p>None of these on tonight’s card yet.</p> })()}</div>}
    <p className="nd-note">Green is making money, burgundy is losing it. A gray box has under {book.min} plays, so don’t trust it yet.</p>

    <h2 className="gmx-h">When they agree <span>Each game counted once</span></h2>
    <div className="nd-agree">{agree.map(({ k, r }) => <div key={k} className={n(r) < book.min ? 'thin' : r.net > 0 ? 'up' : 'dn'}><span>{k === 1 ? 'Alone' : k === 5 ? '5 or more' : k + ' agree'}</span><strong>{pct(r)}</strong><small>{rc(r)}</small><b>{usd(r.net)}</b></div>)}</div>
  </section>;
}
