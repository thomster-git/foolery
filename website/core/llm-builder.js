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
                const absUrl = `${siteUrl}${a.url || `/articles/${a.metadata.id}.html`}`;
                const desc = a.metadata.seo_description || a.metadata.summary || "";
                indexMd += `- [${a.metadata.title}](${absUrl}): ${desc}\n`;
            }
            indexMd += `\n`;
        }

        if (fieldNotes.length > 0) {
            indexMd += `## Field Notes\n\n`;
            for (const n of fieldNotes) {
                const absUrl = `${siteUrl}${n.url || `/field-notes/${n.metadata.id}.html`}`;
                const desc = n.metadata.seo_description || n.metadata.summary || "";
                indexMd += `- [${n.metadata.title}](${absUrl}): ${desc}\n`;
            }
            indexMd += `\n`;
        }

        if (projects.length > 0) {
            indexMd += `## Projects\n\n`;
            for (const p of projects) {
                const absUrl = `${siteUrl}${p.url || `/projects/${p.metadata.id}.html`}`;
                indexMd += `- [${p.metadata.title}](${absUrl}): ${p.metadata.summary || ""}\n`;
            }
            indexMd += `\n`;
        }

        indexMd += `## Key Site Pages\n\n`;
        indexMd += `- [Start Here](${siteUrl}/start/): Interactive 3-circle guide to essays, tools, and field notes.\n`;
        indexMd += `- [Interactive Tools](${siteUrl}/tools/): Browser-native sports analyzers, game trackers, and audio tools.\n`;
        indexMd += `- [Professional Resume](${siteUrl}/resume/): Mechanical Engineering, mining operations, enterprise IT, and systems consulting.\n`;
        indexMd += `- [Work With Me](${siteUrl}/hire/): Systems architecture reviews and rapid micro-builds.\n`;
        indexMd += `- [Full Text Archive](${siteUrl}/llm.txt): Complete plain-text export of published content.\n`;

        // 2. Full-text export (/llm.txt) with absolute URLs and stripped photo-slot placeholders
        let fullText = "PROJECT ATLAS - LLM KNOWLEDGE BASE\n";
        fullText += "==================================\n\n";

        for (const object of published) {
            const absUrl = `${siteUrl}${object.url || ""}`;
            fullText += `## [${object.metadata.type}] ${object.metadata.title}\n`;
            if (object.metadata.tags && object.metadata.tags.length > 0) {
                fullText += `Tags: ${object.metadata.tags.join(", ")}\n`;
            }
            if (object.metadata.created) {
                fullText += `Created: ${object.metadata.created}\n`;
            }
            fullText += `URL: ${absUrl}\n\n`;

            let body = (object.body || "")
                .replace(/<div class="photo-slot">[\s\S]*?<\/div>/gi, "")
                .replace(/<section class="silo-puzzle-embed"[\s\S]*?<\/section>/gi, "[Interactive Tiered Silo Puzzle]")
                .trim();
            fullText += body + "\n\n";
            fullText += "----------------------------------\n\n";
        }

        return { text: fullText, index: indexMd };
    }
}
