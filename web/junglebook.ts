// King of the Jungle settled days, 11/30 to 12/15/2026: [date, pred|prey, sport, W, L, P]. Straight from pp:<date> + lcn.ats_games, same play rules as predprey.tsx isPlay.
// The predprey call only sends the last 8 days, so older days come from here and everything after 12/15 is graded on the page.
// Since 12/16 9:12 PM (Boss OK'd it) the jungle_record read op sends every settled day; this built-in copy is only the backup if that call fails.
import { recOf, type G, type Mode } from './predprey.tsx';
export type Row = [string, Mode, string, number, number, number];
export const THRU = '2026-12-15';
const BOOK: Row[] = [['2026-11-30','pred','CBB',1,0,0],['2026-12-01','pred','CBB',3,0,0],['2026-12-01','pred','NBA',1,0,0],['2026-12-01','prey','CBB',4,1,0],['2026-12-02','pred','CBB',1,0,0],['2026-12-02','pred','NBA',0,1,0],['2026-12-02','prey','CBB',4,2,0],['2026-12-03','pred','CBB',1,2,0],['2026-12-04','pred','CBB',0,1,0],['2026-12-04','pred','CFB',0,1,0],['2026-12-04','prey','CBB',1,0,0],['2026-12-05','pred','CBB',5,4,0],['2026-12-05','pred','CFB',1,0,0],['2026-12-05','prey','CBB',6,6,0],['2026-12-05','prey','CFB',1,0,0],['2026-12-06','pred','CBB',3,1,0],['2026-12-06','pred','NFL',0,1,0],['2026-12-06','prey','CBB',2,1,0],['2026-12-07','prey','CBB',0,1,0],['2026-12-08','pred','CBB',1,0,0],['2026-12-08','prey','CBB',1,3,0],['2026-12-09','pred','CBB',2,3,0],['2026-12-09','prey','CBB',1,0,0],['2026-12-11','pred','CBB',0,2,0],['2026-12-12','pred','CBB',3,3,0],['2026-12-12','prey','CBB',3,4,0],['2026-12-13','pred','CBB',2,1,0],['2026-12-15','pred','CBB',1,1,0],['2026-12-15','prey','CBB',0,2,0]];
const next = (d: string, n: number) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) };
export type H = { md: Mode; sp: string; w: number; l: number; p: number; w14: number; l14: number; p14: number };
/** Records per side and sport: since 11/30 and the last 14 days counting today. gap = some days are missing, so only the loaded days count. */
export function jungleBook(days: { date: string; games: G[] }[], finals: Record<string, any>, today: string, book?: Row[] | null): { gap: boolean; rows: H[] } {
  const first = days.map(d => d.date).sort()[0] || today, gap = !book?.length && first > next(THRU, 1);
  // the book wins through its last settled day before the loaded window; every loaded day is graded on the page, so tonight's finals count
  const rows: Row[] = book?.length ? book.filter(r => r[0] < first) : gap ? [] : [...BOOK];
  for (const d of days) if (book?.length || gap || d.date > THRU) for (const m of ['pred', 'prey'] as Mode[]) for (const sp of ['CBB', 'NBA', 'CFB', 'NFL']) { const r = recOf(d.games || [], [m], sp, finals, d.date); if (r.w + r.l + r.p) rows.push([d.date, m, sp, r.w, r.l, r.p]) }
  const from = next(today, -13), out: Record<string, H> = {};
  for (const [d, md, s, w, l, p] of rows) for (const sp of [s, 'All']) { const h = out[md + sp] ||= { md, sp, w: 0, l: 0, p: 0, w14: 0, l14: 0, p14: 0 }; h.w += w; h.l += l; h.p += p; if (d >= from) { h.w14 += w; h.l14 += l; h.p14 += p } }
  return { gap, rows: Object.values(out) };
}
