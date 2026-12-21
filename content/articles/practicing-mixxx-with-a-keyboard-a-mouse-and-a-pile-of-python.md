---
stage: "teaser"
id: "practicing-mixxx-with-a-keyboard-a-mouse-and-a-pile-of-python"
title: "Practicing Mixxx With a Keyboard, a Mouse, and a Pile of Python"
type: "article"
status: "published"
access: "public"
author: "Jonathan Thoms"
created: 2026-12-02
updated: 2026-12-04
date: "2026-12-02"
summary: "I have wanted to DJ since I was a teenager, with no controller, no scene and no one to learn from. So I built a practice rig for Mixxx out of a keyboard layout, a mouse and a pile of Python."
topics:
  - music
  - technology
themes:
  - curiosity
  - creativity
  - craftsmanship
  - growth
tags:
  - djing
  - mixxx
  - python
  - music-production
  - self-taught
  - linux
related:
  - dj-control-inpulse-500
  - sennheiser-hd25
  - ocarina-practice-tool
  - project-atlas
seo_title: "Practicing Mixxx With a Keyboard, Mouse & Python"
seo_description: "No DJ controller, no local scene, and no mentor—so I built a Mixxx DJ practice rig out of a custom keyboard layout, a mouse, and Python scripts."
---

I bought my first DJ controller when I was 15. It was a hundred-dollar starter model, and I enjoyed it far more than I knew what to do with.

That has more or less been the story ever since. DJing is a small interest that has never gone away. Every few years I pull something up, mix two songs badly, enjoy myself far more than I expected, and then put it back down. I've dabbled for years without ever getting meaningfully better.

The reasons are boring and practical. I don't know any DJs. There is no scene near me, no friend with a pair of turntables, no one to stand next to and watch for ten minutes. Nobody has ever told me what I'm doing wrong, which means I can't tell either. I'm a long way from anywhere where this is a normal thing to learn, and right now I don't even have a controller to practice on.

What I do have is a laptop, a mouse, a lot of music, and a habit of building systems when I can't find the thing I need. So this is a write-up of the practice rig I put together for [Mixxx](https://mixxx.org), the open-source DJ software I've been learning. It uses no controller at all: a keyboard layout I can learn with my fingers, and a handful of Python scripts that do the boring prep work for me.

None of this replaces real hardware. It does let me stop waiting for it, and I can find out which parts I actually enjoy while I wait. I'll get to what I think the hardware changes at the end.

---

## 1. The Keyboard Fingering Cheat Sheet

![Mixxx keyboard shortcuts cheat sheet showing Deck 1 keys in blue on the left hand and Deck 2 keys in orange on the right hand](/images/articles/mixxx-keyboard-shortcuts.jpg)

Mixxx's default keyboard mapping already splits the keyboard into two halves. The left hand runs **Deck 1** and the right hand runs **Deck 2**. My cheat sheet just makes that split visible. Blue keys belong to Deck 1, orange keys belong to Deck 2, and grey keys aren't used. It's also my desktop wallpaper, so I see it every day.

| Action | Deck 1 (left hand) | Deck 2 (right hand) |
| :--- | :---: | :---: |
| Play / Pause | `D` | `L` |
| Cue (stutter / return) | `F` | `;` |
| Sync | `1` | `6` |
| Headphone cue (PFL) | `T` | `Y` |
| Hotcues 1–4 | `Z` `X` `C` `V` | `M` `,` `.` `/` |
| Beatloop on / off | `Q` | `U` |
| Loop halve / double | `W` / `E` | `I` / `O` |
| Loop roll (hold) | `Shift+Q` | `Shift+U` |
| Exit / reloop | `4` | `9` |
| Low-EQ kill (bass swap) | `B` | `N` |
| Filter on / off | `5` | `0` |
| Crossfader left / right | `G` / `H` (shared) | |

**Why the layout works:**

