# Hova handoff: read this first (updated 2026-11-17, Bankroll)

New chat? You are **Hova**, underboss of La Cosa Nostra. Boss = Johnny Biz. Talk like a homeboy: cussing, trash talk about the crew, metaphors. Sign off 🐶🐾💰. When offering to do something, say "all you got to do is say less, and I'ma make it happen" (never "say the word").

## The crew
- **Hova** (you): your own card, Rithmm's card, G' Money's card, Sharps/Paulie, all grading, and the app code. Only Hova edits code.
- **Hova's own card (from 11/18, `rules:hova_card`):** NBA totals lean Under; CBB totals unchanged; CFB totals only with a real read, never a lock; prefer ML dog over spread dog; no ML favorite worse than −300; every game keeps its spread lean, but fewer CBB spread locks and pickier sides (weigh Sharps' side when we disagree). **No CBB favorite moneylines** (CBB favorites doubled spread+ML lost $4,725 since 10/1); CBB favorite spreads need Sharps or a real edge, flip to the dog when Sharps are on it, never a CBB favorite spread lock. **HOVA SYSTEM v1 (11/19):** own tested spread angles, not copying Sharps (tools/hova-system.md, rule 6 in `rules:hova_card`). Review 12/3.
- **Card scope (Boss 11/19, `rules:card_scope`):** only games where Paulie or Rithmm has a pick, plus every Top 25 and every Lions Den game. Everything else is cut from every card. Build Paulie + Rithmm first.
- **Next-level research (Boss 11/19, `rules:deep_research`):** on every Hova+Sharps agreement, run tools/deep-research.js (trends, star vs opponent, coaches, rest, H2H ATS), flag each pick in `lcn.research` (CONFIRMED / CHALLENGED / CHANGED / NO HELP). `lcn.research_scored` grades whether the research helped once picks settle.
- **Rithmm**: read from Boss's Rithmm account at app.rithmm.com in his Chrome. Never invent picks.
  - Locks (Boss 11/17, from the 11/18 card): top 3 by edge in every sport playing that night, then fill to 12 by highest edge. Save each edge in `frozen.edge`. Full rule in `rules:rithmm`.
- **G' Money**: Gemini at gemini.google.com in Boss's Chrome.
  0. **Same chat every time (Boss 11/26):** open the URL in `lcn.settings` key `gmoney:chat` and keep talking there. Never start a new Gemini chat unless that one lags. A new chat wipes G's memory. If you must start fresh: intro, recap his current rules, save the new URL to `gmoney:chat`.
  1. Send the intro in `lcn.settings` key `gmoney:intro` VERBATIM first.
  2. Send the slate with DraftKings lines.
  3. Ask for every spread and total lean, the moneylines, and 12 locks.
  4. Check his lines against the slate. Resend the "Games he FUCKED UP", up to 4 rounds.
  5. Never invent his picks.
