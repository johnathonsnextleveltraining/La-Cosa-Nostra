// Boss 12/7: a game's badges follow it everywhere it shows up in the app.
// Gold lion  = King of the Jungle Apex Predator play (the team to bet, road-side, not neutral)
// Steak      = Cooking in the Kitchen Oven team on the road (bet its first half)
// Ice pick   = Freezer team on the road, so the home team is the first-half play (Boss 12/10: NBA ice pick was 0-5, so in the NBA it flips to the ROAD team)
// Dog bone   = Lions Den 'Worst Home' fade (Boss 12/8): the worst team at home gets fed to the road team. Bone on the road team.
// RULE (Boss 12/8): every badge sits next to the team you are supposed to BET, on every page, the badge's own page included.
// Badges are keyed by date + sport + team, so an old pick never borrows tonight's badge.
import { useEffect, useState } from 'react';
import { onFinals, finalFor, EVERY } from './livefinals.ts';
import { pickMargin } from './live.tsx';

export type Kind = 'hit' | 'three' | 'chips' | 'gorilla' | 'shark' | 'cklock' | 'ckshark' | 'cknfl' | 'whistle' | 'shep' | 'lion' | 'wlion' | 'zebra' | 'bone' | 'steak' | 'rabbit' | 'ninojail' | 'tonyjail' | 'icepick' | 'short' | 'bag' | 'cop' | 'target' | 'tfade' | 'alt' | 'maac' | 'bso' | 'bigdog' | 'tsum' | 'tmaac' | 'tmhf' | 'tbrr' | 'tbhd' | 'tsecf' | 'tacc' | 'tsecm' | 'talab' | 'ttex' | 'tsec79' | 'tbhd10' | 'till' | 'eleph' | 'hog' | 'trap' | 'tbeu' | 'tisu' | 'thou' | 'twvu' | 'txav' | 'tcol' | 'tb12f' | 'tb12d' | 'tbet' | 'toks' | 'tsjr' | 'tpaul' | 'bagb' | 'blion' | 'spaniel' | 'fire' | 'pgood' | 'pbad' | 'tgood';
export type Badge = { k: Kind; img?: string; emoji?: string; title: string; hot?: boolean; combo?: string };
// Boss 12/9: zebra = Prey game (fade the Prey), Shortlist clipboard, money bag = a crew that cashes together (57%+), police car = a crew that busts together (25% or worse)
export const BADGE_INFO: Record<Kind, { img?: string; emoji?: string; name: string; title: string }> = {
  lion: { img: 'art/den-lion-gold.webp', name: 'Gold lion', title: 'Apex Predator (King of the Jungle): bet this team' },
  blion: { img: 'art/den-lion-black.webp', name: 'Black lion', title: "Black lion: Nino is on a road team in one of the old white lion spots (34-14, 71% over 6 weeks). Bet this team" },
  wlion: { img: 'art/den-lion.webp', name: 'White lion', title: "White lion (new rule 1/1): CBB road team in one of the three best home matchups of the day, and that road team is favored or getting less than 5. Bet this road team" },
  zebra: { emoji: '🦓', name: 'Zebra', title: 'Zebra = the Prey. Kill the zebra: bet the OTHER team' },
  bone: { img: 'art/icon-bone.webp', name: 'Dog bone', title: "One of the three worst home matchups of the day: bet this road team. NBA (1/1): not when it has less rest than the home team" },
  // Boss 12/14 7:41 AM: "steak is dead" -> all three streak-predator spots wear the TIGER (internal key stays 'steak' so the record carries)
  steak: { img: 'art/icon-tiger.webp', name: 'Tiger: ATS Killer', title: 'Tiger (games before 12/14): CBB neutral-court dog that covered its last 2, CBB team above .500 that covered its last 3 now a road favorite, or NBA road favorite that covered its last 2. Bet this team. From 12/14 these spots are the Rabbit (a fade)' },
  tonyjail: { img: 'art/icon-tony-jail.webp', name: 'Tony jail (FADE)', title: 'Tony jail: FADE this team. Big Tony is on a college dog getting under 5 (27-10 against him). Bet the OTHER team' },
  ninojail: { img: 'art/icon-nino-jail.webp', name: 'Nino jail (FADE)', title: 'Nino jail: FADE this team. Nino is laying 10 or more in the NBA (the dog is 11-1 against him all season). Bet the OTHER team' },
  rabbit: { img: 'art/icon-rabbit.webp', name: 'Rabbit (FADE)', title: 'Rabbit: FADE this team (Boss 12/24). The old Tiger spots from 12/14 on: CBB neutral-court dog that covered its last 2, CBB team above .500 that covered its last 3 now a road favorite, or NBA road favorite that covered its last 2. Bet the OTHER team' },
  trap: { img: 'art/icon-trap.webp', name: 'Trap', title: "KILLED 1/1. Was: a CBB home favorite that won exactly 3 straight" },
  hog: { emoji: '🐗', name: 'Warthog: bounce-back dog', title: 'Warthog: a CBB team under .500 that missed its last 2 covers, now getting points. Bet this team' },
  eleph: { emoji: '🐘', name: 'Elephant: fade the big fav', title: "KILLED 1/1. Was: a CBB favorite of 10+ that just covered 2 straight, bet the dog" },
  icepick: { img: 'art/icon-icepick.webp', name: 'Ice pick', title: 'Ice pick: Freezer team on the road, bet this home team first half' },
  short: { emoji: '📋', name: 'Shortlist', title: "Hova's Shortlist play" },
  hit: { emoji: '🎯', name: 'Hit List', title: 'Hit List play (🎯 target + Paulie on the same side)' },
  three: { emoji: '💵', name: '3 for the money', title: '3 for the money play' },
  chips: { img: 'art/icon-chips.webp?v=1', name: 'Stacking Chips', title: 'Stacking Chips play (retired 12/29)' },
  bagb: { img: 'art/open-money-bag-blue.webp', name: 'Money bag + badge', title: "KILLED 1/1. Was: a proven crew on the same side as another badge" },
  bag: { img: 'art/open-money-bag.webp', name: 'Money bag', title: "KILLED 1/1. Was: NBA dog where Paulie + G, or Nino + Tommy, were on the same side" },
  target: { emoji: '🎯', name: 'Attack: tired legs', title: '🎯 Attack: home team back from a road game on short rest vs a visitor on the 2nd game of a road trip. Bet this home team' },
  whistle: { img: 'art/icon-ref.webp', name: 'Ref crew', title: 'Ref crew (NBA, this season only): an Under ref works this game with no Over ref = bet the Under; an Over ref with no Under ref = bet the Over. Under refs: Kevin Scott, Dedric Taylor, Petraitis, Nate Green, Che Flores, Karl Lane, Moyer-Gleich. Over refs: Tyler Ricks, Evan Scott, Dagher, J.T. Orr, Sean Wright, Kogut, Ransom' },
  shep: { img: 'art/icon-shepherd.webp', name: "Tommy's Dogs", title: "Tommy's Dogs: Tommy's money in his sweet spots. College/NBA: his moneyline dog at +100 to +149 or +400 and up (college = bet the spread, NBA = the moneyline). NFL (12/20): Tommy on a ROAD FAVORITE or a HOME DOG, bet his spread. Bet this team" },
  tpaul: { img: 'art/icon-flame-blue.webp', name: 'Paulie sweet spot', title: "Blue flame: Paulie sweet spot: Uncle Paulie's side with 70-74% of the tickets (CBB/CFB any bet, NBA spreads/totals; no NFL, no NBA ML). 78-45 all time. Bet this side. Feeds Big Tony after the badges" },
  tfade: { emoji: '🎯', name: 'Attack: home fade', title: '🎯 Attack: UTRGV / Northern Colorado home fade spot. Bet this road team' },
  // Boss 12/10 research badges (tracking; not Shortlist/locks until Boss votes at the Monday meeting)
  alt: { emoji: '⛰️', name: 'Altitude', title: '⛰️ Altitude: mountain home favorite vs a sea-level visitor (135-106 over 3 seasons). Bet this home team' },
  maac: { emoji: '❄️', name: 'MAAC snowflake', title: '❄️ KILLED 12/29 (merged into the 🎯 MAAC target). Was: MAAC: bet the Under (206-164 conf, 27-13 non-conf this year) / fade the MAAC home favorite (147-178): bet this side' },
  bso: { emoji: '🔥', name: 'Big South Over', title: '🔥 Big South non-conference game: bet the Over (67-38, every season)' },
  bigdog: { emoji: '🐶', name: 'Big dog', title: '🐶 Southland/Big Sky/Summit/Big West road dog +10.5 to +20, non-conference, total 140+ (154-101). Bet this road dog' },
  // Boss 12/13 meeting: the three 🎯 TARGETS from the 14-flag report, each tracked on its own record
  tsum: { emoji: '🎯', name: 'Target: Summit home Over', title: '🎯 Target: Summit team at HOME vs a non-conference opponent: bet the Over (69-44 over 3 seasons, 25-7 this year). Dies when Summit play starts 1/7' },
  tmaac: { emoji: '🎯', name: 'Target: MAAC', title: '🎯 Target: MAAC (took over the snowflake 12/29): any MAAC game with the total under 150, bet the Under; a MAAC home favorite, bet the road team' },
  tmhf: { emoji: '🎯', name: 'Target: MAAC home fav fade', title: '🎯 Target: MAAC home favorite pick-em to -3.5 vs a team from another conference: bet this road team (15-7 over 3 seasons, 8-0 this year)' },
  // Boss 12/13 8:18 PM: Power-3 targets (ACC / Big Ten / SEC conference games, ATS vs the closing line)
  tbrr: { emoji: '🎯', name: 'Target: Big Ten ranked vs ranked road', title: '🎯 Target: Big Ten ranked vs ranked: bet this ROAD team (23-7 over 3 seasons, every season)' },
  tbhd: { emoji: '🎯', name: 'Target: Big Ten ranked road fav (inverted)', title: '🎯 Target INVERTED (Boss 12/14): ranked Big Ten road favorite laying 7+ at an unranked home dog. Bet this road favorite. The home-dog version started 0-3, so we flip it until the flip loses money' },
  tsecf: { emoji: '🎯', name: 'Target: SEC ranked home fav', title: '🎯 Target: SEC ranked home favorite -7 to -13.5 vs an unranked team: bet this home team (42-20, every season)' },
  tacc: { emoji: '🎯', name: 'Target: ACC top 10', title: '🎯 Target: ACC top-10 team vs an unranked conference opponent: bet this team (43-29, every season)' },
  tsecm: { emoji: '🎯', name: 'Target: SEC March Over', title: '🎯 Target: SEC conference game in March (SEC tournament too): bet the Over (76-35, every season)' },
  talab: { emoji: '🎯', name: 'Target: Alabama road Over', title: '🎯 Target: Alabama on the road: bet the Over (23-7 over 3 seasons, every season)' },
  ttex: { emoji: '🎯', name: 'Target: Texas road Over', title: '🎯 Target: Texas on the road: bet the Over (20-9 over 3 seasons, every season)' },
  tsec79: { emoji: '🎯', name: 'Target: SEC ranked fav 7-9.5', title: '🎯 Target: SEC ranked favorite laying 7 to 9.5 vs an unranked conference team: bet this favorite (26-13, every season)' },
  tisu: { emoji: '🎯', name: 'Target: Iowa State road Under', title: '🎯 Iowa State on the road: bet the Under (22-9 over 3 seasons)' },
  thou: { emoji: '🎯', name: 'Target: Houston home Under', title: '🎯 Houston at home: bet the Under (33-17 over 3 seasons)' },
  twvu: { emoji: '🎯', name: 'Target: West Virginia road Under', title: '🎯 West Virginia on the road: bet the Under (19-10 over 3 seasons)' },
  txav: { emoji: '🎯', name: 'Target: Xavier road Over', title: '🎯 Xavier on the road: bet the Over (22-12 over 3 seasons)' },
  tcol: { emoji: '🎯', name: 'Target: Colorado road fade', title: '🎯 Colorado on the road: bet this home team (20-11 over 3 seasons)' },
  tb12f: { emoji: '🎯', name: 'Target: Big 12 home fav 4-6.5', title: '🎯 Big 12 conference home favorite -4 to -6.5: bet this home team (32-20 over 3 seasons)' },
  tb12d: { emoji: '🎯', name: 'Target: Big 12 ranked dog fade', title: '🎯 Big 12 conference game, a ranked team getting points from an unranked team: bet this unranked favorite (17-9 over 3 seasons)' },
  tbet: { emoji: '🎯', name: 'Target: Big East tourney favorite', title: '🎯 Big East tournament: bet this favorite (16-8 over 3 seasons)' },
  toks: { emoji: '🎯', name: 'Target: Oklahoma State home Over', title: '🎯 Oklahoma State at home: bet the Over (33-19 over 3 seasons, over 61% every season)' },
  tsjr: { emoji: '🎯', name: "Target: St. John's on the road", title: "🎯 St. John's on the road: bet St. John's (22-11 ATS over 3 seasons, over 61% every season)" },
  tbeu: { emoji: '🎯', name: 'Target: Big East non-conf Under', title: '🎯 Target: Big East team vs a non-conference opponent: bet the Under (Under every season, 120-101 over 3 seasons; 45-22 this season)' },
  tbhd10: { emoji: '🎯', name: 'Target: Big Ten home dog 10+', title: '🎯 Target: Big Ten home dog getting 10 or more in a conference game: bet this home dog (16-3, every season)' },
  till: { emoji: '🎯', name: 'Target: Illinois road Over', title: '🎯 Target: Illinois on the road: bet the Over (22-9 over 3 seasons, every season)' },
  // Boss 12/22 6:45 AM: NBA rested road dog +10 or more vs a rested home favorite (26-12 season, 68%; 6-1 last 2 weeks). Spaniel art from Nino pending.
  fire: { img: 'art/signal-flame.webp', name: 'Fire', title: 'Fire (the number = how many flames): 2 or more of these stacked on the same side: Tommy lock, Paulie lock, Hova + Nino, Tommy + Paulie NFL, Nino + Paulie CBB. Bet this team' },
  gorilla: { img: 'art/icon-gorilla.webp', name: 'Gorilla', title: 'Gorilla: a 3 for the money play (Stacking Chips before 12/29) where Nino is on the same side as Tommy. Bet this team' },
  cklock: { img: 'art/icon-combo-lock.webp', name: 'Lock squad', title: 'Lock squad: Tommy lock + Hova and Nino on the same side (29-18, 62%). Bet this team' },
  ckshark: { img: 'art/icon-combo-shark.webp', name: 'Shark rider', title: "Shark rider: Tommy lock + G's NBA flame (G on an NBA dog +5 or NBA favorite) on the same side (8-3, 73%). Bet this team" },
  cknfl: { img: 'art/icon-combo-nfl.webp', name: 'Goal line crew', title: 'Goal line crew (NFL): Hova and Nino + Tommy and Paulie all on the same side (9-5, 64%). Bet this team' },
  shark: { emoji: '🦈', name: 'Shark', title: "Shark: G' Money in his 60%+ spot, an NBA dog getting 5 or more or an NBA favorite (166-106, 61%). Bet this team" },
  spaniel: { img: 'art/icon-spaniel.webp', name: 'Rested road dog', title: 'Rested road dog (NBA): road dog getting 10 or more, neither team played the night before. Bet this road dog (26-12 this season, 68%)' },
  // Boss 1/2/2027: Nino's three Tommy/Paulie badges (lcn.sweet_marks)
  pgood: { img: 'art/icon-paulie-good.webp', name: 'Good Paulie', title: 'Good Paulie: Paulie on an NBA dog with 51-59% of the tickets, or on an NFL home favorite moneyline with 80%+ of the tickets. Bet this team' },
  pbad: { img: 'art/icon-paulie-bad.webp', name: 'Bad Paulie (FADE)', title: 'Bad Paulie: FADE this team. Paulie is on an NBA favorite with 60-69% of the tickets. Bet the OTHER team' },
  tgood: { img: 'art/icon-tommy-good.webp?v=2', name: 'Good Tommy', title: 'Good Tommy: Tommy on a college football home favorite laying under 4. Bet this team' },
  cop: { emoji: '🚓', name: 'Police car', title: 'Police car: FADE this team. Paulie (the public) is on this college HOME FAVORITE laying under 10 and Tommy is not, bet the road dog (fade 14-6)' },
};
export const KIND_ORDER: Kind[] = ['short', 'three', 'chips', 'gorilla', 'cklock', 'ckshark', 'cknfl', 'shark', 'hit', 'pgood', 'tgood', 'blion', 'bagb', 'bag', 'tsum', 'tmaac', 'tmhf', 'tbrr', 'tbhd', 'tsecf', 'tacc', 'tsecm', 'talab', 'ttex', 'tsec79', 'tbhd10', 'till', 'tbeu', 'tisu', 'thou', 'twvu', 'txav', 'tcol', 'tb12f', 'tb12d', 'tbet', 'toks', 'tsjr', 'target', 'tpaul', 'tfade', 'lion', 'wlion', 'zebra', 'eleph', 'hog', 'trap', 'bone', 'steak', 'rabbit', 'pbad', 'ninojail', 'tonyjail', 'shep', 'whistle', 'alt', 'maac', 'bso', 'cop', 'spaniel', 'fire'];

