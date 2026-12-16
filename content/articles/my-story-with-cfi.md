---
stage: "full"
id: my-story-with-cfi
title: "My Story with CFI: From QA/QC & Mine Planning to Site-Wide IT"
type: article
status: draft
created: 2026-10-10
updated: 2026-11-20
summary: "What it was actually like working across civil inspection, mine engineering, mobile maintenance planning, and site-wide IT at the St. Lawrence fluorspar mine on Newfoundland's Burin Peninsula."
topics:
  - technology
themes:
  - resilience
  - systems-thinking
  - growth
tags:
  - cfi
  - mining
  - infrastructure
  - newfoundland
  - career
related:
  - my-story-with-the-akira-ransomware-attack
  - my-story-with-the-msp-trap-and-broken-infrastructure
---

Most IT people never spend a winter in a hardhat checking civil concrete specs, reconciling mine survey data, or planning preventive maintenance for heavy mobile equipment before they get handed the keys to the server room. At Canada Fluorspar Inc. (CFI) in St. Lawrence, I went through almost every one of those roles before becoming IT Coordinator.

Looking back, walking the site from the ground up was the single best preparation I could have had for running its technology.

<div class="photo-slot">
[Photo slot: /images/articles/burin-peninsula-road-winter.jpg — Early morning drive down the Burin Peninsula toward St. Lawrence]
</div>

## Learning How the Mine Actually Moved

When I started out in QA/QC civil inspection and junior project and mining engineering roles between 2017 and 2022—before the company went through receivership and later restarted—I saw how data actually gets created on a mine site. It doesn't start in a clean SQL table. It starts with a surveyor in the wind, a heavy-equipment operator coming off shift, a maintenance planner trying to keep haul trucks running in salt air, and a water-treatment pump that cannot go offline.

When I returned in 2024 on the IT side and stepped into the IT Coordinator role, I already knew what mattered when a cable went dead or a software vendor pitched a cloud system that wouldn't survive a coastal connectivity drop.

## Sixty Endpoints at the End of the Highway

Running IT for sixty endpoints and eight servers four hours down the peninsula from St. John's meant wearing every hat at once: building Python and PowerShell scripts to turn raw gate-swipe CSVs into daily reports, deploying Motive AI dashcams across the fleet, wiring SharePoint and Power Automate purchasing flows, replacing perimeter firewalls, troubleshooting and programming the outdoor Computrol FLEET-2XX automated fueling bay system alongside remote vendor support in British Columbia, and ultimately rebuilding the entire fleet from bare metal during the Akira ransomware recovery.

![Open outdoor fuel bay pedestal door at CFI showing the Computrol Fuel Systems CAT Main Ver 4 controller PCB and Dewhurst MA10 keypad beside the blue diesel tank](/images/articles/cfi-computrol-fuel-controller-pcb.jpg)

*Inside the outdoor Computrol fuel bay pedestal beside the mine tank farm: exposed controller PCB, RS-232/Ethernet interfaces, and industrial keypad maintained right in coastal Newfoundland fog.*

![Weathered Computrol FLEET-2XX CSA ENCL 3R metal nameplate mounted on the outdoor fueling bay pedestal with the blue tank in the misty background](/images/articles/cfi-computrol-fleet-2xx-nameplate.jpg)

*The weathered Computrol FLEET-2XX nameplate on the fueling pedestal—field operational technology you can't manage from a desk.*

![Close-up of the CFI mine telecom handoff rack showing a Corning LANscape fiber tray, Adtran NetVanta 6250, Cisco ME1200 demarcation switch, Emerson NetSure 211 DC power plant, and four NorthStar red telecom backup batteries](/images/articles/cfi-isp-handoff-dc-batteries.jpg)

*The remote telecom and ISP demarcation stack at CFI: Corning LANscape fiber tray, Adtran and Cisco handoff gear, Emerson DC rectifier, and four NorthStar backup batteries keeping coastal links alive four hours down the Burin Peninsula.*

It was exhausting, high-friction work in a tough industrial environment—and it taught me more about real-world systems resilience than any textbook ever could.
