import assert from "node:assert/strict";
import test from "node:test";
import { gameTitleResolver, loadGameTitles } from "../games/titles.js";
import publicSelection from "../../data/games.json" with { type: "json" };
import librarySelection from "../../data/library-games.json" with { type: "json" };

const exampleKey = "module.study.language.en.games.example.title";
const resource = (value) =>
    `<resources><string name="${exampleKey}">${value}</string></resources>`;

test("public and Library title selectors resolve all four module XML catalogs", () => {
    const title = loadGameTitles();
    for (const game of [...publicSelection.games, ...librarySelection.games]) {
        assert.equal(Object.hasOwn(game, "title"), false);
        assert.equal(Object.hasOwn(game, "focusTitle"), false);
        for (const key of [game.titleKey, game.focusTitleKey].filter(Boolean)) {
            assert.match(
                key,
                /^module\.study\.language\.en\.games(?:\.[a-z0-9]+)+$/,
            );
            assert.deepEqual(Object.keys(title(key)).sort(), [
                "de",
                "en",
                "id",
                "ja",
            ]);
            assert.ok(Object.values(title(key)).every((value) => value.trim()));
        }
    }
    assert.equal(
        title("module.study.language.en.games.library.past.focus.title").en,
        "Personal And Class: Simple Past",
    );
    assert.equal(
        title("module.study.language.en.games.library.sequence.ja.title").ja,
        "英文を組み立てる（日本語のヒント）",
    );
});

test("title fallback is English only and decoding interprets entities once", () => {
    const resolve = gameTitleResolver({
        en: resource(
            "Fish &amp; Chips &amp;lt; &#65;&#x42; &quot;C&quot; &apos;D&apos; &gt;",
        ),
        de: resource("   "),
        ja: resource("日本語"),
    });
    const expected = "Fish & Chips &lt; AB \"C\" 'D' >";
    assert.deepEqual(resolve(exampleKey), {
        en: expected,
        de: expected,
        id: expected,
        ja: "日本語",
    });
    assert.throws(
        () => gameTitleResolver({ ja: resource("日本語") })(exampleKey),
        { message: "missing_translation:" + exampleKey },
    );
    assert.throws(
        () =>
            gameTitleResolver({ en: resource(" "), ja: resource("日本語") })(
                exampleKey,
            ),
        { message: "missing_translation:" + exampleKey },
    );
    assert.throws(
        () => gameTitleResolver({ en: resource("&#x110000;") }),
        /invalid_game_title_entity/,
    );
    assert.throws(
        () => gameTitleResolver({ en: resource("Unescaped & entity") }),
        /invalid_game_title_entity/,
    );
});
