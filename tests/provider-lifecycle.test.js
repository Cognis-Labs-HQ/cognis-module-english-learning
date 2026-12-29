import assert from "node:assert/strict";
import test from "node:test";
import { bootstrapModule } from "../bootstrap.js";
import { withConfiguration } from "../api/tests/configuration-context.js";
import { publicPracticeForms } from "../api/tests/game-context.js";

test("enable-disable-enable releases every live language contribution while retaining imported data", async () => {
    let ingestions = 0;
    const library = new Map();
    const audio = new Map();
    const capability = new Map();
    const contracts = new Map();
    const routes = new Map();
    const staticRoots = new Map();
    const uiProviders = new Map();
    for (let cycle = 0; cycle < 2; cycle++) {
        const scopedDisposers = [];
        const register = (map, key, value) => {
            map.set(key, value);
            const dispose = () => map.delete(key);
            scopedDisposers.push(dispose);
            return dispose;
        };
        const base = {
            contracts: {
                define(id, definition) {
                    assert.equal(contracts.has(id), false);
                    register(contracts, id, definition);
                },
            },
            moduleRoot: process.cwd(),
            capabilities: {
                require(id) {
                    if (id === "study:audio:provider")
                        return {
                            registerProvider(provider) {
                                return register(audio, provider.id, provider);
                            },
                        };
                    return {
                        async ingestContentPack() {
                            ingestions++;
                            return { packId: "retained" };
                        },
                        async deleteContentPack() {
                            assert.fail("Disable must retain content");
                        },
                        ...(cycle === 1
                            ? {
                                  resolvePracticeForms: publicPracticeForms,
                                  async readPracticeContent(actor, schema) {
                                      assert.deepEqual(actor, {
                                          accountId: "learner",
                                          role: "user",
                                      });
                                      assert.equal(schema, "english");
                                      return {
                                          entries: [
                                              {
                                                  id: "jump",
                                                  label: "jump",
                                                  scope: "user",
                                                  layer: "words",
                                              },
                                              {
                                                  id: "recolour",
                                                  label: "recolour",
                                                  scope: "class",
                                                  layer: "words",
                                              },
                                          ],
                                          transformations: {
                                              jump: [
                                                  {
                                                      setId: "english-verb",
                                                      path: ["past"],
                                                      value: "jumped",
                                                  },
                                              ],
                                              recolour: [
                                                  {
                                                      setId: "english-verb",
                                                      path: ["past"],
                                                      value: "recoloured",
                                                  },
                                              ],
                                          },
                                      };
                                  },
                              }
                            : {}),
                        transformationModel: "generated",
                        registerLookupProvider(provider) {
                            return register(library, provider.id, provider);
                        },
                    };
                },
            },
            registerCapabilityProvider(definition) {
                return register(uiProviders, definition.scriptUrl, definition);
            },
            registerStaticDirectory(prefix, root) {
                return register(staticRoots, prefix, root);
            },
            contributePublicCapability(id, value) {
                return register(capability, id, value);
            },
            flow: { extend() {} },
            log() {},
        };
        for (const method of ["Get", "Put", "Delete"])
            base[`registerApi${method}`] = (path, handler, options) => {
                assert.deepEqual(options, { access: { minRole: "admin" } });
                return register(routes, method + path, handler);
            };
        const dispose = await bootstrapModule(withConfiguration(base));
        assert.equal(capability.has("study:language:en"), true);
        const gameContract = "study-language-en:gamePack";
        const definition = contracts.get(gameContract);
        assert.equal(definition.version, 1);
        assert.equal(definition.kind, "object");
        assert.deepEqual(definition.members, { games: "object" });
        const { games } = capability.get(gameContract);
        assert.deepEqual(
            games.map((game) => game.id),
            cycle === 0
                ? ["harbor-riddles"]
                : [
                      "past-tense",
                      "plural-puzzle",
                      "third-person-forms",
                      "ing-forms",
                      "past-participle-forms",
                      "comparative-forms",
                      "superlative-forms",
                      "harbor-riddles",
                  ],
        );
        if (cycle === 1) {
            assert.equal(new Map(games[0].pairs).get("go"), "went");
            assert.equal(new Map(games[1].pairs).get("child"), "children");
        }
        assert.deepEqual(games.at(-1).modes, ["mystery"]);
        const sourceName = "study-language-en:gameSource";
        assert.equal(capability.has(sourceName), cycle === 1);
        if (cycle === 1) {
            assert.deepEqual(contracts.get(sourceName).members, {
                read: "function",
            });
            const { games } = await capability.get(sourceName).read({
                accountId: "learner",
                role: "user",
            });
            assert.deepEqual(
                games.find((game) => game.id === "library-past-mine").pairs,
                [
                    ["jump", "jumped"],
                    ["recolour", "recoloured"],
                ],
            );
            assert.equal(
                new Map(capability.get(gameContract).games[0].pairs).has(
                    "recolour",
                ),
                false,
            );
        }
        for (const game of games) {
            assert.ok(game.modes.length);
            assert.ok(game.pairs.length >= 2 && game.pairs.length <= 1000);
            assert.equal(Object.hasOwn(game, "source"), false);
            assert.equal(new Set(game.modes).size, game.modes.length);
            assert.deepEqual(Object.keys(game.title).sort(), [
                "de",
                "en",
                "id",
                "ja",
            ]);
            for (const index of [0, 1]) {
                const labels = game.pairs.map((pair) => pair[index]);
                assert.ok(
                    labels.every(
                        (label) => typeof label === "string" && label.trim(),
                    ),
                );
                assert.equal(new Set(labels).size, labels.length);
            }
        }
        assert.equal(audio.size, 1);
        assert.ok(library.size >= 2);
        assert.equal(routes.size, 3);
        assert.equal(staticRoots.size, 1);
        assert.equal(uiProviders.size, 1);
        assert.ok(
            [...uiProviders.values()][0].providesCapabilities.includes(
                "study-language-en:tutorials",
            ),
        );
        const staleSource = capability.get(sourceName);
        dispose();
        if (staleSource)
            await assert.rejects(
                staleSource.read({ accountId: "learner", role: "user" }),
                /study_language_games_unavailable/,
            );
        for (const release of scopedDisposers.reverse()) release();
        assert.equal(
            contracts.size +
                capability.size +
                audio.size +
                library.size +
                routes.size +
                staticRoots.size +
                uiProviders.size,
            0,
        );
    }
    assert.equal(ingestions, 2);
});
