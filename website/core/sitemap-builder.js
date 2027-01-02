import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import config from "../config/atlas.config.js";
import { slugifyTag } from "./seo-helpers.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_DIR = path.resolve(__dirname, "..");

const LIBRARY_TYPES = [
    "book",
    "company",
    "course",
    "creator",
    "game",
    "hardware",
    "service",
    "software",
    "tool",
    "website",
    "documentation",
    "music",
    "tv-show"
];

function getPlural(type) {
    if (type === "company") return "companies";
    if (["hardware", "software", "music", "documentation"].includes(type)) return type;
    return `${type}s`;
}

export default class SitemapBuilder {

    build(content) {

        console.log("  Building Sitemap...");

        const siteUrl = config.site.url.replace(/\/$/, "");
        const urlMap = new Map();

        const toIsoDate = (val) => {
            if (!val) return null;
            const parsed = new Date(val);
            return isNaN(parsed.getTime()) ? null : parsed.toISOString().split("T")[0];
        };

        const latestDateOf = (items) => {
            let best = null;
            for (const item of items) {
                const d = toIsoDate(item.metadata?.updated || item.metadata?.created);
                if (d && (!best || d > best)) best = d;
            }
            return best;
        };

        const maxIsoDate = (...dates) => {
            let best = null;
            for (const val of dates) {
                const d = toIsoDate(val);
                if (d && (!best || d > best)) best = d;
            }
            return best;
        };

        const fileMtimeIso = (...relPaths) => {
            let best = null;
            for (const relPath of relPaths) {
                if (!relPath) continue;
                try {
                    const fullPath = path.join(WEBSITE_DIR, relPath);
                    const stat = fs.statSync(fullPath);
                    const d = toIsoDate(stat.mtime);
                    if (d && (!best || d > best)) best = d;
                } catch {
                    // Fall back safely if source file does not exist
                }
            }
            return best;
        };

        const addEntry = (urlPath, updated = null) => {
            if (!urlPath || urlPath.includes("#")) return;
            const absoluteUrl = urlPath.startsWith("http") ? urlPath : `${siteUrl}${urlPath}`;
            if (!urlMap.has(absoluteUrl)) {
                urlMap.set(absoluteUrl, { url: urlPath, absoluteUrl, updated: toIsoDate(updated) });
            }
        };

        const published = content.filter(page => page.metadata?.status !== "draft");
        const latestPublishedDate = latestDateOf(published);
        const latestWishlistDate = latestDateOf(published.filter(p => p.metadata?.type === "wishlist"));

        // 1. Structural static pages & public interactive tools (excluding noindex canvas/unlisted views)
        const staticRoutes = [
            ["/", ["templates/layouts/homepage.html"], latestPublishedDate],
            ["/start/", ["templates/layouts/start.html"]],
            ["/start/build-logs/", ["templates/layouts/start-intersection.html"]],
            ["/start/proof-of-work/", ["templates/layouts/start-intersection.html"]],
            ["/start/workbench/", ["templates/layouts/start-intersection.html"]],
            ["/store/", ["static/store/index.html", "static/store/store.js"]],
            ["/contact/", ["static/contact/index.html"]],
            ["/resume/", ["templates/layouts/resume.html"]],
            ["/hire/", ["templates/layouts/hire.html"]],
            ["/creator-email/", ["templates/layouts/creator-email.html"]],
            ["/interests/", ["templates/layouts/interests.html"]],
            ["/uses/", ["templates/layouts/uses.html"]],
            ["/now/", ["templates/layouts/now.html"]],
            ["/sponsors/", ["templates/layouts/sponsors.html"]],
            ["/live/", ["templates/layouts/live.html"]],
            ["/asmonsaigamejam/", ["templates/layouts/asmonsaigamejam.html"]],
            ["/demo/", ["templates/layouts/demo.html"]],
            ["/wishlist/", ["templates/layouts/wishlist.html"], latestWishlistDate],
            ["/tools/", ["templates/layouts/tools.html"]],
            ["/tools/f1-championship-calculator/", ["templates/layouts/f1-championship-calculator.html"]],
            ["/tools/umpire-simulator/", ["templates/layouts/umpire-simulator.html"]],
            ["/tools/ocarina/", ["templates/layouts/ocarina.html"]],
            ["/tools/dragonwilds-tracker/", ["templates/layouts/dragonwilds-tracker.html"]],
            ["/tools/ffx-tracker/", ["templates/layouts/ffx-tracker.html"]],
            ["/tools/gta-v-tracker/", ["templates/layouts/gta-v-tracker.html"]],
            ["/tools/tier-list/", ["templates/layouts/tier-list.html"]],
            ["/tools/postseason-baseball-analyzer/", ["templates/layouts/postseason-baseball-analyzer.html"]],
            ["/tools/baseball-trend-analyzer/", ["templates/layouts/baseball-trend-analyzer.html"]],
            ["/tools/nhl-trend-analyzer/", ["templates/layouts/nhl-trend-analyzer.html"]],
            ["/tools/nfl-trend-analyzer/", ["templates/layouts/nfl-trend-analyzer.html"]],
            ["/tools/stream-schedule/", ["templates/layouts/stream-schedule.html"]],
            ["/tools/osrs-bank-skilling/", ["templates/layouts/osrs-bank-skilling.html"]]
        ];
        for (const [route, sourceFiles, extraDate] of staticRoutes) {
            addEntry(route, maxIsoDate(fileMtimeIso(...sourceFiles), extraDate));
        }

        // 2. Dynamic hub indexes (included iff non-draft item count > 0, matching IndexBuilder noindex rules)
        const byType = (type) => published.filter(p => p.metadata?.type === type);

        const hubTypePairs = [
            ["/articles/", "article"],
            ["/field-notes/", "field-note"],
            ["/projects/", "project"],
            ["/topics/", "topic"],
            ["/themes/", "theme"],
            ["/collections/", "collection"],
            ["/tweets/", "tweet"],
            ["/shit-list/", "shit-list"]
        ];
        for (const [hubRoute, type] of hubTypePairs) {
            const items = byType(type);
            if (items.length > 0) {
                addEntry(hubRoute, latestDateOf(items) || latestPublishedDate);
            }
        }

        const publishedLibraryItems = published.filter(p => LIBRARY_TYPES.includes(p.metadata?.type));
        if (publishedLibraryItems.length > 0) {
            addEntry("/library/", latestDateOf(publishedLibraryItems) || latestPublishedDate);
        }
        for (const type of LIBRARY_TYPES) {
            const items = byType(type);
            if (items.length > 0) {
                addEntry(`/library/${getPlural(type)}/`, latestDateOf(items) || latestPublishedDate);
            }
        }

        // 3. Individual published content items (excluding wishlist fragment entries)
        for (const page of published) {
            if (page.metadata?.type === "wishlist") continue;
            const pageUrl = page.url || `/${getPlural(page.metadata.type)}/${page.metadata.id}`;
            let updated = page.metadata.updated || page.metadata.created || page.metadata.date || null;
            if (!toIsoDate(updated) && page.path) {
                try {
                    updated = fs.statSync(page.path).mtime.toISOString().slice(0, 10);
                } catch {
                    // Fall back safely if source file cannot be stat'd
                }
            }
            addEntry(pageUrl, updated);
        }

        // 4. Tag archive pages (/tags/ and /tags/<slug>) are marked noindex,follow in IndexBuilder
        // so search engines focus crawl budget on substantive essays, field notes, topics, and tools.

        const pages = Array.from(urlMap.values()).map(({ url, updated }) => ({ url, updated }));

        const xmlUrls = Array.from(urlMap.values()).map(p => {
            const lastmodTag = p.updated ? `\n    <lastmod>${p.updated}</lastmod>` : "";
            return `
  <url>
    <loc>${escapeXml(p.absoluteUrl)}</loc>${lastmodTag}
  </url>`;
        }).join("");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${xmlUrls}
</urlset>
`;

        return { pages, xml };

    }

}

function escapeXml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}
