import config from "../config/atlas.config.js";

export default class LLMBuilder {
    build(content) {
        const siteUrl = config.site.url.replace(/\/$/, "");
        const published = content.filter(obj => obj.metadata?.status !== "draft");

        // 1. Standard /llms.txt concise Markdown index with absolute URLs
        const articles = published
            .filter(o => o.metadata.type === "article")
            .sort((a, b) => new Date(b.metadata.created || 0) - new Date(a.metadata.created || 0));
        const fieldNotes = published
            .filter(o => o.metadata.type === "field-note")
            .sort((a, b) => new Date(b.metadata.created || 0) - new Date(a.metadata.created || 0));
        const projects = published.filter(o => o.metadata.type === "project");

        let indexMd = `# ${config.site.title}\n\n`;
        indexMd += `> ${config.site.description}\n\n`;
        indexMd += `Author: ${config.site.author} (${siteUrl}/resume/)\n\n`;

        if (articles.length > 0) {
            indexMd += `## Essays & Articles\n\n`;
            for (const a of articles) {
                const absUrl = `${siteUrl}${a.url || `/articles/${a.metadata.id}`}`;
                const desc = a.metadata.seo_description || a.metadata.summary || "";
                indexMd += `- [${a.metadata.title}](${absUrl}): ${desc}\n`;
            }
            indexMd += `\n`;
        }

        if (fieldNotes.length > 0) {
            indexMd += `## Field Notes\n\n`;
            for (const n of fieldNotes) {
                const absUrl = `${siteUrl}${n.url || `/field-notes/${n.metadata.id}`}`;
                const desc = n.metadata.seo_description || n.metadata.summary || "";
                indexMd += `- [${n.metadata.title}](${absUrl}): ${desc}\n`;
            }
            indexMd += `\n`;
        }

        if (projects.length > 0) {
            indexMd += `## Projects\n\n`;
            for (const p of projects) {
                const absUrl = `${siteUrl}${p.url || `/projects/${p.metadata.id}`}`;
                indexMd += `- [${p.metadata.title}](${absUrl}): ${p.metadata.summary || ""}\n`;
            }
            indexMd += `\n`;
        }

        const interactiveTools = [
            {
                name: "Final Fantasy X 100% Completion Tracker",
                path: "/tools/ffx-tracker/",
                desc: "Local-first, zero-account step-by-step FFX 100% checklist covering Al Bhed Primers, Destruction Spheres, Celestial Weapons, Monster Arena captures, and Dark Aeons."
            },
            {
                name: "12-Hole Alto C Ocarina Practice Suite",
                path: "/tools/ocarina/",
                desc: "Zero-account 12-hole Alto C fingering chart, on-device Web Audio API autocorrelation microphone pitch tuner, Zelda & Studio Ghibli songbook, and OBS stream overlay."
            },
            {
                name: "3D MLB Umpire Pitch Simulator",
                path: "/tools/umpire-simulator/",
                desc: "Local-first 3D Canvas ball-and-strike simulator with Statcast pitch kinematics, nine real batter strike zones, ABS challenge verification, and downloadable scorecards."
            },
            {
                name: "2026 F1 Championship Calculator",
                path: "/tools/f1-championship-calculator/",
                desc: "Zero-account Drivers' (WDC) and Constructors' (WCC) standings simulator with live OpenF1/Jolpica telemetry, magic numbers, and GP/Sprint what-if clinching math."
            },
            {
                name: "NFL Playoff Picture & Trend Analyzer",
                path: "/tools/nfl-trend-analyzer/",
                desc: "Live ESPN telemetry powering an AFC/NFC mathematical playoff picture, clinching and elimination solver, 26-metric team trends, and head-to-head projections—zero account required."
            },
            {
                name: "NHL Standings & Goal Differential Analyzer",
                path: "/tools/nhl-trend-analyzer/",
                desc: "Zero-account live NHL standings telemetry tracking 5-on-5 goal differential, special teams efficiency (PP% / PK%), and rolling PDO trends."
            },
            {
                name: "Baseball Trend Analyzer (MLB 162-Game)",
                path: "/tools/baseball-trend-analyzer/",
                desc: "Live MLB/ESPN telemetry plotting run differential trajectories, Pythagorean win expectation deltas, and rolling momentum across all 30 clubs (2016-2026)."
            },
            {
                name: "MLB Postseason Momentum Analyzer",
                path: "/tools/postseason-baseball-analyzer/",
                desc: "Zero-account client-side October series velocity tracker, Postseason Momentum Index (PMI), and historical MLB playoff bracket archives."
            },
            {
                name: "RuneScape: Dragonwilds Progression Tracker",
                path: "/tools/dragonwilds-tracker/",
                desc: "Local-first, zero-account RuneScape: Dragonwilds checklist, live vault cooldown timers, and exportable player profile share cards saved in browser localStorage."
            },
            {
                name: "GTA V 100% & Achievements Checklist",
                path: "/tools/gta-v-tracker/",
                desc: "Local-first, zero-account chronological walkthrough for GTA V Career Criminal (100%), single-player achievements, optimal heist crews, and the $2.14B Lester stock sequence."
            },
            {
                name: "OSRS Bank Skilling & Overnight GE Flip Engine",
                path: "/tools/osrs-bank-skilling/",
                desc: "Live OSRS Wiki Grand Exchange pricing telemetry with 2% GE tax math, multi-ingredient GP/XP tables, and 8-slot overnight flip recommendations—zero account required."
            },
            {
                name: "Interactive Tier List Creator",
                path: "/tools/tier-list/",
                desc: "Local-first, zero-account drag-and-drop ranking board with direct Ctrl+V clipboard screenshot pasting and client-side high-resolution PNG export."
            },
            {
                name: "Stream & Event Schedule",
                path: "/tools/stream-schedule/",
                desc: "Zero-account broadcast calendar with automatic Newfoundland Time (NST/NDT) to local timezone conversion and one-click iCal (.ics) export."
            }
        ];

        indexMd += `## Interactive Tools\n\n`;
        for (const tool of interactiveTools) {
            indexMd += `- [${tool.name}](${siteUrl}${tool.path}): ${tool.desc}\n`;
        }
        indexMd += `\n`;

        indexMd += `## Key Site Pages\n\n`;
        indexMd += `- [Start Here](${siteUrl}/start/): Interactive 3-circle guide to essays, tools, and field notes.\n`;
        indexMd += `- [Interactive Tools Hub](${siteUrl}/tools/): Directory of all 13 local-first, zero-account browser utilities.\n`;
        indexMd += `- [Professional Resume](${siteUrl}/resume/): Mechanical Engineering, mining operations, enterprise IT, and systems consulting.\n`;
        indexMd += `- [Work With Me](${siteUrl}/hire/): Systems architecture reviews and rapid micro-builds.\n`;
        indexMd += `- [Asmongold's AI Game Jam 2027 Devlog](${siteUrl}/asmonsaigamejam/): 28-day solo development log for ai-printer-sim, official competition rules breakdown, and jam comparison.\n`;
        indexMd += `- [ai-printer-sim Browser Playtest Demo](${siteUrl}/demo/): Free zero-install browser playtest host for Jonathan Thoms' Asmongold AI Game Jam 2027 entry.\n`;
        indexMd += `- [Creator Email & Domain Setup](${siteUrl}/creator-email/): Zero-trust custom domain email setup for content creators (Google Workspace, Microsoft 365/Outlook, Zoho, Fastmail).\n`;
        indexMd += `- [Full Text Archive (llms-full.txt)](${siteUrl}/llms-full.txt): Standard plain-text archive of published content (supporter essays limited to public teasers).\n`;
        indexMd += `- [Legacy Full Text Export (llm.txt)](${siteUrl}/llm.txt): Plain-text mirror of llms-full.txt for backwards compatibility.\n`;

        // 2. Full-text export (/llm.txt & /llms-full.txt) with absolute URLs, stripped photo-slot placeholders, and paywall protection
        const cleanBody = (raw) =>
            String(raw || "")
                .replace(/<div class="photo-slot">[\s\S]*?<\/div>/gi, "")
                .replace(/<section class="silo-puzzle-embed"[\s\S]*?<\/section>/gi, "[Interactive Tiered Silo Puzzle]")
                .replace(/<!--\s*more\s*-->/gi, "")
                .trim();

        let fullText = "PROJECT ATLAS - LLM KNOWLEDGE BASE\n";
        fullText += "==================================\n\n";

        for (const object of published) {
            const absUrl = `${siteUrl}${object.url || ""}`;
            const access = String(object.metadata?.access || object.access || "public").toLowerCase();
            const isGated = access === "paid" || access === "members";

            fullText += `## [${object.metadata.type}] ${object.metadata.title}\n`;
            if (object.metadata.tags && object.metadata.tags.length > 0) {
                fullText += `Tags: ${object.metadata.tags.join(", ")}\n`;
            }
            if (object.metadata.created) {
                fullText += `Created: ${object.metadata.created}\n`;
            }
            if (isGated) {
                fullText += `Access: Supporter-gated (public teaser only)\n`;
            }
            fullText += `URL: ${absUrl}\n\n`;

            let body;
            if (isGated) {
                const rawBody = String(object.body || "");
                const teaserSource = rawBody.includes("<!-- more -->")
                    ? rawBody.split("<!-- more -->")[0]
                    : (object.metadata?.summary || object.metadata?.seo_description || "");
                const teaser = cleanBody(teaserSource);
                const gateNote = `[Supporter-only essay: the full text is supporter-gated on thomsfoolery.com at ${absUrl}.]`;
                body = teaser ? `${teaser}\n\n${gateNote}` : gateNote;
            } else {
                body = cleanBody(object.body || "");
            }

            fullText += body + "\n\n";
            fullText += "----------------------------------\n\n";
        }

        return { text: fullText, fullText, index: indexMd };
    }
}
