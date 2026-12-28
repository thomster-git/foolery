---
stage: "teaser"
id: "bambu-x2d-content-machine-prep"
title: "Turning a Bambu Lab X2D Into a Content Machine: Q1 Prep & Roadmap"
seo_title: "Bambu Lab X2D Prep, Filament Inventory & Q1 Roadmap — Thoms Foolery"
type: "field-note"
status: "published"
access: "public"
author: "Jonathan Thoms"
event_year: "2026"
context: "3D Printing & Workshop Ops"
created: 2026-12-27
updated: 2026-12-27
date: "2026-12-27"
summary: "Documenting our Q1 process for setting up the Bambu Lab X2D (AMS 2 Pro Combo) from scratch—starter filament stocking, pre-sale CAD MSRP print costing, calibration SOPs, livestream workflows, and the 5-stage build roadmap."
seo_description: "Follow the Q1 Bambu Lab X2D setup and content roadmap: starter filament stocking, pre-sale CAD MSRP costing, calibration SOPs, and the 5-stage build queue."
topics:
  - technology
themes:
  - craftsmanship
  - systems-thinking
tags:
  - 3d-printing
  - bambu-lab-x2d
  - workshop
  - cad
  - build-in-public
related:
  - diy-product-photography-sony-a6400-darktable
  - practicing-mixxx-with-a-keyboard-a-mouse-and-a-pile-of-python
---

One of my main Q1 workshop goals is turning our incoming **Bambu Lab X2D (AMS 2 Pro Combo)** into a repeatable, well-documented **content machine**—not just printing random trinkets off the internet, but sharing the entire process from unboxing and material ops to original CAD work, print livestreams, and real-world functional builds.

Rather than waiting for the box to show up and winging it on Day 1, I am staging the entire workflow in the open so anyone following along can see *exactly* which stage we are at and borrow the same checklists and tooling for their own bench.

## Where We Are Right Now: Stage 1 of 5 (Pre-Arrival Prep)

| Stage | Milestone | Status |
| :--- | :--- | :--- |
| **Stage 1** | **Pre-Arrival Prep, Starter Filaments & Costing Tooling** | **In Progress** |
| **Stage 2** | **Unboxing, Calibration & Filament Swatch Library** | Up Next |
| **Stage 3** | **Starter 10 Showcase Projects & Print Livestreams** | Queued |
| **Stage 4** | **Practical & Family Backlog (Reverse-Engineering & Utility)** | Queued |
| **Stage 5** | **Capstone: Modern FIDE-Spec 3D-Printed Chess Set & Custom Board** | Capstone |

## What's Already Locked In (Stage 1)

1. **Dual-Nozzle & AMS 2 Pro Guardrails:** The X2D's split architecture (direct-drive Left main hotend + rear-mounted Bowden Right auxiliary hotend, plus a 65 °C actively heated chamber and AMS 2 Pro active drying) dictates where every material goes. Soft TPU and abrasive CF/wood composites stay on the Left direct-drive path, while dedicated breakaway support material (`Support for PLA/PETG`) lives cleanly on the Right auxiliary nozzle for interface-only layers.
2. **12-Spool Starter Filament Order Placed:** Stocked a balanced mix of camera-friendly `PLA Matte` (Charcoal, Ivory White, Mandarin Orange, Marine Blue), `PLA Basic` (Black, Jade White), `PLA Silk+` (Silver), `PETG Matte` & `PETG Translucent`, `ABS` (Black, for the 65 °C heated chamber), `Support for PLA/PETG`, and `PLA-CF` (Lava Gray).
3. **Pre-Sale CAD MSRP Print Costing:** Built a zero-dependency Python CLI (`print_cost.py`) backed by ISO 1183 polymer densities so every part is quoted by **volume (`CAD/cm³`) at pre-sale replacement MSRP**—never distorted by holiday sales or free gift rolls—plus electricity (`$0.15/kWh`) and 15% NL HST.
4. **New-Spool Arrival SOP & Swatch Tiles:** Every incoming spool gets weighed, logged into CSV inventory, dried if needed, and paired with a standardized **5 g sample swatch tile** so future color/finish matching (like reverse-engineering hardware) happens under real daylight instead of guessing from product photos.

## What Comes Next

Once the X2D lands on the bench, **Stage 2** kicks off with baseline clearance/tolerance gauges, dual-nozzle offset checks, PETG desiccant pods for the AMS 2 Pro, and our first sample tiles. From there we'll work through the **Starter 10** (a mix of fun/cute stream prints, bench utility, and dual-nozzle showcases), tackle the **family & functional backlog** (Switch cartridge holder, magnetic Tonies container, reverse-engineered window handle via Xbox Kinect scan + digital calipers), and culminate in our **Capstone FIDE 2026 tournament-spec weighted chess set** pairing the X2D with laser-cut felt pads from the xTool S1.

I'll keep the live stage status updated on [/now/](/now/) as we move from pre-arrival prep into live prints.
