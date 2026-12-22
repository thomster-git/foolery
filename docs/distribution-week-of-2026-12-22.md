# Track B Distribution & Cloudflare Playbook — Week of Dec 22, 2026

A 15–20 minute execution checklist to clean up canonical redirects in Cloudflare, verify the refreshed Scorebook & Riven Slate OG card, and share three timely tools with zero UTM clutter.

---

## 1. Cloudflare Dashboard 301 Redirect Rules (5-Minute Fix)

### Rule A (Required): Redirect `www` → Apex (`301`)

Fixes Google Search Console splitting authority between `www.thomsfoolery.com/contact/` and `thomsfoolery.com/contact/`.

1. Open **Cloudflare Dashboard** → select zone **`thomsfoolery.com`**.
2. Go to **Rules** → **Overview** (or **Redirect Rules**) → click **Create rule** → choose **Single Redirect** (or the **Redirect from WWW to Root** template).
3. Configure the rule:
   - **Rule name:** `Redirect www to apex (301)`
   - **If incoming requests match:**
     - **Option 1 — Wildcard pattern (fastest):**
       - Request URL: `https://www.thomsfoolery.com/*`
       - Target URL: `https://thomsfoolery.com/${1}`
     - **Option 2 — Custom filter expression:**
       - Field: `Hostname` · Operator: `equals` · Value: `www.thomsfoolery.com`
       - Expression: `(http.host eq "www.thomsfoolery.com")`
       - Redirect Type: `Dynamic`
       - Expression: `concat("https://thomsfoolery.com", http.request.uri.path)`
   - **Status code:** `301` (Permanent Redirect)
   - **Preserve query string:** **On** (checked)
4. Click **Deploy**.
5. Verify in a terminal:
   ```bash
   curl -sI https://www.thomsfoolery.com/contact/ | grep -iE "^(http/|location:)"
   ```
   Expected output: `HTTP/2 301` and `location: https://thomsfoolery.com/contact/`.

### Rule B (Optional): Strip `.html` on Static Content Directories

Cloudflare Pages evaluates physical files in `dist/` *before* `_redirects`. Because `/articles/*.html`, `/projects/*.html`, `/topics/*.html`, and `/tags/*.html` exist as static files, requests with `.html` return `200 OK` instead of hopping via `_redirects`.

If you want edge-level `301` redirects stripping `.html` (compatible with the **Cloudflare Free plan** — uses 4 of your 10 free Single Redirect Rules, no Business-tier `regex_replace` needed), add four **Wildcard** Single Redirect Rules with status `301` and **Preserve query string: On**:

| Rule Name | Request URL (Wildcard) | Target URL | Status |
| :--- | :--- | :--- | :---: |
| Strip `.html` on `/articles/` | `https://thomsfoolery.com/articles/*.html` | `https://thomsfoolery.com/articles/${1}` | `301` |
| Strip `.html` on `/projects/` | `https://thomsfoolery.com/projects/*.html` | `https://thomsfoolery.com/projects/${1}` | `301` |
| Strip `.html` on `/topics/` | `https://thomsfoolery.com/topics/*.html` | `https://thomsfoolery.com/topics/${1}` | `301` |
| Strip `.html` on `/tags/` | `https://thomsfoolery.com/tags/*.html` | `https://thomsfoolery.com/tags/${1}` | `301` |

*(Quick check after deploying: `curl -sI https://thomsfoolery.com/articles/manifesto.html | grep -iE "^(http/|location:)"` → `301` to `https://thomsfoolery.com/articles/manifesto`.)*

### Zero-UTM Link Hygiene

> **Never append `?utm_source=...`, `?utm_medium=...`, or `?utm_campaign=...` to public web, social, Reddit, Discord, or link-archive URLs.**

Google Search Console previously indexed `?utm_source=` duplicates (including `patch-notes-v1-11-0`), which creates duplicate URL noise and splits crawl/canonical signals. Share bare canonical URLs only and track organic traction via Search Console and standard referrer logs.