export const normTeam = (s: string) => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');
type Map = Record<string, Badge[]>;            // `${date}|${sport}|${normTeam}` -> badges
let map: Map = {};
// Boss 12/21 2:25 PM "I want to see the targets on the games in get money": totals badges (🎯 Summit Over, MAAC Under...) have no team,
// so they also get keyed by the GAME: `${date}|${sport}|${normTeam(away)}@${normTeam(home)}` -> [{ side: 'Over 144.5', badge }]
let gmap: Record<string, { side: string; b: Badge }[]> = {};
let names: Record<string, string[]> = {};      // `${date}|${sport}` -> display names with badges
export type Stat = { w: number; l: number; p: number; net: number; n: number };
let stats: Record<string, Stat> = {};
export type Mark = { date: string; sport: string; name: string; k: Kind; result: string; net: number; pick?: string; matchup?: string; crew?: string };
let marks: Mark[] = [];
let loaded = 0, loading: Promise<void> | null = null, timer: any = null;
const subs = new Set<() => void>();

function add(date: string, sport: string, team: string, k: Kind, n?: number) {
  if (!date || !team || !BADGE_INFO[k]) return;
  const key = date + '|' + sport + '|' + normTeam(team);
  const arr = map[key] || (map[key] = []);
  if (!arr.some(b => b.k === k)) { const b = BADGE_INFO[k]; arr.push({ k, img: k === 'bone' && sport === 'NBA' ? 'art/icon-bone-nba.webp' /* Boss 12/21: NBA dog bone = both bones blue */ : k === 'bone' && sport === 'NFL' ? 'art/icon-bone-nfl.webp' /* NFL dog bone = both bones yellow */ : k === 'fire' && n ? 'art/icon-fire-' + Math.min(6, Math.max(2, n)) + '.webp' /* Boss 12/23: the count inside the flame */ : b.img, emoji: b.emoji, title: k === 'bone' && sport === 'NBA' ? 'NBA dog bone (both bones blue): ' + b.title : k === 'bone' && sport === 'NFL' ? 'NFL dog bone (both bones yellow): ' + b.title : b.title }); arr.sort((a, c) => KIND_ORDER.indexOf(a.k) - KIND_ORDER.indexOf(c.k)) }
  const nk = date + '|' + sport; const ns = names[nk] || (names[nk] = []);
  if (!ns.includes(team)) ns.push(team);
}

