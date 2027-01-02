// Boss 12/30 6:42 AM: "when I open up the badge I want to know what the rule is and when we updated it and why we updated it."
// One entry per badge: the rule AS IT IS TODAY, the last day the rule changed, and why. Record<Kind,...> on purpose: a new badge will not type-check without its paperwork.
// RULE: any time a badge rule changes, change its entry here in the same commit (rule + on + why). `first: true` = the rule has not changed since the badge was made.
import { useBadgeMarks, useBadgeOld, type Kind } from './badges.ts';

// EDIT HISTORY (Boss 12/30 7:17 AM: "after we edit the badge, I want the badge's record from when we edited it"): the record since `on` is counted live off the graded games.
// When a rule changes: move the old { on, what } into `past` (newest first), then set the new rule + on + why. Date-gate the new rule in adapter.ts so games before the edit keep the old rule;
// only list a past edit here if its games really were graded under the rule of that day.
type Log = { rule: string; on: string; why: string; first?: boolean; past?: { on: string; what: string }[] };
const T3 = 'Boss put targets on the college spots that held up in the three-year research.';
export const BADGE_LOG: Record<Kind, Log> = {
  lion: { rule: 'A Predator (a team covering 76% or more this season) is on the road and getting points. Bet the team with the lion.', on: '2026-12-15', why: 'Road Predators getting points were 36-26 this season. The ones laying points were 26-39, so those got cut.' },
  zebra: { rule: 'The zebra is the Prey: a home team covering 25% or less this season. It only counts when that team is the favorite or getting 6.5 or less. Bet the OTHER team.', on: '2026-12-15', why: 'Fading the Prey was 33-28 when it was the favorite and 20-12 as a dog of 6.5 or less. When it was getting 7 or more it was 6-13, so those got cut.' },
  wlion: { rule: 'College basketball. One of the three best home matchups of the day in the Lions Den (the home team covers at home, the road team doesn’t cover on the road), and the road team is favored or getting less than 5. Bet the road team.', on: '2027-01-01', why: 'Your call at the meeting. Close games were 30-10 this season. Road dogs getting 15 or more were 3-8 the last two weeks, and the worst-road-team half had cooled off, so both came off.', past: [{ on: '2026-12-13', what: 'Best home or worst road matchups, any road team except a favorite of 3.5 or less.' }] },
  blion: { rule: 'College basketball. Nino is on the road team in one of the old white lion spots (the three best home or three worst road matchups of the day, no road favorite of 3.5 or less). Bet that team.', on: '2026-12-21', first: true, why: 'With Nino on that team it was 34-14. With Nino against it, just 17-15. The white lion got a new rule on 1/1, this one stayed the same.' },
  bone: { rule: 'One of the three worst home matchups of the day in the Lions Den. Bet the road team.', on: '2026-12-13', why: 'Tightened to road teams getting points.' },
  steak: { rule: 'Rides teams on a covering streak, for games before 12/14 only. The same spots are the Rabbit now, and that one is a fade.', on: '2026-12-24', why: 'Riding these spots was 78-44 before 12/14, then 11-19 after.' },
  rabbit: { rule: 'FADE. Three spots: a college team that covered its last 2 as a dog on a neutral court, a college team above .500 that covered its last 3 and is now a road favorite, or an NBA road favorite that covered its last 2. Bet the OTHER team.', on: '2026-12-24', first: true, why: 'These were the Tiger spots. Riding them went 11-19 after 12/14, so we flipped them.' },
  tonyjail: { rule: 'FADE. Big Tony is on a college basketball dog getting under 5. Bet the OTHER team.', on: '2026-12-24', first: true, why: 'Betting against Tony there was 27-10. Since 12/29, if Tommy’s Dogs lands on the same team, this one wins and Tommy’s Dogs comes off.' },
  pgood: { rule: 'Paulie at his best. NBA: he’s on a dog with 51 to 59% of the tickets. NFL: he’s on a home favorite’s moneyline with 80% or more of the tickets, -300 or better. Bet Paulie’s team.', on: '2027-01-02', first: true, why: 'You wanted only the spots over 70% to show. The NBA dogs were 29-11 this season and the NFL moneylines were 12-3.' },
  pbad: { rule: 'FADE. NBA. Paulie is on a favorite with 60 to 69% of the tickets. Bet the OTHER team.', on: '2027-01-02', first: true, why: 'Betting against him there was 47-28 this season and 22-12 the last two weeks. Before this we just threw those picks out.' },
  tgood: { rule: 'College football. Tommy is on a home favorite laying under 4, no neutral sites. Bet Tommy’s team.', on: '2027-01-02', first: true, why: 'It was 16-6 this season, his only spot over 70%. Bowls are on neutral fields, so it sleeps until next season.' },
  ninojail: { rule: 'FADE. Nino is laying 10 or more in the NBA. Bet the OTHER team.', on: '2026-12-24', first: true, why: 'The dog was 11-1 against Nino in that spot all season.' },
  trap: { rule: 'Retired. It was a college home favorite that won exactly 3 straight.', on: '2027-01-01', why: 'Betting that favorite was 62-74 all season and betting against it was only 54%, so there was nothing there either way.' },
  hog: { rule: 'College basketball. A team under .500 that missed its last 2 covers, missed the last one by 5 or more, and is getting points now. Only when it is alone or with one other badge. Bet that team.', on: '2026-12-29', why: 'Your call at the Monday meeting: Pumba comes off any team wearing two or more other badges.', past: [{ on: '2026-12-17', what: 'Had to miss its last cover by 5 or more.' }, { on: '2026-12-14', what: 'Started: any team that missed its last 2 covers.' }] },
  eleph: { rule: 'Retired. It was a college basketball favorite of 10 or more that just covered 2 straight, bet the dog.', on: '2027-01-01', why: 'It was 29-30 since we made it and 19-23 the last two weeks.' },
  shark: { rule: 'NBA. G is on a dog getting 5 or more, or on a favorite. Bet G’s team.', on: '2026-12-25', why: 'That spot was 166-106 over his history. It came out of the Fire count so we quit counting it twice. Since 12/29 it also beats Tommy’s Dogs when they are on opposite teams, unless Tommy locked his.' },
  spaniel: { rule: 'NBA. A road dog getting 10 or more when neither team played the night before. Bet the dog.', on: '2026-12-22', first: true, why: 'It was 26-12 this season when we made it, and 6-1 in the two weeks before.' },
  shep: { rule: 'Tommy’s money in his best spots. College and NBA: his moneyline dog at +100 to +149, or +400 and up (college bets the spread, NBA bets the moneyline). NFL: Tommy on a road favorite or a home dog, bet his spread.', on: '2026-12-29', why: 'It now steps aside when the Tony jail fade is on the same team, or when the Shark is on the other team in the NBA (unless Tommy locked it). You went with the one that is winning.', past: [{ on: '2026-12-15', what: 'Started: always stayed on, even against the Tony jail or the Shark.' }] },
  tpaul: { rule: 'Paulie’s side when 70 to 74% of the tickets are on it. College: any bet. NBA: spreads and totals only. No NFL.', on: '2026-12-14', first: true, why: 'That range was 78-45 when we made it. Exactly 75% was 16-19, so it stayed out. The icon turned into the blue flame on 12/15.' },
  cop: { rule: 'FADE. College basketball. Paulie is on a home favorite laying under 10 and Tommy is not on it with him. Bet the road dog.', on: '2026-12-21', why: 'The old police car got thrown out and rebuilt. This fade was 14-6 with Tommy off the favorite, and a coin flip at 19-17 with Tommy on it.' },
  bag: { rule: 'Retired. It was an NBA dog with Paulie and G together, or Nino and Tommy together.', on: '2027-01-01', why: 'It was 39-22 overall but 9-13 the last two weeks. You killed that version for now.' },
  bagb: { rule: 'Retired. It was a proven crew on the same side as another badge, dogs of 5 or more.', on: '2027-01-01', why: 'It went 5-12 the last two weeks, and stacked badges have been losing.' },
  whistle: { rule: 'NBA totals. An Under ref works the game with no Over ref: bet the Under. An Over ref works it with no Under ref: bet the Over.', on: '2026-12-23', why: 'Switched to this season’s ref records only. You said forget the last three years.' },
  fire: { rule: 'Two or more of these on the same side: Tommy lock, Paulie lock, Hova and Nino together, Tommy and Paulie together in the NFL, Nino and Paulie together in college basketball. Bet that team.', on: '2026-12-25', why: 'Took out anything that already has its own icon, so nothing gets counted twice. One flame alone was a coin flip (345-344). Two was 108-79.' },
  gorilla: { rule: 'A 3 for the money play where Nino is on the same side as Tommy. Bet that team.', on: '2026-12-29', why: 'Tommy and Nino together was our best pair when it started (32-24). Moved over to 3 for the money when Stacking Chips got retired.' },
  cklock: { rule: 'Tommy locked it, and Hova and Nino are both on the same team. Bet that team.', on: '2026-12-24', first: true, why: 'That stack was 29-18 when we gave it its own icon.' },
  ckshark: { rule: 'NBA. Tommy locked it, and G is on the same team as a dog getting 5 or more or as a favorite. Bet that team.', on: '2026-12-24', first: true, why: 'That stack was 8-3 when we gave it its own icon.' },
  cknfl: { rule: 'NFL. Hova, Nino, Tommy and Paulie are all on the same team. Bet that team.', on: '2026-12-24', first: true, why: 'All four together was 9-5 when we gave it its own icon.' },
  three: { rule: 'College football: Tommy and Paulie on the same favorite. College basketball: Paulie with 70 to 79% of the tickets, or Paulie on a dog under 5. NBA: Tommy with a 10 to 19 point money gap, or Tommy on a road dog getting 5 or more. The basketball plays need one more crew member on the same team. Spreads only, nothing 20 or more, 5 plays max.', on: '2027-01-01', why: 'You added the college football favorites. Tommy and Paulie were 15-5 together there since mid-November, and 8-1 the last two weeks.', past: [{ on: '2026-12-29', what: 'Started: the basketball spots only, when Stacking Chips got torn down.' }] },
  hit: { rule: 'A college target game where Paulie’s money is on the same side: either Tommy is on it with him, or his money runs 0 to 9 points over his tickets. 5 plays max.', on: '2026-12-13', first: true, why: 'It replaced the Dog Pound. You wanted five top targets with real money behind them.' },
  target: { rule: 'Southland, Big Sky, Summit and Big West conference games. The home team just got back from a road game on 2 days rest or less, and the visitor is on game two of a road trip. Bet the home team.', on: '2026-12-09', first: true, why: 'It was 45-23 over the last three seasons.' },
  tfade: { rule: 'UTRGV at home as a small favorite, right after a cover, or with a total under 145. Northern Colorado at home out of conference, laying 7 or more, or right after winning by 10 or more. Bet the road team.', on: '2026-12-09', first: true, why: 'The small-conference research kept showing those two teams not covering at home in those spots.' },
  tmaac: { rule: 'Any MAAC game with a total under 150: bet the Under. When a MAAC team is the home favorite: bet the road team.', on: '2026-12-29', why: 'The snowflake was marking the same games, so we folded it into this one. It was non-conference Unders only before that.', past: [{ on: '2026-12-13', what: 'Started: only MAAC teams against other conferences.' }] },
  tmhf: { rule: 'A MAAC home team laying 3.5 or less against a team from another conference. Bet the road team.', on: '2026-12-13', first: true, why: 'It was 15-7 over three seasons and 8-0 this season. You said it was the only MAAC favorite range you wanted.' },
  tsum: { rule: 'A Summit League team at home against a non-conference team. Bet the Over. Shuts off when Summit play starts January 7.', on: '2026-12-13', first: true, why: 'It was 69-44 over three seasons and 25-7 this season. Summit teams on the road were a coin flip, so they get nothing.' },
  tbrr: { rule: 'Two ranked Big Ten teams, not on a neutral court. Bet the road team.', on: '2026-12-13', first: true, why: T3 + ' This one was 23-7.' },
  tbhd: { rule: 'A ranked Big Ten team laying 7 or more on the road at an unranked conference team. Bet the ranked favorite.', on: '2026-12-14', why: 'It started out on the home dog and went 0-3 this season, so we flipped it to ride the favorite until that quits working.' },
  tbhd10: { rule: 'A Big Ten home team getting 10 or more in a conference game. Bet the home dog.', on: '2026-12-13', first: true, why: T3 + ' This one was 16-3.' },
  till: { rule: 'Illinois on the road, not a neutral court. Bet the Over.', on: '2026-12-13', first: true, why: T3 + ' This one was 22-9.' },
  tsecf: { rule: 'A ranked SEC home team laying 7 to 13.5 against an unranked conference team. Bet the home team.', on: '2026-12-13', first: true, why: T3 + ' This one was 42-20.' },
  tsec79: { rule: 'A ranked SEC team laying 7 to 9.5 against an unranked SEC team, home or away. Bet the favorite.', on: '2026-12-13', first: true, why: T3 + ' This one was 26-13.' },
  tsecm: { rule: 'Any SEC conference game in March, tournament included. Bet the Over.', on: '2026-12-13', first: true, why: T3 + ' This one was 76-35.' },
  talab: { rule: 'Alabama on the road, not a neutral court. Bet the Over.', on: '2026-12-13', first: true, why: T3 + ' This one was 23-7.' },
  ttex: { rule: 'Texas on the road, not a neutral court. Bet the Over.', on: '2026-12-13', first: true, why: T3 + ' This one was 20-9.' },
  tacc: { rule: 'A top-10 ACC team against an unranked ACC team. Bet the top-10 team.', on: '2026-12-13', first: true, why: T3 + ' This one was 43-29.' },
  tisu: { rule: 'Iowa State on the road. Bet the Under.', on: '2026-12-14', first: true, why: T3 + ' This one was 22-9.' },
  thou: { rule: 'Houston at home. Bet the Under.', on: '2026-12-14', first: true, why: T3 + ' This one was 33-17.' },
  twvu: { rule: 'West Virginia on the road. Bet the Under.', on: '2026-12-14', first: true, why: T3 + ' This one was 19-10.' },
  txav: { rule: 'Xavier on the road. Bet the Over.', on: '2026-12-14', first: true, why: T3 + ' This one was 22-12.' },
  tcol: { rule: 'Colorado on the road. Bet the home team.', on: '2026-12-14', first: true, why: T3 + ' This one was 20-11.' },
  tb12f: { rule: 'A Big 12 conference game with the home team laying 4 to 6.5. Bet the home team.', on: '2026-12-14', first: true, why: T3 + ' This one was 32-20.' },
  tb12d: { rule: 'A Big 12 conference game where a ranked team is getting points from an unranked team. Bet the unranked favorite.', on: '2026-12-14', first: true, why: T3 + ' This one was 17-9.' },
  tbet: { rule: 'Big East tournament games in March. Bet the favorite.', on: '2026-12-14', first: true, why: T3 + ' This one was 16-8.' },
  tsjr: { rule: 'St. John’s on the road. Bet St. John’s.', on: '2026-12-14', first: true, why: T3 + ' This one was 22-11.' },
  tbeu: { rule: 'A Big East team against a team from another conference. Bet the Under. Ends when non-conference play does.', on: '2026-12-14', first: true, why: 'It was 45-22 this season when we made it, and it went Under in each of the three seasons before.' },
  short: { rule: 'Retired. It was Hova’s stacked plays.', on: '2026-12-29', why: 'You shut it down at the Monday meeting. Gorilla ℞ took its spot.' },
  chips: { rule: 'Retired. It was built off Tommy’s money.', on: '2026-12-29', why: 'Tommy’s locks went 35-46 over the last month. 3 for the money took its place.' },
  maac: { rule: 'Retired. It was MAAC Unders and fading MAAC home favorites.', on: '2026-12-29', why: 'It was marking the same games as the MAAC target, so the two got merged.' },
  icepick: { rule: 'Retired. It was the Freezer team on the road, first half.', on: '2026-12-13', why: 'The Kitchen moved to NBA full games only.' },
  alt: { rule: 'Retired. It was mountain home favorites against sea-level teams.', on: '2026-12-15', why: 'It was losing money live when we did the badge review.' },
  bso: { rule: 'Retired. It was Overs in Big South non-conference games.', on: '2026-12-15', why: 'It was losing money live when we did the badge review.' },
  toks: { rule: 'Retired. It was Oklahoma State at home, bet the Over.', on: '2026-12-15', why: 'It was losing money live when we did the badge review.' },
  bigdog: { rule: 'Retired. It was small-conference road dogs getting 10.5 to 20 out of conference.', on: '2026-12-13', why: 'It was 17-18, and 2-7 the week we cut it.' },
};
// the dog bone is three badges on screen, each with its own fence
const BONE_LOG: Record<string, Log> = {
  NBA: { rule: 'NBA. One of the three worst home matchups of the day. Bet the road team when it is getting points and has at least as much rest as the home team.', on: '2027-01-01', why: 'Road dogs with the same rest or more were 29-15. The ones with less rest were 7-12, and 2-7 the last two weeks.', past: [{ on: '2026-12-10', what: 'Any road team that was not laying points.' }] },
  NFL: { rule: 'NFL. One of the three worst home matchups of the day. Bet the road team.', on: '2026-12-08', first: true, why: 'You wanted a bone on every worst-home-team game in the Lions Den. It got the yellow bones on 12/21.' },
  COL: { rule: 'College. One of the three worst home matchups of the day. Bet the road team when it is getting points (under 13 in basketball).', on: '2026-12-13', why: 'Road dogs were 31-14 with the bone. Road favorites were 7-7, so they came off.' },
};
export const logOf = (K: string): Log | null => { const [k, sp] = K.split('@'); return k === 'bone' && sp ? BONE_LOG[sp] || BADGE_LOG.bone : (BADGE_LOG as any)[k] || null };
const nice = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
const ago = (d: string) => { const n = Math.round((Date.parse(today()) - Date.parse(d)) / 864e5); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago' };
const md = (d: string) => +d.slice(5, 7) + '/' + +d.slice(8, 10);
const usd = (c: number) => (c < 0 ? '−$' : c > 0 ? '+$' : '$') + Math.abs(Math.round(c / 100)).toLocaleString('en-US');
type Rc = { w: number; l: number; p: number; net: number };
/** A badge's graded record from one edit up to (not counting) the next one. The day of the edit counts. */
export function recSince(marks: any[], K: string, from: string, to?: string): Rc {
  const [k, sp] = K.split('@'), t: Rc = { w: 0, l: 0, p: 0, net: 0 }, seen = new Set<string>();
  for (const m of marks) {
    if (m.k !== k || m.date < from || (to && m.date >= to) || !['W', 'L', 'Push'].includes(m.result)) continue;
    if (k === 'bone' && sp && (m.sport === 'NBA' || m.sport === 'NFL' ? m.sport : 'COL') !== sp) continue;
    const id = m.date + '|' + m.sport + '|' + m.name + '|' + (m.game || ''); if (seen.has(id)) continue; seen.add(id);
    if (m.result === 'W') t.w++; else if (m.result === 'L') t.l++; else t.p++; t.net += Number(m.net) || 0;
  }
  return t;
}
/** Boss 12/30 8:06 AM: "Record if we would have left it alone" = the rule from before that edit, same days. SAME = the edit never changed which games it goes on. NO_OLD = the old way can't be replayed. */
const SAME = new Set(['shark']);
const NO_OLD: Record<string, string> = { gorilla: 'Can’t count it. It rode on the old Stacking Chips list, and nobody builds that list anymore.' };
const RecTxt = ({ r }: { r: Rc }) => r.w + r.l + r.p ? <><b>{r.w}-{r.l}{r.p ? '-' + r.p : ''}</b>{r.w + r.l ? ' · ' + Math.round(100 * r.w / (r.w + r.l)) + '%' : ''} · <em className={r.net > 0 ? 'green' : r.net < 0 ? 'red' : ''}>{usd(r.net)}</em></> : <span>no graded games yet</span>;
/** Boss 1/1: dead badges keep counting. These few were lists or first-half plays nobody builds anymore, so there is nothing to count. */
const DEAD_NO: Record<string, string> = { short: 'Can’t count it. Hova picked it by hand every day, and nobody builds it anymore.', chips: 'Can’t count it. Nobody builds that list anymore.' };
const diedOn = (k: string, l: Log) => k === 'steak' || k === 'icepick' ? '2026-12-14' : l.on;
/** Boss 1/1 7:54 AM: "back test all the ones that weren't keeping track". Last 3 college / NBA seasons and this one, through 12/31/2026 (ESPN closing lines). */
const BACKTEST: Record<string, [string, string]> = { steak: ['667-549', '101-69'], trap: ['337-399', '62-74'], eleph: ['570-488', '110-107'], maac: ['490-431', '61-41'], alt: ['216-160', '29-26'], bso: ['151-124', '32-30'], toks: ['33-19', '2-7'], bigdog: ['143-97', '25-26'], icepick: ['', '76-65'], bag: ['', '53-34'] };
const Two = ({ ms, k, from }: { ms: any[]; k: string; from: string }) => { const f14 = new Date(Date.now() - 13 * 864e5).toLocaleDateString('en-CA', { timeZone: 'America/Chicago' }); return <><RecTxt r={recSince(ms, k, from)} />{from < f14 && <span className="bdg-pr">Last 14 days: <RecTxt r={recSince(ms, k, f14)} /></span>}</> };
/** The badge's paperwork: rule, when it last changed, its record since then, why, and the edits before that. */
export function BadgeWhy({ k }: { k: string }) {
  const marks = useBadgeMarks() as any[], old0 = useBadgeOld(), l = logOf(k); if (!l) return null;
  const olds = old0.length ? old0 : null;
  const off = l.rule.startsWith('Retired') || k === 'steak';
  // Boss 1/1 7:50 AM: "make sure all of the badges are still keeping track of what they originally were supposed to do" -> the oldest rule we can replay keeps running next to the rest
  const [bk, bsp] = k.split('@'); const es = (olds || []).filter(m => m.k === bk && (bk !== 'bone' || !bsp || (m.sport === 'NBA' || m.sport === 'NFL' ? m.sport : 'COL') === bsp)).map(m => String(m.e)).sort();
  const first0 = es.length && es[0] < (off ? diedOn(k, l) : l.on) ? es[0] : '';
  return <dl className="bdg-why">
    <div><dt>The rule</dt><dd>{l.rule}</dd></div>
    <div><dt>{l.first ? 'Started' : 'Last updated'}</dt><dd><b>{nice(l.on)}</b> <span>{ago(l.on)}{l.first ? ', rule hasn’t changed since' : ''}</span></dd></div>
    {!off && marks.length > 0 && <div className="bdg-since"><dt>{l.first ? 'Record since we made it' : 'Record since the edit'}</dt><dd><RecTxt r={recSince(marks, k, l.on)} /></dd></div>}
    {!off && !l.first && marks.length > 0 && (NO_OLD[k] || SAME.has(k) || olds !== null) && <div className="bdg-since bdg-alone"><dt>Record if we would have left it alone</dt><dd>{NO_OLD[k] ? <span>{NO_OLD[k]}</span> : SAME.has(k) ? <><RecTxt r={recSince(marks, k, l.on)} /> <span>same games, the edit only changed how other badges treat it</span></> : <RecTxt r={recSince(olds!.filter(m => m.e === l.on), k, l.on)} />}</dd></div>}
    {off && <div className="bdg-since bdg-alone"><dt>Since we killed it</dt><dd>{DEAD_NO[k] ? <span>{DEAD_NO[k]}</span> : <Two ms={(olds || []).filter(m => m.e === diedOn(k, l))} k={k} from={diedOn(k, l)} />}</dd></div>}
    {off && BACKTEST[k] && <div className="bdg-since bdg-alone"><dt>The whole backtest, through 12/31</dt><dd>{BACKTEST[k][0] && <span>{BACKTEST[k][0]} the last 3 seasons</span>}<span className={BACKTEST[k][0] ? 'bdg-pr' : ''}>{BACKTEST[k][1]} this season</span></dd></div>}
    {first0 && <div className="bdg-since bdg-alone"><dt>The very first rule, still counting</dt><dd><Two ms={(olds || []).filter(m => m.e === first0)} k={k} from={first0} /></dd></div>}
    <div><dt>{l.first ? 'Why we made it' : 'Why we updated it'}</dt><dd>{l.why}</dd></div>
    {!off && marks.length > 0 && l.past && <div><dt>Edits before that</dt><dd>{l.past.map((e, i) => <p key={e.on} className="bdg-past"><b>{md(e.on)}</b> {e.what} <span className="bdg-pr">Record until the next edit: <RecTxt r={recSince(marks, k, e.on, i ? l.past![i - 1].on : l.on)} /></span>{olds && olds.some(m => m.k === k && m.e === e.on) && <span className="bdg-pr">If we would have left it alone: <RecTxt r={recSince(olds.filter(m => m.e === e.on), k, e.on, i ? l.past![i - 1].on : l.on)} /></span>}</p>)}</dd></div>}
  </dl>;
}
