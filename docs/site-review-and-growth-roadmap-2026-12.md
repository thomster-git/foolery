# Project Atlas (`thomsfoolery.com`) — Comprehensive Site Review & 2027 Traffic Growth Master Plan

**Date:** December 26, 2026  
**Synthesized from:** 6-Agent Specialist Swarm Audit (UI/UX & Conversion, Technical SEO & AI Discovery, Interactive Tools Architecture, Editorial & Content Strategy, Wild-Card Indie-Web Vibe, and Roadmap & Distribution Critique)  
**Baseline Snapshot:** ~89 visits / 158 page views per week (~1.78 pages/visit), Google Search Console just activated Dec 13–20 (69 impr / 5 clicks; Desktop avg pos 15.6 vs. Mobile 28.62; Bing 14 vs. Google 10; `chatgpt.com` 1).

---

## Executive Diagnosis

You do **not** have a building problem—you have **12+ legitimately strong interactive tools and sharp essays sitting on Page 2–3 of Google** because:
1. **Ten silent technical/UX bugs** are actively suppressing mobile rankings, breaking light-mode readability on flagship tools, leaking paid essays into `/llm.txt`, and starving tools of homepage/schema/AI-search equity.
2. **Tools and essays live in two sealed-off worlds** (top entry tools omit essay & `/live/` links; homepage omits `#1` and `#4` entry tools and drops `{{recent_articles}}`).
3. **Distribution has been treated as "optional"** while low-ROI polish tasks occupied the top of the checklists—even though **5 massive seasonal traffic waves (Jan–Apr 2027)** line up directly over assets you have already built.

---

## 1. Fix-First: 10 Verified Bugs Actively Bleeding Traffic & UX

Knock these out first—every single one is verified against live files and has immediate ROI:

