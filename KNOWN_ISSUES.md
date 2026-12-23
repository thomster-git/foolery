# Project Atlas — Known Issues & Content Backlog

This document tracks active tool accuracy audits, pending songbook transcriptions, and lower-priority backlog items across Project Atlas interactive tools and assets.

---

## Active Verification Track — Final Fantasy X 100% Tracker (`/tools/ffx-tracker/`)

> **#1 Streaming & Tool Accuracy Priority (Dec 22+):** `/tools/ffx-tracker/` is currently the #1 entry page on `thomsfoolery.com` (19 visits/week). Jonathan is running a live **Final Fantasy X 100% Verification Playthrough** on stream (`thomsfooiery` / [`/live/`](file:///home/keel/Project-Atlas-main/website/templates/layouts/live.html)) to verify every step against live gameplay and keep the guide 100% accurate and up to date.

**Primary Source File:** [`website/templates/layouts/ffx-tracker.html`](file:///home/keel/Project-Atlas-main/website/templates/layouts/ffx-tracker.html)

### Live Playthrough Audit Checklist
- [ ] **Story Walkthrough & Missable Al Bhed Primers (Chapters 1–2):** Verify chronological progression order, strict missable callouts (Al Bhed Home, Bevelle / Via Purifico, Calm Lands, Mt. Gagazet, Zanarkand Dome), all 26 Al Bhed Primers, Airship Passwords / Secret Coordinates, and all 10 Jecht Spheres.
- [ ] **Cloister of Trials & Destruction Spheres (Chapter 1 & Secret Aeons):** Confirm every temple's Destruction Sphere step (especially Besaid & Macalania before Dark Aeons block return, plus Bevelle's mandatory chest) and Secret Aeon prerequisites (Anima, Yojimbo, Magus Sisters).
- [ ] **Celestial Weapons, Crests & Sigils (Chapter 3):** Audit Celestial Mirror acquisition and all 7 weapon + Crest + Sigil unlocks, mini-game tips, and International / HD Remaster naming consistency (e.g., Mars/Saturn Sigil labels).
- [ ] **Monster Arena Captures & Overdrives (Chapters 5 & 7):** Verify exact fiend names, capture zone groupings, and 10× capture totals across all zones, plus Kimahri's 12 Ronso Rages and Wakka/Tidus Overdrive requirements.
- [ ] **Dark Aeons, Penance & Endgame Finale (Chapters 9–10):** Audit superboss requirements, Inside Sin steps, and any minor formatting/chapter-numbering discrepancies spotted during the playthrough.

### Stream Audit Notes Log
- **2026-12-23 (Ch. 1, Sec. 1 — Dream Zanarkand & Submerged Ruins):** Verified & expanded opening sequence in `ffx-tracker.html` — added pink-shirt girl 2× Potions (multi-talk tip), Sinscale targeting/Attack advice, Sinspawn Ammes & Geosgaeno no-KO notes, exact Submerged Ruins water/walkway/circular hall chests (2× Potions, 200 Gil, Hi-Potion, X-Potion, Flint, Ether, Withered Bouquet, Hi-Potion), Klikk Potion warning, Salvage Ship 3× Potions NPC, Al Bhed Primer Vol. I deck location, and Tros boss entry.
- **2026-12-23 (Ch. 1, Sec. 2 — Besaid Island):** Fixed chronological ordering bug (Besaid Cloister of Trials now comes *before* backtracking for Valefor's Energy Blast), added collapsible step-by-step Besaid Cloister solution, added Beach left Antidote chest, Jassu/Keepa/Botta multi-talk free items, Lagoon 3 underwater chests (Phoenix Down, Hi-Potion, Antidotes), Village entrance + west alcove chests, Primer Vol. II location, corrected shop/dog house positions (bottom-left → top-left), and Besaid Docks send-off items (Seeker's Ring, Ether, 400 Gil, 3× Phoenix Downs, plank boy ×2 Remedy).

---

## 1. 🎵 Ocarina Practice Hub (`/tools/ocarina/`)