const gkey = (date: string, sport: string, matchup: string) => { const [a, h] = String(matchup || '').split(/\s+at\s+/); return h ? date + '|' + sport + '|' + normTeam(a) + '@' + normTeam(h) : '' };
function addGame(date: string, sport: string, game: string, side: string, k: Kind) {
  const key = gkey(date, sport, game), b = BADGE_INFO[k]; if (!key || !b) return;
  const arr = gmap[key] || (gmap[key] = []);
  if (!arr.some(x => x.b.k === k)) { arr.push({ side, b: { k, img: b.img, emoji: b.emoji, title: b.title } }); arr.sort((x, y) => KIND_ORDER.indexOf(x.b.k) - KIND_ORDER.indexOf(y.b.k)) }
}
function apply(r: any) {
  if (!r || !Array.isArray(r.marks) || (!r.marks.length && marks.length)) return;
  map = {}; names = {}; gmap = {};
  for (const m of r.marks) { add(m.date, m.sport, m.name, m.k, m.n); if (m.game && /^(Over|Under) /.test(m.name)) addGame(m.date, m.sport, m.game, m.name, m.k) }
  base = r; settle();
  for (const k of Object.keys(names)) names[k].sort((a, b) => b.length - a.length);
  subs.forEach(f => f());
}
// Boss 12/10 "that shit is starting to get annoying": show the last saved badges right away, then swap in the fresh math when it finishes.
let first = true;
// Boss 12/16 7:55 PM: badges settle every 2 minutes. Anything the book hasn't graded yet is graded off ESPN's finals here (no heavy math re-run).
let base: { marks: Mark[]; stats: Record<string, Stat>; old?: any[] } = { marks: [], stats: {} };
/** Boss 12/30: games under the rule each badge had before its last edit (e = edit day). Only for "Record if we would have left it alone". */
let olds: any[] = [];
export function useBadgeOld(): any[] { useBadgeMap(); return olds }
function settle() {
  const st: Record<string, Stat> = { ...(base.stats || {}) };
  const grade = (m: any, count: boolean) => {
    if (m.result) return m;
    const tot = /^(Over|Under) /.test(m.name), g = finalFor(m.date, m.sport, m.game || m.matchup, tot ? undefined : m.name); if (!g) return m;
    const ml = (m.k === 'shep' || m.k === 'pgood') && m.bet === 'ML', fade = m.flip || m.e == null && (m.k === 'zebra' || m.k === 'cop' || m.k === 'rabbit' || m.k === 'pbad' || m.k === 'ninojail' || m.k === 'tonyjail');
    let mg = tot ? pickMargin(m.name, 'Total', g) : ml ? pickMargin(m.name + ' ML', 'ML', g) : m.ln == null ? null : pickMargin(m.name + ' ' + (m.ln > 0 ? '+' : '') + m.ln, 'Spread', g);
    if (mg == null) return m; if (fade) mg = -mg;
    const result = mg > 0 ? 'W' : mg < 0 ? 'L' : 'Push', net = result === 'W' ? (ml && m.odds ? Math.round(m.odds > 0 ? 200 * m.odds : 2000000 / -m.odds) : 18182) : result === 'L' ? -20000 : 0;
    if (count) { const t = { ...(st[m.k] || { w: 0, l: 0, p: 0, net: 0, n: 1 }) }; if (result === 'W') t.w++; else if (result === 'L') t.l++; else t.p++; t.net += net; st[m.k] = t }
    return { ...m, result, net, mg };
  };
  marks = (base.marks || []).map((m: any) => grade(m, true));
  olds = (base.old || []).map((m: any) => grade(m, false));
  stats = st;
  // Boss 12/25 8:34 AM: GOLD = a badge that won 60%+ over the last 3 weeks (10+ graded games). Gold icons are bigger and sit closest to the team name.
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  const from = new Date(Date.now() - 21 * 864e5).toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  const tally: Record<string, [number, number]> = {}; const seen = new Set<string>();
  for (const m of marks as any[]) { if (m.date < from || m.date >= today || (m.result !== 'W' && m.result !== 'L')) continue; const id = m.k + '|' + m.date + '|' + m.name; if (seen.has(id)) continue; seen.add(id); const t = tally[m.k] || (tally[m.k] = [0, 0]); t[m.result === 'W' ? 0 : 1]++ }
  gold = goldPairs(marks, today);
  hot = new Set(Object.entries(tally).filter(([, [w, l]]) => w + l >= 10 && w / (w + l) >= 0.6).map(([k]) => k));
}
let hot = new Set<string>();
/** Boss 12/28 6:53 AM: a gold circle has to be earned TWICE: the pair won 70%+ in the long run AND 70%+ over the last 14 finished days (4+ graded games, same minimum as the key).
 *  Both are counted live off the graded badges, today left out, so a circle can't blink on or off in the middle of the night. */
