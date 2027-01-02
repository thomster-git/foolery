import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import Renderer from "./renderer.js";
import ComponentBuilder from "./component-builder.js";
import Router from "./router.js";
import parseMarkdown from "./markdown-parser.js";
import config from "../config/atlas.config.js";
import {
    escapeHtmlAttr,
    safeJsonLd,
    buildWebSiteSchema,
    slugifyTag,
    getLocalImageDimensions
} from "./seo-helpers.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default class PageBuilder {

    constructor() {

        this.layouts = path.resolve(__dirname, "../templates/layouts");
        this.partials = path.resolve(__dirname, "../templates/partials");
        this.output = path.resolve(__dirname, "../dist");

        this.renderer = new Renderer();
        this.components = new ComponentBuilder();
        this.router = new Router();

    }

    //--------------------------------------------------
    // Entry Point
    //--------------------------------------------------

    getPlural(type) {
        if (type === "company") return "companies";
        if (["hardware", "software", "music", "documentation"].includes(type)) return type;
        return `${type}s`;
    }

    async build(content) {

        console.log("Generating HTML...");

        await fs.mkdir(this.output, { recursive: true });

        await this.buildHomepage(content);
        await this.buildStartPage(content);
        await this.buildUsesPage();
        await this.buildNowPage();
        await this.buildToolsPage();
        await this.buildDevToolsPage();
        await this.buildResumePage();
        await this.buildInterestsPage();
        await this.buildHirePage();
        await this.buildCreatorEmailPage();
        await this.buildFitnessPage();
        await this.build404Page();
        await this.buildSubscribedPage();
        await this.buildConfirmedPage();
        await this.buildGraphPage();
        await this.buildLabyrinthPage();
        await this.buildLabyrinth3dPage();
        // await this.buildJaysTracker(); // Hidden until next year
        await this.buildFFXTracker();
        await this.buildDragonwildsTracker();
        await this.buildNHLAnalyzer();
        await this.buildNFLAnalyzer();
        await this.buildSportsBettingTracker();
        await this.buildBaseballTrendAnalyzer();
        await this.buildPostseasonAnalyzer();
        await this.buildTwitterDb();
        await this.buildOcarinaPage();
        await this.buildTierList();
        await this.buildUmpireSimulator();
        await this.buildF1ChampionshipCalculator();
        await this.buildStreamSchedule();
        await this.buildOsrsBankSkilling();
        await this.buildGtaVTracker();
        await this.buildSponsorsPage();
        await this.buildAsmonsAiGameJamPage();
        await this.buildDemoPage();
        
        await this.buildWishlistPage(content.filter(x => x.metadata.type === "wishlist"));

        const articles = content.filter(x => x.metadata.type === "article" && x.metadata.status !== "draft");
        articles.sort((a, b) => new Date(b.metadata.created || 0) - new Date(a.metadata.created || 0));
        articles.forEach((article, i) => {
            article.metadata.nextArticle = articles[i - 1] || null;
            article.metadata.prevArticle = articles[i + 1] || null;
        });

        await this.buildCollection(
            articles,
            article => this.buildArticle(article)
        );

        const fieldNotes = content.filter(x => x.metadata.type === "field-note" && x.metadata.status !== "draft");
        fieldNotes.sort((a, b) => new Date(b.metadata.created || 0) - new Date(a.metadata.created || 0));

        await this.buildCollection(
            fieldNotes,
            note => this.buildFieldNote(note)
        );

        await this.buildCollection(
            content.filter(x => x.metadata.type === "topic"),
            topic => this.buildTopic(topic, content)
        );

        await this.buildCollection(
            content.filter(x => x.metadata.type === "project"),
            project => this.buildProject(project)
        );

        await this.buildCollection(
            content.filter(x => x.metadata.type === "theme"),
            theme => this.buildTheme(theme, content)
        );

        await this.buildCollection(
            content.filter(x => x.metadata.type === "collection"),
            col => this.buildCustomCollection(col)
        );

        await this.buildCollection(
            content.filter(x => x.metadata.type === "tweet"),
            tweet => this.buildTweet(tweet)
        );

        const libraryTypes = ["book", "company", "course", "creator", "game", "hardware", "service", "software", "tool", "website", "documentation", "music"];
        await this.buildCollection(
            content.filter(x => libraryTypes.includes(x.metadata.type)),
            item => this.buildLibraryItem(item)
        );

        await this.buildCollection(
            content.filter(x => x.metadata.type === "tv-show"),
            item => this.buildTvShowItem(item)
        );

        await this.buildCollection(
            content.filter(x => x.metadata.type === "shit-list"),
            item => this.buildShitListItem(item)
        );

        console.log("✓ HTML Generated");

        return true;

    }

    //--------------------------------------------------
    // Generic Collection Builder
    //--------------------------------------------------

    async buildCollection(collection, callback) {

        for (const item of collection) {

            await callback(item);

        }

    }

    //--------------------------------------------------
    // Homepage
    //--------------------------------------------------

    async buildHomepage(content) {

        const template = await this.loadLayout("homepage.html");

        const toYmd = (val) => {
            if (!val) return "";
            if (val instanceof Date) return isNaN(val.getTime()) ? "" : val.toISOString().slice(0, 10);
            const parsed = new Date(val);
            return isNaN(parsed.getTime()) ? String(val).slice(0, 10) : parsed.toISOString().slice(0, 10);
        };

        const sortedArticles = content
            .filter(x => x.metadata.type === "article" && x.metadata.status !== "draft")
            .sort((a, b) => {
                const timeA = new Date(a.metadata.created || a.metadata.updated || "2000-01-01").getTime() || 0;
                const timeB = new Date(b.metadata.created || b.metadata.updated || "2000-01-01").getTime() || 0;
                return timeB - timeA;
            })
            .slice(0, 9);

        let recentArticles = "";
        if (sortedArticles.length > 0) {
            const latest = sortedArticles[0];
            const latestUrl = this.components.getUrl(latest);
            const latestDate = toYmd(latest.metadata.created || latest.metadata.updated);
            const rest = sortedArticles.slice(1);
            const listItems = rest.map(a => {
                const url = this.components.getUrl(a);
                const d = toYmd(a.metadata.created || a.metadata.updated);
                const sum = a.metadata.summary ? a.metadata.summary.replace(/<[^>]*>/g, "") : "";
                const shortSum = sum.length > 135 ? sum.slice(0, 132) + "..." : sum;
                return `<li class="essay-archive-item">
                    <span class="essay-archive-date">${d}</span>
                    <div>
                        <a href="${url}" class="essay-archive-title">${a.metadata.title}</a>
                        ${shortSum ? `<div style="color: var(--text-muted); font-size: 0.88rem; margin-top: 0.15rem;">${shortSum}</div>` : ""}
                    </div>
                </li>`;
            }).join("\n");

            recentArticles = `<article class="essay-feature">
                <div class="essay-feature-meta">Latest Essay · ${latestDate}</div>
                <h3><a href="${latestUrl}">${latest.metadata.title}</a></h3>
                <p style="color: var(--text-muted); font-size: 0.98rem; line-height: 1.65; margin: 0 0 0.85rem 0;">${latest.metadata.summary || ""}</p>
                <a href="${latestUrl}" class="inline-tool-link">Read the full essay &rarr;</a>
            </article>
            ${rest.length > 0 ? `<ul class="essay-archive-list">\n${listItems}\n</ul>` : ""}`;
        }

        const projects = content
            .filter(x => x.metadata.type === "project")
            .slice(0, 4)
            .map(project => this.components.projectCard(project))
            .join("\n");

        const topics = content
            .filter(x => x.metadata.type === "topic" && x.metadata.status !== "draft")
            .slice(0, 6)
            .map(topic => this.components.topicCard(topic))
            .join("\n");

        const adSidebarHtml = await this.loadPartial("ad-sidebar.html");
        const tweets = content
            .filter(x => x.metadata.type === "tweet")
            .sort((a, b) => {
                const aScore = (a.metadata.favorites || 0) + (a.metadata.retweets || 0);
                const bScore = (b.metadata.favorites || 0) + (b.metadata.retweets || 0);
                return bScore - aScore;
            })
            .slice(0, 8);
        const twitterFeedHtml = this.components.twitterFeed(tweets);

        const html = await this.wrapPage(

            this.renderer.render(template, {

                recent_articles: recentArticles,
                projects: projects,
                topics: topics,
                ad_sidebar: adSidebarHtml,
                newsletter: await this.loadPartial("newsletter.html"),
                twitter_feed: "" // Hiding for now until spreadsheet is ready

            }),

            "Thoms Foolery — Digital Garden, Systems & Interactive Tools",
            { description: config.site.description, path: "/", ogType: "website" }

        );

        await fs.writeFile(

            path.join(this.output, "index.html"),

            html

        );

    }

    async buildNowPage() {
        const folder = path.join(this.output, "now");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("now.html");
        const title = "What I'm Doing Now — Jonathan Thoms";
        const html = await this.wrapPage(
            template,
            title,
            {
                description: "What Jonathan Thoms is playing, practicing, building, and following right now in Carbonear, Newfoundland.",
                path: "/now/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    //--------------------------------------------------
    //--------------------------------------------------
    // Twitter DB Tool
    //--------------------------------------------------

    async buildTwitterDb() {
        const folder = path.join(this.output, "tools", "twitter-db");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("twitter-db.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        
        const contentHtml = this.renderer.render(
            template,
            { ad_sidebar: adSidebar }
        );

        const title = "Twitter URL Database Generator";
        let html = await this.wrapPage(
            contentHtml,
            title,
            {
                description: "Internal developer utility for generating structured JSON records for Project Atlas tweet ingestion.",
                path: "/tools/twitter-db/",
                ogType: "website",
                noindex: true
            }
        );

        await fs.writeFile(
            path.join(folder, "index.html"),
            html
        );
    }

    // Ocarina Practice Tool
    async buildOcarinaPage() {
        const folder = path.join(this.output, "tools", "ocarina");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("ocarina.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const suggestionsCta = await this.loadPartial("suggestions-cta.html");

        const title = "Free 12-Hole Ocarina Tuner, Fingering Chart & Songbook";
        let html = await this.wrapPage(
            this.renderer.render(template, { ad_sidebar: adSidebar, "suggestions-cta": suggestionsCta }),
            title,
            {
                description: "Free 12-hole Alto C ocarina practice suite with a fingering chart, live microphone pitch tuner, playable Zelda OoT melodies, and OBS overlay.",
                path: "/tools/ocarina/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    //--------------------------------------------------
    // Tools Page
    //--------------------------------------------------

    
    async buildDevToolsPage() {
        console.log("  Building Dev Tools Page...");
        const template = await this.loadLayout("devtools.html");
        const html = await this.wrapPage(
            this.renderer.render(template, { title: "Dev Tools" }),
            "Dev & Internal Tools",
            {
                description: "Internal developer utilities and publishing tools for Project Atlas.",
                path: "/devtools/",
                ogType: "website",
                noindex: true
            }
        );
        const dir = path.resolve(this.output, "devtools");
        await fs.mkdir(dir, { recursive: true });
        await fs.writeFile(path.resolve(dir, "index.html"), html);
    }

    async buildToolsPage() {
        const folder = path.join(this.output, "tools");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("tools.html");
        
        const contentHtml = this.renderer.render(template, {});

        const title = "Interactive Gaming, Sports Analytics & Music Tools";
        let html = await this.wrapPage(
            contentHtml,
            title,
            {
                description: "Free browser-native tools: 3D MLB Umpire Simulator, 12-Hole Ocarina Tuner, 2026 F1 Calculator, NFL/NHL/MLB Trend Analyzers, and game trackers.",
                path: "/tools/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    // Sports Betting Tracker
    async buildSportsBettingTracker() {
        const folder = path.join(this.output, "tools");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("sports-betting.html");
        
        const title = "Sports Betting & Bankroll Analytics Tracker";
        let html = await this.wrapPage(
            this.renderer.render(template, {}),
            title,
            {
                description: "Interactive sports betting slip tracker, ROI analyzer, and bankroll performance log across NHL, NFL, and MLB markets.",
                path: "/tools/sports-betting/",
                ogType: "website",
                noindex: "noindex, follow"
            }
        );

        const cleanFolder = path.join(folder, "sports-betting");
        await fs.mkdir(cleanFolder, { recursive: true });
        await fs.writeFile(path.join(cleanFolder, "index.html"), html);
    }

    // Jays Tracker
    async buildJaysTracker() {
        const folder = path.join(this.output, "tools");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("blue-jays.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        
        const title = "Toronto Blue Jays Postseason Odds & Standings Tracker";
        let html = await this.wrapPage(
            this.renderer.render(template, { ad_sidebar: adSidebar }),
            title,
            {
                description: "Live tracker and statistical breakdown for the Toronto Blue Jays AL East standings, Wild Card race, and postseason probabilities.",
                path: "/tools/blue-jays/",
                ogType: "website"
            }
        );

        const cleanFolder = path.join(folder, "blue-jays");
        await fs.mkdir(cleanFolder, { recursive: true });
        await fs.writeFile(path.join(cleanFolder, "index.html"), html);
    }

    // FFX Tracker
    async buildFFXTracker() {
        const folder = path.join(this.output, "tools", "ffx-tracker");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("ffx-tracker.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const suggestionsCta = await this.loadPartial("suggestions-cta.html");
        
        const title = "Free Final Fantasy X (FFX) 100% Completion Checklist";
        let html = await this.wrapPage(
            this.renderer.render(template, { ad_sidebar: adSidebar, "suggestions-cta": suggestionsCta }),
            title,
            {
                description: "Free interactive Final Fantasy X 100% completionist tracker: Al Bhed Primers, Celestial Weapons, Monster Arena captures, Sphere Grid & Dark Aeons.",
                path: "/tools/ffx-tracker/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    // GTA V 100% & Achievements Tracker
    async buildGtaVTracker() {
        const folder = path.join(this.output, "tools", "gta-v-tracker");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("gta-v-tracker.html");

        const title = "GTA V 100% Achievements & Completion Checklist Tracker";
        let html = await this.wrapPage(
            this.renderer.render(template, {}),
            title,
            {
                description: "Free GTA V 100% completion & achievement checklist: chronological missions, optimal heist crews, $2.14B Lester stock market timings & collectibles.",
                path: "/tools/gta-v-tracker/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    // Dragonwilds Tracker
    async buildDragonwildsTracker() {
        const folder = path.join(this.output, "tools", "dragonwilds-tracker");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("dragonwilds-tracker.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const suggestionsCta = await this.loadPartial("suggestions-cta.html");
        
        const title = "RuneScape: Dragonwilds Guide, Quest & Shard Tracker";
        let html = await this.wrapPage(
            this.renderer.render(template, { ad_sidebar: adSidebar, "suggestions-cta": suggestionsCta }),
            title,
            {
                description: "Free RuneScape: Dragonwilds walkthrough (Chapters 1–10), quest checklist, all 13 Dreaming Stone shard locations, armor tiers, and vault timers.",
                path: "/tools/dragonwilds-tracker/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    // Tier List Creator
    async buildTierList() {
        const folder = path.join(this.output, "tools", "tier-list");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("tier-list.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const suggestionsCta = await this.loadPartial("suggestions-cta.html");
        
        const title = "Free Tier List Maker — Clipboard Paste & PNG Export";
        let html = await this.wrapPage(
            this.renderer.render(template, { ad_sidebar: adSidebar, "suggestions-cta": suggestionsCta }),
            title,
            {
                description: "Free browser-based Tier List Creator with instant screenshot clipboard pasting, multi-image drag-and-drop, customizable S–F rows, and high-res PNG export.",
                path: "/tools/tier-list/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    // Umpire Simulator
    async buildUmpireSimulator() {
        const folder = path.join(this.output, "tools", "umpire-simulator");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("umpire-simulator.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const suggestionsCta = await this.loadPartial("suggestions-cta.html");
        
        const title = "Free 3D MLB Umpire Simulator — Call Balls & Strikes";
        let html = await this.wrapPage(
            this.renderer.render(template, { ad_sidebar: adSidebar, "suggestions-cta": suggestionsCta }),
            title,
            {
                description: "Free 3D MLB umpire simulator behind home plate with Statcast pitch physics, shadow-zone accuracy grading, and post-game ABS challenge scorecards.",
                path: "/tools/umpire-simulator/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    // F1 Championship Calculator
    async buildF1ChampionshipCalculator() {
        const folder = path.join(this.output, "tools", "f1-championship-calculator");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("f1-championship-calculator.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const suggestionsCta = await this.loadPartial("suggestions-cta.html");
        
        const title = "2026 F1 Championship Calculator — WDC & WCC Sim";
        let html = await this.wrapPage(
            this.renderer.render(template, { ad_sidebar: adSidebar, "suggestions-cta": suggestionsCta }),
            title,
            {
                description: "Free 2026 F1 Championship Calculator & what-if simulator. Test 2026 GP and Sprint finishes for exact Drivers' (WDC) and Constructors' (WCC) magic numbers.",
                path: "/tools/f1-championship-calculator/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    // Stream Schedule Calendar
    async buildStreamSchedule() {
        const folder = path.join(this.output, "tools", "stream-schedule");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("stream-schedule.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const suggestionsCta = await this.loadPartial("suggestions-cta.html");
        
        const title = "Live Stream Broadcast Schedule & Local Timezone Calendar";
        let html = await this.wrapPage(
            this.renderer.render(template, { ad_sidebar: adSidebar, "suggestions-cta": suggestionsCta }),
            title,
            {
                description: "Interactive Twitch broadcast schedule for Thoms Foolery with automatic local timezone conversion, weekly/monthly views, and iCal (.ics) export.",
                path: "/tools/stream-schedule/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    // OSRS Bank Skilling Profit Calculator
    async buildOsrsBankSkilling() {
        const folder = path.join(this.output, "tools", "osrs-bank-skilling");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("osrs-bank-skilling.html");
        
        const title = "Free OSRS Bank Skilling & GE Flip Profit Calculator";
        let html = await this.wrapPage(
            this.renderer.render(template, {}),
            title,
            {
                description: "Free real-time OSRS bank skilling & GE flip calculator with live margins, 2% GE tax, GP/XP, and GP/hr for Fletching, Herblore, Alch & Crafting.",
                path: "/tools/osrs-bank-skilling/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    // NHL Trend Analyzer
    async buildNHLAnalyzer() {
        const folder = path.join(this.output, "tools", "nhl-trend-analyzer");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("nhl-trend-analyzer.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const suggestionsCta = await this.loadPartial("suggestions-cta.html");
        
        const title = "2026 NHL Playoff Picture, Power Rankings & Analyzer";
        let html = await this.wrapPage(
            this.renderer.render(template, { ad_sidebar: adSidebar, "suggestions-cta": suggestionsCta }),
            title,
            {
                description: "Live 2026 NHL Playoff Picture (East & West Wild Card), animated Power Rankings, Head-to-Head Matchup Predictor, 25 team metrics (PDO, PP/PK, Goal Diff), and Chart Studio.",
                path: "/tools/nhl-trend-analyzer/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    // NFL Trend Analyzer
    async buildNFLAnalyzer() {
        const folder = path.join(this.output, "tools", "nfl-trend-analyzer");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("nfl-trend-analyzer.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const suggestionsCta = await this.loadPartial("suggestions-cta.html");
        
        const title = "2026 NFL Playoff Picture & Trend Analyzer";
        let html = await this.wrapPage(
            this.renderer.render(template, { ad_sidebar: adSidebar, "suggestions-cta": suggestionsCta }),
            title,
            {
                description: "Live 2026 NFL Playoff Picture, mathematical AFC/NFC clinching & elimination solver, 26-metric team trend charts, and head-to-head matchup win probability.",
                path: "/tools/nfl-trend-analyzer/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    // Baseball Trend Analyzer
    async buildBaseballTrendAnalyzer() {
        const folder = path.join(this.output, "tools", "baseball-trend-analyzer");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("baseball-trend-analyzer.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const suggestionsCta = await this.loadPartial("suggestions-cta.html");
        
        const title = "Free 2026 MLB Trend Analyzer — Run Diff & Stats";
        let html = await this.wrapPage(
            this.renderer.render(template, { ad_sidebar: adSidebar, "suggestions-cta": suggestionsCta }),
            title,
            {
                description: "Free MLB trend analyzer (2016–2026) across 20 metrics: Run Differential, Pythagorean Win %, Luck Gap, 1-run games, shutouts & home/road splits.",
                path: "/tools/baseball-trend-analyzer/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    // MLB Postseason Analyzer
    async buildPostseasonAnalyzer() {
        const folder = path.join(this.output, "tools", "postseason-baseball-analyzer");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("postseason-baseball-analyzer.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const suggestionsCta = await this.loadPartial("suggestions-cta.html");
        
        const title = "Free MLB Postseason Momentum Analyzer (PMI)";
        let html = await this.wrapPage(
            this.renderer.render(template, { ad_sidebar: adSidebar, "suggestions-cta": suggestionsCta }),
            title,
            {
                description: "Free MLB Postseason Momentum Index (PMI) visualizer with round-milestone alignment, rest bridges, velocity swings, and World Series comparisons.",
                path: "/tools/postseason-baseball-analyzer/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    //--------------------------------------------------
    // Sponsors Page
    //--------------------------------------------------

    async buildSponsorsPage() {
        const folder = path.join(this.output, "sponsors");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("sponsors.html");

        const html = await this.wrapPage(
            this.renderer.render(template, {}),
            "Sponsorships & Partnerships",
            { description: "Partner with Jonathan Thoms and Thom's Foolery across interactive tools, engineering essays, and live streams.", path: "/sponsors/", ogType: "website" }
        );

        await fs.writeFile(
            path.join(folder, "index.html"),
            html
        );
    }

    //--------------------------------------------------
    // 404 Page
    //--------------------------------------------------

    async build404Page() {
        const template = await this.loadLayout("404.html");

        const html = await this.wrapPage(
            this.renderer.render(template, {}),
            "Page Not Found",
            { description: "Signal Lost - Room 404", path: "/404.html", ogType: "website", noindex: true }
        );

        await fs.writeFile(
            path.join(this.output, "404.html"),
            html
        );
    }

    //--------------------------------------------------
    // Buttondown Pages
    //--------------------------------------------------

    async buildSubscribedPage() {
        const folder = path.join(this.output, "subscribed");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("subscribed.html");

        const html = await this.wrapPage(
            this.renderer.render(template, {}),
            "Check Your Inbox",
            {
                description: "Please confirm your subscription to the Thoms Foolery newsletter.",
                path: "/subscribed/",
                ogType: "website",
                noindex: true
            }
        );

        await fs.writeFile(
            path.join(folder, "index.html"),
            html
        );
    }

    async buildConfirmedPage() {
        const folder = path.join(this.output, "confirmed");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("confirmed.html");

        const html = await this.wrapPage(
            this.renderer.render(template, {}),
            "Subscription Confirmed",
            {
                description: "You are officially subscribed to the Thoms Foolery newsletter.",
                path: "/confirmed/",
                ogType: "website",
                noindex: true
            }
        );

        await fs.writeFile(
            path.join(folder, "index.html"),
            html
        );
    }

    //--------------------------------------------------
    // Graph Page
    //--------------------------------------------------

    async buildGraphPage() {
        const folder = path.join(this.output, "graph");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("graph.html");

        const html = await this.wrapPage(
            this.renderer.render(template, {}),
            "Interactive Digital Garden Knowledge Map",
            {
                description: "Explore the interactive node-link knowledge graph connecting essays, engineering projects, gaming guides, and themes across Thom's Foolery.",
                path: "/graph/",
                ogType: "website",
                noindex: "noindex, follow"
            }
        );

        await fs.writeFile(
            path.join(folder, "index.html"),
            html
        );
    }

    //--------------------------------------------------
    // Mind Labyrinth Page
    //--------------------------------------------------

    async buildLabyrinthPage() {
        const folder = path.join(this.output, "labyrinth");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("labyrinth.html");
        const siteUrl = config.site.url.replace(/\/$/, "");
        const ogImage = `${siteUrl}/images/og-card.jpg`;
        const dims = getLocalImageDimensions(ogImage, siteUrl) || { width: 1200, height: 670 };
        const desc = "Navigate Jonathan Thoms' interconnected digital garden as an interactive 2D isometric Mind Labyrinth.";
        const jsonLd = safeJsonLd({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Mind Labyrinth — Interactive Knowledge Explorer",
            "description": desc,
            "url": `${siteUrl}/labyrinth/`,
            "applicationCategory": "EducationalApplication",
            "operatingSystem": "Web Browser",
            "author": {
                "@type": "Person",
                "name": "Jonathan Thoms",
                "url": siteUrl
            }
        });

        const baseHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mind Labyrinth — Interactive 2D Knowledge Explorer — Thoms Foolery</title>
    <meta name="description" content="${escapeHtmlAttr(desc)}">
    <meta name="author" content="Jonathan Thoms">
    <meta name="robots" content="noindex, follow">
    <link rel="canonical" href="${siteUrl}/labyrinth/">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Thoms Foolery">
    <meta property="og:title" content="Mind Labyrinth — Interactive 2D Knowledge Explorer">
    <meta property="og:description" content="${escapeHtmlAttr(desc)}">
    <meta property="og:url" content="${siteUrl}/labyrinth/">
    <meta property="og:image" content="${ogImage}">
    <meta property="og:image:width" content="${dims.width}">
    <meta property="og:image:height" content="${dims.height}">
    <meta property="og:locale" content="en_CA">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:site" content="@ThomsFoolery">
    <meta name="twitter:creator" content="@ThomsFoolery">
    <meta name="twitter:title" content="Mind Labyrinth — Interactive 2D Knowledge Explorer">
    <meta name="twitter:description" content="${escapeHtmlAttr(desc)}">
    <meta name="twitter:image" content="${ogImage}">
    <link rel="icon" type="image/svg+xml" href="${siteUrl}/images/logo.svg">
    <link rel="stylesheet" href="/css/atlas.css">
    ${jsonLd}
    <style>
        body, html { margin: 0; padding: 0; overflow: hidden; background: #141311; }
        .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
    </style>
</head>
<body>
    <h1 class="sr-only">Mind Labyrinth — Interactive 2D Knowledge Explorer</h1>
    ${template}
</body>
</html>`;

        await fs.writeFile(
            path.join(folder, "index.html"),
            baseHTML
        );
    }

    async buildLabyrinth3dPage() {
        const folder = path.join(this.output, "labyrinth3d");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("labyrinth3d.html");
        const siteUrl = config.site.url.replace(/\/$/, "");
        const ogImage = `${siteUrl}/images/og-card.jpg`;
        const dims = getLocalImageDimensions(ogImage, siteUrl) || { width: 1200, height: 670 };
        const desc = "Explore Jonathan Thoms' digital garden in a first-person 3D WebGL labyrinth of connected essays, tools, and engineering projects.";
        const jsonLd = safeJsonLd({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Mind Labyrinth 3D — WebGL Knowledge Explorer",
            "description": desc,
            "url": `${siteUrl}/labyrinth3d/`,
            "applicationCategory": "EducationalApplication",
            "operatingSystem": "Web Browser",
            "author": {
                "@type": "Person",
                "name": "Jonathan Thoms",
                "url": siteUrl
            }
        });

        const baseHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mind Labyrinth 3D — WebGL Knowledge Explorer — Thoms Foolery</title>
    <meta name="description" content="${escapeHtmlAttr(desc)}">
    <meta name="author" content="Jonathan Thoms">
    <meta name="robots" content="noindex, follow">
    <link rel="canonical" href="${siteUrl}/labyrinth3d/">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Thoms Foolery">
    <meta property="og:title" content="Mind Labyrinth 3D — WebGL Knowledge Explorer">
    <meta property="og:description" content="${escapeHtmlAttr(desc)}">
    <meta property="og:url" content="${siteUrl}/labyrinth3d/">
    <meta property="og:image" content="${ogImage}">
    <meta property="og:image:width" content="${dims.width}">
    <meta property="og:image:height" content="${dims.height}">
    <meta property="og:locale" content="en_CA">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:site" content="@ThomsFoolery">
    <meta name="twitter:creator" content="@ThomsFoolery">
    <meta name="twitter:title" content="Mind Labyrinth 3D — WebGL Knowledge Explorer">
    <meta name="twitter:description" content="${escapeHtmlAttr(desc)}">
    <meta name="twitter:image" content="${ogImage}">
    <link rel="icon" type="image/svg+xml" href="${siteUrl}/images/logo.svg">
    <link rel="stylesheet" href="/css/atlas.css">
    ${jsonLd}
    <style>
        body, html { margin: 0; padding: 0; overflow: hidden; background: #141311; }
        .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
    </style>
</head>
<body>
    <h1 class="sr-only">Mind Labyrinth 3D — WebGL Knowledge Explorer</h1>
    ${template}
</body>
</html>`;

        await fs.writeFile(
            path.join(folder, "index.html"),
            baseHTML
        );
    }

    //--------------------------------------------------
    // Resume Page
    //--------------------------------------------------

    async buildResumePage() {
        const folder = path.join(this.output, "resume");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("resume.html");

        const html = await this.wrapPage(
            this.renderer.render(template, {}),
            "Resume & Experience",
            { description: "Jonathan Thoms - Professional Experience & Resume", path: "/resume/", ogType: "profile" }
        );

        await fs.writeFile(
            path.join(folder, "index.html"),
            html
        );
    }

    //--------------------------------------------------
    // Interests & Obsessions Page
    //--------------------------------------------------

    async buildInterestsPage() {
        const folder = path.join(this.output, "interests");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("interests.html");

        const title = "Interests & Obsessions - Jonathan Thoms";
        const html = await this.wrapPage(
            this.renderer.render(template, {}),
            title,
            { description: "Jonathan Thoms - Broad interests, deep technical curiosities, and personal obsessions.", path: "/interests/", ogType: "website" }
        );

        await fs.writeFile(
            path.join(folder, "index.html"),
            html
        );
    }

    //--------------------------------------------------
    // Hire / Work With Me Page
    //--------------------------------------------------

    async buildHirePage() {
        const folder = path.join(this.output, "hire");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("hire.html");

        const title = "Work With Jonathan Thoms - Pragmatic Systems & Rapid Micro-Builds";
        const html = await this.wrapPage(
            this.renderer.render(template, {}),
            title,
            { description: "Hire Jonathan Thoms for high-density 1-on-1 systems architecture reviews, 5-day custom web tool micro-builds, and autonomous community automation bots.", path: "/hire/", ogType: "website" }
        );

        await fs.writeFile(
            path.join(folder, "index.html"),
            html
        );
    }

    //--------------------------------------------------
    // Creator Email & Domain Setup Service Page
    //--------------------------------------------------

    async buildCreatorEmailPage() {
        const folder = path.join(this.output, "creator-email");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("creator-email.html");

        const title = "Creator Email & Domain Setup — Zero-Trust Custom Email | Thoms Foolery";
        const html = await this.wrapPage(
            this.renderer.render(template, {}),
            title,
            {
                description: "Turnkey, zero-password custom email & DMARC setup for content creators on Google Workspace, Microsoft 365 (Outlook), Fastmail, or Zoho Mail.",
                path: "/creator-email/",
                ogType: "website"
            }
        );

        await fs.writeFile(
            path.join(folder, "index.html"),
            html
        );
    }

    //--------------------------------------------------
    // Asmongold's AI Game Jam 2027 Devlog & Hub Page
    //--------------------------------------------------

    async buildAsmonsAiGameJamPage() {
        const folder = path.join(this.output, "asmonsaigamejam");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("asmonsaigamejam.html");
        const newsletter = await this.loadPartial("newsletter.html");

        const title = "Asmongold's AI Game Jam 2027: ai-printer-sim Solo Devlog & Rules";
        const html = await this.wrapPage(
            this.renderer.render(template, { newsletter }),
            title,
            {
                description: "Follow Jonathan Thoms' 28-day solo devlog (ai-printer-sim) for Asmongold's $100,000 AI Game Jam (Jan 1 – Feb 1, 2027), plus official rules, jam comparison, and browser playtest.",
                path: "/asmonsaigamejam/",
                ogType: "website"
            }
        );

        await fs.writeFile(
            path.join(folder, "index.html"),
            html
        );
    }

    //--------------------------------------------------
    // ai-printer-sim Browser Playtest Demo Host
    //--------------------------------------------------

    async buildDemoPage() {
        const folder = path.join(this.output, "demo");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("demo.html");

        const title = "ai-printer-sim — Browser Playtest Demo (AI Game Jam 2027)";
        const html = await this.wrapPage(
            this.renderer.render(template, {}),
            title,
            {
                description: "Playtest ai-printer-sim free in your browser—Jonathan Thoms' solo game built from scratch for Asmongold's $100,000 AI Game Jam 2027. Zero install, zero login.",
                path: "/demo/",
                ogType: "website"
            }
        );

        await fs.writeFile(
            path.join(folder, "index.html"),
            html
        );
    }

    //--------------------------------------------------
    // Fitness Page
    //--------------------------------------------------

    async buildFitnessPage() {
        const folder = path.join(this.output, "fitness");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("fitness.html");

        const html = await this.wrapPage(
            this.renderer.render(template, {}),
            "Fitness Lock-In Dashboard",
            {
                description: "Jonathan Thoms' personal fitness lock-in dashboard tracking strength training, body recomposition metrics, daily habits, and health milestones.",
                path: "/fitness/",
                ogType: "website",
                noindex: true
            }
        );

        await fs.writeFile(
            path.join(folder, "index.html"),
            html
        );
    }

    //--------------------------------------------------
    // Wishlist Page
    //--------------------------------------------------

    async buildWishlistPage(items) {
        const folder = path.join(this.output, "wishlist");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("wishlist.html");

        // Sort items: Active first, then priority (ascending), then created date (descending)
        items.sort((a, b) => {
            if (a.metadata.status !== b.metadata.status) {
                return a.metadata.status === "active" ? -1 : 1;
            }
            const prioA = a.metadata.priority != null ? Number(a.metadata.priority) : 99;
            const prioB = b.metadata.priority != null ? Number(b.metadata.priority) : 99;
            if (prioA !== prioB) return prioA - prioB;
            return new Date(b.metadata.created || 0) - new Date(a.metadata.created || 0);
        });

        const activeItems = items.filter(i => i.metadata.status === "active");
        const draftItems = items.filter(i => i.metadata.status === "draft");

        const activeHtml = activeItems.map(item => `
            <div id="${item.metadata.id}" class="wishlist-card">
                <div class="wishlist-header">
                    <div>
                        <div class="wishlist-meta-line">${item.metadata.category || 'Gear'}${item.metadata.paired_with ? ` · <span class="wishlist-paired-note">Paired: ${item.metadata.paired_with}</span>` : ''}</div>
                        <h2 class="wishlist-title">${item.metadata.title}</h2>
                    </div>
                    <span class="wishlist-price">${item.metadata.price || 'TBD'}</span>
                </div>
                <div class="wishlist-body">
                    ${this.markdown(item.body || "")}
                </div>
                <div class="wishlist-footer">
                    ${item.metadata.url && item.metadata.url !== '#' ?
                        `<a href="${item.metadata.url}" target="_blank" rel="noopener noreferrer" class="wishlist-btn">View Listing &nearr;</a>` :
                        `<span class="wishlist-btn disabled">Researching</span>`}
                </div>
            </div>
        `).join('\n');

        const draftHtml = draftItems.map(item => `
            <li id="${item.metadata.id}" class="wishlist-draft-row">
                <div class="wishlist-draft-head">
                    <span class="wishlist-draft-cat">${item.metadata.category || 'Idea'}</span>
                    <strong class="wishlist-draft-title">${item.metadata.title}</strong>
                    <span class="wishlist-draft-status">${item.metadata.price && item.metadata.price !== 'TBD' ? item.metadata.price : 'Researching'}</span>
                </div>
                <div class="wishlist-draft-body">
                    ${this.markdown(item.body || "")}
                </div>
            </li>
        `).join('\n');

        const html = await this.wrapPage(
            this.renderer.render(template, {
                active_items: activeHtml,
                draft_items: draftHtml,
                active_count: String(activeItems.length),
                draft_count: String(draftItems.length)
            }),
            "The Wishlist",
            { description: "Hardware, music gear, and workshop tools currently on Jonathan Thoms' radar—plus the context behind why each item is on the list.", path: "/wishlist/", ogType: "website" }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);
    }

    //--------------------------------------------------
    // Article
    //--------------------------------------------------

    async buildArticle(article) {

        const folder = path.join(this.output, "articles");

        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("article.html");

        let bodyHtml = this.markdown(article.body);
        if (article.metadata.access === "paid" || article.metadata.access === "members") {
            let teaser = "";
            let fullBody = "";
            if (article.body.includes("<!-- more -->")) {
                const parts = article.body.split("<!-- more -->");
                teaser = parts[0];
                fullBody = this.markdown(parts.slice(1).join("<!-- more -->"));
            } else {
                const paragraphs = article.body.split("\n\n");
                teaser = paragraphs.slice(0, 2).join("\n\n") || paragraphs[0] || "";
                fullBody = this.markdown(paragraphs.slice(2).join("\n\n"));
            }

            const isAkira = article.metadata.id === "my-story-with-the-akira-ransomware-attack";
            const teaserDesc = isAkira 
              ? "The technical containment was only the beginning. This flagship investigative essay is unlocked for supporters who subscribe—featuring the untouched Datto lifeline, toxic owner remarks, stolen credit, the WiFi Pineapple and night-shift torrenting post-mortem, and the autistic burnout that followed."
              : "Support future independent technical journalism and unlock the full deep-dive essay.";
            const btnText = isAkira 
              ? "Unlock with Supporter Subscription" 
              : "Unlock with Supporter Pass";

            bodyHtml = `
            <div class="article-teaser-section">
              ${this.markdown(teaser)}
            </div>
            
            <div class="paywall-wrapper">
              <!-- Blurred Content Preview -->
              <div class="gated-full-content premium-blur" id="gated-full-content" style="max-height: 460px; overflow: hidden; position: relative; pointer-events: none; user-select: none; filter: blur(6px); opacity: 0.35;">
                ${fullBody}
                <div id="gated-fade-overlay" style="position: absolute; bottom: 0; left: 0; right: 0; height: 260px; background: linear-gradient(to bottom, transparent, var(--bg-main)); pointer-events: none;"></div>
              </div>

              <!-- Unified Scorebook & Riven Slate Paywall Card -->
              <div class="lock-screen paywall-card-modern" id="paywall-card">
                <div class="paywall-badge">Supporter Exclusive</div>
                <h3>Continue Reading With a Supporter Pass</h3>
                <p class="paywall-lead">
                  ${teaserDesc}
                </p>

                <ul class="paywall-perks" aria-label="Included with a Supporter Pass">
                  <li>All supporter-exclusive deep dives (<em>Akira Ransomware</em>, <em>White-Box Server Blueprint</em>, <em>Grade 9 French Test</em>, and future essays)</li>
                  <li>Full Autobiography &amp; personal timeline chapters on <a href="/resume/" class="inline-tool-link">/resume</a></li>
                  <li>Printable PDF companions &amp; upcoming Vault drops</li>
                </ul>

                <!-- Lemon Squeezy Supporter Button -->
                <a href="https://thomsfoolery.lemonsqueezy.com/checkout/buy/00a8892a-289a-40dc-acab-1f6cb4a4428b?embed=1" class="paywall-cta-btn lemonsqueezy-button" id="lemon-supporter-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>
                  <span>${btnText} ($5 / 4 Weeks)</span>
                </a>

                <!-- Supporter Token / License Key Unlock -->
                <div class="paywall-divider-row">
                  <span>Already have a license key or token?</span>
                </div>

                <div class="paywall-unlock-row">
                  <input type="text" id="passcode-input" class="paywall-input" placeholder="Paste License Key or Atlas-... token" aria-label="Paste License Key or Supporter Token" autocomplete="off" spellcheck="false" />
                  <button type="button" class="paywall-unlock-btn" id="passcode-submit-btn" onclick="checkArticlePasscode()">Unlock</button>
                </div>
                <p id="auth-error" class="paywall-error"></p>

                <p class="paywall-footnote">
                  Subscribers receive a license key immediately by email. Twitch sub, Discord patron, peer, or student? <a href="/contact/">Request a free supporter token</a>.
                </p>
              </div>
            </div>

            <script>
            (function() {
              function getDeviceId() {
                let id = localStorage.getItem('atlas_device_id');
                if (!id) {
                  id = 'dev_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36);
                  localStorage.setItem('atlas_device_id', id);
                }
                const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || 'Device';
                return 'Atlas Reader (' + platform + ' #' + id.slice(-4) + ')';
              }

              function validateOfflineToken(token) {
                if (!token) return false;
                const cleaned = token.trim();
                if (!cleaned.startsWith("Atlas-")) return false;
                try {
                  const b64 = cleaned.replace("Atlas-", "");
                  const obj = JSON.parse(atob(b64));
                  if (!obj.e || !obj.s) return false;
                  const SECRET = "AtlasPass2026";
                  const cyrb53 = (str, seed = 0) => {
                    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
                    for (let i = 0, ch; i < str.length; i++) {
                      ch = str.charCodeAt(i);
                      h1 = Math.imul(h1 ^ ch, 2654435761);
                      h2 = Math.imul(h2 ^ ch, 1597334677);
                    }
                    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
                    h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
                    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
                    h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
                    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
                  };
                  if (obj.s !== cyrb53(obj.e.toString() + SECRET).toString(16)) return false;
                  if (Date.now() > obj.e) return false;
                  return true;
                } catch(e) {
                  return false;
                }
              }

              function unlockContent() {
                const gated = document.getElementById('gated-full-content');
                const card = document.getElementById('paywall-card');
                const fade = document.getElementById('gated-fade-overlay');
                if (gated) {
                  gated.classList.remove('premium-blur');
                  gated.style.maxHeight = 'none';
                  gated.style.overflow = 'visible';
                  gated.style.filter = 'none';
                  gated.style.pointerEvents = 'auto';
                  gated.style.userSelect = 'auto';
                  gated.style.opacity = '1';
                }
                if (fade) fade.style.display = 'none';
                if (card) card.style.display = 'none';
              }

              function showError(msg) {
                const err = document.getElementById('auth-error');
                if (err) {
                  err.textContent = msg;
                  err.style.display = 'block';
                }
              }

              function clearError() {
                const err = document.getElementById('auth-error');
                if (err) err.style.display = 'none';
              }

              async function verifyLemonSqueezyLicense(key) {
                const instanceName = getDeviceId();
                const formData = new FormData();
                formData.append('license_key', key);
                formData.append('instance_name', instanceName);

                try {
                  const res = await fetch('https://api.lemonsqueezy.com/v1/licenses/activate', {
                    method: 'POST',
                    headers: { 'Accept': 'application/json' },
                    body: formData
                  });
                  const data = await res.json();

                  if (data.activated === true) {
                    const expiresAt = data.license_key && data.license_key.expires_at ? new Date(data.license_key.expires_at).getTime() : null;
                    const record = {
                      key: key,
                      instanceId: data.instance && data.instance.id,
                      expiresAt: expiresAt,
                      productName: data.meta && data.meta.product_name,
                      verifiedAt: Date.now()
                    };
                    localStorage.setItem('atlas_ls_license', JSON.stringify(record));
                    return { success: true };
                  } else {
                    // If activate failed because already activated on this instance, check validate
                    const stored = localStorage.getItem('atlas_ls_license');
                    let existingRecord = null;
                    try { existingRecord = stored ? JSON.parse(stored) : null; } catch(e){}

                    const valData = new FormData();
                    valData.append('license_key', key);
                    if (existingRecord && existingRecord.instanceId) {
                      valData.append('instance_id', existingRecord.instanceId);
                    }

                    const valRes = await fetch('https://api.lemonsqueezy.com/v1/licenses/validate', {
                      method: 'POST',
                      headers: { 'Accept': 'application/json' },
                      body: valData
                    });
                    const valJson = await valRes.json();
                    if (valJson.valid === true) {
                      const exp = valJson.license_key && valJson.license_key.expires_at ? new Date(valJson.license_key.expires_at).getTime() : null;
                      const updated = {
                        key: key,
                        instanceId: (existingRecord && existingRecord.instanceId) || (valJson.instance && valJson.instance.id),
                        expiresAt: exp,
                        productName: valJson.meta && valJson.meta.product_name,
                        verifiedAt: Date.now()
                      };
                      localStorage.setItem('atlas_ls_license', JSON.stringify(updated));
                      return { success: true };
                    }

                    return {
                      success: false,
                      error: data.error || valJson.error || 'Invalid or expired license key.'
                    };
                  }
                } catch(err) {
                  return {
                    success: false,
                    error: 'Unable to reach license verification server. Please check your connection.'
                  };
                }
              }

              window.checkArticlePasscode = async function() {
                const input = document.getElementById('passcode-input');
                const btn = document.getElementById('passcode-submit-btn');
                if (!input) return;
                clearError();
                const val = input.value.trim();
                if (!val) {
                  showError('Please enter your license key or supporter token.');
                  return;
                }

                // Check offline token format (Atlas-...)
                if (val.startsWith('Atlas-')) {
                  if (validateOfflineToken(val)) {
                    localStorage.setItem('atlas_unlocked_token', val);
                    unlockContent();
                  } else {
                    showError('Invalid or expired supporter token.');
                  }
                  return;
                }

                // Lemon Squeezy License Key validation
                const originalBtnText = btn ? btn.textContent : 'Unlock';
                if (btn) {
                  btn.textContent = 'Verifying...';
                  btn.disabled = true;
                }

                const result = await verifyLemonSqueezyLicense(val);
                if (btn) {
                  btn.textContent = originalBtnText;
                  btn.disabled = false;
                }

                if (result.success) {
                  unlockContent();
                } else {
                  showError(result.error);
                }
              };

              document.addEventListener('DOMContentLoaded', function() {
                // 1. Check offline Atlas token
                const storedAtlas = localStorage.getItem('atlas_unlocked_token');
                if (storedAtlas && validateOfflineToken(storedAtlas)) {
                  unlockContent();
                  return;
                }

                // 2. Check stored Lemon Squeezy license
                const storedLS = localStorage.getItem('atlas_ls_license');
                if (storedLS) {
                  try {
                    const record = JSON.parse(storedLS);
                    if (record && record.key) {
                      if (!record.expiresAt || Date.now() < record.expiresAt) {
                        unlockContent();
                        return;
                      } else {
                        // Expired 4-week pass: remove expired record
                        localStorage.removeItem('atlas_ls_license');
                      }
                    }
                  } catch(e) {}
                }

                // Attach Enter key handler
                const input = document.getElementById('passcode-input');
                if (input) {
                  input.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter') window.checkArticlePasscode();
                  });
                }
              });
            })();
            </script>
            `;
        }

        let audioPlayerHtml = "";
        if (article.metadata.audio) {
            audioPlayerHtml = `
            <div class="audio-player-card" data-audio-src="${article.metadata.audio}">
              <div class="audio-player-header">
                <span class="audio-badge"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg> Voice Narration</span>
                <span class="audio-title">${article.metadata.title}</span>
              </div>
              <div class="audio-controls">
                <button class="btn-audio-play" aria-label="Play Narration">▶</button>
                <div class="audio-progress-container">
                  <div class="audio-progress-bar" style="width: 0%;"></div>
                </div>
                <span class="audio-time">0:00 / 0:00</span>
                <button class="btn-audio-speed">1x</button>
              </div>
              <audio src="${article.metadata.audio}" preload="metadata"></audio>
            </div>
            `;
        }

        const cleanText = article.body.replace(/---[\s\S]*?---/, "").replace(/<[^>]+>/g, "");
        const wordsCount = cleanText.trim().split(/\s+/).filter(w => w.length > 0).length;
        const readMinutes = Math.max(1, Math.ceil(wordsCount / 200));
        const readingTimeStr = `${readMinutes} min read`;

        const rawDate = article.metadata.created || "2026-09-14";
        const createdIso = this.toNewfoundlandIso(rawDate);
        const createdFormatted = this.formatDate(rawDate);

        const rawUpdated = article.metadata.updated || rawDate;
        const updatedIso = this.toNewfoundlandIso(rawUpdated);

        const articleTags = article.metadata.tags || [];
        const siteUrl = config.site.url.replace(/\/$/, "");
        const articlePath = `/articles/${article.metadata.id}`;
        const canonicalUrl = `${siteUrl}${articlePath}`;
        const ogImage = article.metadata.image
            ? (article.metadata.image.startsWith('http') ? article.metadata.image : `${siteUrl}${article.metadata.image.startsWith('/') ? '' : '/'}${article.metadata.image}`)
            : `${siteUrl}/images/og-card.jpg`;

        const isGated = (article.metadata.access === "paid" || article.metadata.access === "members");
        const articleSchema = this.buildArticleJsonLd({
            title: article.metadata.title,
            summary: article.metadata.seo_description || article.metadata.summary,
            ogImage,
            canonicalUrl,
            createdIso,
            updatedIso,
            wordsCount,
            isGated,
            authorName: "Jonathan Thoms",
            tags: articleTags
        });

        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const newsletterSignup = await this.loadPartial("newsletter.html");

        const prevArticleHtml = article.metadata.prevArticle
            ? `<a href="/articles/${article.metadata.prevArticle.metadata.id}" class="article-nav-card prev-card">
                 <div class="nav-card-label">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                   <span>Previous Essay</span>
                 </div>
                 <div class="nav-card-title">${article.metadata.prevArticle.metadata.title}</div>
                 <div class="nav-card-date">${this.formatDate(article.metadata.prevArticle.metadata.created)}</div>
               </a>`
            : `<div class="article-nav-card empty-card">
                 <div class="nav-card-label text-muted">
                   <span>Archive Origin</span>
                 </div>
                 <div class="nav-card-title text-muted">You've reached the earliest article in this series.</div>
                 <a href="/articles/" class="nav-card-action">Browse All Articles →</a>
               </div>`;

        const nextArticleHtml = article.metadata.nextArticle
            ? `<a href="/articles/${article.metadata.nextArticle.metadata.id}" class="article-nav-card next-card">
                 <div class="nav-card-label">
                   <span>Next Essay</span>
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                 </div>
                 <div class="nav-card-title">${article.metadata.nextArticle.metadata.title}</div>
                 <div class="nav-card-date">${this.formatDate(article.metadata.nextArticle.metadata.created)}</div>
               </a>`
            : `<div class="article-nav-card empty-card latest-card">
                 <div class="nav-card-label accent-glow">
                   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
                   <span>Latest Release</span>
                 </div>
                 <div class="nav-card-title">You're reading the latest publication!</div>
                 <a href="/articles/" class="nav-card-action">Explore Complete Archive →</a>
               </div>`;

        const hasInlineGraph = String(article.body || "").includes("graph-canvas");
        const graphHtml = hasInlineGraph ? "" : `
        <div class="article-graph-section">
            <div class="article-graph-header">
                <div class="graph-title-group">
                    <svg class="graph-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M10.8 7.2 6.2 15.8M13.2 7.2l4.6 8.6M7.5 18h9"/></svg>
                    <span class="graph-title-text">Interactive Knowledge Map</span>
                </div>
                <span class="graph-hint-pill">Click &amp; drag nodes • Scroll to zoom</span>
            </div>
            <div id="graph-canvas" class="graph-canvas" data-focus-id="${article.metadata.id}"></div>
        </div>
        `;

        const articleTopics = (article.metadata.topics || []).map(t => String(t).toLowerCase());
        const normalizedArticleTags = (article.metadata.tags || []).map(t => String(t).toLowerCase());
        const articleSlug = String(article.metadata.id || "").toLowerCase();
        const personalExclusionTopics = new Set(["health-and-fitness", "personal-growth"]);
        const personalExclusionTags = new Set([
            "audhd",
            "autism",
            "adhd",
            "neurodiversity",
            "autistic-burnout",
            "autigender",
            "unmasking",
            "sensory-regulation"
        ]);
        const isPersonalOrAudhd =
            articleTopics.some(t => personalExclusionTopics.has(t)) ||
            normalizedArticleTags.some(t => personalExclusionTags.has(t)) ||
            /(?:^|-)(?:audhd|autism|autistic|adhd|neurodiversity|autigender)(?:-|$)/.test(articleSlug);
        const isTechArticle = articleTopics.includes("technology") && !isPersonalOrAudhd;
        const hireCtaHtml = isTechArticle ? `
        <aside class="hire-callout-card" aria-label="Build something like this">
            <div>
                <div class="hire-callout-kicker">Build Something Like This</div>
                <h2 class="hire-callout-title">Need a pragmatic system, bot, or browser-native tool?</h2>
                <p class="hire-callout-desc">
                    I take on fixed-scope 5-day micro-builds, Discord automations, and 45-minute architecture reviews—zero agency bloat.
                </p>
            </div>
            <a href="/hire/" class="hire-callout-btn">Work With Me &rarr;</a>
        </aside>
        ` : "";

        const html = await this.wrapPage(

            this.renderer.render(template, {

                id: article.metadata.id,
                title: article.metadata.title,
                summary: article.metadata.summary,
                og_image: ogImage,
                created: rawDate,
                created_formatted: createdFormatted,
                created_iso: createdIso,
                updated_iso: updatedIso,
                canonical_url: canonicalUrl,
                word_count: wordsCount,
                article_schema: articleSchema,
                author: "Jonathan Thoms",
                reading_time: readingTimeStr,
                body: bodyHtml,
                access: article.metadata.access,
                audio_player: audioPlayerHtml,
                hire_cta: hireCtaHtml,
                newsletter_signup: newsletterSignup,
                topics: this.linksArray(article.links.topics),
                themes: this.linksArray(article.links.themes),
                related: this.linksArray((article.links.related || []).filter(obj => obj.metadata?.type !== "topic" && obj.metadata?.type !== "theme")),
                tags: this.tagsPills(article.metadata.tags),
                prev_article: prevArticleHtml,
                next_article: nextArticleHtml,
                ad_sidebar: adSidebar,
                graph_html: graphHtml

            }),

            article.metadata.seo_title || article.metadata.title,
            {
                description: article.metadata.seo_description || article.metadata.summary,
                path: articlePath,
                ogType: "article",
                image: article.metadata.image,
                publishedTime: createdIso,
                modifiedTime: updatedIso,
                articleAuthor: `${siteUrl}/resume/`
            }

        );

        await fs.writeFile(
            path.join(folder, `${article.metadata.id}.html`),
            html
        );

    }

    //--------------------------------------------------
    // Field Notes
    //--------------------------------------------------

    async buildFieldNote(note) {

        const folder = path.join(this.output, "field-notes");

        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("field-note.html");
        const bodyHtml = this.markdown(note.body);

        const cleanText = note.body.replace(/---[\s\S]*?---/, "").replace(/<[^>]+>/g, "");
        const wordsCount = cleanText.trim().split(/\s+/).filter(w => w.length > 0).length;
        const readMinutes = Math.max(1, Math.ceil(wordsCount / 200));
        const readingTimeStr = `${readMinutes} min read`;

        const rawDate = note.metadata.created || "2026-12-04";
        const createdIso = this.toNewfoundlandIso(rawDate);
        const createdFormatted = this.formatDate(rawDate);

        const rawUpdated = note.metadata.updated || rawDate;
        const updatedIso = this.toNewfoundlandIso(rawUpdated);

        const noteTags = note.metadata.tags || [];
        const siteUrl = config.site.url.replace(/\/$/, "");
        const notePath = `/field-notes/${note.metadata.id}`;
        const canonicalUrl = `${siteUrl}${notePath}`;
        const ogImage = note.metadata.image
            ? (note.metadata.image.startsWith("http") ? note.metadata.image : `${siteUrl}${note.metadata.image.startsWith("/") ? "" : "/"}${note.metadata.image}`)
            : `${siteUrl}/images/og-card.jpg`;

        const articleSchema = this.buildArticleJsonLd({
            title: note.metadata.title,
            summary: note.metadata.seo_description || note.metadata.summary,
            ogImage,
            canonicalUrl,
            createdIso,
            updatedIso,
            wordsCount,
            isGated: false,
            authorName: note.metadata.author || "Jonathan Thoms",
            tags: noteTags
        });

        const resumeMilestoneLabels = {
            "resume-consulting": "Systems & IT Consulting",
            "resume-it-coordinator": "Mine IT Coordinator",
            "resume-mining-engineering": "Mining & Project Engineering",
            "resume-etchcentric": "EtchCentric Laser Studio",
            "resume-beng": "B.Eng. Mechanical Engineering",
            "resume-aviation": "Glider & Private Pilot"
        };

        const resumeLinksHtml = Array.isArray(note.metadata.resume_links) && note.metadata.resume_links.length > 0
            ? note.metadata.resume_links
                .map(id => `<a href="/resume/" class="link-pill">${resumeMilestoneLabels[id] || id}</a>`)
                .join("")
            : "";

        const graphHtml = `
        <div class="article-graph-section">
            <div class="article-graph-header">
                <div class="graph-title-group">
                    <svg class="graph-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M10.8 7.2 6.2 15.8M13.2 7.2l4.6 8.6M7.5 18h9"/></svg>
                    <span class="graph-title-text">Interactive Bridge Map</span>
                </div>
                <span class="graph-hint-pill">Click &amp; drag nodes • Scroll to zoom</span>
            </div>
            <div id="graph-canvas" class="graph-canvas" data-focus-id="${note.metadata.id}"></div>
        </div>
        `;

        const html = await this.wrapPage(
            this.renderer.render(template, {
                id: note.metadata.id,
                title: note.metadata.title,
                summary: note.metadata.summary,
                event_year: note.metadata.event_year || "",
                context: note.metadata.context || "",
                created_formatted: createdFormatted,
                author: note.metadata.author || "Jonathan Thoms",
                reading_time: readingTimeStr,
                body: bodyHtml,
                resume_links: resumeLinksHtml,
                topics: this.linksArray(note.links.topics),
                themes: this.linksArray(note.links.themes),
                related: this.linksArray((note.links.related || []).filter(obj => obj.metadata?.type !== "topic" && obj.metadata?.type !== "theme")),
                tags: this.tagsPills(noteTags),
                graph_html: graphHtml,
                article_schema: articleSchema
            }),
            note.metadata.seo_title || note.metadata.title,
            {
                description: note.metadata.seo_description || note.metadata.summary,
                path: notePath,
                ogType: "article",
                image: note.metadata.image,
                publishedTime: createdIso,
                modifiedTime: updatedIso,
                articleAuthor: `${siteUrl}/resume/`
            }
        );

        await fs.writeFile(
            path.join(folder, `${note.metadata.id}.html`),
            html
        );

    }

    toNewfoundlandIso(rawDate) {
        let ymd = rawDate;
        if (rawDate instanceof Date) {
            ymd = rawDate.toISOString().split("T")[0];
        } else {
            ymd = String(rawDate || "2026-09-14").slice(0, 10);
        }
        const month = parseInt(ymd.slice(5, 7), 10);
        const offset = (month >= 3 && month <= 10) ? "-02:30" : "-03:30";
        return `${ymd}T08:00:00${offset}`;
    }

    buildArticleJsonLd({
        title,
        summary,
        ogImage,
        canonicalUrl,
        createdIso,
        updatedIso,
        wordsCount,
        isGated = false,
        authorName = "Jonathan Thoms",
        tags = []
    }) {
        const siteUrl = config.site.url.replace(/\/$/, "");
        const schema = {
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": String(title || ""),
            "description": String(summary || ""),
            "image": ogImage,
            "url": canonicalUrl,
            "datePublished": createdIso,
            "dateModified": updatedIso,
            "wordCount": wordsCount,
            "isAccessibleForFree": !isGated,
            ...(isGated
                ? {
                      "hasPart": {
                          "@type": "WebPageElement",
                          "isAccessibleForFree": false,
                          "cssSelector": ".gated-full-content"
                      }
                  }
                : {}),
            "author": {
                "@type": "Person",
                "@id": `${siteUrl}/#author`,
                "name": authorName,
                "url": siteUrl,
                "sameAs": [
                    "https://x.com/ThomsFoolery",
                    "https://www.linkedin.com/in/jonathan-thoms-a43b65a4/"
                ]
            },
            "publisher": {
                "@type": "Person",
                "@id": `${siteUrl}/#author`,
                "name": "Jonathan Thoms",
                "url": siteUrl
            },
            "mainEntityOfPage": {
                "@type": "WebPage",
                "@id": canonicalUrl
            },
            "inLanguage": "en-CA",
            "keywords": Array.isArray(tags) ? tags.map(t => String(t)) : []
        };
        return safeJsonLd(schema);
    }

    //--------------------------------------------------
    // Topic
    //--------------------------------------------------

    async buildTopic(topic, content) {

        const folder = path.join(this.output, "topics");

        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("topic.html");

        const topicId = topic.metadata.id;
        const published = content.filter(item => item.metadata.status !== "draft");

        const writing = published
            .filter(item =>
                (item.metadata.type === "article" || item.metadata.type === "field-note") &&
                item.metadata.topics?.includes(topicId)
            )
            .sort((a, b) => new Date(b.metadata.created || 0) - new Date(a.metadata.created || 0));

        const articleCards = writing
            .map(item =>
                item.metadata.type === "field-note"
                    ? this.components.fieldNoteCard(item)
                    : this.components.articleCard(item)
            )
            .join("\n");

        const projectsList = published
            .filter(item =>
                item.metadata.type === "project" &&
                item.metadata.topics?.includes(topicId)
            )
            .sort((a, b) => String(a.metadata.title || a.metadata.id).localeCompare(String(b.metadata.title || b.metadata.id)));

        const projectCards = projectsList
            .map(project => this.components.projectCard(project))
            .join("\n");

        // Connected published themes (declared on the topic, referencing this topic, or referenced by its writing/projects)
        const publishedThemesById = new Map(
            published
                .filter(item => item.metadata.type === "theme")
                .map(item => [item.metadata.id, item])
        );
        const themeScore = new Map();
        const addThemeHit = (tid, weight = 1) => {
            if (!publishedThemesById.has(tid)) return;
            themeScore.set(tid, (themeScore.get(tid) || 0) + weight);
        };
        (topic.metadata.themes || []).forEach(tid => addThemeHit(tid, 3));
        for (const [tid, themeObj] of publishedThemesById.entries()) {
            if (themeObj.metadata.topics?.includes(topicId)) addThemeHit(tid, 2);
        }
        [...writing, ...projectsList].forEach(item => {
            (item.metadata.themes || []).forEach(tid => addThemeHit(tid, 1));
        });

        const connectedThemes = [...themeScore.entries()]
            .sort((a, b) => b[1] - a[1] || String(publishedThemesById.get(a[0]).metadata.title).localeCompare(String(publishedThemesById.get(b[0]).metadata.title)))
            .map(([tid]) => publishedThemesById.get(tid));

        // Sibling published topics ranked by shared writing/themes
        const connectedThemeIdSet = new Set(connectedThemes.map(t => t.metadata.id));
        const relatedTopics = published
            .filter(item => item.metadata.type === "topic" && item.metadata.id !== topicId)
            .map(other => {
                const otherId = other.metadata.id;
                const sharedItems = [...writing, ...projectsList].filter(w => w.metadata.topics?.includes(otherId)).length;
                const sharedThemes = (other.metadata.themes || []).filter(tid => connectedThemeIdSet.has(tid)).length;
                return { other, score: sharedItems * 3 + sharedThemes };
            })
            .sort((a, b) => b.score - a.score || String(a.other.metadata.title).localeCompare(String(b.other.metadata.title)))
            .map(entry => entry.other);

        const html = await this.wrapPage(

            this.renderer.render(template, {

                id: topicId,
                title: topic.metadata.title,
                summary: topic.metadata.summary,
                body: this.markdown(topic.body || ""),
                articles: articleCards,
                projects: projectCards,
                themes: this.linksArray(connectedThemes),
                related: this.linksArray(relatedTopics)

            }),

            topic.metadata.title,
            {
                description: topic.metadata.summary || `Explore essays and projects related to ${topic.metadata.title} on Thoms Foolery.`,
                path: `/topics/${topicId}`,
                ogType: "website",
                noindex: topic.metadata.status === "draft"
            }

        );

        await fs.writeFile(

            path.join(folder, `${topicId}.html`),

            html

        );

    }

    //--------------------------------------------------
    // Project
    //--------------------------------------------------

    async buildProject(project) {

        const folder = path.join(this.output, "projects");

        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("project.html");

        let projectImageHtml = "";
        if (project.metadata.image) {
            projectImageHtml = `
            <div style="margin: 2.5rem 0; text-align: center;">
              <img src="${project.metadata.image}" alt="Screenshot of ${project.metadata.title}" fetchpriority="high" style="max-width: 100%; border-radius: 12px; border: 1px solid var(--border-color); box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
            </div>`;
        }

        let projectActionsHtml = "";
        if (project.metadata.github_url || project.metadata.demo_url) {
            projectActionsHtml += `<div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 1.5rem; margin: 2rem 0; display: flex; gap: 1rem; align-items: center; justify-content: center; flex-wrap: wrap;">`;
            if (project.metadata.demo_url) {
                const demoLabel = escapeHtmlAttr(project.metadata.demo_label || "Launch Live Demo");
                projectActionsHtml += `
                <a href="${project.metadata.demo_url}" style="background: linear-gradient(135deg, #7c3aed, #06b6d4); color: white; padding: 0.75rem 1.5rem; border-radius: 8px; text-decoration: none; font-weight: 700; border: none; display: flex; align-items: center; gap: 0.5rem; transition: opacity 0.2s;">
                  <span>🚀</span> ${demoLabel}
                </a>`;
            }
            if (project.metadata.github_url) {
                projectActionsHtml += `
                <a href="${project.metadata.github_url}" target="_blank" rel="noopener noreferrer" style="background: var(--bg-element); color: var(--text-main); padding: 0.75rem 1.5rem; border-radius: 8px; text-decoration: none; font-weight: 600; border: 1px solid var(--border-color); display: flex; align-items: center; gap: 0.5rem; transition: background 0.2s;">
                  <span>💻</span> View on GitHub
                </a>`;
            }
            projectActionsHtml += `</div>`;
        }

        const html = await this.wrapPage(

            this.renderer.render(template, {

                title: project.metadata.title,
                project_image_html: projectImageHtml,
                project_actions_html: projectActionsHtml,
                summary: project.metadata.summary,
                body: this.markdown(project.body),
                related: this.linksArray(project.links?.related || [])

            }),

            project.metadata.title,
            {
                description: project.metadata.summary || `Case study and technical overview of ${project.metadata.title}.`,
                path: `/projects/${project.metadata.id}`,
                ogType: "website",
                image: project.metadata.image,
                noindex: project.metadata.status === "draft"
            }

        );

        await fs.writeFile(

            path.join(folder, `${project.metadata.id}.html`),

            html

        );

    }

    //--------------------------------------------------
    // Theme
    //--------------------------------------------------

    async buildTheme(theme, content) {

        const folder = path.join(this.output, "themes");

        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("theme.html");

        const themeId = theme.metadata.id;
        const published = content.filter(item => item.metadata.status !== "draft");

        const writing = published
            .filter(item =>
                (item.metadata.type === "article" || item.metadata.type === "field-note") &&
                item.metadata.themes?.includes(themeId)
            )
            .sort((a, b) => new Date(b.metadata.created || 0) - new Date(a.metadata.created || 0));

        const articleCards = writing
            .map(item =>
                item.metadata.type === "field-note"
                    ? this.components.fieldNoteCard(item)
                    : this.components.articleCard(item)
            )
            .join("\n");

        const projectsList = published
            .filter(item =>
                item.metadata.type === "project" &&
                item.metadata.themes?.includes(themeId)
            )
            .sort((a, b) => String(a.metadata.title || a.metadata.id).localeCompare(String(b.metadata.title || b.metadata.id)));

        const projectCards = projectsList
            .map(project => this.components.projectCard(project))
            .join("\n");

        // Connected published topics (from topic.metadata.themes, theme.metadata.topics, or connected writing/projects' topics)
        const publishedTopicsById = new Map(
            published
                .filter(item => item.metadata.type === "topic")
                .map(item => [item.metadata.id, item])
        );
        const topicScore = new Map();
        const addTopicHit = (tid, weight = 1) => {
            if (!publishedTopicsById.has(tid)) return;
            topicScore.set(tid, (topicScore.get(tid) || 0) + weight);
        };
        (theme.metadata.topics || []).forEach(tid => addTopicHit(tid, 3));
        for (const [tid, topicObj] of publishedTopicsById.entries()) {
            if (topicObj.metadata.themes?.includes(themeId)) addTopicHit(tid, 2);
        }
        [...writing, ...projectsList].forEach(item => {
            (item.metadata.topics || []).forEach(tid => addTopicHit(tid, 1));
        });

        const connectedTopics = [...topicScore.entries()]
            .sort((a, b) => b[1] - a[1] || String(publishedTopicsById.get(a[0]).metadata.title).localeCompare(String(publishedTopicsById.get(b[0]).metadata.title)))
            .map(([tid]) => publishedTopicsById.get(tid));

        const topicCards = connectedTopics
            .map(topicObj => {
                const tid = topicObj.metadata.id;
                const matched = published.filter(item => item.metadata.topics?.includes(tid));
                const stats = {
                    articles: matched.filter(item => item.metadata.type === "article").length,
                    fieldNotes: matched.filter(item => item.metadata.type === "field-note").length,
                    projects: matched.filter(item => item.metadata.type === "project").length
                };
                return this.components.topicCard(topicObj, stats);
            })
            .join("\n");

        // Related published sibling themes (explicit related themes + shared writing/projects)
        const explicitRelatedThemeIds = new Set(
            (theme.links?.related || [])
                .filter(obj => obj.metadata?.type === "theme" && obj.metadata?.status !== "draft" && obj.metadata?.id !== themeId)
                .map(obj => obj.metadata.id)
        );
        const relatedThemes = published
            .filter(item => item.metadata.type === "theme" && item.metadata.id !== themeId)
            .map(other => {
                const otherId = other.metadata.id;
                const sharedItems = [...writing, ...projectsList].filter(w => w.metadata.themes?.includes(otherId)).length;
                const explicitBonus = explicitRelatedThemeIds.has(otherId) ? 5 : 0;
                return { other, score: explicitBonus + sharedItems };
            })
            .filter(entry => entry.score > 0)
            .sort((a, b) => b.score - a.score || String(a.other.metadata.title).localeCompare(String(b.other.metadata.title)))
            .slice(0, 5)
            .map(entry => entry.other);

        const html = await this.wrapPage(
            this.renderer.render(template, {
                id: themeId,
                title: theme.metadata.title,
                summary: theme.metadata.summary,
                body: this.markdown(theme.body || ""),
                articles: articleCards,
                projects: projectCards,
                topics: topicCards,
                related_themes: this.linksArray(relatedThemes)
            }),
            theme.metadata.title,
            {
                description: theme.metadata.summary || `Essays and reflections exploring the theme of ${theme.metadata.title}.`,
                path: `/themes/${themeId}`,
                ogType: "website",
                noindex: theme.metadata.status === "draft"
            }
        );

        await fs.writeFile(
            path.join(folder, `${themeId}.html`),
            html
        );

    }

    //--------------------------------------------------
    // Custom Collection Page
    //--------------------------------------------------

    async buildCustomCollection(col) {

        const folder = path.join(this.output, "collections");

        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("collection.html");

        const html = await this.wrapPage(
            this.renderer.render(template, {
                id: col.metadata.id,
                title: col.metadata.title,
                summary: col.metadata.summary,
                items: this.markdown(col.body)
            }),
            col.metadata.title,
            {
                description: col.metadata.summary || `Curated collection: ${col.metadata.title}.`,
                path: `/collections/${col.metadata.id}`,
                ogType: "website",
                noindex: col.metadata.status === "draft"
            }
        );

        await fs.writeFile(
            path.join(folder, `${col.metadata.id}.html`),
            html
        );

    }

    async buildTweet(tweet) {
        const folder = path.join(this.output, "tweets");
        await fs.mkdir(folder, { recursive: true });
        const template = await this.loadLayout("article.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const newsletterSignup = await this.loadPartial("newsletter.html");
        const siteUrl = config.site.url.replace(/\/$/, "");
        const rawDate = tweet.metadata.created || "2026-09-14";
        const dateStr = rawDate instanceof Date ? rawDate.toISOString().split('T')[0] : String(rawDate);
        const createdIso = `${dateStr}T08:00:00-02:30`;
        const canonicalUrl = `${siteUrl}/tweets/${tweet.metadata.id}`;
        const ogImage = `${siteUrl}/images/og-card.jpg`;
        const wordsCount = String(tweet.body || "").trim().split(/\s+/).filter(Boolean).length;
        const articleSchema = this.buildArticleJsonLd({
            title: tweet.metadata.title,
            summary: tweet.metadata.summary || "",
            ogImage,
            canonicalUrl,
            createdIso,
            updatedIso: createdIso,
            wordsCount,
            isGated: false,
            authorName: "Jonathan Thoms",
            tags: tweet.metadata.tags || []
        });

        const html = await this.wrapPage(
            this.renderer.render(template, {
                id: tweet.metadata.id,
                title: tweet.metadata.title,
                summary: tweet.metadata.summary || "",
                og_image: ogImage,
                created: dateStr,
                created_formatted: this.formatDate(rawDate),
                created_iso: createdIso,
                updated_iso: createdIso,
                canonical_url: canonicalUrl,
                word_count: wordsCount,
                article_schema: articleSchema,
                author: "Jonathan Thoms",
                reading_time: "1 min read",
                audio_player: "",
                newsletter_signup: newsletterSignup,
                prev_article: "",
                next_article: "",
                tags: this.tagsPills(tweet.metadata.tags || []),
                body: this.markdown(tweet.body),
                access: "public",
                topics: this.linksArray(tweet.links.topics),
                themes: this.linksArray(tweet.links.themes),
                related: this.linksArray(tweet.links.related),
                ad_sidebar: adSidebar,
                graph_html: `
        <section class="graph-container">
            <h2>Tweet Knowledge Connections</h2>
            <div id="graph-canvas" class="graph-canvas" data-focus-id="${tweet.metadata.id}"></div>
        </section>
                `
            }),
            tweet.metadata.title,
            {
                description: tweet.metadata.summary || `Archived tweet and notes: ${tweet.metadata.title}.`,
                path: `/tweets/${tweet.metadata.id}`,
                ogType: "article",
                noindex: tweet.metadata.status === "draft"
            }
        );
        await fs.writeFile(path.join(folder, `${tweet.metadata.id}.html`), html);
    }

    //--------------------------------------------------
    // Library Item
    //--------------------------------------------------

    async buildLibraryItem(item) {

        const folder = path.join(this.output, "library", this.getPlural(item.metadata.type));

        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("library-item.html");

        const html = await this.wrapPage(
            this.renderer.render(template, {
                id: item.metadata.id,
                title: item.metadata.title,
                type: item.metadata.type,
                summary: item.metadata.summary,
                body: this.markdown(item.body),
                related: this.linksArray(item.links.related),
                tags: this.tagsPills(item.metadata.tags)
            }),
            item.metadata.title,
            {
                description: item.metadata.summary || `${item.metadata.title} — recommended ${item.metadata.type} in the Thoms Foolery library.`,
                path: `/library/${this.getPlural(item.metadata.type)}/${item.metadata.id}`,
                ogType: "website",
                noindex: item.metadata.status === "draft"
            }
        );

        await fs.writeFile(
            path.join(folder, `${item.metadata.id}.html`),
            html
        );

    }

    //--------------------------------------------------
    // Shit List Item
    //--------------------------------------------------

    async buildShitListItem(item) {

        const folder = path.join(this.output, "shit-list");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("article.html");
        const adSidebar = await this.loadPartial("ad-sidebar.html");
        const newsletterSignup = await this.loadPartial("newsletter.html");

        let contentHtml = this.markdown(item.body || "");
        const isGated = (item.metadata.access === "paid" || item.metadata.access === "members");
        if (isGated) {
            let teaser = "";
            const bodyStr = item.body || "";
            if (bodyStr.includes("<!-- more -->")) {
                teaser = bodyStr.split("<!-- more -->")[0];
            } else {
                const paragraphs = bodyStr.split("\n\n");
                teaser = paragraphs.slice(0, 1).join("\n\n") || paragraphs[0] || "";
            }
            
            contentHtml = `
            <div class="teaser-gradient" id="teaser-content">
              ${this.markdown(teaser)}
            </div>
            
            <div class="lock-screen" id="paywall-card" style="margin-top: 1rem; border: 1px solid #ff4444; background: rgba(26, 15, 15, 0.9);">
              <div class="paywall-badge" style="background: #ff4444; color: white;">🔒 Top Tier Only</div>
              <h3 style="color: #ff6b6b;">Gated Anti-Recommendation</h3>
              <p style="color: #ffaaaa; font-size: 0.9rem;">Please enter the Master Passcode to unlock the full reasons.</p>
              <div style="margin: 1rem 0;">
                <input type="password" id="passcode-input" placeholder="Passcode" aria-label="Passcode" style="border-color: #ff4444;" />
              </div>
              <button class="btn" style="width: 100%; justify-content: center; background: #ff4444; color: #111;" onclick="checkPasscode(this)">Unlock</button>
              <p id="auth-error" style="color: #ffaaaa; display: none; font-size: 0.8rem; margin-top: 0.5rem;">Incorrect Passcode</p>
                    <p style="font-size: 0.8rem; margin-top: 1rem; color: var(--text-dim);">
                        Don't have a token? <a href="/contact/" style="color: #fff; text-decoration: underline;">Contact to request access</a>.
                    </p>
            </div>
            
            <div class="gated-full-content premium-blur" id="gated-full-content" style="display:block;">
              ${this.markdown(bodyStr)}
            </div>
            `;
        }

        const customBodyHtml = `
            <div style="background: #1a0f0f; border-left: 4px solid #ff4444; padding: 2rem; border-radius: 8px; margin-top: 2rem;">
                <h3 style="color: #ff6b6b; margin-top: 0;">⚠️ SHIT LIST: ${item.metadata.title}</h3>
                <p style="color: #ffaaaa; font-style: italic; margin-bottom: 2rem;">
                    The following product, service, or organization is explicitly NOT recommended.
                </p>
                ${contentHtml}
            </div>
        `;

        const siteUrl = config.site.url.replace(/\/$/, "");
        const rawDate = item.metadata.created || new Date().toISOString().split('T')[0];
        const dateStr = rawDate instanceof Date ? rawDate.toISOString().split('T')[0] : String(rawDate);
        const createdIso = `${dateStr}T08:00:00-02:30`;
        const canonicalUrl = `${siteUrl}/shit-list/${item.metadata.id}`;
        const ogImage = `${siteUrl}/images/og-card.jpg`;
        const wordsCount = String(item.body || "").trim().split(/\s+/).filter(Boolean).length;
        const articleSchema = this.buildArticleJsonLd({
            title: item.metadata.title,
            summary: item.metadata.summary || "",
            ogImage,
            canonicalUrl,
            createdIso,
            updatedIso: createdIso,
            wordsCount,
            isGated,
            authorName: item.metadata.author || "Jonathan Thoms",
            tags: item.metadata.tags || []
        });

        const html = await this.wrapPage(
            this.renderer.render(template, {
                id: item.metadata.id,
                title: item.metadata.title,
                summary: item.metadata.summary || "",
                og_image: ogImage,
                body: customBodyHtml,
                created: dateStr,
                created_formatted: this.formatDate(rawDate),
                created_iso: createdIso,
                updated_iso: createdIso,
                canonical_url: canonicalUrl,
                word_count: wordsCount,
                article_schema: articleSchema,
                author: item.metadata.author || "Jonathan Thoms",
                reading_time: `${Math.max(1, Math.ceil(wordsCount / 200))} min read`,
                audio_player: "",
                newsletter_signup: newsletterSignup,
                prev_article: "",
                next_article: "",
                topics: "",
                themes: "",
                related: "",
                ad_sidebar: adSidebar,
                tags: this.tagsPills(item.metadata.tags),
                content_type: "Anti-Recommendation",
                graph_html: ""
            }),
            item.metadata.title,
            {
                description: item.metadata.summary || `Critical review of ${item.metadata.title} on The Shit List.`,
                path: `/shit-list/${item.metadata.id}`,
                ogType: "article",
                noindex: item.metadata.status === "draft"
            }
        );

        await fs.writeFile(
            path.join(folder, `${item.metadata.id}.html`),
            html
        );

    }

    //--------------------------------------------------
    // TV Show Item
    //--------------------------------------------------

    async buildTvShowItem(item) {

        const folder = path.join(this.output, "tv-shows");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("library-item.html");

        const html = await this.wrapPage(
            this.renderer.render(template, {
                id: item.metadata.id,
                title: item.metadata.title,
                type: "tv-show",
                summary: item.metadata.summary,
                body: this.markdown(item.body || ""),
                related: this.linksArray(item.links.related),
                tags: this.tagsPills(item.metadata.tags)
            }),
            item.metadata.title,
            {
                description: item.metadata.summary || `${item.metadata.title} — TV Show notes in the Thoms Foolery library.`,
                path: `/tv-shows/${item.metadata.id}`,
                ogType: "website",
                noindex: item.metadata.status === "draft"
            }
        );

        await fs.writeFile(
            path.join(folder, `${item.metadata.id}.html`),
            html
        );

    }



    async wrapPage(content, title, meta = {}) {

        const layout = await this.loadLayout("base.html");
        const header = await this.loadPartial("header.html");
        const footer = await this.loadPartial("footer.html");
        const google_adsense = await this.loadPartial("google-adsense.html");

        const siteTitle    = config.site.title;
        const siteUrl      = config.site.url.replace(/\/$/, "");
        const siteDesc     = config.site.description;
        const siteAuthor   = config.site.author;
        const siteLanguage = config.site.language || "en";

        const pageTitle = title || siteTitle;
        const hasBrand  = title && title.toLowerCase().includes(siteTitle.toLowerCase());
        const fullPageTitle = title ? (hasBrand ? title : `${title} — ${siteTitle}`) : siteTitle;
        const metaDescription = meta.description || siteDesc;
        const ogTitle   = pageTitle;
        const ogType    = meta.ogType || "website";
        const pagePath  = meta.path || "/";
        const canonicalUrl = `${siteUrl}${pagePath}`;
        const ogImage   = meta.image
            ? (meta.image.startsWith("http") ? meta.image : `${siteUrl}${meta.image.startsWith("/") ? "" : "/"}${meta.image}`)
            : `${siteUrl}/images/og-card.jpg`;
        const imageDims = getLocalImageDimensions(ogImage, siteUrl);
        const robotsMeta = meta.noindex
            ? (typeof meta.noindex === "string" ? meta.noindex : "noindex, nofollow")
            : "index, follow, max-image-preview:large";

        const websiteSchema = buildWebSiteSchema(siteUrl, siteDesc);

        // Build BreadcrumbList JSON-LD for non-root indexable pages
        let breadcrumbSchema = "";
        if (pagePath && pagePath !== "/" && pagePath !== "/404.html" && !meta.noindex) {
            const segments = pagePath.replace(/^\/|\/$/g, "").split("/").filter(Boolean);
            const items = [
                {
                    "@type": "ListItem",
                    "position": 1,
                    "name": "Home",
                    "item": `${siteUrl}/`
                }
            ];
            const sectionNames = {
                tools: "Tools",
                articles: "Articles",
                "field-notes": "Field Notes",
                projects: "Projects",
                topics: "Topics",
                themes: "Themes",
                tags: "Tags",
                library: "Library",
                collections: "Collections",
                tweets: "Tweets",
                "shit-list": "The Shit List",
                "tv-shows": "TV Shows"
            };
            if (segments.length > 1 && sectionNames[segments[0]]) {
                items.push({
                    "@type": "ListItem",
                    "position": 2,
                    "name": sectionNames[segments[0]],
                    "item": `${siteUrl}/${segments[0]}/`
                });
                items.push({
                    "@type": "ListItem",
                    "position": 3,
                    "name": pageTitle,
                    "item": canonicalUrl
                });
            } else {
                items.push({
                    "@type": "ListItem",
                    "position": 2,
                    "name": pageTitle,
                    "item": canonicalUrl
                });
            }
            breadcrumbSchema = safeJsonLd({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": items
            });
        }

        return this.renderer.render(layout, {

            page_title:        escapeHtmlAttr(fullPageTitle),
            site_title:        escapeHtmlAttr(siteTitle),
            site_url:          siteUrl,
            site_author:       escapeHtmlAttr(siteAuthor),
            lang:              escapeHtmlAttr(siteLanguage),
            robots_meta:       escapeHtmlAttr(robotsMeta),
            meta_description:  escapeHtmlAttr(metaDescription),
            og_title:          escapeHtmlAttr(ogTitle),
            og_type:           escapeHtmlAttr(ogType),
            og_published_time: escapeHtmlAttr(meta.publishedTime || ""),
            og_modified_time:  escapeHtmlAttr(meta.modifiedTime || ""),
            og_article_author: escapeHtmlAttr(meta.articleAuthor || ""),
            og_image:          escapeHtmlAttr(ogImage),
            og_image_width:    imageDims ? String(imageDims.width) : "",
            og_image_height:   imageDims ? String(imageDims.height) : "",
            canonical_url:     escapeHtmlAttr(canonicalUrl),
            website_schema:    websiteSchema,
            breadcrumb_schema: breadcrumbSchema,
            google_adsense:    google_adsense,
            header,
            footer,
            content

        });

    }

    //--------------------------------------------------
    // Start Page & Venn Intersection Pages
    //--------------------------------------------------

    getStartVennData(content = []) {
        const publishedFieldNotes = (content || [])
            .filter(x => x.metadata?.type === "field-note" && x.metadata?.status !== "draft")
            .sort((a, b) => new Date(b.metadata?.created || 0) - new Date(a.metadata?.created || 0))
            .map(note => ({
                kind: "Field Note",
                title: note.metadata?.title || note.metadata?.id || "Field Note",
                url: `/field-notes/${note.metadata?.id}`,
                desc: note.metadata?.description || note.metadata?.summary || "",
                why: note.metadata?.created ? `Field Note · ${note.metadata.created}` : "Field Note"
            }));

        return {
            articles: {
                key: "articles",
                formula: "Circle 1 · Articles",
                title: "Articles",
                description: "Long-form personal essays, culture notes, incident post-mortems, and technical architecture deep dives across the digital garden.",
                url: "/articles/",
                cta: "Read All Articles",
                items: [
                    {
                        kind: "Essay",
                        title: "The Quiet Cost of \"Low Support Needs\"",
                        url: "/articles/the-quiet-cost-of-low-support-needs"
                    },
                    {
                        kind: "Essay",
                        title: "When Mister Rogers Gets an Instagram Account",
                        url: "/articles/when-mister-rogers-gets-an-instagram-account"
                    },
                    {
                        kind: "Essay",
                        title: "The Grade 9 French Test: Zero Marks and My Dad's College Certificate",
                        url: "/articles/my-story-with-the-grade-9-french-test"
                    },
                    {
                        kind: "Essay",
                        title: "The Breath I Didn't Know I Was Missing: Sleep Apnea, Medical Stigma & CPAP",
                        url: "/articles/my-story-with-medical-stigma-and-advocacy"
                    }
                ]
            },
            tools: {
                key: "tools",
                formula: "Circle 2 · Tools",
                title: "Interactive Tools",
                description: "Browser-native simulators, live sports telemetry analyzers, musical pitch tools, and game completion trackers built with zero framework bloat.",
                url: "/tools/",
                cta: "Browse All Tools",
                items: [
                    {
                        kind: "Featured",
                        title: "3D MLB Umpire Pitch Simulator",
                        url: "/tools/umpire-simulator/"
                    },
                    {
                        kind: "Beta",
                        title: "12-Hole Ocarina Practice Suite",
                        url: "/tools/ocarina/"
                    },
                    {
                        kind: "Beta",
                        title: "NFL & NHL Live Trend Analyzers",
                        url: "/tools/nfl-trend-analyzer/"
                    },
                    {
                        kind: "Out of Season",
                        title: "F1 Championship Calculator",
                        url: "/tools/f1-championship-calculator/"
                    }
                ]
            },
            resume: {
                key: "resume",
                formula: "Circle 3 · Resume",
                title: "Professional Resume",
                description: "Mechanical Engineering (B.Eng.), mining operations, enterprise IT coordination, EtchCentric studio, systems consulting, and a dynamic resume builder.",
                url: "/resume/",
                cta: "View Resume",
                items: [
                    {
                        kind: "Interactive",
                        title: "Dynamic Resume Builder & Skill History",
                        url: "/resume/"
                    },
                    {
                        kind: "Consulting",
                        title: "Work With Me (Systems & IT Consulting)",
                        url: "/hire/"
                    },
                    {
                        kind: "Studio",
                        title: "EtchCentric Laser Engraving Store",
                        url: "/store/"
                    },
                    {
                        kind: "Stack",
                        title: "What I Use — Desk, Homelab & Software",
                        url: "/uses/"
                    }
                ]
            },
            "field-notes": {
                key: "field-notes",
                slug: "field-notes",
                isOverlap: true,
                formula: "Articles ∩ Resume",
                breadcrumb: "Field Notes",
                title: "Field Notes & Case Studies",
                description: "Short lived-experience field notes and long-form essays written directly out of real IT incidents, infrastructure rebuilds, workplace realities, and studio production—plus the interactive bridge map.",
                intro: "These pieces sit where writing meets real-world work—short field notes, first-hand incident response, white-box server economics, team communications consulting, workplace accommodations, and studio production.",
                url: "/field-notes/",
                cta: "Open Field Notes",
                parents: [
                    { label: "Articles", url: "/articles/" },
                    { label: "Resume", url: "/resume/" },
                    { label: "Work With Me", url: "/hire/" }
                ],
                items: [
                    ...publishedFieldNotes,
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
                ]
            },
            "build-logs": {
                key: "build-logs",
                slug: "build-logs",
                isOverlap: true,
                formula: "Articles ∩ Tools",
                breadcrumb: "Build Logs",
                title: "Systems & Build Logs",
                description: "Where long-form technical writing directly explains, models, or pairs with the software tools and data pipelines behind them.",
                intro: "Most tools on this site start as a question I wanted to write through—and several essays turned straight into code, data pipelines, or interactive models. Everything here bridges the prose and the running software.",
                url: "/start/build-logs/",
                cta: "Open Build Logs",
                parents: [
                    { label: "Articles", url: "/articles/" },
                    { label: "Tools", url: "/tools/" }
                ],
                items: [
                    {
                        kind: "Data Pipeline",
                        title: "Building a Self-Sustaining Discord Community with Python, SQLite & Live Sports Feeds",
                        url: "/articles/building-a-comprehensive-discord-ecosystem",
                        desc: "The automated Python + SQLite architecture powering live MLB/NHL/NFL telemetry embeds—the same sports-data thinking behind the browser analyzers.",
                        why: "Write-Up ↔ Sports Trend Analyzers"
                    },
                    {
                        kind: "Engine",
                        title: "Why Everything on This Site Connects: The Project Atlas Manifesto",
                        url: "/articles/manifesto",
                        desc: "How a zero-dependency Node.js compiler turns Markdown frontmatter into a static digital garden, client search index, and live knowledge graph.",
                        why: "Architecture Essay ↔ Knowledge Graph"
                    },
                    {
                        kind: "Modeling",
                        title: "The Great Clock Mistake: Why We Should Wait Until Spring for Permanent Standard Time",
                        url: "/articles/the-case-for-permanent-standard-time",
                        desc: "Sunrise-hour analysis and solar-noon geometry for Newfoundland's half-hour timezone, translating seasonal daylight curves into plain policy math.",
                        why: "Essay ↔ Quantitative Modeling"
                    },
                    {
                        kind: "Audio DSP",
                        title: "12-Hole Ocarina Practice Suite",
                        url: "/tools/ocarina/",
                        desc: "Real-time microphone autocorrelation tuner, fingering chart, and songbook—connecting acoustic engineering notes with daily practice.",
                        why: "Music Topic ↔ Web Audio Tool"
                    },
                    {
                        kind: "Interactive Map",
                        title: "The Digital Garden Knowledge Graph",
                        url: "/graph/",
                        desc: "Browse every essay, topic cluster, tool, and milestone visually as connected nodes in one interactive canvas.",
                        why: "Visual Bridge Between Essays & Apps"
                    }
                ]
            },
            "proof-of-work": {
                key: "proof-of-work",
                slug: "proof-of-work",
                isOverlap: true,
                formula: "Tools ∩ Resume",
                breadcrumb: "Proof of Work",
                title: "Proof of Work",
                description: "Interactive browser tools that double as live demonstrations of engineering kinematics, DSP, resilient data pipelines, and systems design.",
                intro: "A resume tells you what someone claims they can build; interactive software lets you test it in the browser. These are the live tools and working setups that demonstrate engineering math, resilient API handling, and zero-dependency craft.",
                url: "/start/proof-of-work/",
                cta: "Open Proof of Work",
                parents: [
                    { label: "Tools", url: "/tools/" },
                    { label: "Resume", url: "/resume/" },
                    { label: "Work With Me", url: "/hire/" }
                ],
                items: [
                    {
                        kind: "Resume Tool",
                        title: "Dynamic Resume Builder",
                        url: "/resume/",
                        desc: "Filter skills, inspect project history by competency, and tailor a clean printable resume directly inside the browser.",
                        why: "Tool Built Directly Into /resume/"
                    },
                    {
                        kind: "3D Kinematics",
                        title: "3D MLB Umpire Pitch Simulator",
                        url: "/tools/umpire-simulator/",
                        desc: "First-person 3D canvas pitch physics, Statcast batter strike-zone geometry, ABS challenge review, and printable scorecards in vanilla JS.",
                        why: "Featured Tool · Physics & Canvas Engineering"
                    },
                    {
                        kind: "Data Systems",
                        title: "MLB, NHL & NFL Trend Analyzers",
                        url: "/tools/baseball-trend-analyzer/",
                        desc: "Live ESPN/MLB API ingestion with timeout retries, stale-cache fallback, rolling-window metrics, and zero-framework charts (also live for NHL and NFL).",
                        why: "Resilient API Architecture & KPI Design"
                    },
                    {
                        kind: "Math Model",
                        title: "F1 2026 Championship Clinch Calculator",
                        url: "/tools/f1-championship-calculator/",
                        desc: "Deterministic elimination and title-clinch solver across remaining Grands Prix and Sprint weekends.",
                        why: "Combinatorial Modeling · Verified by Unit Tests"
                    },
                    {
                        kind: "Signal Processing",
                        title: "12-Hole Ocarina Practice Suite",
                        url: "/tools/ocarina/",
                        desc: "On-device Web Audio API autocorrelation pitch tracking with cents deviation feedback and zero server audio uploads.",
                        why: "Acoustic DSP · Local-First Privacy"
                    },
                    {
                        kind: "Hardware Stack",
                        title: "What I Use — Desk, Homelab & Software Stack",
                        url: "/uses/",
                        desc: "The real Proxmox hardware, Linux tooling, camera kit, and workshop gear behind both client consulting and personal builds.",
                        why: "Permanent Infrastructure Inventory"
                    }
                ]
            },
            workbench: {
                key: "workbench",
                slug: "workbench",
                isOverlap: true,
                formula: "Articles ∩ Tools ∩ Resume",
                breadcrumb: "The Workbench",
                title: "The Workbench",
                description: "Where writing, live software, and engineering craft all converge—the core hub of Thoms Foolery.",
                intro: "This is the center of the diagram: the places where how I think (Articles), what I build (Tools), and how I work (Resume) all meet in one spot.",
                url: "/start/workbench/",
                cta: "Open The Workbench",
                parents: [
                    { label: "Articles", url: "/articles/" },
                    { label: "Tools", url: "/tools/" },
                    { label: "Resume", url: "/resume/" }
                ],
                items: [
                    {
                        kind: "Knowledge Map",
                        title: "Interactive Knowledge Graph",
                        url: "/graph/",
                        desc: "The full digital garden map wiring every published article topic, interactive tool, resume milestone, interest, and workbench page together.",
                        why: "All 5 Pillars Connected Live"
                    },
                    {
                        kind: "Core System",
                        title: "Project Atlas Manifesto",
                        url: "/articles/manifesto",
                        desc: "The site you're reading: written about as an essay, architected from scratch in zero-dependency Node.js, and used daily as an interactive tool.",
                        why: "Article + Software + Engineering Craft"
                    },
                    {
                        kind: "Living Snapshot",
                        title: "What I'm Doing Now (/now)",
                        url: "/now/",
                        desc: "Dated snapshot from Carbonear covering recent releases, what I'm playing and practicing, and what is currently sitting on the whiteboard.",
                        why: "Active Writing, Building & Learning"
                    },
                    {
                        kind: "Hardware & Next",
                        title: "What I Use (/uses) & The Wishlist (/wishlist)",
                        url: "/wishlist/",
                        desc: "The permanent desk/homelab stack paired with the active hardware radar—from the Proxmox server rebuild and N150 firewall to DJ gear.",
                        why: "Real Tools, Homelab & Next Builds"
                    },
                    {
                        kind: "Collaborate",
                        title: "Work With Me (/hire)",
                        url: "/hire/",
                        desc: "Systems mapping, pragmatic IT infrastructure, internal tooling, and honest KPI work—if you like the intersection of all three circles.",
                        why: "Consulting & Engineering Engagement"
                    }
                ]
            }
        };
    }

    renderMiniVennSvg(activeKey) {
        const activePaths = {
            "build-logs": `<path d="M 152.56 204.88 A 148 148 0 0 1 300 217.75 A 148 148 0 0 0 237.43 326.12 A 148 148 0 0 1 152.56 204.88 Z" fill="var(--accent-emerald)" fill-opacity="0.45" stroke="var(--accent-emerald)" stroke-width="5" />`,
            "field-notes": `<path d="M 447.44 204.88 A 148 148 0 0 1 362.57 326.12 A 148 148 0 0 0 300 217.75 A 148 148 0 0 1 447.44 204.88 Z" fill="var(--accent-blue)" fill-opacity="0.45" stroke="var(--accent-blue)" stroke-width="5" />`,
            "proof-of-work": `<path d="M 300 460.25 A 148 148 0 0 1 237.43 326.12 A 148 148 0 0 0 362.57 326.12 A 148 148 0 0 1 300 460.25 Z" fill="var(--accent-amber)" fill-opacity="0.45" stroke="var(--accent-amber)" stroke-width="5" />`,
            "workbench": `<path d="M 300 217.75 A 148 148 0 0 1 362.57 326.12 A 148 148 0 0 1 237.43 326.12 A 148 148 0 0 1 300 217.75 Z" fill="var(--accent-cyan)" fill-opacity="0.52" stroke="var(--accent-cyan)" stroke-width="5" />`
        };

        return `<svg viewBox="40 28 520 480" focusable="false">
            <circle cx="300" cy="192" r="148" fill="var(--accent-blue)" fill-opacity="0.08" stroke="var(--accent-blue)" stroke-width="4" />
            <circle cx="215.13" cy="339" r="148" fill="var(--accent-cyan)" fill-opacity="0.08" stroke="var(--accent-cyan)" stroke-width="4" />
            <circle cx="384.87" cy="339" r="148" fill="var(--accent-amber)" fill-opacity="0.08" stroke="var(--accent-amber)" stroke-width="4" />
            ${activePaths[activeKey] || ""}
        </svg>`;
    }

    async buildStartPage(content = []) {

        const folder = path.join(this.output, "start");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("start.html");
        const vennData = this.getStartVennData(content);

        const defaultPreviewItems = vennData.workbench.items.map(item => `
            <li>
                <a href="${item.url}" class="venn-inspector-link">
                    <span class="venn-inspector-kind">${escapeHtmlAttr(item.kind)}</span>
                    <span class="venn-inspector-label">${escapeHtmlAttr(item.title)}</span>
                </a>
            </li>`).join("\n");

        const overlapKeys = ["field-notes", "build-logs", "proof-of-work", "workbench"];
        const mobileOverlapCards = overlapKeys.map(key => {
            const r = vennData[key];
            return `
            <a href="${r.url}" class="start-dir-card start-dir-card--${r.key}">
                <span class="start-dir-formula">${escapeHtmlAttr(r.formula)} · ${r.items.length} items</span>
                <strong class="start-dir-title">${escapeHtmlAttr(r.title)}</strong>
                <span class="start-dir-desc">${escapeHtmlAttr(r.description)}</span>
                <span class="start-dir-cta">${escapeHtmlAttr(r.cta)} &rarr;</span>
            </a>`;
        }).join("\n");

        const clientVennJson = JSON.stringify(
            Object.fromEntries(
                Object.entries(vennData).map(([k, v]) => [
                    k,
                    {
                        formula: v.formula,
                        title: v.title,
                        description: v.description,
                        url: v.url,
                        cta: v.cta,
                        items: v.items.map(i => ({ kind: i.kind, title: i.title, url: i.url }))
                    }
                ])
            )
        ).replace(/</g, "\\u003c");

        const renderedStart = this.renderer.render(template, {
            default_preview_items: defaultPreviewItems,
            mobile_overlap_cards: mobileOverlapCards,
            venn_data_json: clientVennJson
        });

        const html = await this.wrapPage(
            renderedStart,
            "Start Here",
            {
                description: "Explore Thoms Foolery through an interactive Venn diagram of Articles, Tools, and Resume—plus the four places where they overlap.",
                path: "/start/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);

        await this.buildStartIntersections(vennData, overlapKeys);

    }

    async buildStartIntersections(vennData, overlapKeys) {

        const template = await this.loadLayout("start-intersection.html");

        for (const key of overlapKeys) {
            const region = vennData[key];
            // Skip regions that map directly to a dedicated canonical hub (e.g. /field-notes/)
            // so _redirects / netlify.toml handle legacy /start/<slug>/ URLs cleanly without static shadowing
            if (!region.url || !region.url.startsWith("/start/")) continue;
            const folder = path.join(this.output, "start", region.slug);
            await fs.mkdir(folder, { recursive: true });

            const parentLinksHtml = (region.parents || []).map(p =>
                `<a href="${p.url}" class="start-ix-parent-pill">${escapeHtmlAttr(p.label)} &rarr;</a>`
            ).join("\n");

            const itemsHtml = region.items.map(item => `
                <li>
                    <a href="${item.url}" class="start-ix-item">
                        <span class="start-ix-kind">${escapeHtmlAttr(item.kind)}</span>
                        <span class="start-ix-item-body">
                            <span class="start-ix-item-title">${escapeHtmlAttr(item.title)}</span>
                            <span class="start-ix-item-desc">${escapeHtmlAttr(item.desc || "")}</span>
                            ${item.why ? `<span class="start-ix-item-why">${escapeHtmlAttr(item.why)}</span>` : ""}
                        </span>
                        <span class="start-ix-arrow" aria-hidden="true">&rarr;</span>
                    </a>
                </li>`).join("\n");

            const siblingLinksHtml = overlapKeys
                .filter(k => k !== key)
                .map(k => {
                    const sib = vennData[k];
                    return `
                    <a href="${sib.url}" class="start-ix-sibling">
                        <span class="start-ix-sibling-formula">${escapeHtmlAttr(sib.formula)}</span>
                        <span class="start-ix-sibling-title">${escapeHtmlAttr(sib.title)}</span>
                        <span class="start-ix-sibling-desc">${escapeHtmlAttr(sib.description)}</span>
                    </a>`;
                }).join("\n");

            const contentHtml = this.renderer.render(template, {
                breadcrumb_label: escapeHtmlAttr(region.breadcrumb || region.title),
                formula: escapeHtmlAttr(region.formula),
                title: escapeHtmlAttr(region.title),
                intro: escapeHtmlAttr(region.intro || region.description),
                parent_links: parentLinksHtml,
                mini_venn_svg: this.renderMiniVennSvg(key),
                item_count: String(region.items.length),
                items_html: itemsHtml,
                sibling_links: siblingLinksHtml
            });

            const html = await this.wrapPage(
                contentHtml,
                `${region.title} — Start Here`,
                {
                    description: region.description,
                    path: region.url,
                    ogType: "website"
                }
            );

            await fs.writeFile(path.join(folder, "index.html"), html);
        }

    }

    //--------------------------------------------------
    // Uses Page
    //--------------------------------------------------

    async buildUsesPage() {

        const folder = path.join(this.output, "uses");
        await fs.mkdir(folder, { recursive: true });

        const template = await this.loadLayout("uses.html");

        const html = await this.wrapPage(
            template,
            "What I Use — Hardware, Homelab & Software Stack",
            {
                description: "A curated list of the hardware, software, and everyday carry that powers Thoms Foolery.",
                path: "/uses/",
                ogType: "website"
            }
        );

        await fs.writeFile(path.join(folder, "index.html"), html);

    }

    //--------------------------------------------------
    // Date Helpers
    //--------------------------------------------------

    formatDate(dateVal) {
        if (!dateVal) return "";
        let d = dateVal;
        if (!(d instanceof Date)) {
            d = new Date(`${dateVal}T12:00:00Z`);
        }
        if (isNaN(d.getTime())) return String(dateVal);
        return d.toLocaleDateString("en-CA", {
            year: "numeric",
            month: "long",
            day: "numeric",
            timeZone: "UTC"
        });
    }

    //--------------------------------------------------
    // File Helpers
    //--------------------------------------------------

    async loadLayout(file) {

        return fs.readFile(

            path.join(this.layouts, file),

            "utf8"

        );

    }

    async loadPartial(file) {

        return fs.readFile(

            path.join(this.partials, file),

            "utf8"

        );

    }

    //--------------------------------------------------
    // Rendering Helpers
    //--------------------------------------------------

    array(values = []) {

        if (!values.length) {

            return "<em>None</em>";

        }

        return values.join(", ");

    }

    linksArray(objects = []) {
        if (!objects || !objects.length) return "<em>None</em>";
        const published = objects.filter(obj => obj && obj.metadata?.status !== "draft");
        if (!published.length) return "<em>None</em>";
        return published.map(obj => {
            const url = this.router.getUrl(obj.metadata.type, obj.metadata.id);
            return `<a href="${url}" class="link-pill">${obj.metadata.title || obj.metadata.id}</a>`;
        }).join("");
    }

    tagsPills(tags = []) {
        if (!tags || !tags.length) {
            return "<em>None</em>";
        }
        return tags.map(tag => {
            const slug = slugifyTag(tag);
            return `<a href="/tags/${slug}" class="tag-pill">#${tag}</a>`;
        }).join(" ");
    }

    markdown(text = "") {
        return parseMarkdown(text);
    }

}
