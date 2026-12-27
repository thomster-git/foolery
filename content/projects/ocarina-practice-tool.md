---
stage: "teaser"
type: "project"
id: ocarina-practice-tool
title: "Building a Browser-Native Ocarina Pitch Tuner with Web Audio Autocorrelation"
status: active
created: 2026-09-21
summary: "Engineering case study: building a browser-native ocarina pitch tuner with Web Audio API autocorrelation, hysteresis smoothing, and data-driven SVG fingering charts."
tags:
  - web-audio-api
  - javascript
  - tools
  - ocarina
  - interactive
topics:
  - technology
  - music
themes:
  - systems-thinking
  - craftsmanship
  - creativity
  - curiosity
related:
  - project-atlas
github_url: https://github.com/JonathanThoms/ocarina-practice-tool
demo_url: /tools/ocarina/
demo_label: Open the Free 12-Hole Ocarina Practice Suite →
---

> [!TIP]
> **Looking to play right now?** Jump straight into the free **[12-Hole Alto C Ocarina Practice Suite](/tools/ocarina/)**—no account, no downloads, and all microphone audio stays 100% on-device.
> Quick jumps: **[Interactive 12-Hole Fingering Chart](/tools/ocarina/#chart)** · **[Live Microphone Pitch Tuner](/tools/ocarina/#tuner)** · **[Zelda & Studio Ghibli Songbook](/tools/ocarina/#songs)** · **[Playable Ocarina of Time Melodies](/tools/ocarina/#oot)**.

This engineering case study walks through how I built the **[Ocarina Practice Suite](/tools/ocarina/)** in vanilla JavaScript, the Web Audio API, and data-driven SVGs. Instead of shipping static fingering PNGs or sending audio to a backend, the app handles real-time breath-curve pitch detection and cross-fingering diagram rendering completely client-side.

## Core Features

### 1. The Real-Time Pitch Tuner
Learning breath control on the ocarina is notoriously difficult, as the pitch bends significantly based on how hard you blow into the instrument. To solve this, I built a **[live microphone pitch tuner](/tools/ocarina/#tuner)** directly into the browser.
- Uses the **Web Audio API** and `navigator.mediaDevices.getUserMedia` to capture microphone input strictly on-device (nothing is recorded or transmitted).
- Implements an **autocorrelation algorithm** (similar to YIN) to detect pitch frequencies with high accuracy across the Alto C range (`A4`–`F6`), even from raw mic input.
- Features a **smoothed rolling average** and hysteresis filter to prevent the needle from jumping erratically.
- Provides visual feedback (cents sharp/flat) so players can dial in their breath curve and embouchure in real time.

### 2. Dynamic 12-Hole Alto C Fingering Charts
Most ocarina charts online are static images that use standard linear layouts, which don't map well to specific physical instruments (especially those requiring cross-fingering for sharp/flat notes).
- The **[interactive 12-hole Alto C fingering chart](/tools/ocarina/#chart)** uses a central `FINGERINGS` JavaScript array as a single source of truth for the physical instrument.
- SVGs are generated dynamically via JavaScript `renderHoleSVG()`, turning binary arrays (`[1, 1, 0, ...]`) into crisp, visually accurate ocarina diagrams.

### 3. Zelda & Studio Ghibli Songbook + Playable OoT Melodies
Rather than hunting through broken image tabs, the suite includes a **[Zelda & Studio Ghibli songbook](/tools/ocarina/#songs)** with synchronized SVG fingerings alongside a **[playable Ocarina of Time melody mode](/tools/ocarina/#oot)** complete with N64 controller button prompts and a transparent OBS stream overlay mode.

## Technical Philosophy

This tool encapsulates my philosophy of building "systems" rather than static pages. By separating the data layer (the fingering truth table) from the presentation layer (the SVG rendering), any updates to a specific note instantly propagate through the entire application, including the fingering chart, tuner readout, and songbook.

Ready to practice? **[Launch the 12-Hole Ocarina Practice Suite →](/tools/ocarina/)**
