# Thoms Foolery Monday Dispatch — Release v1.13.0

**Subject:** Patch Notes: v1.13.0 (New Creator Email Service & Guide, 2-Wave Security & Light Mode Overhaul, Core Web Vitals Pass, FFX Walkthrough Expansion & Dec 25 Snowfall Banner)  
**Description:** Launch of the new zero-trust Creator Email & Domain Setup service (/creator-email/) with an interactive Guided Stack Matcher and cornerstone security guide, a two-wave site-wide audit closing JSON/llms.txt paywall & draft leaks, 100% sitemap lastmod coverage, site-wide Light Mode contrast & mobile header fixes, Core Web Vitals (CLS/INP/LCP) optimization, expanded FFX 100% Tracker walkthroughs, and a permanent Dec 25 Christmas homepage banner.  
**Date:** Monday, December 28, 2026  
**From:** Jonathan Thoms (thomsfoolery.com)

---

Hey everyone,

Happy Monday—and hope you all had a great Christmas! Today marks **Release v1.13.0**, wrapping up the final week of 2026 with a brand-new service direction for content creators alongside a deep, two-wave engineering, security, and accessibility sweep across the entire site.

On the services and writing side, I launched a dedicated **Creator Email & Domain Setup** offering (`/creator-email/`) paired with a new cornerstone field guide explaining why leaving an `@gmail.com` address in your public YouTube or Twitch bio has become a real operational security risk—and how to move cleanly to **Google Workspace**, **Microsoft 365 (Outlook)**, **Zoho Mail**, or **Fastmail** without ever sharing a password. Under the hood, we ran a full site review and shipped **two waves of hardening and polish**: closing JSON and `llms.txt` paywall/draft/path leaks, fixing site-wide Light Mode contrast and mobile header layout, hitting 100% `lastmod` coverage in `sitemap.xml`, tuning Core Web Vitals (`CLS`/`INP`/`LCP`), and expanding the early-game walkthrough inside the **FFX 100% Tracker**.

Here is the complete breakdown of everything shipped in **v1.13.0** since `v1.12.0`.

---

## 1. New Cornerstone Guide & Service: Zero-Trust Creator Email Setup (`/creator-email/`)

* **New Article — *Stop Putting Your Gmail in Your Bio: The Creator's Guide to Custom Email & Channel Security*** — Looking sharper to sponsors is the smallest reason to switch. This field guide breaks down **blast-radius isolation** (separating public sponsor inquiries from the private Google account that owns your YouTube channel and AdSense), what cryptographic authentication (`SPF`, `DKIM`, and `DMARC p=reject`) actually protects against in the age of AI-written fake brand deals, platform-independent ownership, and an honest DIY roadmap comparing **Google Workspace**, **Microsoft 365 (Outlook)**, **Zoho Mail Lite**, and **Fastmail** (plus why to skip brittle free forwarding/POP3 hacks).  
  👉 [thomsfoolery.com/articles/stop-putting-your-gmail-in-your-bio](https://thomsfoolery.com/articles/stop-putting-your-gmail-in-your-bio)
* **New Service Page & Guided Stack Matcher (`/creator-email/`)** — Built a dedicated, zero-trust service page (*Zero Passwords Shared · 100% Client-Owned Accounts*) featuring **Clean Switch ($225)** and **Pro Studio ($500 — Google Workspace or Microsoft 365)** packages, optional **Root Domain Media Kit & Link Hub (+$300, $0/mo Cloudflare Pages)**, and an **Annual Domain & Security Checkup ($175/yr)**. Includes an interactive **Guided Setup & Stack Matcher** intake form that recommends the right email stack based on mailbox structure (`collabs@`, `biz@`, `shop@`, `press@`, `billing@`), shared aliases vs. separate standalone mailboxes, storage/cloud-drive needs, and team seats—showing transparent one-time and ongoing provider costs before submitting directly to Discord.  
  👉 [thomsfoolery.com/creator-email/](https://thomsfoolery.com/creator-email/)
* **Site Integration & Fulfillment Templates:** Cross-linked `/creator-email/` from `/hire/`, registered it in `sitemap.xml` and `llms.txt`, updated the inquiry webhook handler, and created editable 1-page print-to-PDF **Scope & Liability** and **Client Handoff Kit** templates.

---

## 2. Two-Wave Site Audit: Security Hardening, Light Mode Contrast & Mobile Polish

Following a comprehensive December site review and growth roadmap, we shipped two focused remediation waves across the codebase:

* **Closed Paywall, Draft & Path Leaks:** Locked down JSON data exports and `llms.txt` / `llms-full.txt` so supporter-only essays stay strictly limited to public teasers and unpublished drafts or local filesystem paths never leak into generated outputs.
* **Site-Wide Light Mode Contrast & Mobile Header Fixes:** Audited and repaired contrast ratios across Light Mode pages and tools, tightened mobile header spacing/behavior, unlocked `/resume/` and drawer navigation cleanly, and improved accessibility on the **RuneScape: Dragonwilds** tracker (`/tools/dragonwilds-tracker/`).
* **100% Sitemap `lastmod`, Store Schema & Tool Refinements:** Reached 100% `lastmod` coverage across `sitemap.xml`, fixed `priceCurrency` structured data in the store, refined hash-based scenario sharing on the **F1 Championship Calculator**, and improved pitch-detection accuracy on the **12-Hole Ocarina Tuner**.

---

## 3. Core Web Vitals (`CLS` / `INP` / `LCP`), OG Card & Legacy 404 Cleanup

* **Performance & SEO Pass:** Fixed layout shift (`CLS`), interaction responsiveness (`INP`), and Largest Contentful Paint (`LCP`) bottlenecks across key templates.
* **Social & Routing Polish:** Refreshed the site's default Open Graph social preview card, graduated mature interactive tools, closed remaining legacy `.html` 404 routes, and reprioritized the upcoming engineering backlog.

---

## 4. Gaming & Holiday Updates: FFX 100% Walkthrough & Dec 25 Homepage Banner

* **FFX 100% Tracker (`/tools/ffx-tracker/`):** Verified and expanded the step-by-step early-game walkthrough covering **Dream Zanarkand**, **Submerged Ruins**, and **Besaid Island**.  
  👉 [thomsfoolery.com/tools/ffx-tracker/](https://thomsfoolery.com/tools/ffx-tracker/)
* **Permanent December 25 Christmas Broadcast Banner (`/`):** Added a permanent, date-triggered Christmas Day banner to the homepage featuring optional YouTube holiday audio and 10 custom SVG snowfall confetti shapes—ready to fire automatically every December 25.

---

Thank you all for reading, testing tools, and following along throughout 2026. Wishing you a safe, restful New Year's week—see you in 2027!

Until next Monday,  
**Jonathan Thoms**  
[thomsfoolery.com](https://thomsfoolery.com)
