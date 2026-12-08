# Thoms Foolery Monday Dispatch — Release v1.10.0

**Subject:** Patch Notes: v1.10.0 (Two New Essays + Interactive AuDHD Silo Puzzle, New Field Notes Format, Interactive /start/ Venn Diagram, Rebuilt /live/ Broadcast Hub & Real Server-Room Photos)  
**Description:** Publication of two new essays (Built for One Brain at a Time with an interactive Tiered Silo Puzzle widget and Practicing Mixxx With a Keyboard, a Mouse, and a Pile of Python), launch of the new Field Notes format with its first 2011 aviation entry, an interactive 3-circle Venn redesign for /start/, a rebuilt /live/ Broadcast Hub, real industrial infrastructure photography, and Scorebook & Riven Slate polish across /hire/, /contact/, /tools/, and /wishlist/.  
**Date:** Monday, December 7, 2026  
**From:** Jonathan Thoms (thomsfoolery.com)

---

Hey everyone,

Happy Monday! Today marks **Release v1.10.0**—wrapping up a huge week of new writing, interactive visuals, a brand-new short-form format, and site-wide upgrades across the garden since `v1.9.0` on November 30.

On the writing side, we published two new full-length essays—***Built for One Brain at a Time: Living in the Gap Between Autism and ADHD*** (complete with a custom interactive **Tiered Silo Puzzle** widget embedded right inside the piece) and ***Practicing Mixxx With a Keyboard, a Mouse, and a Pile of Python*** (documenting my controller-free DJ practice rig). We also launched **Field Notes** (`/field-notes/`), a new short-form format for compact lived-experience stories that bridge `/resume/` milestones, topics, and full essays, kicking off with ***One More Chance: Mapping Emergency Landings in 2011***. Across the site itself, `/start/` was rebuilt around an interactive 3-circle Venn diagram with four dedicated overlap pages, `/live/` was rebuilt into a full Broadcast Hub wired into the header and Knowledge Graph, real mine server-room photos landed in two published infrastructure essays, and `/hire/`, `/tools/stream-schedule/`, `/contact/`, and `/wishlist/` all received fresh Scorebook & Riven Slate upgrades.

Here is the complete breakdown of everything that has landed in **v1.10.0** since `v1.9.0`.

---

## 1. New Published Essay & Interactive Widget: *Built for One Brain at a Time* (`/articles/built-for-one-brain-at-a-time.html`)

Social media checklists, self-help routines, and even specialist clinics still tend to treat autism and ADHD as two clean, separate silos. Anchoring directly back to *The Quiet Cost of "Low Support Needs"*, this essay unpacks what happens when both share one nervous system:

* **Two Static Silos vs. One Rotating Tiered Puzzle:** Introduces an interactive, zero-dependency **Tiered Silo Puzzle** right inside the essay—comparing a uniform solid gold Autism silo and a uniform solid orange ADHD silo against a 6-tier rotating AuDHD stack (`Social`, `Focus`, `Routine`, `Systems`, `Sensory`, `Recovery`) where every ring can rotate across **Gold**, **Orange**, **Mixed (Blended)**, and **Alternating Stripes (Tug-of-War)**, complete with presets (`Alternating Stack`, `My Baseline`, `Deep-Focus Flow`, `Burnout Shift`, and `Shuffle`).
* **Pushing in Opposite Directions:** Examines why single-silo strategies break down under competing needs—from the *routine paradox* and the *journaling trap* to why a stack rotates over time across life transitions, medication, and stress load—backed by Daichi and Takamitsu Watanabe's 2023 *eNeuro* neuroimaging findings.
* **The Double Mask & Clinical Silo Walls:** Traces how AuDHD cross-compensation delays recognition (Miodovnik et al., 2015) and how even neurodivergent clinics fall into the silo trap—offering standard activation-oriented ADHD coaching during an autistic burnout depletion crisis.

