import assert from "node:assert/strict";
import test from "node:test";
import { formPairs, readGamePack } from "../games/index.js";
import { publicPracticeForms } from "./game-context.js";

test("public grammar pairs use only authoritative resolved paths, including suffix-generated forms", () => {
    const words = ["learn", "run", "count"].map((label) => ({
        id: label,
        label,
    }));
    const past = (value) => ({
        setId: "verbs",
        path: ["past"],
        value,
    });
    const transformations = {
        learn: [
            past("learned"),
            { setId: "verbs", path: ["past", "other"], value: "unrelated" },
            { setId: "other", path: ["past"], value: "unrelated" },
        ],
        run: [past("ran")],
        count: [past("counted")],
    };
    const selector = { set: "verbs", rule: "past" };
    words[1].hidden = true;
    assert.deepEqual(formPairs(words, selector, transformations), [
        ["learn", "learned"],
        ["count", "counted"],
    ]);

    transformations.learn[0] = past("learnt");
    words[1].hidden = false;
    assert.deepEqual(formPairs(words, selector, transformations), [
        ["learn", "learnt"],
        ["run", "ran"],
        ["count", "counted"],
    ]);

    delete transformations.learn;
    assert.deepEqual(formPairs(words, selector, transformations), [
        ["run", "ran"],
        ["count", "counted"],
    ]);
});

test("the public game pack sends bundled words to the injected host resolver once", async () => {
    let calls = 0;
    const { games } = await readGamePack(
        "data/library/content",
        (schemaId, records) => {
            calls++;
            return publicPracticeForms(schemaId, records);
        },
    );
    assert.equal(calls, 1);
    const byId = new Map(games.map((game) => [game.id, new Map(game.pairs)]));
    assert.equal(byId.size, 8);
    assert.equal(byId.get("past-tense").get("go"), "went");
    assert.equal(byId.get("third-person-forms").get("jump"), "jumps");
    assert.equal(byId.get("ing-forms").get("go"), "going");
    assert.equal(byId.get("past-participle-forms").get("go"), "gone");
    assert.equal(byId.get("plural-puzzle").get("child"), "children");
    assert.equal(byId.get("comparative-forms").get("good"), "better");
    assert.equal(byId.get("superlative-forms").get("small"), "smallest");
    assert.ok(games.every((game) => !Object.hasOwn(game, "titleKey")));
});

test("an older host without the exclusive resolver exposes only playable standalone riddles", async () => {
    const { games } = await readGamePack("unused");
    assert.deepEqual(
        games.map(({ id }) => id),
        ["harbor-riddles"],
    );
    assert.deepEqual(games[0].modes, ["mystery"]);
    assert.equal(games[0].title.en, "Harbor Riddles");
});
