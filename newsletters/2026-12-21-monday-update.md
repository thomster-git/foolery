# Thoms Foolery Monday Dispatch — Release v1.12.0

**Subject:** Patch Notes: v1.12.0 (4 New Essays, Wisdom Teeth Field Note, Interactive Gaming Timeline on /interests/, Populated /themes/ & /topics/, 10 Tool Guides & FAQs, F1 Share Links & Major SEO Overhaul)  
**Description:** Publication of four new essays (18 Docker Containers on 4GB RAM, Designing Business Networks Assuming Your Firewall Fails, The Privilege of the Punchline, and Wanting to Be Part of the Room), a new Wisdom Teeth Removal Field Note, an interactive Gaming Era Timeline on /interests/, populated /themes/ and repaired /topics/ hubs, below-the-fold guides + FAQPage schema across 10 interactive tools, F1 shareable scenario URLs, homepage tool cards, and Cloudflare Pages SEO & security hardening.  
**Date:** Monday, December 21, 2026  
**From:** Jonathan Thoms (thomsfoolery.com)

---

Hey everyone,

Happy Monday—and happy Winter Solstice! Today marks **Release v1.12.0**, wrapping up one of the biggest weeks on the site since `v1.11.0` on December 14.

On the writing side, **four new essays** and **one new Field Note** went live—spanning a 4 GiB RAM homelab running 18 Docker containers, resilient network architecture built assuming your firewall fails tomorrow, late-diagnosed AuDHD perspectives on in-group humor and social misreads, and a candid first-hand walkthrough of getting four impacted wisdom teeth removed under IV sedation. Across the site itself, `/interests/` gained an interactive overlapping **Gaming Era Timeline**, `/themes/` and `/topics/` are now fully populated and wired into the Knowledge Graph, and the Live Broadcast Hub updated to `thomsfooiery` with holiday schedule notes. Finally, we completed a sweeping **SEO, security, and tool-usability pass**: extensionless canonical URLs and 301 redirects on Cloudflare Pages, strict HSTS and `security.txt`, a **Popular Interactive Tools** grid right on the homepage, shareable URL state on the F1 Championship Calculator, and below-the-fold guides, FAQs, and structured data across **10 flagship tools**.

Here is the complete breakdown of everything shipped in **v1.12.0** since `v1.11.0`.

---

## 1. Four New Published Essays (+ Custom OG Cards)