👉 **Read the essay & spin the puzzle:** [thomsfoolery.com/articles/built-for-one-brain-at-a-time.html](https://thomsfoolery.com/articles/built-for-one-brain-at-a-time.html)

---

## 2. New Published Essay: *Practicing Mixxx With a Keyboard, a Mouse, and a Pile of Python* (`/articles/practicing-mixxx-with-a-keyboard-a-mouse-and-a-pile-of-python.html`)

I have wanted to learn to DJ since I was 15, with no controller, no local scene, and nobody nearby to learn from. Rather than waiting on hardware, I built a complete practice rig for open-source DJ software **Mixxx** using a laptop keyboard, a mouse, and five Python scripts:

* **Mirrored Two-Deck Keyboard Layout:** Maps left hand to Deck 1 and right hand to Deck 2 (including the custom visual desktop-wallpaper cheat sheet and the adjacent `B`+`N` zero-mouse bass swap), paired with a strict "one-cursor rule" separating keyboard transport from mouse filter sweeps.
* **5-Script Prep Pipeline:** Walks through `dj_catalog.py`, `fetch_lyrics.py`, `wordplay_finder.py`, `export_obsidian.py`, and `analyze_structure.py`—turning a local FLAC library into synced `.lrc` lyrics, wordplay transition candidates, Obsidian track cards, and automated Mixxx cue points.

👉 **Read the full write-up:** [thomsfoolery.com/articles/practicing-mixxx-with-a-keyboard-a-mouse-and-a-pile-of-python.html](https://thomsfoolery.com/articles/practicing-mixxx-with-a-keyboard-a-mouse-and-a-pile-of-python.html)

---

## 3. New Format: Field Notes (`/field-notes/`) & First Entry: *One More Chance: Mapping Emergency Landings in 2011*

Not every meaningful story needs to be stretched into a 12-minute essay, yet plenty of lived moments carry more weight than a single bullet on `/resume/`. **Field Notes** is a new, tighter short-form format (`2 min read`) designed specifically to bridge resume milestones, topics, and long-form essays across the Knowledge Graph:

* **First Published Field Note (`/field-notes/one-more-chance-emergency-landings-2011.html`):** Looks back at 2011 Private Pilot's Licence training—learning afterward that my instructor was only giving me one more chance at simulated engine failures in the air, why reading Mayday cards slowed me down when seconds mattered, and how memorizing my own 3-step mental checklist with mid-glide feedback loops made everything click.
* **Surfaced Across the Garden Without Navbar Clutter:** Field Notes have their own `/field-notes/` hub with a dedicated Bridge Map, appear in a compact shelf at the bottom of `/articles/`, link directly from matching milestones on `/resume/` (starting under **2011 Private Pilot**), and wire into the global Knowledge Graph as **Aged Brass** bridge nodes.

👉 **Read the first Field Note:** [thomsfoolery.com/field-notes/one-more-chance-emergency-landings-2011.html](https://thomsfoolery.com/field-notes/one-more-chance-emergency-landings-2011.html)  
👉 **Browse the Field Notes hub:** [thomsfoolery.com/field-notes/](https://thomsfoolery.com/field-notes/)

---

## 4. Interactive `/start/` Venn Redesign & Rebuilt `/live/` Broadcast Hub

* **Interactive 3-Circle Venn Diagram on `/start/`:** Replaced the static intro page with an interactive 3-circle Venn diagram (with a clean mobile fallback) and **four dedicated overlap pages**—`/start/build-logs/`, `/start/field-notes/`, `/start/proof-of-work/`, and `/start/workbench/`—letting new visitors jump straight into the exact slice of the garden they care about.
* **Rebuilt `/live/` Broadcast Hub & `/tools/stream-schedule/`:** Overhauled `/live/` into a Scorebook & Riven Slate Broadcast Hub featuring a schedule-aware countdown, theme-synced chat, multi-platform bar, active workbench links, support card, and Monday Dispatch signup. Surfaced `/live/` across the primary header (with a schedule-aware live status indicator), footer, homepage, `/now/`, `/start/`, `/store/`, `/contact/`, and as `workbench-live` in the Knowledge Graph, alongside a full Scorebook & Riven Slate restyle for `/tools/stream-schedule/`.

👉 **Explore the redesigned entry map:** [thomsfoolery.com/start/](https://thomsfoolery.com/start/)  
👉 **Visit the new Broadcast Hub:** [thomsfoolery.com/live/](https://thomsfoolery.com/live/)

---

## 5. Real Industrial Photography, Graph Upgrades & Site-Wide Polish

* **Real Mine Server-Room Photos Added to Published Essays:** Replaced placeholder slots with authentic, EXIF-stripped hardware photography from Canada Fluorspar Inc. (CFI)—embedding the core two-post switch rack and Corning fiber uplink box in [Surviving the Akira Ransomware Attack](https://thomsfoolery.com/articles/my-story-with-the-akira-ransomware-attack.html) and the aging Tripp-Lite OEM server cabinet in [The White-Box Server Blueprint](https://thomsfoolery.com/articles/sensible-infrastructure-and-white-box-servers.html), plus tightening portrait image sizing for click-to-zoom lightbox viewing.
* **Topic-Grouped Articles Graph & Wishlist/Tools Updates:** Upgraded the `/articles/` Knowledge Graph to group essays cleanly under expandable topic nodes, refreshed `/tools/` tiers and `/now/`, fixed quote parsing in `parser.js`, and added three new networking items to `/wishlist/` (**N150 Firewall Mini PC**, **GL.iNet Beryl 7**, and **Wireless Access Points**).
* **Unified Conversion & Consulting Pages (`/hire/`, `/contact/`, `/resume/`):** Restyled `/hire/` for Scorebook & Riven Slate light + dark modes, unified article paywall cards and the `/resume/` autobiography modal around a shared *"One Supporter Pass Unlocks"* perks list, added *Supporter Pass vs. Work With Me* clarity cards on `/contact/`, and added subtle *"Build Something Like This"* prompts on technical essays and `/tools/`.

---

Until next Monday,  
**Jonathan Thoms**  
[thomsfoolery.com](https://thomsfoolery.com)
