import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import Renderer from "./renderer.js";
import ComponentBuilder from "./component-builder.js";
import config from "../config/atlas.config.js";
import {
    escapeHtmlAttr,
    safeJsonLd,
    buildWebSiteSchema,
    slugifyTag,
    getLocalImageDimensions
} from "./seo-helpers.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default class IndexBuilder {

    constructor() {

        this.layouts = path.resolve(__dirname, "../templates/layouts");
        this.partials = path.resolve(__dirname, "../templates/partials");
        this.output = path.resolve(__dirname, "../dist");

        this.renderer = new Renderer();
        this.components = new ComponentBuilder();

    }

    getPlural(type) {
        if (type === "company") return "companies";
        if (["hardware", "software", "music", "documentation"].includes(type)) return type;
        return `${type}s`;
    }

    async build(content) {

        await this.buildArticles(content);
        await this.buildFieldNotes(content);
        await this.buildProjects(content);
        await this.buildTopics(content);
        await this.buildThemes(content);
        await this.buildCollections(content);
        await this.buildLibraryIndexes(content);
        await this.buildTagIndexes(content);
        await this.buildTweets(content);
        await this.buildShitList(content);

    }

    //--------------------------------------------------

    async buildArticles(content) {

        const articles = content.filter(x => x.metadata.type === "article" && x.metadata.status !== "draft");
        const fieldNotes = content
            .filter(x => x.metadata.type === "field-note" && x.metadata.status !== "draft")
            .sort((a, b) => new Date(b.metadata.created || 0) - new Date(a.metadata.created || 0));
        const topics = content
            .filter(x => x.metadata.type === "topic" && x.metadata.status !== "draft")
            .sort((a, b) => String(a.metadata.title || a.metadata.id).localeCompare(String(b.metadata.title || b.metadata.id)));

        const topicMap = new Map(topics.map(t => [t.metadata.id, t]));
        const buckets = new Map(topics.map(t => [t.metadata.id, []]));
        const uncategorized = [];

        for (const article of articles) {
            const articleTopics = Array.isArray(article.metadata.topics) ? article.metadata.topics : [];
            const primaryTopicId = articleTopics.find(tid => topicMap.has(tid));
            if (primaryTopicId) {
                buckets.get(primaryTopicId).push(article);
            } else {
                uncategorized.push(article);
            }
        }

        let cardsHtml = "";

        const flagshipIds = [
            "my-story-with-the-akira-ransomware-attack",
            "built-for-one-brain-at-a-time",
            "stop-putting-your-gmail-in-your-bio"
        ];
        const featuredArticles = flagshipIds
            .map(id => articles.find(a => a.metadata.id === id))
            .filter(Boolean);

        if (featuredArticles.length > 0) {
            cardsHtml += `
            <section class="articles-featured-shelf" aria-label="Recommended starting essays">
                <h2>Start With These ${featuredArticles.length}</h2>
                <div class="card-grid">
                    ${featuredArticles.map(a => this.components.articleCard(a)).join("\n")}
                </div>
            </section>`;
        }

        const activeTopics = topics.filter(t => (buckets.get(t.metadata.id) || []).length > 0);
        const filterButtons = [
            `<button type="button" class="articles-filter-pill is-active" data-topic-filter="all">All (${articles.length})</button>`,
            ...activeTopics.map(t => `<button type="button" class="articles-filter-pill" data-topic-filter="${t.metadata.id}">${t.metadata.title} (${(buckets.get(t.metadata.id) || []).length})</button>`),
            ...(fieldNotes.length > 0 ? [`<button type="button" class="articles-filter-pill" data-topic-filter="field-notes">Field Notes (${fieldNotes.length})</button>`] : [])
        ].join("\n");

        cardsHtml += `
        <div class="articles-filter-bar" role="region" aria-label="Filter articles by topic or keyword">
            <div class="articles-filter-pills" id="articles-filter-pills">
                ${filterButtons}
            </div>
            <input type="search" id="articles-filter-search" class="articles-filter-search" placeholder="Filter by title or topic..." aria-label="Filter articles by title or topic">
        </div>`;

        for (const topic of topics) {
            const relatedArticles = (buckets.get(topic.metadata.id) || [])
                .sort((a, b) => new Date(b.metadata.created || 0) - new Date(a.metadata.created || 0));
            if (relatedArticles.length > 0) {
                cardsHtml += `<div class="articles-topic-group" data-topic-group="${topic.metadata.id}"><h3><a href="/topics/${topic.metadata.id}" class="index-category-link">${topic.metadata.title}</a></h3><div class="card-grid" style="margin-bottom: 2rem;">${relatedArticles.map(a => this.components.articleCard(a)).join("\n")}</div></div>`;
            }
        }

        if (uncategorized.length > 0) {
            cardsHtml += `<div class="articles-topic-group" data-topic-group="other"><h3>Other Articles</h3><div class="card-grid" style="margin-bottom: 2rem;">${uncategorized.map(a => this.components.articleCard(a)).join("\n")}</div></div>`;
        }

        if (fieldNotes.length > 0) {
            cardsHtml += `
            <div class="field-notes-shelf articles-topic-group" data-topic-group="field-notes">
                <div class="field-notes-shelf-header">
                    <div>
                        <h3>Field Notes</h3>
                        <p class="field-notes-shelf-desc">Shorter lived-experience vignettes that bridge resume milestones, topics, and long-form essays.</p>
                    </div>
                    <a href="/field-notes/" class="field-notes-shelf-link">All Field Notes (${fieldNotes.length}) →</a>
                </div>
                <div class="card-grid">
                    ${fieldNotes.slice(0, 6).map(n => this.components.fieldNoteCard(n)).join("\n")}
                </div>
            </div>`;
        }

        cardsHtml += `
        <script>
        (function () {
            var pills = document.querySelectorAll('#articles-filter-pills [data-topic-filter]');
            var searchInput = document.getElementById('articles-filter-search');
            var groups = document.querySelectorAll('.articles-topic-group');
            if (!pills.length || !groups.length) return;
            var activeTopic = 'all';

            function applyFilter() {
                var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
                groups.forEach(function (group) {
                    var groupKey = group.getAttribute('data-topic-group');
                    var topicMatch = activeTopic === 'all' || groupKey === activeTopic;
                    if (!topicMatch) {
                        group.hidden = true;
                        return;
                    }
                    var cards = group.querySelectorAll('.card');
                    var visibleCount = 0;
                    cards.forEach(function (card) {
                        var text = (card.textContent || '').toLowerCase();
                        var match = !q || text.indexOf(q) !== -1;
                        card.hidden = !match;
                        if (match) visibleCount++;
                    });
                    group.hidden = cards.length > 0 && visibleCount === 0;
                });
            }

            pills.forEach(function (pill) {
                pill.addEventListener('click', function () {
                    pills.forEach(function (p) { p.classList.remove('is-active'); });
                    pill.classList.add('is-active');
                    activeTopic = pill.getAttribute('data-topic-filter') || 'all';
                    applyFilter();
                });
            });

            if (searchInput) {
                searchInput.addEventListener('input', applyFilter);
            }
        })();
        </script>`;

        await this.writeIndex(
            "articles",
            "Articles",
            "article",
            "Long-form essays, personal stories, technical reflections, and gated member content.",
            articles.length,
            cardsHtml,
            { noindex: articles.length === 0 }
        );

    }

    //--------------------------------------------------

    async buildFieldNotes(content) {

        const fieldNotes = content
            .filter(x => x.metadata.type === "field-note" && x.metadata.status !== "draft")
            .sort((a, b) => new Date(b.metadata.created || 0) - new Date(a.metadata.created || 0));

        const fieldNoteCardsHtml = fieldNotes
            .map(note => this.components.fieldNoteCard(note))
            .join("\n");

        const caseStudies = [
            {
                kind: "Case Study",
                title: "Surviving the Akira Ransomware Attack: 14 Days of Bare-Metal Triage",
                url: "/articles/my-story-with-the-akira-ransomware-attack",
                desc: "Zero-ransom bare-metal recovery from an active ransomware attack at a remote mine site, from physical switch containment to clean reimaging.",
                why: "Mine IT Coordinator · Disaster Recovery"
            },
            {
                kind: "Architecture",
                title: "The White-Box Server Blueprint: Replacing an $80,000 MSP Quote",
                url: "/articles/sensible-infrastructure-and-white-box-servers",
                desc: "Why commodity Proxmox nodes, ZFS replication, and shelf-ready warm spares beat bloated enterprise vendor lock-in.",
                why: "Infrastructure Architecture · Cost Engineering"
            },
            {
                kind: "Consulting",
                title: "Rethinking Team Chat: Why Discord Often Beats Slack and Teams",
                url: "/articles/discord-vs-corporate-comms",
                desc: "A practical comparison of persistent channels, voice rooms, and webhook workflows for small technical teams.",
                why: "Systems & IT Consulting · Comms Design"
            },
            {
                kind: "Workshop",
                title: "DIY Product Photography: Shooting Laser-Engraved Slate with a Sony a6400 and Darktable",
                url: "/articles/diy-product-photography-sony-a6400-darktable",
                desc: "Building a repeatable, glare-free tabletop product photography pipeline for EtchCentric on open-source Linux tools.",
                why: "EtchCentric Studio · Production Workflow"
            },
            {
                kind: "Workplace",
                title: "The Quiet Cost of \"Low Support Needs\"",
                url: "/articles/the-quiet-cost-of-low-support-needs",
                desc: "How workplace rigidity turns reasonable accommodation requests into quiet burnout when someone is articulate enough to mask the strain.",
                why: "Workplace Culture · Self-Advocacy"
            }
        ];

        const caseStudyItemsHtml = caseStudies.map(item => `
            <li>
                <a href="${item.url}" class="fn-cs-item">
                    <span class="fn-cs-kind">${escapeHtmlAttr(item.kind)}</span>
                    <span class="fn-cs-body">
                        <span class="fn-cs-title">${escapeHtmlAttr(item.title)}</span>
                        <span class="fn-cs-desc">${escapeHtmlAttr(item.desc)}</span>
                        <span class="fn-cs-why">${escapeHtmlAttr(item.why)}</span>
                    </span>
                    <span class="fn-cs-arrow" aria-hidden="true">&rarr;</span>
                </a>
            </li>`).join("\n");

        const combinedHtml = `
            <div class="card-grid">
                ${fieldNoteCardsHtml}
            </div>

            <section class="fn-case-studies-section" aria-labelledby="fn-case-studies-heading">
                <div class="fn-cs-header">
                    <div>
                        <div class="fn-cs-eyebrow">Articles &cap; Resume &middot; Long-Form Case Studies</div>
                        <h2 id="fn-case-studies-heading">Deep-Dive Case Studies from Real-World Work</h2>
                        <p class="fn-cs-intro">Longer essays written directly out of enterprise IT incidents, infrastructure rebuilds, workplace realities, and studio production.</p>
                    </div>
                    <div class="fn-cs-pills">
                        <a href="/articles/" class="fn-cs-pill">Articles &rarr;</a>
                        <a href="/resume/" class="fn-cs-pill">Resume &rarr;</a>
                        <a href="/hire/" class="fn-cs-pill">Work With Me &rarr;</a>
                        <a href="/start/" class="fn-cs-pill">Start Here Map &rarr;</a>
                    </div>
                </div>
                <ul class="fn-cs-list">
                    ${caseStudyItemsHtml}
                </ul>
            </section>

            <style>
                .fn-case-studies-section {
                    margin-top: 3.25rem;
                    padding-top: 2.25rem;
                    border-top: 1px solid var(--border-color);
                }
                .fn-cs-header {
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: space-between;
                    align-items: flex-end;
                    gap: 1rem 1.5rem;
                    margin-bottom: 1.5rem;
                }
                .fn-cs-eyebrow {
                    font-family: var(--font-mono);
                    font-size: 0.76rem;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.06em;
                    color: var(--accent-blue);
                    margin-bottom: 0.35rem;
                }
                .fn-cs-header h2 {
                    font-family: var(--font-serif);
                    font-size: clamp(1.45rem, 2.6vw, 1.85rem);
                    margin: 0 0 0.4rem 0;
                    color: var(--text-bright);
                }
                .fn-cs-intro {
                    margin: 0;
                    font-size: 0.96rem;
                    color: var(--text-muted);
                    max-width: 620px;
                    line-height: 1.6;
                }
                .fn-cs-pills {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.45rem;
                }
                .fn-cs-pill {
                    display: inline-flex;
                    align-items: center;
                    font-family: var(--font-mono);
                    font-size: 0.76rem;
                    font-weight: 600;
                    padding: 0.32rem 0.7rem;
                    border-radius: var(--radius-sm);
                    border: 1px solid var(--border-color);
                    background: var(--bg-card);
                    color: var(--text-main);
                    text-decoration: none;
                    transition: border-color 0.16s ease, color 0.16s ease, background-color 0.16s ease;
                }
                .fn-cs-pill:hover {
                    border-color: var(--accent-cyan);
                    color: var(--accent-cyan);
                    background: var(--bg-card-hover);
                }
                .fn-cs-list {
                    list-style: none;
                    margin: 0;
                    padding: 0;
                    display: flex;
                    flex-direction: column;
                    gap: 0.85rem;
                }
                .fn-cs-item {
                    display: grid;
                    grid-template-columns: 112px 1fr auto;
                    gap: 0.4rem 1.15rem;
                    align-items: start;
                    padding: 1.15rem 1.25rem;
                    background: var(--bg-card);
                    border: 1px solid var(--border-color);
                    border-left: 3px solid var(--accent-blue);
                    border-radius: var(--radius-md);
                    text-decoration: none;
                    transition: border-color 0.18s ease, background-color 0.18s ease, transform 0.18s ease;
                }
                .fn-cs-item:hover {
                    border-color: var(--accent-cyan);
                    background: var(--bg-card-hover);
                    transform: translateY(-1px);
                }
                .fn-cs-kind {
                    font-family: var(--font-mono);
                    font-size: 0.72rem;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    color: var(--accent-blue);
                    padding-top: 0.2rem;
                }
                .fn-cs-body {
                    display: flex;
                    flex-direction: column;
                    gap: 0.3rem;
                }
                .fn-cs-title {
                    font-family: var(--font-serif);
                    font-size: 1.12rem;
                    font-weight: 600;
                    color: var(--text-bright);
                    line-height: 1.3;
                }
                .fn-cs-desc {
                    font-size: 0.91rem;
                    color: var(--text-muted);
                    line-height: 1.55;
                }
                .fn-cs-why {
                    font-family: var(--font-mono);
                    font-size: 0.75rem;
                    color: var(--text-dim);
                    margin-top: 0.15rem;
                }
                .fn-cs-arrow {
                    font-family: var(--font-mono);
                    font-size: 1rem;
                    color: var(--text-dim);
                    align-self: center;
                }
                .fn-cs-item:hover .fn-cs-arrow {
                    color: var(--accent-cyan);
                }
                @media (max-width: 640px) {
                    .fn-cs-item {
                        grid-template-columns: 1fr auto;
                    }
                    .fn-cs-kind {
                        grid-column: 1 / -1;
                        padding-top: 0;
                    }
                }
            </style>
        `;

        await this.writeIndex(
            "field-notes",
            "Field Notes & Case Studies",
            "field-note",
            "Short, grounded lived-experience vignettes and real-world IT & studio case studies that bridge resume milestones, topics, and long-form essays.",
            fieldNotes.length + caseStudies.length,
            combinedHtml,
            { noindex: fieldNotes.length === 0 && caseStudies.length === 0 }
        );

    }

    //--------------------------------------------------

    async buildLive(content) {
        const liveTemplate = await fs.readFile(path.join(this.layouts, "live.html"), "utf8");
        const headerPartial = await fs.readFile(path.join(this.partials, "header.html"), "utf8");
        const footerPartial = await fs.readFile(path.join(this.partials, "footer.html"), "utf8");
        const newsletterPartial = await fs.readFile(path.join(this.partials, "newsletter.html"), "utf8");
        const baseTemplate = await fs.readFile(path.join(this.layouts, "base.html"), "utf8");

        const liveHtml = this.renderer.render(liveTemplate, {
            newsletter: newsletterPartial
        });

        const siteUrl = config.site.url.replace(/\/$/, "");
        const title = "Live Stream";
        const description = "Watch Jonathan Thoms live — weekday Morning Review streams from Newfoundland covering browser-native tools, systems engineering, music practice, and the digital garden.";
        const canonicalUrl = `${siteUrl}/live/`;
        const ogImage = `${siteUrl}/images/og-card.jpg`;
        const imageDims = getLocalImageDimensions(ogImage, siteUrl);
        const websiteSchema = buildWebSiteSchema(siteUrl, config.site.description);
        const breadcrumbSchema = safeJsonLd({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                { "@type": "ListItem", "position": 1, "name": "Home", "item": `${siteUrl}/` },
                { "@type": "ListItem", "position": 2, "name": title, "item": canonicalUrl }
            ]
        });

        const fullHtml = this.renderer.render(baseTemplate, {
            page_title:        escapeHtmlAttr(`${title} — ${config.site.title}`),
            site_title:        escapeHtmlAttr(config.site.title),
            site_url:          siteUrl,
            site_author:       escapeHtmlAttr(config.site.author),
            lang:              escapeHtmlAttr(config.site.language || "en"),
            robots_meta:       "index, follow, max-image-preview:large",
            meta_description:  escapeHtmlAttr(description),
            website_schema:    websiteSchema,
            breadcrumb_schema: breadcrumbSchema,
            og_title:          escapeHtmlAttr(title),
            og_type:           "website",
            og_published_time: "",
            og_modified_time:  "",
            og_article_author: "",
            canonical_url:     escapeHtmlAttr(canonicalUrl),
            og_image:          escapeHtmlAttr(ogImage),
            og_image_width:    imageDims ? String(imageDims.width) : "",
            og_image_height:   imageDims ? String(imageDims.height) : "",
            google_adsense:    "",
            header:            headerPartial,
            footer:            footerPartial,
            content:           liveHtml
        });

        const dir = path.join(this.output, "live");
        await fs.mkdir(dir, { recursive: true });
        await fs.writeFile(path.join(dir, "index.html"), fullHtml);
    }

    //--------------------------------------------------

    async buildShitList(content) {

        const shitListItems = content.filter(x => x.metadata.type === "shit-list");
        const publishedCount = shitListItems.filter(x => x.metadata.status !== "draft").length;
        
        // Let's create a custom styling for the Shit List card grid that looks grungier and darker
        const customStyles = `
            <style>
                .shit-list-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                    gap: 1.5rem;
                    margin-top: 2rem;
                }
                .shit-card {
                    background: #1a0f0f;
                    border: 1px solid #ff4444;
                    border-radius: var(--radius-md);
                    padding: 1.5rem;
                    position: relative;
                    overflow: hidden;
                    box-shadow: 0 4px 12px rgba(255, 0, 0, 0.1);
                    transition: all 0.2s ease-in-out;
                }
                .shit-card:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 16px rgba(255, 0, 0, 0.2);
                    border-color: #ff6b6b;
                }
                .shit-card::before {
                    content: "⚠️";
                    position: absolute;
                    top: 1rem;
                    right: 1rem;
                    opacity: 0.2;
                    font-size: 2rem;
                }
                .shit-card h3 {
                    color: #ff6b6b;
                    margin-top: 0;
                    margin-bottom: 0.5rem;
                    font-size: 1.25rem;
                }
                .shit-card p {
                    color: #e0e0e0;
                    font-size: 0.95rem;
                    line-height: 1.5;
                    margin-bottom: 1rem;
                }
                .shit-card-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-top: 1.5rem;
                    padding-top: 1rem;
                    border-top: 1px solid rgba(255, 68, 68, 0.2);
                }
                .shit-card-footer a {
                    color: #ff8888;
                    text-decoration: none;
                    font-weight: 500;
                    font-size: 0.9rem;
                    transition: color 0.2s;
                }
                .shit-card-footer a:hover {
                    color: #ffaaaa;
                }
            </style>
        `;

        const cards = shitListItems.map(item => `
            <div class="shit-card">
                <h3>${item.metadata.title}</h3>
                <p>${item.metadata.description || item.metadata.summary}</p>
                <div class="shit-card-footer">
                    <a href="${item.url}">Read Why &rarr;</a>
                </div>
            </div>
        `).join("");

        const fullHtml = customStyles + '<div class="shit-list-grid">' + cards + '</div>';

        await this.writeIndex(
            "shit-list",
            "The Shit List",
            "shit-list",
            "Companies, products, software, and services that I explicitly do NOT recommend, and exactly why they failed me.",
            shitListItems.length,
            fullHtml,
            { noindex: publishedCount === 0 }
        );

    }

    //--------------------------------------------------

    async buildProjects(content) {

        const projects = content.filter(x => x.metadata.type === "project");
        const publishedCount = projects.filter(x => x.metadata.status !== "draft").length;
        
        const active = projects.filter(p => p.metadata.status === 'active');
        const drawingBoard = projects.filter(p => p.metadata.status === 'drawing-board');
        const completed = projects.filter(p => p.metadata.status === 'completed');

        let cardsHtml = "";
        
        if (active.length > 0) {
            cardsHtml += `<h3>Active Projects</h3><div class="card-grid" style="margin-bottom: 2rem;">${active.map(project => this.components.projectCard(project)).join("\n")}</div>`;
        }
        if (drawingBoard.length > 0) {
            cardsHtml += `<h3>The Drawing Board</h3><div class="card-grid" style="margin-bottom: 2rem;">${drawingBoard.map(project => this.components.projectCard(project)).join("\n")}</div>`;
        }
        if (completed.length > 0) {
            cardsHtml += `<h3>Completed Case Studies</h3><div class="card-grid" style="margin-bottom: 2rem;">${completed.map(project => this.components.projectCard(project)).join("\n")}</div>`;
        }

        await this.writeIndex(
            "projects",
            "Projects",
            "project",
            "Active technical projects, hardware builds, laser craftsmanship, and software developments.",
            projects.length,
            cardsHtml,
            { noindex: publishedCount === 0 }
        );

    }

    //--------------------------------------------------

    async buildTopics(content) {

        const publishedContent = content.filter(x => x.metadata.status !== "draft");
        const topics = publishedContent
            .filter(x => x.metadata.type === "topic")
            .map(topic => {
                const tid = topic.metadata.id;
                const matched = publishedContent.filter(item => item.metadata.topics?.includes(tid));
                const stats = {
                    articles: matched.filter(item => item.metadata.type === "article").length,
                    fieldNotes: matched.filter(item => item.metadata.type === "field-note").length,
                    projects: matched.filter(item => item.metadata.type === "project").length
                };
                const total = stats.articles + stats.fieldNotes + stats.projects;
                return { topic, stats, total };
            })
            .sort((a, b) => b.total - a.total || String(a.topic.metadata.title || a.topic.metadata.id).localeCompare(String(b.topic.metadata.title || b.topic.metadata.id)));

        const cards = topics.map(({ topic, stats }) => this.components.topicCard(topic, stats)).join("\n");

        await this.writeIndex(
            "topics",
            "Topics",
            "topic",
            "Subjects and domains organizing knowledge across the Project Atlas network.",
            topics.length,
            cards,
            { noindex: topics.length === 0 }
        );

    }

    //--------------------------------------------------

    async buildThemes(content) {

        const publishedContent = content.filter(x => x.metadata.status !== "draft");
        const themes = publishedContent
            .filter(x => x.metadata.type === "theme")
            .map(theme => {
                const tid = theme.metadata.id;
                const matched = publishedContent.filter(item => item.metadata.themes?.includes(tid));
                const stats = {
                    articles: matched.filter(item => item.metadata.type === "article").length,
                    fieldNotes: matched.filter(item => item.metadata.type === "field-note").length,
                    projects: matched.filter(item => item.metadata.type === "project").length
                };
                const total = stats.articles + stats.fieldNotes + stats.projects;
                return { theme, stats, total };
            })
            .sort((a, b) => b.total - a.total || String(a.theme.metadata.title || a.theme.metadata.id).localeCompare(String(b.theme.metadata.title || b.theme.metadata.id)));

        const cards = themes.map(({ theme, stats }) => this.components.themeCard(theme, stats)).join("\n");

        await this.writeIndex(
            "themes",
            "Themes",
            "theme",
            "Overarching philosophical and personal themes shaping thought and writing.",
            themes.length,
            cards,
            { noindex: themes.length === 0 }
        );

    }

    //--------------------------------------------------

    async buildTweets(content) {
        const tweets = content
            .filter(x => x.metadata.type === "tweet")
            .sort((a, b) => new Date(b.metadata.created) - new Date(a.metadata.created));
        const publishedCount = tweets.filter(x => x.metadata.status !== "draft").length;
            
        const feedHtml = this.components.twitterFeed(tweets);

        await this.writeIndex(
            "tweets",
            "Twitter Archive",
            "tweet",
            "A complete archive of extracted tweets, threads, and connected ideas from the digital garden.",
            tweets.length,
            feedHtml,
            { noindex: publishedCount === 0 }
        );
    }

    //--------------------------------------------------

    async buildCollections(content) {

        const collections = content.filter(x => x.metadata.type === "collection");
        const publishedCount = collections.filter(x => x.metadata.status !== "draft").length;
        const cards = collections.map(c => this.components.collectionCard(c)).join("\n");

        await this.writeIndex(
            "collections",
            "Collections",
            "collection",
            "Physical and digital collections owned, curated, and cataloged.",
            collections.length,
            cards,
            { noindex: publishedCount === 0 }
        );

    }

    //--------------------------------------------------

    async buildLibraryIndexes(content) {

        const libraryTypes = ["book", "company", "course", "creator", "game", "hardware", "service", "software", "tool", "website", "documentation", "music", "tv-show"];

        let shelfBooks = "";
        let shelfContents = "";
        
        let colors = ["var(--accent-blue)", "var(--accent-green)", "var(--accent-purple)", "var(--accent-cyan)", "var(--accent-orange)", "var(--accent-red)"];
        let colorIndex = 0;

        for (const type of libraryTypes) {
            const items = content.filter(x => x.metadata.type === type);
            if (items.length === 0) continue;
            
            const plural = type === 'tv-show' ? 'TV Shows' : this.capitalize(this.getPlural(type));
            
            const categories = {};
            items.forEach(item => {
                let cat = "Other";
                if (item.path) {
                    const match = item.path.replace(/\\/g, "/").match(new RegExp(`/content/library/${this.getPlural(type)}/([^/]+)/`));
                    if (match) {
                        cat = match[1];
                    }
                }
                if (!categories[cat]) categories[cat] = [];
                categories[cat].push(item);
            });

            let contentHtml = "";
            const catNames = Object.keys(categories).sort((a, b) => {
                if (a === "Other") return 1;
                if (b === "Other") return -1;
                return a.localeCompare(b);
            });
            
            if (catNames.length === 1 && catNames[0] === "Other") {
                const cards = categories["Other"].map(item => this.components.card(item)).join("\n");
                contentHtml = `<div class="card-grid">${cards}</div>`;
            } else {
                for (const cat of catNames) {
                    const cards = categories[cat].map(item => this.components.card(item)).join("\n");
                    const catTitle = this.capitalize(cat.replace(/-/g, " "));
                    contentHtml += `<h3 style="margin-top: 1rem; margin-bottom: 1rem; color: var(--accent-cyan); border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">${catTitle}</h3>\n`;
                    contentHtml += `<div class="card-grid" style="margin-bottom: 2rem;">${cards}</div>\n`;
                }
            }
            
            const bookColor = colors[colorIndex % colors.length];
            colorIndex++;
            
            shelfBooks += `
                <div class="bookshelf-book" data-tooltip="${plural}" onclick="toggleShelfContent('shelf-content-${type}', this)" style="border-left-color: ${bookColor};">
                    <span class="book-title">${plural}</span>
                    <span class="book-count">${items.length}</span>
                </div>
            `;
            
            const pluralSlug = this.getPlural(type);

            shelfContents += `
                <div id="shelf-content-${type}" class="shelf-content-panel" style="display: none;">
                    <h2 style="color: ${bookColor}; margin-bottom: 1.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
                        <a href="/library/${pluralSlug}/" style="color: inherit; text-decoration: none;">${plural} Library &rarr;</a>
                    </h2>
                    ${contentHtml}
                </div>
            `;
        }

        const allLibraryItems = content.filter(x => libraryTypes.includes(x.metadata.type));

        const fullBookshelfHtml = `
            <style>
                .graph-container, .index-content-section .index-section-header {
                    display: none !important;
                }
                .bookshelf-container {
                    width: 100vw;
                    margin-left: calc(50% - 50vw);
                    margin-top: 2rem;
                    margin-bottom: 2rem;
                    padding: 0 2rem;
                    box-sizing: border-box;
                }
                .bookshelf-shelf {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.5rem;
                    padding: 1rem;
                    background: rgba(0,0,0,0.2);
                    border-bottom: 8px solid var(--border-color);
                    border-radius: 4px;
                    justify-content: center;
                    margin-bottom: 2rem;
                    max-width: 1400px;
                    margin: 0 auto 2rem auto;
                }
                #shelf-contents-container {
                    max-width: 1400px;
                    margin: 0 auto;
                }
                .bookshelf-book {
                    width: 60px;
                    height: 260px;
                    background: var(--bg-card);
                    border: 1px solid var(--border-color);
                    border-left-width: 8px;
                    border-radius: 2px 6px 6px 2px;
                    display: flex;
                    flex-direction: column;
                    justify-content: flex-end;
                    align-items: center;
                    padding-bottom: 1rem;
                    cursor: pointer;
                    transition: transform 0.2s, box-shadow 0.2s;
                    position: relative;
                }
                .bookshelf-book::before {
                    content: attr(data-tooltip);
                    position: absolute;
                    top: -45px;
                    left: 50%;
                    transform: translateX(-50%) translateY(10px);
                    background: var(--bg-element);
                    color: var(--text-main);
                    padding: 6px 12px;
                    border-radius: 6px;
                    font-size: 0.9rem;
                    font-weight: bold;
                    white-space: nowrap;
                    opacity: 0;
                    pointer-events: none;
                    transition: 0.2s ease;
                    border: 1px solid var(--border-color);
                    box-shadow: 0 4px 6px rgba(0,0,0,0.2);
                    z-index: 20;
                }
                .bookshelf-book::after {
                    content: '';
                    position: absolute;
                    top: -12px;
                    left: 50%;
                    transform: translateX(-50%) translateY(10px);
                    border: 6px solid transparent;
                    border-top-color: var(--border-color);
                    opacity: 0;
                    pointer-events: none;
                    transition: 0.2s ease;
                    z-index: 20;
                }
                .bookshelf-book:hover::before, .bookshelf-book:hover::after {
                    opacity: 1;
                    transform: translateX(-50%) translateY(0);
                }
                .bookshelf-book:hover, .bookshelf-book.active {
                    transform: translateY(-10px);
                    box-shadow: 0 10px 15px rgba(0,0,0,0.3);
                    z-index: 10;
                }
                .bookshelf-book .book-title {
                    writing-mode: vertical-rl;
                    text-orientation: mixed;
                    transform: rotate(180deg);
                    font-weight: bold;
                    color: var(--text-main);
                    letter-spacing: 1.5px;
                    font-size: 1.2rem;
                    margin-bottom: 1rem;
                }
                .bookshelf-book .book-count {
                    font-size: 0.9rem;
                    color: var(--text-muted);
                    background: rgba(255,255,255,0.1);
                    padding: 2px 6px;
                    border-radius: 10px;
                }
                .shelf-content-panel {
                    background: var(--bg-card);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-lg);
                    padding: 2rem;
                    animation: fadeIn 0.3s ease;
                }
            </style>
            
            <div class="bookshelf-container">
                <p style="text-align: center; color: var(--text-muted); margin-bottom: 1rem;">Select a book from the shelf to browse recommendations.</p>
                
                <div class="bookshelf-shelf" id="bookshelf-main">
                    ${shelfBooks}
                </div>
                
                <div id="shelf-contents-container">
                    ${shelfContents}
                </div>
            </div>

            <script>
                function toggleShelfContent(targetId, bookEl) {
                    // Hide all panels
                    document.querySelectorAll('.shelf-content-panel').forEach(el => el.style.display = 'none');
                    // Remove active state from all books
                    document.querySelectorAll('.bookshelf-book').forEach(el => el.classList.remove('active'));
                    
                    // Show target panel
                    document.getElementById(targetId).style.display = 'block';
                    // Add active state to clicked book
                    bookEl.classList.add('active');
                    
                    // Scroll to content
                    document.getElementById('shelf-contents-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            </script>
        `;

        const publishedLibraryCount = allLibraryItems.filter(x => x.metadata.status !== "draft").length;

        await this.writeIndex(
            "library",
            "Library & Recommended Gear",
            "library",
            "Curated sensory tools, books, hardware, software, YouTube creators, and recommended products with affiliate links.",
            allLibraryItems.length,
            fullBookshelfHtml,
            { noindex: publishedLibraryCount === 0 }
        );

        // Individual type indexes
        for (const type of libraryTypes) {
            const items = content.filter(x => x.metadata.type === type);
            if (items.length === 0) continue;

            const publishedTypeCount = items.filter(x => x.metadata.status !== "draft").length;
            const plural = this.getPlural(type);
            const categories = {};
            
            items.forEach(item => {
                let cat = "Other";
                if (item.path) {
                    const match = item.path.replace(/\\/g, "/").match(new RegExp(`/content/library/${plural}/([^/]+)/`));
                    if (match) {
                        cat = match[1];
                    }
                }
                if (!categories[cat]) categories[cat] = [];
                categories[cat].push(item);
            });

            let contentHtml = "";
            const catNames = Object.keys(categories).sort((a, b) => {
                if (a === "Other") return 1;
                if (b === "Other") return -1;
                return a.localeCompare(b);
            });
            
            if (catNames.length === 1 && catNames[0] === "Other") {
                const cards = categories["Other"].map(item => this.components.card(item)).join("\n");
                contentHtml = `<div class="card-grid">${cards}</div>`;
            } else {
                for (const cat of catNames) {
                    const cards = categories[cat].map(item => this.components.card(item)).join("\n");
                    const catTitle = this.capitalize(cat.replace(/-/g, " "));
                    contentHtml += `<h3 style="margin-top: 3rem; margin-bottom: 1.5rem; color: var(--accent-cyan); border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">${catTitle}</h3>\n`;
                    contentHtml += `<div class="card-grid" style="margin-bottom: 2rem;">${cards}</div>\n`;
                }
            }

            await this.writeIndex(
                `library/${plural}`,
                `${this.capitalize(plural)} Library`,
                type,
                `Curated catalog of ${plural} reference items and recommendations in the Thoms Foolery digital garden library.`,
                items.length,
                contentHtml,
                { noindex: publishedTypeCount === 0 }
            );
        }

    }

    //--------------------------------------------------

    async buildTagIndexes(content) {

        const tagMap = new Map();

        content.forEach(item => {
            if (item.metadata?.status === "draft") return;
            const tags = item.metadata.tags || [];
            tags.forEach(tag => {
                const slug = slugifyTag(tag);
                if (!slug) return;
                if (!tagMap.has(slug)) {
                    tagMap.set(slug, { display: String(tag).trim(), items: [] });
                }
                const entry = tagMap.get(slug);
                if (!entry.items.some(existing => existing.metadata.id === item.metadata.id)) {
                    entry.items.push(item);
                }
            });
        });

        // Build main /tags/ index directory page (noindex, follow so crawl budget focuses on core essays & tools)
        const tagEntries = Array.from(tagMap.entries()).sort((a, b) => b[1].items.length - a[1].items.length);
        const tagCards = tagEntries.map(([slug, { items }]) => `
            <article class="card tag-directory-card">
              <h2><a href="/tags/${slug}">#${slug}</a></h2>
              <p>Contains <strong>${items.length}</strong> connected articles, projects, topics, and library items.</p>
            </article>
        `).join("\n");

        await this.writeIndex(
            "tags",
            "Tag Directory",
            "tag",
            "Browse knowledge connections grouped by specific tags across essays, engineering projects, topics, and library entries.",
            tagEntries.length,
            tagCards,
            { noindex: "noindex, follow" }
        );

        // Build individual /tags/<tag> pages (stored as /tags/<tag>.html, served extensionless on Cloudflare Pages)
        for (const [slug, { items }] of tagMap.entries()) {
            const cards = items.map(item => this.components.card(item)).join("\n");
            const entryWord = items.length === 1 ? "published entry" : "published entries";
            await this.writeCustomTagIndex(
                slug,
                `#${slug}`,
                "tag",
                `Browse ${items.length} ${entryWord} tagged with #${slug} across Jonathan Thoms' digital garden, technical essays, and engineering projects.`,
                items.length,
                cards
            );
        }

    }

    async writeCustomTagIndex(tagSlug, headingTitle, type, description, count, cards) {
        await fs.mkdir(path.join(this.output, "tags"), { recursive: true });

        const layoutTemplate = await fs.readFile(path.join(this.layouts, "index.html"), "utf8");
        const baseTemplate = await fs.readFile(path.join(this.layouts, "base.html"), "utf8");
        const headerPartial = await fs.readFile(path.join(this.partials, "header.html"), "utf8");
        const footerPartial = await fs.readFile(path.join(this.partials, "footer.html"), "utf8");

        const graphHtml = `
<section class="graph-container">
    <h2>Interactive #${tagSlug} Knowledge Graph</h2>
    <div id="graph-canvas" class="graph-canvas" data-focus-type="tag" data-focus-tag="${tagSlug}"></div>
</section>`;

        const contentHtml = this.renderer.render(layoutTemplate, {
            title: headingTitle,
            type,
            description,
            count,
            cards,
            focus_tag: tagSlug,
            graph_html: graphHtml
        });

        const siteUrl = config.site.url.replace(/\/$/, "");
        const seoTitle = `${headingTitle} — Tagged Essays & Projects`;
        const desc = description || config.site.description;
        const canonicalUrl = `${siteUrl}/tags/${tagSlug}`;
        const ogImage = `${siteUrl}/images/og-card.jpg`;
        const imageDims = getLocalImageDimensions(ogImage, siteUrl);
        const robotsMeta = "noindex, follow";
        const websiteSchema = buildWebSiteSchema(siteUrl, config.site.description);
        const breadcrumbSchema = "";

        const fullHtml = this.renderer.render(baseTemplate, {
            page_title:        escapeHtmlAttr(`${seoTitle} — ${config.site.title}`),
            site_title:        escapeHtmlAttr(config.site.title),
            site_url:          siteUrl,
            site_author:       escapeHtmlAttr(config.site.author),
            lang:              escapeHtmlAttr(config.site.language || "en"),
            robots_meta:       robotsMeta,
            meta_description:  escapeHtmlAttr(desc),
            website_schema:    websiteSchema,
            breadcrumb_schema: breadcrumbSchema,
            og_title:          escapeHtmlAttr(seoTitle),
            og_type:           "website",
            og_published_time: "",
            og_modified_time:  "",
            og_article_author: "",
            canonical_url:     escapeHtmlAttr(canonicalUrl),
            og_image:          escapeHtmlAttr(ogImage),
            og_image_width:    imageDims ? String(imageDims.width) : "",
            og_image_height:   imageDims ? String(imageDims.height) : "",
            google_adsense:    "",
            focus_tag:         tagSlug,
            header:            headerPartial,
            footer:            footerPartial,
            content:           contentHtml
        });

        await fs.writeFile(path.join(this.output, "tags", `${tagSlug}.html`), fullHtml);
    }

    capitalize(str) {
        if (!str) return "";
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    //--------------------------------------------------

    async writeIndex(folder, title, type, description, count, cards, options = {}) {

        await fs.mkdir(path.join(this.output, folder), { recursive: true });

        const layoutTemplate = await fs.readFile(path.join(this.layouts, "index.html"), "utf8");
        const baseTemplate = await fs.readFile(path.join(this.layouts, "base.html"), "utf8");
        const headerPartial = await fs.readFile(path.join(this.partials, "header.html"), "utf8");
        const footerPartial = await fs.readFile(path.join(this.partials, "footer.html"), "utf8");

        const cardsHtml = (type === "library" || folder === "shit-list" || folder === "projects" || folder === "articles" || folder === "field-notes") ? cards : `<div class="card-grid">${cards}</div>`;

        const isExcludedGraph = folder === "shit-list" || folder === "library" || folder.startsWith("library/") || type === "library";
        let graphHint = "";
        if (type === "article") {
            graphHint = `<p style="margin: -0.35rem 0 1rem 0; font-size: 0.88rem; color: var(--text-muted);">Click any topic node to expand its articles, or double-click a topic to open its hub page.</p>`;
        } else if (type === "field-note") {
            graphHint = `<p style="margin: -0.35rem 0 1rem 0; font-size: 0.88rem; color: var(--text-muted);">Explore how field notes bridge resume milestones, topics, and long-form essays—click any node to inspect or open it.</p>`;
        } else if (type === "topic") {
            graphHint = `<p style="margin: -0.35rem 0 1rem 0; font-size: 0.88rem; color: var(--text-muted);">Click any topic node to expand its essays, field notes, and projects, or double-click a topic to open its hub page.</p>`;
        } else if (type === "theme") {
            graphHint = `<p style="margin: -0.35rem 0 1rem 0; font-size: 0.88rem; color: var(--text-muted);">Click any theme node to expand its connected writing and projects, or double-click a theme to open its page.</p>`;
        }
        const graphHtml = isExcludedGraph ? "" : `
<section class="graph-container">
    <h2>Interactive ${title} Knowledge Graph</h2>
    ${graphHint}
    <div id="graph-canvas" class="graph-canvas" data-focus-type="${type}" data-focus-tag=""></div>
</section>`;

        const contentHtml = this.renderer.render(layoutTemplate, {
            title,
            type,
            description,
            count,
            cards: cardsHtml,
            graph_html: graphHtml
        });

        const siteUrl = config.site.url.replace(/\/$/, "");
        const desc = description || config.site.description;
        const canonicalUrl = `${siteUrl}/${folder}/`;
        const ogImage = `${siteUrl}/images/og-card.jpg`;
        const imageDims = getLocalImageDimensions(ogImage, siteUrl);
        const robotsMeta = options.noindex
            ? (typeof options.noindex === "string" ? options.noindex : "noindex, nofollow")
            : "index, follow, max-image-preview:large";
        const websiteSchema = buildWebSiteSchema(siteUrl, config.site.description);

        const breadcrumbItems = [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": `${siteUrl}/` }
        ];
        if (folder.startsWith("library/")) {
            breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": "Library", "item": `${siteUrl}/library/` });
            breadcrumbItems.push({ "@type": "ListItem", "position": 3, "name": title, "item": canonicalUrl });
        } else {
            breadcrumbItems.push({ "@type": "ListItem", "position": 2, "name": title, "item": canonicalUrl });
        }

        const breadcrumbSchema = options.noindex
            ? ""
            : safeJsonLd({
                  "@context": "https://schema.org",
                  "@type": "BreadcrumbList",
                  "itemListElement": breadcrumbItems
              });

        const fullHtml = this.renderer.render(baseTemplate, {
            page_title:        escapeHtmlAttr(`${title} — ${config.site.title}`),
            site_title:        escapeHtmlAttr(config.site.title),
            site_url:          siteUrl,
            site_author:       escapeHtmlAttr(config.site.author),
            lang:              escapeHtmlAttr(config.site.language || "en"),
            robots_meta:       escapeHtmlAttr(robotsMeta),
            meta_description:  escapeHtmlAttr(desc),
            website_schema:    websiteSchema,
            breadcrumb_schema: breadcrumbSchema,
            og_title:          escapeHtmlAttr(title),
            og_type:           "website",
            og_published_time: "",
            og_modified_time:  "",
            og_article_author: "",
            canonical_url:     escapeHtmlAttr(canonicalUrl),
            og_image:          escapeHtmlAttr(ogImage),
            og_image_width:    imageDims ? String(imageDims.width) : "",
            og_image_height:   imageDims ? String(imageDims.height) : "",
            google_adsense:    "",
            header:            headerPartial,
            footer:            footerPartial,
            content:           contentHtml
        });

        await fs.writeFile(path.join(this.output, folder, "index.html"), fullHtml);

    }

}
