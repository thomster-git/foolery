# Project Atlas — v2.0.0 "Close the Loop" Checklist

> **Current Reality (Dec 22, 2026):** Phases 1–3 and the Dec 22 technical/distribution hygiene pass are done. Focus ONLY on the short **Active Focus** block below this week—everything else (including the photo shot list) is optional and rolling.

---

## Active Focus — Week of Dec 22–28, 2026

### Automated Track A & OG Refresh Pass (Completed Dec 22)
- [x] `#main-content` CLS fix and `.html` redirect / canonical URL hygiene
- [x] Ocarina project → `/tools/ocarina/` funnel link polish
- [x] Flagship tool graduation out of `Beta` in `website/templates/layouts/tools.html`
- [x] F1 2026 Calculator & NFL Weeks 17–18 Playoff Picture metadata polish
- [x] Refreshed `website/static/images/og-card.jpg` and `website/static/images/og-card.png` to match Scorebook & Riven Slate *(live Discord/X preview verification pending deploy)*
- [x] Created `docs/distribution-week-of-2026-12-22.md` weekly sharing & Cloudflare playbook

### Jonathan's Light Action List (Before Monday, Dec 28)
- [ ] **Cloudflare `www` → Apex 301 Redirect Rule (5 min):** Add rule in Cloudflare Dashboard (step-by-step in `docs/distribution-week-of-2026-12-22.md`).
- [ ] **#1 Streaming & Tool Accuracy Priority — Start FFX 100% Verification Playthrough (`/live/` → `/tools/ffx-tracker/`):** `/tools/ffx-tracker/` is the #1 entry page on the site (19 visits/week). Play through Final Fantasy X on stream (`thomsfooiery` / `/live/`) and log any checklist, missable Al Bhed Primer, Destruction Sphere, Celestial Weapon, or Monster Arena corrections in [`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md).
- [ ] **#1 Ocarina Backlog Priority — Transcribe `littleroot` (Littleroot Town — Pokémon R/S/E):** Next songbook transcription for `/tools/ocarina/` when energy allows (details in [`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md)).
- [ ] **Optional Distribution & Preview Check:** After deploy, share 1–2 zero-UTM links (NFL Weeks 17–18 Playoff Picture & F1 2026 Calculator) from `docs/distribution-week-of-2026-12-22.md` and verify the refreshed OG card preview on Discord/X.

---

## Phase 1 — Quick Wins (Completed)
- [x] Polish `/start/` interactive Venn inspector alignment (`website/templates/layouts/start.html`)
- [x] Publish Mixxx practice rig essay (`content/articles/practicing-mixxx-with-a-keyboard-a-mouse-and-a-pile-of-python.md`)
- [x] Clean up `website/static/data/stream-schedule.json` (remove past Nov 4 one-off event, route Morning Review to `/live/`)

## Phase 2 — Stream-to-Site Flywheel (`/live/` & Navigation — Completed)
- [x] Rebuild `/live/` (`website/templates/layouts/live.html`) into a Scorebook & Riven Slate Broadcast Hub with schedule-aware countdown, theme-synced chat, multi-platform bar, active workbench links, support card, and Monday Dispatch signup
- [x] Surface `/live/` across primary header (with schedule-aware live status dot in `atlas.js`), footer nav, homepage hero, `/now/`, `/start/`, standalone `/store/` & `/contact/`, and as `workbench-live` in the Knowledge Graph
- [x] Restyle `/tools/stream-schedule/` (`website/templates/layouts/stream-schedule.html`) for Scorebook & Riven Slate light + dark modes and route primary Watch CTA to `/live/`

## Phase 3 — Conversion & Visual Unification ("Money Pages" — Completed)
- [x] Unify article paywall card (`website/core/page-builder.js`) and `/resume/` autobiography modal (`website/templates/layouts/resume.html`) with Scorebook & Riven Slate theme + "One Supporter Pass Unlocks" perks list
- [x] Restyle `/hire/` (`website/templates/layouts/hire.html`) for Scorebook & Riven Slate light + dark modes
- [x] Add tasteful "Build Something Like This" CTA on technical essays (`article.html` / `page-builder.js`) and `/tools/` (`tools.html`)
- [x] Add Supporter Pass vs. Work With Me clarity cards to `/contact/` (`website/static/contact/index.html`)