| # | Severity | Bug Found in Codebase | Exact Location | Fix |
| :-: | :---: | :--- | :--- | :--- |
| **1** | 🔴 Critical | **Mobile sticky header eats ~155–195px (~25% of mobile screens):** Dead hide selectors (`a[href="/themes/"]`, `/library/`, `/tags/` don't exist in `header.html`) leave all 10 nav items wrapping into 2–3 rows of 44px touch targets pinned over tools. Likely #1 driver of the 13-position mobile ranking gap. | `website/static/css/atlas.css` (L105–120, L2607–2612, L3357–3377), `website/templates/partials/header.html` (L13–27) | Trim nav to 5–6 core links (`Start`, `Articles`, `Tools`, `Live`, `Now`); make header non-sticky or single-row `overflow-x: auto` below `768px` (≤56px tall); remove dead selectors. |
| **2** | 🔴 Critical | **Dark-on-dark unreadable UI in default Scorebook Light Mode:** Legacy hardcoded `rgba(15,23,42,...)` dark backgrounds paired with dark light-mode `--text-main` (`#292621`) make `#matchup-scoreboard` on NFL, hardware card/13-song table/all 5 FAQs on Ocarina, and `#oot-display .note-name` (white-on-near-white) illegible. Also `color: #000` on terracotta `var(--accent-cyan)` (~3.1:1 contrast). | `ocarina.html` (L358, L390–495, L962), `nfl-trend-analyzer.html` (L253), `nfl-trend-analyzer.js` (L1042–1128, L1962–2015), `suggestions-cta.html` (L10) | Replace hardcoded dark slate backgrounds with `var(--bg-card)`/`var(--bg-main)` (or explicitly scope light text vars on intentionally dark hardware panels); switch CTA button text on `var(--accent-cyan)` to `#fff`; pull Chart.js colors from computed CSS tokens. |
| **3** | 🔴 Critical | **Pos-9 Page-1-ranking essay cuts off after 1 sentence:** `sensible-infrastructure-and-white-box-servers.md` (`access: paid`) has no `<!-- more -->` marker, so `page-builder.js` blurs the entire article after just the opening epigraph. | `content/articles/sensible-infrastructure-and-white-box-servers.md`, `website/core/page-builder.js` (L1155–1163) | Insert `<!-- more -->` after `## The $80,000 Quote` (L60)—or ungate completely as a top-of-funnel `/hire/` consulting magnet. |
| **4** | 🔴 Critical | **`/llm.txt` leaks all 3 paid essays verbatim while `llms.txt` lists 0 of 13 interactive tools:** `llm-builder.js` dumps full `object.body` without checking `access === "paid"` and omits individual tool URLs from `llms.txt`. | `website/core/llm-builder.js` (L50–78), `website/core/exporter.js` (L40–48) | Truncate `access === "paid"` bodies at `<!-- more -->`; add a rich `## Interactive Tools` section listing all 13 tools + capabilities; emit standard `/llms-full.txt` alongside `/llm.txt`. |
| **5** | 🟠 High | **Invalid `Offer` JSON-LD (`priceCurrency` missing) on 7 tools** (F1, NFL, Ocarina, NHL, OSRS, Umpire Sim, Tier List) triggers Rich Results errors. | Tool layouts + `scripts/seo-audit.cjs` (L218–227) | Add `"priceCurrency": "USD"` to all 7 `WebApplication` JSON-LD blocks and enforce it in `seo-audit.cjs`. |
| **6** | 🟠 High | **Zero `<lastmod>` on all 13 tools & static pages in `sitemap.xml`:** `sitemap-builder.js` passes `null`, sending zero freshness signals to Google/Bing. | `website/core/sitemap-builder.js` (L62–96) | Derive `<lastmod>` from layout/JS file `mtime` (or maintained `TOOL_META` dates). |
| **7** | 🟠 High | **F1 Share URL bug drops all edited points & simulated races:** `buildF1ShareUrl()` only serializes `round/tab/cat/rival`, throwing away custom scenarios. | `website/templates/layouts/f1-championship-calculator.html` (L1519–1548) | Serialize modified driver/constructor point & win deltas into URL **hash** (`#s=...`) so shared scenarios actually work without query-param SEO duplication. |
| **8** | 🟠 High | **Ocarina accuracy & cannibalization bugs:** `B4` and `C#5` have identical fingering arrays (L1792 vs L1794); Tuner Reference Table is an octave too low (`C4–F5`); `tools.html` advertises "Zelda & Ghibli" with 0 Ghibli songs; `/projects/ocarina-practice-tool` ranks Pos 1.75 while `/tools/ocarina/` has 0 GSC impressions. | `ocarina.html` (L46, L149–184, L1792–1794), `content/projects/ocarina-practice-tool.md`, `content/topics/music.md` | Fix `B4` (`[1,1,1,1,1,1,1,1,0,1]`) and `A4–F6` reference notes; re-angle `/projects/ocarina-practice-tool` as an engineering case study; upgrade `ocarina.html` H1 (`12-Hole Alto C Ocarina Tuner, Fingering Chart & Songbook`); point `/topics/music` & `llms.txt` to `/tools/ocarina/`. |
| **9** | 🟠 High | **Homepage omits `#1` & `#4` entry tools and drops `{{recent_articles}}`:** `page-builder.js` computes `recent_articles`/`projects`/`topics` for `homepage.html`, which never renders them; Popular Tools grid omits `ffx-tracker` & `umpire-simulator`; 125-line Changelog wall sits above the newsletter; `footer.html` duplicates `{{newsletter}}`. | `website/templates/layouts/homepage.html` (L56–226), `footer.html` (L10–44), `newsletter.html` | Put FFX, Umpire Sim, Ocarina, and NFL in Popular Tools; render Featured Essays; wrap older changelog versions (`v1.11`–`v1.7`) in `<details>`; unify "The Monday Dispatch" and suppress duplicate footer form when `{{newsletter}}` is present. |
| **10** | 🟡 Med | **Global `lemon.js` bloat + Deploy/IndexNow race + stray markup:** `base.html:100` loads `lemon.js` on every page; `.github/workflows/deploy.yml` runs `indexnow -- --live` on GH Pages while `_redirects`/`_headers` target Cloudflare Pages; `ffx-tracker.html` has ~22 literal `[ ]` strings, unrendered `#### Passwords`, and 2 orphaned `<li>` tags; `page-builder.js:1551` checks nonexistent topic `audhd`; `dragonwilds-tracker.html:78` has leftover ARG share text. | `base.html:100`, `.github/workflows/deploy.yml`, `ffx-tracker.html`, `page-builder.js:1551`, `dragonwilds-tracker.html:78` | Scope `lemon.js` only to checkout/gated pages (unlocks 512KB Club!); verify deploy target & add `--changed` delta mode to `ping-indexnow.js`; clean stray FFX/Dragonwilds markup and fix `audhd` filter check. |

---

## 2. UI/UX & Second-Click Retention Upgrades (1.78 → 2.5+ Pages/Visit)

### Quick UI & Mobile Fixes
* **Responsive H1s & Tool Controls:** Clamp `3rem` H1s on `ffx-tracker.html` (L208) and `nfl-trend-analyzer.html` (L27) using `clamp(1.75rem, 5vw, 2.6rem)`; stack `#matchup-scoreboard` (`nfl-trend-analyzer.js:1969`) on `<=680px`; make `.oc-tab-bar` (`ocarina.html:60`) horizontally scrollable on mobile; hide redundant `.venn-workspace` at `<=860px` on `start.html`; bump `.f1-num-input` touch height to `40px` on mobile; swap `overflow-x: hidden` for `overflow-x: clip` on `homepage.html`.
* **Mobile Graph & Off-Air Stream Facades:** On mobile (`<=768px`), replace the 240px scroll-trapping homepage graph canvas with a lightweight "Tap to explore Knowledge Graph" preview card; on `live.html`, defer heavy Twitch embeds behind a clean poster when off-air.
* **Clean `/library/` & `.photo-slot`s:** Mark thin `/library/*` stubs `noindex, follow` (or 301 `/library/software/discord` → `/articles/discord-vs-corporate-comms`); remove or hide raw `[Photo slot: ...]` placeholders on live pages.

### Fixing the "1-Page Tool Bounce" Loop
* **Shared Tool Bridge Footer (`partials/tool-bridge-footer.html`):** Replace bespoke bottom strips across all tools with one Scorebook-native component containing:
  1. **Left (`More Tools`):** 3–4 same-domain tools (fixing `ocarina.html` currently linking to unrelated F1/OSRS/Dragonwilds!).
  2. **Right (`From the Notebook`):** 2 hand-matched essays (e.g., Ocarina → Mixxx Python essay; Sports → Discord live-feeds essay + Manifesto; Gaming trackers → ADHD feedback-loops essay + Manifesto).
  3. **Inline Monday Dispatch form:** Replace outbound `buttondown.com` text links with a compact 1-line inline subscribe form.
* **Entry-Page Specific Hooks:**
  * **FFX Tracker:** Slim top companion banner under progress bar (*"Verifying this 100% run live on weekday streams → [/live/]"*) + sync `live.html` Workbench list to put FFX first.
  * **Ocarina:** Link *"play on stream"* (`L398`) and OBS overlay bar directly to `/live/` & `/tools/stream-schedule/`.
  * **Umpire Simulator:** Add a **"Next Up"** link inside `#scorecard-share-modal` (peak engagement moment!) pointing to MLB Trend Analyzer & `/live/`.
  * **NFL / F1:** Move `#playoff-picture-card` *above* the trend chart during Dec–Jan; add an inline pivot next to F1's offseason badge pointing winter visitors to NFL/NHL analyzers.

---

## 3. Interactive Tools Roadmap (Viral Upgrades & Net-New Micro-Tools)

### A. Highest-Leverage Upgrades to Current Top 5 Tools
1. **3D MLB Umpire Simulator (`/tools/umpire-simulator/`) — *Biggest Viral Weapon*:**
   * **"Daily Plate" 10-Pitch Wordle-Style Challenge (`?mode=daily`):** Reuse the existing `mulberry32` PRNG (already at line 1992!) seeded by `YYYY-MM-DD` (ET) so everyone calls the exact same 10 pitches, with `localStorage` daily streak + **1-click spoiler-free emoji scorecard** (`⚾ Daily Plate #142 — 8/10 · 🟩🟩🟥🟩🟩 🟩🟥🟩🟩🟩`) alongside the existing 1100×580 PNG modal.
   * **"Challenge a Friend" Seeded Inning (`?seed=7F3A9C`)** + `↺ Replay Pitch (50%)` slow-mo + add **Vladimir Guerrero Jr. (TOR)** to `BATTER_PROFILES` (currently 0 Blue Jays!).
2. **FFX 100% Tracker (`/tools/ffx-tracker/`) — *#1 Entry Page*:**
   * **Sticky Filter & Chapter Jump Bar:** Port `dragonwilds-tracker`'s jump pills + `"Hide Completed"` + **`🔴 Missables & Blockades Only`** filter (`data-missable="permanent|blockade"`).
   * **Spoiler Shield (`🛡️ First-Time Mode`):** Blurs late-game boss names past the user's highest checked chapter.
   * **Base64 Bitmask Save Code (`#s=...`) + Copy Run Snapshot** for PC/phone/Steam Deck transfers + **0–10 Monster Arena Steppers** (`- 4/10 +`, highlighting `1/10` Area unlock and `10/10` Nemesis).
3. **Ocarina Practice Suite (`/tools/ocarina/`) — *#2 Tool*:**
   * **Shareable Custom-Tab URLs (`?tab=songs&t=...&n=...`):** Turns every user-shared tab on `r/ocarina` / Discord into an organic backlink.
   * **Ship `littleroot` + 2 Ghibli tabs** (*Always With Me*, *Path of the Wind*) + Songbook audio preview with BPM slider (60–140 BPM).
   * **1-Click Printable Finger Chart & Song Sheet (`@media print`)** to capture *"12 hole ocarina fingering chart printable pdf"*.
   * Replace `alert("🎉 Song Complete!")` with an inline **Practice Accuracy Card** (avg cents offset + copyable badge).
4. **F1 Championship Calculator (`/tools/f1-championship-calculator/`) — *#1 GSC Driver*:**
   * Fix Share URL hash state (`#s=...`), ship a **2026 Final / 2027 Season Switcher** (11 teams, 24 races, 10 Sprints) before Feb 2027 launches, pre-render a crawlable static standings/calendar table, add **1200×630 "Title Clinch Card" PNG Export**, 1-click drama presets (`Leader DNF`, `Undo Last Round`), and optional client-side **Jolpica-F1 API** live sync.
5. **NFL Playoff Picture & Trend Analyzer (`/tools/nfl-trend-analyzer/`) — *Live Peak Right Now*:**
   * Add **1200×630 Shareable Matchup Prediction Card PNG + Deep Link (`?m1=...&m2=...`)**, interactive **"This Week What-If"** toggles over the Dinic max-flow solver, and 3 one-click storyline presets above the 32-team chart (`🔥 Hottest Last 5`, `🍀 Luckiest Overperformers`, `⚔️ Top Collision`).

### B. Top 5 Net-New Micro-Tools (Build *After* Existing Tools Get Distributed)
| Rank | Micro-Tool & Route | Search | Share | Effort | Why It Fits |
| :-: | :--- | :---: | :---: | :---: | :--- |
| **1** | **Watch-Party & Stream Bingo Generator** (`/tools/bingo-generator/`) | 5/5 | 5/5 | 1–2d | From `website/notes.md`. One `#pool=` host URL deals unique 5×5 cards to Twitch chat/Discord + presets (Blue Jays, F1, NFL, Retro RPG, Homelab Outage). |
| **2** | **Homelab UPS Runtime, Wattage & Rack Power Calculator** (`/tools/homelab-power-calculator/`) | 5/5 | 4/5 | 2d | Proxmox/N100/NAS/PoE+ presets, Peukert UPS runtime curve, annual kWh cost, shareable Rack Spec PNG for `r/homelab` → funnels directly to `/hire/` ($125 review). |
| **3** | **"Are the Blue Jays in the Postseason?" Live Magic-Number Card** (`/tools/blue-jays-playoffs/` or revived `/tools/blue-jays/`) | 4/5 *(30× w/ team switch)* | 5/5 | 1–1.5d | From `website/notes.md` (`blue-jays.html` already exists!). Giant YES/NO/Magic Number hero + 1200×630 PNG card + OBS widget + quiet 30-team selector. |
| **4** | **Laser Engraving Job Pricing & Margin Calculator** (`/tools/laser-pricing-calculator/`) | 4.5/5 | 3.5/5 | 1d | EtchCentric DNA: blank cost, waste %, machine hourly rate, Etsy/Shopify fees, batch tiers, slate/tumbler presets for `r/lasercutting` & LightBurn users. |
| **5** | **F1 / Formula E / MLB Live Season Progress & Countdown Hub** (`/tools/season-progress/`) | 4/5 | 4/5 | 2–3d | From `website/notes.md`. Season-completion bars, local-TZ next race/pitch countdowns (reusing `stream-schedule` TZ math), `.ics` export, shareable PNG. |

### C. Portfolio Hygiene & High-Intent SEO Sub-Pages
* **Clean up `tools.html`:** Promote the actual Top 5 traffic engines into a top **Flagship Tools** grid; replace manual `Out of Season` HTML badges with an automatic date check; move `/tools/stream-schedule/` into `/live/`; cross-link the two MLB analyzers with a top Regular Season / Postseason pill; remove `Beta` from `tier-list` and `nhl-trend-analyzer`; move `gta-v-tracker`, `dragonwilds-tracker`, and `osrs-bank-skilling` out of "Under Construction" into passive/autopilot sections.
* **High-Intent SEO Sub-Pages (Zero Spam, Shared LocalStorage/Code):**
  * Upgrade `#hash` redirects in `_redirects` into crawlable static intent pages: `/tools/ocarina/fingering-chart/`, `/tools/ocarina/oot-songs/`, `/tools/ocarina/tuner/`.
  * Add `/tools/ffx-tracker/missables/` (Permanent Missables, Al Bhed Primers XIX–XXII & Pre-Dark-Aeon lockouts) and `/tools/ffx-tracker/monster-arena/` (0–10 capture counter).
  * Build `/start/homelab/` unifying the 4 infra essays + `/uses/` + `/wishlist/` BOM into a `/hire/` hub.

---

## 4. Editorial & Content Playbook

### A. Top 4 of 14 Unpublished Drafts to Polish & Publish First
*(Drop the `"My Story with..."` memoir titles for concrete, searchable hooks; fix stale `stage: "full"`, `topics: [audhd]`, and unresolved `.photo-slot`s.)*

1. **`my-story-with-the-msp-trap-and-broken-infrastructure.md`** → *"The Retainer Trap: What I Found When I Opened an MSP-Managed Server Closet With a Label Maker"*
   * Already has **2 real CFI server-closet photos embedded**; add a bookmarkable **"5-Point MSP Independence Audit"** table. Huge HN / `r/sysadmin` / `r/smallbusiness` catnip and free top-of-funnel for paywalled Akira & White-Box essays.
2. **`my-story-with-videogames-and-adhd.md`** → *"Feedback Loop Clarity: Why an ADHD Brain Can Route a 200-Hour Game Checklist (and Stall in a 30-Minute Meeting)"*
   * Already references 600ms OSRS ticks, ocarina pitch lock, strike-zone corners, and FFX/GTA V/Dragonwilds trackers. Add a **"Fuzzy Work vs. Game Loop"** table. Best essay to link *from* every game tracker footer.
3. **`my-story-with-cfi.md`** → *"Sixty Endpoints at the End of the Highway: Running IT (and Fuel Bay PCBs) at a Remote Newfoundland Mine"*
   * Already has **3 extraordinary field hardware photos embedded** (Computrol FLEET-2XX PCB, nameplate, Emerson DC rectifier/batteries). Pure HN physical-world IT gold.
4. **`audhd-and-systems-thinking.md`** → *"The 100 Mbps Switch on a Gigabit Line: AuDHD, Systems Friction, and the Myth of the 'Superpower'"*
   * Already has `cfi-core-patch-rack-tangle.jpg` embedded and zero photo-slot blockers. Unites Jonathan's neurodiversity readers and his HN/sysadmin readers.

*(Keep the other 10 drafts parked/back-burner or harvest into short Field Notes—don't treat them as obligations. Fold `home-lab-and-proxmox` into the future `i9-13900K` ZFS rebuild.)*

### B. Top 6 Net-New Essays & Field Notes (All Bridge Directly Into Live Tools)
1. ***"400 Milliseconds to Call a Slider: Building a 3D Statcast Umpire Simulator in Plain HTML5 Canvas"*** (HN / `r/baseball` / `r/gamedev` → `/tools/umpire-simulator/`)
2. ***"Solving NFL Playoff Eliminations in the Browser With Dinic's Max-Flow Algorithm (No Backend Needed)"*** (HN / Lobste.rs / `r/nfl` → `/tools/nfl-trend-analyzer/` — *timely right now!*)
3. **Living Field Note: *"Playing Through My Own Final Fantasy X 100% Guide Live — Every Bug & Missed Chest I've Caught So Far"*** (`r/finalfantasyx` / Twitch → `/tools/ffx-tracker/` ↔ `/live/`)
4. ***"Why FFT Fails on Wind Instruments: Building an On-Device Web Audio Pitch Tuner for a 12-Hole Ocarina"*** (HN / `r/ocarina` / `r/webaudio` → `/tools/ocarina/`)
5. ***"Evicting the ISP Router: Putting an N150 OPNsense Firewall and VLANs in Front of My $50 Homelab"*** (`r/homelab` / `r/selfhosted` / Canadian ISP subs — sequel to `eighteen-containers`)
6. ***"Zero Accounts, Zero Friction: Why I Build Local-First Browser Tools for an AuDHD Brain"*** (HN / `r/AutisticWithADHD` / `r/selfhosted` → `/tools/` + `/articles/manifesto`)

### C. Structural Essay ↔ Tool & Newsletter Upgrades
* Add `related_tools:` frontmatter support in `page-builder.js` so essays render a quiet **"Companion Tool / Try It Live"** card in `article.html`.
* Switch `article.html` Prev/Next from chronological (topic whiplash) to **same-topic / `related:` traversal**; swap Facebook share button for **Bluesky** and **Reddit / HN** (zero-UTM).
* **Drip-publish 1 essay/week** instead of 4-essay release dumps; run a **"Two-Door" Monday Dispatch** (`1 Essay · 1 Tool/Stream Note · 1 From the Archive`) and set up a 1-time Buttondown **Welcome Email** (*"Start Here — 3 Essays & 3 Tools"*).
* **Stop indexing UTM links:** Use hash tags (`#src=email-v1-13`) in Buttondown or turn off search indexing on Buttondown's web archive.

---

## 5. Obscure, Cult-Classic & "Only on Thoms Foolery" Ideas

These are the weird, zero-backend, unforgettable details that make strangers paste your URL into Discord and Hacker News saying *"stop everything and click around this guy's website"*:

### A. Cult Features & Easter Eggs
1. **The Acoustic Ocarina Locksmith ("Play Song of Storms to Make the Site Rain"):** Match Zelda melodies played via C-buttons *or* a real ocarina/whistling into the mic on `/tools/ocarina/`, persisting `localStorage.atlas_ocarina_spell` across the whole site:
   * **Song of Storms (`A–D–F`, `A–D–F`)** → Slanted Atlantic rain `<canvas>` + synthesized 0 KB Web Audio pink-noise rain + cool "Carbonear Drizzle" tint.
   * **Sun's Song** → Animated sunrise/sunset flip between Scorebook Light and Riven Slate Dark.
   * **Zelda's Lullaby** → Reveals a hidden **"Soul Door"** link in the nav/graph straight into the currently unlinked `/labyrinth3d/` WebGL Mind Labyrinth!
   * *Dream Show HN headline:* *"Show HN: Zero-library Web Audio ocarina tuner — play Song of Storms into your mic to make the site rain."*
2. **The Calendar of Contrarian Rituals & Newfoundland `:30` Solar Engine:** Extend `homepage.html`'s Oct 31 / Dec 25 engine into:
   * **Spring Forward Protest Day (2nd Sun of March):** Site refuses to spring forward, displays true Carbonear Local Solar Time (`47.74°N, 53.23°W`), and links to *The Great Clock Mistake*.
   * **Winter Solstice Lantern Mode (Dec 21):** Pure JS NOAA solar elevation shifts header warmth over Carbonear's ~8h 19m daylight with a live countdown.
   * **MLB Opening Day "Scorebook Edition":** Faint pencil-ruled baseball scorebook margin lines + clickable 1-inning scorebook diamond in the footer.
   * **Always-on Footer Chip:** `Carbonear, NL · UTC-03:30` with a deadpan `±30m` tooltip explaining Newfoundland's half-hour timezone.
3. **The "4:43 AM Mine Triage" Hidden Sysadmin Console (`ssh atlas`):** Clicking a 6px blinking green rack LED in the footer (or typing `ssh`) opens a dry Burin Peninsula Proxmox terminal wired to `graph.json` (`ping mine-proxmox-01`, `uptime`, `find <query>`, `cat /etc/shit-list`, `sudo rm -rf /dst`, `warp labyrinth3d`). Pair with a 25-line Levenshtein "Nearest Graph Node" resolver on `/404.html`.
4. **EtchCentric Physical "Slate Key" Provenance Cards (`/specimen/#EC-042`) & Open Laser SOP Matrix (`/tools/laser-matrix/`):** Etch a micro-QR on physical coasters/signs linking to its Material Calibration Card (power/speed/passes/photo) that unlocks a persistent **"Riven Slate Owner"** copper accent theme. Publish your diode/fiber calibration SOP table publicly as an evergreen `r/lasercutting` link magnet.
5. **"The Atlas Trail" — Daily 6-Degrees Knowledge Graph Puzzle (`/graph/#trail`):** Deterministic daily BFS shortest-path challenge on `graph.json` (e.g., *Connect `12-Hole Alto C Ocarina` → `Akira Ransomware Attack` in Par 3 hops*) with a copyable Scorebook result card.
6. **Revive `/shit-list/` as an Engineering Anti-Stack Ledger:** `page-builder.js` already builds individual red-bordered `SHIT LIST` items—add a public index with Mechanical-Engineer **"Failure Mode Scorecards"** (`Blizzard Survival: Fail`) and an auto-summed **"Cost & Friction Avoided" Tally** (starting at $80,000!).
7. **Interactive `/uses/` Blueprint Callouts + Third Theme Mode (`Scorebook Quiet`):** Add clickable drafting pins over the future desk photo (SM57 plays a dry 2-sec ocarina clip; BlueDriver shows `P0420: Excessive Frontend Framework Bloat`) + a low-sensory **Quiet** theme (no animations, softer glare, wider line-height) + a zero-dep **Build Weight Stamp** (`Built in 138ms · 0 npm deps · 19 KB HTML`) and DevTools console clue.

### B. Unconventional Small-Web & Indie-Web Discovery Channels (Zero Ad Spend)
* **Small-Web Search & Directories (Submit in 15 min):** **Kagi Small Web** (`github.com/kagisearch/smallweb` PR with `/rss.xml`), **Marginalia Search**, **nownownow.com** (`/now/`), **uses.tech** (`/uses/`), **ooh.directory**, **indieblog.page**, **blogroll.org**.
* **Lightweight-Web Trophy Clubs:** Drop global `lemon.js` from non-checkout pages in `base.html`, then submit to **512kb.club**, **1mb.club**, and **darktheme.club** (instant high-curiosity engineering backlinks).
* **Complete the Slash-Pages Ecosystem:** Add `/colophon/`, `/humans.txt`, `/ai/`, and `/blogroll/` + `/blogroll.opml` (and send a 2-sentence note to 10–15 indie bloggers you add—organic reciprocal links!).
* **RSS-First Cult Packaging:** Add a Scorebook-styled `rss.xsl` stylesheet to `/rss.xml`, emit `/feed.json` (JSON Feed 1.1), and drop an occasional unindexed `[RSS Club]` secret post.

### C. 3 Zero-Backend "Stream-to-Site" Cult Rituals (`twitch.tv/thomsfooiery` ↔ `/live/`)
1. **The FFX 26-Primer Al Bhed Decoder Ring + Live Witness Stamps:** Put a hidden Al Bhed cipher message on `/live/`; every time you grab a Primer live on stream and update a tiny `data/ffx-stream-log.json`, that letter unlocks site-wide! Stamp verified checkboxes in `/tools/ffx-tracker/` with `✓ Verified Live · Witnessed by: @chatter1, @chatter2`.
2. **Morning Review Opening Ocarina Bell + Live Workbench JSON + 11:25 AM Deploy Ceremony:** Open streams with a 4-second live intonation check on `/tools/ocarina/?popout=oot`, display a 10-line `data/live-workbench.json` card on `/live/` (including a running `thomsfooiery` typo counter!), and ship a live commit/deploy in the last 5 minutes of stream.
3. **"Chat Calls the Zone" Seeded Umpire & Graph Races:** Pin `/tools/umpire-simulator/?seed=MR-2026-12-27` in Twitch chat so you and chat call the exact same 10 pitches together and paste one-line emoji scorecards into chat.

---

## 6. Burnout-Proof Execution Plan: Jan–Apr 2027 Seasonal Traffic Calendar

### What to Freeze (Zero Guilt)
* **Hold `r/formula1` post on the *2026* F1 calculator right now:** The 2026 season just ended—save your clean `r/formula1` shot for the **2027 F1 upgrade** in February!
* **Freeze monetization machinery** (`11-Monetization-Strategy.md`, PWYW PDFs, Starter Kit, `$3–$5/mo` Garden Token, Cal.com, EthicalAds) until real traffic gates hit:
  * *Now (~90/wk):* Leave `/hire/` & existing CTAs alone—1 inbound micro-build ($500–$1,500) beats years of $3 tokens.
  * *Gate 1 (500+ visits/wk or 100+/wk on one tool):* Ship 1 PWYW PDF for the winning tool.
  * *Gate 2 (1,500–2,500+ visits/wk):* Activate `/sponsors/`, affiliates, and EthicalAds.
* **Keep hobbies separate from growth pressure:** FFX playthrough verification and `littleroot` transcription are awesome high-enjoyment hobbies—keep enjoying them without pretending they replace distribution! Move the 33-photo shot list out of `V2_CHECKLIST.md` into a parked `docs/photo-ideas.md`.

### The 5 Seasonal Waves Already Sitting on Your Existing Site (Jan–Apr 2027)
| Wave & Window | Existing Asset | 30-Min Prep | Where to Drop (Zero UTMs, Chart/Scorecard First!) |
| :--- | :--- | :--- | :--- |
| **1. NFL Playoff Crunch**<br>Dec 31 – Jan 18 (Wk 17–18, Wild Card) | `/tools/nfl-trend-analyzer/` | Update title to `2026–27 NFL Playoff Picture`, fix light-mode scoreboard contrast, move Playoff Picture above chart, grab 1 spicy "Paper Tiger" chart screenshot. | `r/nfl` or 1–2 bubble team subs (**Dec 29–30** & **Jan 12–13**) + Bluesky/X. |
| **2. 2027 F1 Launches & Bahrain Opener**<br>Feb 8 – Mar 14 (Milan Launch Feb 18, Testing Feb 24–27) | `/tools/f1-championship-calculator/` | Upgrade to **2027 grid** (11 teams, 24 races, 10 Sprints), fix hash share URLs, remove `Out of Season`, request GSC indexing by **Feb 7**. | `r/formula1` / `r/F1Technical` (**Feb 24–27** or **Mar 11**). |
| **3. Spring Forward DST Outrage**<br>Mar 12–16 (Spring Forward Sun **Mar 14**) | `/articles/the-case-for-permanent-standard-time` | By **Mar 1**: add `"daylight savings"` phrasing, 4–5 US cities to table, 4-Q `FAQPage` JSON-LD, export Winter Solstice SVG chart PNG. | **Hacker News** + `r/canada` / `r/newfoundland` + Bluesky (**Mar 12–14**). *Highest ROI/min of the quarter.* |
| **4. MLB Opening Day & ABS Challenge Buzz**<br>Mar 23–25 (Earliest Opening Day in MLB history!) | `/tools/umpire-simulator/` + `/tools/baseball-trend-analyzer/` | By **Mar 18**: ship **Daily Plate** 10-pitch challenge + 1-click emoji scorecard + Vlad Jr.; add 2027 season to Baseball Analyzer. | `r/baseball`, `r/Torontobluejays`, `r/InternetIsBeautiful`, **Show HN** (**Mar 23–25**). |
| **5. NHL Playoff Push & Round 1**<br>Apr 11–17 | `/tools/nhl-trend-analyzer/` | By **Apr 5**: drop `Beta` badge, add `2026–27` to title, pull a **"PDO / Puck-Luck Regression Watch"** chart. | `r/hockey` (**Apr 11–16**). |

### The Sustainable AuDHD-Proof Weekly Rhythm (15–30 min/week)
* **"1 Artifact, 2 Drops" (any day energy shows up — skip quiet weeks with zero guilt):** Lead with 1 concrete screenshot/chart/scorecard + 3 plainspoken observations (never *"check out my site"*, never UTMs). Post in **1 discovery community** (matching subreddit or HN/Lobste.rs) + **1 warm channel** (Bluesky/X or 1 Discord).
* **Monthly 5-Min GSC Check (1st of month only):** Check `Queries.csv` strictly for **Positions 8–25** and make one small title/H1/FAQ tweak to nudge striking-distance pages onto Page 1.

---

### Immediate Next Session Checklist (First 60 Minutes Next Week)
1. **Batch-fix the top code bugs** (Agent-friendly, ~20 min): Mobile sticky header (`atlas.css` + `header.html`), light-mode dark-on-dark fixes (`ocarina.html`, `nfl-trend-analyzer.html`/`.js`, `suggestions-cta.html`), `<!-- more -->` on `white-box-servers.md`, `llm-builder.js` (redact paid bodies + add all 13 tools to `llms.txt`), `"priceCurrency": "USD"` on 7 tools, `<lastmod>` in `sitemap-builder.js`, and F1 hash share URLs.
2. **5-min Cloudflare Dashboard check:** Confirm `www.thomsfoolery.com/*` → `301 https://thomsfoolery.com/$1` rule.
3. **15-min NFL Wave #1 drop (Dec 29–30):** Screenshot 1 surprising Week 17 chart + drop into `r/nfl` or a playoff-bubble sub before Thursday's Dec 31 kickoff.
4. **10-min Indie-Web batch submit:** Submit `/rss.xml`, `/now/`, and `/uses/` to **Kagi Small Web**, **nownownow.com**, **uses.tech**, **ooh.directory**, and **Marginalia**.

---

## 7. Post-Fix QA Verification Scorecard & Newly Discovered Wave-2 Gaps (Dec 26 Pass)

### Verified Fixes (Wave-1 Surgical Pass — `npm test` Green, 0 Errors)
- **PASS:** `sensible-infrastructure-and-white-box-servers.html` exposes full `## The $80,000 Quote` teaser before `.paywall-wrapper`.
- **PASS:** `llm.txt` & `llms-full.txt` strip all 3 paid essays cleanly at `<!-- more -->`; `llms.txt` lists all 13 live interactive tools + `/llms-full.txt` + `<link rel="alternate">` in `base.html`.
- **PASS:** All **8** tools (including newly caught `stream-schedule.html`) include `"priceCurrency": "USD"` in JSON-LD `Offer`, enforced permanently in `scripts/seo-audit.cjs` (349 JSON-LD blocks pass).
- **PASS:** Mobile header is non-sticky below `768px` with single-row scrollable nav rail and dead selectors removed; homepage includes `ffx-tracker` & `umpire-simulator`, renders `Recent Writing & Essays`, collapses `v1.11`–`v1.7` changelog, and deduplicates the footer Monday Dispatch form without hiding it on tool pages.
- **PASS:** `suggestions-cta` (`#fff` on terracotta), NFL Trend Analyzer Light Mode `#matchup-scoreboard` + responsive mobile stack + CSS-token Chart.js, Ocarina `B4` fingering + `C5–F6` reference table + `/live/` link + de-cannibalized `/projects/ocarina-practice-tool`, F1 `#s=...` custom hash sharing, lazy `lemon.js` loader on generated pages, and FFX/Dragonwilds checklist markup cleanup.

### Wave-2 Gaps Caught by Adversarial QA Swarm (Next Quick-Fix Queue)
1. **[CRITICAL — Data/Paywall Leak] Public JSON exports leak paid bodies, drafts, local paths & broken `Date -> {}`:**
   - `website/core/exporter.js:35-38` is missing `continue;` after writing `.xml`, accidentally outputting `rss.json` & `sitemap.json`.
   - `website/dist/search.json`, `content.json`, `database.json`, and `rss.json` all expose full post-`<!-- more -->` bodies of the 3 paid essays, `/home/keel/...` filesystem paths, draft items, and `Date` serialized as `{}` (`exporter.js:104-135`).
2. **[HIGH — Sitemap]** 8 content URLs (`/library/software/discord`, 2 themes, 5 topics) still lack `<lastmod>` in `sitemap.xml` (`website/core/sitemap-builder.js:165` needs `fs.statSync(page.path).mtime` fallback).
3. **[HIGH — Functional Bugs]**
   - `dragonwilds-tracker.html` (`L1590`): `onclick="switchTab('server')"` throws `ReferenceError` (private inside IIFE).
   - `resume.html` (`L1553–1658`): Autobiography modal embeds Lemon Squeezy checkout, but `validateToken()` ignores Lemon Squeezy license keys / `atlas_ls_license`.
   - `atlas.js` (`L1671–1675`): Gated articles opened inside the Node Context Drawer cannot run inline `checkArticlePasscode()` or clear inline blur styles.
   - `f1-championship-calculator.html` (`L1951–1955`): Double-clicking `#btn-share-link` within 2s permanently locks the label to `'✓ Link Copied'`.
   - `scripts/ci/smoke-tools.js:31`: Still checks legacy `noindex` `/tools/ffx-100-tracker/` instead of `/tools/ffx-tracker/`.
4. **[HIGH — Remaining Light Mode & Standalone Drift]**
   - **Ocarina residual:** Custom Tab Editor JS sets `color: white` on `#save-song-id`/`#save-song-title` over cream; `.oot-zoom-bar` (`rgba(0,0,0,0.4)`) + 10 `#000` buttons on `var(--accent-cyan)`.
   - **Other legacy tools in Light Mode:** Dark-on-dark or white-on-cream gaps remain in `gta-v-tracker` (hero + sticky bar + inline code), `postseason-baseball-analyzer` (white-on-cream KPI cards + dark ECharts tooltips), `tier-list` (`#presets-menu` & `#stash-dropzone`), `osrs-bank-skilling` (`#overnightBanner` + `#bankrollInput`), `dragonwilds-tracker` (active step + 17 shard cells + 25 `a11y-audit.js` failures), and `nhl`/`baseball` Chart.js dark gridlines & loading overlays.
   - **Standalone static pages (`website/static/store/index.html`, `contact/index.html`):** Still serve `?v=1.12.0`, extra `Home` nav link, hardcoded `lemon.js` on `/contact/`, 5 missing `for="..."` labels on `/store/`, and undefined CSS vars in `store.js`.
   - **Cache-buster & theme observer:** Bump `nfl-trend-analyzer.html` script `?v=1.11.0` → `?v=1.12.2` and re-render Chart.js on `data-theme` toggle.
