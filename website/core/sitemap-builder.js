import config from "../config/atlas.config.js";
import { slugifyTag } from "./seo-helpers.js";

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

        const addEntry = (urlPath, updated = null) => {
            if (!urlPath || urlPath.includes("#")) return;
            const absoluteUrl = urlPath.startsWith("http") ? urlPath : `${siteUrl}${urlPath}`;
            if (!urlMap.has(absoluteUrl)) {
                urlMap.set(absoluteUrl, { url: urlPath, absoluteUrl, updated: toIsoDate(updated) });
            }
        };

        const published = content.filter(page => page.metadata?.status !== "draft");
        const latestPublishedDate = latestDateOf(published);

        // 1. Structural static pages & public interactive tools
        const staticRoutes = [
            "/",
            "/start/",
            "/start/field-notes/",
            "/start/build-logs/",
            "/start/proof-of-work/",
            "/start/workbench/",
            "/store/",
            "/contact/",
            "/resume/",
            "/hire/",
            "/interests/",
            "/uses/",
            "/now/",
            "/sponsors/",
            "/live/",
            "/labyrinth/",
            "/labyrinth3d/",
            "/graph/",
            "/wishlist/",
            "/tools/",
            "/tools/f1-championship-calculator/",
            "/tools/umpire-simulator/",
            "/tools/ocarina/",
            "/tools/dragonwilds-tracker/",
            "/tools/ffx-tracker/",
            "/tools/gta-v-tracker/",
            "/tools/tier-list/",
            "/tools/postseason-baseball-analyzer/",
            "/tools/baseball-trend-analyzer/",
            "/tools/sports-betting/",
            "/tools/nhl-trend-analyzer/",
            "/tools/nfl-trend-analyzer/",
            "/tools/stream-schedule/",
            "/tools/osrs-bank-skilling/"
        ];
        for (const route of staticRoutes) {
            addEntry(route, route === "/" ? latestPublishedDate : null);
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
            const pageUrl = page.url || `/${getPlural(page.metadata.type)}/${page.metadata.id}.html`;
            const updated = page.metadata.updated || page.metadata.created || null;
            addEntry(pageUrl, updated);
        }

        // 4. Tag directory & non-thin individual tag pages (>= 3 published items, matching IndexBuilder noindex rules)
        const tagStats = new Map();
        for (const item of published) {
            const itemDate = toIsoDate(item.metadata?.updated || item.metadata?.created);
            const seenSlugs = new Set();
            for (const tag of (item.metadata?.tags || [])) {
                const slug = slugifyTag(tag);
                if (!slug || seenSlugs.has(slug)) continue;
                seenSlugs.add(slug);
                const prev = tagStats.get(slug) || { count: 0, latestDate: null };
                prev.count += 1;
                if (itemDate && (!prev.latestDate || itemDate > prev.latestDate)) {
                    prev.latestDate = itemDate;
                }
                tagStats.set(slug, prev);
            }
        }
        if (tagStats.size > 0) {
            addEntry("/tags/", latestPublishedDate);
            for (const [slug, stat] of [...tagStats.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
                if (stat.count >= 3) {
                    addEntry(`/tags/${slug}.html`, stat.latestDate);
                }
            }
        }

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
