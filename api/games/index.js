import { readContentLayers } from "../reuse/content.js";
import {
    playablePairs,
    transformedFormCandidates,
    validModes,
} from "./pairs.js";
import { loadGameTitles } from "./titles.js";
import selection from "../../data/games.json" with { type: "json" };

export function formPairs(words, source, transformations) {
    return playablePairs(
        transformedFormCandidates(
            words,
            { set: source.set, rules: [source.rule] },
            transformations,
        ),
    );
}

export async function readGamePack(
    contentRoot,
    resolvePracticeForms,
    resolveTitle = loadGameTitles(),
) {
    const words =
        typeof resolvePracticeForms === "function"
            ? (await readContentLayers(contentRoot, ["words"])).get("words")
            : [];
    const transformations = words.length
        ? resolvePracticeForms("english", words)
        : {};
    const games = [];
    for (const { source, titleKey, ...game } of selection.games) {
        const title = resolveTitle(titleKey);
        if (!source) {
            games.push({ ...game, title });
            continue;
        }
        const pairs = formPairs(words, source, transformations);
        if (pairs.length < 2) continue;
        const modes = validModes(game.modes, pairs);
        if (modes.length) games.push({ ...game, title, modes, pairs });
    }
    return { games };
}
