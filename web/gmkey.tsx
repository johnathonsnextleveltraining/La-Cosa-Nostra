import { GamesPop, lnTxt } from './gmtiles.tsx';
// Boss 12/9: KEY button next to the Get Money bookie picture — every symbol, what it means, and (for the badges) how it cashes:
// winning % + money at $200 a play, for each badge and for every combination of badges that has landed on the same team the same day.
import { DeadGreenFlag, FlagKey } from './flags.tsx';
import { BadgeWhy } from './badgelog.tsx';
import { Mg, MgN } from './margin.tsx';
import { useState } from 'react';
import { KitchenAppliances } from './kitchen.tsx';
import { useFireSigs } from './badges.ts';
import { useBadgeStats, useBadgeMarks, BADGE_INFO, KIND_ORDER, normTeam, type Kind, type Stat, type Mark } from './badges.ts';

const img = (src: string) => <img src={src} alt="" />;
// Boss 12/15 9:17 AM: killed badges come OFF the key completely (altitude, Big South Over, Oklahoma State home Over)
export const DEAD = new Set<string>(['alt', 'bso', 'toks', 'icepick', 'maac', 'short', 'chips', 'bag', 'bagb', 'eleph', 'trap']);
// Boss 12/19 6:41 AM: clean up the key. Killed badges + anything that hasn't fired in 30 days go to a closed "Retired & sleeping" drawer at the bottom (kept for reference, not deleted).
// A sleeping badge walks back onto the key by itself the day it fires again.
const ARCHIVE_ALWAYS = new Set<string>(['alt', 'bso', 'toks', 'icepick', 'maac', 'short', 'chips', 'bag', 'bagb', 'eleph', 'trap']);
const icon = (k: Kind) => { const b = BADGE_INFO[k]; return b.img ? <img key={k} src={b.img} alt="" /> : <span key={k} className="gk-emoji">{b.emoji}</span> };
const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
function Rec({ t }: { t?: Stat }) {
  const n = t ? t.w + t.l : 0;
  if (!t || !n) return <span className="gk-rec none">no graded games yet</span>;
  const pct = Math.round(100 * t.w / n);
  return <span className={'gk-rec ' + (pct >= 55 ? 'good' : pct < 45 ? 'bad' : '')}><b>{t.w}-{t.l}{t.p ? '-' + t.p : ''}</b> · {pct}% · <em className={t.net > 0 ? 'green' : t.net < 0 ? 'red' : ''}>{usd(t.net)}</em></span>;
}
// Boss 12/9 (window = 14 days per Boss 12/13; G audit 12/14 fixed the name/label): last 14 days under each badge, and tap the badge to see those games with ✓ / ✕
const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(d);
const md = (d: string) => +d.slice(5, 7) + '/' + +d.slice(8, 10);
function last14(marks: Mark[], k: Kind) { const from = ymd(new Date(Date.now() - 13 * 864e5)); return marks.filter(m => m.k === k && m.date >= from).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0) }
function Week({ rows }: { rows: Mark[] }) {
  const t = { w: 0, l: 0, p: 0, net: 0, n: 0 } as Stat; for (const m of rows) { if (m.result === 'W') t.w++; else if (m.result === 'L') t.l++; else if (m.result === 'Push') t.p++; t.net += m.net || 0 }
  if (!t.w && !t.l && !t.p) return <span className="gk-rec gk-week none">Last 14 days: no graded games</span>;
  const pct = Math.round(100 * t.w / Math.max(1, t.w + t.l));
  return <span className="gk-rec gk-week">Last 14 days: <b>{t.w}-{t.l}{t.p ? '-' + t.p : ''}</b> · {pct}% · <em className={t.net > 0 ? 'green' : t.net < 0 ? 'red' : ''}>{usd(t.net)}</em></span>;
}
function Games({ rows }: { rows: Mark[] }) {
  if (!rows.length) return <p className="gk-games-none">No games with this badge the last 14 days.</p>;
  return <div className="gk-games">{rows.map((m, i) => <div key={i} className="gk-game"><span className="gk-gd">{md(m.date)}</span><span className="gk-gs">{m.sport}</span><span className="gk-gt">{m.k === 'zebra' || m.k === 'rabbit' || m.k === 'ninojail' || m.k === 'tonyjail' ? 'Fade ' + m.name : (m.pick || m.name)}</span><span className="mg-col"><span className={'gk-gr ' + (m.result === 'W' ? 'green' : m.result === 'L' ? 'red' : '')}>{m.result === 'W' ? '✓' : m.result === 'L' ? '✕' : m.result === 'Push' ? '∞' : m.date < ymd(new Date()) ? '–' : '•'}</span><MgN m={m.mg} result={m.result} /></span><span className={'gk-gn ' + (m.net > 0 ? 'green' : m.net < 0 ? 'red' : '')}>{m.result ? usd(m.net || 0) : m.date < ymd(new Date()) ? 'no line' : 'pending'}</span></div>)}</div>;
}
// Boss 12/30: what each badge means now lives in web/badgelog.tsx (rule + last updated + why).