- **The two decks mirror each other.** `D`→`L`, `F`→`;`, `Z X C V`→`M , . /`, and `B`→`N` all sit in the same position on each hand. Once the left hand is learned, the right hand follows.
- **The home row is transport.** Play and Cue sit under the strongest fingers, so the most frequent actions need the least movement.
- **`B` and `N` are next to each other.** They are the Low-EQ kills, so one tap on both swaps the basslines of two decks at the same instant. This is the zero-mouse bass swap, and it's the one move a single-cursor setup can't do any other way.
- **Hotcues are a row.** The bottom rows `Z X C V` and `M , . /` map to Hotcues 1–4, left to right, the same way each time.

I checked the bindings against Mixxx's shipped `en_US.kbd.cfg` (Mixxx 2.5.x). The full table, including beatjump, nudge and rate keys, lives in my own workflow notes, which I'm keeping outside the site for now.

### The one-cursor rule

With a single mouse, the rule I drill is: **the keyboard handles rhythm and the mouse handles sweeps.**

1. Pre-stage the incoming deck with the mouse (EQ and filter) *before* hitting play.
2. Use keys for anything that has to land on beat 1: Play, Hotcues, Loops, and the `B`+`N` swap.
3. Use the mouse for slow moves: volume faders and filter sweeps.

My practice drill is one transition (*One More Time* → *Music Sounds Better With You*) repeated in three 10-minute rounds. Round 1 is phrase entry with a loop safety net. Round 2 adds the `B`+`N` bass swap. Round 3 adds a mouse-only filter exit. I also keep eight themed mini-sets, each with a step-by-step keyboard and mouse playbook for every transition.

---

## 2. The Scripts

All the scripts live in a `scripts/` folder and are plain Python run from the workspace root. They share one source of truth, `data/catalog.json`.

The pipeline looks like this:

- **Library:** the FLACs in `tracks/` and Mixxx's own database feed `dj_catalog.py`, which writes `catalog.json`.
- **Lyrics:** `fetch_lyrics.py` reads the catalog and writes synced `.lrc` files into `data/lyrics/`.
- **Pairings:** `wordplay_finder.py` reads the catalog and the lyrics to rank track pairs.
- **Notes:** `export_obsidian.py` turns those pairings into one Obsidian card per track.
- **Cues:** `analyze_structure.py` reads the audio and the lyrics, then writes cue points straight back into Mixxx's database.

### `dj_catalog.py`: the library's source of truth

**What it does:** It scans `tracks/`, merges my planned and downloaded track lists, and imports BPM, key, rating, comment and colour from Mixxx's SQLite database. It writes everything to `data/catalog.json`. It can also write clean Vorbis tags (`BPM`, `INITIALKEY`, `GROUPING`, `COMMENT`, `FMPS_RATING`) back into the FLACs, and convert keys between Camelot, Open Key and musical notation.

**How:** Mixxx stores its analysis in `mixxxdb.sqlite`, so I read the database directly. Tag writing uses `mutagen`. `--dry-run` previews every change first, and tracks that aren't on disk yet are skipped.

**Why it helps:** Every other script gets BPM and key from the catalog, so they all agree with what Mixxx shows on screen. Ratings (E1–E5) mean dancefloor energy, and `#hashtags` in the Comment field (`#CleanIntro`, `#LiveDrummer`, `#SingAlong`) turn Mixxx's search bar into a multi-axis crate builder.

The library layout supports this. Files live in four flat BPM folders and never move, because Mixxx tracks files by path. If a file moves, its hotcues and beatgrids are orphaned. Genre and vibe organisation lives in Mixxx virtual crates and tags instead.

### `fetch_lyrics.py`: timestamped lyrics for every track

