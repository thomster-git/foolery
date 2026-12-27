/**
 * ============================================================
 * Database Builder
 * ============================================================
 */

export default class DatabaseBuilder {

    build(content) {

        const published = content.filter(item => item.metadata?.status !== "draft");

        return {

            generated:
                new Date().toISOString(),

            version: "0.1.0",

            objectCount: published.length,

            objects: published

        };

    }

}
