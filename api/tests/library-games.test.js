import assert from "node:assert/strict";
import test from "node:test";
import { buildLibraryGames } from "../games/library.js";
import { playablePairs } from "../games/pairs.js";
import { readContentLayers } from "../reuse/content.js";
import { registerLibraryGameSource } from "../games/source.js";
import { withConfiguration } from "./configuration-context.js";

function word(id, name, scope, reading, meaning) {
    return {
        id,
        label: name,
        layer: "words",
        scope,
        fields: { pronunciation: [reading] },
        references: [{ relation: "definitions", entryId: meaning }],
    };
}

function meaning(id, translations) {
    return {
        id,
        label: id,
        layer: "definitions",
        scope: "global",
        hidden: true,
        fields: { translations },
    };
}

function sentence(id, label, scope, verb, definition, rule = "past") {
    return {
        id,
        label,
        scope,
        layer: "sentences",
        references: [
            {
                relation: "words",
                entryId: verb,
                position: 1,
                transformation: {
                    setId: "english-verb",
                    path: [rule],
                },
            },
            { relation: "definitions", entryId: definition },
        ],
    };
}

function past(value) {
    return {
        setId: "english-verb",
        path: ["past"],
        value,
        state: "past",
    };
}

function practiceFixture() {
    return {
        entries: [
            word("jump", "jump", "global", "/dʒʌmp/", "jump-meaning"),
            word("go", "go", "global", "/ɡoʊ/", "go-meaning"),
            word("repair", "repair", "user", "/rɪˈpɛər/", "repair-meaning"),
            word("send", "send", "class", "/sɛnd/", "send-meaning"),
            word("hidden", "hidden", "global", "/hɪdən/", "hidden-meaning"),
            meaning("jump-meaning", {
                ja: "跳ぶ",
                de: "springen",
                id: "melompat",
            }),
            meaning("go-meaning", { ja: "行く", de: "gehen", id: "pergi" }),
            meaning("repair-meaning", {
                ja: "修理する",
                de: "reparieren",
                id: "memperbaiki",
            }),
            meaning("send-meaning", {
                ja: "送る",
                de: "senden",
                id: "mengirim",
            }),
            meaning("hidden-meaning", { ja: "隠す" }),
            sentence(
                "jump-context",
                "We jumped in the garden.",
                "global",
                "jump",
                "jump-context-meaning",
            ),
            sentence(
                "go-context",
                "He went to school.",
                "global",
                "go",
                "go-context-meaning",
            ),
            sentence(
                "repair-context",
                "She repaired my bicycle.",
                "user",
                "repair",
                "repair-context-meaning",
            ),
            sentence(
                "send-context",
                "We sent the parcel.",
                "class",
                "send",
                "send-context-meaning",
            ),
            sentence(
                "ambiguous",
                "He went out and went home.",
                "global",
                "go",
                "missing",
            ),
            sentence(
                "mismatch",
                "She is repairing my bicycle.",
                "global",
                "repair",
                "missing",
            ),
            sentence(
                "missing",
                "He delivered it.",
                "user",
                "unknown",
                "missing",
            ),
            meaning("jump-context-meaning", { ja: "私たちは庭で跳んだ。" }),
            meaning("go-context-meaning", { ja: "彼は学校に行った。" }),
            meaning("repair-context-meaning", {
                ja: "彼女は私の自転車を修理した。",
            }),
            meaning("send-context-meaning", { ja: "私たちは小包を送った。" }),
        ],
        transformations: {
            jump: [past("jumped")],
            go: [past("went")],
            repair: [past("repaired")],
            send: [past("sent")],
            hidden: [past("hid")],
        },
    };
}

function gameMap(pack) {
    return new Map(pack.games.map((game) => [game.id, game]));
}

