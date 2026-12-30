import { loadGameTitles } from "./titles.js";
import selection from "../../data/library-games.json" with { type: "json" };
import {
    label,
    matchesDirectTransformation,
    playablePairs,
    transformedFormCandidates,
    sequencePlayable,
    validModes,
    visibleEntry,
} from "./pairs.js";

function references(entry, relation) {
    return [
        ...(entry.references ?? []),
        ...Object.values(entry.referenceGroups ?? {}).flat(2),
    ].filter((reference) => reference.relation === relation);
}

function definition(entry, byId, locale) {
    const definitions = references(entry, "definitions")
        .map((reference) => byId.get(reference.entryId))
        .filter((target) => target?.layer === "definitions")
        .map((target) => label(target.fields?.translations?.[locale]))
        .filter(Boolean);
    // Preserve the first explicitly authored sense. Missing translations must
    // not be treated as English answers for a different language.
    return definitions[0];
}

function generated(entry, reference, transformations) {
    return (transformations[entry.id] ?? []).find(
        (node) =>
            node.setId === reference.setId &&
            node.path.length === reference.path.length &&
            node.path.every(
                (rule, position) => rule === reference.path[position],
            ),
    );
}

function cloze(sentence, value, base) {
    const target = label(value);
    const text = label(sentence);
    const hint = label(base);
    if (!target || !text || !hint) return null;
    const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const expression = new RegExp(
        `(?<![\\p{L}\\p{M}\\p{N}'’])${escaped}(?![\\p{L}\\p{M}\\p{N}'’])`,
        "gui",
    );
    const matches = [...text.matchAll(expression)];
    // Repeated spellings and stale references are not safe blank positions.
    if (matches.length !== 1 || text.includes("___")) return null;
    const match = matches[0];
    const prompt = `${text.slice(0, match.index)}___${text.slice(match.index + match[0].length)} (${hint})`;
    return [prompt, match[0]];
}

function contextPairs(entries, byId, selector, transformations) {
    const pairs = [];
    for (const sentence of entries) {
        if (!visibleEntry(sentence, "sentences")) continue;
        for (const reference of references(sentence, "words")) {
            const transformation = reference.transformation;
            if (
                !transformation ||
                (!selector.mixed &&
                    !matchesDirectTransformation(transformation, selector))
            )
                continue;
            const entry = byId.get(reference.entryId);
            if (!visibleEntry(entry, "words")) continue;
            const form = generated(entry, transformation, transformations);
            if (!form) continue;
            const pair = cloze(sentence.label, form.value, entry.label);
            if (pair) pairs.push(pair);
        }
    }
    return pairs;
}

function contextualVocabularyPairs(entries, byId, selector, transformations) {
    const pairs = [];
    for (const sentence of entries) {
        if (!visibleEntry(sentence, "sentences")) continue;
        const translation = definition(sentence, byId, selector.locale);
        if (!translation) continue;
        for (const reference of references(sentence, "words")) {
            const entry = byId.get(reference.entryId);
            if (!visibleEntry(entry, "words")) continue;
            const meaning = definition(entry, byId, selector.locale);
            if (!meaning) continue;
            const form = reference.transformation
                ? generated(entry, reference.transformation, transformations)
                      ?.value
                : entry.label;
            if (!form || label(meaning) === label(form)) continue;
            const pair = cloze(sentence.label, form, meaning);
            if (pair) pairs.push([`${pair[0]} — ${translation}`, pair[1]]);
        }
    }
    return pairs;
}

function meaningPairs(entries, byId, selector) {
    const pairs = [];
    for (const entry of entries) {
        if (!visibleEntry(entry, selector.layer)) continue;
        if (selector.sequence && !sequencePlayable(entry.label)) continue;
        const meaning = definition(entry, byId, selector.locale);
        if (meaning && meaning !== label(entry.label))
            pairs.push(
                selector.reverse
                    ? [meaning, entry.label]
                    : [entry.label, meaning],
            );
    }
    return pairs;
}

function pronunciationPairs(entries) {
    const pairs = [];
    for (const entry of entries) {
        if (!visibleEntry(entry, "words")) continue;
        const readings = entry.fields?.pronunciation;
        if (!Array.isArray(readings) || readings.length !== 1) continue;
        const reading = label(readings[0]);
        if (reading && /^\/.+\/$/u.test(reading))
            pairs.push([reading, entry.label]);
    }
    return pairs;
}

function candidates(entries, byId, selector, transformations) {
    if (selector.type === "form")
        return transformedFormCandidates(
            entries.filter((entry) => visibleEntry(entry, "words")),
            selector,
            transformations,
        );
    if (selector.type === "context")
        return contextPairs(entries, byId, selector, transformations);
    if (selector.type === "contextualVocabulary")
        return contextualVocabularyPairs(
            entries,
            byId,
            selector,
            transformations,
        );
    if (selector.type === "meaning")
        return meaningPairs(entries, byId, selector);
    if (selector.type === "pronunciation") return pronunciationPairs(entries);
    throw new Error("unknown_library_game_source");
}

function focusedLocations(entries) {
    const locations = new Map();
    for (const entry of entries) {
        if (entry.scope !== "user" && entry.scope !== "class") continue;
        const key = JSON.stringify([entry.scope, entry.scopeId]);
        if (!locations.has(key)) locations.set(key, []);
        locations.get(key).push(entry);
    }
    return [...locations.values()];
}

// Alternate readable locations when choosing one representative context per
// answer so a large personal corpus does not always take precedence.
function* interleave(collections) {
    let pending = collections.map((collection) =>
        collection[Symbol.iterator](),
    );
    while (pending.length) {
        const next = [];
        for (const iterator of pending) {
            const item = iterator.next();
            if (item.done) continue;
            yield item.value;
            next.push(iterator);
        }
        pending = next;
    }
}

export function buildLibraryGames(
    { entries, transformations },
    resolveTitle = loadGameTitles(),
) {
    const byId = new Map(entries.map((entry) => [entry.id, entry]));
    const locations = focusedLocations(entries);
    const globalEntries = entries.filter((entry) => entry.scope === "global");
    const games = [];
    for (const {
        source,
        titleKey,
        focusTitleKey,
        ...game
    } of selection.games) {
        const focused = [
            ...interleave(
                locations.map((records) =>
                    candidates(records, byId, source, transformations),
                ),
            ),
        ];
        const combined = [
            ...focused,
            ...candidates(globalEntries, byId, source, transformations),
        ];
        for (const [possiblePairs, key, id] of [
            [combined, titleKey, game.id],
            ...(focusTitleKey
                ? [[focused, focusTitleKey, game.id + "-mine"]]
                : []),
        ]) {
            const pairs = playablePairs(possiblePairs);
            if (pairs.length < 2) continue;
            const modes = validModes(game.modes, pairs);
            if (modes.length)
                games.push({
                    ...game,
                    id,
                    title: resolveTitle(key),
                    modes,
                    pairs,
                });
        }
    }
    return { games };
}
