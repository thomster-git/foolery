# Project Atlas — v2.0.0 "Close the Loop" Checklist

## Phase 1 — Quick Wins
- [x] Polish `/start/` interactive Venn inspector alignment (`website/templates/layouts/start.html`)
- [x] Publish Mixxx practice rig essay (`content/articles/practicing-mixxx-with-a-keyboard-a-mouse-and-a-pile-of-python.md`)
- [x] Clean up `website/static/data/stream-schedule.json` (remove past Nov 4 one-off event, route Morning Review to `/live/`)

## Phase 2 — Stream-to-Site Flywheel (`/live/` & Navigation)
- [x] Rebuild `/live/` (`website/templates/layouts/live.html`) into a Scorebook & Riven Slate Broadcast Hub with schedule-aware countdown, theme-synced chat, multi-platform bar, active workbench links, support card, and Monday Dispatch signup
- [x] Surface `/live/` across primary header (with schedule-aware live status dot in `atlas.js`), footer nav, homepage hero, `/now/`, `/start/`, standalone `/store/` & `/contact/`, and as `workbench-live` in the Knowledge Graph
- [x] Restyle `/tools/stream-schedule/` (`website/templates/layouts/stream-schedule.html`) for Scorebook & Riven Slate light + dark modes and route primary Watch CTA to `/live/`

## Phase 3 — Conversion & Visual Unification ("Money Pages")
- [x] Unify article paywall card (`website/core/page-builder.js`) and `/resume/` autobiography modal (`website/templates/layouts/resume.html`) with Scorebook & Riven Slate theme + "One Supporter Pass Unlocks" perks list
- [x] Restyle `/hire/` (`website/templates/layouts/hire.html`) for Scorebook & Riven Slate light + dark modes
- [x] Add tasteful "Build Something Like This" CTA on technical essays (`article.html` / `page-builder.js`) and `/tools/` (`tools.html`)
- [x] Add Supporter Pass vs. Work With Me clarity cards to `/contact/` (`website/static/contact/index.html`)

---

## Phase 4 — Photo Capture Shot List (In Progress — Jonathan)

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

---

## Phase 5 — Tool Graduation & Distribution Hygiene (Paused)
- [ ] Graduate 2–3 flagship tools out of `Beta` in `website/templates/layouts/tools.html` (Umpire Simulator, Ocarina Practice Suite + `littleroot`/`blue-bird` re-transcription, 1 active game tracker)
- [ ] Ship 1 new PWYW companion PDF (e.g., Printable 12-Hole Ocarina Songbook & Finger Chart)
- [ ] Verify `thomsfoolery.com` in Google Search Console and submit `sitemap.xml`
- [ ] Refresh `website/static/images/og-card.png` to match Scorebook & Riven Slate and test link previews on Discord & X
- [ ] Merge `teaser-launch` → `main` (if ready) and cut `v2.0.0`
