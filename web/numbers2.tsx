// Numbers Don't Lie, cut down (LIVE 12/17, Boss 7:01 AM; asked 6:13 AM: "more concise and to the point... everywhere and nowhere at the same time").
// Two answers: who to ride or leave alone (with tonight's games), and who's making money. He cut the bet-type grid and the agree strip 6:29 AM; agreement moved to Get Money as flags. The old page had 16 sections. No glows.
import { useEffect, useState } from 'react';
import { topSpots, CREW6, type Book, type Play, type Rec, type Spot } from './ndlbook.ts';
import { CREW, minus } from './slips.tsx';
import { usd } from './predprey.tsx';
import { useFinals } from './livefinals.ts';
import { sameTeam } from '../src/lib/den-lines';
import { Team } from './slips.tsx';
import { SPORT_EMOJI } from './sportemoji.ts';
import { teamOf, ouOf } from './shortlist.tsx';
import { useLiveData, findGame, pickMargin, type Game } from './live.tsx';
import { timeText } from './getmoney.tsx';

const RANGES: [string, string, string][] = [['7', 'Last 7 days', 'Last 7'], ['30', 'Last 30 days', 'Last 30'], ['all', 'All time', 'All time']], SPORTS = ['All', 'CBB', 'NBA', 'NFL', 'CFB'];
const NAME: Record<string, string> = { 'Hova Da God': 'Hova', 'Nino Brown': 'Nino', "G' Money": 'G’ Money', 'Tommy Sharp': 'Tommy', 'Uncle Paulie': 'Paulie', 'Big Tony': 'Big Tony' };
const face = (n: string) => 'art/face-' + (n === 'Johnny Biz' ? 'johnny' : CREW.find(c => c[0] === n)![2]) + '.webp?v=2';
const sum = (rs: Rec[]): Rec => rs.reduce((a, r) => ({ w: a.w + r.w, l: a.l + r.l, p: a.p + r.p, net: a.net + r.net }), { w: 0, l: 0, p: 0, net: 0 });
const n = (r: Rec) => r.w + r.l, rc = (r: Rec) => r.w.toLocaleString() + '–' + r.l.toLocaleString(), pct = (r: Rec) => n(r) ? Math.round(100 * r.w / n(r)) + '%' : '–', tone = (x: number) => x > 0 ? 'green' : x < 0 ? 'red' : '';
const laneSay = (l: string) => l.replace('ML', 'moneyline').replace(/^[A-Z](?!L)/, c => c.toLowerCase());
const and = (xs: string[]) => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
const price = (o: number | null) => o == null ? '' : o > 0 ? '+' + o : minus(o);

