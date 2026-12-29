const words = new Intl.Segmenter(undefined, { granularity: "word" });
const graphemes = new Intl.Segmenter();

export function visibleEntry(entry, layer) {
    return entry && entry.layer === layer && !entry.hidden;
}

export function matchesDirectTransformation(transformation, selector) {
    return (
        transformation?.setId === selector.set &&
        Array.isArray(transformation.path) &&
        transformation.path.length === 1 &&
        selector.rules.includes(transformation.path[0])
    );
}

export function transformedFormCandidates(entries, selector, transformations) {
    const pairs = [];
    for (const entry of entries) {
        if (!entry || entry.hidden) continue;
        for (const transformation of transformations[entry.id] ?? []) {
            if (matchesDirectTransformation(transformation, selector))
                pairs.push([entry.label, transformation.value]);
        }
    }
    return pairs;
}

export function label(value) {
    if (typeof value !== "string") return null;
    const normalized = value.trim().normalize();
    return normalized && normalized.length <= 200 ? normalized : null;
}

// A prompt with competing answers cannot be graded as an exact-answer game.
// Several distinct prompts may legitimately have the same answer; keep the first
// eligible context, preferring the source order supplied by the caller.
export function playablePairs(candidates) {
    const answersByPrompt = new Map();
    for (const [rawPrompt, rawAnswer] of candidates) {
        const prompt = label(rawPrompt);
        const answer = label(rawAnswer);
        if (!prompt || !answer) continue;
        if (!answersByPrompt.has(prompt))
            answersByPrompt.set(prompt, new Set());
        answersByPrompt.get(prompt).add(answer);
    }

    const pairs = [];
    const usedAnswers = new Set();
    for (const [prompt, answers] of answersByPrompt) {
        if (answers.size !== 1) continue;
        const [answer] = answers;
        if (usedAnswers.has(answer)) continue;
        usedAnswers.add(answer);
        pairs.push([prompt, answer]);
        // Games' transport accepts at most 1000 pairs.
        if (pairs.length === 1000) break;
    }
    return pairs;
}

export function sequencePlayable(answer) {
    const text = label(answer);
    if (!text) return false;
    const count = Array.from(words.segment(text)).filter(
        (segment) => segment.isWordLike,
    ).length;
    return count >= 2 && count <= 24;
}

export function validModes(modes, pairs) {
    return modes.filter((mode) => {
        if (mode === "sequence")
            return pairs.every(([, answer]) => sequencePlayable(answer));
        if (mode === "orbit")
            return pairs.every(([, answer]) => answer.length <= 16);
        if (mode === "tiles")
            return pairs.every(([, answer]) => {
                const length = Array.from(graphemes.segment(answer)).length;
                return length >= 2 && answer.length <= 32;
            });
        return true;
    });
}
