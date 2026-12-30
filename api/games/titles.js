import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const languages = ["en", "de", "id", "ja"];
const namespace = /^module\.study\.language\.en\.games(?:\.[a-z0-9]+)+$/;
const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeXmlText(value) {
    // A single pass prevents an escaped entity from being interpreted again.
    return value
        .replace(/&([^&;]+);|&/g, (_, entity) => {
            if (Object.hasOwn(entities, entity)) return entities[entity];
            const hexadecimal = /^#x[0-9a-f]+$/i.test(entity);
            if (hexadecimal || /^#[0-9]+$/.test(entity)) {
                const codepoint = Number.parseInt(
                    entity.slice(hexadecimal ? 2 : 1),
                    hexadecimal ? 16 : 10,
                );
                if (
                    codepoint === 9 ||
                    codepoint === 10 ||
                    codepoint === 13 ||
                    (codepoint >= 32 && codepoint <= 0xd7ff) ||
                    (codepoint >= 0xe000 && codepoint <= 0xfffd) ||
                    (codepoint >= 0x10000 && codepoint <= 0x10ffff)
                )
                    return String.fromCodePoint(codepoint);
            }
            throw new Error("invalid_game_title_entity");
        })
        .trim();
}

function catalog(xml) {
    const entries = new Map();
    // Only the module-owned, flat string resources for game metadata are
    // relevant. Exercise content resides in Study records, not this catalog.
    for (const [, key, value] of xml.matchAll(
        /<string name="([^"]+)">([^<]*)<\/string>/g,
    )) {
        if (!namespace.test(key)) continue;
        if (entries.has(key)) throw new Error("duplicate_game_title");
        entries.set(key, decodeXmlText(value));
    }
    return entries;
}

export function gameTitleResolver(resources) {
    const catalogs = new Map(
        languages.map((language) => [
            language,
            catalog(resources[language] ?? ""),
        ]),
    );

    return (key) => {
        if (typeof key !== "string" || !namespace.test(key))
            throw new Error("invalid_game_title_key");
        const english = catalogs.get("en").get(key);
        if (!english) throw new Error("missing_translation:" + key);
        return Object.fromEntries(
            languages.map((language) => [
                language,
                catalogs.get(language).get(key) || english,
            ]),
        );
    };
}

export function loadGameTitles(
    moduleRoot = fileURLToPath(new URL("../../", import.meta.url)),
) {
    return gameTitleResolver(
        Object.fromEntries(
            languages.map((language) => [
                language,
                readFileSync(
                    path.join(
                        moduleRoot,
                        "ui",
                        "languages",
                        language,
                        "strings.xml",
                    ),
                    "utf8",
                ),
            ]),
        ),
    );
}
