---
stage: "teaser"
id: "eighteen-containers-on-four-gigs-of-ram"
title: "Eighteen Containers on Four Gigs of RAM: Turning a $50 Mini PC Into a Private Homelab"
seo_title: "18 Docker Containers on 4GB RAM: Mini PC Homelab — Thoms Foolery"
type: "article"
status: "published"
access: "public"
author: "Jonathan Thoms"
created: 2026-12-18
updated: 2026-12-19
date: "2026-12-18"
image: "/images/og/eighteen-containers-on-four-gigs-of-ram.jpg"
summary: "A DNS box that grew up: how an old dual-core mini PC with 4 GiB of RAM and a spinning hard drive became an 18-container LAN-only homelab with wildcard HTTPS, network-wide ad blocking, and household apps."
seo_description: "How a dual-core mini PC with 4 GiB of RAM runs AdGuard Home DNS and 18 Docker containers on a home LAN, with Caddy wildcard HTTPS and no open ports."
topics:
  - technology
themes:
  - systems-thinking
  - craftsmanship
  - curiosity
  - resilience
tags:
  - homelab
  - docker
  - caddy
  - adguard-home
  - dns
  - networking
  - self-hosting
  - linux
  - debian
  - hardware
related:
  - sensible-infrastructure-and-white-box-servers
  - building-a-comprehensive-discord-ecosystem
  - designing-business-networks-assuming-your-firewall-fails
  - manifesto
---

You do not need a rack of Xeon blades or 128 gigs of ECC memory to run a genuinely useful homelab. Sometimes the right starting point is whatever quiet little box is already sitting on the shelf.

For me, that box is `dnsmini`: a headless mini PC running minimal **Debian 13 ("Trixie")** on a dual-core **Intel Pentium** (2.80 GHz, no AVX) with **4 GiB of RAM** (`3.76 GiB` usable) and a single **500 GB 7200 RPM spinning laptop hard drive**.

Its real job is small and specific: it is the DNS server for my whole house. Everything else on it is a bonus. Right now it runs **18 Docker containers** around the clock, including ad blocking, automatic LAN HTTPS, a Discord bot, a smart-lighting controller, household recipe and sticky-note apps, uptime monitoring, speed tracking, private media servers, and diagramming tools. It does that at **2.3 GiB of RAM used**, **1.4 GiB free**, **13 MiB of swap**, and near-zero idle CPU.

The catch is that you have to respect the hardware's limits, avoid heavy builds on the box itself, and work around a few stubborn networking quirks along the way.

---

## 1. What the Box Is Actually For: DNS

Before the containers, it is worth explaining the one thing this machine exists to do.

**DNS (the Domain Name System)** is the internet's phone book. Computers find each other by numeric addresses, but people use names. When you type `thomsfoolery.com`, your device first asks a DNS server what address that name points to, and only then connects.

`dnsmini` is that server for every device in the house. It does three jobs:

