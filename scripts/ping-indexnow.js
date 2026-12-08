#!/usr/bin/env node
/**
 * Notifies IndexNow (Bing, DuckDuckGo, Yandex, Seznam, and AI search engines)
 * of published URLs from website/dist/sitemap.xml or explicit CLI URL arguments.
 *
 * Usage:
 *   npm run indexnow
 *   npm run indexnow -- https://thomsfoolery.com/articles/built-for-one-brain-at-a-time.html
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const HOST = "thomsfoolery.com";
const SITE_URL = `https://${HOST}`;
const INDEXNOW_KEY = "7f9a3e2c84b14d6fa20e5c81b9d347e6";
const KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;
const SITEMAP_PATH = path.join(ROOT, "website", "dist", "sitemap.xml");
const KEY_FILE_PATH = path.join(ROOT, "website", "static", `${INDEXNOW_KEY}.txt`);

function extractSitemapUrls(xml) {
    const urls = [];
    for (const match of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
        const url = match[1].trim();
        if (url.startsWith(`${SITE_URL}/`) || url === SITE_URL) {
            urls.push(url);
        }
    }
    return [...new Set(urls)];
}

async function getUrlsFromSitemap(sitemapPath, useLive = false) {
    if (!useLive && fs.existsSync(sitemapPath)) {
        return extractSitemapUrls(fs.readFileSync(sitemapPath, "utf8"));
    }
    const res = await fetch(`${SITE_URL}/sitemap.xml`);
    if (!res.ok) {
        throw new Error(`Failed to fetch live sitemap (${res.status}) and local sitemap not found at ${sitemapPath}.`);
    }
    return extractSitemapUrls(await res.text());
}

async function main() {
    if (!fs.existsSync(KEY_FILE_PATH)) {
        console.error(`IndexNow key file missing: ${KEY_FILE_PATH}`);
        process.exit(1);
    }

    const args = process.argv.slice(2);
    const useLive = args.includes("--live");
    const cliUrls = args.filter((arg) => arg.startsWith("https://"));
    const urlList = cliUrls.length > 0 ? cliUrls : await getUrlsFromSitemap(SITEMAP_PATH, useLive);

    if (urlList.length === 0) {
        console.log("IndexNow: no URLs to submit.");
        return;
    }

    const payload = {
        host: HOST,
        key: INDEXNOW_KEY,
        keyLocation: KEY_LOCATION,
        urlList
    };

    console.log(`IndexNow: submitting ${urlList.length} URL(s) for ${HOST}...`);

    const response = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: {
            "Content-Type": "application/json; charset=utf-8"
        },
        body: JSON.stringify(payload)
    });

    if (response.status === 200 || response.status === 202) {
        console.log(`IndexNow: accepted (HTTP ${response.status}) — ${urlList.length} URL(s) queued.`);
    } else {
        const body = await response.text().catch(() => "");
        console.error(`IndexNow: unexpected HTTP ${response.status}: ${body}`);
        process.exit(1);
    }
}

main().catch((err) => {
    console.error(`IndexNow error: ${err.message}`);
    process.exit(1);
});
