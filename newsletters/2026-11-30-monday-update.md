# Thoms Foolery Monday Dispatch — Release v1.9.0

**Subject:** Patch Notes: v1.9.0 (Two New Essays on Low Support Needs & Ms. Rachel's Activism, "Scorebook & Riven Slate" Site Redesign, 5th Workbench Graph Pillar, Redesigned /wishlist)  
**Description:** Publication of two new essays (The Quiet Cost of "Low Support Needs" and When Mister Rogers Gets an Instagram Account), a complete "Scorebook & Riven Slate" typography and color overhaul, Workbench added as the 5th Knowledge Graph pillar, a restored and redesigned /wishlist page, and site-wide layout and Fitness Hub updates.  
**Date:** Monday, November 30, 2026  
**From:** Jonathan Thoms (thomsfoolery.com)

---

Hey everyone,

Happy Monday! Today marks **Release v1.9.0**—wrapping up everything we’ve written, redesigned, and shipped across the garden since `v1.8.0` on November 23.

This week was a big one on both the writing and visual identity fronts. We published two brand-new long-form essays—***The Quiet Cost of "Low Support Needs"*** (examining how high-masking autistic adults learn to stop asking for accommodations when reasonable requests get treated like being difficult) and ***When Mister Rogers Gets an Instagram Account: Why Ms. Rachel's Activism Lands So Poorly*** (launching our new **Culture & Media** topic hub). Alongside the new writing, we gave the entire website a ground-up visual identity overhaul—replacing the cool Tailwind-slate template look and rounded `Outfit` font with a warmer, sharper **"Scorebook & Riven Slate"** design system built around `Newsreader`, `IBM Plex Sans`, `IBM Plex Mono`, un-boxed essays, and a re-inked cartographic Knowledge Graph. We also added **Workbench** as the 5th pillar on the Knowledge Graph and restored `/wishlist/` with a clean, context-first redesign.

Here is the complete breakdown of everything that has landed in **v1.9.0** since `v1.8.0`.

---

## 1. New Published Essay: *The Quiet Cost of "Low Support Needs"* (`/articles/the-quiet-cost-of-low-support-needs.html`)

There is a stubborn paradox in how people respond to autism: the better someone is at explaining what they need, the less patience people often have for giving it to them. Starting from a sharp one-minute clip by autism advocate and therapist Kaelynn Partlow, this essay looks at the silent aftermath of that friction:

* **The Missing Third Perspective:** Partlow contrasts an autistic person who cannot verbalize discomfort (met with warmth) against someone who politely asks for a small adjustment (brushed off as difficult). This essay introduces the third person missing from the frame—the person who *used* to speak up, ran the social math after enough sighs and eye-rolls, and learned to white-knuckle overwhelm in silence.
* **Workplace Rigidity & The Double Trap:** Walks through a real-world workplace scenario—an exhausted employee asking calmly for a later start time and partial remote work while juggling young kids and returning-to-work logistics—and unpacks why nobody should have to disclose a formal diagnosis (which many high-masking adults don't even have yet) just to have practical flexibility taken in good faith.
* **Who "Low Support Needs" Actually Measures:** Draws on Adam Walton's observation (*"Low support needs autism doesn't mean I experience my symptoms mildly, it means you do"*), notes that the DSM-5's lowest tier is literally Level 1 **"requiring support,"** and connects years of invisible masking to **autistic burnout** (Dora Raymaker, 2020).
* **Building Flexibility In First:** Closes with a practical shift—noticing how we react the *first* time someone asks for a small adjustment, and building breathing room into classrooms, teams, and family routines before silence hardens into scar tissue.

👉 **Read the full essay:** [thomsfoolery.com/articles/the-quiet-cost-of-low-support-needs.html](https://thomsfoolery.com/articles/the-quiet-cost-of-low-support-needs.html)

---

## 2. New Published Essay & Topic Hub: *When Mister Rogers Gets an Instagram Account* (`/articles/when-mister-rogers-gets-an-instagram-account.html`)

Alongside a brand-new **`Culture & Media`** topic hub (`/topics/culture-and-media.html`), this essay examines why Rachel Griffin Accurso (Ms. Rachel)—who has raised real humanitarian funds for children and kept her toddler shows strictly apolitical—nonetheless triggered quiet fatigue among sympathetic parents during November 2026:

* **The Backlash That Hardened the Frame:** Traces two years of political heat—from her 2024 Save the Children fundraiser and $1M PCRF match to aggressive watchdog campaigns—and how absorbing constant bad-faith attacks can flatten every raised eyebrow into "arguing against saving children."
* **The Paradox of Post-Risk Activism:** Examines her candid remark on *Hasan Minhaj Doesn't Know* (*"We made enough money for our lives, so I can say anything I want"*) and pinpoints where admiration curdles: the moment financial invulnerability shifts from speaking your mind to crowdsourcing weekly Instagram unfollow and loyalty campaigns against peers.
* **Escalating Into Burnout:** Holds two simultaneous truths side by side—humanitarian suffering in Gaza has continued relentlessly past the October 2025 ceasefire, *and* the Western public's emotional bandwidth after three years of social-media crossfire is nearly spent.
* **The Caregiver Contract & The Mister Rogers Misread:** Revisits Fred Rogers' November 1983 *Neighborhood* "Conflict" arc during Cold War nuclear anxiety to show why the comparison breaks down. Rogers used containment and allegory (King Friday XIII mistaking a bridge for bombs) to offer steadiness—the exact opposite of Instagram's escalation engine.

👉 **Read the full essay:** [thomsfoolery.com/articles/when-mister-rogers-gets-an-instagram-account.html](https://thomsfoolery.com/articles/when-mister-rogers-gets-an-instagram-account.html)  
👉 **Browse the new topic hub:** [thomsfoolery.com/topics/culture-and-media.html](https://thomsfoolery.com/topics/culture-and-media.html)

---

## 3. Site-Wide Visual Identity Overhaul: "Scorebook & Riven Slate" (`/`, `/articles/`, `/tools/`, `/store/`, `/start/`)

Even after our `v1.8.0` layout cleanup, the site's surface palette and typography still carried the unmistakable fingerprints of default AI-generated templates (Tailwind's cool blue-slate `#F8F9FA` / `#0F172A`, geometric `Outfit` everywhere, a 24px dot-grid, and glowing neon cyan/indigo remnants). In `v1.9.0`, we replaced that entire layer with a tactile identity drawn from our actual physical materials—scorebook paper, Newfoundland riven slate, kiln copper, and drafting ink:

* **Warm Scorebook Light & Riven Slate Dark:**
  * **Light Default:** Unbleached warm scorebook paper (`#F5F1E8`), cream vellum surfaces (`#FAF8F3`), warm book-endpaper footers (`#EBE4D6`), ledger borders (`#DCD4C4`), and deep sumi/charcoal ink (`#181613` / `#292621`).
  * **Dark Toggle:** True mineral charcoal and riven slate (`#141311` / `#1D1B18` / `#35312B`—zero cool blue-navy tint), warm parchment text (`#F4F0E8`), and forge copper (`#E57A44`), backed by a synchronous `<head>` theme loader so dark-mode visitors never get a white flash on page navigation.
  * **Verified WCAG AA Contrast:** All light and dark foreground/background pairs were checked against `a11y-audit.js` with **0 contrast findings**.
* **New Typography Trio (`Newsreader` + `IBM Plex Sans` + `IBM Plex Mono`):** Paired optical-size **`Newsreader`** serif for titles, pull-quotes, and italic essay ledes with **`IBM Plex Sans`** for crisp body copy and dense tool controls and **`IBM Plex Mono`** for dates, version stamps, and code blocks—using `font-size-adjust: from-font` to keep fallback metrics stable during load.
* **Un-Boxed Essays & Sharper Chrome:** Removed the 24px CSS dot-grid background on `body`, un-boxed long-form `<article>` essays so they read directly on the paper/slate stock at a clean `76ch` measure instead of inside 16px drop-shadow cards, removed gradient-clipped header/hero titles, tightened pill badges into crisp `3px` monospace index stamps, and replaced UI emojis (`🌙`/`☀️`, `✉️`, `⏱️`, `📢`, `🌱`, `🎙️`, `🕸️`) with monochrome `currentColor` SVG icons.
* **Re-Inked Brand Mark & Cartographic Knowledge Graph:** Re-inked `logo.svg`, `favicon.svg`, and the Knowledge Graph canvas from neon cyan/indigo/purple glows into a cohesive cartographic palette (**Kiln Copper**, **Atlantic Drafting Teal**, **Spruce Moss**, **Aged Brass**, and **Garnet**) with subtle survey pinholes and graphite gridlines.

👉 **See the new look live:** [thomsfoolery.com](https://thomsfoolery.com)

---

## 4. 5th Knowledge Graph Pillar ("Workbench") & Restored `/wishlist/` (`/graph/` & `/wishlist/`)

* **Workbench Added as 5th Knowledge Graph Pillar (`/graph/` & `/`):** Expanded the primary Knowledge Graph from 4 pillars to 5—adding **Workbench** alongside *Articles*, *Tools*, *Interests*, and *Professional Resume* to bring `/now/`, `/uses/`, `/wishlist/`, `/store/`, and `/contact/` directly into the spatial map, plus new cross-pillar links tying both `v1.9.0` essays into the broader graph. We also centered the homepage hero intro with quick direct-jump links.
* **Restored & Redesigned `/wishlist/` (`/wishlist/`):** Rebuilt `/wishlist/` into a clean two-tier directory with real context behind every pick (and direct, non-affiliate product links):
  * **Active Wishlist (3 items):** The paired **Intel Core i9-13900K** + **MSI MAG Z690 TOMAHAWK WIFI DDR4** Proxmox server rebuild (preserving 128GB of DDR4-3200 RAM after the bent-pin cooler incident) and the **Hercules DJControl Inpulse 500** 2-deck DJ controller.
  * **Ideas & Research (5 items):** Rural cell phone boosters, a DIY piezo electronic drum kit build, a freeze dryer, Sennheiser HD 25 closed-back monitoring headphones, and a Shure SM7B.

👉 **Browse the redesigned wishlist:** [thomsfoolery.com/wishlist/](https://thomsfoolery.com/wishlist/)  
👉 **Explore the 5-pillar graph:** [thomsfoolery.com/graph/](https://thomsfoolery.com/graph/)

---

## 5. Site-Wide Polish, Navigation Alignment & Fitness Hub Data Updates (`/tools/`, `/interests/`, `/resume/`, `/contact/`, `/tools/fitness/`)

* **Directory, Accordion & Resume Refinements:** Cleaned up CSS specificity conflicts on the homepage Changelog and `/tools/` directory rows, restored collapsible accordions on `/interests/` (collapsed by default with expand/collapse controls), and sharpened role sub-headings on `/resume/`.
* **Static Page & Sitemap Sync:** Unified header/footer markup, theme persistence, and navigation across standalone static pages (`/store/`, `/contact/`, and tool sub-pages), fixed sitemap drift, and connected orphaned article tags to graph nodes.
* **Fitness Hub Data Refresh (`/tools/fitness/`):** Updated the built-in grocery and recipe databases and refreshed the bundled Fitness Hub assets.

---

Until next Monday,  
**Jonathan Thoms**  
[thomsfoolery.com](https://thomsfoolery.com)