**Primary Source File:** [`website/templates/layouts/ocarina.html`](file:///home/keel/Project-Atlas-main/website/templates/layouts/ocarina.html)  
**Assets Directory:** [`website/static/images/website-assets/`](file:///home/keel/Project-Atlas-main/website/static/images/website-assets/)

### 1.1 Songbook Melodic Corrections (Active Ocarina Priorities)
- [ ] **Priority #1 (Next Up — #1 Ocarina Backlog Priority): `littleroot` — Littleroot Town (Pokémon R/S/E)**
  - *Location:* `ocarina.html` (temporarily removed from `SONGS` and cleared from `localStorage` in `initSongs()` pending re-transcription)
  - *Issue:* Note pitches and measure groupings in the opening phrases do not accurately match the original Hoenn town theme.
  - *Action Required:* Transcribe authentic GBA soundfont melody into 12-hole Alto C range ($C_5$ to $F_6$), fixing accidentals and note durations, then restore to `SONGS`.
- [ ] **Priority #2 (After Littleroot): `blue-bird` — Blue Bird (Naruto Shippuden OP 3)**
  - *Location:* `ocarina.html` (temporarily removed from `SONGS` and cleared from `localStorage` in `initSongs()` pending re-transcription)
  - *Issue:* Vocal cadence and rhythmic subdivisions in the chorus hook need realignment to match Ikimono-gakari's vocal melody.
  - *Action Required:* Audit note values (`dur: 'q'`, `'e'`, `'h'`), adjust octave leaps for smooth 12-hole breath pressure, then restore to `SONGS`.

---

### 1.2 Visual UI & Asset Modernization

#### A. Emoji to Vector SVG Replacement Plan *(Lower Priority / Backlog — Defer Until Needed)*
- [ ] Replace raw Unicode emojis across the tool navigation with crisp, dark-mode-optimized inline/linked SVGs:
  - Finger Chart tab: Replace `📊` with custom fingering / ocarina grid icon.
  - Live Tuner tab: Replace `🎙️` with a microphone / audio wave SVG.
  - Songbook tab: Replace `📖` with a music book / sheet score SVG.
  - OoT Melodies tab: Replace `🎮` with an N64 controller / Triforce emblem.
  - Practice mode & audio triggers: Replace `▶` and `🎙️` with clean stroke SVGs.

#### B. OoT Melodies SVG Medallions & Symbols *(Completed ✅)*
Initial 5 mapped in `loadOotSong()`:
- `oot-zelda`: `/images/website-assets/royal-crest.svg` ✅
- `oot-epona`: `/images/website-assets/epona.svg` ✅
- `oot-saria`: `/images/website-assets/sarias-Song.svg` ✅
- `oot-minuet`: `/images/website-assets/forest-medal.svg` ✅
- `oot-bolero`: `/images/website-assets/fire-medal.svg` ✅

Additional assets created & sourced in `website/static/images/website-assets/`:
- [x] **`water-medallion.svg`**: Water Medallion (for `oot-serenade` / Serenade of Water) ✅
- [x] **`shadow-medallion.svg`**: Shadow Medallion (for `oot-nocturne` / Nocturne of Shadow) ✅
- [x] **`spirit-medallion.svg`**: Spirit Medallion (for `oot-requiem` / Requiem of Spirit) ✅
- [x] **`light-medallion.svg`**: Light Medallion (for `oot-prelude` / Prelude of Light) ✅
- [x] **`sun.svg`**: Sun emblem / dawn icon (for `oot-sun` / Sun's Song) ✅
- [x] **`master-sword.svg`**: Master Sword icon (for `oot-time` / Song of Time) ✅
- [x] **`storms.svg`**: Windmill / storm cloud icon (for `oot-storms` / Song of Storms) ✅
- [x] **`scarecrow.svg`**: Pierre & Bonooru straw hat icon (for `oot-scarecrow` / Scarecrow's Song) ✅

---

### 1.3 Full Songbook Versions — Ocarina of Time Thematic Arrangements *(Lower Priority / Backlog — Defer Until Needed)*
The current `OOT_MELODIES` dictionary stores only the brief 6-to-8 note warp cue inputs played in-game to trigger warp teleports or cutscenes.

The long-term goal is to compose/add **complete, multi-measure playable pieces** in the main **📖 Songbook tab** for each iconic theme (after `littleroot` and `blue-bird` are done):

- [x] **Ocarina of Time Start Menu / Title Screen Theme** ✅
  - *Structure:* The iconic introductory piano & ocarina duet that plays when the N64 game boots up. Full A and B melodies arranged for Alto C.
- [x] **Saria's Song (Lost Woods Theme)** ✅
  - *Structure:* Extended beyond the opening `F5-A5-B5 F5-A5-B5` cue to include the playful syncopated bridge and looping chorus.
- [x] **Song of Time (Temple of Time Choral Theme)** ✅
  - *Structure:* Extended beyond the 6-note cue into the full solemn Dorian hymn.
- [x] **Song of Storms (Windmill Hut Waltz)** ✅
  - *Structure:* Complete 3/4 waltz arrangement with the rising minor arpeggio loop and harmonic resolve.
- [ ] **Minuet of Forest (Sacred Forest Meadow Theme)**
  - *Structure:* Complete peaceful pastoral progression leading up to the Forest Temple entrance.
- [ ] **Sun's Song (Hyrule Field Daybreak)**
  - *Structure:* Full sunrise fanfare with morning pastoral transition.
- [ ] **Bolero of Fire (Death Mountain Crater)**
  - *Structure:* Full rhythmic bolero movement incorporating the Spanish-style triplet pulses and bass accompaniment line.
- [ ] **Serenade of Water (Water Temple / Lake Hylia Theme)**
  - *Structure:* Arpeggiated flowing cadence reflecting the lake's revival.
- [ ] **Nocturne of Shadow** *(Review needed)*
  - *Evaluation:* Determine if an extended arrangement provides strong musical value, or if the 8-note warp melody is the canonical standalone motif.
- [ ] **Requiem of Spirit** *(Review needed)*
  - *Evaluation:* Determine if a full Gerudo desert / Colossus theme expansion is desired or if keeping the 6-note haunting cue is cleaner.
- [ ] **Prelude of Light** *(Review needed)*
  - *Evaluation:* Determine if an extended 2nd verse arrangement is needed, or if the canonical fanfare cue is self-contained.

---

## 2. 🐉 Dragonwilds Tracker (`/tools/dragonwilds-tracker/`) *(Lower Priority / Backlog — Defer Until Needed)*

- [x] **Dedicated Server Vault Respawn Timer:** Real-time countdown tracking the 72-minute (3 in-game days) core respawn cadence with audio/visual notification. ✅
- [ ] **Interactive Regional Fishing Map:** Sourcing and embedding interactive spot coordinates matching the 5 rod tiers.
- [ ] **Shareable Collection Goal / Supply Log:** Sync URL state mechanism via URL hash / `localStorage`.

---

## 3. 🌐 Project Atlas Infrastructure & Polish *(Lower Priority / Backlog — Defer Until Needed)*

- [x] **Lemon.js Checkout Overlay Integration:** Wire PWYW PDF checkouts directly into tools/articles without page redirects. ✅
- [ ] **Full Autobiography Access Flow:** Transition the `/contact/` mailto gate into an automated Supporter Token / Tally vetting flow.
- [ ] **Mobile Performance & View Transitions:** Audit scroll-driven animations and CWV metrics on low-powered mobile devices.