* ***Eighteen Containers on Four Gigs of RAM: Turning a $50 Mini PC Into a Private Homelab*** — How a headless dual-core mini PC running minimal Debian 13 sits in parallel on the LAN as an **AdGuard Home** DNS resolver and network-wide ad blocker, while quietly hosting **18 Docker containers** (including Caddy wildcard LAN HTTPS, uptime monitoring, household apps, and media servers) with zero exposed public ports.  
  👉 [thomsfoolery.com/articles/eighteen-containers-on-four-gigs-of-ram](https://thomsfoolery.com/articles/eighteen-containers-on-four-gigs-of-ram)
* ***Why I Would Design Business Networks Assuming Your Firewall Fails Tomorrow*** — Why AI-assisted reconnaissance has broken traditional break-fix IT, and how to architect resilient business infrastructure with air-gapped core networks, separated internet paths, zero standing admin privileges, behavioral endpoint monitoring, and a ticket culture that logs fleeting "nothing" blips to anchor post-incident forensic timelines.  
  👉 [thomsfoolery.com/articles/designing-business-networks-assuming-your-firewall-fails](https://thomsfoolery.com/articles/designing-business-networks-assuming-your-firewall-fails)
* ***The Privilege of the Punchline*** — Examining why ironic reclamation of schoolyard ableist labels ("sped-phones") lands cleanly when you've already cleared the hurdle of shame with early support, while pulling the rug back out for late-diagnosed AuDHD adults who are still doing the fragile work of giving themselves permission to use visible accommodations.  
  👉 [thomsfoolery.com/articles/the-privilege-of-the-punchline](https://thomsfoolery.com/articles/the-privilege-of-the-punchline)
* ***Wanting to Be Part of the Room: Silence, Small Talk, and Misread Signals in AuDHD*** — Looking closely at social fatigue, rejection sensitivity, and the gap between wanting to belong in a conversation and how silence or directness gets misread by everyone else in the room.  
  👉 [thomsfoolery.com/articles/wanting-to-be-part-of-the-room](https://thomsfoolery.com/articles/wanting-to-be-part-of-the-room)

---

## 2. New Field Note: *Four Impacted Wisdom Teeth Out in One Go: A First-Hand Walkthrough*

Going back to the dentist after 10+ years because my kid started going—and walking out with a same-day consult and IV-sedation extraction for four impacted wisdom teeth (including one completely horizontal). Written as the honest, practical patient walkthrough I wished existed beforehand: the 1–5% nerve warning, waking up briefly mid-procedure without pain, the four-hour ride home, living on blended soups and pudding for a full week (and why you should never skip adding water to condensed butter chicken soup), and the calcium-buildup vs. cavity genetic lottery.

👉 **Read the Field Note:** [thomsfoolery.com/field-notes/wisdom-teeth-removal-first-hand](https://thomsfoolery.com/field-notes/wisdom-teeth-removal-first-hand)

---

## 3. Site Upgrades: Interactive Gaming Timeline, Populated `/themes/` & `/topics/`, `/now/`, `/wishlist/` & `/live/`

* **Interactive Gaming Era Timeline & Updates (`/interests/` & `/now/`):** Replaced the linear video game console list on `/interests/` with a resume-style interactive **Gaming Era Timeline** supporting overlapping years across SNES, Game Boy Color (1999), N64 (2000), PS2, Xbox 360, and the laptop/Mac/Xbox One/PC gaming eras, plus updated Formula 1 (`OP81` / McLaren) and sports notes. Updated `/now/` with the current Whiteboard projects (3D printer materials research, laser workspace SOP & material calibration reboot, repurposing an old Mac) and Playing Now shelf (*GTA 6*, *GTA 5*, *Final Fantasy X*, and *RuneScape: Dragonwilds*).
* **Populated `/themes/` & Fixed `/topics/` Hubs:** Audited frontmatter across every published article to populate all **10 Themes** (`/themes/`) and repair all **5 active Topics** (`/topics/`) along with their Knowledge Graph edges.
* **Article Chart Fix & Cat6 Wishlist Addition:** Fixed the **December 21 Winter Solstice Daylight Bands** SVG chart inside *The Great Clock Mistake* (`/articles/the-case-for-permanent-standard-time`) so it renders cleanly across desktop and mobile, and added a **DIY Cat6 Cabling Kit** (spool, connectors, crimper for 10m switch and 20m AP runs) to `/wishlist/`.
* **Live Broadcast Hub (`/live/`):** Updated Twitch embeds and links site-wide to `thomsfooiery` and posted holiday schedule updates on `/tools/stream-schedule/`.

---

## 4. Ten Flagship Tools Upgraded, Shareable F1 URLs, Homepage Tool Grid & SEO/Security Hardening

* **Below-the-Fold Guides, `FAQPage` Schema & Retention Footers Across 10 Tools:** Without touching the clean above-the-fold interfaces, we added scannable "How It Works / Methodology" guides, collapsible `<details>` FAQ accordions, matching `FAQPage` JSON-LD structured data, and Related Tools + Monday Dispatch footers to:
  * **Sports:** [F1 Championship Calculator](https://thomsfoolery.com/tools/f1-championship-calculator/), [NFL Trend Analyzer](https://thomsfoolery.com/tools/nfl-trend-analyzer/), [NHL Trend Analyzer](https://thomsfoolery.com/tools/nhl-trend-analyzer/), [MLB Trend Analyzer](https://thomsfoolery.com/tools/baseball-trend-analyzer/), [Postseason Baseball Analyzer](https://thomsfoolery.com/tools/postseason-baseball-analyzer/), and [Umpire Simulator](https://thomsfoolery.com/tools/umpire-simulator/)
  * **Gaming & Music:** [OSRS Bank Skilling Calculator](https://thomsfoolery.com/tools/osrs-bank-skilling/), [12-Hole Ocarina Tuner & Songbook](https://thomsfoolery.com/tools/ocarina/), [FFX 100% Tracker](https://thomsfoolery.com/tools/ffx-tracker/), and [GTA V 100% Tracker](https://thomsfoolery.com/tools/gta-v-tracker/)
* **F1 Shareable Scenario URLs & Homepage Tool Grid:** Added a `🔗 Share View` copy-link button with query-parameter state hydration (`round`, `tab`, `cat`, `rival`, `hideWdc`, `hideWcc`) to the **F1 Championship Calculator**, and added a **Popular Interactive Tools** card grid directly onto the homepage (`/`) highlighting `/tools/dragonwilds-tracker/` and top analyzers.
* **Cloudflare Pages Indexing, SERP Metadata & Security Headers:** Fixed extensionless canonical URLs and 301 redirects (`_redirects`, including consolidating `/tools/ffx-100-tracker/` → `/tools/ffx-tracker/`), added HSTS headers (`_headers`) and `/.well-known/security.txt`, tightened `<title>` and `<meta description>` snippets across 14 tools and 11 articles to eliminate SERP truncation warnings completely, resolved all missing `related` frontmatter warnings, and wired contextual sports tool links into the Discord ecosystem essay.

---

Until next Monday—and have a great holiday week,  
**Jonathan Thoms**  
[thomsfoolery.com](https://thomsfoolery.com)
