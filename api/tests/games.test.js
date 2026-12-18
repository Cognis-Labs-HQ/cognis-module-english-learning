import assert from "node:assert/strict";
import test from "node:test";
import { formPairs, readGamePack } from "../games/index.js";
import { readContentLayers } from "../reuse/content.js";
import schema from "../../data/library/schema.json" with { type: "json" };
import selection from "../../data/games.json" with { type: "json" };

test("the same selector follows changes to the visible base words and their published forms", () => {
    const source = { set: "verbs", rule: "past" };
    const forms = {
        learn: { removeSuffix: "learn", append: "learned" },
        run: { removeSuffix: "run", append: "ran" },
        count: { removeSuffix: "", append: "ed" },
    };
    const sets = [
        { id: "verbs", flag: "transform:verb", rules: [{ id: "past", forms }] },
    ];
    const words = ["learn", "run", "count"].map((label) => ({
        label,
        tags: ["transform:verb"],
    }));
    words[1].hidden = true;
    assert.deepEqual(formPairs(words, source, sets), [["learn", "learned"]]);
    forms.learn.append = "learnt";
    words[1].hidden = false;
    assert.deepEqual(formPairs(words, source, sets), [
        ["learn", "learnt"],
        ["run", "ran"],
    ]);
    words[0].tags = [];
    assert.deepEqual(formPairs(words, source, sets), [["run", "ran"]]);
});

test("every enabled base word contributes its exact library spelling to the selected grammar game", async () => {
    const root = "data/library/content";
    const { games } = await readGamePack(root);
    const layers = await readContentLayers(root, ["words"]);
    for (const game of games.filter((game) => game.modes.includes("tiles"))) {
        const { source } = selection.games.find(
            (entry) => entry.id === game.id,
        );
        const family = schema.transformSets.find(
            (set) => set.id === source.set,
        );
        const rule = family.rules.find((entry) => entry.id === source.rule);
        const words = layers
            .get("words")
            .filter((word) => !word.hidden && word.tags?.includes(family.flag));
        const answers = new Map(game.pairs);
        assert.equal(answers.size, words.length);
        for (const { label } of words) {
            assert.equal(answers.get(label), rule.forms[label].append);
            assert.ok(
                answers.get(label).length >= 2 &&
                    answers.get(label).length <=
                        (game.modes.includes("orbit") ? 16 : 32),
            );
        }
    }
});