// Boss 12/13 8:22 PM: "separate these targets by conference so we can see which conferences are keeping the trends we are searching for
// and which ones are going against the last three years". 3-yr = the research baseline (ATS / O-U vs ESPN close); This season = live badge record.
const TGT_CONF: { conf: string; items: { k: Kind; base: [number, number] }[] }[] = [
  { conf: 'ACC', items: [{ k: 'tacc', base: [43, 29] }] },
  { conf: 'Big Ten', items: [{ k: 'tbrr', base: [23, 7] }, { k: 'tbhd10', base: [16, 3] }, { k: 'tbhd', base: [10, 24] }, { k: 'till', base: [22, 9] }] },
  { conf: 'SEC', items: [{ k: 'tsecf', base: [42, 20] }, { k: 'tsec79', base: [26, 13] }, { k: 'tsecm', base: [76, 35] }, { k: 'talab', base: [23, 7] }, { k: 'ttex', base: [20, 9] }] },
  { conf: 'Big 12', items: [{ k: 'tisu', base: [22, 9] }, { k: 'thou', base: [33, 17] }, { k: 'twvu', base: [19, 10] }, { k: 'tcol', base: [20, 11] }, { k: 'tb12f', base: [32, 20] }, { k: 'tb12d', base: [17, 9] }] },
  { conf: 'Big East', items: [{ k: 'tbeu', base: [120, 101] }, { k: 'txav', base: [22, 12] }, { k: 'tsjr', base: [22, 11] }, { k: 'tbet', base: [16, 8] }] },
  { conf: 'MAAC', items: [{ k: 'tmhf', base: [15, 7] }, { k: 'tmaac', base: [148, 146] }] },
  { conf: 'Summit', items: [{ k: 'tsum', base: [69, 44] }] },
  { conf: 'Southland / Big Sky / Summit / Big West', items: [{ k: 'target', base: [45, 23] }, { k: 'tfade', base: [0, 0] }] },
];
const MIN_LIVE = 5;
function verdict(base: [number, number], t?: { w: number; l: number }) {
  const n = t ? t.w + t.l : 0; if (n < MIN_LIVE) return { cls: 'wait', txt: n ? `Too early (${n} game${n > 1 ? 's' : ''})` : 'No games yet' };
  const bp = base[0] / (base[0] + base[1]), lp = (t as any).w / n;
  if (lp >= bp - 0.05) return { cls: 'hold', txt: 'Keeping the trend' };
  if (lp >= 0.5) return { cls: 'cool', txt: 'Cooling' };
  return { cls: 'against', txt: 'Going against it' };
}
const rec = (w: number, l: number) => `${w}-${l}${w + l ? ' (' + Math.round(100 * w / (w + l)) + '%)' : ''}`;
function TargetsByConf({ stats, marks, only }: { stats: Record<string, Stat>; marks: Mark[]; only?: string }) {
  return <div className="tc-wrap">{TGT_CONF.filter(c => !only || c.conf === only).map(c => {
    const live = c.items.reduce((a, it) => { const t = stats[it.k]; return { w: a.w + (t?.w || 0), l: a.l + (t?.l || 0) } }, { w: 0, l: 0 });
    const base = c.items.reduce((a, it) => [a[0] + it.base[0], a[1] + it.base[1]] as [number, number], [0, 0] as [number, number]);
    const v = verdict(base, live);
    return <div key={c.conf} className="tc-conf">
      <div className="tc-head"><b>{c.conf}</b><span className={'tc-v ' + v.cls}>{v.txt}</span></div>
      <div className="tc-grid tc-labels"><span>🎯 Target</span><span>3 years</span><span>This season</span><span>Last 14 days</span></div>
      {c.items.map(it => { const t = stats[it.k]; const wk = last14(marks, it.k); let w = 0, l = 0; for (const m of wk) { if (m.result === 'W') w++; else if (m.result === 'L') l++ }
        const iv = verdict(it.base, t);
        return <div key={it.k} className="tc-grid tc-row"><span>{BADGE_INFO[it.k].name.replace(/^Target: /, '')}<i className={'tc-v sm ' + iv.cls}>{iv.txt}</i></span><span>{it.base[0] + it.base[1] ? rec(it.base[0], it.base[1]) : '—'}</span><span className={iv.cls}>{t ? rec(t.w, t.l) : '0-0'}</span><span>{rec(w, l)}</span></div> })}
    </div> })}</div>;
}