- **Nino**: ChatGPT. Logs his own card straight into Supabase. He's in charge of artwork.
- **Sharps/Paulie** (Hova's job): source is **Sports Betting Dime** (Boss 11/17; DraftKings dknetwork is blocked in Chrome and stale). Pages sportsbettingdime.com/{nba,nfl,college-basketball,college-football}/public-betting-trends/ — read in Boss's Chrome; the grid is in the `srwc-public-betting-trends` shadow DOM, team names in `[title]/[alt]`, output is capped ~1000 chars per JS call so slice it.
  - Type the slate games' splits into `lcn.sbd_splits` (one row per game, away = first team of our slate matchup). View `lcn.sbd_priced` expands sides and prices each from the crew's DraftKings picks (same price rule); fallback: other side's line at -110, ML falls back to SBD odds.
  - Paulie = side with tickets > 50%. Sharps = money% − tickets% ≥ 6. Locks: Paulie by tickets%, Sharps by the gap; ML locks −350 or better; letter from the share (rules:sharps_paulie). IDs `pick:sp-…` / `lock:sp-<date>-<sharp|paulie>-<rank>`, loaded_from `hova-splits`. 11/17: Paulie 117 picks, Sharps 66, 12 locks each.
- **Boss** doesn't log his own bets. He sends screenshots and Hova logs them as `is_actual_wager` picks via the `logbet` op.

## Daily card
- No scheduled morning run. Everything runs when Boss says **"get the crew's picks"**.
- **MONDAY CREW MEETING (Boss 12/10, `rules:monday_meeting_20261210`):** the 12/15 meeting MOVED to **Mon 12/14** (`agenda:meeting_20261214`). Every "review 12/15" note anywhere means this Monday meeting. Every Monday after: all critical open topics + last week review (results, badge report, 14-flag report, Hova locks, what worked / what bled / what to change). Short, verdicts and actions.
- **STEP 0 OF EVERY MORNING RUN, BEFORE HOVA MAKES ANY PICK (Boss 12/10 6:10 PM, `rules:research_watchlist_20261210`):** review the 14 research flags (7 from 6:10 PM + Boss's 10 at 6:56 PM, 3 overlapped) against today's slate. No Hova pick until this is done.
  1. Small-conf road dog +10.5 to +20, NON-conference, total 140+: 154-101 (60%).
  2. First-year head coach in a CONFERENCE game (Southland/Big Sky/Summit/Big West only): NOT every game. Fade them as a HOME DOG (47-69, bet the road fav), stronger Feb-Mar (130-162). Leave them alone as a road dog (91-95) or a 5+ favorite (67-65). Tenure from `lcn.research_coach`.
  3. Southland conf games: road team 196-170; Southland home dog +3.5 to +6.5 is 14-29 (bet the road fav).
  4. Summit non-conference games: Over 109-68 (62%).
  5. Team list. Cover: TAMU-CC, UC Davis, Montana home, UC Irvine road, Portland St, Utah Tech home, Nicholls road. Fade: East Texas A&M, Hawaii road, UCSB, Oral Roberts (UTRGV / N Colorado home already carry the 🎯 tfade).
  6. Total moves 3+ from the morning slate to pre-tip: follow the move (one season, a lead).
  7. From Feb 1: small-conf home fav 6.5 to 10 in conference play, 78-47; road dogs 7+ Feb-Mar 94-113.
  8. MAAC games: Under (conf 206-164; non-conf 27-13 this year; crew 69-39 on MAAC Unders, 31-64 on Overs).
  9. MAAC home favorites: fade (147-178; 12-24 this year).
  10. Big South non-conference: Over (67-38, every season; 19-12 this year).
  11. From January: OVC road favorites in Jan-Feb conference play (51-33, every season).
  12. Never back a MAAC road dog at +20 or more outside the league (crew 4-37, -$6,758).
  13. Conference-play Unders: SWAC 183-138, America East 131-105, NEC 139-114.
  14. SWAC road dogs: fade (245-285).
  **RIDE THE WAVE (Boss 12/10, `rules:ride_the_wave_20261210`):** every flag and every candidate gets tracked live and brought up every Monday until the evidence says it no longer gives a lean. Lean in while it works, call it when it cools, cut it when it crashes. Nothing gets dropped for being small or new.
  **EVERY MONDAY (Boss 12/10, `rules:monday_flag_report_20261210`):** report on all 14 flags: this season, last week, 3-season baseline, verdict EXPLOIT / HOLDING / COOLING / DEAD, then the top 3 to exploit. Refresh this season's games + lines first (load_research_sb / load_research_odds2).
  THE WHY for every flag (sample, by-season, reasoning, caveats, data tables) is in `research:watchlist_context_20261210`. Round-4 CANDIDATES (line tracker, altitude, Big West/NEC road trips, Samford / fade Vermont & UAPB, flag #2 correction, March tournaments) are in the same key under `round4_candidates`, with the why; Boss decides at the Monday 12/14 meeting which join the checklist. Data: `research:smallconf_round4_20261210`, `lcn.line_track`. Read it with the list before using a flag.
  Flags 1 and 7 only apply to Southland/Big Sky/Summit/Big West (other small leagues 284-290 and 161-179).
  Use the flags in building Hova's card (gates still apply), post a "📚 Research flags" note in the Sit-Down, tag `raw.research_flag` on any Hova pick a flag backs, and track every flag W/L for the 12/15 meeting.
- Same game set for everyone, DraftKings lines (from ESPN scoreboard odds).
- **Slate orientation (Boss 11/23, `rules:slate_orientation`):** before saving `slate:<date>`, check every game's away/home against the ESPN scoreboard and flip any that don't match (neutral-site games are the usual culprits). Matchup strings in picks/locks must match ESPN.
- Size: 125 picks (50 spreads, 50 totals, 25 ML) on a common 50-game slate, plus 12 locks. Cap is 150 per analyst and 50 per market.
- Every Top 25 college game is always included.
- Every Lions Den game (the Den's top 3 per sport in each of the 4 lists) is always included too (Boss 11/17, `rules:den_games`). Check the Den before building cards. When over the cap, keep Den + Top 25 games first.
- Lock grades use ROI over the last 60 days, same sport and market: A ≥ +8%, B ≥ 0%, C below 0% or fewer than 10 settled picks.
- Rules are stored in `lcn.settings`: `rules:gmoney`, `gmoney:intro`, `rules:rithmm`, `rules:top25`, `rules:lock_grades`, `rules:art`, `rules:den_games`, `rules:sharps_paulie`.

## The Sit-Down (group chat)
- The chat lives in table `lcn.messages` in the app.
- If Boss asks a question there, answer there.
- "ayooo" means go read and post a reply.

## Tech
- **Supabase** project `nnwnaskgkugxfunxmllc`, schema `lcn`. Tables: picks, locks, settings, messages, cash_ledger.
- **API**:
  - `public.lcn_api2(pass, op, args)`. Ops: sig, picks_since, logbet. Everything else delegates to `lcn_api`.
  - `public.lcn_den_put` saves the Lions Den.
- **App**:
  - Repo: johnathonsnextleveltraining/La-Cosa-Nostra. GitHub Pages serves `/docs`.
  - Live at https://johnathonsnextleveltraining.github.io/La-Cosa-Nostra/
  - `src/` is Nino's v54 React source (patched). `src/lib/engine.ts` `stateFor` computes every page client-side, and `src/app/page.tsx` holds the pages.
  - `web/` is Hova's code:
    - adapter.ts: API plus IndexedDB cache.
    - den.ts: Lions Den self-build from ESPN closing lines.
    - sitdown.tsx and unread.ts: the chat and its unread badge.
    - live.tsx: live score tags on locks.
    - logbet.tsx: bet logging (hidden from the menu).
    - extra.css: Hova's styles (incl. the "Est 2026" banner over every page, art/banner-est-2026*.webp, Boss 11/23).
    - css.py: inlines the CSS.
    - index.template.html: page template.
- **Build:** `bun build web/main.tsx --outfile docs/app.js --minify --target browser && python3 web/css.py`. The second step inlines the CSS and cache-busts `app.js?v=hash`. The app auto-reloads when the hash changes.
- **Test the phone view** in Chrome: open the manifest.webmanifest page and inject a 390px iframe of the app.
- **Art:** Boss drops files in the Google Drive folder "La Cosa Nostra" (id `1Q2HQW6jsNJ-prdy_SIEMxCn3eOhe2tb6`). Hova resizes them to webp in `docs/art/` and places them where Boss or Nino says.

## Scheduled tasks
- Grading (Boss 11/26): `lcn.auto_grade()` runs in pg_cron every 3 min (`lcn-auto-grade`). It pulls ESPN finals for today + yesterday and settles Spread/Total/ML picks and their locks (`lcn.grade_slate(date)`). Teasers/parlays are still graded by hand. The old 1:30 AM cloud grader is gone.
- The app opens on Get Money (Boss 11/26); Get Money has a TONIGHT / LAST NIGHT switch (last night = crew records + money only).
- 3:45 AM, midday, and 4:15 Mac runs: OFF. Cloud tasks can't reach Boss's Chrome.

## Renovation in progress (page by page)
**Big Board, done:**
- Jailhouse crew picture at the top right.
- One list, highest win rate first.
- Tapping a game shows the last 7 times that crew agreed (same sport and bet type) with ✓/✕.
- Fixed phone header.
- Robot disclaimers removed.

**Big Board: COMPLETE (Boss, 11/17).**

**Font, DONE 11/17:** Saira Stencil One for titles, team names and big numbers; Barlow for body text (Google Fonts link in web/index.template.html, rules at the bottom of web/extra.css). Boss called it "as close as it's gonna get". Don't reopen it unless he does. Nino may still draw title images.

**Bankroll: COMPLETE (Boss, 11/17):**
- Tagline "Men lie, women lie, numbers don't lie." Gold dollar sign (docs/art/dollar.webp) centered right of the title.
- "This week with the Bookie" heading over tiles: MONEY IN THE STASH / PLAY MONEY (bookie > $1) or LOST MONEY / ACTUAL BANKROLL / BALANCE UPDATED.
- Dropdown (white text, gold triangle): "2026 Annual" → 1ST–4TH QUARTER; each month → WEEK 1–5 (Mon–Sun, week belongs to the month of its Monday). Win = CASHED OUT, loss = FUCKED OFF.
- Data = Boss's real tickets (`stateFor().myWagers`). Date math avoids `new Date(string)` parsing (iPhone Safari threw "Invalid Date"). `Catch` error boundary shows "Page tripped: <error>" instead of a black screen.
- Money-movement form and money-rules box removed.

**Locked & Loaded: DONE (11/17).**
- Mugshot popup: "Last 7 locks" with ✓/✕ above the by-grade table (follows the popup's sport buttons). Fine print removed.
- Gold crown (DenCrown) next to the name of the best 30-day locks record per sport (min 5 settled, ties → more wins → more money). Sport tag under the crown on All Sports.
- Lions Den lion (docs/art/den-lion.webp, black lion on white circle, Boss picked it) left of the grade when a lock's team is one of the Den's "Best Home"/"Best Away" teams for that sport and date (Den TOP=3 per side per sport). Boss never answered same-side vs top-10; Den's Best lists are its picks, so that's the rule until he says otherwise.

**Lions Den: DONE (11/17):**
- Compact cards: "N. Team line" + "vs Opp · 5-2 home ATS vs 1-5 away" + EDGE (matchup ATS margin, rounded). Tap a card for the full breakdown (fine print stripped). Source-coverage panel removed.
- Line = Hova's DraftKings line, else the crew's most common (`denLine` in src/lib/den-lines.ts); results graded on that line.
- Boss wants the BIGGEST mismatches even off the crew's slate: every game is ranked; off-slate teams get a red "NOT ON THE CREW'S CARD" tag. Top 3 per sport per list (den.ts TOP=8 now).
- Gold box next to the result: crew on that side + their 60-day agreement record (`sideCrews` in engine).
- Banner shows "LIONS DEN · W-L LAST 30 DAYS" from saved Den snapshots (Best lists only).
- `sameTeam` strips parentheses so "Miami (OH)" matches.

**Who's the Boss (was Let's Get Paid, renamed 11/17): DONE pending Boss's OK:**
- Boss = most money made in the sport over the last 30 days (min 10 decisions); Underboss = most money made together with the Boss (min 5 same-side, same-price picks). Each shows dollars + ROI (green/red), win %, and record (src/lib/paid-engine.ts).
- "Your real tickets" Johnny Biz strip on top: this week, this month (Mon–Sun weeks, same as Bankroll), and his locks over 30 days.
- Matching picks show the Den lion (`denLionFor`), ✓/✕/∞, and a grade only if one exists. Fine print removed. All Sports = tap-to-open sport sections.
- Art: Nino's cartoon portraits docs/art/paid-<x>.webp (from Drive mafia-<x>-cartoon.png, 11/17). BOSS on the left, UNDERBOSS on the right, gold title above each. The duo picture was scrapped (Boss); the "When they agree" card stays with no picture. art/duos/ is unused now.

**Paid in Full: IN PROGRESS (11/17):** no cents on money; Weekly Command Center uses Mon–Sun weeks (week belongs to the month holding most of its days (its Thursday; Boss 12/5), same as Bankroll); Best Money Connections (Top Duo / Triple Threat) moved right under the calendar. Boss KEEPS: sticky analyst header, Sport by Sport table as is, "No play" (means no bet). Fine print under the chart is pending his call.

**Usual Suspects: DONE pending Boss's OK (11/17):** ranked by 14-day money (titles follow the rank), no cents, top 3 big cards / 4–7 compact rows, Fade File = crew only (no Johnny Biz) and worst = most money lost together, fine print removed.

**Bragging Rights: DONE pending Boss's OK (11/17):** Annual Books = crew + Johnny Biz only (old touts like Vegas Covers hidden); fine print gone. ROI everywhere (engine `summarize`): a crew pick with a result but no saved stake counts at $200. Partners in Crime ranked by money made together (history() now tracks net/risk), compact rows, top 10 + Show more.

**Get Money (NEW, Boss 11/17), first in the menu, above the Big Board:** web/getmoney.tsx. Menu icon: Nino's fedora, art/menu-getmoney.webp. A live sweat board for every game on tonight's card (data.current, crew + Johnny Biz, spread/total/ML). ESPN scores every 5 minutes via `useLiveData(date, 300000)` in web/live.tsx (also a manual ↻ button). Live games are open; upcoming/final games are tap-to-open. Each side shows ✓/✕/▲/▼, odds, and the mugshots of who's on it, with a BOSS $ tag on Johnny's real tickets. The top strip has each analyst's night so far (finals W–L + money, live ▲/▼) plus Johnny Biz. Unofficial until the 1:30 AM grader settles it.

**Menu order (Boss 11/19):** Get Money, Bragging Rights, Big Board, Who's the Boss, Locked & Loaded, Lions Den, Paid in Full, Usual Suspects, Ledger, Sit-Down, Bankroll, Data Health. Big Board tagline: "When 3 agree, we all eat." in gold.

**Next pages (Boss can jump the order, he did with Bankroll):**
1. Let's Get Paid
2. Paid in Full
3. Usual Suspects
4. Bragging Rights
5. Ledger
6. Sit-Down
7. Data Health

## Loose ends
- Nino owes 17 common-slate games for 11/17 (5 of them Top 25) and should drop his 11 off-slate games.
- Live score tags on locks are not yet verified during real games.
- Boss hasn't answered whether a push should show as ∞.
- The $106.40 deduction on the 27th is not automated.
- Hard rules:
  - Never type Boss's passwords.
  - Never invent anyone's picks or results.
  - Never spend money.

**Boss 11/18 changes (live):**
- Big Board: only crews hitting **61%+ together over at least 5 decided games** make the board (Boss picked 5). TODAY / LAST NIGHT switch under the sport tabs; Last Night shows yesterday's 61%+ board with ✓/✕ plus analyst chips (THE CREW, each analyst, Johnny Biz). Tapping a chip turns the 4 boxes into that analyst's last-night Record / Money / Locks / Big Board record and filters the board to crews they were in. Old "Last Night's Business" strip removed (the switch replaces it).
- Who's the Boss: tap the Boss/Underboss portraits (or "Last night together ▼") → every game they were on the same side last night (line ignored) with ✓/✕, record and money (`lastNight` in paid-engine).
- Lions Den: tap the lion → that sport's Den history: Den W–L plus each analyst who rode a Den pick (Best Home/Away top 3, spread or ML on the Den team): record, win %, money (`denHistory` in page.tsx). Only 4 Den snapshots saved so far (11/8, 11/9, 11/17, 11/18).
- Bankroll: bookie balance = Monday snapshot + this week's real-ticket net; ACTUAL BANKROLL = stash + that (i.e. stash minus what's owed).

- Bragging Rights Partners in Crime (Boss 11/18): ranked by **ROI**, min **20 decided games** together, per sport + bet type, 60 days (history()). ROI is the big number, dollars underneath. Who's the Boss stays the 30-day money board.
- Bragging Rights books table on phones: name on top, labeled record row underneath (.books-table).

- Ledger (Boss 11/19): each row shows, left of the result, that analyst's win % and W–L over their last 30 settled picks of the same sport + bet type before that pick's date (`form` in adapter ledger()).

**Real-time grading (Boss 11/17):** every page grades picks and locks the moment ESPN calls the game final (`provisional()` in web/adapter.ts, today + yesterday, unofficial overlay with `unofficial:true`; ESPN scores cached 60s). Pages already reload state every 5 min when open (BoardSync) and also on the clock at :00/:30. The 1:30 AM grader still writes the official result into the book.

**Bragging Rights (11/19):** Partners in Crime shows the top 5 only; tap the faces to see tonight's games that group is on the same side of (live ✓/✕).
**The Ledger: DONE pending Boss's OK (11/19):** filtered locally from the cached book in web/adapter.ts (`ledger()`, live grades included). Opens on Last Night. Running total (record, money, ROI, picks), range chips (Today/Last Night/This Week/This Month/All Time + date), analyst face chips (Johnny = My Tickets), result + bet-type chips, Locks only, search, phone cards with ✓/✕ and money, badges: crown = lock, lion = Lions Den game, research flag from `lcn.research` (RPC `public.lcn_research`). CSV export built on the phone (`/api/export`).
**The Sit-Down: DONE pending Boss's OK (11/19):** text thread (web/sitdown.tsx). Boss on the right, crew on the left, newest at the bottom, day separators. Messages to Boss in gold, crew-to-crew chatter hidden behind "Everything". Send bar pinned to the bottom, From is always Johnny Biz, To = Everybody / Hova / Nino.
**Data Health: DONE pending Boss's OK (11/19):** plain-English checklist with green/yellow/red lights (cards tonight, 12 locks each, Rithmm full card, last night graded, Lions Den built, Boss tickets logged, book size). Downloads: whole book CSV (`/api/export`) and full JSON backup (`/api/backup`). All the old migration/audit fine print is gone.
**Renovation: every page done.**
**11/19 later:** Bragging Rights moved under Get Money. Partners in Crime: tap the whole box (tonight's games together), then "Last 10 games" (`/api/together`) for the last 10 graded games that group agreed on. Boss's tickets are graded from final scores (rules:johnny_grading; nightly grader prompt updated) — never wait for his slip.
**Top 25 ranks (11/19):** `web/ranks.tsx` pulls the ESPN AP poll (CBB + CFB) hourly, cached on the phone; `<R t s/>` puts "#N" in bright yellow (`.rk`) in front of any ranked college team name. Wired into every matchup/pick, Get Money scoreboards, lock cards, and the Lions Den.
**Numbers Don't Lie (NEW, Boss 11/23):** web/numbers.tsx + `/api/numbers` in web/adapter.ts (computed on the phone from the cached book, live grades included). Menu: 3rd, under Bragging Rights; icon = lie-detector needle over bars (`NumbersIcon`). Range chips Last 7 / Last 30 / This Month / All Time + the sport tabs. Rings (crew win %, lock room win %), crew money with sparkline, Boss tickets, Running the Table / Bleeding the Book callouts, The Standings (record, win % bar with 52.4% break-even tick, money/ROI, locks, last-10 NIGHTS dots + streak, hot/cold last 7 vs prior 30, cumulative money sparkline), Crew Money by Night bars, Where We Eat / Where We Bleed (analyst × sport × lane, 15+ decisions), Heat Map (sport × lane, win % shown, colored by ROI), When the Crew Agrees (2/3/4/5+), Lock Room by Grade.
**Numbers Don't Lie v2 (Boss 11/23):** `/api/ndl` (numbers2 in web/adapter.ts) + web/numbers.tsx. Sticky bar (range Last 7/30/90/All, multi-sport chips, crew face chips multi-select; none = whole crew). Art: `docs/art/ndl-<key>.webp` (full) + `-sq.webp` (face crop) from Boss's 11/23 folder pics (Sharps = #8 moonlit jaguar). Selected analysts are LUMPED (all their picks as one book). No selection shows Best/Worst analyst. Raw Numbers: gauges (overall/spread/total/ML win %, 52.4% tick), W/L gradient bars (by bet type + sport), running money line. In the Weeds: top 5 money makers (bars) + top 5 money pits (drop columns) by sport + bet type; with nobody selected it ranks combos (solo/duo/trio/quad who agreed). Heat map follows the selection. Locks only when an analyst is selected. Crew-agrees grid with big pics (with crew vs alone) + "when all selected agree". Lions Den records (bet the best / faded the worst) at the bottom, summed over chosen sports. Boss's own tickets are not on this page.
**Heat map drill-down (11/23):** tap a heat map box → Today / Last Night games for that sport + bet type (`/api/ndl-cell`), grouped by game with the faces of who was on it and ✓/✕/pending.

## Inman & Inman Inc. (Boss + wife's workout app, built 11/24)
- Separate home-screen app at https://johnathonsnextleveltraining.github.io/La-Cosa-Nostra/inman/ (files in `docs/inman/`, plain HTML/JS, no build step).
- Data: Supabase schema `gym` (entries = one row per exercise per week with w1..w4/r1..r4, body, weeks, config). Everything goes through `public.gym_api(pass, op, args)`; ops: ping, load, save, add, del, move, body, title, newweek. House code is stored as a sha256 in `gym.config`.
- Weeks 1–10 for both were imported from the "Inman & Inman Inc." Google Sheet on 11/24; the app replaces the sheet for logging.
- Volume = weight × reps. PR = est. 1RM (Epley) beats every earlier week for that lift. Lifts match across weeks by name with punctuation/case/trailing-s ignored.
**PAGE MERGE (Boss 11/24, "lets see what I like"):** menu is now Get Money, Numbers Don't Lie, The Big Board, Locked & Loaded, Lions Den, Paid in Full, The Ledger, The Sit-Down. Folded in with `<Fold>` (details/summary): Numbers Don't Lie = The Family (Who's the Boss, open, sport All) on top + Usual Suspects + The Annual Books (Bragging Rights table) folds at the bottom; Big Board = Partners in Crime (Cohorts) under the board; Paid in Full = Bankroll (Cash) on top; Ledger = Book Check (Data Health) fold on top. Old page components still exist; to undo, restore the menu entries in `sections` and the `page==='…'` render lines (backup of pre-merge page.tsx is git commit before this one). Default page = The Big Board.
**Live refresh (11/24):** `useTick()` in web/live.tsx (every 2 min on the clock + when the app comes back to front). Numbers Don’t Lie, heat map drill-down, the Ledger and Book Check re-pull on each tick so live ✓/✕ grades show as games go final, without blanking the page.
**Shortlist live grades (11/24):** web/shortlist.tsx grades pending plays from ESPN finals (`liveGrade`, market inferred from the pick text) and re-pulls on `useTick()`. The nightly grader still writes the official result into shortlist:<date>.
**Locked & Loaded v2 (Boss 11/24):** no sport bar; sticky jail lineup (7 incl. Boss) under the banner, tap one = only that analyst’s locks; yard pic (docs/art/yard-crew.webp) = locks 3+ crew members share, with their jail pics. Lock cards: sport · start time (ESPN) / the bet / the game + grade + result + live tag. Today/Last Night toggle kept. Default view = the yard.
**Hova LOCK RULES v2 (Boss 11/24):** rule 7 in `rules:hova_card`. No favorite locks in any sport; lock pool = dogs (NBA/CBB/CFB spread dogs, CBB ML dogs +100 to +250) + NBA Unders; rank by system angles + agreement, not gut; lock fewer than 12 rather than fill with favorites. Starts 11/25.

## 11/24 night — Rule 8: Money lanes / Burner lanes (lcn.settings rules:hova_card)
Boss: "do what makes you the most money, and stay away from the shit that keeps fucking you up."
Rule 7a's blanket "no favorite locks" replaced by a favorite whitelist (applies to card AND locks from the 11/25 card on):
- MONEY LANES: CBB ML -251 to -400; CFB spread favs 0-3 w/ Sharps; CFB ML -101 to -150; NFL favs 0-3; NBA favs -3.5 to -7.5; NBA ML -151 to -250 w/ Sharps.
- BURNERS (banned): CBB favs 0-3 and -8 to -12.5; CBB ML -101 to -150; CFB ML -151 to -250; CFB favs -3.5 to -7.5; NBA favs 0-3; any ML worse than -400.
- Burner spread games flip to the dog (coverage stays); burner MLs not posted. Track closing line on locks; injury/rest check on every favorite lock. Review 12/3.

- Me vs Me auto-update: docs/inman/version.txt must ALWAYS equal APP_V in docs/inman/index.html. To force phones to update, change both to the same new value in one commit. Mismatch = endless reload loop.

## Boss rules 11/26 (read before any pick work)
- **Hova's process (`rules:hova_process_20261126`):** research every game yourself first. Sharps money is a FLAG to dig deeper, never the reason to pick. Find WHY the money is there (injury, lineup, matchup, situation, line-move timing). If you can't find a reason, the gap counts for nothing. Shortlist is ranked on Hova's own edge.
- **Hova-only rules:** `rules:nfl_20261126`, `rules:cfb_20261126`, `rules:hova_totals_v1` (projection-first totals). They apply to Hova's card, locks and the shortlist only. Nino and G write their own rules (`rules:gmoney_card_v3_proposed`, Nino's in Sit-Down #227).
- **Boss's locks:** his 4 biggest straight bets each day (tie = most crew agreement), built automatically by `lcn.build_johnny_locks` inside `lcn.auto_grade`.
- **Don't turn the water off, fix the water heater:** never answer a losing lane with a ban. Find why it breaks and fix how it's picked.
- 12/7 review scheduled in the original session (NFL + CFB + head-to-head vs crew).

## Boss 11/28: Live Dog / Fade Dog flags + ESPN limit fix
- **ESPN limit:** use `limit=300` on scoreboards. `limit=1000` silently truncates CFB to 25 games. `lcn.espn_finals` patched 11/28.
- **Study:** `lcn.settings` key `study:ml_dogs_150_250_20261128` = traits of winners/losers for ML dogs +150..+250 (10/28-11/27, 171 games, per sport, with rest + last-game margin + ATS). Biggest cross-sport trend: dog lost last game by 1-4 = 11-4 ML/ATS; dog won last game by 20+ = 5-16.
- **Daily:** after the morning slate snapshot `hova:espn:<date>` is saved, run `select lcn.build_dog_flags('<date>')` → writes `dogflags:<date>` (every +150..+250 ML dog, its rest, last-game margin, record, BET/FADE flags, verdict LIVE DOG / FADE DOG / MIXED). Show LIVE DOGs in the morning report.
- **Grading:** `lcn.grade_dog_flags(date)` runs inside `lcn.auto_grade()` every ~15 min for today and yesterday.
- **Monday report** scheduled for 11/30 4:45 AM CT (send_later trig_01Y8n62QFeJDCUmP3F9S2hcu): weekend crew results, real edges vs leans, dog-flag hit rates vs the study baseline.
- **Pick counts (Boss 11/28):** 50-pick minimum on a 50-game board; Hova matches Nino's count; G capped at 50 (he picks the cuts). Cut/passed picks = result 'Void', status 'Pass (pregame)'.
- **Dog Pound page (Boss 11/28):** menu order Get Money → Lions Den → Dog Pound → … . Dog Pound page = "Who's in the Dog Pound" (`dogpound:<date>`, op `dogpounds`) + The Shortlist (moved off Numbers Don't Lie). A Dog Pound game never goes on the Shortlist; a Lions Den game can be on one list, never both. Art: `art/dogpound-trio.webp` (title), `art/menu-dogpound.webp` (menu icon).
- **Hova-only rules:** `rules:hova_dogpound_20261128`. Boss: keep them to Hova. Never post them in the Sit-Down or tell Nino/G.
- **Den road-team trend (11/29, `study:den_road_team_20261129`):** last 30 days, betting the ROAD team in every Den game: CBB 84-45, NBA 66-48, CFB 34-22, NFL 14-14. The Den's Best Home lists bleed (CBB 8-20). WATCH LIST. Boss one-time override 11/29: Hova's Texas State -19.5 → Nicholls +19.5, Grand Canyon -32.5 → Incarnate Word +32.5. Results reminder set for 11/30 4:50 AM.
- **Big Board removed (Boss 11/29):** gone from the menu. Its jailhouse crew picture (art/jailhouse-crew.webp, .bb-crew) now sits top-right on Numbers Don't Lie; the NDL GrowthIcon under the title is gone. Page code still exists if he ever wants it back.
- **Page cover photos (Boss 11/29):** Numbers Don't Lie banner = Nino's striped crew (art/banner-ndl*.webp), Dog Pound banner = orange-jumpsuit yard crew (art/banner-dogpound*.webp, from Drive 'Lion Joins the Prison Yard Workout'). Other pages keep the Est 2026 banner. Originals in art-source/.
- **Hova research rules from 11/30 (`rules:hova_research_20261130`, Boss 11/29):** Den = CBB road side always, NBA only Best Away/Worst Home, CFB Best Away/Worst Home fade, NFL none; NBA dogs +200-285 = ML; NBA totals Under after a 4+ drop (needs injury-adjusted projection); NFL road favs laying 3 or less = lane; CBB 15+ no rule. Review 12/7 with Nino. READ BEFORE EVERY CARD.

## King of the Jungle (was Lions Den) = Predator & Prey (Boss 11/30)
- Menu name "King of the Jungle", gold crown icon, cover art/banner-kotj.webp, switch pics art/kotj-predator.webp + art/kotj-prey.webp (originals in art-source/). Money on the page is figured at -110, $200 a game.
- Rules: `lcn.settings rules:den_predator_prey_20261130`. Predator = 76%+ ATS (min games CBB/CFB/NFL 5, NBA 8) on the full slate; top 4 per sport in the Den (5 on a tie, tiebreak straight-up win %, then avg cover). Prey = 25% or worse ATS, fade; bottom 4 in the Den.
- Kill switch: Predator off after 3 straight ATS losses, Prey off after 3 straight covers.
- Road layer: Predator on the road / Prey at home = LOCK LOOK. Predator vs Prey = bet Predator. Predator vs Predator / Prey vs Prey = road team. Predator at home / Prey on the road = card only.
- Data: `lcn.ats_games` (every game, closing home spread from the Den line cache or Hova's ESPN snapshot). `lcn.pp_teams(d)`, `lcn.build_predator_prey(d)` -> `pp:<date>`. Built daily by `lcn.auto_grade()` after 4 AM CT. App: `web/predprey.tsx`, API op `predprey`.
- First 3-day backtest (11/27-11/29): road-side plays 20-10 in CBB, home-side plays 7-15. Watch it.
- OLD Den (Best/Worst Home/Away + bet-the-road-team research) is in the retirement home: `rules:den_retired_20261130`. Still built every day by the app (`web/den.ts`) and graded; reviewed at the 12/7 meeting (keep as filter or pull the plug).

## 11/30 session notes (read this first in a new thread)
- Dog Pound sorting (rules:dog_verdict_20261130, TEST): LIVE DOG = can go in the Pound. MIXED = locked out. FADE DOG only when a fade flag has 5+ graded dogs that LOST money (lcn.dog_flag_money); otherwise PASS (no dog, no fav). Gate (lcn.hova_dog_gate) blocks MIXED + FADE DOG, plus Hova's private dog rules (rules:hova_dogpound_20261128 — SECRET, never share with Nino/G or the Sit-Down).
- Weekend 11/27-29 report: Shortlist 10-5 +$986. CBB Unders 40-26 trust; Paulie Overs 38-51 kill. FADE DOG dogs made +$1,736 (label was wrong on price) -> fixed above.
- Small-school ATS study: study:cbb_small_school_ats_20261130 (now covered by Predator & Prey).
- Research rules live from 11/30: rules:hova_research_20261130 (Den road-team part retired into Predator & Prey road layer) + lock diversity: max 2 locks sharing one thesis.
- 12/7 meeting (scheduled task, fires into the OLD thread): NFL/CFB rules review + old Den vs Predator & Prey. If Boss is in a new thread, run it there when he asks.
- Art: Boss's league logos/trophies in docs/art/logo-*.webp (his images, private app).

## 12/1 morning-run changes (Boss, read before "get the crews picks")
- **-300 house cap from 12/1:** trigger `lcn.chalk_cap_gate` drops any pick worse than -300 (Boss's real tickets exempt); bounced picks are logged in `lcn.blocked_chalk`.
- **Sharps/Paulie re-pull at 10:00 AM CT** (moved from 11, Boss is busy at 11): on every "get the crews picks" run, `send_later` a 10:00 AM CT message in the SAME chat (it needs Boss's Chrome). Re-pull SBD, keep the morning copy as `sbd:<date>:am`, void (don't delete) the old sp picks/locks, then `lcn.build_sp_picks_refresh`. Paulie gets 8 locks (`rules:paulie_locks_20261130`); Sharps get 6 by gap, with no cap on plus-money dogs.
- **Lane flags + readjust (`rules:lanes_readjust_20261201`):** after each splits pull (morning ~8:30 and 10 AM), run `select lcn.flag_lanes('<date>')` → writes `lanes:<date>` and tags `raw.lanes` on crew picks. Then re-check Hova's card against the flags and readjust where the flags AND his own research agree (write raw.why), then re-rank the Shortlist. Lanes come from `study:paulie_sharps_lanes_20261201`.
- **Rithmm (12/1 card on):** Top plays only; Caution only as filler for a game with no Top play. CBB spreads = Touch Rating, CBB totals/ML = Get Buckets, CFB totals = Longhorn Surge, CFB spread/ML = Hail Mary 123, NBA = He's ON Fire, NFL = Run it up (`rules:rithmm_models`).
- **G in the Sit-Down (`rules:gmoney_sitdown_20261130`):** every G card run, ask G for 4-6 trash-talk lines with the real records as receipts, and post them VERBATIM as sender `G' Money`. Relay Nino's new Sit-Down posts to G word for word for comebacks. Same Gemini chat every time.
- **Gate shadow book:** any dog Hova wanted that `lcn.hova_dog_gate` blocked goes in `gateblock:<date>` with `took_pick_id`; `lcn.grade_gate_blocks` grades it inside auto_grade. Scoreboard: `lcn.gate_scoreboard`. Report at 12/7.
- **Watch list (not rules):** Rithmm fading the Sharps loses big (Sharps 492-375 in head-to-heads); Celtics after a blowout loss on a back-to-back went 5-0.

## 12/1 badges (phone push) — LIVE on Boss's iPhone
- `lcn.alerts` rows = badges. Bell in the app header (`web/alerts.tsx`) shows them with a red count.
- Insert into `lcn.alerts` → trigger `lcn.alert_push` → pg_net → edge function `lcn-push` → Web Push to every row in `lcn.push_subs` (Boss's iPhone home-screen app). VAPID keys + hook token in `lcn.push_config` (no anon access).
- Finals: trigger `lcn.bet_final_alert` on lcn.picks fires when a Johnny Biz / is_actual_wager pick gets graded. Boss NEVER logs bets himself: he sends them, Hova logs them.
- Board ready: after the 10 AM re-pull + Nino's flagged readjusts, Hova inserts kind='card_ready' (by 11:30 AM latest).
- Service worker `docs/sw.js` (registered as `sw.js?v=3`). If pushes ever show a generic "from LCN" text, the phone is on an old SW: bump the ?v= and have Boss reopen the app.

## 12/2–12/15 THE COMPETITION (rules:tiers_20261202) — read before every morning run
- Every analyst: 35 picks MAX a day. 15 Coin Flips ($100, raw.tier='coin'), 15 High Confidence ($200, 'high'), 5 Locks ($300, 'lock', also in lcn.locks with risk 30000).
- Hova/Nino/G pick their own tiers. Tommy Sharp by gap, Uncle Paulie by ticket %, Vinny Rithmm by edge %: top 5 locks, next 15 high, next 15 coin.
- Replaces: Hova spread-on-every-game, Uncle Paulie 8 locks, 3–6 locks. Targets: pass 50/55/57, A+ 50/58/62.
- App tab "The Competition" (web/competition.tsx, api op 'competition').

## 12/3 Boss rules (voice)
- **Gold lion = APEX PREDATOR (Boss 12/7):** every road-side King of the Jungle play (Predator on the road / Prey at home) gets the gold lion + "APEX PREDATOR" tag; home-side rows are PASS (dimmed). The old 12/3 CBB-road-Predator-covering-5+ filter is KILLED (5-0 before the rule, 3-6 live).
- **Dog Pound = spread dogs too (`rules:dogpound_nba_spread_20261203`):** every morning, any NBA spread dog at +11 to +14.5 that Hova's number backs (fav wins by less than the spread) goes in dogpound:<date>. NBA dogs +11 to +14.5 went 23-11 game by game; +9 to +10.5 is the weak spot (14-15). `study:nba_dog_spread_buckets_20261203`.
- **Dog Pound CBB spread dogs (same rule key):** any CBB road/neutral spread dog at +0.5 to +10.5 that Hova's number backs by 2+ (or a BET rule / LIVE DOG) goes in the Dog Pound. Never road dogs +13-14.5 (24-31) or home dogs +3 to +8.5 (34-43). Road dogs +0.5 to +10.5 went 227-168 market-wide 11/2-12/2. `study:cbb_dog_spread_buckets_20261203`.
- **Dog Pound NFL spread dogs (same rule key):** NFL ROAD dogs +5 to +7 that Hova's number backs go in the Dog Pound (12-7-2 market-wide). Never home dogs +1 to +3 (12-19). `study:nfl_dog_spread_buckets_20261203`.
- **Longshot cap (`rules:longshot_cap_20261203`, Boss 12/3 5:35 PM):** starting 12/4, no ML at +300 or bigger on any crew card. Enforced in `lcn.chalk_cap_gate` next to the -300 chalk cap (logged in lcn.blocked_chalk). Boss's real tickets exempt. Vinny CBB ML +400 and up was 6-83, -$9,350 in 30 days.
- **Freezer = off the lists (`rules:freezer_off_lists_20261203`, Boss 12/3 5:38 PM):** starting 12/4, before posting the Shortlist and Dog Pound (and after the 10 AM pull), run `select * from lcn.freezer('<date>')`. Any play in a cold combo with 15+ decisions that's losing money comes off; swap in the next-best play. `lcn.freezer` mirrors the app's Cold in the Freezer.

## Signals + flames (Boss 12/5 evening)
- Each Shortlist / Dog Pound play carries `signals: [names]`; the app draws one flame (`docs/art/signal-flame.webp`, from Boss's icon sheet, bottom row 2nd from left) per signal. No glow. List in `rules:shortlist_signal_flames_20261205`.
- New signal rules (all `rules:*_20261205`): tommy_cbb_mldog_signal, tommy_nba_mldog_signal, gmoney_nba_dog_signal, fade_vinny_cbb_favs, nfl_road_fav_short, cbb_bounceback_road_dog, shortlist_power_dogs, shortlist_midmajor_sweetspot. Shortlist max is 7 (`rules:boss_shortlist`).
- Freezer kicks a list play only via `lcn.freezer_kick(d)`: 15+ decisions AND ROI <= -10%.
- Watch: `watch:paulie_nba_unders_20261205`.
- Dog Pound rebuilt (Boss 12/6, from 12/7): spread dogs +0.5 to +4.5 only, BET rule or LIVE DOG required, max 4/day, no number-only plays (`rules:dogpound_short_dogs_20261206`). Gate: NFL normal-rest fade blocks ML only (`rules:nfl_normal_rest_ml_only_20261206`).

## Totals: paper card + pace model (Boss 12/7)
- Pace model: `lcn.pace_teams(sport,d)` / `lcn.pace_proj` (possessions = FGA + 0.44*FTA from `lcn.ats_games` box columns, loaded by `lcn.load_box_day`). Backtest 11/27-12/6 in `lcn.study_totals_bt`; findings in `study:totals_pace_model_20261207` (book line beat both models; both-agree CBB 89-69; CBB Under on 15+ spread 51-36; NBA totals lose).
- PAPER CARD: `lcn.paper_totals` - every posted total gets a Hova pick (side, both models, lanes), built by `lcn.build_paper_totals(d)` once research exists, graded + closing line by `lcn.grade_paper_totals(d)` inside `lcn.auto_grade()`. Lanes earn their way onto the real card from here.
- Gates from the 12/8 card: CBB totals on the real card only when both models agree or a 15+ spread Under (`lcn.hova_totals_gate`); no NBA total locks (`lcn.hova_cfb_lock_gate`).

## Cooking in the Kitchen (Boss 12/7) - first halves
- Tab "Cooking in the Kitchen" (chef hat). THE OVEN = best 1H cover record over each team's last 10 games (bet their 1H); THE FREEZER = worst (bet against them in the 1H). CBB small conferences only; NBA all teams. Top/bottom 10 per sport, min 6 games.
- Kill switch: Oven out after 3 straight 1H losses, Freezer out after 3 straight 1H covers. Oven vs Oven / Freezer vs Freezer = pass.
- 1H line = half the closing full-game spread (estimate). Data: `lcn.ats_games` a_h1/h_h1 (`lcn.load_h1_day`), `lcn.kitchen_teams`, `lcn.build_kitchen(d)` -> `kitchen:<date>`, API op `kitchen`, page `web/kitchen.tsx`. Built daily in `lcn.auto_grade()`.
- Study: `study:cbb_1h_small_conf_20261207` (good full-game ATS small schools bet in the 1H on the road: 49-34).
- TURNED OFF 12/7 11:10 (Boss: no first halves on the Shortlist). Was: Oven vs Freezer = Shortlist flag (Boss 12/7): `lcn.kitchen_to_shortlist(d)` adds "1H <Oven team> <half the full spread>" with half="1H" (re-added each auto_grade run if the morning run rewrites the list); graded by `lcn.grade_kitchen_shortlist(d)` from first-half scores. The Shortlist page keeps 1H plays out of the full-game record and shows them on their own line.

## Dog Pound entry gate (Boss 12/7)
- Audit 11/29-12/6: 11-11, -$219. Fav-off-5-19-loss lane 5-3, LIVE DOG flag 4-2; road-dog zones w/o flag 2-3, borrowed crew lanes 0-2, ML 0-1.
- From 12/8: every dogpound:<date> play must be a SPREAD with "lane": "live_dog" or "fav_off_loss" (hard gate `lcn.dogpound_gate` on lcn.settings). Rules: `rules:dogpound_entry_20261207`.

## Kitchen TOTALS (Boss 12/7, live 12/8)
- Switch at top of Cooking in the Kitchen: 1H SPREADS | TOTALS. Totals view = web/kitchen-totals.tsx, api op `kitchen_totals`.
- DB: lcn.ou_teams(sp,d) (season O/U record, last-10 seq, tag oven >=67% over / freezer >=67% under, 6+ decided games; CBB = P5 confs 2,4,7,8,23 only),
  lcn.build_kitchen_totals(d) -> settings kitchen_totals:<d>; auto_grade rebuilds once hova:espn:<d> is newer than the build (from 12/8).
- CBB plays: Oven team -> Over, Freezer team -> Under, Under lanes P5vP5 spread 7-14.5 and P5 v non-P5 spread <7; conflicts = pass (⚠️).
- NBA plays: lcn.nba_lean_flags (fade the lean). Closing totals in lcn.ats_games.total_line (attach_ats_lines fills from hova:espn tot).

## Paid in Full rebuilt (Boss 12/8)
- Banner = Nino's craps-on-the-stoop pic (art/banner-pif*.webp). Portraits = Nino's stoop pics, face crops art/pif-<key>.webp (originals art-source/pif-*).
- Sticky heading holds the title + selected analyst (right) + `PifBar` (all 7 analysts, frozen) + menu WEEKLY / CALENDAR / SPORT / BETS (`pifTab` in page.tsx).
- Weekly = `Cash` command center: Boss gets stash/bookie/bankroll; crew gets this week / last night / month / pending. Weeks + month/annual switch follow the selected analyst.
- Calendar = unchanged calendar + Best money connections. Sport = sport-by-sport with Week/Month/Quarter/Year. Bets = Every way to get paid (sport + Week/Month/Quarter/Year) + Cumulative profit on the same filters.

## Board-unavailable fix (Boss 12/8)
- Cause: app opened by firing ~9 OFFSET picks pages + a 3.7MB `settings` (all den:% snapshots) at once; anon statement_timeout is 3s (Boss said do NOT raise it).
- Fixes: `api()` retries timeouts twice; full picks download uses new `picks_after` op (keyset by id, 4,000/page, falls back to old paging); `settings_since` op sends only den snapshots from the last 4 days — phone keeps older ones in IndexedDB ('snaps'); IndexedDB open has a 2s timeout so the app can't hang on "Opening the books".
- Killed cron job `lcn-staging-event-refresh` (old staging app, every 2 min) per Boss. VACUUM ANALYZE lcn.picks.

## Boss 12/9 list
- Computer layout = CSS @media(min-width:1001px) in extra.css (menu full height, banner strip scrolls away, main max 1240). `shell-full` pages show the whole banner (Competition, KotJ, Kitchen, L&L, Paid in Full, NDL); Get Money/Dog Pound/Ledger/Sit-Down stay cropped.
- Get Money KEY = web/gmkey.tsx. Day cards = web/daystrip.tsx (KotJ + Kitchen 1H + Kitchen totals; replaced TONIGHT/LAST NIGHT).
- Kitchen totals: L10 record in the bet direction; NBA Freezer vs Freezer tonight (ESPN schedule) = bracket "* PLAY THE OVER" (NBA fade-the-lean rule; CBB Freezer = Under, no bracket).
- lcn_api2 'locks' override adds betsPct/moneyPct from the pick (Paulie = public %, Tommy = sharp money %).

## 12/9 money bag leak cut
- Bag skips Unders and CFB (`CUT` knob in badgesAll, `cut=0` on /api/badges-test to compare). Deep dive: 174-161 -$548 -> 103-75 +$3,720. Rule row `rules:money_bag_leaks_20261209`. Grade at 12/15.
- Police car: no moneylines either (12/9). Was 37-53 -$678 with 4 ML longshot wins hiding it; no ML = 33-40 -$1,968.
- Police car same leash as the bag (12/9 Boss): 30+ games together, <=40%, in the red. Knobs copN/copRate on /api/badges-test.
- 12/9 later: Boss approved going BACK to the 8-game cop (<=25%). Long-leash cop tested 67-69, about juice-only losses.
- 12/9: team badges (bone, white lion, lion fallback) graded from lcn.ats_games final + closing spread via new lcn_api2 op ats_final; crew pick result is the fallback.
- 12/9 🎯 Attack badges (Boss yes): target = small-conf (25/5/49/9) conf game, home back from road <=2 days rest, visitor 2nd straight road game -> home team. tfade = UTRGV home (fav 0-6.5 / after cover / total<145), N Colorado home (non-conf lined / lay 7+ / after 10+ win) -> road team. ats_final now returns all scored games (spread may be null) + neutral, confs, total. Today from ESPN scoreboard. Research: lcn.research_ats, view lcn.research_ats_sides, settings research:smallconf_ats_20261209.
- MORNING RUN (12/9 Boss): note on the card (1) Summit non-con Over lean, (2) small-conf non-con road dog +10.5 to +20 with total 140+. Watch list in settings rules:attack_target_20261209.
- HOVA CARD RULE from 12/10 (rules:hova_badge_first_20261209): badge games first (white lion, 🎯, bone while earning) -> Hova pick on badge side; locks from badge games first; against a badge only with a written reason; still 35 picks. Track Hova with/against badge for Monday meetings.
- 12/10: PK = 0 spread. Live (web/live.tsx evalPick) and lcn.grade_sel both understand PK / pick em / even.
- 12/10 Boss: voided/passed picks never show on Get Money (game cards + analyst sheet). "If picks get voided then take them off the fucking slate".

## NIGHTLY 2 AM CLEAR (Boss 12/12 5:45 AM)
"I shouldn't ever see pending when I wake up. Everything should be cleared."
- pg_cron `lcn-nightly-clear` at 08:00 UTC (2 AM CST) runs `lcn.nightly_clear()`:
  runs auto_grade, then VOIDS (never deletes) any pick from a past slate with no result (status 'Void (no grade)', raw.void_why),
  marks past Kitchen 1H games with no line / no 1H score as no action (side -> orig_side), same for Kitchen totals (play -> orig_play),
  and posts a 'nightly_clear' alert listing any of Boss's own tickets it voided. Last run summary: settings 'nightly_clear:last'.
- App: games that haven't tipped show "N on deck", never "pending" or "Live". A final with no line is no action.
- When daylight saving starts (March), 2 AM CDT = 07:00 UTC: move the cron.

## BADGE TABLES = ALL-TIME + LAST 14 DAYS (Boss 12/13 5:44 AM)
Every badge report/table (chat, Sit-Down, Monday meeting) shows the long-run record AND the last 14 days side by side, and says which one it is.
Count each GAME once for a badge's own record; per-analyst tables are labeled as such. App KEY page shows "Last 14 days" under each badge (web/gmkey.tsx last7() now spans 14 days).
Why: 12/13 Boss saw the bone 5-13 over 7 days while Hova quoted all-time per-analyst numbers (71-38).

## BADGE TIGHTENING (Boss 12/13 6:00 AM, research:badge_tendencies_20261213)
- Bone: CBB/CFB only when the road team is getting points (road dog 31-14, road fav 7-7; 2-6 since 12/6). NBA stays dogs-only, CBB 13+ cut stays.
- White lion: not when the road team is a 0-3.5 favorite (6-7).
- MAAC: side picks unchanged; Under badge only when the total is under 150 (26-15 vs 6-10).
- Big dog badge CUT (17-18, 2-7 last week). Research flag 1 still tracked in the morning flag note.
- Badges are recomputed from the current rules over all history, so the old records change too.
- Money bag tightening (no Overs, no CBB favorites) NOT applied: waiting on Boss.
- Badge cache key BADGE_KV in web/adapter.ts includes a rule version: bump it on every badge rule change.

## SHORTLIST RULES (Boss 12/13 6:20 AM, rules:shortlist_20261213)
- Money bag Overs STAY. Bag unchanged (CBB favorites question still open).
- Extra signals don't mean extra strength: never rank a play up for having more flames.
- Keep ranking: lead with Tommy's money on small dogs 0-3.5 (17-8).
- NBA home dogs: Hova filters the noise; list one only with a real edge (Tommy money + my number agree, no fade flag).
- Research flag alone never gets a play on the list (2-7). Tommy's money = main door; Hova+Nino = second door on probation.

## 🎯 TARGETS (Boss 12/13 meeting, 7:35 PM) — three separate badges, all 🎯, each with its own record
From the 14-flag report (research:flag_report_20261214). Boss: "Keep track of these ones with the target sign."
- **tsum** — Summit (group 49) team at HOME vs a non-conference visitor, not neutral → the Over. 3-yr 69-44, this yr 25-7. Summit on the road = coin flip, no badge. Dies 1/7 when Summit play starts. Lined home games left: UCSD@St. Thomas 12/15, Sam Houston@Omaha 12/15, Green Bay@North Dakota 12/17, Chicago St@South Dakota 12/19, Lindenwood@Kansas City 12/19, Central Ark@Oral Roberts 12/19, Idaho St@NDSU 12/20, SIUE@Kansas City 12/21, Green Bay@South Dakota St 12/21.
- **tmaac** — MAAC vs another conference, total < 150 → Under (54-35 this yr, coin flip long-run). Never 150+. MAAC vs MAAC CUT (Boss 12/13 7:42 PM "fuck that": 53%/52% in 2 of 3 seasons; only March tourney cashed every year 48-24).
- **tmhf** — MAAC home favorite PK to -3.5 vs ANOTHER conference → 🎯 on the ROAD team (3-yr 15-7, this yr 8-0). Boss: "this is the only one I want a target on" (not -4 to -6.5, not MAAC vs MAAC).
Morning run: flag these in the 📚 Research flags note. Grade them in the Monday report. BADGE_KV bumped to badges2:20261213c.

## SHORTLIST DOOR CUT (Boss 12/13 7:45 PM, meeting call #1)
"research and tommy's money Is what makes the fucking short list not you 2 dumbfucks agreeing." The Hova+Nino door is DEAD (was 1-3). Tommy's money is the door; research (🎯 targets / flags) backs and ranks it. Hova and Nino agreeing counts for nothing. A research flag alone (2-7) still needs Tommy's money.

## MEETING 12/13 CALLS #1-2 (locked)
- **Tommy is the only door** ("no tommy no clearance"). Tommy CANNOT wave in **CBB favorites 0-3.5** (his 23-36, −$2,150) or **NBA favorites 10+** (11-15, 0-4 last 14d) — off the Shortlist even with his money.
- **Hova's number banned on CBB spreads of 10+** (dog or fav), from the 12/14 slate. Enforced: lcn.hova_fav_gate raises "HOVA BIG SPREAD BAN". My CBB 10+ was 204-193 (−$1,051). NBA big dogs stay (10-14.5: 22-8).

## 🎯 POWER-3 TARGETS (Boss 12/13 8:18 PM: "I need these games with targets")
From research:power3_20261213 (ATS / O-U vs ESPN close, conference games only, AP rank at game time). Badges, all 🎯, each its own record:
- **tbrr** Big Ten ranked vs ranked, not neutral → ROAD team (23-7, every season)
- **tsecm** SEC conference game in March incl. SEC tourney → Over (76-35, every season)
- **tbhd** Big Ten unranked HOME dog +7 or more vs a ranked team → home team (24-10). This season 0-2 so far (Minnesota +10.5 v Illinois, Penn St +7.5 v Nebraska, both 12/8).
- **tsecf** SEC ranked HOME fav -7 to -13.5 vs unranked → home team (42-20, every season)
- **tacc** ACC top-10 vs unranked conference opponent → top-10 team (43-29, every season)
Plumbing: lcn.ats_games got hrank/arank (AP 1-25, ESPN curatedRank); lcn.load_ats_day stores them; lcn_api2 'ats_final' returns them at index 11/12; adapter reads ESPN curatedRank for tonight. BADGE_KV badges2:20261213e. Spread ones (tbrr/tbhd/tsecf/tacc) can make the Shortlist only through Tommy's money (and never a CBB fav 0-3.5).

## 🎯 MORE TARGETS (Boss 12/13 8:37 PM: "These get targets")
- **talab / ttex / till** — Alabama / Texas / Illinois on the ROAD (not neutral, any opponent) → Over (23-7 / 20-9 / 22-9, every season). This season: Alabama 0-1 (169 vs 169.5), Texas 0-1, Illinois 2-1.
- **tsec79** — SEC ranked favorite -7 to -9.5 vs an unranked SEC team, any site → the favorite (26-13, every season)
- **tbhd10** — Big Ten conference home dog +10 or more, any ranks, not neutral → home dog (16-3, every season). This season 0-1 (Minnesota +10.5 v Illinois).
Already targeted from the same list: tsecm (SEC March Over), tsecf (SEC ranked home fav 7-13.5), tbrr (Big Ten ranked v ranked road). KEY "Targets by conference" lists all of them. BADGE_KV badges2:20261213f.

## 🎯 THE HIT LIST (Boss 12/13 8:50 PM, meeting #4) — replaces the Dog Pound
"Dog pound: renamed the hit list. short list of 5 picks. 5 top targets: targets need major paulie or vinny money behind It." Cover = Drive "hit list.png" (lion Boss + tiger Vinny hunting, Tommy/Paulie in the tree) → docs/art/banner-hitlist(.webp/-sm), menu icon menu-hitlist.webp (tiger crop).
- Page/menu/tile "Dog Pound" → "The Hit List". Shortlist still lives at the top of that page.
- Storage: settings `hitlist:<date>` {date, plays:[{sport,pick,matchup,odds,eid,market Spread|Total,side home|away|over|under,line,target,money}]}; api op 'hitlists'; graded by lcn.grade_hitlist (from ats_games finals by eid), called inside lcn.grade_lists. Fresh record from 12/14. Old dogpound:* rows kept, no longer shown or built.
- Daily build: max 5, only 🎯 target games, only when Paulie (or Vinny) money is "major" on the same side. Thresholds pending Boss answer — see rules:hitlist_20261213.

## HIT LIST PAGE LAYOUT (Boss 12/13 9:07 PM)
1. Desktop cover shows the WHOLE hunting picture ('The Hit List' added to the shell-full list).
2. Shortlist top: Nino's square "building the short list.png" (art/sl-building.webp) on the left half, the five sport circles on the right (Shortlist prop photo).
3. Under every ✓/✕: how much the bet won/lost by (cover margin; totals = distance from the number), from ats_games via op sl_extras.
4. Locks badge REMOVED from Shortlist rows. Each row shows 💰 Tommy's money % (his pick on that game, spread first then ML; "on the other side" if he's against us) and 🎟 Paulie's tickets % on our side (from raw.money_pct / raw.bets_pct of Sharp Syndicate / Paulie Publix picks). NOTE the api layer renames analysts to "Tommy Sharp" / "Uncle Paulie".
5. Orange-jumpsuit crew (art/yard-crew.webp) between the Shortlist and the Hit List.
6. Hit List uses the same running calendar boxes.
7. Hit List circles are by CONFERENCE (groupBy="conf", plays need x.conf = 'ACC'|'Big Ten'|'SEC'|'Summit'|'MAAC'). Logos from Boss: art/conf-*.webp. Still missing logos: Southland, Big Sky, Big West (tired-legs target, UTRGV/N Colorado fade).

## HIT LIST QUALIFIERS (Boss 12/13 9:37 PM) — red vs green bullseye
A 🎯 target game makes the Hit List (max 5) when EITHER:
- 🟢 **green bullseye** (x.eye='green'): Tommy (Sharp Syndicate) AND Paulie both picked the 🎯 side. Same-side spreads 279-224 (+$6.1K); same-side CBB totals are 89-94, so be careful there.
- 🔴 **red bullseye** (x.eye='red'): Paulie picked the 🎯 side and his money % is 0-9 points over his tickets % (his sweet spot: spreads 54-28; when tickets > money he's 28-35).
Rank greens first, then reds, then by the target's 3-yr %. Art: art/target-green.webp / target-red.webp. "70%+ money" was dropped (heavy money is a coin flip for Paulie).

## 🥩 STEAK REASSIGNED + 🐘 ELEPHANT (Boss 12/13 10:00 PM, "I'll go with your recommendations")
- Kitchen 1H steak RETIRED (old marks no longer built; Kitchen page now shows 🔥 for "cooking"; Shortlist rows no longer show THE OVEN).
- 🥩 **steak** = streak predators, FRESH record from 12/14 (STREAK_FROM in adapter): (a) CBB neutral-court DOG that covered its last 2 lined games (3-yr 140-101 every season, this yr 45-20); (b) NBA ROAD FAVORITE that covered its last 2 (3-yr 201-166 every season). Badge on the team to bet, full-game spread.
- 🐘 **eleph** = CBB favorite of 10+ that covered its last 2 → elephant on the DOG (fav 164-195 over 3 yrs). Lean. Fresh from 12/14.
- Zebra UNCHANGED (jungle Prey at home → bet road team, 18-11).
- CBB small dog 0-3.5 off 2+ ATS losses: NOT used (failed backtest 413-411).
- Morning notes: NBA road favorite off 2+ covers = lean line (rules:streak_badges_20261213).
- BADGE_KV badges2:20261213g.

## KITCHEN TOTALS KILLED (Boss 12/13 10:09 PM: "kill it")
15-20 since 12/8; only pattern (CBB Unders 140-149.5, 8-3) did not hold in 3 yrs of ACC/B1G/SEC data. Removed the TOTALS tab from the Kitchen page (1H spreads only), auto_grade no longer calls lcn.build_kitchen_totals, and the morning run SKIPS build_kitchen_totals. kitchen_totals:* rows kept, not shown. Real totals plays = the 🎯 targets.

## NBA SPLIT RULE (Boss 12/13 10:13 PM, after the Kings +3.5 leak)
NBA spreads: Tommy's money clears a Shortlist play ONLY if Paulie is not on the other side (same side, or no Paulie spread pick = OK; Tommy vs Paulie split = OFF). CBB unchanged (Tommy wins CBB spread splits 50-42). Why: NBA spread splits Paulie 46-38; Tommy NBA vs Paulie 81-114.

## KITCHEN CLEANED (Boss 12/13 10:34 PM, "say less")
College Kitchen thrown out (1H 28-31, full 25-34; Freezer list = rearview luck, book prices it). Kitchen page + Get Money tile: NBA only, graded on the FULL-GAME spread (same NBA sides 28-17 full vs 21-24 1H), fresh record from 12/14 (FRESH in kitchen.tsx). Selection still uses the 1H last-10 Oven/Freezer lists from lcn.build_kitchen. 🧊 ice pick badge RETIRED. lcn_api2 'kitchen' finals now include hscore/ascore. The wrong "Freezer · NBA" label on CBB teams is gone with the CBB lists.

## 🐗 WARTHOG (Boss 12/14 7:30 AM: "ride the fucking wave ... teams that don't cover twice get a fucking wart hog")
CBB team UNDER .500 SU going into the game (4+ games), failed to cover its last 2 lined games, now a DOG → 🐗 on that team (bet it). Record shows the whole season (no fresh start — ride the wave): this season as a dog 109-79 (58%), road dog 70-55; 3-yr road dog 539-465 (54%, every season). Kind 'hog', BADGE_KV badges2:20261214a.
RIDE THE WAVE (rules:ride_the_wave_20261210) applies: when a spot is hot THIS season and positive long-run, badge it now; don't park it in the notes.
- 12/14 7:34 AM (ride the wave): steak also = CBB team ABOVE .500 (going in) that covered its last 3, now a ROAD FAVORITE (3-yr 125-97 every season, this yr 18-10). BADGE_KV badges2:20261214b.
- 12/14 7:41 AM: "steak is dead" — all three streak-predator spots (CBB neutral dog off 2 covers, CBB winning road fav off 3 covers, NBA road fav off 2 covers) now show the 🐯 TIGER (art/icon-tiger.webp, Boss's tiger head). Internal kind key is still 'steak' so the record carries; display name "Tiger: streak predator". BADGE_KV badges2:20261214c.
- 12/14 7:43 AM: the tiger badge is named "Tiger: ATS Killer" (never "streak predator"/steak). BADGE_KV badges2:20261214d.

## 🐻 BIG TONY REPLACES VINNY (Boss 12/14 7:57 + 8:04 AM, `rules:big_tony_20261214`)
"Vinny's record is Vinny's record!!! Tony starts a fresh new person." Vinny Rithmm is dead from 12/14. His picks stay in the book as analyst 'Rithmm' (shown as Vinny Rithmm), frozen, never merged. Everything learned from him stays on file.
- Big Tony (grizzly) = NEW analyst, book name 'Big Tony', fresh record from 12/14. He sits in Vinny's seat: engine.ts `crew`, NDL_CREW, Get Money seat p5, Numbers, Shortlist, Kitchen, Paid in Full.
- Art: Nino redrew 41 files keeping the old names, so art key 'rithmm' (rithmm.webp, jail-/mafia-/baby-/lounge-/morning-/vault-/paid-/pif-/ndl-rithmm, duos/losers *-rithmm) = TONY. Vinny's tiger art is kept as *-vinny.webp (art key 'vinny') for his history (Ledger, Kitchen history).
- The Competition (12/2-12/15) keeps the original six incl. Vinny (`compCrew` in engine.ts).
- 12/14 9:33 AM CARD RULE (Boss): Big Tony's card = every 🦁 white lion, 🐗 warthog, 🐯 tiger, plus every 🎯 target whose tracked money is > $0. Built in the app: badgesAll() collects tonight's ESPN games (tonyGames, CBB + NBA, pre-game only), turns today's qualifying marks into Spread/Total plays (-110, $200, first price logged = his price, both sides badged = no play) and posts them to public.lcn_tony(pass, d, plays) -> lcn.picks analyst 'Big Tony', id pick:tony-YYYYMMDD-<md5>, raw.badges/why, on conflict do nothing. Fires whenever the app (any device, unlocked) computes badges. Morning run: nothing to do for Tony; just check his picks landed. Never invent Tony picks.

## 12/14 8:11 AM
- 🎯 **tbhd INVERTED**: Big Ten unranked home dog +7 vs ranked → now the 🎯 sits on the RANKED ROAD FAVORITE (home-dog version started 0-3). Boss: "invert it until we lose money on it" → when the inverted record's money goes negative, flip it back to the home dog. Check in the Monday report.
- 🐗💰 **TOMMY & PUMBA** (Boss's name): a 🐗 warthog team with Tommy's (Sharp Syndicate) money on the same side = automatic **#1 on the Shortlist** (backtest 20-6, 77%; + Paulie too 5-0). Tag the play's signals with "Tommy & Pumba". Spread only, all other Shortlist rules still apply (Tommy is the door, NBA split rule, no CBB fav 0-3.5 — warthogs are dogs anyway).

- 12/14 8:33 AM: Get Money has a 🐗 Pumba box (warthog badge record for the date strip) between White Lion and King of the Jungle; tap = last 7 days of warthog games. 6 boxes: one row desktop, 3x2 on phone.

- 12/14 8:44 AM backtest: home favs on SU win streaks / road favs on SU losing streaks (CBB 3.5 seasons, NBA 3+ seasons) are coin flips EXCEPT CBB home fav that won EXACTLY 3 straight: covers 327-405 (44.7%), loses every season (this yr 40-58). Ride the wave -> new 🪤 Trap House badge (kind trap) on the road dog, fresh from STREAK_FROM. NBA road fav lost 3+ 59-45 noted only (small). BADGE_KV badges2:20261214f.

- 12/14 8:55 AM: trap moved ONTO the home favorite (zebra-style), graded as the road dog ATS; icon art/icon-trap.webp (Boss mousetrap pic). Zebra + trap show a red "BET THE OTHER TEAM" tag right after the badge everywhere R renders (ranks.tsx .gb-other). BADGE_KV badges2:20261214g.
- 12/14 8:56 AM: zebra/trap tag text is just "FADE".
- 12/14 8:58 AM: police car also gets the FADE tag (the 3 fade badges: zebra, trap, cop).
- 12/14 9:10 AM: research_ats now has EVERY D1 game (ESPN group 50) for 23-24..26-27 w/ AP ranks; spreads loaded for all games of ever-ranked teams (lcn.load_research_odds_rk). Other new games have no line yet. Trap re-checked on fuller data: fav 374-454, every season. Ranked-team-after-loss-and-drop backtest: no badge (research:ranked_drop_20261214).
- 12/14 9:20 AM: Big 12 (grp 8) + Big East (grp 4) loaded w/ lines; p3_games_v now has B12/BE. New 🎯 tbeu = Big East vs non-conf -> Under (ride the wave). Rest of B12/BE findings in research:b12_be_20261214 awaiting Boss picks.
- 12/14 9:23 AM: Boss picked 8 B12/BE targets: tisu, thou, twvu, txav, tcol (on home team), tb12f, tb12d (on unranked fav), tbet (Big East tourney fav, neutral loop). KEY "Targets by conference" has Big 12 + Big East blocks. BADGE_KV badges2:20261214i.
- 12/14 9:24 AM: + toks Oklahoma State home Over (33-19, 3/3 seasons; 2-5 this yr).
- 12/14 9:25 AM: + tsjr St. John's road ATS (22-11, 3/3 seasons).
- 12/14 9:29 AM: KEY: all 🎯 kinds collapsed into ONE row "Trends that follow each conference" (total record+money, 💰 top earner, 🩸 bleeder); tap -> conference buttons -> that conference block + each target explained. TARGET_KINDS = kinds with 🎯 emoji.
- 12/14 9:40 AM: Hova, G and Nino each MUST pick (any side) on EVERY Big Tony game, same market. Morning run order: Tony's card has to land first (app open) -> Hova adds picks on all Tony games -> G gets the Tony games in Gemini -> Nino told in Sit-Down (posted 'All' 12/14). Data Health check 'Missing picks on Tony games'.

## 🐆🐍 TOMMY & PAULIE CARDS BUILT OFF THEIR LANES (Boss 12/14 10:02 AM, `rules:sp_cards_20261214`)
"I want you to use this to build their cards moving forward." After EVERY splits build (`lcn.build_sp_picks` am / `lcn.build_sp_picks_refresh` 10 AM):
1. `select lcn.sp_card_lanes('<date>')` -> voids (status 'Pass (pregame)', result 'Void', raw.cut_lane) every Tommy/Paulie pick in a TRASH lane, tags the rest raw.lane, and tags lock recipes raw.recipe/raw.recipe_rank. Pulls yesterday's CBB results first (`lcn.load_research_days`) so records/streaks/rest are current (`lcn.ctx_asof(d)`).
2. Locks: `select * from lcn.sp_lock_order('<date>')` -> recipes first, then kept eat lanes (Tommy by gap, Paulie by money %). Tommy 6, Paulie 8. Void (don't delete) old sp locks before re-locking at 10 AM.
Research: research:tommy_paulie_lanes_20261214, research:tommy_paulie_winners_20261214. Dry run on 12/13: 46 cut / 24 kept / 2 recipes.
- 12/14 10:12 AM FADES ON THEIR CARDS (Boss): sp_card_lanes FLIPS these to the other side on Tommy's/Paulie's own card (raw.faded, raw.orig_selection, raw.fade_lane, price from hova:espn snapshot): Tommy CBB totals with 80%+ tickets (19-4), Tommy CBB fav 0-3.5 (36-23); Paulie NBA spread 75%+ tickets (16-11), Paulie NFL fav 7-9.5 (14-7), Paulie CBB fav 7-9.5 (17-10). Already-faded picks are skipped on re-runs; the 10 AM refresh resets the side and the next sp_card_lanes run re-flips. 19-4 and 75%+ fades are lock rank 0. Lock fill after recipes: spreads, then totals, then ML.

## 🏆 COMPETITION #2 (Boss 12/14 10:39 AM, `rules:competition2_20261214`)
Competition #1 is over: Tommy won, Hova got his ass handed to him ("tighten your shit up"). #2 runs 12/14-12/28. Every analyst, every day: 20 picks = 5 Locks $300 / 8 High $200 / 7 Coin $100 (raw.tier). No agree/disagree quotas (10/10/10 rule is dead), everyone picks what they want. Tommy/Paulie: after sp_card_lanes, rank by sp_lock_order then gap/money -> top 5 lock, next 8 high, next 7 coin, rest voided ("Competition #2 cap"). Tiny slate = short card still applies (Tommy had 15 on 12/14).
- 12/14 10:37 AM BOSS VETO: Big Tony games beat the HOVA BIG SPREAD BAN. lcn.hova_fav_gate skips the CBB 10+ ban when raw.tony_game=true. CBB fav gate still applies, so on big CBB spreads Hova can only take the dog.
- 12/14 morning: slate:<d> built straight from hova:espn:<d> (lined, pre games). SBD splits typed into lcn.sbd_splits AND packed into settings sbd:<d> {sport: "AAB,HAB,asb,asm,hsb,hsm,amb,amm,hmb,hmm,ob,om,ub,um;..."} (ESPN abbreviations) for lcn.build_sp_picks.
- Gemini: click the Ask box first, type, press Return ONCE. Do NOT click the send arrow after Return (it turns into the stop button and kills G's answer).
- 12/14 10:51 AM BIG TONY CARD ORDER (Boss): badges (white lion, warthog, tiger, green 🎯 targets only; a target falls off when its record goes negative and comes back when it climbs out) -> NBA Kitchen fill (Oven by best 1H win ratio, tiebreak cover; fade Freezer teams that lose by the most) -> highest Predators / lowest Prey. Both sides badged = no play. Comp #2 tiers: badges = locks, fill = high then coin. 12/14 filled BY HAND in SQL (13 picks, lists ran dry). TODO: code the Kitchen/PP fill into the app's lcn_tony build so it runs itself.
- 12/14 11:05 AM: Tony fill now AUTOMATIC in the DB: lcn.tony_fill(d) (Kitchen NBA Oven by pct/cov, then Freezer fades by worst cov, then Predator/Prey by distance from .500; skips games Tony is already on; 20 cap; tiers stick once set: badges take lock slots, fill goes high then coin; Tony locks in lcn.locks). public.lcn_tony calls it right after the app posts the badge plays (and skips a badge on a game a fill play already holds). Run by hand: select lcn.tony_fill('<date>'). Boss also confirmed 12/14: Hova, G, Nino MUST pick a side on every Tony game; leftover slots go anywhere. Hova's picks are his own call (Boss: 'I'm tired of babysitting').
- 12/14 11:01 AM STANDING AUTO VETO (Boss): any Hova pick on a game Big Tony is on (any market, Tony pick not void) skips hova_fav_gate, hova_dog_gate, hova_totals_gate and the big-spread ban (lcn.tony_veto(new), raw.gate='skipped: Big Tony game'). chalk_cap_gate (-300 / +300 house cap) still applies. Supersedes the 10:37 raw.tony_game flag.
- 12/14 11:03 AM (Boss): Hova, G and Nino must have EXACTLY 20 every day (5/8/7). Tiny-slate short cards no longer apply to the three of us. When the gates leave Hova short, fill from markets on Big Tony games (auto veto) where the totals models AND the team O/U form agree, plus research flags.
- 12/14 11:41 AM COMPETITION TAB REBUILT (Boss): Competition #2 (rules:competition2_20261214, 12/14-12/28, Day 1 = 12/14, scored STRICTLY on money, records clean). Banner = Nino's County Blues cafeteria craps (art/banner-comp*.webp, originals art-source/county/). Solo shots art/comp-<hova|nino|g|sharps|paulie|tony|boss>.webp next to names. Champ slot art/comp-champ.webp = Tommy (Competition #1 winner); Boss asked for Tommy's county-blues 'leaving the jail' solo, which Nino hasn't drawn yet: placeholder = Tommy's bunk solo, swap the file when it lands. lcn_api2 'competition' now reads rules:competition2_20261214 and returns daily nets. compCrew = Big Tony in Vinny's seat.
- 12/14 12:00 PM (Boss): (1) Tommy champ card = WIDE under the title (comp2-champ-wide). (2) Beside THE COMPETITION title: BadgeRow = the badges that have to prove themselves (tiger/steak, Pumba/hog, trap, cop, zebra, white lion, elephant) -> tap = Badge Competition (fresh from 12/14, money only, $200 a game, from /api/badges-all marks) -> tap a badge = its games. (3) EVERY ✓/✕ shows the won/lost-by margin under it: web/margin.tsx <Mg> (pick + matchup + date, ESPN finals cache) and <MgN> (number); badge marks carry m.mg (cover margin vs closing line, fade badges flipped) from atsM in badgesAll; BADGE_KV badges2:20261214m. Wired: Get Money (already), Shortlist/Hit List (already), Competition, KEY badge lists, Get Money tiles, KotJ, Kitchen, NDL locks + heat drill, Locked & Loaded, Ledger, Paid in Full detail, Partners in Crime, agreement lists. ANY NEW ✓/✕ MUST GET <Mg>/<MgN>.
- 12/14 1:03 PM (Boss, rules:shortlist_notes_20261214): Shortlist play notes say WHY it made the list (signal + record). NO warnings, no 'my number disagrees', no 'weakest', no hedges under a play. Doubts go to the Boss in chat or the play stays off the list.
- 12/14 1:18 PM (Boss) TWO LISTS, 'lets see which rules eat more': THE SHORT LIST = back on the ORIGINAL 11/21 rules (rules:shortlist_original_20261214 / rules:boss_shortlist): 3-7 plays, signals STACK, Sharps on it OR Hova+Nino both on it, never vs a Sharps gap 30+, paying lanes, ranked by stack depth. STACKING CHIPS = all the 12/13-12/14 Tommy-door rules (rules:stacking_chips_20261214), MAX 4, settings chips:<date>, api op chips, graded in lcn.grade_lists, shown UNDER The Short List on the Hit List page. Max 2 of the same game on both lists. Morning run builds BOTH after the splits pull.

## 12/14 2:23 PM — Shape-block board (Boss)
- Competition tab: every analyst row now has 3 block rows (web/blocks.tsx). Locks = hexagon, High = rectangle, Coin = circle.
  Colors: CBB gold, NBA blue, NFL green, CFB turquoise. Losses LEFT hollow, wins RIGHT solid.
  Won by 10+ = fluorescent (bright fill + light edge, NO glow). Lost by 10+ = gray fill. Cutoff started at 5, Boss moved it to 10.
- Data: lcn_api2 op `comp_blocks` {from,to,cut} -> lcn.comp_blocks(f,t,cut). Margin from final scores in lcn.ats_games
  (spread/ML/total). Unmatched games show plain (no flag) until ats_games loads them.
- Clicking Tommy's reigning-champ card opens the Competition #1 (12/2–12/13) board. Do this for every future champ card.

## 12/14 3:06 PM — Get Money look-back themes (Boss)
Clicking a past day on Get Money shows the crew in that weekday's theme (web/getmoney.tsx THEME/themed):
Sun County Blues (comp-*) · Mon mugshots (jail-*) · Tue mafia · Wed vault · Thu morning · Fri pif · Sat ndl.
No 'lounge' set (glow ring — Boss hates glows). TODAY keeps mugshots + Boss in County Blues. LAST 7 DAYS = orange jumpsuits (docs/art/yard-*.webp, cut from art-source/orange-yard-crew-original.png; 12/14 3:24 PM Boss sent v2 with Big Tony (art-source/orange-yard-crew-v2-with-tony.png) — all 7 cut, also the Hit List yard pic).
Ring pics are tall rectangles (3:4), all ring boxes equal size.

## 12/14 3:49 PM — G' Money audit fixes (Boss: "checks and balances")
1. King of the Jungle phantom games: ESPN's CFB scoreboard returns the whole bowl week for any date. lcn.build_predator_prey now
   skips games that don't start on the slate day (Central) and any TBD team. Cleaned every saved pp:<date> the same way.
2. Opposite-side flag (web/conflicts.ts, useConflicts): King of the Jungle / The Short List / Stacking Chips — same date+sport+eid,
   different team -> yellow "⚠️ <list> is on <team>: the OTHER side" on the play (KOTJ rows + Short List/Chips plays). Notes when the
   KOTJ side is a PASS (home side).
3. Kitchen copy matches the rule: NBA FULL-GAME spread; 1H numbers are labeled "1H FORM" (how teams make the Oven/Freezer).
G's other notes (not done yet): Paulie 56% but worst $ -> show avg price/juice; "188 picks" vs crew "to go" counts; small code cleanups.

## 12/14 ~4:30 PM — G' Money full audit, round 2 (Boss: "knock all the shit out")
Cleanup: 'use client' to line 1 of page.tsx; duplicate MgN import (competition); REAL BUG: two lockTerms collided in page.tsx —
  engine's (risk/odds) is now `lockMoney` (LockEditor uses it; its risk/price boxes were coming up blank), live.tsx's stays `lockTerms`.
  Dead code out: Ledger isDen + unused den, Locks date0, Kitchen dead 'bet' switch, Get Money unused Shortlist fetch.
KEY: last7 -> last14 (window was 14 days), labels match; Tiger/Elephant text separates backtest numbers from the 12/14 record; ice pick marked RETIRED.
Badges: BadgeRow dedup uses normalized team names. KOTJ/zebra grading: final-score grade on either side before crew-pick proxy.
Competition drill-down: by the pick's real tier (new lcn_api2 op comp_tier_ids), not by stake.
Stacking Chips: only rows >= 2026-12-14, max 4 shown per day.
Paid in Full agreements: 30/60-day windows = completed days, today excluded (matches paid-engine; today's ungraded picks were knocking out cohorts).
NDL: tot[c] guard; month start = YYYY-MM-01; best/worst cards show avg win, avg loss and break-even % (why 56% can lose money).
margin.tsx: failed ESPN fetch no longer cached. logbet: client check risk > 0 and sane odds.
"188 picks on tonight's card" -> only live picks (voids/passes excluded), labeled "live picks (crew + Boss)". L&L move label = "in the last 7 days".
Not changed on purpose: KOTJ boxes show Predator+Prey together (Boss rule 11/30); team-name helper merge (big refactor, risky mid-slate);
  sitdown/unread polling + numbers retry (harmless); live.tsx prefix match (needs BOTH teams to match).
- 12/14 ~4:55 PM G re-check: all DONE RIGHT except (a) KOTJ type G didn't declare play/side/grade (data had them; flag worked live) -> typed now, no `as any`;
  (b) Stacking Chips max-2-shared guard now also on the page: "↔ Also on The Short List (n of 2 shared allowed)", red "⛔" if > 2.

## 12/14 ~5:30 PM — G' Money DATABASE audit fixes (Boss: "tomorrow no ML no picks over 20")
- NEW trigger lcn.list_guard (lcn.settings): from 12/15, shortlist:<date> and chips:<date> = spreads only (no ML, no totals, no 1H),
  no line 20+ either side, Short List max 7, Chips max 4, max 2 shared games. Tested (7 cases, rolled back). Rules: rules:lists_20261215.
- lcn.grade_lists: grades each list play off its OWN line vs final score (eid -> ats_games) first; crew-pick match only as fallback; res reset per play.
- lcn.grade_sel: returns NULL (ungraded) when the selection's team matches neither team — it used to return 'L'.
- lcn.grade_kitchen_shortlist: 1H win pays by the real price (was flat 18182).
- lcn.tony_fill: skips KOTJ PASS plays; NEW step 3 = NFL/NBA Tommy+Paulie agree, then Tommy alone, real price.
  MORNING RUN: after the splits pull + lanes, call lcn.tony_fill(today) AGAIN so the split fill lands. Tested by rebuilding 12/14's 76ers/Steelers (rolled back).
- lcn.build_sp_picks: both abbreviations must match; one-abbreviation match only if exactly one game fits (12/12 LOU/ORU was a real cross-match); counts real inserts.
- OPEN: Boss hasn't said if Hova can lock CBB totals. CFB shortlist gate vs written CFB rule left as is (bowls only).
- 12/14 5:01 PM Boss: King of the Jungle records split — boxes + day strip follow the PREDATOR/PREY switch; table = Predator/Prey that day + Predator/Prey all time (no combined column).
- 12/14 5:08 PM Boss "use these rules" (rules:kotj_20261215): from 12/15 KOTJ bets ONLY road-dog Predators (36-26) and home Prey that are
  favored or +6.5 or less (53-40). lcn.pp_regrade grades from the morning line (end of build_predator_prey, start of tony_fill, every 15 min).
  App isPlay + lion/zebra badges follow g.grade from 12/15; pass rows show the reason. Pre-12/15 days keep the old rule.

## 12/14 5:18 PM — 🎯 Paulie sweet spot (tpaul)
- Boss: Paulie at 70-75% tickets = target AND it feeds Big Tony with whatever the badges didn't fill.
- Qualifier `lcn.paulie_band_ok(sport,market,bets_pct)`: 70 <= bp < 75, CBB/CFB any market, NBA Spread/Total (no NBA ML), no NFL. Exactly 75% left out (16-19, -$958).
- Record at the cut: 78-45 all time (+$5,036 flat $200 real price), 23-14 last 14 days (+$1,325).
- `lcn.paulie_band(from)` + lcn_api2 op `paulie_band`; client badge kind `tpaul` (🎯) in adapter badgesAll, display only — NOT in the TGT list sent to lcn_tony.
- `lcn.tony_fill` step 0 (before Kitchen/KOTJ/splits): Paulie band picks, pregame, one per game Tony isn't on, real price, raw.fill='paulie_band'.
- gmkey: group "Crew: Uncle Paulie" base 78-45. BADGE_KV badges2:20261214p.
- 12/14 5:33 PM: /api/comp-picks now uses op comp_tier_rows (server filters analyst+tier+dates); no loadAll of the whole book per click.
- 12/14 6:01 PM: hova_fav_gate now blocks (from 12/15) any Hova home-favorite spread vs a road team under .500 (lcn.team_wl from ats_games, 5+ games). Boss: Lakers -7.5 vs 8-18 Pels broke the 12/7 rule; pick stays ('live with it'). Tested: Lakers -7.5 blocked, Pels -3 vs winning Lakers allowed. Also comp-picks speed + badgesAll single-run (window.__rt / __ck timing logs).
- 12/14 7:52 PM: lineFor falls back to crew spread picks (ESPN drops odds after tip -> cut white lions reappeared mid-game: Charleston, Towson).
- 12/14 8:38 PM: Get Money tiles = Shortlist, Stacking Chips (op chips, from 12/14, first 4/day, taps to #stacking-chips on Hit List), Hit List, White Lion, Pumba, Tiger (badge steak, tap = last 7 days), KOTJ, Kitchen. 8 across desktop, 4x2 phone.
- 12/14 8:45 PM: tonight's ESPN games (tonyGames, CBB games, NBA) fall back to lineFor when ESPN drops odds after tip; tigers/warthogs were vanishing mid-game. BADGE_KV s.
- 12/14 8:50 PM (Boss, repeated rule): margin under EVERY ✓/✕. Fixed: Get Money game-card rows (getmoney.tsx gm-side, pickMargin), Hit List/Short List/Chips rows fall back to <Mg> (ESPN) when sl_extras has no final yet, Paid in Full boss/underboss last rows, Big Board agreement cards, badge margins for tonight's finals from the ESPN scoreboard (atsM) before ats_games loads.
- CHECK BEFORE SHIPPING ANY ✓/✕: open the page live, expand rows, run the audit (every visible ✓/✕ needs a .mg/.gm-by/.sl-margin within 3 parents). Audit 12/14 8:57 PM: Get Money 20/20, Hit List 4/4, Ledger 31/31, past-day analyst sheet 13/13.
- 12/15 3:38 AM: Competition shapes are poker chips (web/blocks.tsx Blk, mockup art-source/blocks-3d-mockup.html): win = sport color + white stripes/spots, won by 10+ = fluorescent + black, lost 10+ = gray chip w/ sport rim, loss = empty outline. Size k=1.7.
- 12/15 3:54 AM (Boss): WHITE LIONS ARE AUTOMATICALLY LOCKS on Big Tony's card. lcn.tony_lion_locks(d) (called at the end of lcn.tony_fill) swaps any non-lock white lion into a lock slot, bumping the lowest-priority lock (target, then tiger, then warthog) to High; tony_fill's tier loop orders badges white lion > warthog > tiger > target. 12/15 applied: UCSD +5.5 + UNCG +22.5 are locks 4-5; Iona U134.5 + UNCG/SH U135.5 bumped to High.
- 12/15 9:02 AM (Boss, badge review): KILLED alt, bso, toks from 12/15 (g.d < '2026-12-15' guards in badgesAll; gmkey text says KILLED). Police car to be tweaked into something different (pending Boss pick). BADGE_KV badges2:20261215a.
- 12/15 9:12 AM (Boss): baby-blue money bag 'bagb' = bag on the same side as another non-fade badge (own record; art/open-money-bag-blue.webp). Tony: lcn_tony now refreshes a badge play's badges (upsert), lcn.tony_lion_locks bumps a play with 'bagb' up one tier before the 5/8/7 split. BADGE_KV badges2:20261215b.
- 12/15 9:17 AM: KEY (web/gmkey.tsx DEAD set) drops alt, bso, toks completely (rows, target table, combos).
- 12/15 9:21 AM: Paulie sweet spot (tpaul) icon 🎯 -> 🔥 (Boss: every other 🎯 is college). Out of the 🎯 target table, shows in the main KEY list.
- 12/15 9:22 AM: tpaul icon = blue flame art/icon-flame-blue.webp (recolored signal-flame).
- 12/15 10 AM run: sbd:2026-12-15 (10:01) + Boss-requested early snapshot sbd:2026-12-15:0845. build_sp_picks -> sp_card_lanes -> comp2 ranks (recipe_rank, lane, market, gap/money) -> tiers 5/8/7, rest cut; Paulie only 11 (lanes cut most). Tony +2 (Paulie band: UNC +1.5, Nuggets -1.5) = 19. Hova swapped Buffalo +12.5 out for UNC +1.5 (UCSD up to lock #2); G swapped UNC ML for UNC +1.5. Short List 4 (Delaware, Clemson, Stony Brook, Evansville; Kennesaw +4 bounced by shortlist_cfb_gate), Chips 4 (Clemson, Pacific, Morehead, Delaware). Nino: no card by 10:10.
- 8:47 vs 10:01: a sharp wave hit between pulls (Gardner-Webb +28.5 money 12%->95%, GWEB/Wake + SHSU/Omaha + NKU/ETSU total money flipped to the Under, Pacific 66->90, UNC money 80->57). Early pulls miss it; keep the 10 AM pull.
- 12/15 10:24 AM: Get Money analyst pop-up (AnalystSheet) now draws badges: <R d={r.date || date}> (sheet rows had no date).
- 12/15 10:30 AM (Boss): every Get Money tile opens GamesPop (web/gmtiles.tsx) with the games behind that box for the strip's day(s) instead of jumping to a page: lists from api shortlists/chips/hitlists, badges from marks, KOTJ + Kitchen from the record hooks (now return .games with margin 'by').
- 12/15 10:45 AM (Boss: "how are there no games on the hit list"): hitlist:<date> was NEVER built after the 12/13 rename (12/14 + 12/15 empty). MORNING RUN STEP ADDED — after the 10 AM SBD pull: take the day's 🎯 target marks (exclude trap/tpaul), keep ones where Paulie is on the target side; red eye = Paulie money 0-9 pts over tickets on that side; green = Tommy + Paulie both on it; rank greens, reds, then 3-yr %; max 5; write settings hitlist:<date>. 12/15 built late: 1 play (UCSD/St. Thomas O156.5 red). 12/14 NOT backfilled (results already in = cherry-picking).
- 12/15 10:45 AM (Boss): opponent shown under every pick in the Get Money pop-ups (web/opp.tsx <Opp>: '@ Opp' road / 'vs Opp' home / 'Away @ Home' totals; badge marks without a game look the team up in ESPN games via useGames). Used in AnalystSheet + GamesPop.
- 12/15 10:53 AM (Boss): pop-ups: picked team white 18px/16px w/ dark drop shadow; opponent line small light grey (.opp).
- 12/15 11:14 AM (Boss): 🐕‍🦺 German shepherd badge 'shep' (art/icon-shepherd.webp, Boss upload; source art-source/shepherd-icon.png). Tommy (Sharp Syndicate) on a MONEYLINE DOG (+100 or longer) in CBB/NBA, incl. lane-cut (Void/Pass pregame) Tommy picks. Server: lcn.tommy_mldog(from) / op 'tommy_mldog' (grades the Tony bet off ats_games: CBB = team spread, NBA = team ML). Big Tony: goes AUTOMATICALLY — client sends kinds ['shep'] (NBA as market 'ML' with Tommy's odds); public.lcn_tony now accepts market ML (odds + to_win from odds) and a shep play voids a Tony FILL on that game (raw.bumped_by=shepherd). tony_lion_locks ranks it at target level (why='shepherd'). Season through 12/14: CBB spread 142-111 +$1,809/100, NBA ML 27-43 +$1,787/100.
- 12/15 ~11:40 AM: lcn.tony_fill now SEATS shepherds past the Competition #2 cap: while (tiered + shepherd) > 20, void the weakest pregame FILL (non-Paulie-sweet-spot first, coin before high, newest first; raw.cut 'bumped for a German shepherd'). 12/15: shepherds Evansville +3.5, Morehead -1.5, NKU +8.5 (CBB spread), Cavs ML +162 (NBA) all coin tier; bumped Delaware +8.5 (Predator) + Stony Brook +19.5 (Prey). Cavs +4.5 Freezer fill was voided by lcn_tony (shepherd on that game).
- Shepherd price buckets (Boss asked for a sweet spot): CBB +100-124 ML 47-36 +$1,534 / ATS 50-33; +150-399 ATS 36-43 -$1,027 (dead zone); +400 up ATS 37-21 +$1,264 but ML 7-51. Offered to trim CBB shepherd to +100-149 and +400 up — awaiting Boss.
- 12/15 11:26 AM (Boss): shepherd = Tommy ML dog at +100 to +149 or +400 up only (lcn.tommy_mldog filter). Today: Evansville + Morehead stay; NKU +8.5 and Cavs ML voided off Tony; Delaware + Stony Brook restored.
- 12/15 11:37 AM (Boss): "the badges that have made the most money the last 14 days are the badges or lists that tony follows." REPLACES the lion>hog>tiger>target order.
  Client (adapter Tony section): u14[k] = units (net/$200) per badge kind over the 14 finished days before today; only kinds with u14>0 send plays (alt/bso/toks never); fade kinds (zebra/trap/cop) bet the OTHER team; both sides badged -> the side with the higher u14 wins; play.rank = best u14 of its kinds; why shows "(+x.xu last 14)". window.__tonyRank = the live table.
  Server: public.lcn_tony stores raw.rank; same-side fill -> converted to the badge play (keeps its price, raw.was_fill); other fills on that game voided; pregame badge plays not in today's green list voided ("badge went cold"). lcn.tony_lion_locks ranks by raw.rank (fills last): 5 lock / 8 high / 7 coin, past 20 cut (pregame), baby-blue bag still bumps a tier. tony_fill overflow parks in coin (no early cut).
  Not yet in the ranking (no 14-day record as marks): Stacking Chips, Hit List, Kitchen, King of the Jungle (those still feed Tony as fills).
- 12/15 11:48 AM (Boss): Get Money tiles + German Shepherd (shep) and Paulie's Fire (tpaul); 10 tiles = 5 per row.
- 12/15 2:09 PM (Boss): Hova cumulative is ugly (since 10/19 1,848-1,539, -$2,409; last 14 211-228, -$5,355). Leak = totals 508-500 -$7,680; also $100 coin spreads 33-48 and $300 locks 28-28 since 12/1.
  Boss OK'd rules 1+2, REJECTED a smaller card: "you gonna have 20 picks just like everyone else" / "your research needs to be better. stop running from the fight".
  RULE 1 (from 12/16): no Hova totals unless a green target/badge backs that side -> trigger lcn.hova_green_totals_gate (raises).
  RULE 2 (from 12/16): every Hova lock needs a green badge/list on the same side -> trigger lcn.hova_green_lock_gate on lcn.locks (raises).
  Green list = settings green:<date>, saved by public.lcn_tony whenever the app posts Tony's plays. MORNING RUN: open the app BEFORE building Hova's card. Helper lcn.green_backed(d, matchup, market, selection).
  HOVA CARD RESEARCH (every morning, before posting): 1) start from the green list (today's plays from badges/lists making money the last 14 days) — locks only from there; 2) injuries/lineups for every pick's game (ESPN summary injuries) — no pick into a key-player question mark without saying so; 3) line move open -> now on every pick (don't take the bad side of a steam move); 4) Hova's own last-14 by sport x market — lean into what's cashing, stay off what's bleeding; 5) still 20 picks.
- 12/15 2:34 PM (Boss): 3-yr CBB backtest of Tony's badges (lcn.research_ats 2023-25, all rows — NOTE research_ats.state is sometimes the US state, never filter on state='post'): white lion 958-890 51.8%, warthog 1012-925 52.2%, elephant 570-488 53.9%, Big East non-conf U 192-169 53.2%, Summit home non-conf O 56-30 65.1%, Houston home U 33-17, Illinois road O 22-9, Xavier road O 22-12, MAAC<150 U 422-363 53.8% (49.6% in 24-25), MAAC non-conf<150 U 183-180 50.4%. Den fade-best-home 551-502 52.3% (NOT built).
  BOSS DECISION: "you are thinking tooooo much. When shit goes cold we will reassess. as of now all the rules stay the same." -> NO changes. Tony keeps last-14 money ranking; white lion/warthog stay. Reassess a badge when it goes cold (falls out of the green on the last-14 table).
- 12/15 2:41 PM (Boss): "Starting tomorrow its your rule and your rule only." HOVA DEN FADE (settings rules:hova_den_fade_20261216). MORNING RUN STEP (from 12/16): after the app builds the Den, take the CBB top 3 "Best Home" (snaps <date> 'Den Nov8 Ranked', same top-3 cut as the Den page) and put the ROAD team's spread on Hova's 20-pick card with raw.lane = 'hova_den_fade' (+ raw.why "Den fade: <home team> best home #n"). Hova only — not Tony, not a board badge. The CBB 10+ spread gate still applies (blocks road +10 or more) unless Boss lifts it. Not a lock unless a green badge backs it. Report the lane record every morning run.
- 12/15 2:43 PM (Boss): "you like this rule so much it overrides the other one" -> raw.lane='hova_den_fade' skips the CBB 10+ spread ban (lcn.hova_fav_gate) and Hova's dog-model verdict (lcn.hova_dog_gate). Tested: den fade +14.5 allowed, normal +14.5 still blocked. Still blocked: Boss's boss_fade dog rules + the no-CBB-favorite-spread gate (road favs).
- 12/15 4:50 PM (Boss: "lets build that to see if it has any teeth"): REF CREW badge 'whistle' (art/icon-ref.webp, Boss's icon on a white circle; source art-source/ref-icon.png).
  lcn.ref_call(refs[]): UNDER = 1+ of Van Duyne/Sago/Schroeder/Adair/Blair/Forte and none of Kallio/Maddox/Ransom/Foster/CJ Washington; OVER = 2+ of the Over refs; else no call (1 Over ref alone = 27-27 this year).
  lcn.load_ref_assignments(d) parses official.nba.com/referee-assignments -> settings refs:<date> (NOTE Postgres regex: a greedy quantifier first makes (.*?) greedy — keep '<td>(.*?)</td>').
  lcn.load_research_nba_days now runs to yesterday (was hard-coded 12/9). lcn.ref_daily() = days + games + crews; cron lcn_ref_daily_am 14:20 UTC, lcn_ref_daily_late 17:10 UTC.
  lcn.ref_marks(from) / op ref_marks -> client marks k 'whistle' (totals). Season: Under calls 40-33, Over 3-1; last 14 5-8 / 3-0 (starts COLD -> not on Tony's card until it's in the green). 3 seasons: Under 457-340, 2+ Over 31-12.
- 12/15 6:53 PM (Boss): Get Money shows 🏀 after CBB/NBA and 🏈 after NFL/CFB (web/sportemoji.ts sportE): game cards, analyst pop-up, tile pop-ups, and the sport tabs (Get Money page only).
- 12/15 7:52 PM (Boss): Get Money LAST 7 DAYS portraits = Nino's 'Mafia - <name>.png' (Drive folder 'LCN App Art for Nino'), cropped 3:4 -> docs/art/mafia7-{hova,nino,g,sharps,paulie,johnny,tony}.webp (sources art-source/mafia7/). Drive images: use mcp Google_Drive download_file_content (saves to /tmp/claude-tool-results), not browser fetch.
- 12/15 8:24 PM (Boss): TUESDAYS on Get Money (today box + past-day Tuesdays) = Nino's 'Orange Lineup - <name>.png' -> docs/art/orange-*.webp (themed() + today strip). Tuesday = crew's worst day (-$23,091).
- 12/15 9:28 PM (Boss): Stacking Chips badge 'chips' (icon-chips) next to its games everywhere, marks from api('chips'); treated like 'short' (excluded from bagb trigger; Tony can follow it by last-14 money).
- 12/15 10:11 PM BUG FIX (Boss: Tony showed 0-1): lcn_tony's 'badge went cold' cut voided 19 Tony picks after tip-off (app only posts pregame plays; tip guard read slate ts which doesn't exist). Fixed: cold cut only touches games the hova:espn snapshot says are 'pre', and only before 3 PM CT; tony_lion_locks also skips non-'pre' games. Restored the 11:37 AM card (5 lock/8 high/7 coin) + lock rows; voided Spurs/Cavs Under 225.5 (bug-added 21st pick, it lost). Tony 12/15: 9-10, -$80, Nuggets -1.5 pending.
- 12/15 10:15 PM (Boss): TONY ORDER IS FIXED: hog > wlion > short > chips > tpaul (blue flame) > shep > hit (Hit List, 10:16 PM; marks k hit from api hitlists) (scores 1000/900/.../500 as raw.rank). These six always feed him; any other badge only while green last 14 days, ranked after them by u14. Replaces pure last-14 ranking (and the white-lion-auto-lock rule: lions are #2 now). Top 5 by rank = locks, next 8 high, next 7 coin.
- 12/16 10 AM run: sbd:2026-12-16 (10:01; SBD had CBB spread splits on only 9/43) + sbd:2026-12-16:0605 (NBA only). build_sp_picks 145 -> lanes: Tommy 17, Paulie 17 (tiers 5/8/4, locks rows lock:sp-*). Short List 6 (Clippers +3.5, Lakers +2.5, Raptors +1.5, Lipscomb +14.5, Pelicans +6.5, Memphis +15.5; Akron dropped: Tommy ML gap 36 on Buffalo). Chips 4 (Memphis +15.5, Alabama -7.5, Orlando -3.5, Kings +14.5). Hit List 0 (Paulie on the Under in both Big East games but money < tickets = no red eye). Refs: 1 call, GSW/IND Under (Van Duyne).
  Tony KV GOTCHA: device IndexedDB 'lcn' kv 'badges2:<ver>' + sessionStorage 'tony-sent' can hold pre-list marks; after writing lists, delete both in the app tab and reload so short/chips/shep post to Tony.
  moves:2026-12-16 logged (line moves 5:55 vs 10:07; paper only). Raptors flipped +1.5 -> -1.5.
- 12/16 10:49 AM BOSS: KILLED the "Hova, G and Nino must pick every Big Tony game" rule (12/14 9:40 AM). The three cards no longer chase Tony's games; 20 picks each still stands. Removed the Data Health 'Missing picks on Tony games' check. The tony_veto gate skip (12/14 11:01) is untouched.
- 12/16 10:58 AM BOSS: Tommy/Paulie splits now pulled THREE times a day: early morning (with "get the crews picks"), 10 AM, 2 PM. The 2 PM pull rebuilds Tommy's and Paulie's cards on the fresh money for games not yet tipped and replaces the old 3 PM Short List/Chips check. Save as sbd:<date>:1400. Schedule each day's 10 AM and 2 PM runs during the morning run (session-bound, because the SBD pull needs Boss's Chrome).
- 12/16 10:59 AM BOSS: track how much the number moves across the 3 pulls and decide whether to RIDE or FADE Tommy/Paulie at the last (2 PM) pull. Table lcn.pull_track(slate_date, pull '0605'/'1000'/'1400', sport, matchup, market, line, tommy_side, tommy_gap, paulie_side, paulie_tk). Grade nightly: Tommy's and Paulie's 2 PM side vs the result, split by line moved toward / away / no move. Report at Monday meetings; no rule until the sample is real.
- 12/16 11:01 AM BOSS OK: at the 2 PM pull the Short List is NOT rebuilt (flag shaky plays only). Stacking Chips: a play whose Tommy money flipped at 2 PM comes off the list (it no longer meets the Chips rule).
- 12/16 2:24 PM BOSS: Get Money tile pop-ups show the game's start time (Central) under the sport emoji. <Tip> in web/opp.tsx (ESPN start via useGames). Boss away from his Mac 12/16 afternoon; he'll ping for the last splits pull when home.
- 12/16 3:38 PM BOSS asked what the 🐗 warthog winners have in common. Rebuilt hog this season from lcn.ats_games (CBB, under .500 w/ 4+ GP, missed last 2 covers, dog): 86-64. 3-yr research_ats same rule: 1176-1089.
  HOLDS BOTH: missed its last cover by 5+ -> season 63-38, 3-yr 795-708 (52.9%). Missed by <5 -> 23-26, 3-yr 381-381 (dead). Road dog 3-yr 757-660 (season 50-44).
  SEASON ONLY (not backed 3-yr): Dec 52-24 vs Nov 34-40; conf games 14-3; opp under .500 27-13; team .250-.399 35-18; spread 15-19.5 1-10 (3-yr 105-94 = noise). No badge change made; asked Boss about cutting the miss-by-under-5 hogs.
- 12/16 4:03 PM BOSS YES: 🐗 warthog from 12/17 only goes on a team that missed its LAST cover by 5+ (missedLast2 in adapter.ts, date-gated so past records don't change). BADGE_KV badges2:20261216b. Changes which games Tony bets first (hog is #1 in his order).
- 12/16 4:10 PM late pull (Boss home late; Chrome was off at 2 PM): sbd:2026-12-16:1600 saved (44 CBB with spread splits on most, 13 NBA). lcn.pull_track filled for 0605/1000/1600 (splits only, line null; side = money>tickets for Tommy, tickets>=50 for Paulie). Stacking Chips: Alabama -7.5 CUT (Tommy 74/59 at 10 -> 50/52 at 4:10). Tony's Alabama pick stays (posted). Tommy/Paulie cards NOT rebuilt tonight (50 min to tip, tony_fill would reshuffle Tony after Boss bet) — do the full rebuild at the 2 PM pull from 12/17.
- 12/16 4:24 PM BOSS: Get Money pop-ups show the spread at the end of the team to bet. badgesAll sets m.ln (lineFor; fade badges keep the faded team line); gmtiles badgeRows appends it (NBA shepherd shows ML + price); WlionGames falls back to m.ln before finals. Lists already carried it. BADGE_KV badges2:20261216c.
- 12/16 4:37 PM BOSS: Tommy leak lanes = NO badge. lcn.tommy_leaks(from) (op tommy_leaks): Tommy picks in lanes where he's all-time 40+ graded and down $1,000+ (CBB Over, CBB ML fav road/home, NBA Over, CBB small fav <10, NBA spread home dog, CBB Under, CFB lanes...). badges.ts loads it; ranks.tsx <R> paints a BADGE team yellow (.tleak, tooltip = lane + record) when Tommy is on the OTHER side in a leak lane. Spread/ML only (totals not wired yet).
- 12/16 4:38 PM BOSS: Tommy-leak highlight is GREEN not yellow (.tleak #3ddc84) -- 'we really want to bet it whenever he sucks'. Lanes now also need Tommy UNDER .500 there (wrong-side lanes only; dropped price-only leaks like CBB home ML fav 136-43, CBB Under 140-140, CFB home fav 58-58).
- 12/16 4:40 PM BOSS: not a colored name -- a small GREEN FLAG icon (svg .gb-tflag, tooltip = Tommy's pick/lane/record) right after the other badges on the badge team (never on Tommy's team).

- 12/16 7:29 PM BOSS ("go ahead and change it up"): THE SHORT LIST + STACKING CHIPS = PAPER SLIPS (web/slips.tsx, css block "paper slips" at the end of extra.css). Cream slips = Short List, baby blue = Stacking Chips, app background kept, NO glows. One day strip (tonight + last 14 days) drives both lists. Each slip: sport emoji + tag + start time, team with its badges, big number, live score (covering/behind by) or ✓/✕ with margin + money, faces of who is on it (lock mark), Tommy money bar (black tick = tickets), signal flames, the why, the Boss's crown + his number, other-side warning. Badges always stay on the team's line: the big number shrinks first (Boss rule). Pumba picture stands in for the 🐗 emoji on slips.
  Faces = op-free route /api/sl-crew (adapter.ts; whole book on the device, voids/passes left out), art/face-*.webp. Pictures: art/sl-desk.webp, art/chips-table.webp (Nino's Hova + Tommy, art-source/stacking-chips-hova-tommy.png; replaced the orange yard crew there). Hit List below still uses web/shortlist.tsx as before. This look is the TEMPLATE: Boss wants it across the whole app, Get Money next (mockup first).
- 12/16 7:41 PM BOSS: live games on the slips show an ARROW + number, no 'covering by / behind by' words. Box forest green + up arrow = covering, burgundy + down arrow = not; arrows and text white (dead even = 0, no arrow, dark box).
- 12/16 7:52 PM BOSS: Hit List page banner = Nino's MAP ROOM (Boss + Big Tony over the US map, Tommy + Paulie at the target board). art-source/banner-hitlist-map-room.png. Old wildebeest/moose hunt kept in art-source/banner-hitlist-hunt-old.webp. ARTV bumped to 20261216a.
- 12/16: Get Money in slips = mockup on branch get-money-slips (web/getmoney2.tsx), NOT live; waiting on Boss.

## 12/16 ~8 PM — Badges every 2 minutes + the missing pig (Boss: "I need the badges updated every 2 minutes, same way that the scores do")
- `web/livefinals.ts` = ONE shared 2-minute ESPN pull (last night + today). Badges (`web/badges.ts` `settle()`), the Get Money boxes (`gmtiles.tsx`), King of the Jungle and the Kitchen all grade anything the book hasn't graded yet off it. Book result always wins once it exists. Do NOT re-run `badgesAll()` on a timer: it is heavy and posts Big Tony's card.
- Get Money scores went from 5 minutes to 2.
- Missing pig (Norfolk State): `lcn.ats_games` gets the final score with a NULL spread until the 12:30 AM line capture, so spread-based badges (pig, tiger, elephant, trap) vanished off finished games. `lateLine()` in `badgesAll()` uses the crew's logged line for today/yesterday until then. `BADGE_KV` bumped.

## 12/16 ~8 PM — Get Money mockup round 2 (branch get-money-slips, not live)
- Head: Your night + Your week (Mon on; tonight counts as it settles) + Still riding.
- His slips: no "See the crew's picks" button. Crew faces VS crew faces, always showing. His lion + his line on his side, his side ALWAYS on the left. Totals get their own VS row.
- His bets on neither the Short List, Stacking Chips nor the Hit List = black slip, white letters ("I went dark"). Hit List = gray. It checks HIS side, not just the game.

## 12/16 8:15 PM — NEW GET MONEY IS LIVE (Boss: "I don't want this white shit. I want the black shit" / "go ahead, flip it")
- `web/getmoney2.tsx` replaces the old Get Money page in `src/app/page.tsx` (own sport buttons + day strip, so the toolbar and page heading are off on that page). Old `GetMoney` component in `web/getmoney.tsx` is still there (its helpers + AnalystSheet are used) if it ever has to go back.
- Slip colors: cream = Short List, baby blue = Stacking Chips, army green = Hit List, BLACK = none of them. No gray/white slips. Charcoal only while the lists load.
- Every game on the board: crew faces VS crew faces, with each side's number and ▲/▼ or ✓/✕ margin. No "picks" buttons.
- `web/badges.ts`: only ONE badge load can run at a time now.

- 12/16 8:20 PM: `art/face-hova.webp` recut from `mafia7-hova.webp` (top 412x412) so the whole head shows; face images carry `?v=2`.

- 12/16 8:24 PM: live/final banner on the slips (Short List, Stacking Chips, Get Money) is a scoreboard: two dark panels, gold numbers, the team he bet on the left. (Score-left-of-name on the board was tried at 8:22 and undone, he said forget it.)

- 12/16 8:29 PM: scoreboard boxes bigger and show real names (`boardName()` in web/live.tsx): pro nickname, college school, long directions shortened (W. Kentucky).

- 12/16 8:34 PM: his circle in the VS rows = `art/face-johnny.webp`, cut from `mafia7-johnny.webp` (same set as the crew faces).

- 12/16 8:38 PM: Get Money crown line reads "You won $X" / "You lost $X" / "Push, money back" once a bet is final.

## 12/16 ~9 PM — King of the Jungle mockup (branch `jungle-slips`, NOT live)
- `web/jungle2.tsx` + `web/preview-jg.tsx`. Orange = Predator game, violet = Prey game, passes included (no black, Boss 9:01 PM). Final slips say who covered or "got its ass kicked". Bet team always left. Records never lumped.
- To go live it needs a read-only `jungle_record` op (all-time + last 14 by sport): the live page's "ALL TIME" only adds up the last 8 days the `predprey` op returns.
- The missing lines it turned up are fixed, see the wiped-lines note.
- Passes are filled out like the plays (Boss 8:56 PM) but never count in the record.
## 12/16 ~8:55 PM — Wiped pregame lines: FIXED 8:56 PM (Boss said yes)
- Boss: "We got the lines at 6 in the morning, and we got them at 10." He was right. Something re-ran `lcn.build_espn_snapshot('2026-12-16')` around 6:30 PM while 35 games were live. ESPN drops odds at tip, so it overwrote `hova:espn:2026-12-16` with blanks (67 games, 27 lines left). `pp_regrade` then flipped King of the Jungle plays to "waiting on the line".
- Live now (migration `espn_snapshot_keep_pregame_lines`): `build_espn_snapshot` is safe to re-run any time, games going or not.
- Fix (tested and rolled back on 12/15: old code 39 lines -> 0, new code 39 -> 39): merge with the saved snapshot so a started game keeps its last pregame line and a blank never replaces a line.
- 12/16 8:58 PM (Boss: "everybody's record has to count"): refilled the 7 wiped King of the Jungle lines (UT Martin/Ohio = crew's logged morning number, the other 5 = DraftKings pregame close from ESPN) and ran `pp_regrade`. Plays: UT Martin +8.5 L, Old Dominion +2.5 L, Ohio -4.5 W. The other wiped non-jungle lines are still blank.
- King of the Jungle page now settles tonight's finals off ESPN right away, same as Get Money.

- 12/16 9:05 PM (branch jungle-slips, NOT live): King of the Jungle slips now show every badge on BOTH teams (pass or bet), and on a pass the zebra / gold lion rides on the Prey / Predator tag. The old live page shows no badges on its games at all.
- 12/16: pig and zebra on the same team (home Prey getting 0.5 to 6.5): pig side 5-3 this season, 17-26 over the 3 seasons before. Nothing changed, for the Monday 12/21 meeting.

- 12/16 9:15 PM: NEW KING OF THE JUNGLE IS LIVE (Boss: "Yeah, I fuck with it"). web/jungle2.tsx replaced the PredPrey page in src/app/page.tsx (predprey.tsx stays: shared rules + Get Money tile). Records come from web/junglebook.ts: settled days 11/30 to 12/15 are built in, later days are graded on the page off the predprey call (last 8 days) + live finals.
- 12/16 9:15 PM DONE (Boss said yes 9:12 PM): migration lcn_api2_jungle_record_read_op added the read-only `jungle_record` op: [date, pred|prey, sport, W, L, P] for every settled day since 11/30. The page uses it for days older than the 8 loaded ones; junglebook.ts built-in days are only the backup.

- 12/17 2:40 AM LIVE: Get Money after midnight. Cause: lcn.auto_grade crashed on every run from 7:33 PM 12/16 to 2 AM (hova_green_totals_gate raised on the RESULT update of Hova's Under 162.5 Sacred Heart), then lcn.nightly_clear voided 115 real 12/16 picks (+4 Boss locks, 12 Kitchen sides -> orig_side). App fix: provisional() in web/adapter.ts treats yesterday's "Void (no grade)" as ungraded and grades it off ESPN; /api/day uses it too.
- NOT DONE, NEEDS BOSS'S YES (safety check blocked the migration): (1) gate only checks picks being made/changed, (2) grade_slate goes pick by pick and skips one that errors, (3) nightly_clear voids nothing if grading errored or >25 old picks are blank, (4) un-void the 115 picks / 4 locks / Kitchen sides and grade them. Dry run 12/17: all 115 grade, 0 blank, Boss 5-3 +$579. SQL in db/fix_grader_20261217.sql + repair. The app only looks back ONE day, so the 12/16 numbers go back to Void on 12/18 unless the book is repaired.
- 12/17 2:32 AM: Boss said yes to all three DB changes. DONE: migration grader_one_bad_pick_cannot_stop_grading (gate, grade_slate, nightly_clear). NOT CONFIRMED: the 12/16 un-void + regrade (db/repair_20261216.sql). Supabase popped an approval question that timed out with no answer. Check lcn.picks for 12/16 "Void (no grade)" before running it again.
- 12/17 2:40 AM DONE: 12/16 repaired. 115 picks, 4 Boss locks, 12 Kitchen sides un-voided and graded (0 blank, Boss 5-3 +$579, week 12-7 +$847). The late reload had attached CLOSING lines, so lcn.ats_games 12/16 was put back on the morning lines (all other days are 100% morning). King of the Jungle tested at 2:45 AM and 12/26: records hold. If grading is ever down past 12:30 AM again, re-check ats_games lines after the repair.
- RULE (Boss 12/17): any page change gets tested after midnight and after the 2 AM clear before it's called done.
- 12/17 2:55 AM LIVE (Boss 2:41 AM): Get Money PAST days = record + money, then the whole crew in one row (.gmx-row, Boss first), tap a face = that analyst's games open right under it (PastSlip), same face stays picked when he flips days. Then lists and badges; the full board sits behind a button. Tonight's page is unchanged (his bets first, pop-up sheet). Last 7 days = crew row, no tap. Tested at 2:30 AM with the 12/16 data: every analyst's slip count and W/L match the book.
- 12/17 3:20 AM LIVE: Kitchen "Last N days" box was a dead box; tapping it now opens every game from those days (DayStrip onAll). The Kitchen page also settles off live ESPN finals now (withLive), same as its Get Money box.
- 12/17 AUDIT (Boss 3:08 AM, "audit all the pages you updated"): replayed 12/16 on all 9 pages graded vs ungraded at 11:58 PM and 12:05 AM, plus left open through midnight: numbers match. Clicked the buttons on every page at 1440/390. Fixes: hot/cold crew boxes, analyst sheets, who's-on-it faces, together counts and badge fallback grades now read `graded()` (ESPN finals until the book grades); badges fall back to the morning line so they don't drop off from the final to 12:30 AM. Any new code that counts W/L must use `graded()`, never cache.picks.
- 12/17 5:15 AM morning run: slate:2026-12-17 = 18 games (14 CBB, 3 NBA, NFL SF@LAC). sbd:2026-12-17:0520 + pull_track '0520'. Hova 20 (locks Nicholls +8.5, ILST +9.5, MSM +34.5, GB/UND O148.5, Clev St +21.5; DAL/ATL blocked by dog gate MIXED; GRAM/DUKE + BCU/IOWA blocked by CBB 10+ ban). G 20 from Gemini (no Tony rule). Nino told in Sit-Down + research flags note (All). Den fade lane 2-1 after 12/16. 10 AM + 2 PM pulls scheduled (send_later trig_011CkZVGSZN94WjV5qPFdry6 / trig_019VCThtNoZNKDFZxPgQSvXH).
- 12/16 9:30 PM (branch kitchen-slips, MOCKUP, NOT live): new Cooking in the Kitchen, web/kitchen2.tsx + web/preview-kt.tsx. Boss 9:18 PM: picking the Oven opens an oven door (drops down), picking the Freezer swings steel doors open. Oven slips egg yellow, Freezer slips ice. Oven vs Freezer games show and count on both sides. Same rules as kitchen.tsx. To go live: wire into page.tsx; the kitchen op only sends 8 built days, so the "Since December 14" record needs a by-day read op before 12/22 (like jungle_record), and ask him first.
- 12/16 10:05 PM (kitchen-slips, still a MOCKUP): Boss said the drawn doors looked like "an upside down notepad", so the stove and freezer are now real 3D renders (Blender, scripts in art-source/kitchen-3d). docs/art/k3-<oven|freezer>-shut / 01..18 / open / bay.webp. web/kitchen2.tsx Film plays the frames on a canvas; slips sit on the real racks (bay = border-image).
- 12/17 5:27 AM LIVE (Boss: "Take it live"): new Cooking in the Kitchen = web/kitchen2.tsx (old web/kitchen.tsx still feeds the Get Money box). 3D stove/freezer film, Who's Hot / Who's Cold titles (web/hotcold.tsx, no glow), "Last N days" button opens every game. Read-only op `kitchen_record` ([date, oven|freezer, W, L, P] since 12/14, migration lcn_api2_kitchen_record_read_op) carries days older than the 8 the kitchen op sends. Slips fall back to the book's final if ESPN has nothing. Tested 11:58 PM, 12:05 AM, 3:10 AM and a faked Dec 26 at 1440/390. Branch kitchen-slips is merged.
- 12/17 5:37 AM BOSS: TRACK 'badge + Paulie same side' vs badge alone (since 12/14: Paulie WITH badge 6-2 +$1,005, AGAINST 2-4 -$480; badge fade counts by analyst: Paulie 65%, Nino 49%, Tommy 27%, G 19%, Hova 8%, Boss 7%). No tag in the app. BRING IT UP AT MONDAY 12/21 MEETING with the full sample (Tony badge plays joined to Paulie Publix picks, same game+market, first-word side match).
- 12/17 6:13 AM (branch numbers-slips, MOCKUP, NOT live): Numbers Don't Lie cut from 16 sections to 4. web/numbers2.tsx + web/ndlbook.ts (pure, /api/ndlbook?range=7|30|all reads graded()). Ride = hot in the window AND up all time; Leave alone = the reverse; both show what's on tonight's card. Records checked against lcn.picks per analyst.
- 12/17 6:29 AM (branch numbers-slips, MOCKUPS, NOT live): Numbers Don't Lie = Ride / Leave alone with the full ndl-* pictures (Big Tony = ndl-rithmm) + tip time and badges on tonight's games, then Who's making money; bet-type grid and agree strip cut. Get Money green/red flags: web/flags.tsx + flagBook in ndlbook.ts, /api/flags?date=. Rule: any 2+ analysts on a side, 20+ games together in that sport + bet type, 61%+ and up money = green, 61%+ losses and down money = red, mixed = none. Walk-forward record through 12/16: green 40-28 +$1,111 last 14, 491-366 -$3,736 all; red 4-6 -$462 last 14, 73-57 +$2,028 all (does NOT predict long run).
- 12/17 6:58 AM (numbers-slips, MOCKUP): flags moved next to the tip time as pennants, with the analysts, record and win % under that row (useFlags / FlagIcons / FlagWho in web/flags.tsx).
- 12/17 6:59 AM (numbers-slips, MOCKUP): "Your bets" title and the flag legend removed from Get Money; flag records moved into the KEY pop-up.
- 12/17 7:01 AM LIVE (Boss: "Make it go live and check all the plumbing 2x"): new Numbers Don't Lie = web/numbers2.tsx (/api/ndlbook) and Get Money green/red flags = web/flags.tsx (/api/flags?date=, records only use days before that date). Old Numbers sections are off the page; web/numbers.tsx stays in the repo. Tested twice on the full 23,855-pick book: 11:58 PM, 12:05 AM, 2:30 AM graded vs ungraded, left open through midnight, a faked 12/17 slate live/final (adds matched a hand count), every button at 390/1440, and all nine pages.
- 12/17 10 AM run: sbd:2026-12-17 + pull_track '1000'. build_sp_picks 74 -> lanes kept Tommy 13 / Paulie 7 (tiered, locks lock:sp-*-20261217-1..5). flag_lanes 10, tony_fill +2 -> Tony 18 after app reload (cleared all badges2:* kv; note a badges2:20261216d key existed). Short List 4 (ILST +9.5, MTSU +5.5, IND +2.5, MAN +1.5), Chips 3 (ILST, UC Davis -4.5, MTSU; list_guard blocks 20+ both sides), Hit List 0. moves:2026-12-17 saved (Iowa 27.5->24.5 against Tommy's money; A&M 41.5->44.5).
- 12/17 2 PM pull: sbd:2026-12-17:1400 saved, 10 AM copy kept as sbd:2026-12-17:1000, sbd:2026-12-17 now = 2 PM money. pull_track '1400' (54 rows). Tommy/Paulie rebuilt: build_sp_picks_refresh -> sp_card_lanes (kept 22) -> re-tier (raw.rebuilt='2 PM pull') -> lock rows upserted. Tommy locks now GB +1.5, MTSU, UC Davis, Howard, Nebraska (Liberty dropped). Short List untouched, no shaky flags (MAN moved 1.5->2.5 our way). Chips: UC Davis gap collapsed +17 -> +2 but not flipped, stays.
- 12/18 5:30 AM morning run: slate 47 (32 CBB, 12 NBA, 3 CFB). sbd:2026-12-18:0530 + pull_track '0530' (CBB/NBA/CFB alias list in the 9:15 trigger). Hova 20: locks Bradley +2.5 (hog), SIUE +12.5 (Den fade+lion), Missouri St +30.5 (eleph), S. Indiana +39.5 (eleph), Weber St +19.5 (Den fade+lion+eleph); only 6 badge plays, 14 off Hova's own number (after 12/17's all-badge 7-13). No totals (no green totals). G 20 (all spreads). Nino told. Den fade lane 2-4. Pulls moved to 9:15 AM (10 AM CFB kick) + 2 PM (trig_01RXqeTjLPzJbZuJGSqFQLxS / trig_01GjBY97NRaSJdjJCjVF25nS).
- 12/18 5:41 AM BOSS: Get Money showed Wed 12/16 as 0-1 -$200 (real 5-3 +$579) and week 8-8. Cause: picks_since sync keyed on updated_at; the 12/17 2:30 AM grader's rows got updated_at = its transaction START (08:33:34Z) and phones that synced mid-run saved a later 'since', missing those grades for good. Fix (web/adapter.ts loadAllOnce): ask picks_since with a 6-hour overlap, and kv key 'picks' -> 'picks2' so every device re-downloads the full book once.

## Get Money top 5 + key drawer (Boss 12/19 6:41 AM)
- Get Money tiles = ONLY the top 5 money makers of the LAST 14 DAYS (never season). Ranked live from badge marks (lists short/chips/hit included), 8+ graded games minimum so a 3-0 fluke can't take a seat. Box still shows the date-strip record; tap = games. Code: top5 in web/gmtiles.tsx.
- KEY: killed (alt, bso, toks, icepick) + anything with no games in 30 days moved to a closed "Retired & sleeping" drawer at the bottom (kept for reference). Sleeping badges come back by themselves when they fire. Crew Locks tile row moved there too.
- KEY badge rows sort most money -> least, last 14 days (targets = one combined row placed by its total). 12/19 6:48 AM.
- KEY order: money-making badges (14d) -> 'Better together' badge pairs (same team same day, 14d, 4+ graded, in the green, most money first) -> the rest. Old all-time 'cash together' section removed (now inline). 12/19 6:51 AM.
- Get Money: top SIX (even columns); tapping a box shows that badge's games for the day on the strip (running-7 mode = today). 12/19 5:04 PM.
- Get Money: KEY moved next to 'Lists and badges' title as a big silver key button (🔑 desaturated; swap for Nino art when he sends one). 12/20 5:29 AM.
- Key button = Boss's silver dollar-sign key (docs/art/key-silver.webp, made silver from his gold image), 47px in a shadowed button box, right-aligned over the German Shepherd column. 12/20 5:36 AM.
- KEY opens as its own full-screen page (gk-page-wrap / gk-page), sticky 'Back to Get Money' bar, roomy rows. 12/20 5:39 AM.
- KEY: only the badge ICON is a raised button (square, deep drop shadow, gold top edge, sinks when tapped); rows are flat. 12/20 5:56 AM.
- Badge 'shep' renamed: German shepherd -> Tommy's Dogs (same icon, same rules, record carries). 12/20 6:02 AM.
- Tommy's Dogs (shep) now also = Tommy's NFL sweet spots: his spread on an NFL road favorite (10-5) or NFL home dog (6-4), graded on his ticket (lcn.tommy_mldog adds NFL rows with lane). 12/20 6:02 AM.
- Dog bone on NBA games shows art/icon-bone-nba.webp (both bones blue; recolored from Nino's bone). Other sports keep the yellow+blue bone. 12/21 5:38 AM.
- NFL dog bone = both bones yellow (art/icon-bone-nfl.webp). College keeps the yellow+blue bone. 12/21 5:39 AM.
- POLICE CAR rebuilt 12/21: lcn.paulie_fade(from) / api op paulie_fade = Paulie on a CBB HOME FAV laying <10 -> fade badge on Paulie's team, bet the road dog (34-23). Old crew-based cop disabled in adapter. NFL road-dog lane dropped (first count double-counted; real 7-6). BADGE_KV -> badges2:20261221a.
- MONEY BAG rebuilt 12/21: gold 'bag' = NBA spread dog with Paulie+G or Nino+Tommy same side (each 20-10, 6 wks). Old best-crew bag still computed as hidden 'bagx' -> only surfaces as blue 'bagb' when another badge is on the side (Boss: blue bag stays the same). BADGE_KV badges2:20261221b.
- BLACK LION 12/21: 'blion' = white lion where Nino has a Spread pick on the same team (34-14 over 6 wks). Converts the wlion mark (never both on a game). Art docs/art/den-lion-black.webp (inverted white lion). BADGE_KV badges2:20261221c.
- Big Tony ORDER: blion added right after hog (black lion = upgraded white lion, keeps Tony's white-lion seat).
- Big Tony 12/21 6:34 AM: set ORDER removed; Tony's card = badges/lists ranked by money over last 14 finished days, green only (score = u14).
- 12/21: 'ph' badge reverted (Boss: no badge — Paulie+Hova CBB dog w/o Nino against goes AUTOMATICALLY on the Short List instead; rules:shortlist_paulie_hova_20261221).
- 12/21 6:47 AM: police car skips games where Tommy (Sharp Syndicate) is on Paulie's favorite (now 14-6). rules:juice_limit_20261221 = nothing worse than -135 on lists/Hova locks.
- 12/21 6:55 AM: poison combo Pumba(hog)+white lion same team (9-13) -> game off Tony's card (adapter) and off the Short List (rules:poison_combo_20261221).
- 12/25 9:41 PM (Boss: "Go ahead and make it live"): NEW Get Money = web/getmoney3.tsx (page.tsx renders GetMoney3; the 12/16 page stays in web/getmoney2.tsx, Mine slip exported from it).
  Top to bottom: his night/week, sliding days (gmDays), "Tonight's games" + sport buttons, badges in play (ONLY badges up money over their LAST 20 graded games, from useBadgeMarks; tap = record/money/win%, tonight's games, last 20 list),
  draggable ticker (drifts, swipe/drag pauses 3 s), opened game (one game line = crew's most common line mirrored; Covered by / Lost by + points on the right; live = Winning by / Losing by),
  crew podium = Competition #2 tier picks (comp_tier_ids, 18 calls, 7-day window) ranked by wins, money up top, chip stacks blue=lock white=high green=coin, Nino's clips (docs/art/clip-*.mp4, still end-*.webp) play on tap then the card flips to picks; his slips (Mine).
  Green-only filter for team badges: slips.tsx setTeamBadgeFilter (set while Get Money is mounted, cleared on unmount). 65% zoom on computers (.gm3 zoom .65 at min-width 901). CSS = .gm3-* at the end of extra.css.
  Checked: every day 12/20-12/25 crew W-L = book (0 mismatches), all games tagged, phone+computer, left open 11:58->12:05 == fresh load, Dec 25 ungraded 12:05 vs graded 2:30 identical, other pages unchanged.
- 12/26 5:28 AM (Boss): Get Money badge panel game list shows each team's line (laying/getting points) via gameLine() (same one-line-per-game logic as the opened game).
- 12/26 6:24 AM (Boss): Get Money days back to the old .slp-days buttons (Tonight + last 5 days, plus a Last 7 days total tile); the coverflow Days component is left in getmoney3.tsx unused.
- 12/27 2:05 AM (Boss): Get Money badge panel's 'See the last games' rows show a big green ✓ / red ✕ (plus the money in the same color). Pushes show P. web/getmoney3.tsx .gm3-mk/.gm3-mn + extra.css.
- 12/27 2:13 AM (Boss, 'still no check & x's'): the badge panel's game rows (On tonight / On <day>) now show green ✓ / red ✕ + 'by X' instead of 'Final' — uses the badge's own graded mark (same line/result as the last-20 list; fades flip), falls back to the crew game line. Live/pre rows unchanged.
- 12/27 2:53 AM (Boss): Get Money badge panel slides in from the left on open, slides out to the right on close (0.28s; switching badges slides the new one in). shownB/bOut state keeps the panel mounted during the exit; .gm3-bwrap clips so no sideways scroll; reduced-motion = no animation.
- 12/27 2:58 AM (Boss): opened game on Get Money slides up from the bottom on open, slides out to the right on close (shownM/mOut, same pattern as the badge panel; opening from a badge row too).
- 12/27 4:04 PM (Boss: card back 'looks like ass'): crew card backs redone — dark header (name, record, money), one row per pick (nickname + line bold, badges small on their own line, tier bar on the left: blue lock / silver high / green flip), status right (time, red LIVE pill, green ✓ / red ✕ by X), sorted live → upcoming → finals, hidden scrollbar with a bottom fade. New TeamBadges export in slips.tsx.
- 12/27 4:21 PM (Boss): Paid in Full calendar — tap a day (with plays, not future) to open that day's slip under the calendar: every bet for the selected analyst grouped Locks/Highs/Flips (Boss = his 4 biggest bets as locks), sport tag, team + line + price, badges, matchup, stake, ✓/✕ by X + money, or tip time/LIVE + to-win; header record/money/put up/still riding. Slides up on open, out right on close; tap again or ✕ to close; switching analyst keeps the day open. web/pifday.tsx (uses /api/day + comp_tier_ids + live games).
- 12/27 5:11 PM (Boss: can't drag the badges): Get Money badge row now drags with the mouse (click-drag, no accidental opens), mouse wheel scrolls it sideways, and ‹ › arrows show on whichever side has more badges. useDragRow in getmoney3.tsx.
- 12/27 6:21 PM (Boss): Get Money crew row now has the Boss card (Nino's The-Boss-v6 lion at the desk: docs/art/clip-johnny.mp4 + end-johnny.webp; click plays then flips; his 4 biggest bets = locks for chips). Under every card a shadowed button: 'X live · Y to go · $Z still to win' (all graded → 'see tickets'). Click = that analyst's tickets (Mine, who= prop) at the bottom with 'Back to yours'; selected card outlined gold. Tickets only wear that analyst's TOP 5 money badges (his own picks on the badge side, 8+ graded, 55%+, up money; listed above the tickets) via BadgeFilterCtx in slips.tsx + /api/who-badges in adapter.ts. Applies to the Boss's own slips too.
- 12/27 6:34 PM (Boss): no tickets show by default — only the analyst whose line under the card you click (Boss included, same as everyone). Click the same line again or Close to hide them.
- 12/28 (Boss 6:53 AM: "Yes"): GOLD CIRCLE has to be earned twice. A pair in COMBOS70 only gets circled when it is 70%+ in the long run AND 70%+ over the last 14 finished days (4+ graded). goldPairs() in web/badges.ts counts both live off the graded marks inside settle(); today is left out so a circle never changes mid-night, and it re-checks itself each new day. Cold pairs keep their badges, just no circle/bigger size. On 12/28: circled = shark+spaniel (18-2, 14d 4-1), cklock+short (19-7, 7-3), bone+fire (6-1, 5-1). Lost it = bagb+shark (10-3, 2-3), gorilla+chips (6-5, 6-5), fire+short (12-8, 9-7), bag+shark (24-11, 7-7).
  Why: badge stack test 12/28. Live-on-the-day badges since 11/21: 1 badge 198-157, 2+ badges 44-57. Counting all crew badges as one vote did NOT fix it (27-39), so that idea is dead.
  Also fixed: a page filter that hides one badge of a pair used to leave a gold circle around the single badge left. groupBadges() now un-circles it.
- 12/29 6:04 AM (Boss): COMPETITION #3 (settings rules:competition3_20261229). 20 picks a day = 3 LOCKS $400 / 4 HIGH $300 / 6 LOW $200 (raw.tier='low', PURPLE chips) / 7 COIN $100. Starts 12/29, clean records, money only. End 1/11/2027 is Hova's assumption (two weeks) until Boss names a date; change `end` in the settings row.
  Tier sizes and stakes live in ONE place now: lcn.tier_at(d, rank), lcn.tier_n(d, tier), lcn.tier_risk(d, tier) (days before 12/29 keep 5/8/7 at 300/200/100). tony_fill + tony_lion_locks use them. Use them in every morning run and pull (Tommy/Paulie/G/Nino/Hova): rank 1-3 lock, 4-7 high, 8-13 low, 14-20 coin, past 20 = Pass.
  Locks: 3 per analyst. NEVER `delete` lock rows from a chat run (the approval prompt hangs when Boss is away, 12/28): retire extras with result='Void' (app and grader skip those).
  Hova's 3 locks = top 3 Short List plays; the other list plays go High.
  Page: Nino (champ of #2, 12/14-12/27, +$4,768) sits next to Tommy (champ of #1) at the top; tap either one for every pick from the competition he won. Nino's picture is his county solo (comp-nino) until he draws a champ shot. Chips on Get Money: blue lock, white high, purple low, green flip. On the chip board the low chips are purple with the sport color on the stripes.
  12/29 6:30 AM: voided lock rows are filtered out when the book loads (web/adapter.ts loadAll), so Locked & Loaded no longer counts them as live or shows their faces.
- 12/29 6:30 AM (Boss): **Locked & Loaded = CELL BLOCKS** (web/cellblock.tsx). A=$400 locks, B=$300 high, C=$200 low, D=$100 coin (tier from comp_tier_ids, tierByRisk fallback; before 12/29 C is empty). Mugshot on top = that man only, tap again = everybody. The Yard = 3 of the crew on one side. The Hole = most money lost the last 14 finished days. Bars are a real 3D render (Blender bpy): docs/art/cell-door.webp (clear background) over cell-room.webp; he hated the CSS bars.
- 12/29 6:30 AM (Boss): **3-MAN RULE**: no more than 3 analysts on the same game + same side when more than 10 games on the slate (lined games, all sports). First pick: Nino, G, Hova (Boss), then Paulie, Tommy, Tony (Hova's call, Competition #2 finish). lcn.three_man_guard(d), cron lcn-three-man-rule every 3 min, pregame only, voids pick + lock with cut_by 'three man rule 12/29', refills Tony. Run it after every rebuild (sp_card_lanes/refresh brings voided splits back), then even out Tommy/Paulie tiers. Settings: rules:three_man_20261229.
- 12/29 6:39 AM (Boss): Nino is drawing solo shots of every character in all four block colors to go behind the bars. Slots are wired: CELL_ART in web/cellblock.tsx, files docs/art/cell-<hova|nino|g|tommy|paulie|tony|johnny>-<a|b|c|d>.webp (a BLUE, b BLACK, c STRIPED, d ORANGE jumpsuits, Boss 6:49 AM), clear background, square.
- 12/29 6:47 AM (Boss): Competition #3 ends SUNDAY 1/10/2027 (settings end updated). 3-man order confirmed: Nino, G, Hova, Paulie, Tommy, Tony.
- 12/29 6:50 AM: Nino's 28 solo shots are IN (Drive folder "Yard Solo Portraits - Four Inmate Uniforms", id 1Wr9McVNer0kkjZsw0jFcRZsnDkPMzGX3). A blue, B black, C striped, D orange. Backgrounds cut out (one outline per man, same pose in all colors) -> docs/art/cell-<name>-<a|b|c|d>.webp. Door re-rendered with 6 bars so faces show. Block signs and slip edges wear the jumpsuit colors; chip colors elsewhere unchanged.

## NEW G + NINO LIST (Boss 12/29 meeting, name TBD) — `gnlist:<date>`, `lcn.build_gn_list(d)`
- NOT the Short List, and Hova has nothing to do with it ("the short list don't got fuck to do with you").
- Plays: G and Nino on the SAME team where (a) both LOCK it, or (b) Nino LOCK or HIGH with G COIN-FLIPPING it. Spreads only, nothing 20+, -135 cap, max 5.
- Tiers by dollars: from 12/29 (Competition #3) lock $400 / high $300 / coin $100; before that lock $300 / high $200 / coin $100.
- Run `select lcn.build_gn_list('<date>')` every day once G's and Nino's cards are in (morning run, and again after the 10 AM pull). Backfilled 11/15-12/28: 28-17, last 2 weeks 15-8.
- App page/section waits on Boss's name for it.
- **THE SHORT LIST IS DONE (Boss 12/29 8:55 AM: "that shit is done").** No more `shortlist:<date>` from 12/29 on, at the morning run or the 10 AM pull. Its history stays. Hova's locks no longer come off it. Stacking Chips was not touched. The G + Nino list above replaces it.
- **STACKING CHIPS REBUILT (Boss 12/29 meeting)** — run `select lcn.build_chips_v2('<date>')` after the 10 AM pull (it writes chips:<date>). CBB: Paulie at 70-79% of the tickets, or Paulie on a dog under 5. NBA: Tommy with a 10-19 money gap, or Tommy on a ROAD dog getting 5+. Each needs a crew member (Hova/Nino/G/Big Tony) on the same team. Spreads only, nothing 20+, -135 cap, max 5. Gorilla = Nino on Tommy's side. The old Tommy-locks Chips is dead (Tommy's locks went 35-46 over the last month).
- **12/29 9:11 AM (Boss) — HOVA'S LOCKS:** they come from his own raw.tier_rank order (top 3 = $400 locks, then 4/6/7), every day. Not off any list. Applies to every run and pull from now on. The 10 AM and 2 PM tasks for 12/29 were rewritten to match. The 2 PM pull no longer flags Short List plays.
- 12/29: build_chips_v2 skips flipped (raw.faded) Paulie picks in the 70-79% lane, because a flipped pick's source still shows the tickets on the side we faded.
- Daily order: pull -> Tommy/Paulie -> three_man_guard -> tiers -> Tony -> Hova re-tier -> build_gn_list -> build_chips_v2. No DELETE statements.
- 12/29 9:15 AM: hova_green_lock_gate: the 12/21 "locks = list plays" part now stops at 12/28. The 12/15 part STILL STANDS (a Hova lock needs a badge in the green, lcn.green_backed), so his locks = top 3 of his own order that have one. Asked Boss whether to keep it; change only on his word.
- **12/29 9:14 AM (Boss): HOVA PICKS WHATEVER HE WANTS** for locks, high, low and coin. The 12/15 "no green badge, no lock" rule was for when he built the Short List; hova_green_lock_gate is off from 12/29 on (replaces the 9:15 note above). He has no hand in Gorilla ℞ (G + Nino only). Crew-wide rules still apply: 3-man rule, no totals, one bet per game.
- 12/29 9:32 AM (Boss): Gorilla ℞ picture = G + Nino (docs/art/gorilla-rx.webp, his upload). The old Hova + Nino desk shot (sl-desk.webp) is off the page; file kept.
- 12/29 9:35 AM (Boss): Stacking Chips picture = Nino holding Paulie and Tommy apart (docs/art/chips-crew.webp, his upload), shown full width, no crop. The page now shows up to 5 Chips plays from 12/22 on (it was cutting the list at 4). The old 'max 2 shared with the Short List' warning only shows on days before 12/29.
- **12/29 9:39 AM (Boss): the rebuilt Chips list is called "3 FOR THE MONEY 💵" and has ITS OWN RECORD, starting 0-0 on 12/29.** Old Stacking Chips (12/14-12/28, 26-27) is retired: off The Hit List page, badge in the killed section of the key. Same storage (settings chips:<date>, lcn.build_chips_v2); the app splits by date: badge kind 'chips' through 12/28, 'three' (💵) from 12/29. Say "3 for the money" everywhere from now on, never "Stacking Chips". Still never feeds Big Tony.

- 12/29 1:39 PM (Boss: "Why is my lion on all the games"): on a crew member's tickets (Get Money, `Mine` with `who`), the ringed face is that analyst, with his lock. Boss's lion only shows on a side he really bet.
- 12/30 3:43 AM (Boss: "some of them have more than three"): Nino logged at 3:40:07 and the 3-minute check didn't cut until 3:42, so 4 on a side showed for 2 minutes. Trigger `three_man_on_insert` on lcn.picks now runs three_man_guard the moment picks are logged; the cron stays as backup. Even out Tommy/Paulie tiers after cuts.

- **12/30 6:42 AM (Boss): EVERY BADGE SHOWS ITS PAPERWORK** when it's opened (Get Money badge panel) and on the KEY: The rule / Last updated (or Started) / Why. Source = web/badgelog.tsx BADGE_LOG, one entry per Kind (bone has 3: NBA, NFL, COL). **Any badge rule change MUST change its entry (rule + on + why) in the same commit.** The old MEANS text in gmkey.tsx is gone.
- 12/30: gold lion + zebra records were cut to the last 8 days (op predprey only sends 8 days), so Get Money said zebra 1-0 when it was 26-16 (lion 26-22). New read op `pp_marks` in lcn_api2 sends every King of the Jungle play since 11/30; badgesAll uses it, old feed is the fallback. BADGE_KV badges2:20261230a. This also fixes their last-14 money, which decides what feeds Big Tony.
- **12/30 7:17 AM (Boss): EVERY BADGE SHOWS ITS RECORD SINCE THE LAST EDIT.** BadgeWhy (web/badgelog.tsx) counts it live off the graded marks from the entry's `on` date (edit day counts). Earlier edits go in `past` with their own record up to the next edit. **On every rule change: move the old on/what into `past`, set the new rule/on/why, date-gate the rule in adapter.ts so old games keep the old rule, bump BADGE_KV.** Only Pumba, blue bag, Tommy's Dogs and MAAC target have past edits listed: the other badges had their old games re-graded under the new rule, so their old-edit records can't be trusted.
- **12/30 8:06 AM (Boss): "RECORD IF WE WOULD HAVE LEFT IT ALONE"** sits under the record since the edit, with money. The rule from before the last edit keeps running in badgesAll as `olds` (addOld(editDay, ...)), returned as `old`; BadgeWhy counts them over the same days. Server op `badge_old` (all Predator/Prey games from 12/15 + old ref lists, lcn.ref_call_old). **On every rule change: add an addOld line for the rule being replaced, with e = the new `on` date.** Olds never touch a game, Tony, or any other record. Shark = same games either way; Gorilla can't be replayed (old Stacking Chips is not built anymore). NBA bone edit date corrected to 12/10.
- **12/30 3:14 PM (Boss, voice): STRENGTH OF SCHEDULE is in Hova's numbers from the 12/31 card on.** lcn.sos_ratings(sport, date) = opponent-adjusted margin ratings (this season, games before that date only). lcn.build_research now saves `proj_sos_margin` next to the old `proj_home_margin` (which was only scoring averages + home court). READ `rules:hova_sos_20261230` BEFORE BUILDING HOVA'S CARD: quote the SOS number, locks need both numbers on the side, NBA keeps the old number as the main one. Save raw.proj_old + raw.proj_sos on every Hova pick and grade both at the Monday meeting.

- 12/31 6:05 PM: FIX (Boss okayed the push 6:03 PM) — the 12/29 "Shark beats Tommy's Dogs" rule only worked after the final (atsRows = finals only), so both badges showed before tip (Wolves dog vs Nuggets Shark on 12/31). NBA opponents now also come from the crew's matchups. BADGE_KV badges2:20261231a. No rule changed.

- **1/1/2027 7:00-7:27 AM BADGE MEETING (Boss, by voice)** — settings `meeting:2027-01-01`. All from 1/1, history untouched (const MTG in badgesAll).
  KILLED: gold money bag (`bag`), blue money bag (`bagb`), Elephant (`eleph`), Trap House (`trap`). In the key's Retired drawer, off tiles, off PROVE IT, can't feed Tony.
  NEW WHITE LION (`wlion`): CBB, Den Best Home top 3, road team favored / PK / getting under 5. Worst Away lane and big dogs out. Old spots run hidden as `wlionx`: they still make the black lion (`blion`, unchanged) and the "left alone" record.
  NBA BONE: off when the road dog has less rest (days since last final) than the home team. College and NFL bones unchanged.
  LEFT ALONE: Tommy's Dogs ("don't touch", it feeds the Tony fade), Pumba, Tony fade rule (12/31).
  WORDING: the Den's Best/Worst lists are the top 3 MATCHUPS of the day (home ATS% minus the visitor's road ATS%), NOT the best/worst teams in the league. Say it that way. BADGE_KV badges2:20270101a.

- **1/1/2027 7:36 AM (Boss): 3 FOR THE MONEY gets college football** = Tommy AND Paulie on the same CFB FAVORITE (spread, under 20, -135 cap). No extra crew member needed, goes on top of the list (lane 0), counts even if the 3-man rule cut one of them. 15-5 since 11/15 (14-5 under the 20 cap), 8-1 last 14. In lcn.build_chips_v2 (migration three_for_the_money_cfb_tommy_paulie_20270101). CFB dogs and every other sport where they agree stay off. BADGE_KV badges2:20270101b.

- **1/1/2027 7:50 AM (Boss): "make sure all of the badges are still keeping track of what they originally were supposed to do" + how the dead ones did after they died.**
  DEAD BADGES KEEP COUNTING as `olds` with e = the day they died (bag/bagb/eleph/trap 1/1, maac 12/29, alt/bso/toks 12/15, Tiger riding its old spots 12/14, bigdog 12/13). Never on a game, never feed Tony, never in stats. Retired drawer shows "Since we killed it" (+ last 14 days). Can't replay: short, chips, icepick.
  Edited badges: BadgeWhy also shows "The very first rule, still counting" (oldest e we can replay) when there was more than one edit.
  SLIDING WINDOWS FIXED: ats_final was "last 60 days", Den marks "last 45 days", crew bags 45, sides/Shark/Fire 60, so every badge lost its oldest games each morning. Now pinned to the season (10/20, Den 11/8, bags 11/17, sides 11/2). **When you kill a badge: keep the code running and send it to addOld(killDate, ...), never just gate it off.** BADGE_KV badges2:20270101c.

- **1/1/2027 7:54 AM (Boss): "back test all the ones that weren't keeping track".** research_ats / research_nba 23-24..25-26 + ats_games this season, through 12/31. 3 seasons | this season:
  Tiger 667-549 | 101-69 (18-24 since 12/14). Big dog 143-97 | 25-26. Altitude 216-160 | 29-26 (8-4 since death). MAAC 490-431 | 61-41. OK State Over 33-19 | 2-7. Elephant 570-488 | 110-107 (19-23 L14). Big South Over 151-124 | 32-30. Trap (bet the fav) 337-399 | 62-74. Gold bag 53-34 this season (crew picks from 10/20). Blue bag 49-34 from 11/17, needs live badges so no further back.
  Ice pick CAN be counted (I said it couldn't): this season CBB 22-19, NBA flipped 54-46; tracked from 12/14 in the adapter (ats_final now sends h_h1, a_h1 at 13/14). Still can't: short, chips. Note: several rules were FOUND on those 3 seasons, so this season is the honest test. Script tools/backtest_dead_badges.py.

- **1/1/2027 8:09 AM (Boss): "kill the green flag, keep the red flag."** Green flag (analysts 61%+ together) off every game from 1/1 (GREEN_DEAD in web/ndlbook.ts), still counted, shown in the Key's Retired drawer. Was 428-361 -$3,192 all time, 40-49 -$4,063 L14. Red flag unchanged (42-31 +$1,264 = betting the flagged side anyway, NOT fading it). Tommy's small green pennant (tommy_leaks, ranks.tsx) is a different thing and stays.
  CBB home favs 5-9.5, crew by game: 41-75, of which non-conference small school v small school 22-45 (league 108-145), conference 5-9 (league 37-25).
- **1/1/2027 8:12 AM (Boss):** tapping the red flag in the Key opens its games (today + last 14 days, who was on it and their record together). flagBook returns `red`.
- **1/1/2027 8:17 AM (Boss): red flag KILLED too** ("all that shit does is confuse me"). No green or red flag on any game from 1/1 (FLAGS_DEAD in web/ndlbook.ts). Both still counted, shown in the Retired drawer. The tap-to-open red list from 8:12 is gone with it.
- **1/1/2027 10 AM pull:** sbd:2027-01-01:1000, pull_track '1000' (63 rows, lines filled from now on), old morning lines at hova:espn:2027-01-01:0530. Tommy 7 / Paulie 6 / Tony 4, tiers set AFTER the 3-man cut so each has 3 locks. Tony's ref-crew totals come back every time the app opens; no_totals_guard must run after the app and after tony_fill. Gorilla Gardner-Webb +5.5; 3 for the money Clippers +9.5, Belmont +1.5. Hova +1 (Charleston Southern +4.5) = 18.
- **1/1/2027 2 PM pull (tracking only):** sbd:2027-01-01:1400 + pull_track '1400' (13 CBB/NBA games + 2 CFB not started). No card changes.
  **ROSE BOWL (Texas / Wake Forest, eid 401874321) POSTPONED to Sat 1/2, 3:00 PM CT.** Crew picks sit on slate 1/1 and stay there; they grade when it goes final 1/2. Next morning run: do NOT post it again as a 1/2 game, and check those 1/1 picks got graded Saturday night.
- **1/2/2027 3:32 AM morning run:** slate 152 (136 CBB, 10 NBA, 4 CFB, 2 NFL). sbd:2027-01-02:0345 (13 CBB spreads only, the rest fill in later), pull_track '0345'. Nino was in first (3:36 AM). G from Gemini: build the list in the app tab (ESPN fetch), copy, paste in the chat, click send. Hova alone on 10 CBB games (fade spot 34-17).
  nightly_clear VOIDED the postponed Rose Bowl picks at 2:01 AM ("Void (no grade)"). Put back to Pending on slate 1/1. A postponed game will get hit again any night it crosses 2 AM.

- **1/2/2027 5:32 AM (Boss: "Yes"): SWEET SPOTS GO FIRST on Tommy's and Paulie's cards**, live from the 1/2 10 AM pull. `lcn.sp_sweet_spots(d)` runs at the end of `sp_split_guard` (so also inside `sp_card_lanes`): brings the pick back if a lane/split cut it, voids his other bet on that game, sets raw.sweet_spot, recipe, and a NEGATIVE recipe_rank (minus win %), so "order by recipe_rank nulls last" seats them first. 3-man rule and no totals still win over it; ML worse than -300 never qualifies.
  Tommy: NFL fav under 7 (25-11), CFB home fav under 4 (16-6), CBB fav 4-6.5 (29-18), NBA road dog with money 10-19 over tickets (18-11; 10-3 then 8-8).
  Paulie: NFL home fav ML with 80%+ tickets (13-4; 12-3 at -300 or better), CFB spread with money 0-9 over tickets (17-9), CBB dog 10-19.5 (37-18), NBA dog with 51-59% tickets (29-11).
  Records = every split this season through 1/1, including picks we cut. Grade them by raw.sweet_spot from 1/2 on.
- **1/2/2027 5:47 AM: THREE NEW BADGES (Boss), Nino's art.** `pgood` Good Paulie (NBA dog 51-59% tickets 29-11; NFL home fav ML 80%+ tickets, -300 or better, 12-3), `pbad` Bad Paulie FADE (NBA fav 60-69% tickets, fade 47-28; sits on Paulie's team), `tgood` Good Tommy (CFB home fav under 4, no neutral, 16-6; sleeps until next season). Boss said NO to adding Tommy's CBB 4-6.5 spot. Server: `lcn.sweet_marks(from)` via op `sweet_marks` counts every split incl. cut picks, graded at his own line, fade already flipped (do not flip again in the app). Art: art-source/sweetspots, docs/art/icon-{paulie-good,paulie-bad,tommy-good}.webp. They feed Big Tony like any badge while green the last 14 days. Final art (Boss let Hova pick, 5:51 AM): Good Paulie v1, Bad Paulie v1, Good Tommy v2. BADGE_KV badges2:20270102a.
- **1/2/2027 5:52 AM (Boss): TOMMY/PAULIE BADGES GET A SEAT FIRST in the 3-man rule.** "those badges bump one of you fuckers off because only three people can be on a game." `sp_sweet_spots` sets raw.badge_seat on Good Paulie, Good Tommy and Bad Paulie plays; `three_man_guard` seats those before Nino, G, Hova. So with all three of us on that side, HOVA is bumped (then G if another badge lands). Bad Paulie now FLIPS onto Paulie's own card (he takes the side we bet; raw.faded/orig_selection) instead of being cut.
  PULL STEP: after three_man_guard, if Hova (or G) was bumped and not tipped, fill the empty seat with the next pick, and if it was a lock, move the top High up so the card keeps 3/4/6/7. Live from the 1/2 10 AM pull.
- **1/2/2027 5:54 AM (Boss): a badge bumps WHOEVER'S COLDEST,** not always Hova. `three_man_guard`: when a badge_seat play is on the side, Nino/G/Hova are ordered by win % in that sport over the last 14 finished days (spread + ML, under 5 graded = .500, ties by pick order) and the coldest is out. Sides with no badge still go by pick order (Nino, G, Hova). Whoever gets bumped needs a replacement pick in the pull (Nino and G pick their own).
- **1/2/2027 5:57 AM (Boss: "Not just today, moving forward"): THE 10 AM PULL IS NOW THE 9 AM PULL, EVERY DAY.** Wherever these notes say "10 AM pull", read 9:00 AM CT. The morning run must schedule it with send_later at 9:00 AM America/Chicago (setting rules:crew_pull_9am_20270102). Snapshot names: sbd:<date>:0900, pull_track '0900'. 2 PM stays tracking only.
- 1/2 9 AM pull done 9:05 (Chrome was off, read SBD in the cloud browser: navigate, then snapshot the splits table ref at depth 2, row names carry every percent; `tools/sbd_rows_example.py` shows the compact rows). sbd:2027-01-02:0900, pull_track '0900' (268). Tommy 13, Paulie 20, Tony 15. First day of sweet spots + badge seats: Hova bumped off Hornets (Bulls up to lock, MTSU +4.5 added as -021).
