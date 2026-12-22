# Project Atlas Launch Checklist & Long-Term Roadmap

> **Live Status (Dec 22, 2026):** `thomsfoolery.com` is live, indexed in Google Search Console, and serving v2.0.0 workflows. For this week's short action list, see [`V2_CHECKLIST.md`](./V2_CHECKLIST.md); for tool-level accuracy & transcription work, see [`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md).

---

## Active Priorities (Week of Dec 22–28, 2026)

1. **#1 Streaming & Tool Accuracy Priority — FFX 100% Tracker Playthrough (`/tools/ffx-tracker/` + `/live/`):** `/tools/ffx-tracker/` is our #1 entry page (19 visits/week). Play through Final Fantasy X on stream (`thomsfooiery` / `/live/`) to verify every step, missable Al Bhed Primer, Destruction Sphere, Celestial Weapon, and Monster Arena capture — tracked in [`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md).
2. **#1 Ocarina Backlog Priority — Transcribe `littleroot` (Littleroot Town — Pokémon R/S/E):** Next transcription for `/tools/ocarina/` ahead of `blue-bird`, SVG icon swaps, and remaining OoT warp cue arrangements — tracked in [`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md).
3. **Final Launch Hygiene (5-Min Polish):**
   - [ ] **Add `www` → Apex 301 Redirect Rule** in Cloudflare Dashboard (steps in `docs/distribution-week-of-2026-12-22.md` & [`V2_CHECKLIST.md`](./V2_CHECKLIST.md)).
   - [ ] **Test Live Link Previews:** Paste `https://thomsfoolery.com` and featured tool URLs into Discord and X after deploy to confirm the refreshed Scorebook & Riven Slate OG card renders cleanly.

---

## Completed Launch Foundations

### SEO, Domain, Hosting & Social
- [x] **Buy/Connect Domain:** `thomsfoolery.com` connected to Cloudflare Pages.
- [x] **Choose a Hosting Provider:** Cloudflare Pages live hosting.
- [x] **Configure Build Pipeline:** Automated `npm run build` deployment from GitHub.
- [x] **Set Output Directory:** Serving `website/dist`.
- [x] **DNS & SSL:** Domain pointed to Cloudflare Pages with active SSL certificate.
- [x] **Update Robots.txt:** `website/static/robots.txt` updated to `https://thomsfoolery.com`.
- [x] **Update .env / Configs:** Base URLs and canonical URLs configured for `thomsfoolery.com`.
- [x] **Google Search Console & Sitemap:** Domain property verified and `https://thomsfoolery.com/sitemap.xml` submitted.
- [x] **Verify/Refresh OG Card:** Refreshed `website/static/images/og-card.png` and `og-card.jpg` to match Scorebook & Riven Slate *(Dec 22 pass; post-deploy Discord/X preview check listed above)*.

### Shipped Features, Content & Conversion Foundations
- [x] **OSRS Bank Skilling & Magic/Alch Profit Calculator (`/tools/osrs-bank-skilling/`):** Real-time GE profit calculator for Fletching, Herblore, Crafting, Magic (High Alch & Superheat), Smithing, and Cooking via OSRS Wiki API, 2% GE tax logic, GP/XP metrics, and 4h buy limits. Upgrade banner added to `/tools/runescape-bond-tracker/`.
- [x] **"Build Something Like This" Article & Tool CTA:** Tasteful conversion card added on technical essays and `/tools/` *(Completed in v2.0.0 Phase 3)*.
- [x] **Lemon.js Checkout Overlay Integration:** Lightweight `lemon.js` slide-over checkout modals initialized without redirecting readers *(v1.5.0)*.
- [x] **Option A: Corporate Communication vs. Organic Communities (`discord-vs-corporate-comms.md`):** Published essay contrasting enterprise communication burnout with modular Discord community operations.
- [x] **Option C: Digital Garden Philosophy (`manifesto.md` / `my-story-with-everything-is-connected.md`):** Foundational Project Atlas essay on associative thinking and systems-first digital gardens.
- [x] **Dragonwilds Compendium Core Releases:**
  - [x] **Vault Timer Tool:** 72-minute (3 in-game days) vault core respawn countdown *(v1.4.0)*.
  - [x] **Skill Guide #1 — Comprehensive Fishing Guide:** Regional spots, rod tiers, 15-species bait hierarchy, interactive checklist, and recipe crossover *(v1.5.0)*.
  - [x] **Dedicated Server Operations Manual:** Jagex dedicated server specs, SteamCMD, UDP 7777 forwarding, and save transfer paths *(v1.5.0)*.
- [x] **Resume & Profile Polish — Interests Taxonomy & Progressive Dropdowns:** Hierarchical dropdowns covering Sports, Video Games, Music, Electronics, Digital Tools, and Entertainment.