test("dynamic form, pronunciation, meaning and contextual tasks use canonical accessible entries", () => {
    const fixture = practiceFixture();
    fixture.entries.find((entry) => entry.id === "hidden").hidden = true;
    const games = gameMap(buildLibraryGames(fixture));

    assert.deepEqual(games.get("library-past").pairs, [
        ["repair", "repaired"],
        ["send", "sent"],
        ["jump", "jumped"],
        ["go", "went"],
    ]);
    assert.deepEqual(games.get("library-past-mine").pairs, [
        ["repair", "repaired"],
        ["send", "sent"],
    ]);
    assert.deepEqual(games.get("library-past-context-mine").pairs, [
        ["She ___ my bicycle. (repair)", "repaired"],
        ["We ___ the parcel. (send)", "sent"],
    ]);
    assert.equal(
        new Map(games.get("library-past-context").pairs).get(
            "He ___ to school. (go)",
        ),
        "went",
    );
    assert.equal(games.get("library-past-context").pairs.length, 4);
    assert.deepEqual(games.get("library-vocabulary-ja-mine").pairs, [
        ["修理する", "repair"],
        ["送る", "send"],
    ]);
    assert.deepEqual(games.get("library-sentences-ja-mine").pairs, [
        ["She repaired my bicycle.", "彼女は私の自転車を修理した。"],
        ["We sent the parcel.", "私たちは小包を送った。"],
    ]);
    assert.deepEqual(games.get("library-sequence-ja-mine").pairs, [
        ["彼女は私の自転車を修理した。", "She repaired my bicycle."],
        ["私たちは小包を送った。", "We sent the parcel."],
    ]);
    assert.deepEqual(games.get("library-sequence-ja-mine").modes, [
        "sequence",
        "recall",
    ]);
    assert.deepEqual(games.get("library-ipa-mine").pairs, [
        ["/rɪˈpɛər/", "repair"],
        ["/sɛnd/", "send"],
    ]);
    assert.equal(games.has("library-english-definitions"), false);
    assert.equal(games.has("library-third-person"), false);

    for (const game of games.values()) {
        assert.ok(game.id.startsWith("library-"));
        assert.deepEqual(Object.keys(game.title).sort(), [
            "de",
            "en",
            "id",
            "ja",
        ]);
        assert.equal(Object.hasOwn(game, "source"), false);
        assert.equal(Object.hasOwn(game, "focusTitle"), false);
        assert.equal(
            new Set(game.pairs.map(([prompt]) => prompt)).size,
            game.pairs.length,
        );
        assert.equal(
            new Set(game.pairs.map(([, answer]) => answer)).size,
            game.pairs.length,
        );
        assert.ok(
            game.pairs.every(
                (pair) =>
                    pair.length === 2 &&
                    pair.every((value) => value.length <= 200),
            ),
        );
    }
});

test("ambiguous prompts and unusable pairs are skipped instead of inventing answers", () => {
    assert.deepEqual(
        playablePairs([
            ["same", "conflict"],
            ["same", "different"],
            ["repeat", "right"],
            [" repeat ", "right"],
            ["substitute context", "right"],
            ["", "blank"],
            ["too long", "a".repeat(201)],
            ["unchanged", "unchanged"],
            ["separate", "another"],
        ]),
        [
            ["repeat", "right"],
            ["unchanged", "unchanged"],
            ["separate", "another"],
        ],
    );
    const fixture = practiceFixture();
    fixture.entries = fixture.entries.filter(
        (entry) => entry.id !== "send-meaning",
    );
    const games = gameMap(buildLibraryGames(fixture));
    assert.equal(games.has("library-vocabulary-ja-mine"), false);
    assert.equal(games.has("library-past-mine"), true);
    assert.deepEqual(buildLibraryGames({ entries: [], transformations: {} }), {
        games: [],
    });
});