// Boss 12/14 9:29 AM: ONE target row in the KEY ("Trends that follow each conference"): all targets' record + money,
// the target making the most money and the one bleeding. Tap it -> pick a conference -> that conference's targets.

// Boss 12/22 7:08/7:12 AM: the dog bone is THREE rows in the key, each ranked on its own money (last 14 days):
// double blue = NBA, double yellow = NFL, one blue + one yellow = college (CBB/CFB)
const BONES: Record<string, { img: string; name: string; sp: string[]; why: string }> = {
  'bone@NBA': { img: 'art/icon-bone-nba.webp', name: 'Double blue bone · NBA', sp: ['NBA'], why: 'One of the three worst home matchups of the day gets fed to the road team. Only when the road team is getting points and has at least as much rest as the home team.' },
  'bone@NFL': { img: 'art/icon-bone-nfl.webp', name: 'Double yellow bone · NFL', sp: ['NFL'], why: 'One of the three worst home matchups of the day gets fed to the road team. Bet the road team.' },
  'bone@COL': { img: 'art/icon-bone.webp', name: 'Blue + yellow bone · College', sp: ['CBB', 'CFB'], why: 'One of the three worst home matchups of the day gets fed to the road team, only when the road team is getting points.' },
};
const boneTally = (marks: Mark[], sp: string[], since?: string) => { const t = { w: 0, l: 0, p: 0, net: 0, n: 0 }; const seen = new Set<string>(); for (const m of marks as any[]) { if (m.k !== 'bone' || !sp.includes(m.sport) || (since && m.date < since)) continue; const id = m.date + '|' + m.name; if (seen.has(id)) continue; seen.add(id); if (m.result === 'W') t.w++; else if (m.result === 'L') t.l++; else if (m.result === 'Push') t.p++; else continue; t.n++; t.net += Number(m.net) || 0 } return t };
function BoneRow({ bk, marks }: { bk: string; marks: Mark[] }) { const r = BONES[bk]; const from = ymd(new Date(Date.now() - 13 * 864e5)); const b = boneTally(marks, r.sp, from);
  return <div className="gk-row"><span className="gk-icon"><img src={r.img} alt="" /></span><div><b>{r.name}</b><Rec t={boneTally(marks, r.sp) as any} /><span className="gk-rec gk-week">Last 14 days: <b>{b.w}-{b.l}{b.p ? '-' + b.p : ''}</b> · <em className={b.net >= 0 ? 'green' : 'red'}>{usd(b.net)}</em></span><BadgeWhy k={bk} /></div></div> }
