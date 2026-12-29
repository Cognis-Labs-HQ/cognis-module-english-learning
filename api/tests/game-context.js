import assert from "node:assert/strict";

const verb = (values) =>
    Object.entries(values).map(([rule, value]) => ({
        setId: "english-verb",
        path: [rule],
        value,
    }));
const adjective = (values) =>
    Object.entries(values).map(([rule, value]) => ({
        setId: "english-adjective",
        path: [rule],
        value,
    }));

const forms = {
    go: verb({
        past: "went",
        "third-person": "goes",
        "present-participle": "going",
        "past-participle": "gone",
    }),
    jump: verb({
        past: "jumped",
        "third-person": "jumps",
        "present-participle": "jumping",
        "past-participle": "jumped",
    }),
    child: [{ setId: "english-noun", path: ["plural"], value: "children" }],
    book: [{ setId: "english-noun", path: ["plural"], value: "books" }],
    small: adjective({ comparative: "smaller", superlative: "smallest" }),
    good: adjective({ comparative: "better", superlative: "best" }),
};

export function publicPracticeForms(schemaId, records) {
    assert.equal(schemaId, "english");
    assert.ok(records.every(({ id }) => id.startsWith("en:word:")));
    return Object.fromEntries(
        records
            .filter(({ label }) => Object.hasOwn(forms, label))
            .map(({ label, id }) => [id, structuredClone(forms[label])]),
    );
}