---

## 2. Ready-to-Paste Share Copy (Zero-UTM, Grounded Voice)

All copy below uses clean canonical URLs and avoids hype/clickbait. Swap any bracketed `[placeholders]` with real numbers from the current week before posting.

---

### A. NFL Weeks 17–18 Playoff Picture
**Canonical URL:** `https://thomsfoolery.com/tools/nfl-trend-analyzer/`

#### X Post
```text
Weeks 17–18 are always where records and actual point differential stop agreeing.

I built a browser-based NFL trend analyzer that plots cumulative point diff, Pythagorean win %, rolling 3/5/7-game windows, and the current playoff picture—no logins or ads.

https://thomsfoolery.com/tools/nfl-trend-analyzer/
```

#### Reddit (`r/nfl` or Team Subreddit) Template
> **Mod-friendly tip:** Replace the bracketed note with one real, concrete observation you pulled from the tool for this week's slate so the post leads with football substance rather than self-promo.

**Title:**
```text
Looking at [Team A / AFC or NFC] heading into Week 17: cumulative point differential vs. rolling last-5-games form
```

**Body:**
```text
With two weeks left in the regular season, I was curious which playoff contenders are actually playing well right now versus coasting on early-season blowouts.

Pulled [Team A] against the rest of the [Conference/Division] using a small client-side NFL chart tool I maintain:

- [Add 1–2 real observations from the tool—e.g., cumulative point differential vs. Pythagorean expected win %, or Last 5 Games rolling yards/play or turnover diff.]
- [Optional second bullet comparing a head-to-head Week 17/18 matchup in the Matchup tab.]

If anyone wants to poke around with their own team or switch between full-season and Last 3 / Last 5 / Last 10 rolling windows (plus the playoff picture view), it's free and runs entirely in the browser:

https://thomsfoolery.com/tools/nfl-trend-analyzer/

Happy to fix anything weird or add metrics if people notice gaps in the boxscore data.
```

#### Discord Blurb
```text
Dropped a quick reminder for anyone watching the Week 17–18 NFL chaos: my browser NFL Trend Analyzer has cumulative point diff, Pythagorean expected win %, rolling last-3/5/10-game windows, head-to-head matchup math, and a playoff picture view all in one place (no account needed).

https://thomsfoolery.com/tools/nfl-trend-analyzer/
```

---

### B. 2026 F1 Championship Calculator (Shareable Scenario URLs)
**Canonical URL:** `https://thomsfoolery.com/tools/f1-championship-calculator/`

#### X Post
```text
Added shareable scenario URLs to my 2026 F1 Championship Calculator.

You can edit WDC/WCC points or wins inline, jump to any round, test title clinches & eliminations, and hit "Share View" to copy a direct link to that exact round/rival scenario.

https://thomsfoolery.com/tools/f1-championship-calculator/
```

#### F1 Community Post (`r/formula1`, `r/F1Technical`, or F1 Discords)
**Title (if posting to Reddit):**
```text
I built a lightweight browser-based F1 WDC/WCC Championship Calculator (with 2026 grid + shareable scenario links)
```

**Body:**
```text
I got tired of doing title clinch and Sprint-weekend remaining-points math in scratchpads, so I put together a static browser calculator for the 2026 Drivers' and Constructors' standings.

A few things it handles:
- Inline editing for driver/constructor points and wins (counts tiebreakers properly)
- Round selector with accurate remaining GP + Sprint max points
- Clinch & Race What-If tab to test exact scenarios against a specific rival, plus a "Hide eliminated" toggle
- New **Share View** button that encodes the selected round, tab, WDC/WCC category, rival, and filters right into the URL so you can link a specific scenario in threads

No accounts or tracking—just plain HTML/JS:
https://thomsfoolery.com/tools/f1-championship-calculator/

Let me know if you catch any edge cases in the tiebreaker or Sprint math.
```