export const TARGET_KINDS: Kind[] = KIND_ORDER.filter(k => BADGE_INFO[k]?.emoji === '🎯' && !DEAD.has(k));
const sumStats = (stats: Record<string, Stat>, ks: Kind[]): Stat => ks.reduce((a, k) => { const t = stats[k]; if (t) { a.w += t.w; a.l += t.l; a.p += t.p; a.net += t.net; a.n += t.n } return a }, { w: 0, l: 0, p: 0, net: 0, n: 0 } as Stat);
function TargetRow({ stats, marks }: { stats: Record<string, Stat>; marks: Mark[] }) {
  const [open, setOpen] = useState(false); const [conf, setConf] = useState<string | null>(null);
  const tot = sumStats(stats, TARGET_KINDS);
  const graded = TARGET_KINDS.filter(k => stats[k] && stats[k].w + stats[k].l > 0).sort((a, b) => stats[b].net - stats[a].net);
  const best = graded.find(k => stats[k].net > 0) || null; const worst = [...graded].reverse().find(k => stats[k].net < 0) || null;
  const wk = marks.filter(m => TARGET_KINDS.includes(m.k as Kind) && m.date >= ymd(new Date(Date.now() - 13 * 864e5)));
  const nm = (k: Kind) => BADGE_INFO[k].name.replace(/^Target: /, '');
  return <>
    <div className={'gk-row gk-tap' + (open ? ' on' : '')} onClick={() => { setOpen(!open); setConf(null) }} role="button" aria-expanded={open}>
      <span className="gk-icon"><span className="gk-emoji">🎯</span></span>
      <div><b>Trends that follow each conference <i className="gk-caret">{open ? '▲' : '▼'}</i></b>
        <span className="gk-rec gk-sub-l">All {TARGET_KINDS.length} targets</span><Rec t={tot} />{marks.length ? <Week rows={wk} /> : null}
        <div className="gk-subs">
          <div className="gk-sub"><span className="gk-sub-tag green">💰 Making the most</span>{best ? <><b>{nm(best)}</b><Rec t={stats[best]} /></> : <span className="gk-rec none">nobody in the green yet</span>}</div>
          <div className="gk-sub"><span className="gk-sub-tag red">🩸 Bleeding</span>{worst ? <><b>{nm(worst)}</b><Rec t={stats[worst]} /></> : <span className="gk-rec none">nobody bleeding</span>}</div>
        </div>
      </div>
    </div>
    {open && <div className="gk-confs" onClick={e => e.stopPropagation()}>
      {!conf ? <>
        <p className="gk-note">Pick a conference to see its targets.</p>
        <div className="gk-conf-list">{TGT_CONF.map(c => { const t = sumStats(stats, c.items.map(i => i.k)); return <button key={c.conf} className="gk-conf-btn" onClick={() => setConf(c.conf)}><b>{c.conf}</b><small>{c.items.length} target{c.items.length > 1 ? 's' : ''}</small><Rec t={t} /></button> })}</div>
      </> : <>
        <button className="gk-back" onClick={() => setConf(null)}>‹ All conferences</button>
        <TargetsByConf stats={stats} marks={marks} only={conf} />
        <div className="gk-list">{(TGT_CONF.find(c => c.conf === conf)?.items || []).map(it => <div key={it.k} className="gk-row"><span className="gk-icon">{icon(it.k)}</span><div><b>{nm(it.k)}</b><BadgeWhy k={it.k} /></div></div>)}</div>
      </>}
    </div>}
  </>;
}

