import { readGamePack } from "./api/games/index.js";
import { loadGameTitles } from "./api/games/titles.js";
import { registerLibraryGameSource } from "./api/games/source.js";
import { Configuration } from "./api/configuration.js";
import { readAudioInventory } from "./api/audio/inventory.js";
import { createAudioProvider } from "./api/audio/index.js";
import { createReferenceProvider } from "./api/dictionary/reference.js";
import { registerApi } from "./api/index.js";
import { readFileSync } from "node:fs";
import path from "node:path";
import { createDictionaryProvider } from "./api/dictionary/index.js";
import { createStrokePatternProvider } from "./api/strokes/index.js";

const MODULE_MANIFEST = JSON.parse(
    readFileSync(new URL("./manifest.json", import.meta.url), "utf8"),
);
const CONTENT_PACK = Object.freeze(
    JSON.parse(
        readFileSync(
            new URL("./data/library/manifest.json", import.meta.url),
            "utf8",
        ),
    ),
);
const LANGUAGE = Object.freeze({
    moduleId: "study-language-en",
    code: "en",
    languageCode: "en",
    languageName: "English",
    languageFlag: "🇬🇧",
    version: MODULE_MANIFEST.version,
    package: CONTENT_PACK,
    childComponents: [],
    starterDecks: JSON.parse(
        readFileSync(
            new URL("./data/starter-decks.json", import.meta.url),
            "utf8",
        ),
    ),
});

export async function uninstallModule(ctx, { deleteContent }) {
    try {
        const configuration = new Configuration(
            ctx.getCapability("db:executor"),
        );
        await configuration.load();
        await configuration.clear();
        ctx.log?.("info", "Study voice configuration cleared on uninstall.", {
            component: "study-language-en",
            operation: "clear_configuration",
        });
    } catch (error) {
        ctx.log?.("error", "Study uninstall configuration cleanup failed.", {
            component: "study-language-en",
            operation: "clear_configuration",
            errorName: error instanceof Error ? error.name : "Error",
        });
        throw error;
    }
    const log = ctx.log;
    if (!deleteContent) {
        log?.("info", "English language pack content retained.", {
            component: "study-language-en",
            operation: "uninstall_cleanup",
            deleteContent: false,
        });
        return;
    }
    const library = ctx.getCapability("study:library:provider");
    if (typeof library?.deleteContentPack !== "function") {
        log?.("error", "English language pack cleanup is unavailable.", {
            component: "study-language-en",
            operation: "delete_content_pack",
            packId: CONTENT_PACK.id,
        });
        throw new Error("study_library_cleanup_unavailable");
    }
    try {
        await library.deleteContentPack(
            path.join(ctx.moduleRoot, "data", "library"),
        );
    } catch (error) {
        log?.("error", "English language pack cleanup failed.", {
            component: "study-language-en",
            operation: "delete_content_pack",
            packId: CONTENT_PACK.id,
            errorName: error instanceof Error ? error.name : "Error",
        });
        throw error;
    }
    log?.("info", "English language pack content deleted.", {
        component: "study-language-en",
        operation: "delete_content_pack",
        packId: CONTENT_PACK.id,
    });
}

