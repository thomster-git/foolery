---
stage: "teaser"
id: "designing-business-networks-assuming-your-firewall-fails"
title: "Why I Would Design Business Networks Assuming Your Firewall Fails Tomorrow"
seo_title: "Designing Business Networks Assuming Your Firewall Fails — Thoms Foolery"
type: "article"
status: "published"
access: "public"
author: "Jonathan Thoms"
created: 2026-12-19
updated: 2026-12-19
date: "2026-12-19"
image: "/images/og/designing-business-networks-assuming-your-firewall-fails.jpg"
summary: "AI-assisted attacks move too fast for reactive perimeter defense. Designing resilient business networks means air-gapping core systems, removing standing admin privileges, and logging weird blips before a breach ever hits."
seo_description: "Why AI-assisted attacks and perimeter CVEs require air-gapped core networks, zero standing admin privileges, and informational IT tickets for forensics."
topics:
  - technology
themes:
  - systems-thinking
  - resilience
  - craftsmanship
  - worldview
tags:
  - cybersecurity
  - networking
  - infrastructure
  - ransomware
  - air-gap
  - incident-response
  - forensics
  - enterprise-it
related:
  - my-story-with-the-akira-ransomware-attack
  - sensible-infrastructure-and-white-box-servers
  - eighteen-containers-on-four-gigs-of-ram
  - manifesto
---

Most IT is built to react. Something breaks, a ticket gets submitted, and someone steps in to patch the damage. In cybersecurity, that same habit plays out on a larger scale: buy an enterprise firewall, turn on some alerts, and hope the team can contain an intrusion if someone gets through.

AI-assisted attacks have broken that model. Automated reconnaissance and exploitation tools no longer take days to map a network and escalate privileges—they move at machine speed. If a critical backdoor opens on an internet-facing appliance tomorrow, you aren't scheduling an afternoon meeting to discuss containment. You have roughly twenty minutes to start pulling plugs.

That is why, if I were designing a business network from the ground up today, I wouldn't build it to win a race against automated attacks. I would build it so the attacker has nowhere to run.

---

## CVEs Are Happening to Everyone, Everywhere

Common Vulnerabilities and Exposures (CVEs)—publicly documented security flaws in software and hardware—aren't just hitting neglected systems anymore. They are hitting major, reputable vendors across the board. Worse, the exact appliances companies buy for protection—firewalls, VPN gateways, and remote management portals—have become the biggest targets because they sit directly on the public internet with deep access behind them.

Too many businesses still operate under quiet assumptions that they are too small to notice, or that an unadvertised login portal is safe enough. Automated scanners don't care how big a company is; they sweep the entire web around the clock, fingerprinting exposed portals minutes after they go live.

The only realistic posture left is a blunt one: operate as if your firewall provider could have a zero-day backdoor compromised tomorrow. If a single vendor flaw on the open web gives an outsider a straight bridge into your core operations, the network is carrying too much risk.

---

## The Cloud Is Fine—Total Dependence Isn't

Taking this stance isn't about rejecting the cloud. Cloud services are great for email, collaboration, public websites, and tools that genuinely need to be reached from anywhere.

The mistake is treating the cloud as the default home for everything, relying entirely on third-party patching timelines and public-facing logins to guard your most sensitive data.

Businesses need to start thinking self-sufficiently again. Keeping core data, proprietary workflows, and critical internal systems on-premises—on infrastructure you physically control—isn't moving backward. It is a deliberate decision to shrink your attack surface down to what you actually own and can defend.

---

## How I Would Architect It: Air-Gapping Without Stopping Work

When air-gapped infrastructure comes up, the first practical question from any business owner is obvious: *Does this mean my team loses internet access?*

No. It means drawing a hard, intentional boundary between everyday web activity and the systems that keep the business running.

- **Air-Gapped Core Networks:** Critical on-premises systems live on an isolated internal network with zero direct route to the public internet. There is no exposed web portal to scan, no public interface to probe, and no remote path for an automated exploit to cross.
- **Separated Access Paths:** Employees still have full internet access for email, cloud apps, and research—just routed through a separate path that cannot touch the isolated core. High-value internal work stays strictly on the localized side.
- **No Public Management Doors:** VPN clients, administrative panels, and internal tools are pre-deployed and managed inside the network rather than handed out through public web portals waiting for the next vendor flaw.
- **Use-Case Data Controls:** Access inside the isolated environment should match the exact workflow. For sensitive repositories like HR records or financial archives, systems can be structured so staff can scan, upload, and view files while strictly blocking downloads—so even misused credentials can't silently walk out with years of records.

---

## Locking Down Everything Behind the Wall

Isolation handles outside automation, but a realistic architecture still accounts for phishing, human error, and compromised endpoints inside the building. Two internal layers close the biggest gaps:

- **Zero Standing Admin Privileges:** Nobody—not even IT—should browse the web or check email on an account with permanent administrative rights. Standard daily accounts paired with on-demand privilege elevation strip stolen passwords of their immediate blast radius.
- **Behavioral Monitoring Over Static Antivirus:** Instead of only hunting for known malware signatures, modern endpoint tools learn normal human work patterns. If a script suddenly fires at 2:00 AM on a machine that never runs scripts, automated behavioral controls kill the process immediately before anyone even wakes up.

---

## Rethinking Ticket Submission Ideology: Logging the "Nothing" Moments

Hardware and software are only half the equation. One of the biggest blind spots in modern IT isn't technical at all—it is how organizations treat their ticketing system.

Almost every company conditions staff to view IT strictly as a break-fix shop. If a computer freezes, submit a ticket. If a random command window flashes on screen and disappears, or an application acts strangely and closes on its own, most people shrug, reopen the program, and never mention it.

That ideology needs to change. Employees should be encouraged to submit timely, purely informational tickets for weird, fleeting blips—not because IT needs to drop everything and troubleshoot a one-time crash, but because of what happens if a breach ever occurs.

When a serious security incident hits, investigators take forensic images of the affected disks to examine the digital fingerprints left behind. One of the hardest parts of post-breach forensics is separating an attacker's footprints from routine system noise. If a user logged a two-sentence ticket saying *"My accounting app acted weird and closed randomly at 10:42 AM,"* that timestamp becomes a critical anchor during disk analysis. It helps establish an exact timeline of what was normal, what was an early indicator of compromise, and when an intrusion actually began.

Changing that reporting culture inside an established company is admittedly tough—which is why almost nobody talks about it. Still, building that awareness is what separates a company that scrambles in the dark after an incident from one that can actually reconstruct what happened.

---

## Designing Before the Crisis

Waiting for a breach to rethink your network is an expensive lesson. The organizations that stay resilient over the next decade won't be the ones buying the flashiest security software after an attack—they'll be the ones who designed their infrastructure and internal habits assuming something will fail eventually.

Self-sufficiency isn't paranoia. It's basic operational resilience.

If you're a business owner thinking about how to harden your setup—or just want to talk through where a modern network might be overexposed—feel free to reach out at [social@thomsfoolery.com](mailto:social@thomsfoolery.com).
