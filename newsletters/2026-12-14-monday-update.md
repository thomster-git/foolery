# Thoms Foolery Monday Dispatch — Release v1.11.0

**Subject:** Patch Notes: v1.11.0 (New Essay: "Good for You. Anyway...", Mathematical NFL Playoff Picture Solver, Streamlined F1 Championship Calculator, Out-of-Season Tools Shelf & Automated IndexNow/CI SEO Pipeline)  
**Description:** Publication of a new essay (Good for You. Anyway... — When Online Advocacy Crops Out the Safety Net), launch of an official-tiebreaker & max-flow AFC/NFC Playoff Picture inside the NFL Trend Analyzer, a streamlined Scorebook & Riven Slate redesign of the F1 Championship Calculator, a new Out of Season tier on /tools/, and automated IndexNow search indexing, Bing verification, and CI/deploy pipeline upgrades.  
**Date:** Monday, December 14, 2026  
**From:** Jonathan Thoms (thomsfoolery.com)

---

Hey everyone,

Happy Monday! Today marks **Release v1.11.0**—wrapping up everything written, built, redesigned, and hardened across the garden since `v1.10.0` on December 7.

On the writing side, we published a new essay—***Good for You. Anyway... — When Online Advocacy Crops Out the Safety Net***—extending the conversation from *The Quiet Cost of "Low Support Needs"* to examine how short-form internet advice stays zoomed in on the method while cropping out the early diagnosis, time, and financial scaffolding doing the heavy lifting. On the tools side, the **NFL Trend Analyzer** gained a full mathematical **AFC & NFC Playoff Picture** powered by official NFL tiebreakers and a schedule-aware maximum-flow solver, the **F1 Championship Calculator** received a ground-up Scorebook & Riven Slate redesign with inline editing and accessible tabs, and `/tools/` gained a dedicated **Out of Season** shelf so active winter sports stay front and center. Under the hood, we wired **IndexNow** automation, **Bing Webmaster Tools** verification, an automated **CI SEO audit gate**, and a cleaner two-stage GitHub Pages deploy workflow.

Here is the complete breakdown of everything that has landed in **v1.11.0** since `v1.10.0`.

---

## 1. New Published Essay: *Good for You. Anyway... — When Online Advocacy Crops Out the Safety Net* (`/articles/good-for-you-anyway.html`)

Continuing directly from *The Quiet Cost of "Low Support Needs"* and wired into both the **Culture & Media** and **Health & Fitness** hubs, this essay examines what happens when standalone 60-second advice clips quietly strip away the foundation underneath a creator's story:

* **What Stays Off-Camera:** Opens with Kaelynn Partlow's Mother's Day Short (embedded via privacy-friendly `youtube-nocookie.com`)—holding up a 46-page 2007 clinical evaluation alongside a paid-off car and a book deal, while describing the actual engine behind that arc: a fiercely attentive parent sitting beside her through frustration and executing four distinct educational pivots (public school → homeschooling → unschooling → Project Hope, a specialized nonprofit autism program in South Carolina).
* **A Blueprint vs. a Lottery Ticket:** Contrasts early 2007 intervention, parental schedule flexibility, and the financial cushion for four educational rerolls against the reality for working families and late-diagnosed adults trying to build their own scaffolding at thirty while holding down full-time jobs—*"standing in the surf and taking the waves head-on until you figured out how not to drown."*
* **The Structural Flaw in Online Advice:** Zooms out past autism advocacy to parenting blogs, productivity channels, and fitness feeds, where short-form algorithms keep the camera tight on the method while cropping out the resources—flattening systemic reality until lottery tickets get marketed as blueprints, and reframing viewer pushback as fatigue rather than bitterness.
* **Good for You. Anyway...:** Closes without resentment—genuinely celebrating when a kid gets the early diagnosis, advocacy, and safety net every child deserves (*"Give it a giant thumbs-up. Mean it"*), and then getting back to figuring out what actually works over here with tight budgets, missed diagnoses, and real-world trade-offs.