export async function bootstrapModule(ctx) {
    const library = ctx.capabilities.require("study:library:provider");
    if (
        library?.transformationModel !== "generated" ||
        ![
            "ingestContentPack",
            "registerLookupProvider",
            "deleteContentPack",
        ].every((method) => typeof library?.[method] === "function")
    )
        throw new Error("Invalid Study Library provider capability.");
    const log = ctx.log;
    const audio = ctx.capabilities.require("study:audio:provider");
    const configuration = await registerApi(ctx);

    const providerRemovers = [];
    const removeProviders = () => {
        const failures = [];
        for (const removeProvider of providerRemovers.splice(0).reverse()) {
            try {
                removeProvider();
            } catch (error) {
                failures.push(error);
                ctx.log?.("error", "Study provider cleanup failed.", {
                    component: "study-language-en",
                    operation: "remove_providers",
                    errorName: error instanceof Error ? error.name : "Error",
                });
            }
        }
        if (failures.length) throw failures[0];
    };
    let receipt;
    try {
        providerRemovers.push(
            audio.registerProvider(
                createAudioProvider({
                    root: path.join(
                        ctx.moduleRoot,
                        "data",
                        "library",
                        "assets",
                    ),
                    inventory: await readAudioInventory(
                        path.join(ctx.moduleRoot, "data", "audio"),
                    ),
                    revision: MODULE_MANIFEST.version,
                    configuration: () => configuration.value,
                    speech: () => {
                        const speech = ctx.getCapability(
                            "elevenlabs-tts:synthesis",
                        );
                        return speech?.configured === true ? speech : undefined;
                    },
                    log,
                }),
            ),
        );
        const options = {
            contentRoot: path.join(
                ctx.moduleRoot,
                "data",
                "library",
                "content",
            ),
            cacheRevision: MODULE_MANIFEST.version,
            log,
        };
        providerRemovers.push(
            library.registerLookupProvider(
                createStrokePatternProvider(options),
            ),
        );
        providerRemovers.push(
            library.registerLookupProvider(createDictionaryProvider(options)),
        );
        const reference = JSON.parse(
            readFileSync(
                new URL("./data/reference/manifest.json", import.meta.url),
                "utf8",
            ),
        );
        providerRemovers.push(
            library.registerLookupProvider(
                createReferenceProvider({
                    contentRoot: path.join(
                        ctx.moduleRoot,
                        "data",
                        "library",
                        "content",
                    ),
                    referenceRoot: path.join(
                        ctx.moduleRoot,
                        "data",
                        "reference",
                    ),
                    cacheRevision: MODULE_MANIFEST.version,
                    metadata: reference.metadata,
                    source: reference.source,
                    log,
                }),
            ),
        );
        receipt = await library.ingestContentPack(
            path.join(ctx.moduleRoot, "data", "library"),
        );
        ctx.contributePublicCapability("study:language:en", LANGUAGE);
        const gameTitles = loadGameTitles(ctx.moduleRoot);
        const gameContract = LANGUAGE.moduleId + ":gamePack";
        ctx.getCapability("system:contracts").define(gameContract, {
            version: 1,
            kind: "object",
            members: { games: "object" },
            description: "English practice games",
        });
        ctx.contributePublicCapability(
            gameContract,
            await readGamePack(
                options.contentRoot,
                typeof library.resolvePracticeForms === "function"
                    ? library.resolvePracticeForms.bind(library)
                    : undefined,
                gameTitles,
            ),
        );
        const removeGameSource = registerLibraryGameSource(
            ctx,
            library,
            gameTitles,
        );
        if (removeGameSource) providerRemovers.push(removeGameSource);
        ctx.flow.extend(
            "bootstrap-platform",
            "register-flows",
            { id: "study-language-en:bootstrap-registration" },
            () => LANGUAGE,
        );
    } catch (error) {
        try {
            removeProviders();
        } catch (cleanupError) {
            ctx.log?.("error", "Study activation cleanup failed.", {
                component: "study-language-en",
                operation: "bootstrap_cleanup",
                errorName:
                    cleanupError instanceof Error ? cleanupError.name : "Error",
            });
        }
        log?.("error", "English language pack activation failed.", {
            component: "study-language-en",
            operation: "bootstrap",
            fatal: true,
            errorName: error instanceof Error ? error.name : "Error",
        });
        throw error;
    }
    log?.("info", "English learning module enabled.", {
        component: "study-language-en",
        operation: "bootstrap",
        packId: receipt.packId,
        contentRevision: receipt.contentRevision,
        unchanged: receipt.unchanged,
    });
    return removeProviders;
}
