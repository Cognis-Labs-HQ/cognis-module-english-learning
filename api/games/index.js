import { readContentLayers } from "../reuse/content.js";
import selection from "../../data/games.json" with { type: "json" };
import schema from "../../data/library/schema.json" with { type: "json" };

export function formPairs(words, source, transformSets) {
    const family = transformSets.find((set) => set.id === source.set);
    const rule = family?.rules.find((entry) => entry.id === source.rule);
    if (!rule?.forms) throw new Error("unknown_game_transform");

    const pairs = [];
    const prompts = new Set();
    const answers = new Set();
    for (const word of words) {
        if (word.hidden || !word.tags?.includes(family.flag)) continue;
        // Only whole-word overrides already publish an exact spelling.
        // Suffix rules and chained transformations belong to the host resolver.
        const form = rule.forms[word.label];
        if (form?.removeSuffix !== word.label || !form.append) continue;
        if (prompts.has(word.label) || answers.has(form.append)) continue;
        prompts.add(word.label);
        answers.add(form.append);
        pairs.push([word.label, form.append]);
    }
    return pairs;
}

export async function readGamePack(contentRoot) {
    const layers = await readContentLayers(contentRoot, ["words"]);
    const words = layers.get("words");
    const games = selection.games.map(({ source, ...game }) => {
        if (!source) return game;
        const pairs = formPairs(words, source, schema.transformSets);
        return { ...game, pairs };
    });
    return { games };
}