export function goldPairs(ms: any[], today: string): Set<string> {
  const from = new Date(Date.parse(today + 'T12:00:00Z') - 14 * 864e5).toISOString().slice(0, 10);
  const by = new Map<string, { date: string; ks: Map<string, string> }>();
  for (const m of ms) { if (!m.date || m.date >= today || (m.result !== 'W' && m.result !== 'L')) continue; const id = m.date + '|' + m.sport + '|' + normTeam(m.name); let e = by.get(id); if (!e) by.set(id, e = { date: m.date, ks: new Map() }); if (!e.ks.has(m.k)) e.ks.set(m.k, m.result) }
  const out = new Set<string>();
  for (const [a, b] of COMBOS70) {
    let w = 0, l = 0, w14 = 0, l14 = 0;
    for (const e of by.values()) { const r = e.ks.get(a); if (!r || !e.ks.has(b)) continue; if (r === 'W') { w++; if (e.date >= from) w14++ } else { l++; if (e.date >= from) l14++ } }
    if (w + l > 0 && w / (w + l) >= 0.7 && w14 + l14 >= 4 && w14 / (w14 + l14) >= 0.7) out.add(a + '+' + b);
  }
  return out;
}
let gold = new Set<string>();
export const isHot = (k: string) => hot.has(k);
let running: Promise<void> | null = null;
/** One load at a time: many team names on screen must never start their own (12/16: 159 pulls in 2 minutes in testing). */
const load = () => running ||= loadNow().finally(() => { running = null });
async function loadNow() {
  if (first) { first = false; try { apply(await fetch('/api/badges-cached').then(x => x.json())) } catch { } }
  else await new Promise(r => setTimeout(r, 0));
  await new Promise(r => setTimeout(r, 2500)); // let the screen paint before the heavy math
  try { apply(await fetch('/api/badges-all').then(x => x.json())) } catch { }
  // Boss 12/16 4:37 PM: Tommy's leak lanes. No badge of its own -- a badge team with Tommy on the OTHER side in a lane where he bleeds money gets a GREEN FLAG next to its badges (bet it).
  try { const { api } = await import('./adapter.ts'); const from = new Date(Date.now() - 8 * 864e5).toISOString().slice(0, 10); const rows: any[] = await api('tommy_leaks', { from }); const m: Record<string, string> = {}; for (const r of Array.isArray(rows) ? rows : []) { if (r.market === 'Total') continue; m[r.date + '|' + r.sport + '|' + normTeam(r.against)] = 'Tommy sucks here: he is on ' + r.tommy + ' — ' + r.lane + ' ' + r.rec + ' (' + (r.net < 0 ? '−$' : '$') + Math.abs(r.net).toLocaleString('en-US') + ')' } leaks = m } catch { }
  loaded = Date.now();
  subs.forEach(f => f());
}
let leaks: Record<string, string> = {};
/** Boss 12/16: why this badge team is a Tommy fade (yellow), or '' */
export function tommyLeak(date: string | undefined, sport: string | undefined, team: string): string { if (!date) return ''; if (sport) return leaks[date + '|' + sport + '|' + normTeam(team)] || ''; for (const s of ['CBB', 'NBA', 'CFB', 'NFL']) { const v = leaks[date + '|' + s + '|' + normTeam(team)]; if (v) return v } return '' }
function ensure() {
  if (!loading || Date.now() - loaded > EVERY) { loading = load(); }
}
// Boss 12/9: ONE refresh timer for the whole app (it used to be one per team name on screen = hundreds of reloads).
/** True once the lists and badges have loaded the first time. */
export const badgesReady = () => { if (loaded > 0) return true; const t = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date()); return marks.some((m: any) => m.date === t && (m.k === 'short' || m.k === 'chips' || m.k === 'three')) };
export function useBadgeMap() {
  const [, set] = useState(0);
  useEffect(() => { ensure(); const f = () => set(x => x + 1); subs.add(f); if (!timer) { timer = setInterval(() => { if (subs.size && document.visibilityState === 'visible') loading = load() }, EVERY); onFinals(() => { settle(); subs.forEach(f => f()) }) } return () => { subs.delete(f) } }, []);
  return { map, names, stats };
}
export function useBadgeStats() { return useBadgeMap().stats }
export function useBadgeMarks() { useBadgeMap(); return marks }
/** Boss 12/23: every fire signal on every side, one row per signal */
export function useFireSigs(): any[] { useBadgeMap(); return (base as any)?.fsig || [] }
/** Badges for one team on one date (sport optional). */
export function badgesFor(date: string | undefined, sport: string | undefined, team: string): Badge[] {
  if (!date) return [];
  let r: Badge[] = [];
  if (sport) r = map[date + '|' + sport + '|' + normTeam(team)] || [];
  else for (const s of ['CBB', 'NBA', 'CFB', 'NFL']) { const b = map[date + '|' + s + '|' + normTeam(team)]; if (b) { r = b; break } }
  if (!r.length) return r;
  // Boss 12/25 8:45 AM: badge pairs that won 70%+ together get circled in gold as one group, bigger, right next to the team name.
  const used = new Set<string>(), groups: Badge[] = [];
  for (const [a, b] of COMBOS70) {
    if (!gold.has(a + '+' + b)) continue; // Boss 12/28: cold pairs lose the circle, the badges stay
    const x = r.find(z => z.k === a), y = r.find(z => z.k === b);
    if (!x || !y || used.has(a) || used.has(b)) continue;
    used.add(a); used.add(b); groups.push({ ...x, combo: a + '+' + b }, { ...y, combo: a + '+' + b });
  }
  const left = r.filter(b => !used.has(b.k));
  const hs = left.filter(b => hot.has(b.k)).map(b => ({ ...b, hot: true })), rest = left.filter(b => !hot.has(b.k));
  return [...groups, ...hs, ...rest];
}
/** Badge pairs that CAN earn the gold circle (picked 12/25 at 70%+). goldPairs() decides which ones have it right now. */
export const COMBOS70: [string, string][] = [
  ['shark', 'spaniel'],  // 18-2
  ['cklock', 'short'],   // 18-4
  ['gorilla', 'chips'],  // 3-0
  ['bone', 'fire'],      // 5-0
  ['fire', 'short'],     // 11-4
];
/** Splits a badge list into gold combo groups (arrays) and single badges, in order. */
export function groupBadges(bs: Badge[]): (Badge | Badge[])[] {
  const out: (Badge | Badge[])[] = [];
  for (const b of bs) {
    const last = out[out.length - 1];
    if (b.combo && Array.isArray(last) && last[0].combo === b.combo) last.push(b);
    else out.push(b.combo ? [b] : b);
  }
  // Boss 12/28: when a page's filter hides one badge of a pair, the other one stands alone — no gold circle around a single badge
  return out.map(x => Array.isArray(x) && x.length < 2 ? { ...x[0], combo: undefined, hot: hot.has(x[0].k) } : x);
}
/** Display names that carry a badge on this date (longest first, for text matching). */
export function badgeNames(date: string | undefined, sport?: string): string[] {
  if (!date) return [];
  if (sport) return names[date + '|' + sport] || [];
  return ['CBB', 'NBA', 'CFB', 'NFL'].flatMap(s => names[date + '|' + s] || []);
}

/** Boss 12/21: totals badges for one game ("Away at Home"). side = 'over' | 'under' keeps only that side. */
export function totalBadgesFor(date: string | undefined, sport: string | undefined, matchup: string, side?: string): { side: string; b: Badge }[] {
  if (!date || !sport) return [];
  const xs = gmap[gkey(date, sport, matchup)] || [];
  return side ? xs.filter(x => x.side.toLowerCase().startsWith(side.toLowerCase())) : xs;
}