---

## Deferred Backlog (January+ / Post-Traction)

> **Idea vault — zero guilt right now.** Everything below is intentionally parked until after the Dec 22–28 focus, FFX verification playthrough, and organic traffic growth justify pulling an item forward.

### Hardware & Experimental Product Pipeline
- [ ] **"Next Time I Go Up/Down" Hardware & App Spec:** IoT BLE RSSI proximity + directional break-beam sensor logic for stairway micro-task notifications.
- [ ] **Async Question & Opinion Queue ("Async Sync"):** Lightweight, zero-account, low-friction opinion queue for non-urgent decision batching.
- [ ] **Disability Awareness Front-Facing License Plates:** 12"×6" physical plate specs, clear communication icons, and in-vehicle emergency cards.

### Content, Guides & Tool Expansion
- [ ] Write missing expansions for draft/stub articles and continue expanding the Knowledge Graph via `[[wikilink]]` connections.
- [ ] **Ocarina of Time Remake Progression Guide & Audio Hub:**
  - [ ] Playthrough notes, dungeon pathing, and authentic in-game screenshots along the journey.
  - [ ] Melody tab integration with our interactive N64 web player and printable PDF companion.
  - [ ] Remaining Ocarina Practice Hub audio/SVG items tracked in [`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md).
- [ ] **Dragonwilds Compendium Future Modules:**
  - [ ] **Sharable Collection Goal / Supply Log:** Input required crafting materials → generate greyed-out checklist → shareable sync URL (overwrites `localStorage` via hash, matching profile card mechanics).
  - [ ] **Missing-Step Discovery Log:** Select discovered materials/recipes to grey out unobtained nodes and instantly reveal missed progression (e.g., Fractured Planes fishing before Fellhollow, blurite ore, missed recipes).
  - [ ] **Area-Based Quest Regrouping:** Re-organize all quests by physical area with prerequisite gating warnings (e.g., quests started in early zones requiring later-game unlocks).
  - [ ] **ADHD/Autistic-Friendly Lore Summaries:** Clear, executive-summary breakdowns of the opening lore and the first two core questlines (Valgar and Imaru).
  - [ ] **Vault Revisit Guides:** Optimal routing and checklists for efficient vault core collection and law rune siphoning.

### Inbound Client Services & Productized Revenue (January+ / Post-Traction)
- [ ] **"Work With Me" Header Navigation Pill:** Evaluate adding `/hire/` directly to top-level nav highlighting custom web tools, data visualization dashboards, and static architecture.
- [ ] **Paid "Pick My Brain" Sessions ($75–$150):** Connect a [Cal.com paid booking](https://cal.com) link for 45-min architecture reviews, sports data telemetry consulting, or digital garden advisory calls.
- [ ] **Productized 1-Week Micro-Builds ($500–$1,500):** Offer fixed-scope 5-weekday calculator/dashboard builds with upfront deposits via Lemon Squeezy checkout overlays.
- [ ] **Companion PWYW PDFs for Live Tools:**
  - [ ] Printable Ocarina Songbook & Finger Chart PDF ($0 min / $5 suggested on Lemon Squeezy).
  - [ ] Offline FFX 100% Checklist & Stat Guide ($0 min / $5 suggested — strong fit once stream verification playthrough finishes).
  - [ ] Dragonwilds Progression Reference Guide ($0 min / $5 suggested).
- [ ] **"Project Atlas" Starter Kit ($29–$49):** Turnkey repo/zip of the static site generator, 3D graph, and Scorebook & Riven Slate layout sold at the conclusion of the build-log series.
- [ ] **All-Access "Garden Token" ($3–$5/mo):** Single subscription license key validated client-side via Lemon Squeezy License Keys API and cached in `localStorage` to unlock Vault articles, bonus tool filters, and monthly PDF drops.

### Affiliate & Advertising Traffic Milestones
- [ ] **Seed & Launch (0 – 1,000 views/mo):** Ocarina direct link to OcarinaWind; transparent ticket, merch, and responsible gaming guide.
- [ ] **Early Traction (1,000 – 5,000 views/mo):** Amazon Associates, Impact.com (SeatGeek, Fanatics), CJ Affiliate (MLB.tv, Stathead).
- [ ] **Boutique Sponsorships (5,000 – 10,000 views/mo):** Direct outreach for `/sponsors/` packages ($75/issue newsletter anchor, $125/mo sticky sidebar, $250/mo bundle).
- [ ] **Ethical Developer Ads (10,000+ views/mo):** Apply for EthicalAds sidebar placement (zero tracking cookies).
- [ ] **Carbon Ads Milestone (20,000+ views/mo):** Submit publisher application to Carbon Ads.