---

## Phase 5 — Tool Graduation, Distribution & Release Cut
- [x] Graduate flagship tools out of `Beta` in `website/templates/layouts/tools.html` *(Completed in Dec 22 pass; `littleroot`/`blue-bird` re-transcription tracked in [`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md))*
- [x] Verify `thomsfoolery.com` in Google Search Console and submit `sitemap.xml`
- [x] Refresh `website/static/images/og-card.png` and `og-card.jpg` to match Scorebook & Riven Slate *(test live link previews on Discord & X after deploy)*
- [ ] Ship 1 new PWYW companion PDF when ready (e.g., Printable 12-Hole Ocarina Songbook & Finger Chart — deferred until post-`littleroot` / January+)
- [ ] Merge `teaser-launch` → `main` (when ready) and cut `v2.0.0`

---

## Phase 4 — Photo Capture Shot List (Optional / Rolling Capture — No Blocker)

> **Zero pressure:** None of these photos block `v2.0.0`, traffic, or streaming. Snap 1–2 photos organically when convenient (e.g., when a mug, scorebook, or desk setup already looks good in natural light).

### Priority A — Live Core Pages (6 photos)
- [ ] `/images/now/2026-11-desk.jpg` (`website/templates/layouts/now.html`) — Current desk view in Carbonear: monitors, 12-hole Alto C ocarina, scorebook, and coffee mug
- [ ] `/images/now/whiteboard.jpg` (`website/templates/layouts/now.html`) — Straight-on photo of the project whiteboard, uncropped and unedited
- [ ] `/images/uses/desk-wide.jpg` (`website/templates/layouts/uses.html`) — Wide shot of desk setup, Shure SM57, Sony a6400, and monitors
- [ ] `/images/baseball/scoresheet-bluejays.jpg` (`website/templates/layouts/interests.html`) — Overhead shot of a hand-scored Blue Jays paper scorebook page with pencil in frame
- [ ] `/images/ocarina/ocarina-closeup.jpg` (`website/templates/layouts/interests.html`) — 12-hole ceramic Alto C ocarina resting on the desk beside the practice suite
- [ ] `/images/workshop/laser-engraving-in-progress.jpg` (`website/templates/layouts/interests.html`) — Laser mid-engrave on a slate coaster and the tabletop photography sweep

### Priority B — Live Published Free Articles (6 photos)
- [ ] `/images/articles/workbench-nodes-flatlay.jpg` (`content/articles/manifesto.md`) — Top-down workbench flat-lay: ECC server DIMM, laser-engraved slate coaster, 12-hole ceramic ocarina, and pencil-scored baseball scorebook
- [ ] `/images/articles/discord-bot-sportsbook-desk.jpg` (`content/articles/building-a-comprehensive-discord-ecosystem.md`) — Over-the-shoulder shot of a Blue Jays game on main screen + Discord sportsbook/diamond embed on second monitor
- [ ] `/images/articles/two-monitor-comms-desk.jpg` (`content/articles/discord-vs-corporate-comms.md`) — Over-the-shoulder desk view with Discord voice/webhook channels on one monitor and Microsoft Teams on the other
- [ ] `/images/workshop/photography-setup-sweep-and-failures.jpg` (`content/articles/diy-product-photography-sony-a6400-darktable.md`) — Behind-the-scenes shot of open matte poster-board sweep, Mount Dog 50x70cm softbox at 45°, and Sony a6400 on tripod
- [ ] `/images/articles/cpap-nightstand-morning.jpg` (`content/articles/my-story-with-medical-stigma-and-advocacy.md`) — CPAP unit on nightstand in morning light
- [ ] `/images/articles/winter-morning-830am-window.jpg` (`content/articles/the-case-for-permanent-standard-time.md`) — Four-frame December morning window comparison from 7:30 AM to 9:00 AM in Newfoundland

### Priority C — Live Published Paywalled Articles (7 photos)
- [ ] `/images/articles/severed-switch-uplinks.jpg` (`content/articles/my-story-with-the-akira-ransomware-attack.md`) — Unplugged patch cables and SFP+ fiber leads hanging loose from a switch rack
- [ ] `/images/articles/datto-bcdr-appliance.jpg` (`content/articles/my-story-with-the-akira-ransomware-attack.md`) — Front bezel and status LEDs of local backup appliance
- [ ] `/images/articles/laptop-reimaging-bench.jpg` (`content/articles/my-story-with-the-akira-ransomware-attack.md`) — Row of laptops on workbench running clean OS deployment from offline USB media
- [ ] `/images/articles/white-box-server-chassis.jpg` (`content/articles/sensible-infrastructure-and-white-box-servers.md`) — 3/4 overhead shot of open 4U white-box server chassis (single-socket board, Registered ECC DIMMs, redundant hot-swap PSUs)
- [ ] `/images/articles/warm-spares-shelf.jpg` (`content/articles/sensible-infrastructure-and-white-box-servers.md`) — Shelf holding anti-static bags with labelled spare NVMe drives, hot-swap PSU, ECC DIMMs, and cold-spare motherboard
- [ ] `/images/articles/3am-runbook-binder.jpg` (`content/articles/sensible-infrastructure-and-white-box-servers.md`) — Printed 3:00 AM disaster recovery binder open on workbench next to a pen
- [ ] `/images/articles/dads-college-certificate.jpg` (`content/articles/my-story-with-the-grade-9-french-test.md`) — Framed college certificate on the wall (personal identifiers blurred)

### Priority D — Draft Articles (14 photos — capture as drafts publish)
- [ ] `/images/articles/labelled-patch-panel-before-after.jpg` (`content/articles/audhd-and-systems-thinking.md`)
- [ ] `/images/articles/personal-notebook-desk.jpg` (`content/articles/my-story-with-autigender-and-identity.md`)
- [ ] `/images/articles/bose-qc-headphones-desk.jpg` (`content/articles/my-story-with-autistic-burnout-and-sensory-regulation.md`)
- [ ] `/images/articles/billy-talent-cd-and-ticket-stub.jpg` (`content/articles/my-story-with-billy-talent.md`)
- [ ] `/images/articles/burin-peninsula-road-winter.jpg` (`content/articles/my-story-with-cfi.md`)
- [ ] `/images/articles/medical-notes-folder.jpg` (`content/articles/my-story-with-healthcare.md`)
- [ ] `/images/articles/homelab-proxmox-shelf.jpg` (`content/articles/my-story-with-home-lab-and-proxmox.md`)
- [ ] `/images/articles/one-page-workflow-sketch.jpg` (`content/articles/my-story-with-keel-systems-and-honest-kpis.md`)
- [ ] `/images/articles/calipers-and-cad-workbench.jpg` (`content/articles/my-story-with-mechanical-engineering-and-systems-thinking.md`)
- [ ] `/images/articles/msp-unlabelled-closet-before-after.jpg` (`content/articles/my-story-with-the-msp-trap-and-broken-infrastructure.md`)
- [ ] `/images/articles/early-robotics-and-study-notes.jpg` (`content/articles/my-story-with-neurodiversity-and-adult-diagnosis.md`)
- [ ] `/images/articles/hospital-visitor-pass-chair.jpg` (`content/articles/my-story-with-the-nicu-and-corporate-coldness.md`)
- [ ] `/images/articles/mechanical-keyboard-closeup.jpg` (`content/articles/my-story-with-typing-trainers-and-early-internet.md`)
- [ ] `/images/articles/consoles-and-controllers-shelf.jpg` (`content/articles/my-story-with-videogames-and-adhd.md`)