// Boss 12/17 6:29 AM: the full pictures (the dog by his house with the money in it) next to every Ride / Leave alone spot. Big Tony took over Vinny's old file name.
const PIC: Record<string, string> = { 'Hova Da God': 'hova', 'Nino Brown': 'nino', "G' Money": 'g', 'Tommy Sharp': 'sharps', 'Uncle Paulie': 'paulie', 'Big Tony': 'rithmm' };
const Pics = ({ names }: { names: string[] }) => <div className={'nd-pics n' + names.length}>{names.map(x => <img key={x} src={'art/ndl-' + PIC[x] + '.webp?v=2'} alt={NAME[x]} />)}</div>;
/** Tonight's games for one spot: tip time, badges on both teams (fade badges sit on the team you fade), line, and the score once it's going. */
function Plays({ ps, games }: { ps: Play[]; games: Record<string, Game> }) {
  const xs = ps.map(p => ({ p, g: findGame(games, p.sport, p.matchup) as Game | null })).sort((a, b) => String(a.g?.start || 'z').localeCompare(String(b.g?.start || 'z')) || a.p.matchup.localeCompare(b.p.matchup));
  return <ul className="nd-plays">{xs.map(({ p, g }, i) => { const ou = ouOf(p.pick), team = teamOf(p.pick), ends = p.matchup.split(/\s+at\s+/), road = sameTeam(team, ends[0] || ''), opp = road ? ends[1] : ends[0], line = (p.pick.match(/(ML|[+-]?\d+(?:\.\d+)?)\s*$/) || [])[1] || '', m = p.result ? pickMargin(p.pick, p.market, g) : null;
    const on = g && g.state !== 'pre';
    return <li key={i}><div className="slp-when"><span className="slp-ball" aria-hidden="true">{SPORT_EMOJI[p.sport]}</span><span className={'slp-tag ' + p.sport}>{p.sport}</span><b>{g?.state === 'in' ? g.detail : g?.state === 'post' ? 'Final' : g?.start ? timeText(g.start) : 'Time not posted'}</b></div>
      <div className="nd-game"><div>{ou ? <><b className="nd-team"><Team name={(ou === 'over' ? 'Over ' : 'Under ') + line} sport={p.sport} date={p.date} /></b><small><Team name={ends[0] || ''} sport={p.sport} date={p.date} /> at <Team name={ends[1] || ''} sport={p.sport} date={p.date} /></small></>
        : <><b className="nd-team"><Team name={team} sport={p.sport} date={p.date} />{p.result && <> {minus(line)}</>}</b><small>{road ? 'at ' : 'vs '}<Team name={opp || ''} sport={p.sport} date={p.date} fadeOnly /></small></>}
        {on && <small className="nd-score">{g!.awayAbbr} {g!.as}, {g!.homeAbbr} {g!.hs}</small>}</div>
      <span className="nd-ln">{p.result ? <><strong>{p.result === 'W' ? '✓' : p.result === 'L' ? '✕' : '∞'}</strong><small>{p.result === 'Push' ? 'Push' : (p.result === 'W' ? 'Won' : 'Lost') + (m == null ? '' : ' by ' + Math.abs(m))}</small></> : <>{!ou && <strong>{minus(line)}</strong>}<small>{price(p.odds)}</small></>}</span></div></li> })}</ul>;
}
function Receipt({ good, spots, book }: { good: boolean; spots: Spot[]; book: Book }) {
  const [open, setOpen] = useState(''), all = book.range === 'all', { games } = useLiveData(book.date, 120000);
  const on = (s: Spot) => book.tonight.filter(t => t.sport === s.sport && t.lane === s.lane && s.names.every(x => t.names.includes(x)));
  const rows = spots.map(s => ({ s, t: on(s) })).sort((a, b) => Number(!!b.t.length) - Number(!!a.t.length)).slice(0, 3);
  return <section className={'nd-rcpt ' + (good ? 'ride' : 'skip')}>
    <div className="nd-hd"><h2>{good ? 'Ride these' : 'Leave these alone'}</h2><p>{good ? 'Making money' : 'Losing money'}{all ? ' over the long haul' : ' now, and over the long haul too'}</p></div>
    {rows.map(({ s, t }) => { const k = s.names.join() + s.sport + s.lane; return <div className="nd-spot" key={k}>
      <Pics names={s.names} />
      <div className="nd-what"><b>{and(s.names.map(x => NAME[x]))} on {s.sport} {laneSay(s.lane)}</b><span>{rc(s.now)}, {pct(s.now)}{!all && <> <small>All time {rc(s.all)}, {usd(s.all.net)}</small></>}</span></div>
      <strong>{usd(s.now.net)}</strong>
      {t.length > 0 && <button type="button" aria-expanded={open === k} onClick={() => setOpen(open === k ? '' : k)}>{t.length} on tonight’s card<i aria-hidden="true">{open === k ? '−' : '+'}</i></button>}
      {open === k && <Plays ps={t} games={games} />}
    </div> })}
    {!rows.length && <p className="nd-none">{good ? 'Nobody is hot and up over the long haul here.' : 'Nobody is cold and down over the long haul here.'} Try another sport or more days.</p>}
  </section>;
}

export default function Numbers2({ revision }: { revision?: any }) {
  const [range, setRange] = useState('30'), [sport, setSport] = useState('All'), [book, setBook] = useState<Book | null>(null), [err, setErr] = useState(''), [who, setWho] = useState('');
  const beat = useFinals();
  useEffect(() => { let on = true; fetch('/api/ndlbook?range=' + range).then(r => r.json()).then(v => { if (!on) return; if (v?.cells) { setBook(v); setErr('') } else setErr(v?.error || 'no numbers came back') }).catch(e => on && setErr(String(e?.message || e))); return () => { on = false } }, [range, revision, beat]);
  if (err && !book) return <p className="slp-none">The numbers didn’t load: {err}</p>;
  if (!book) return <p className="slp-none">Running the numbers…</p>;
  const ok = (s: string) => sport === 'All' || s === sport, cs = book.cells.filter(c => ok(c.sport)), crew = sum(cs.map(c => c.now)), span = RANGES.find(r => r[0] === book.range)![1];
  const rank = CREW6.map(a => ({ a, r: sum(cs.filter(c => c.who === a).map(c => c.now)) })).filter(x => n(x.r)).sort((x, y) => y.r.net - x.r.net), hi = Math.max(0, ...rank.map(x => x.r.net)), lo = Math.max(0, ...rank.map(x => -x.r.net)), wide = hi + lo || 1, axis = 100 * lo / wide;
  const you = sum(book.boss.filter(b => ok(b.sport)).map(b => b.now));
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
  </section>;
}