const OTHER: { icon: any; name: string; means: string }[] = [
  { icon: <span className="gk-emoji">👑</span>, name: 'Gold crown + BOSS', means: 'Your ticket is on this side.' },
  { icon: <span className="gk-faces">{img('art/jail-hova.webp')}{img('art/jail-nino-diesel.webp')}</span>, name: 'Mugshots', means: 'Which analysts are on that side. Tap an analyst up top to see all their picks.' },
  { icon: <b className="gk-up">▲</b>, name: 'Green arrow / green row', means: 'That bet is winning right now.' },
  { icon: <b className="gk-down">▼</b>, name: 'Red arrow / red row', means: 'That bet is losing right now.' },
  { icon: <span className="gk-live">● LIVE</span>, name: 'LIVE', means: 'Game in progress, score updates every 5 minutes. Gold border = a live game you have a ticket on.' },
  { icon: <span className="rk">#23</span>, name: 'Yellow number', means: 'College Top 25 ranking.' },
  { icon: <span className="gk-res"><b className="green">✓</b><b className="red">✕</b><b>∞</b></span>, name: '✓ ✕ ∞', means: 'Cashed, lost, push.' },
  { icon: <span className="gk-emoji">👑</span>, name: 'King of the Jungle tile', means: 'Predator & Prey plays: record and money.' },
  { icon: img('art/target-green.webp'), name: 'Green bullseye (Hit List)', means: 'Tommy AND Paulie are both on the same side as the 🎯 target. Same side on spreads: 279-224.' },
  { icon: img('art/target-red.webp'), name: 'Red bullseye (Hit List)', means: "Paulie is on the 🎯 side and his money is 0-9 points over his tickets (his sweet spot: 54-28 on spreads)." },
  { icon: img('art/menu-target.webp'), name: 'The Hit List tile', means: 'Top 5 🎯 targets with major Paulie money: record and money.' },
  { icon: <span className="gk-emoji">📋</span>, name: 'Shortlist tile', means: "Hova's stacked plays: record and money." },
  { icon: <KitchenAppliances size={22} />, name: 'Kitchen tile', means: 'First-half and totals plays from Cooking in the Kitchen.' },
];

export default function GmKey() {
  const [open, setOpen] = useState(false); const [openCombo, setOpenCombo] = useState<string | null>(null);
  const stats = useBadgeStats();
  const marks = useBadgeMarks(); const [pick, setPick] = useState<Kind | null>(null);
  const [arch, setArch] = useState(false); const [redRows, setRedRows] = useState<any[] | null>(null);
  const from30 = ymd(new Date(Date.now() - 29 * 864e5));
  const fired = new Set(marks.filter(m => m.date >= from30).map(m => m.k as string));
  const asleep = (k: Kind) => marks.length > 0 && !fired.has(k);
  // Boss 12/19 6:48 AM: the key ranks most money -> least money, last 14 days (all targets together count as one row)
  const from14 = ymd(new Date(Date.now() - 13 * 864e5));
  const net14 = (k: Kind) => { if (BONES[k as any]) return boneTally(marks, BONES[k as any].sp, from14).net; const ks = (k as any) === '__t' ? TARGET_KINDS : [k]; let n = 0; for (const m of marks) if (m.date >= from14 && ks.includes(m.k as Kind)) n += m.net || 0; return n };
  // Boss 12/19 6:51 AM: after the badges that make money come the badge COMBOS that make the most money together (last 14 days), then the losers.
  // A combo = two badges on the same team the same day. Each game counts once per combo. 4+ graded games to show.
  const combos14 = (() => { const g: Record<string, { ks: Set<Kind>; m: Mark }> = {};
    for (const m of marks) { if (m.date < from14 || DEAD.has(m.k) || !/^(W|L|Push)$/.test(m.result || '')) continue; const id = m.date + '|' + m.sport + '|' + normTeam(m.name); const e = g[id] || (g[id] = { ks: new Set(), m }); e.ks.add(m.k as Kind) }
    const out: Record<string, Stat> = {};
    for (const { ks, m } of Object.values(g)) { const a = [...ks].sort((x, y) => KIND_ORDER.indexOf(x) - KIND_ORDER.indexOf(y)); for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const k = a[i] + '+' + a[j]; const t = out[k] || (out[k] = { w: 0, l: 0, p: 0, net: 0, n: 0 }); if (m.result === 'W') t.w++; else if (m.result === 'L') t.l++; else t.p++; t.net += m.net || 0; t.n++ } }
    return Object.entries(out).filter(([, t]) => t.net > 0 && t.w + t.l >= 4).sort(([, a], [, b]) => b.net - a.net) })();
  const archived = KIND_ORDER.filter(k => ARCHIVE_ALWAYS.has(k) || asleep(k));
  // Boss 12/9: combos that win together AND are in the green up top (most money first, Boss 12/9); the rest below
  const all = Object.entries(stats).filter(([k]) => k.includes('+') && stats[k].w + stats[k].l > 0 && !k.split('+').some(x => DEAD.has(x)));
  const pct = (t: Stat) => t.w / Math.max(1, t.w + t.l);
  // Boss 12/9: 5+ games together to make the key (1-0 flukes stay tracked, show up once they earn it)
  const green = all.filter(([, t]) => t.net > 0 && t.w + t.l >= 5).sort(([, a], [, b]) => b.net - a.net || pct(b) - pct(a));
  // Boss 12/23 10:46 AM: a money-making combo with games TODAY is a button; tap it to see today's games with that combo. No games today = flat row.
  const todayD = ymd(new Date());
  const todayCombo = (k: string) => { const [a, b] = k.split('+'); const by: Record<string, { sport: string; name: string; ks: Set<string>; m: any }> = {};
    for (const m of marks) { if (m.date !== todayD) continue; const id = m.sport + '|' + normTeam(m.name); const e = by[id] || (by[id] = { sport: m.sport, name: m.name, ks: new Set(), m }); e.ks.add(m.k) }
    return Object.values(by).filter(e => e.ks.has(a) && e.ks.has(b)) };
  const comboItem = (k: string, rec: any) => { const games = todayCombo(k); const body = <><span className="gk-icon gk-icons">{(k.split('+') as Kind[]).map(x => icon(x as Kind))}</span><div><b>{(k.split('+') as Kind[]).map(x => BADGE_INFO[x]?.name || x).join(' + ')}</b>{rec}{games.length > 0 && <span className="gk-today">{games.length} game{games.length > 1 ? 's' : ''} today ›</span>}</div></>;
    return games.length ? <button key={k} type="button" className="gk-row gk-combo gk-combo-btn" onClick={() => setOpenCombo(openCombo === k ? null : k)}>{body}</button> : <div key={k} className="gk-row gk-combo">{body}</div> };
  const comboRow = ([k, t]: [string, Stat]) => comboItem(k, <Rec t={t} />);
  // Boss 12/23 10:53 AM: tapping a badge or a combo opens the same game pop-up as the Get Money boxes (full slips), not the little table
  const toRows = (ms: any[]) => { const seen = new Set<string>(); return ms.filter((m: any) => { const id = m.date + '|' + m.name; if (seen.has(id)) return false; seen.add(id); return true }).map((m: any) => ({ date: m.date, sport: m.sport, pick: m.name + lnTxt(m), matchup: m.game || m.matchup, result: m.result || '', by: m.mg ?? null })) };
  const pop = redRows ? <GamesPop title="Red flag" rows={redRows} days={['', '']} when="today and the last 14 days" onClose={() => setRedRows(null)} /> : pick === 'fire' ? <FirePop marks={marks} toRows={toRows} onClose={() => setPick(null)} /> : pick ? <GamesPop title={BADGE_INFO[pick]?.name || String(pick)} rows={toRows(last14(marks, pick))} days={['', '']} when="last 14 days" onClose={() => setPick(null)} />
    : openCombo ? <GamesPop title={openCombo.split('+').map(x => BADGE_INFO[x as Kind]?.name || x).join(' + ')} rows={toRows(todayCombo(openCombo).map(g => g.m))} days={[todayD]} when="today" onClose={() => setOpenCombo(null)} /> : null;
  return <>
    {/* Boss 12/20 5:29 AM: big silver key next to "Lists and badges" (swap in Nino's art when he sends it) */}<button className="gk-btn gk-key-big" onClick={() => setOpen(true)} aria-label="Open the key: what the symbols mean" title="Key"><img src="art/key-silver.webp" alt="" aria-hidden="true" /></button>
    {/* Boss 12/20 5:39 AM: the key opens as its OWN PAGE (full screen, room to breathe), not a cramped pop-up */}
    {open && <div className="gk-page-wrap" onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
      <div className="gk-modal gk-page" role="dialog" aria-label="Get Money key">
        <div className="gk-page-top"><button type="button" className="gk-back-page" onClick={() => setOpen(false)}>‹ Back to Get Money</button><img src="art/key-silver.webp" alt="" aria-hidden="true" className="gk-page-key" /></div>
        <span className="eyebrow">GET MONEY</span>
        <h2>The Key</h2>
        <p className="gk-note">Badges sit next to the team you're supposed to bet, everywhere that game shows up. The FADE badges (zebra, police car, rabbit, jailed gorilla, jailed bear) are the exception: they sit on the team you bet AGAINST. Records = how betting that badge has done, $200 a play. Tap a badge to see its games the last 14 days.</p>
        <h3 className="gk-h3">Badges</h3>
        <FlagKey onOpen={setRedRows} />
        <div className="gk-list">{(() => { const ranked = (['__t' as any] as Kind[]).concat(KIND_ORDER.filter(k => !TARGET_KINDS.includes(k) && !DEAD.has(k) && !asleep(k)).flatMap(k => k === 'bone' ? (Object.keys(BONES) as any[]).filter(bk => boneTally(marks, BONES[bk].sp).n > 0) : [k])).sort((a, b) => net14(b) - net14(a)); const row = k => BONES[k as any] ? <BoneRow key={k} bk={k as any} marks={marks} /> : (k as any) === '__t' ? <TargetRow key="__t" stats={stats} marks={marks} /> : (() => { const wk = last14(marks, k); const on = pick === k; return <div key={k} className={'gk-row gk-tap' + (on ? ' on' : '')} onClick={() => setPick(on ? null : k)} role="button" aria-expanded={on}><span className="gk-icon">{icon(k)}</span><div><b>{BADGE_INFO[k].name} <i className="gk-caret">{on ? '▲' : '▼'}</i></b><Rec t={stats[k]} />{marks.length ? <Week rows={wk} /> : <span className="gk-rec gk-week none">Last 14 days: loading…</span>}<BadgeWhy k={k} /></div></div> })(); return <>{ranked.filter(k => net14(k) > 0).map(row)}{combos14.length ? <div className="gk-combos-in"><div className="gk-combo-head">💰 Better together · last 14 days</div>{combos14.map(([ck, t]) => comboItem(ck, <span className="gk-rec gk-week">Last 14 days: <b>{t.w}-{t.l}{t.p ? '-' + t.p : ''}</b> · {Math.round(100 * t.w / Math.max(1, t.w + t.l))}% · <em className="green">{usd(t.net)}</em></span>))}</div> : null}{ranked.filter(k => net14(k) <= 0).map(row)}</> })()}</div>
        <h3 className="gk-h3">Everything else</h3>
        <div className="gk-list">{OTHER.map(r => <div key={r.name} className="gk-row"><span className="gk-icon">{r.icon}</span><div><b>{r.name}</b><p>{r.means}</p></div></div>)}</div>
        <h3 className="gk-h3 gk-tap" role="button" aria-expanded={arch} onClick={() => setArch(!arch)}>🗄 Retired & sleeping ({archived.length + 2}) <i className="gk-caret">{arch ? '▲' : '▼'}</i></h3>
        {arch && <><p className="gk-note">Kept for reference. Killed badges stay here; a sleeping one (no games in 30 days) comes back on the key by itself the day it fires again.</p>
          <div className="gk-list gk-archive">{archived.map(k => <div key={k} className="gk-row"><span className="gk-icon">{icon(k)}</span><div><b>{BADGE_INFO[k].name}{ARCHIVE_ALWAYS.has(k) ? ' · KILLED' : ' · sleeping'}</b><Rec t={stats[k]} /><BadgeWhy k={k} /></div></div>)}
          <DeadGreenFlag /><div className="gk-row"><span className="gk-icon"><span className="gk-emoji">🔒</span></span><div><b>Crew Locks tile · removed 12/13</b><p>Every analyst's locks together: record and money.</p></div></div></div></>}
      </div>
    </div>}
  {pop && <div className="gk-pop-top">{pop}</div>}</>;
}

// Boss 12/23 6:07 PM: "when I click on the flame I want to see what the different flames are, and the record for each. I don't want them all bunched into one."
const FIRE_SIGS: [string, string][] = [
  ['Tommy lock', 'Tommy Sharp locked this side'],
  ['Hova + Nino', 'Hova and Nino both on this side'],
  ['Paulie lock', 'Uncle Paulie locked this side'],
  ['Tommy + Paulie NFL', 'Tommy and Paulie on the same NFL side'],
  ['Nino + Paulie CBB', 'Nino and Paulie on the same college hoops side'],
];
function FirePop({ marks, toRows, onClose }: { marks: Mark[]; toRows: (ms: any[]) => any[]; onClose: () => void }) {
  const fs = useFireSigs(); const [sel, setSel] = useState<string | null>(null);
  const from14 = ymd(new Date(Date.now() - 13 * 864e5));
  const tal = (rows: any[]) => { const t = { w: 0, l: 0, net: 0 }; for (const r of rows) { if (r.result === 'W') t.w++; else if (r.result === 'L') t.l++; t.net += Number(r.net) || 0 } return t };
  const usd = (c: number) => (c > 0 ? '+' : c < 0 ? '−' : '') + '$' + Math.round(Math.abs(c) / 100).toLocaleString();
  const cell = (t: { w: number; l: number; net: number }) => <span className="fp-rec"><b className={t.w > t.l ? 'green' : t.l > t.w ? 'red' : ''}>{t.w}-{t.l}</b><small>{t.w + t.l ? Math.round(100 * t.w / (t.w + t.l)) + '%' : '—'} · <em className={t.net > 0 ? 'green' : t.net < 0 ? 'red' : ''}>{usd(t.net)}</em></small></span>;
  const fireM = marks.filter(m => m.k === 'fire');
  const stack = [{ key: '2', name: '2 flames stacked', rows: fireM.filter((m: any) => m.n === 2) }, { key: '3', name: '3+ flames stacked', rows: fireM.filter((m: any) => (m.n || 0) >= 3) }];
  if (sel) { const st = stack.find(x => x.key === sel); const rows = st ? st.rows.filter(m => m.date >= from14) : fs.filter(r => r.sig === sel && r.date >= from14);
    return <GamesPop title={st ? st.name : sel} rows={toRows(rows)} days={['', '']} when="last 14 days" onClose={() => setSel(null)} /> }
  const today = ymd(new Date());
  return <div className="modal-backdrop" onClick={onClose}><div className="modal gk-modal fp-modal" role="dialog" aria-label="Fire flames" onClick={e => e.stopPropagation()}>
    <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
    <span className="eyebrow">THE KEY</span><h2>🔥 The flames</h2>
    <p className="gk-note">Each flame on its own. The Fire badge pops when 2 or more stack on the same side. Tap one to see its games.</p>
    <div className="fp-head"><span></span><span>All-time</span><span>Last 14 days</span></div>
    {FIRE_SIGS.map(([k, d]) => { const all = fs.filter(r => r.sig === k), wk = all.filter(r => r.date >= from14), td = all.filter(r => r.date === today).length;
      return <button key={k} className="fp-row" onClick={() => setSel(k)}><span className="fp-name"><img src="art/signal-flame.webp" alt="" /><span><b>{k}</b><small>{d}{td ? ' · ' + td + ' today' : ''}</small></span></span>{cell(tal(all))}{cell(tal(wk))}</button> })}
    <div className="fp-sub">Stacked</div>
    {stack.map(x => <button key={x.key} className="fp-row" onClick={() => setSel(x.key)}><span className="fp-name"><img src={'art/icon-fire-' + x.key + '.webp'} alt="" /><span><b>{x.name}</b><small>The Fire badge</small></span></span>{cell(tal(x.rows))}{cell(tal(x.rows.filter(m => m.date >= from14)))}</button>)}
  </div></div>;
}
