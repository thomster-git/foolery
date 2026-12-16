/**
 * ============================================================
 * Graph Builder
 * ============================================================
 *
 * Builds the Atlas knowledge graph around the 4 core site pillars
 * connected to the central "Thoms Foolery" hub:
 *   1. Articles (/articles/)
 *   2. Tools (/tools/)
 *   3. Interests (/interests/)
 *   4. Professional Resume (/resume/)
 *
 * Output:
 * {
 *   nodes: [],
 *   edges: []
 * }
 */

import { slugifyTag } from "./seo-helpers.js";

export default class GraphBuilder {

    build(content) {

        const graph = {
            nodes: [],
            edges: []
        };

        const tags = new Set();

        // Central Site Root Hub
        graph.nodes.push({
            id: "hub-global",
            label: "Thoms Foolery",
            type: "hub",
            url: "/graph/",
            summary: "The Digital Garden & Interconnected Systems Lab of Jonathan Thoms — Articles, Interactive Tools, Interests, Professional Resume, and Workbench."
        });

        // Tier 1: The 5 Main Site Pillars directly connected to Thoms Foolery
        const mainPillars = [
            {
                id: "pillar-articles",
                label: "Articles",
                type: "pillar",
                pillarKey: "articles",
                url: "/articles/",
                summary: "Long-form personal essays, crisis post-mortems, and technical systems architecture deep dives."
            },
            {
                id: "pillar-tools",
                label: "Tools",
                type: "pillar",
                pillarKey: "tools",
                url: "/tools/",
                summary: "13 interactive web applications, sports telemetry analyzers, 3D simulators, market calculators, and game compendiums."
            },
            {
                id: "pillar-interests",
                label: "Interests",
                type: "pillar",
                pillarKey: "interests",
                url: "/interests/",
                summary: "The Curiosity Taxonomy — sports team backings, video games, music & acoustic engineering, electronics/homelab, digital tools, and entertainment."
            },
            {
                id: "pillar-resume",
                label: "Professional Resume",
                type: "pillar",
                pillarKey: "resume",
                url: "/resume/",
                summary: "Mechanical Engineering (B.Eng.) background, mining operations, enterprise IT coordination, EtchCentric studio, and systems consulting."
            },
            {
                id: "pillar-workbench",
                label: "Workbench",
                type: "pillar",
                pillarKey: "workbench",
                url: "/now/",
                summary: "Living desk & gear pages — what I'm doing right now (/now), my permanent setup (/uses), and hardware/gear on my radar (/wishlist)."
            }
        ];

        mainPillars.forEach(pillar => {
            graph.nodes.push(pillar);
            graph.edges.push({
                source: "hub-global",
                target: pillar.id,
                relation: "site-pillar"
            });
        });

        // Tier 2A: Interactive Tools (/tools/) under pillar-tools
        const siteTools = [
            {
                id: "tool-f1-calculator",
                label: "F1 2026 Title Calculator",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/f1-championship-calculator/",
                summary: "2026 Formula 1 World Drivers' & Constructors' Championship clinch scenario calculator and remaining race simulator."
            },
            {
                id: "tool-umpire-simulator",
                label: "MLB Umpire Simulator",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/umpire-simulator/",
                summary: "First-person 3D perspective MLB pitch simulator with Statcast kinematics and 3D strike-zone evaluation."
            },
            {
                id: "tool-osrs-bank-skilling",
                label: "OSRS Bank Skilling & GE Flip Calc",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/osrs-bank-skilling/",
                summary: "Real-time OSRS Grand Exchange bank skilling profit calculator and 8-slot overnight flip optimizer with live Wiki API prices and 2% GE tax math."
            },
            {
                id: "tool-gta-v-tracker",
                label: "GTA V 100% & Achievements Tracker",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/gta-v-tracker/",
                summary: "279-step chronological Grand Theft Auto V 100% completion and single-player achievement checklist with heist crews and $2.14B stock market timings."
            },
            {
                id: "tool-ocarina",
                label: "12-Hole Ocarina Studio",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/ocarina/",
                summary: "Interactive 12-hole ocarina fingering chart, live Web Audio pitch tuner, Zelda songbook, and OBS stream overlay."
            },
            {
                id: "tool-dragonwilds",
                label: "Dragonwilds Guide",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/dragonwilds-tracker/",
                summary: "RuneScape: Dragonwilds Chapters 1–11 progression guide, Ascension Shards tracker, Fishing Guide, and vault respawn timers."
            },
            {
                id: "tool-nhl-analyzer",
                label: "NHL Trend Analyzer",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/nhl-trend-analyzer/",
                summary: "Compare all 32 NHL teams across 25 metrics including Goal Differential, Points Pace, Special Teams Index, and PDO."
            },
            {
                id: "tool-nfl-analyzer",
                label: "NFL Trend Analyzer",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/nfl-trend-analyzer/",
                summary: "Compare all 32 NFL franchises across 26 metrics plus a 4-pillar Head-to-Head Matchup & Score Predictor."
            },
            {
                id: "tool-mlb-analyzer",
                label: "MLB Trend Analyzer",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/baseball-trend-analyzer/",
                summary: "Multi-season (2016–2026) MLB 162-game team analyzer across 20 sabermetric and situational metrics."
            },
            {
                id: "tool-postseason-mlb",
                label: "MLB Playoff Momentum",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/postseason-baseball-analyzer/",
                summary: "Postseason Momentum Index (PMI), Fire & Ice quadrants, and round-synchronized rest recovery trajectories."
            },
            {
                id: "tool-tier-list",
                label: "Tier List Creator",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/tier-list/",
                summary: "Drag-and-drop S-to-F tier list maker with clipboard paste and high-resolution PNG export."
            },
            {
                id: "tool-ffx-tracker",
                label: "FFX 100% Tracker",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/ffx-tracker/",
                summary: "Final Fantasy X completionist checklist covering Al Bhed Primers, Celestial Weapons, and Monster Arena creations."
            },
            {
                id: "tool-stream-schedule",
                label: "Live Stream Schedule",
                type: "site-tool",
                parentPillar: "pillar-tools",
                url: "/tools/stream-schedule/",
                summary: "Multi-platform Twitch, YouTube, and Kick broadcast schedule automatically synced to the viewer's local timezone."
            }
        ];

        siteTools.forEach(tool => {
            graph.nodes.push(tool);
            graph.edges.push({
                source: "pillar-tools",
                target: tool.id,
                relation: "pillar-member"
            });
        });

        // Tier 2B: Interests & Obsessions (/interests/) under pillar-interests
        const siteInterests = [
            {
                id: "interest-sports",
                label: "Sports & Team Backings",
                type: "interest",
                parentPillar: "pillar-interests",
                url: "/interests/#sports",
                summary: "Toronto Blue Jays (MLB), Montreal Canadiens (NHL), Buffalo Bills (NFL), and Formula 1 telemetry & strategy."
            },
            {
                id: "interest-video-games",
                label: "Video Games & Compendiums",
                type: "interest",
                parentPillar: "pillar-interests",
                url: "/interests/#video-games",
                summary: "RuneScape: Dragonwilds, The Legend of Zelda: Ocarina of Time, Final Fantasy X, and deep progression mechanics."
            },
            {
                id: "interest-music",
                label: "Music & Acoustic Engineering",
                type: "interest",
                parentPillar: "pillar-interests",
                url: "/interests/#music",
                summary: "12-hole ocarina performance, concert band brass/woodwinds, ear training, and Web Audio synthesis."
            },
            {
                id: "interest-electronics",
                label: "Electronics & Homelab",
                type: "interest",
                parentPillar: "pillar-interests",
                url: "/interests/#electronics",
                summary: "Custom white-box Proxmox servers, PC hardware builds, self-hosted infrastructure, and EtchCentric laser engraving."
            },
            {
                id: "interest-digital-tools",
                label: "Digital Tools & Automation",
                type: "interest",
                parentPillar: "pillar-interests",
                url: "/interests/#digital-tools",
                summary: "Project Atlas static graph engine, autonomous Discord bots, Python data pipelines, and AI agent workflows."
            },
            {
                id: "interest-entertainment",
                label: "Entertainment & Streaming",
                type: "interest",
                parentPillar: "pillar-interests",
                url: "/interests/#entertainment",
                summary: "Live community streaming on Twitch/YouTube/Kick, tabletop strategy, and sci-fi worldbuilding."
            }
        ];

        siteInterests.forEach(interest => {
            graph.nodes.push(interest);
            graph.edges.push({
                source: "pillar-interests",
                target: interest.id,
                relation: "pillar-member"
            });
        });

        // Tier 2C: Professional Resume Milestones (/resume/) under pillar-resume
        const resumeItems = [
            {
                id: "resume-consulting",
                label: "Systems & IT Consulting",
                type: "resume-item",
                parentPillar: "pillar-resume",
                url: "/resume/",
                summary: "Keel Systems & independent consulting — workflow mapping, Discord team ecosystems, SharePoint/Power Automate, and pragmatic KPI design."
            },
            {
                id: "resume-it-coordinator",
                label: "Mine IT Coordinator",
                type: "resume-item",
                parentPillar: "pillar-resume",
                url: "/resume/",
                summary: "Enterprise infrastructure, custom white-box Proxmox server architecture, vendor selection, and zero-ransom Akira disaster recovery."
            },
            {
                id: "resume-mining-engineering",
                label: "Mining & Project Engineering",
                type: "resume-item",
                parentPillar: "pillar-resume",
                url: "/resume/",
                summary: "Junior Mining Engineer, Mobile Maintenance Planner, Junior Project Engineer, and QA/QC Civil Inspector across industrial operations."
            },
            {
                id: "resume-etchcentric",
                label: "EtchCentric Laser Studio",
                type: "resume-item",
                parentPillar: "pillar-resume",
                url: "/resume/",
                summary: "Founder of EtchCentric Creations — custom laser engraving, CAD design, production workflows, and small-business operations."
            },
            {
                id: "resume-beng",
                label: "B.Eng. Mechanical Engineering",
                type: "resume-item",
                parentPillar: "pillar-resume",
                url: "/resume/",
                summary: "Memorial University of Newfoundland (2011–2016) — engineering design, systems analysis, and Pennecon co-op engineering terms."
            },
            {
                id: "resume-aviation",
                label: "Glider & Private Pilot",
                type: "resume-item",
                parentPillar: "pillar-resume",
                url: "/resume/",
                summary: "Royal Canadian Air Cadets — Glider Pilot, Private Pilot licence, aircraft maintenance course, and senior band leadership."
            }
        ];

        resumeItems.forEach(item => {
            graph.nodes.push(item);
            graph.edges.push({
                source: "pillar-resume",
                target: item.id,
                relation: "pillar-member"
            });
        });

        // Tier 2D: Workbench Living Pages (/now/, /uses/, /wishlist/) under pillar-workbench
        const workbenchItems = [
            {
                id: "workbench-now",
                label: "Now",
                type: "workbench-item",
                parentPillar: "pillar-workbench",
                url: "/now/",
                summary: "Dated living snapshot from Carbonear — what I'm building, playing, practicing, and sketching on the whiteboard right now."
            },
            {
                id: "workbench-uses",
                label: "What I Use",
                type: "workbench-item",
                parentPillar: "pillar-workbench",
                url: "/uses/",
                summary: "Permanent desk hardware, homelab stack, audio/camera kit, and the three services I deliberately don't self-host."
            },
            {
                id: "workbench-wishlist",
                label: "The Wishlist",
                type: "workbench-item",
                parentPillar: "pillar-workbench",
                url: "/wishlist/",
                summary: "Active server rebuild parts (i9-13900K + MSI Z690), Hercules Inpulse 500 DJ controller, and longer-term hardware ideas."
            },
            {
                id: "workbench-live",
                label: "Live Stream Hub",
                type: "workbench-item",
                parentPillar: "pillar-workbench",
                url: "/live/",
                summary: "Weekday Morning Review broadcasts from Newfoundland — building tools, writing essays, and hanging out with chat."
            }
        ];

        workbenchItems.forEach(item => {
            graph.nodes.push(item);
            graph.edges.push({
                source: "pillar-workbench",
                target: item.id,
                relation: "pillar-member"
            });
        });

        // Exclude library items, wishlist entries, and legacy topic/theme stubs from direct graph ingestion
        const excludedTypes = new Set(["book", "company", "course", "creator", "game", "hardware", "service", "software", "tool", "website", "documentation", "tv-show", "topic", "theme", "wishlist"]);
        const publishedContent = content.filter(obj => obj.metadata?.status !== "draft" && !excludedTypes.has(obj.metadata?.type));
        const publishedIds = new Set(publishedContent.map(obj => obj.metadata.id));
        const publishedArticlesList = publishedContent.filter(obj => obj.metadata.type === "article" || obj.metadata.type === "field-note");

        // Tier 2E: Active Article Topics under pillar-articles (only topics with >= 1 published article or field note)
        const activeTopics = content
            .filter(obj => obj.metadata?.type === "topic" && obj.metadata?.status !== "draft")
            .filter(topic => publishedArticlesList.some(a => Array.isArray(a.metadata.topics) && a.metadata.topics.includes(topic.metadata.id)))
            .sort((a, b) => String(a.metadata.title || a.metadata.id).localeCompare(String(b.metadata.title || b.metadata.id)));

        const activeArticleTopicIds = new Set(activeTopics.map(t => t.metadata.id));

        activeTopics.forEach(topic => {
            graph.nodes.push({
                id: topic.metadata.id,
                label: topic.metadata.title,
                type: "article-topic",
                parentPillar: "pillar-articles",
                url: topic.url || `/topics/${topic.metadata.id}`,
                summary: topic.metadata.summary
            });

            graph.edges.push({
                source: "pillar-articles",
                target: topic.metadata.id,
                relation: "pillar-member"
            });
        });

        // Tier 2F: Published Themes (used on /themes/, /themes/<id>, and /topics/<id> without cluttering the 5-pillar global graph)
        const activeThemes = content
            .filter(obj => obj.metadata?.type === "theme" && obj.metadata?.status !== "draft")
            .sort((a, b) => String(a.metadata.title || a.metadata.id).localeCompare(String(b.metadata.title || b.metadata.id)));

        const activeThemeIds = new Set(activeThemes.map(t => t.metadata.id));

        activeThemes.forEach(theme => {
            graph.nodes.push({
                id: theme.metadata.id,
                label: theme.metadata.title,
                type: "theme",
                url: theme.url || `/themes/${theme.metadata.id}`,
                summary: theme.metadata.summary
            });
        });

        // Connect published Themes <-> Active Topics (from either direction, deduplicated)
        const themeTopicPairs = new Set();
        activeThemes.forEach(theme => {
            const declaredTopics = Array.isArray(theme.metadata.topics) ? theme.metadata.topics : [];
            declaredTopics.forEach(topicId => {
                if (activeArticleTopicIds.has(topicId)) {
                    const key = `${theme.metadata.id}::${topicId}`;
                    if (!themeTopicPairs.has(key)) {
                        themeTopicPairs.add(key);
                        graph.edges.push({
                            source: theme.metadata.id,
                            target: topicId,
                            relation: "theme-topic"
                        });
                    }
                }
            });
        });
        activeTopics.forEach(topic => {
            const declaredThemes = Array.isArray(topic.metadata.themes) ? topic.metadata.themes : [];
            declaredThemes.forEach(themeId => {
                if (activeThemeIds.has(themeId)) {
                    const key = `${themeId}::${topic.metadata.id}`;
                    if (!themeTopicPairs.has(key)) {
                        themeTopicPairs.add(key);
                        graph.edges.push({
                            source: themeId,
                            target: topic.metadata.id,
                            relation: "theme-topic"
                        });
                    }
                }
            });
        });

        const resumeNodeIds = new Set(resumeItems.map(r => r.id));

        publishedContent.forEach(object => {
            const isArticle = object.metadata.type === "article";
            const isFieldNote = object.metadata.type === "field-note";
            const isProject = object.metadata.type === "project";
            const isWriting = isArticle || isFieldNote;
            const isCoreTaxonomyItem = isWriting || isProject;
            const matchedTopicIds = isCoreTaxonomyItem && Array.isArray(object.metadata.topics)
                ? object.metadata.topics.filter(tid => activeArticleTopicIds.has(tid))
                : [];
            const matchedThemeIds = isCoreTaxonomyItem && Array.isArray(object.metadata.themes)
                ? object.metadata.themes.filter(tid => activeThemeIds.has(tid))
                : [];

            graph.nodes.push({
                id: object.metadata.id,
                label: object.metadata.title,
                type: object.metadata.type,
                parentPillar: isWriting ? (matchedTopicIds[0] || "pillar-articles") : undefined,
                parentTopics: isCoreTaxonomyItem && matchedTopicIds.length > 0 ? matchedTopicIds : undefined,
                parentThemes: isCoreTaxonomyItem && matchedThemeIds.length > 0 ? matchedThemeIds : undefined,
                url: object.url,
                summary: object.metadata.summary,
                tags: object.metadata.tags || []
            });

            // Connect every published article or field note to its active topic(s), falling back to pillar-articles if untagged
            if (isWriting) {
                if (matchedTopicIds.length > 0) {
                    matchedTopicIds.forEach(topicId => {
                        graph.edges.push({
                            source: topicId,
                            target: object.metadata.id,
                            relation: "topic-article"
                        });
                    });
                } else {
                    graph.edges.push({
                        source: "pillar-articles",
                        target: object.metadata.id,
                        relation: "pillar-member"
                    });
                }
            } else if (isProject && matchedTopicIds.length > 0) {
                matchedTopicIds.forEach(topicId => {
                    graph.edges.push({
                        source: topicId,
                        target: object.metadata.id,
                        relation: "topic-project"
                    });
                });
            }

            // Connect published articles, field notes, and projects to their active themes
            if (isCoreTaxonomyItem && matchedThemeIds.length > 0) {
                matchedThemeIds.forEach(themeId => {
                    graph.edges.push({
                        source: themeId,
                        target: object.metadata.id,
                        relation: "theme-article"
                    });
                });
            }

            // Connect field notes (or any writing) directly to declared resume_links bridge milestones
            if (Array.isArray(object.metadata.resume_links)) {
                object.metadata.resume_links.forEach(resumeId => {
                    if (resumeNodeIds.has(resumeId)) {
                        graph.edges.push({
                            source: resumeId,
                            target: object.metadata.id,
                            relation: "cross-connection"
                        });
                    }
                });
            }

            Object.entries(object.links || {})
                .forEach(([relation, targets]) => {
                    targets.forEach(target => {
                        if (target.metadata?.id && publishedIds.has(target.metadata.id)) {
                            graph.edges.push({
                                source: object.metadata.id,
                                target: target.metadata.id,
                                relation
                            });
                        }
                    });
                });

            // Synthesize tag edges (using canonical tag slugs)
            if (object.metadata.tags && Array.isArray(object.metadata.tags)) {
                object.metadata.tags.forEach(rawTag => {
                    const slug = slugifyTag(rawTag);
                    if (!slug) return;
                    tags.add(slug);
                    graph.edges.push({
                        source: object.metadata.id,
                        target: `tag-${slug}`,
                        relation: "tags"
                    });
                });
            }
        });

        // Synthesize semantic article-to-article edges when two published articles share >= 2 tags
        // (deduplicated against existing explicit related edges)
        const publishedArticles = publishedContent.filter(obj => obj.metadata.type === "article");
        const existingArticlePairs = new Set();
        graph.edges.forEach(e => {
            if (e.relation === "related") {
                const pair = [e.source, e.target].sort().join("::");
                existingArticlePairs.add(pair);
            }
        });

        for (let i = 0; i < publishedArticles.length; i++) {
            for (let j = i + 1; j < publishedArticles.length; j++) {
                const a = publishedArticles[i];
                const b = publishedArticles[j];
                const pairKey = [a.metadata.id, b.metadata.id].sort().join("::");
                if (existingArticlePairs.has(pairKey)) continue;

                const aTags = new Set((a.metadata.tags || []).map(slugifyTag).filter(Boolean));
                const sharedTags = (b.metadata.tags || [])
                    .map(slugifyTag)
                    .filter(t => t && aTags.has(t));

                if (sharedTags.length >= 2) {
                    graph.edges.push({
                        source: a.metadata.id,
                        target: b.metadata.id,
                        relation: "shared-tag"
                    });
                    existingArticlePairs.add(pairKey);
                }
            }
        }

        // Cross-Pillar Connections ("Everything Is Connected")
        // Links between Articles, Tools, Interests, and Professional Resume items
        const crossConnections = [
            // Interests <-> Tools
            ["interest-sports", "tool-f1-calculator"],
            ["interest-sports", "tool-umpire-simulator"],
            ["interest-sports", "tool-nhl-analyzer"],
            ["interest-sports", "tool-nfl-analyzer"],
            ["interest-sports", "tool-mlb-analyzer"],
            ["interest-sports", "tool-postseason-mlb"],
            ["interest-video-games", "tool-dragonwilds"],
            ["interest-video-games", "tool-osrs-bank-skilling"],
            ["interest-video-games", "tool-ffx-tracker"],
            ["interest-video-games", "tool-gta-v-tracker"],
            ["interest-video-games", "tool-ocarina"],
            ["interest-video-games", "tool-stream-schedule"],
            ["interest-music", "tool-ocarina"],
            ["interest-digital-tools", "tool-tier-list"],
            ["interest-digital-tools", "tool-osrs-bank-skilling"],
            ["interest-entertainment", "tool-stream-schedule"],
            ["interest-entertainment", "tool-tier-list"],

            // Interests <-> Articles
            ["interest-electronics", "sensible-infrastructure-and-white-box-servers"],
            ["interest-electronics", "my-story-with-the-akira-ransomware-attack"],
            ["interest-electronics", "diy-product-photography-sony-a6400-darktable"],
            ["interest-digital-tools", "building-a-comprehensive-discord-ecosystem"],
            ["interest-digital-tools", "discord-vs-corporate-comms"],
            ["interest-digital-tools", "manifesto"],
            ["interest-digital-tools", "my-story-with-medical-stigma-and-advocacy"],
            ["interest-digital-tools", "when-mister-rogers-gets-an-instagram-account"],
            ["interest-entertainment", "when-mister-rogers-gets-an-instagram-account"],
            ["interest-sports", "building-a-comprehensive-discord-ecosystem"],

            // Resume <-> Articles & Interests
            ["resume-consulting", "discord-vs-corporate-comms"],
            ["resume-consulting", "sensible-infrastructure-and-white-box-servers"],
            ["resume-consulting", "building-a-comprehensive-discord-ecosystem"],
            ["resume-consulting", "the-quiet-cost-of-low-support-needs"],
            ["resume-consulting", "interest-digital-tools"],
            ["resume-it-coordinator", "my-story-with-the-akira-ransomware-attack"],
            ["resume-it-coordinator", "sensible-infrastructure-and-white-box-servers"],
            ["resume-it-coordinator", "interest-electronics"],
            ["resume-mining-engineering", "my-story-with-the-akira-ransomware-attack"],
            ["resume-mining-engineering", "sensible-infrastructure-and-white-box-servers"],
            ["resume-mining-engineering", "my-story-with-medical-stigma-and-advocacy"],
            ["resume-etchcentric", "interest-electronics"],
            ["resume-etchcentric", "diy-product-photography-sony-a6400-darktable"],
            ["resume-beng", "manifesto"],
            ["resume-beng", "the-case-for-permanent-standard-time"],
            ["resume-beng", "my-story-with-the-grade-9-french-test"],
            ["resume-beng", "my-story-with-medical-stigma-and-advocacy"],
            ["resume-aviation", "interest-music"],

            // Workbench <-> Articles, Tools, Interests & Resume
            ["workbench-now", "workbench-uses"],
            ["workbench-now", "workbench-wishlist"],
            ["workbench-now", "tool-gta-v-tracker"],
            ["workbench-now", "tool-dragonwilds"],
            ["workbench-now", "tool-ocarina"],
            ["workbench-now", "the-case-for-permanent-standard-time"],
            ["workbench-now", "the-quiet-cost-of-low-support-needs"],
            ["workbench-now", "when-mister-rogers-gets-an-instagram-account"],
            ["workbench-now", "resume-etchcentric"],
            ["workbench-uses", "workbench-wishlist"],
            ["workbench-uses", "interest-electronics"],
            ["workbench-uses", "diy-product-photography-sony-a6400-darktable"],
            ["workbench-uses", "sensible-infrastructure-and-white-box-servers"],
            ["workbench-wishlist", "interest-electronics"],
            ["workbench-wishlist", "interest-music"],
            ["workbench-wishlist", "sensible-infrastructure-and-white-box-servers"],
            ["workbench-wishlist", "practicing-mixxx-with-a-keyboard-a-mouse-and-a-pile-of-python"],
            ["workbench-now", "workbench-live"],
            ["workbench-now", "practicing-mixxx-with-a-keyboard-a-mouse-and-a-pile-of-python"],
            ["workbench-live", "tool-stream-schedule"],
            ["workbench-live", "tool-gta-v-tracker"],
            ["workbench-live", "tool-dragonwilds"],
            ["workbench-live", "tool-ocarina"],
            ["interest-music", "practicing-mixxx-with-a-keyboard-a-mouse-and-a-pile-of-python"]
        ];

        const allNodeIds = new Set(graph.nodes.map(n => n.id));
        crossConnections.forEach(([source, target]) => {
            if (allNodeIds.has(source) && allNodeIds.has(target)) {
                graph.edges.push({
                    source,
                    target,
                    relation: "cross-connection"
                });
            }
        });

        // Add tag nodes for tag pages
        tags.forEach(slug => {
            graph.nodes.push({
                id: `tag-${slug}`,
                label: `#${slug}`,
                type: "tag",
                url: `/tags/${slug}`,
                summary: `Content tagged with ${slug}`
            });
        });

        return graph;

    }

}
