/**
 * ============================================================
 * Search Builder
 * ============================================================
 *
 * Generates a lightweight search index for Atlas.
 *
 * The search index is intentionally small and contains
 * only the information required for searching.
 *
 * Future versions may include:
 *
 * • stemming
 * • weighting
 * • fuzzy search
 * • tf-idf
 * • full text ranking
 *
 */

export default class SearchBuilder {

    build(content) {

        return content
            .filter(item => item.metadata?.status !== "draft")
            .map(item => {
                const access = item.metadata?.access;
                const isGated = access === "paid" || access === "members";
                let body = item.body;
                if (isGated && typeof body === "string") {
                    const moreMatch = body.match(/<!--\s*more\s*-->/i);
                    body = moreMatch
                        ? body.slice(0, moreMatch.index).trim()
                        : (item.metadata?.summary || "");
                }

                return {
                    id: item.metadata.id,

                    title: item.metadata.title,

                    summary: item.metadata.summary,

                    type: item.metadata.type,

                    url: item.url,

                    topics: item.metadata.topics,

                    themes: item.metadata.themes,

                    tags: item.metadata.tags,

                    body
                };
            });

    }

}