👉 **Read the full essay:** [thomsfoolery.com/articles/good-for-you-anyway.html](https://thomsfoolery.com/articles/good-for-you-anyway.html)

---

## 2. NFL Trend Analyzer: Mathematical AFC & NFC Playoff Picture (`/tools/nfl-trend-analyzer/`)

Alongside its 25-metric trajectory chart and 4-pillar Head-to-Head Matchup & Score Predictor, the **NFL Trend Analyzer** now includes a live, mathematically exact **AFC & NFC Playoff Picture** across all 32 franchises:

* **Official 14-Team Seeding & Full NFL Tiebreakers:** Seeds all 16 AFC and 16 NFC teams across the official 14-team postseason format (4 division winners `#1`–`#4` plus 3 wild-card qualifiers `#5`–`#7` per conference) implementing NFL division and wild-card tiebreaking procedures—including head-to-head results (distinguishing true 3+-club wild-card **H2H sweeps** from non-sweep fallbacks), division and conference win percentage, common games (minimum 4), Strength of Victory (SOV), Strength of Schedule (SOS), conference net points, total net points, and total points scored.
* **Schedule-Aware Max-Flow Clinch & Elimination Engine:** Runs a **Dinic maximum-flow solver** over remaining intra-conference matchups across the 17-game calendar to evaluate zero-sum collisions between chasing teams, weak-division lifelines, and locked tiebreakers—placing every club into four exact mathematical tiers:
  * **Clinched a Playoff Spot** (with distinct `#1 SEED & BYE`, `CLINCHED DIV`, and `CLINCHED BERTH` tags)
  * **In the Hunt** (unclinched clubs holding seeds `#1`–`#7`, tracking `DIV LEADER`, `WILD CARD`, and `CONTROLS DESTINY`)
  * **On the Bubble** (mathematically alive `#8`–`#16` chasers with games-behind cutline math)
  * **Eliminated** (no remaining valid schedule outcome yields a division title or wild-card berth, displaying max possible record)
* **Interactive Views, One-Click Sharing & Automated Verification:** Includes a `localStorage`-saved conference view toggle (AFC & NFC side-by-side or single-conference), summary tier count pills, responsive container-query standings tables in both Scorebook light and Riven Slate dark themes, clickable franchise rows that highlight and jump directly to that team's trajectory on the chart above, and a **Copy Playoff Picture** button for formatted plain-text sharing. Backed by four new math unit tests in `scripts/ci/test-tool-math.js` (covering mid-season tiers, late-season weak-division lifelines, max-flow Week 18 collisions, and 3-way wild-card H2H sweeps) plus VM integration tests in `scripts/api-health/test-analyzers.js`.

👉 **Check the live AFC & NFC playoff race:** [thomsfoolery.com/tools/nfl-trend-analyzer/](https://thomsfoolery.com/tools/nfl-trend-analyzer/)

---

## 3. Streamlined F1 Championship Calculator & New "Out of Season" Shelf (`/tools/f1-championship-calculator/` & `/tools/`)

* **Ground-Up F1 Championship Calculator Redesign (`/tools/f1-championship-calculator/`):** Replaced the heavier 4-pane interface and oversized alert banners with a compact Scorebook & Riven Slate control toolbar (round picker, `Left` / `Max WDC` / `Max WCC` KPI pills, `Reset Preset`, and `Zero All Points`) and a single-row, keyboard-accessible (`ArrowLeft` / `ArrowRight` / `Home` / `End`) 3-tab workspace: **Drivers (WDC)**, **Constructors (WCC)**, and **Clinch & Race What-If**.
* **Inline Editing, Exact Clinch Tables & Round-by-Round What-If:** Edit any driver's or constructor's points and GP wins directly inside the standings tables (with automatic GP-wins countback tiebreaking and a **Hide eliminated** toggle), inspect exact round-exit magic numbers and score combinations against any challenger across standard Grand Prix and Sprint weekends (reflecting the abolished fastest-lap bonus point), and assign Top 10 GP / Top 8 Sprint finishes to preview championship impacts or apply results and advance round by round.
* **New "Out of Season" Directory Tier (`/tools/` & `/start/`):** Reorganized `/tools/` so active winter sports (**NFL Trend Analyzer, Playoff Picture & Matchup Predictor** and **NHL Standings & Goal Differential Analyzer**) sit cleanly under *Sports Analytics & Simulation*, while **F1 Championship Calculator**, **Baseball Trend Analyzer (MLB 162-Game)**, and **MLB Postseason Momentum Analyzer** move into a dedicated **Out of Season** shelf with amber `Out of Season` stamps—still 100% interactive with historical seasons and preset scenarios (with matching updates on `/start/`).

👉 **Try the redesigned F1 calculator:** [thomsfoolery.com/tools/f1-championship-calculator/](https://thomsfoolery.com/tools/f1-championship-calculator/)  
👉 **Browse the reorganized tools directory:** [thomsfoolery.com/tools/](https://thomsfoolery.com/tools/)

---

## 4. Search Indexing Automation, CI SEO Gate & Deployment Pipeline Upgrades

* **Automated IndexNow Notifications & Bing Verification (`scripts/ping-indexnow.js` & `BingSiteAuth.xml`):** Added Bing Webmaster Tools ownership verification (`website/static/BingSiteAuth.xml`) and an automated **IndexNow** client (`npm run indexnow`) backed by our static verification key so every production push pings `api.indexnow.org` with live sitemap URLs for near-instant indexing across Bing, DuckDuckGo, Yandex, Seznam, and AI search engines.
* **CI SEO Audit Gate (`npm run check` & `npm run seo`):** Wired `scripts/seo-audit.cjs` directly into `npm run check` alongside JavaScript syntax checks, content schema validation, dist link/integrity checks, analyzer VM tests, and tool math tests—automatically guarding canonical URLs, sitemap parity, Open Graph/Twitter tags, JSON-LD blocks, and `/llms.txt` before deployment.
* **Hardened GitHub Pages Deploy Workflow (`.github/workflows/deploy.yml`):** Split the GitHub Pages workflow into separate `build` and `deploy` jobs with `cancel-in-progress: false` to prevent mid-deploy cancellations, upgraded to `actions/configure-pages@v5` and `actions/upload-pages-artifact@v4`, and updated `ping-indexnow.js` with a `--live` mode so post-deploy notifications fetch published URLs directly from the live `sitemap.xml` once deployment succeeds.

---

Until next Monday,  
**Jonathan Thoms**  
[thomsfoolery.com](https://thomsfoolery.com)