test("mixed grammar and bilingual vocabulary completion use authored context rather than invented sentences", () => {
    const fixture = practiceFixture();
    fixture.entries.push(
        word("parcel", "parcel", "global", "/ˈpɑːrsəl/", "parcel-meaning"),
        meaning("parcel-meaning", { ja: "小包" }),
        sentence(
            "third-context",
            "She jumps high.",
            "global",
            "jump",
            "third-meaning",
            "third-person",
        ),
        meaning("third-meaning", { ja: "彼女は高く跳ぶ。" }),
        sentence(
            "repeat-context",
            "The parcel is a parcel.",
            "global",
            "parcel",
            "repeat-meaning",
        ),
        meaning("repeat-meaning", { ja: "それは小包です。" }),
    );
    fixture.transformations.jump.push({
        setId: "english-verb",
        path: ["third-person"],
        value: "jumps",
    });
    fixture.entries
        .find((entry) => entry.id === "send-context")
        .references.push({
            relation: "words",
            entryId: "parcel",
            position: 3,
        });
    fixture.entries.find(
        (entry) => entry.id === "repeat-context",
    ).references[0] = {
        relation: "words",
        entryId: "parcel",
        position: 1,
    };
    const games = gameMap(buildLibraryGames(fixture));
    const mixed = new Map(games.get("library-mixed-context").pairs);
    assert.equal(mixed.get("She ___ high. (jump)"), "jumps");
    assert.equal(mixed.get("We ___ the parcel. (send)"), "sent");
    assert.equal(mixed.has("He ___ out and went home. (go)"), false);
    const contextual = new Map(
        games.get("library-context-vocabulary-ja-mine").pairs,
    );
    assert.equal(
        contextual.get("We ___ the parcel. (送る) — 私たちは小包を送った。"),
        "sent",
    );
    assert.equal(
        contextual.get("We sent the ___. (小包) — 私たちは小包を送った。"),
        "parcel",
    );
    assert.equal(
        contextual.get(
            "She ___ my bicycle. (修理する) — 彼女は私の自転車を修理した。",
        ),
        "repaired",
    );
    const combined = games.get("library-context-vocabulary-ja").pairs;
    assert.equal(
        combined.some(([prompt]) => prompt.includes("The parcel is")),
        false,
    );
    assert.equal(
        combined.some(([prompt]) => prompt.includes("repairing")),
        false,
    );
    assert.equal(games.has("library-context-vocabulary-de"), false);
});

test("valid canonical forms that keep the base spelling remain learnable", () => {
    const fixture = practiceFixture();
    fixture.entries.push(word("cut", "cut", "global", "/kʌt/", "missing"));
    fixture.transformations.cut = [past("cut")];
    assert.equal(
        new Map(
            gameMap(buildLibraryGames(fixture)).get("library-past").pairs,
        ).get("cut"),
        "cut",
    );
});

test("sentence order excludes invalid lengths while preserving authored punctuation and spaces", () => {
    const fixture = practiceFixture();
    fixture.entries.push(
        sentence("single-word", "Hello!", "global", "jump", "single-meaning"),
        meaning("single-meaning", { ja: "こんにちは！" }),
        sentence(
            "long-sentence",
            Array(25).fill("word").join(" "),
            "global",
            "jump",
            "long-meaning",
        ),
        meaning("long-meaning", { ja: "長すぎる文" }),
    );
    const games = gameMap(buildLibraryGames(fixture));
    const sequence = new Map(games.get("library-sequence-ja").pairs);
    assert.equal(
        sequence.get("私たちは庭で跳んだ。"),
        "We jumped in the garden.",
    );
    assert.equal(sequence.has("こんにちは！"), false);
    assert.equal(sequence.has("長すぎる文"), false);
    assert.equal(games.get("library-sentences-ja").pairs.length, 6);
});

test("dynamic provider next read follows edits and newly inaccessible content without caching", async () => {
    const fixture = practiceFixture();
    const contracts = new Map();
    const capabilities = new Map();
    const learner = { accountId: "learner", role: "user" };
    const other = { accountId: "other", role: "user" };

    const ctx = withConfiguration({
        contracts: {
            define: (id, definition) => contracts.set(id, definition),
        },
        contributePublicCapability: (id, capability) =>
            capabilities.set(id, capability),
    });
    registerLibraryGameSource(ctx, {});
    assert.equal(capabilities.size, 0);

    let learnerHasClass = true;
    let calls = 0;
    const library = {
        async readPracticeContent(actor, schema) {
            assert.equal(schema, "english");
            calls++;
            const accessible = fixture.entries.filter(
                (entry) =>
                    entry.scope === "global" ||
                    (actor.accountId === learner.accountId &&
                        (entry.scope === "user" ||
                            (entry.scope === "class" && learnerHasClass))),
            );
            return {
                entries: structuredClone(accessible),
                transformations: Object.fromEntries(
                    Object.entries(fixture.transformations).filter(([id]) =>
                        accessible.some((entry) => entry.id === id),
                    ),
                ),
            };
        },
    };
    const remove = registerLibraryGameSource(ctx, library);
    const name = "study-language-en:gameSource";
    assert.deepEqual(contracts.get(name).members, { read: "function" });
    const source = capabilities.get(name);
    assert.equal(capabilities.has("study-language-en:gamePack"), false);
    assert.equal(
        gameMap(await source.read(learner)).has("library-past-mine"),
        true,
    );
    assert.equal(
        gameMap(await source.read(other)).has("library-past-mine"),
        false,
    );
    fixture.transformations.repair[0].value = "reassembled";
    learnerHasClass = false;
    const next = gameMap(await source.read(learner));
    assert.equal(next.has("library-past-mine"), false);
    assert.equal(
        new Map(next.get("library-past").pairs).get("repair"),
        "reassembled",
    );
    assert.equal(new Map(next.get("library-past").pairs).has("send"), false);
    assert.equal(next.has("library-context-vocabulary-ja-mine"), false);
    const context = next.get("library-context-vocabulary-ja").pairs;
    assert.equal(
        context.some(([prompt]) => prompt.includes("parcel")),
        false,
    );
    assert.equal(
        context.some(([prompt]) => prompt.includes("bicycle")),
        false,
    );
    assert.equal(
        next
            .get("library-past-context")
            .pairs.some(([prompt]) => prompt.includes("bicycle")),
        false,
    );
    assert.equal(calls, 3);
    remove();
    await assert.rejects(
        source.read(learner),
        /study_language_games_unavailable/,
    );
    assert.equal(calls, 3);
});