---

### C. FFX 100% Tracker — Live Verification Playthrough Priority
**Canonical URLs:** `https://thomsfoolery.com/tools/ffx-tracker/` · `https://thomsfoolery.com/live/` · `https://www.twitch.tv/thomsfooiery`

#### X Post
```text
My Final Fantasy X 100% Completion Tracker somehow became the most-visited tool on thomsfoolery.com.

So I'm making a full verification playthrough my streaming priority on twitch.tv/thomsfooiery — checking every missable Al Bhed Primer, Destruction Sphere, Celestial Weapon, and Monster Arena capture live and patching any gaps as we go.

Tracker: https://thomsfoolery.com/tools/ffx-tracker/
Live hub: https://thomsfoolery.com/live/
```

#### Discord Announcement
```text
Quick stream update: since the **FFX 100% Completion Tracker** has quietly become the #1 most-visited tool on the site, I'm making a full 100% verification playthrough my main streaming priority over on `twitch.tv/thomsfooiery` (and embedded at https://thomsfoolery.com/live/).

The goal is to play through the whole guide step-by-step live—verifying every missable Al Bhed Primer, Cloister of Trials Destruction Sphere, Celestial Weapon requirement, Monster Arena capture, and Dark Aeon warning—and fixing anything out of order directly in the tracker as we hit it.

Follow along or test the checklist yourself here:
- Tracker: https://thomsfoolery.com/tools/ffx-tracker/
- Stream Hub & Schedule: https://thomsfoolery.com/live/
```

---

## 3. Quick OG Preview Verification Checklist (Post-Deploy)

Once `website/static/images/og-card.jpg` (`1200×630`, ~87 KB Scorebook & Riven Slate card) is built and deployed to Cloudflare Pages, run through this 3-minute check:

1. **Direct Asset Check:**
   ```bash
   curl -sI https://thomsfoolery.com/images/og-card.jpg | grep -iE "^(http/|content-type:|content-length:)"
   ```
   Confirm `200 OK`, `content-type: image/jpeg`, and `content-length` around ~89,000 bytes (not the old ~177 KB file).

2. **OpenGraph.xyz (Multi-Platform Crop Check):**
   - URL: `https://www.opengraph.xyz/`
   - Test these canonical URLs:
     - `https://thomsfoolery.com/`
     - `https://thomsfoolery.com/tools/nfl-trend-analyzer/`
     - `https://thomsfoolery.com/tools/f1-championship-calculator/`
     - `https://thomsfoolery.com/tools/ffx-tracker/`
     - `https://thomsfoolery.com/live/`
   - Confirm the warm cream sheet, left Kiln Copper spine, "Thoms Foolery" serif headline, and right TF emblem render cleanly without clipping in X, Discord, and LinkedIn previews.

3. **X (Twitter) Card Validator + Draft Composer Test:**
   - Metadata parser: `https://cards-dev.twitter.com/validator` (verifies `twitter:card=summary_large_image` and `twitter:image` tags without errors).
   - Visual render: Paste `https://thomsfoolery.com/` into a draft X post or self-DM (X retired visual previews inside the validator tool). Note: X aggressively caches `og-card.jpg` by URL; if an older preview lingers for a specific page, give it a few hours or test an unshared tool URL first.

4. **Discord Paste Test:**
   - Paste `https://thomsfoolery.com/` and `https://thomsfoolery.com/tools/f1-championship-calculator/` into a private/test channel.
   - Verify sharp contrast on both dark and light Discord clients and confirm the link preview shows the updated Scorebook & Riven Slate card (not the legacy neon circuit board).

5. **Facebook Sharing Debugger (Optional Cache Scrape Check):**
   - URL: `https://developers.facebook.com/tools/debug/`
   - Paste `https://thomsfoolery.com/` and click **Scrape Again** to confirm Meta reads the refreshed `1200×630` image and clean `og:url` canonical.