- **Resolves the real internet.** Ordinary lookups (websites, apps, streaming) are answered normally, or passed upstream to public resolvers.
- **Resolves our private names.** A wildcard rule maps everything under `*.home.thomsfoolery.com` to the box itself, so links like `fridge.home.thomsfoolery.com` and `lights.home.thomsfoolery.com` work alongside the rest of the world wide web. Those names exist nowhere on the public internet; only our DNS server knows about them.
- **Filters unwanted content.** [AdGuard Home](https://adguard.com/en/adguard-home/overview.html) checks each lookup against blocklists before answering. If a name belongs to an ad network or tracker, it gets no answer and the request goes nowhere. How aggressive this is depends entirely on how AdGuard is configured.

It helps to picture where DNS sits. It is **not in-line** with the network equipment. Your traffic does not flow *through* `dnsmini` on its way to the internet; it runs in parallel, off to the side. A device asks it one quick question ("where do I send this request?"), gets an answer, and then sends the real traffic straight through the router like normal. That is why a 2.8 GHz Pentium with 4 GiB of RAM is more than enough: a DNS answer is tiny, and the box never touches the bulk of the data.

That also means a DNS box is the perfect anchor for a homelab. Once one small machine is always on, always reachable, and trusted by every device, hosting everything else on it is a short step.

---

## 2. Zero-Port-Forwarding HTTPS on the LAN

The first goal was making every self-hosted app feel like a real web service on our phones and laptops: no memorizing `192.168.2.5:8080`, no browser certificate warnings, and **zero ports opened to the public internet**.

Because `thomsfoolery.com` uses Cloudflare for authoritative DNS, **Caddy** can obtain a real Let's Encrypt wildcard certificate for `*.home.thomsfoolery.com` using a **Cloudflare DNS-01 challenge**. Every request stays on our local network (`192.168.2.0/24`), and Android Chrome still trusts the certificate enough to install our local apps as standalone PWAs.

One constraint mattered immediately on a dual-core Pentium: don't compile Go binaries on the server. Pulling the pre-built `ghcr.io/caddybuilds/caddy-cloudflare:alpine` image kept the proxy under **40 MiB of RAM** and had wildcard TLS running in minutes. Pointing Caddy's ACME resolvers directly at `1.1.1.1` and `1.0.0.1` also avoided split-horizon DNS loops during certificate validation.

---

## 3. The Bell Giga Hub Trap (and Handing DHCP to AdGuard Home)

The biggest snag of the whole build had nothing to do with Docker.

`dnsmini` originally lived at `192.168.2.169` through a DHCP reservation on our Bell Giga Hub. The moment I pointed the Giga Hub's Custom DNS page at it, `dnsmini` lost all outbound internet access. Local peers could still reach it over SSH, `ufw` and `iptables` were wide open on `OUTPUT`, and my Fedora workstation (`TipsHat`), wired into the same switch, pinged the gateway at `1.38 ms`.

A three-second test showed what was going on. A temporary second IP (`192.168.2.170`) on the same Ethernet interface (`eno1`) pinged `192.168.2.1` cleanly at `1.80 ms` with 0% loss, while `192.168.2.169` dropped every packet. The Giga Hub's firmware was silently blackholing the exact IP I had entered on its Custom DNS screen.

The permanent fix was cleaner than fighting ISP firmware:

1. Give `dnsmini` a static IP at **`192.168.2.5`**, safely outside the Giga Hub's DHCP pool (`192.168.2.10`–`192.168.2.254`).
2. Open `67/udp` in UFW on `dnsmini`.
3. Turn **off** the Giga Hub's DHCP server and turn **on** AdGuard Home's built-in DHCP server.
4. Point AdGuard Home's wildcard DNS rewrite (`*.home.thomsfoolery.com`) at `192.168.2.5`.

The moment my phone reconnected to Wi-Fi, every device in the house automatically got ad and tracker blocking plus instant resolution for every `*.home.thomsfoolery.com` app, without touching the Giga Hub's Custom DNS page again.

---

## 4. Moving Desktop Scripts Off My Workstation

Once DNS and wildcard HTTPS were solid, `dnsmini` took over the custom apps that used to depend on my Fedora desktop being awake:

- **FridgeBoard** (`fridge.home.thomsfoolery.com`, ~31 MiB): A lightweight Node.js and SQLite sticky-note Q&A board for my partner and me, with a PWA manifest and service worker so it installs on Android as a standalone app.
- **Discord Bot** (~78 MiB): Our Python Discord ecosystem (cogs, mascot brain, SQLite persistence, and `.env` secrets), containerized with `restart: unless-stopped` so it runs 24/7.
- **Rec Lights** (`lights.home.thomsfoolery.com`, ~53 MiB): My 3,000-line Tkinter desktop script (`rec_station.py`) for four Govee smart bulbs, ESPN live-score celebrations, and a 28-tier sunrise ramp, rebuilt as a mobile-first FastAPI web app.

Because `dnsmini` is headless with no speaker, the sunrise wake-up song needed a small bridge. A **1 MiB** Python `systemd` user service on `TipsHat` polls `https://lights.home.thomsfoolery.com/api/status` every five seconds. The instant `sunrise.running` flips to `true`, it launches `mpv` with a cached wake-up track and ramps the volume from 20% to 85% over 27 minutes. Tapping Disarm on my phone stops it within five seconds.

---

## 5. The Full 18-Container Stack

With AdGuard, Caddy, FridgeBoard, the Discord bot, Rec Lights, and a small custom dashboard (`dash.home.thomsfoolery.com`, which also renders Sunday weekly log recaps) humming along with plenty of headroom, I filled out the rest of the household and engineering toolbox. That includes **Draw.io** for workflow flowcharts and network/rack diagrams, and **Excalidraw** for quick hand-drawn sketches.

| Service | Subdomain | Role | Measured RAM |
| :--- | :--- | :--- | ---: |
| **AdGuard Home** | `adguard.home...` | Network-wide DNS ad blocking + DHCP | ~146 MiB |
| **Caddy** | `*.home...` | Cloudflare DNS-01 wildcard LAN HTTPS | ~40 MiB |
| **Homelab Dash** | `dash.home...` | App launcher + weekly `.log.gz` recaps | ~40 MiB |
| **FridgeBoard** | `fridge.home...` | Household sticky-note Q&A PWA | ~31 MiB |
| **Rec Lights** | `lights.home...` | Govee bulbs, ESPN shows & sunrise ramp | ~53 MiB |
| **Discord Bot** | *(internal)* | 24/7 community bot & sports feeds | ~78 MiB |
| **Uptime Kuma v2** | `status.home...` | HTTP/Docker monitoring + Discord alerts | ~146 MiB |
| **Dozzle** | `logs.home...` | Real-time browser Docker log viewer | ~45 MiB |
| **Speedtest Tracker** | `speed.home...` | Hourly Bell Fiber speed & ping charts | ~159 MiB |
| **Navidrome** | `music.home...` | Lightweight FLAC/MP3 music server | ~79 MiB |
| **Audiobookshelf** | `books.home...` | Self-hosted audiobooks & podcasts | ~81 MiB |
| **FileBrowser** | `files.home...` | LAN drag-and-drop file manager | ~29 MiB |
| **Stirling-PDF** | `pdf.home...` | Local private PDF merge/split/convert | ~309 MiB |
| **FreshRSS** | `rss.home...` | Ad-free RSS reader | ~60 MiB |
| **PairDrop** | `drop.home...` | Local browser AirDrop across devices | ~45 MiB |
| **Mealie** | `recipes.home...` | Recipe manager & grocery lists | ~446 MiB |
| **Draw.io** | `draw.home...` | Offline workflow & network diagramming | ~100 MiB |
| **Excalidraw** | `sketch.home...` | Hand-drawn brainstorming whiteboard | ~15 MiB |

One last Docker gotcha showed up near the finish line. **Uptime Kuma** reported `ENOTFOUND` for `adguard.home.thomsfoolery.com` because Docker containers inherit the host's `/etc/resolv.conf` (`1.1.1.1`) instead of asking AdGuard Home. Adding a two-line `dns: [192.168.2.5]` override to `uptime-kuma` in `docker-compose.yml` fixed it immediately. It is a good reminder that a private DNS name only works for clients that actually ask your DNS server.

---

## 6. Respecting the Ceiling

Knowing what *not* to put on `dnsmini` is half the reason it stays fast. Heavy video transcoding (Jellyfin or Plex) and anything that needs AVX instructions (MongoDB 5+, Immich's face recognition, local LLMs) stay off this machine entirely. Those belong on a future Proxmox rebuild.

As a silent, low-power appliance for DNS, reverse proxying, household apps, and monitoring, though, an old dual-core mini PC with 4 GiB of RAM punches well above its weight.
