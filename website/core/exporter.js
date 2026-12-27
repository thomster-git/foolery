/**
 * ============================================================
 * Exporter
 * ============================================================
 *
 * Writes compiled Atlas data into /dist.
 */

import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import config from "../config/atlas.config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default class Exporter {

    constructor(outputDirectory = path.resolve(__dirname, "../dist")) {

        this.outputDirectory = outputDirectory;

    }

    async export(data) {

        await fs.mkdir(
            this.outputDirectory,
            {
                recursive: true
            }
        );

        for (const [name, value] of Object.entries(data)) {

            if (value && typeof value === "object" && value.xml) {
                const xmlFile = path.join(this.outputDirectory, `${name}.xml`);
                await fs.writeFile(xmlFile, value.xml);
                continue;
            }
            
            if (value && typeof value === "object" && value.text) {
                const txtFile = path.join(this.outputDirectory, `${name}.txt`);
                await fs.writeFile(txtFile, value.text);
                if (value.index) {
                    const indexFile = path.join(this.outputDirectory, `${name}s.txt`);
                    await fs.writeFile(indexFile, value.index);
                }
                if (value.fullText || value.index) {
                    const fullFile = path.join(this.outputDirectory, `${name}s-full.txt`);
                    await fs.writeFile(fullFile, value.fullText || value.text);
                }
                continue;
            }

            const file = path.join(

                this.outputDirectory,

                `${name}.json`

            );

            const serializable = this.sanitize(value);

            await fs.writeFile(

                file,

                JSON.stringify(
                    serializable,
                    null,
                    2
                )

            );

        }

        await this.copyStaticAssets();
        await this.writeRobotsTxt();

    }

    async copyStaticAssets() {
        const staticDir = path.resolve(__dirname, "../static");
        const publicDir = path.resolve(__dirname, "../public");
        try {
            await fs.cp(staticDir, this.outputDirectory, { recursive: true });
        } catch (err) {
            console.warn("Could not copy static assets:", err.message);
        }
        try {
            await fs.cp(publicDir, this.outputDirectory, { recursive: true });
        } catch (err) {
            console.warn("Could not copy public assets:", err.message);
        }
    }

    async writeRobotsTxt() {
        const siteUrl = config.site.url.replace(/\/$/, "");
        const robots = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
        await fs.writeFile(path.join(this.outputDirectory, "robots.txt"), robots);
    }

    sanitize(obj, seen = new WeakSet()) {

        if (obj === null || typeof obj !== "object") {
            return obj;
        }

        if (obj instanceof Date) {
            return obj.toISOString();
        }

        if (seen.has(obj)) {
            return obj.metadata?.id || null;
        }

        if (Array.isArray(obj)) {
            return obj.map(item => this.sanitize(item, seen)).filter(x => x !== null);
        }

        seen.add(obj);
        const isGated = (
            obj.access === "paid" ||
            obj.access === "members" ||
            obj.metadata?.access === "paid" ||
            obj.metadata?.access === "members"
        );

        const res = {};
        for (const [key, val] of Object.entries(obj)) {
            if (key === "prevArticle" || key === "nextArticle") {
                continue;
            }
            if ((key === "path" || key === "filePath") && typeof val === "string" && (val.startsWith("/home/") || val.includes("Project-Atlas"))) {
                continue;
            }
            if (key === "body" && isGated && typeof val === "string") {
                const moreMatch = val.match(/<!--\s*more\s*-->/i);
                res[key] = moreMatch
                    ? val.slice(0, moreMatch.index).trim()
                    : (obj.summary || obj.metadata?.summary || "");
                continue;
            }
            if (key === "links" && val && typeof val === "object") {
                const cleanLinks = {};
                for (const [linkType, linkItems] of Object.entries(val)) {
                    cleanLinks[linkType] = Array.isArray(linkItems)
                        ? linkItems.map(item => (item && typeof item === "object" ? item.metadata?.id || item.id : item)).filter(Boolean)
                        : [];
                }
                res[key] = cleanLinks;
            } else {
                res[key] = this.sanitize(val, seen);
            }
        }

        return res;
    }

}