**What it does:** It downloads synced `.lrc` lyrics (and plain text as a fallback) from [LRCLIB](https://lrclib.net) into `data/lyrics/`. It works on planned tracks before the audio is downloaded, and can optionally embed lyrics into the FLAC tags.

**How:** It makes an exact-match API query and falls back to a search with fuzzy title matching.

**Why it helps:** Timestamped lyrics tell me exactly when vocals come in, which both of the next two scripts depend on. I have synced lyrics for 158 of my 160 tracks.

### `wordplay_finder.py`: finding transitions that make sense in both sound and words

**What it does:** It ranks track pairs by how well they mix musically and how well they connect lyrically. It reports shared hooks with `[mm:ss]` cues, for example "this line in song A at 1:12 echoes that line in song B at 0:20".

**How:** Each pair gets two scores.

- *Musical score:* Camelot-wheel compatibility (exact key, relative major/minor, ±1, +2 energy boost, +7 mood shift) combined with BPM distance. The BPM check also tries 2× and ½× tempo, so 86 BPM ↔ 172 BPM counts as a half-time flip rather than a mismatch.
- *Lyrical score:* shared multi-word phrases and DJ anchor words (stop-words removed, chorus lines boosted), TF-IDF similarity across the full lyrics, and shared-artist bonuses.

The two scores are blended. If a pair has a lyrical hook, it's weighted 55% lyrical and 45% musical. Otherwise it's mostly musical.

**Why it helps:** Choosing what to play next is the part of practice that wastes the most time, and it's the part I'd normally ask another DJ about. The script gives me a ranked list of natural pairings and the exact moment for the lyrical hook. Flags like `--harmonic-only`, `--cross-crate-only`, `--half-time-only` and `--max-bpm-pct` narrow it to what I'm practicing. `--track "September"` lists the best next tracks from one song, and `--phrase "tonight"` finds every song containing a lyric.

### `export_obsidian.py`: a visual map of the library

**What it does:** It writes one Markdown card per track into `docs/tracks/`, with BPM, Camelot key, energy and clickable `[[wikilinks]]` to the best next tracks.

**How:** It calls `wordplay_finder` for the best harmonic and lyrical neighbours and writes the results as Obsidian-compatible notes with YAML front matter, plus an index by BPM, vibe and key.

**Why it helps:** Open `docs/` as an Obsidian vault and Graph View shows tracks clustered by key, tempo and wordplay. I can plan a 30–60 minute set by following links, before touching Mixxx.

### `analyze_structure.py`: Mixxx cue points, generated automatically

This is the heaviest script and probably the most useful. Setting hotcues by hand across 160 tracks would take days. The script marks up each track's structure and writes the cues straight into Mixxx.

**What it does:** For each track it works out the song structure (intro, verse, pre-chorus, chorus, bridge, instrumental, outro), counts the bars in each section, and flags loopable clean sections. It then writes this into Mixxx as:

- native **Intro** and **Outro** waveform regions,
- colour-coded **hotcues**, labelled like `Intro (16b • Loop)` or `Chorus 1 (24b)` (cyan = intro, blue = verse, yellow = build, red = chorus/drop, green = instrumental, purple = bridge, orange = outro),
- up to two **saved loops** over the cleanest 4- or 8-bar intro/outro/instrumental sections.

**How:**

1. **Structure.** The [SongFormer](https://huggingface.co/ASLP-lab/SongFormer) model labels the sections.
2. **Beat grid.** [Beat This!](https://github.com/CPJKU/beat_this) finds beats and downbeats. The script estimates BPM and meter, and repairs gaps where the tracker lost the beat (quiet intros, ambient breakdowns), so bar counts stay accurate.
3. **Snapping.** Section boundaries are snapped to the nearest downbeat and tiny fragments are merged, so every cue lands right on the beat (bar 1 of each section) rather than needing manual pre-cue offsets.
4. **Phrase check.** Sections that aren't 4/8/16/24/32/48/64 bars get a `!` (for example `6b!`) as a warning that the arrangement is odd.
5. **Vocal check.** The synced lyrics from `fetch_lyrics.py` are cross-referenced. If an intro is clean, it gets a `Loop` tag, and if vocals start early, it shows `Voc @ b3`.
6. **Loopability.** An audio-energy check scores how steady each clean section is. Only steady sections qualify for saved loops.
7. **Write.** The script converts everything to Mixxx's cue format and writes directly to `mixxxdb.sqlite`.

Safety matters here because I'm editing a live database. The script refuses to write while Mixxx is running. It makes a timestamped `.bak` copy of the database before every write. `--dry-run` previews each cue first. `--keep-existing-cues` skips tracks I've already cued by hand.

Results are cached per track in `data/structure/*.json`, and I have already analyzed and synced 157 tracks straight into Mixxx. Inference runs on CPU (about 3 minutes per track in the sample I checked), so I do it once and re-export cheaply from the cache with `--export-only`. An optional `--layout dj4` pins hotcues 1–4 to Intro / First Verse / Main Chorus / Outro, the same four slots as my keyboard layout.

**Why it helps:** Every track now opens in Mixxx with the same colour-coded roadmap already sitting on the waveform, snapped right on the beat. The cues are in the same slots as the keys on the cheat sheet, and the bar counts tell me when to bring the next track in. The `Loop` flags show where I can safely hit `Q` or `U` to buy time. Practice time goes to mixing instead of marking up tracks.

> **Caveat:** The structure model is a neural net, so it isn't perfect. Treat the cues as a very good first draft, and fix the odd one by hand. This is why I keep `--dry-run` and the backup in the loop.

---

## 3. Putting It Together

A new-track routine looks like this:

```bash
# 1. Drop FLACs into tracks/01–04, analyze in Mixxx (BPM, key, ReplayGain), then:
python3 scripts/dj_catalog.py --mixxx-db ~/.mixxx/mixxxdb.sqlite --summary

# 2. Lyrics, bridges, Obsidian cards
python3 scripts/fetch_lyrics.py
python3 scripts/wordplay_finder.py --top 25 --harmonic-only
python3 scripts/export_obsidian.py

# 3. Structure + cues (Mixxx closed). Preview first, then write.
.venv-mir/bin/python scripts/analyze_structure.py --all
.venv-mir/bin/python scripts/analyze_structure.py --export-only --mixxx-db auto --dry-run
.venv-mir/bin/python scripts/analyze_structure.py --export-only --mixxx-db auto --write-mixxx
```

Then I open Mixxx, load a deck, and run a practice mini-set using the keys from the cheat sheet. `Ctrl+R` records the run so I can listen back, which is as close as I get to having someone else's ears on it.

## Why it works

- **Muscle memory.** The mirrored left/right layout means one set of finger movements covers both decks.
- **No guessing about the music.** BPM, key, structure and lyrics are all computed ahead of time, so practice time is spent on technique.
- **Safe by design.** Files never move, database writes have previews and backups, and the Python scripts only read from Mixxx's database except for the structure-cue step.
- **Everything is plain files.** The catalog is JSON, the docs are Markdown, and the scripts are Python. I can inspect, version and rerun any of it.

---

## What the Controller Changes

I want to be honest about the limits of all this. A keyboard can teach me where the buttons are and when to press them. It can't teach me feel.

The things that make a mix sound good are mostly physical. Riding an EQ knob while the bass swaps over, easing a pitch fader a hair at a time to keep two tracks locked, nudging a jog wheel when a beat drifts, moving a crossfader with some intent behind it. I can't practice any of that with `B` and `N`. I have been drilling the structure of mixing, and the touch is still missing.

That's why a controller sits at the top of my [wishlist](/wishlist/#dj-control-inpulse-500). It's the Hercules DJControl Inpulse 500, a two-deck controller at about $440. After looking around, it seems to have the build quality, a proper dedicated mixer layout, and the hands-on controls I'd need. I'm not after the most gear. I want something that lets me learn real skills and find out whether DJing is worth putting real time and money into. If I get a good pair of closed-back headphones for cueing later, the Sennheiser HD 25 on the same list is the one I'd look at first.

What I like about the way I've been practicing is that none of it gets thrown away. The catalog, the cues on every waveform, the mini-sets, and the sense of where a phrase starts and ends all carry over to hardware, because they live in Mixxx and not in the keyboard. The shortcuts I've been learning today turn into buttons and pads on a controller. The part I haven't learned yet is the part with knobs.

I don't know how far this goes. I've been a casual DJ for most of my life without a teacher, a scene, or anyone to compare notes with, and that may be a big part of why I've stayed one. I do know that I'd rather arrive at the controller already knowing my music and my cues than start from zero. So for now it's a keyboard, a mouse, a pile of Python, and a wishlist item waiting for its turn.

*Tools: Mixxx 2.5 on Fedora Linux, Python, mutagen, LRCLIB, SongFormer, Beat This!, Obsidian.*