test("large libraries retain all eligible personal, classroom and global pairs", () => {
    const fixture = practiceFixture();
    fixture.entries.find((entry) => entry.id === "send").scopeId = "class-a";
    fixture.entries.push({
        ...word("deliver", "deliver", "class", "/dɪˈlɪvər/", "missing"),
        scopeId: "class-b",
    });
    fixture.transformations.deliver = [past("delivered")];
    for (let index = 0; index < 1010; index++) {
        const id = "synthetic-" + index;
        fixture.entries.push(word(id, id, "user", "/x/", "jump-meaning"));
        fixture.transformations[id] = [past("completed-" + index)];
    }
    const games = gameMap(buildLibraryGames(fixture));
    const combined = games.get("library-past").pairs;
    const focused = games.get("library-past-mine").pairs;
    assert.equal(combined.length, 1016);
    assert.equal(focused.length, 1013);
    assert.equal(new Map(combined).get("jump"), "jumped");
    assert.equal(new Map(combined).get("go"), "went");
    for (const pairs of [combined, focused]) {
        assert.equal(new Map(pairs).get("synthetic-1009"), "completed-1009");
        assert.deepEqual(pairs.slice(0, 3), [
            ["repair", "repaired"],
            ["send", "sent"],
            ["deliver", "delivered"],
        ]);
        assert.equal(
            new Set(pairs.map(([prompt]) => prompt)).size,
            pairs.length,
        );
    }
});

test("an in-flight provider read rejects if the language module unloads", async () => {
    let source;
    const ctx = withConfiguration({
        contributePublicCapability: (name, capability) => {
            source = capability;
        },
    });
    const content = Promise.withResolvers();
    const started = Promise.withResolvers();
    const remove = registerLibraryGameSource(ctx, {
        async readPracticeContent() {
            started.resolve();
            return content.promise;
        },
    });
    const pending = source.read({ accountId: "learner", role: "user" });
    await started.promise;
    remove();
    content.resolve(practiceFixture());
    await assert.rejects(pending, /study_language_games_unavailable/);
});

test("bundled library provides substantial sentence, vocabulary and pronunciation practice", async () => {
    const layers = await readContentLayers("data/library/content", [
        "words",
        "sentences",
        "definitions",
    ]);
    const entries = [...layers].flatMap(([layer, entries]) =>
        entries.map((entry) => ({ ...entry, layer, scope: "global" })),
    );
    const games = gameMap(buildLibraryGames({ entries, transformations: {} }));
    for (const locale of ["de", "id", "ja"]) {
        assert.ok(games.get("library-vocabulary-" + locale).pairs.length > 200);
        assert.ok(games.get("library-sentences-" + locale).pairs.length > 200);
        assert.ok(games.get("library-sequence-" + locale).pairs.length > 200);
        assert.ok(
            games.get("library-context-vocabulary-" + locale).pairs.length >
                100,
        );
    }
    assert.ok(games.get("library-ipa").pairs.length > 200);
    assert.ok([...games.keys()].every((key) => !key.endsWith("-mine")));
});
